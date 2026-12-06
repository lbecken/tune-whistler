// Microphone recording with live pitch analysis and an optional metronome / count-in.
//
// Audio path: getUserMedia → MediaStreamAudioSourceNode → AudioWorklet (capture-processor.js)
// → main thread → CaptureTimeline (lost samples become zeros, overlaps are dropped; D21)
// → StreamAnalyzer (pitch per 10 ms frame). The worklet's output goes to a silent
// gain node, because Safari only runs nodes that are connected to the destination.
// Browser voice processing (echo cancellation, noise suppression, auto gain) is switched off:
// noise suppression treats a steady whistle as noise and eats it. See DECISIONS.md D6.
import { type FrameTrack, StreamAnalyzer } from '../dsp/pitch';
import { type Meter, barTicks, beatTicks, TPQ } from '../music/score';
import type { CaptureInfo } from '../core/tune';
import { CaptureTimeline } from './capture';
import { keepAwake, setAudioSession } from './session';

export interface MetronomeOptions {
  qpm: number;
  meter: Meter;
  countInBars: number;
  /** 0 … 1 */
  volume: number;
}

export interface RecordingResult {
  /** The take. A view of a buffer that may be longer (it can be transferred as a whole). */
  audio: Float32Array;
  sampleRate: number;
  frames: FrameTrack;
  /** Recording time (s) of the first downbeat after the count-in, in metronome mode. */
  downbeatSec?: number;
  metronome?: MetronomeOptions;
  /** What the microphone actually delivered; undefined if the browser would not say. */
  capture?: CaptureInfo;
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

const AUDIO_CONSTRAINTS: MediaTrackConstraints = {
  echoCancellation: false,
  noiseSuppression: false,
  autoGainControl: false,
  channelCount: 1,
};

/** Drops the device identifiers: clips may be published (DECISIONS.md D15). */
function withoutIds(o: object): Record<string, unknown> {
  const { deviceId: _d, groupId: _g, ...rest } = o as Record<string, unknown>;
  return JSON.parse(JSON.stringify(rest)) as Record<string, unknown>;
}

/**
 * Reads what the track and context really are. Must run while the track is live (it is stopped
 * at teardown). Never throws: missing information must not break a recording.
 */
export function captureInfo(stream: MediaStream, ctx: AudioContext, metronome: boolean): CaptureInfo | undefined {
  try {
    const track = stream.getAudioTracks()[0];
    if (!track) return undefined;
    let trackCapabilities: Record<string, unknown> | undefined;
    try {
      const caps = track.getCapabilities?.();
      if (caps) trackCapabilities = withoutIds(caps);
    } catch {
      // not implemented (older Safari)
    }
    const nav = navigator as Navigator & { audioSession?: { type?: string }; standalone?: boolean };
    let standalone = nav.standalone === true;
    try {
      standalone ||= !!window.matchMedia?.('(display-mode: standalone)').matches;
    } catch {
      // no matchMedia
    }
    const out = (ctx as AudioContext & { outputLatency?: number }).outputLatency;
    return {
      trackSettings: withoutIds(track.getSettings()),
      ...(trackCapabilities ? { trackCapabilities } : {}),
      trackLabel: track.label,
      requested: { ...AUDIO_CONSTRAINTS },
      contextSampleRate: ctx.sampleRate,
      ...(typeof ctx.baseLatency === 'number' ? { baseLatency: ctx.baseLatency } : {}),
      ...(typeof out === 'number' ? { outputLatency: out } : {}),
      ...(nav.audioSession?.type ? { audioSessionType: nav.audioSession.type } : {}),
      metronome,
      userAgent: navigator.userAgent,
      standalone,
      recordedAt: new Date().toISOString(),
    };
  } catch {
    return undefined;
  }
}

export class Recorder {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private node: AudioWorkletNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private analyzer: StreamAnalyzer | null = null;
  private releaseWake: (() => void) | null = null;
  private firstFrame = -1;
  private timeline: CaptureTimeline | null = null;
  private clickTimer = 0;
  private clickBuffers: { accent: AudioBuffer; beat: AudioBuffer } | null = null;
  private metronome: MetronomeOptions | undefined;
  private startTime = 0; // context time of the first click
  private nextClick = 0;
  private clickIndex = 0;
  private onLimit: (() => void) | null = null;
  private onInterrupt: (() => void) | null = null;
  private interruptCleanup: (() => void) | null = null;
  private capture: CaptureInfo | undefined;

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
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { ...AUDIO_CONSTRAINTS } });
    } catch (e) {
      await this.teardown();
      const name = (e as DOMException)?.name;
      if (name === 'NotAllowedError' || name === 'SecurityError') throw new RecorderError('denied', 'Microphone access was denied.');
      if (name === 'NotFoundError' || name === 'OverconstrainedError') throw new RecorderError('no-device', 'No microphone was found.');
      throw new RecorderError('failed', String((e as Error)?.message ?? e));
    }
    try {
      await resumed;
      // After resume, so the context reports its real latencies.
      this.capture = captureInfo(this.stream, ctx, !!metronome);
      await ctx.audioWorklet.addModule(new URL('worklets/capture-processor.js', document.baseURI).href);
      // Capped at the recording limit (+2 s for the blocks that arrive while stopping), so a 5-minute
      // take ends in a buffer of its own size rather than a doubled one.
      this.analyzer = new StreamAnalyzer(ctx.sampleRate, 30, MAX_RECORDING_SEC + 2);
      this.timeline = new CaptureTimeline(ctx.sampleRate);
      this.source = ctx.createMediaStreamSource(this.stream);
      this.node = new AudioWorkletNode(ctx, 'capture-processor', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
      const mute = ctx.createGain();
      mute.gain.value = 0;
      this.source.connect(this.node).connect(mute).connect(ctx.destination);
      this.node.port.onmessage = (e: MessageEvent) => {
        const d = e.data as { frame?: number; samples?: Float32Array; done?: boolean };
        if (!d.samples || !this.analyzer || !this.timeline) return;
        if (this.firstFrame < 0) this.firstFrame = d.frame ?? 0;
        // Lost samples become zeros, overlapping ones are dropped (src/audio/capture.ts, D21).
        for (const chunk of this.timeline.accept(d.frame, d.samples)) this.analyzer.push(chunk);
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
    const timeline = this.timeline;
    let capture = this.capture;
    await this.teardown();
    if (!analyzer) throw new RecorderError('failed', 'Recording did not start.');
    // The analyser's own sample buffer, not a copy (the recorder is done with it).
    const audio = analyzer.takeAudio();
    if (capture && timeline) {
      try {
        capture = { ...capture, dropouts: timeline.stats(audio) };
      } catch {
        // diagnostics only
      }
    }
    return { frames: analyzer.finish(), audio, sampleRate, downbeatSec, metronome, capture };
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
    this.timeline = null;
    this.metronome = undefined;
    this.capture = undefined;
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
