// Microphone recording with live pitch analysis and an optional metronome / count-in.
//
// Audio path: getUserMedia → MediaStreamAudioSourceNode → AudioWorklet (capture-processor.js)
// → main thread → StreamAnalyzer (pitch per 10 ms frame). The worklet's output goes to a silent
// gain node, because Safari only runs nodes that are connected to the destination.
// Browser voice processing (echo cancellation, noise suppression, auto gain) is switched off:
// noise suppression treats a steady whistle as noise and eats it. See DECISIONS.md D6.
import { type FrameTrack, StreamAnalyzer } from '../dsp/pitch';
import { type Meter, barTicks, beatTicks, TPQ } from '../music/score';
import { keepAwake, setAudioSession } from './session';

export interface MetronomeOptions {
  qpm: number;
  meter: Meter;
  countInBars: number;
  /** 0 … 1 */
  volume: number;
}

export interface RecordingResult {
  audio: Float32Array;
  sampleRate: number;
  frames: FrameTrack;
  /** Recording time (s) of the first downbeat after the count-in, in metronome mode. */
  downbeatSec?: number;
  metronome?: MetronomeOptions;
}

export type RecorderErrorKind = 'unsupported' | 'denied' | 'no-device' | 'failed';

export class RecorderError extends Error {
  constructor(
    readonly kind: RecorderErrorKind,
    message: string,
  ) {
    super(message);
  }
}

export const MAX_RECORDING_SEC = 300;

export class Recorder {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private node: AudioWorkletNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private analyzer: StreamAnalyzer | null = null;
  private releaseWake: (() => void) | null = null;
  private firstFrame = -1;
  private clickTimer = 0;
  private clickBuffers: { accent: AudioBuffer; beat: AudioBuffer } | null = null;
  private metronome: MetronomeOptions | undefined;
  private startTime = 0; // context time of the first click
  private nextClick = 0;
  private clickIndex = 0;
  private onLimit: (() => void) | null = null;
  private onInterrupt: (() => void) | null = null;
  private interruptCleanup: (() => void) | null = null;

  /** Called once the recording reaches MAX_RECORDING_SEC. */
  set onMaxLength(cb: (() => void) | null) {
    this.onLimit = cb;
  }

  /**
   * Called when iOS takes the microphone or audio away: screen lock, a phone call, Siri, or
   * switching apps. The caller should stop and keep what was recorded so far.
   */
  set onInterrupted(cb: (() => void) | null) {
    this.onInterrupt = cb;
  }

  static supported(): boolean {
    return typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof AudioWorkletNode !== 'undefined';
  }

