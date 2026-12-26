// Playback: the transcription on a sampled grand piano (Tone.js Sampler with the Salamander
// Grand Piano, self-hosted under public/samples/piano), the original recording, and note
// previews while editing. See DECISIONS.md D8.
import type * as ToneNS from 'tone';
import { type Score, barTicks, beatTicks, scoreEnd, secondsPerTick } from '../music/score';
import { setAudioSession } from './session';

// Tone.js is loaded on first use: it is large, and creating its AudioContext before a tap only
// produces autoplay warnings.
let Tone: typeof ToneNS | null = null;
let toneLoading: Promise<typeof ToneNS> | null = null;
function loadTone(): Promise<typeof ToneNS> {
  if (!toneLoading) {
    toneLoading = import('tone')
      .then((m) => {
        Tone = m;
        return m;
      })
      .catch((e: unknown) => {
        toneLoading = null; // allow a retry
        throw e;
      });
  }
  return toneLoading;
}

/**
 * Loads Tone.js ahead of the first tap. iOS only starts audio from inside a tap handler, and
 * `unlock()` can resume synchronously only if Tone is already loaded.
 */
export function preloadAudioEngine(): void {
  void loadTone().catch(() => {});
}

/** iOS would not start audio (the first tap came before the audio engine was ready). */
export class AudioLockedError extends Error {
  constructor() {
    super('Tap again to start the sound.');
    this.name = 'AudioLockedError';
  }
}

const SAMPLE_URLS: Record<string, string> = (() => {
  const urls: Record<string, string> = {};
  for (let octave = 1; octave <= 7; octave++) {
    urls[`C${octave}`] = `C${octave}.mp3`;
    urls[`D#${octave}`] = `Ds${octave}.mp3`;
    urls[`F#${octave}`] = `Fs${octave}.mp3`;
    urls[`A${octave}`] = `A${octave}.mp3`;
  }
  urls.C8 = 'C8.mp3';
  return urls;
})();

export interface ScorePlayOptions {
  /** Tempo factor: 0.5 = half speed. */
  speed: number;
  fromTick?: number;
  loop?: boolean;
  metronome?: boolean;
  onNote?: (id: number | null) => void;
  onEnd?: () => void;
}

export interface OriginalPlayOptions {
  fromSec?: number;
  /** Stop here instead of at the end. */
  toSec?: number;
  notes?: Array<{ id: number; start: number; end: number }>;
  onNote?: (id: number | null) => void;
  onEnd?: () => void;
}

type Session =
  | { kind: 'score'; from: number; spt: number; total: number; loop: boolean }
  | { kind: 'original'; from: number; total: number };

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

class PianoPlayer {
  private sampler: ToneNS.Sampler | null = null;
  private loading: Promise<void> | null = null;
  private clickSynth: ToneNS.Synth | null = null;
  private original: ToneNS.Player | null = null;
  private session: Session | null = null;
  private generation = 0;
  private listeners = new Set<() => void>();

  /** Starts downloading and decoding the piano samples (about 2 MB, cached offline). */
  load(): Promise<void> {
    if (!this.loading) {
      this.loading = loadTone()
        .then(
          (T) =>
            new Promise<void>((resolve, reject) => {
              this.sampler = new T.Sampler({
                urls: SAMPLE_URLS,
                baseUrl: new URL('samples/piano/', document.baseURI).href,
                release: 1.1,
                onload: () => resolve(),
                onerror: (e) => reject(e),
              }).toDestination();
              this.sampler.volume.value = -4;
            }),
        )
        .catch((e: unknown) => {
          this.loading = null;
          throw e;
        });
    }
    return this.loading;
  }

  get loaded(): boolean {
    return !!this.sampler?.loaded;
  }

  get playing(): boolean {
    return this.session !== null;
  }