  /**
   * Starts recording. Must be called from a user gesture (tap): the AudioContext is created and
   * resumed synchronously before anything is awaited, which is what iOS requires.
   */
  async start(metronome?: MetronomeOptions): Promise<void> {
    if (!Recorder.supported()) throw new RecorderError('unsupported', 'This browser cannot record audio.');
    setAudioSession('play-and-record');
    const ctx = new AudioContext({ latencyHint: 'interactive' });
    this.ctx = ctx;
    const resumed = ctx.resume();
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          channelCount: 1,
        },
      });
    } catch (e) {
      await this.teardown();
      const name = (e as DOMException)?.name;
      if (name === 'NotAllowedError' || name === 'SecurityError') throw new RecorderError('denied', 'Microphone access was denied.');
      if (name === 'NotFoundError' || name === 'OverconstrainedError') throw new RecorderError('no-device', 'No microphone was found.');
      throw new RecorderError('failed', String((e as Error)?.message ?? e));
    }
    try {
      await resumed;
      await ctx.audioWorklet.addModule(new URL('worklets/capture-processor.js', document.baseURI).href);
      this.analyzer = new StreamAnalyzer(ctx.sampleRate);
      this.source = ctx.createMediaStreamSource(this.stream);
      this.node = new AudioWorkletNode(ctx, 'capture-processor', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
      const mute = ctx.createGain();
      mute.gain.value = 0;
      this.source.connect(this.node).connect(mute).connect(ctx.destination);
      this.node.port.onmessage = (e: MessageEvent) => {
        const d = e.data as { frame?: number; samples?: Float32Array; done?: boolean };
        if (!d.samples || !this.analyzer) return;
        if (this.firstFrame < 0) this.firstFrame = d.frame ?? 0;
        this.analyzer.push(d.samples);
        if (this.analyzer.durationSec >= MAX_RECORDING_SEC) this.onLimit?.();
      };
      if (metronome) this.startMetronome(metronome);
      this.watchInterruptions(ctx, this.stream);
      this.releaseWake = await keepAwake();
    } catch (e) {
      await this.teardown();
      throw new RecorderError('failed', String((e as Error)?.message ?? e));
    }
  }

  get recording(): boolean {
    return !!this.analyzer;
  }

  get sampleRate(): number {
    return this.ctx?.sampleRate ?? 48000;
  }

  /** Seconds of audio received. */
  get elapsed(): number {
    return this.analyzer?.durationSec ?? 0;
  }

  get frames(): FrameTrack | null {
    return this.analyzer?.frames ?? null;
  }

  /** Metronome position now: beat index from the first click (negative never), and whether it is the count-in. */
  beat(): { beat: number; beatsPerBar: number; countIn: boolean; fraction: number } | null {
    const m = this.metronome;
    if (!m || !this.ctx) return null;
    const beatSec = this.beatSec(m);
    const t = this.ctx.currentTime - this.startTime;
    if (t < 0) return null;
    const beat = Math.floor(t / beatSec);
    const beatsPerBar = barTicks(m.meter) / beatTicks(m.meter);
    return { beat, beatsPerBar, countIn: beat < m.countInBars * beatsPerBar, fraction: t / beatSec - beat };
  }

  async stop(): Promise<RecordingResult> {
    const node = this.node;
    if (node) {
      // Ask the worklet for its last partial block, then stop.
      await new Promise<void>((resolve) => {
        const prev = node.port.onmessage;
        const timer = setTimeout(resolve, 300);
        node.port.onmessage = (e: MessageEvent) => {
          prev?.call(node.port, e);
          if ((e.data as { done?: boolean }).done) {
            clearTimeout(timer);
            resolve();
          }
        };
        node.port.postMessage('stop');
      });
    }
    const analyzer = this.analyzer;
    const ctx = this.ctx;
    const metronome = this.metronome;
    let downbeatSec: number | undefined;
    if (metronome && ctx && this.firstFrame >= 0) {
      const firstSampleTime = this.firstFrame / ctx.sampleRate;
      const beatsPerBar = barTicks(metronome.meter) / beatTicks(metronome.meter);
      const downbeatCtx = this.startTime + metronome.countInBars * beatsPerBar * this.beatSec(metronome);
      // The click reaches the ear after the output latency; the whistle reaches the recording
      // after the input latency (unknown; the transcriber removes any constant offset).
      const out = (ctx as AudioContext & { outputLatency?: number }).outputLatency ?? 0;
      downbeatSec = downbeatCtx - firstSampleTime + out + (ctx.baseLatency ?? 0);
    }
    const sampleRate = ctx?.sampleRate ?? 48000;
    await this.teardown();
    if (!analyzer) throw new RecorderError('failed', 'Recording did not start.');
    return { audio: analyzer.audio(), sampleRate, frames: analyzer.finish(), downbeatSec, metronome };
  }

  async cancel(): Promise<void> {
    await this.teardown();
  }

  private watchInterruptions(ctx: AudioContext, stream: MediaStream): void {
    let fired = false;
    const fire = () => {
      if (fired || !this.analyzer) return;
      fired = true;
      this.onInterrupt?.();
    };
    const onState = () => {
      // iOS reports 'interrupted' (or 'suspended') when a call, Siri or the lock screen takes over.
      if ((ctx.state as string) !== 'running') fire();
    };
    const onVisibility = () => document.visibilityState === 'hidden' && fire();
    ctx.addEventListener('statechange', onState);
    document.addEventListener('visibilitychange', onVisibility);
    const tracks = stream.getAudioTracks();
    tracks.forEach((t) => t.addEventListener('ended', fire));
    this.interruptCleanup = () => {
      ctx.removeEventListener('statechange', onState);
      document.removeEventListener('visibilitychange', onVisibility);
      tracks.forEach((t) => t.removeEventListener('ended', fire));
    };
  }

  private beatSec(m: MetronomeOptions): number {
    return (60 / m.qpm) * (beatTicks(m.meter) / TPQ);
  }

  private startMetronome(m: MetronomeOptions): void {
    const ctx = this.ctx!;
    this.metronome = m;
    this.clickBuffers = { accent: makeClick(ctx, true), beat: makeClick(ctx, false) };
    const gain = ctx.createGain();
    gain.gain.value = Math.max(0, Math.min(1, m.volume));
    gain.connect(ctx.destination);
    this.startTime = ctx.currentTime + 0.25;
    this.nextClick = this.startTime;
    this.clickIndex = 0;
    const beatsPerBar = barTicks(m.meter) / beatTicks(m.meter);
    const beatSec = this.beatSec(m);
    const schedule = () => {
      while (this.ctx && this.nextClick < this.ctx.currentTime + 0.12) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.clickIndex % beatsPerBar === 0 ? this.clickBuffers!.accent : this.clickBuffers!.beat;
        src.connect(gain);
        src.start(this.nextClick);
        this.clickIndex++;
        this.nextClick = this.startTime + this.clickIndex * beatSec;
      }
    };
    schedule();
    this.clickTimer = window.setInterval(schedule, 25);
  }

  private async teardown(): Promise<void> {
    this.interruptCleanup?.();
    this.interruptCleanup = null;
    window.clearInterval(this.clickTimer);
    this.clickTimer = 0;
    this.releaseWake?.();
    this.releaseWake = null;
    try {
      this.source?.disconnect();
      this.node?.disconnect();
    } catch {
      // already disconnected
    }
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.node = null;
    this.source = null;
    this.analyzer = null;
    this.metronome = undefined;
    this.firstFrame = -1;
    const ctx = this.ctx;
    this.ctx = null;
    if (ctx && ctx.state !== 'closed') await ctx.close().catch(() => {});
    setAudioSession('playback');
  }
}

/**
 * A short filtered-noise click. Noise rather than a beep, so the pitch tracker does not mistake
 * the click (picked up by the microphone) for a whistled note.
 */
export function makeClick(ctx: BaseAudioContext, accent: boolean): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.round(sr * 0.03);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  let seed = accent ? 7 : 3;
  let prev = 0;
  for (let i = 0; i < len; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const white = seed / 0x3fffffff - 1;
    const hp = white - prev; // brighter
    prev = white;
    const env = Math.exp(-i / (sr * (accent ? 0.006 : 0.004)));
    d[i] = (accent ? 0.9 : 0.55) * env * (accent ? hp * 0.7 + white * 0.3 : hp);
  }
  return buf;
}