  get kind(): 'score' | 'original' | null {
    return this.session?.kind ?? null;
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  /** Must run inside a tap handler the first time (iOS unlocks audio only from a gesture). */
  async unlock(): Promise<void> {
    setAudioSession('playback');
    // When Tone is loaded, `T.start()` (and the context's resume) runs synchronously inside the
    // tap. Otherwise it runs after an await, outside the gesture, and iOS keeps it pending until
    // the next tap: do not wait for that forever.
    const T = Tone ?? (await loadTone());
    if (T.getContext().state === 'running') return;
    await Promise.race([T.start(), sleep(1200)]);
    if (T.getContext().state !== 'running') throw new AudioLockedError();
  }

  /**
   * iOS can leave the audio context "running" with its clock stopped (WebKit bugs 263627, 276016): nothing
   * sounds and nothing moves, without any error. Called right after starting a sound: normally
   * returns within a few ms. If the clock stands still, switches the context off and on, which
   * lets the scheduled sound go on; if that does not help either, replaces the context and asks
   * for another tap (a new context may only start inside one).
   */
  private async ensureClock(T: typeof ToneNS): Promise<void> {
    const ctx = T.getContext();
    // Stopped for another reason (a call, the lock screen): `unlock` handles that on the next tap.
    if ((await this.clockMoves(ctx)) || ctx.state !== 'running') return;
    const raw = ctx.rawContext as AudioContext;
    const restart = raw.suspend().then(() => raw.resume());
    await Promise.race([restart.catch(() => {}), sleep(1000)]);
    if (await this.clockMoves(ctx)) return;
    if (T.getContext() === ctx) {
      this.stop();
      this.sampler = null;
      this.clickSynth = null;
      this.loading = null;
      T.setContext(new T.Context(), true);
      void this.load().catch(() => {});
    }
    throw new AudioLockedError();
  }

  private async clockMoves(ctx: ToneNS.BaseContext): Promise<boolean> {
    const from = ctx.immediate();
    for (const end = performance.now() + 700; performance.now() < end; ) {
      await sleep(30);
      if (ctx.immediate() !== from) return true;
    }
    return false;
  }

  async previewNote(midi: number, seconds = 0.5): Promise<void> {
    await this.unlock();
    await this.load();
    const T = Tone!;
    this.sampler!.triggerAttackRelease(T.Frequency(midi, 'midi').toFrequency(), seconds, T.now(), 0.75);
    await this.ensureClock(T);
  }

  async playScore(score: Score, o: ScorePlayOptions): Promise<void> {
    const unlocking = this.unlock();
    this.stop();
    const gen = ++this.generation;
    await unlocking;
    await this.load();
    if (gen !== this.generation) return;
    const Tone = await loadTone();
    const transport = Tone.getTransport();
    const draw = Tone.getDraw();
    const spt = secondsPerTick(score, o.speed);
    const end = scoreEnd(score);
    const from = Math.max(0, Math.min(o.fromTick ?? 0, end));
    const total = (end - from) * spt;
    const sampler = this.sampler!;

    for (const n of score.notes) {
      if (n.start + n.dur <= from) continue;
      const t = Math.max(0, n.start - from) * spt;
      const dur = (n.start + n.dur - Math.max(n.start, from)) * spt;
      const freq = Tone.Frequency(n.midi, 'midi').toFrequency();
      transport.schedule((time) => {
        sampler.triggerAttackRelease(freq, Math.max(0.06, dur * 0.97), time, 0.75);
        draw.schedule(() => gen === this.generation && o.onNote?.(n.id), time);
      }, t);
    }

    if (o.metronome) {
      if (!this.clickSynth) {
        this.clickSynth = new Tone.Synth({
          oscillator: { type: 'square' },
          envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.01 },
        }).toDestination();
        this.clickSynth.volume.value = -18;
      }
      const click = this.clickSynth;
      const beat = beatTicks(score.meter);
      const bar = barTicks(score.meter);
      const phase = ((score.pickup % beat) + beat) % beat;
      const first = Math.ceil((from - phase) / beat) * beat + phase;
      for (let tick = first; tick < end; tick += beat) {
        const accent = (((tick - score.pickup) % bar) + bar) % bar === 0;
        transport.schedule((time) => click.triggerAttackRelease(accent ? 1760 : 1320, 0.03, time), (tick - from) * spt);
      }
    }

    transport.schedule((time) => {
      draw.schedule(() => {
        if (gen !== this.generation) return;
        o.onNote?.(null);
        if (!o.loop) {
          this.stop();
          o.onEnd?.();
        }
      }, time);
    }, total + 0.05);

    if (o.loop) {
      transport.loop = true;
      transport.loopStart = 0;
      transport.loopEnd = total + 0.05;
    }
    this.session = { kind: 'score', from, spt, total, loop: !!o.loop };
    transport.start('+0.05');
    this.emit();
    await this.ensureClock(Tone);
  }

  async playOriginal(samples: Float32Array, sampleRate: number, o: OriginalPlayOptions): Promise<void> {
    const unlocking = this.unlock();
    this.stop();
    const gen = ++this.generation;
    await unlocking;
    if (gen !== this.generation) return;
    const Tone = await loadTone();
    const ctx = Tone.getContext();
    const buffer = ctx.createBuffer(1, samples.length, sampleRate);
    buffer.copyToChannel(samples as Float32Array<ArrayBuffer>, 0);
    const player = new Tone.Player(buffer).toDestination();
    this.original = player;
    const transport = Tone.getTransport();
    const draw = Tone.getDraw();
    const from = Math.max(0, Math.min(o.fromSec ?? 0, buffer.duration));
    const total = Math.max(0.05, Math.min(o.toSec ?? buffer.duration, buffer.duration) - from);
    player.sync().start(0, from);
    for (const n of o.notes ?? []) {
      if (n.end <= from) continue;
      transport.schedule((time) => draw.schedule(() => gen === this.generation && o.onNote?.(n.id), time), Math.max(0, n.start - from));
    }
    transport.schedule((time) => {
      draw.schedule(() => {
        if (gen !== this.generation) return;
        o.onNote?.(null);
        this.stop();
        o.onEnd?.();
      }, time);
    }, total + 0.05);
    this.session = { kind: 'original', from, total };
    transport.start('+0.05');
    this.emit();
    await this.ensureClock(Tone);
  }

  /** Current playback position: ticks into the score, or seconds into the recording. */
  position(): { kind: 'score'; tick: number } | { kind: 'original'; sec: number } | null {
    const s = this.session;
    if (!s || !Tone) return null;
    const transport = Tone.getTransport();
    // `seconds` lags by the lookahead; compensate so the playhead matches what is heard.
    const t = Math.max(0, transport.seconds - Tone.getContext().lookAhead);
    if (s.kind === 'score') {
      const within = s.loop ? t % (s.total + 0.05) : t;
      return { kind: 'score', tick: s.from + within / s.spt };
    }
    return { kind: 'original', sec: s.from + t };
  }

  stop(): void {
    this.generation++;
    if (!Tone) return;
    const transport = Tone.getTransport();
    transport.stop();
    transport.cancel(0);
    transport.loop = false;
    transport.position = 0;
    this.sampler?.releaseAll();
    if (this.original) {
      try {
        this.original.unsync();
        this.original.stop();
      } catch {
        // not started
      }
      this.original.dispose();
      this.original = null;
    }
    const was = this.session !== null;
    this.session = null;
    if (was) this.emit();
  }
}

export const player = new PianoPlayer();
