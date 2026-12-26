// Take analysis with whistle/voice routing (DECISIONS.md D17): the analysis of the `v2` and `v3`
// recognition engines (src/core/engine.ts; v3, and v4 on top of it, adds the onset strength);
// `classic` is analyzeBuffer (src/dsp/pitch.ts).
//
// 1. Zero-phase high-pass of the whole take (rumble, handling noise, DC). Neutral on the
//    benchmark, but rumble louder than the tune otherwise breaks the routing pass.
// 2. MPM track of the take (the general `voice` path; F0_MIN … F0_MAX).
// 3. Routing from that first pass: a take goes to the `whistle` path only when nearly all of its
//    clearly periodic, loud frames are whistle-like: pitch inside the whistle band and almost no
//    harmonic energy. Anything else (hums, singing, low whistles, mixed takes) stays `voice`.
// 4. whistle: the spectral tracker (src/dsp/whistle.ts), band-limited in the spectral domain,
//    with its in-band level.
//    voice: the MPM track with its level re-measured on the filtered take over two periods of
//    the frame's pitch.
// Capture dropouts (short runs of digital silence inside sound, src/dsp/dropout.ts, D21) are
// found in the raw take first; the frames whose windows touch one get their features
// interpolated from the clean frames around it, the routing pass skips them, and the frames
// whose onset cues they disturb carry no onset evidence, so a glitch is not heard as a note
// boundary. The audio itself is not changed.
import { type SampleRange, findDropouts, framesTouching } from './dropout';
import { RealFFT } from './fft';
import { zeroPhaseBand } from './filter';
import { levelThreshold } from './notes';
import { trackOnsets } from './onset';
import { F0_MIN, type FrameTrack, analyzeBuffer, analyzeBufferChunks } from './pitch';
import { WHISTLE_BAND_HI, WHISTLE_BAND_LO, trackWhistleChunks } from './whistle';

export type TakeSource = 'whistle' | 'voice';

/**
 * High-pass −3 dB point of the zero-phase filter (Hz). 4th-order Butterworth run forward and
 * backward (−48 dB/octave below the cutoff): below F0_MIN = 70 Hz, so the lowest hummed
 * fundamental the tracker accepts loses < 1 dB, while handling thumps and rumble (≲ 40 Hz) drop
 * by ≥ 20 dB.
 */
export const HIGH_PASS_HZ = 55;

/**
 * Voice-path level: Hann-weighted mean square over TWO PERIODS of the frame's own pitch. A Hann
 * window of two periods has transform zeros at every harmonic of the squared signal's period
 * ripple, so the level is ripple-free for any pitch, with the shortest window that achieves it
 * (its effective length, Σw / max w, is one period). Clamped to [VOICE_LEVEL_MIN_SEC,
 * VOICE_LEVEL_MAX_SEC]: not shorter than the 10 ms of today's level (pitches above 200 Hz), not
 * longer than two periods of F0_MIN (≈29 ms, also used for frames without a pitch), so that
 * 30–70 ms re-articulation dips stay visible even for the lowest hums.
 */
export const VOICE_LEVEL_MIN_SEC = 0.01;
export const VOICE_LEVEL_MAX_SEC = 2 / F0_MIN;

/**
 * Lowest pitch of a whistle-like frame: the low edge of the whistle tracker's band
 * (WHISTLE_BAND_LO), below which it cannot follow the tone at all. Whistling is ≈0.5–4 kHz
 * (median ≈1.35 kHz); hummed pitches lie mostly below it (≈80–350 Hz).
 */
export const ROUTE_WHISTLE_MIN_HZ = WHISTLE_BAND_LO;
/**
 * Most harmonic energy (harmonics 2–4 inside the whistle band, relative to the fundamental) of a
 * whistle-like frame. The whistle tracker's clarity is the fundamental's share of the in-band
 * energy, so a clean tone must keep it ≥ 0.97: harmonics ≤ −15 dB. A whistle's 2nd harmonic is
 * typically ≈ −45 dB (−30 dB with a bit of clipping); a voice (−12 dB/octave glottal source,
 * formants) typically has ≈ −5 … −15 dB.
 */
export const ROUTE_MAX_HARMONIC_DB = -15;
/** Fraction of confident frames that must be whistle-like to route the take to `whistle`. */
export const ROUTE_MIN_FRACTION = 0.9;
/** Fewer confident frames than this (0.2 s at a 10 ms hop) is too little evidence: `voice`. */
export const ROUTE_MIN_FRAMES = 20;
/** At most this many confident frames are measured (evenly spread), to bound the cost. */
const ROUTE_MAX_FRAMES = 400;

export interface RoutingEvidence {
  /** Confident frames (clarity ≥ 0.9, above the voicing level threshold) of the first pass. */
  frames: number;
  /** How many of the measured ones were whistle-like (pitch ≥ 350 Hz, harmonics ≤ −15 dB). */
  whistleLike: number;
  /** whistleLike / measured frames (0 when there are none). */
  fraction: number;
  /** Median MPM pitch of the confident frames, Hz (0 when there are none). */
  medianF0: number;
  /** Median harmonic-to-fundamental energy of the measured frames, dB. */
  medianHarmonicDb: number;
  /** Why the take went where it went. */
  reason: string;
}

export interface AnalyzeTakeOptions {
  /** Force a path instead of routing automatically. */
  source?: 'auto' | TakeSource;
  /** −3 dB point of the zero-phase high-pass (Hz), default HIGH_PASS_HZ; 0 turns it off. */
  highPassHz?: number;
  /**
   * Voice-path level: 'pitch' (default) a Hann window of two periods of the frame's pitch (see
   * VOICE_LEVEL_MIN_SEC), 'fixed' a Hann window of VOICE_LEVEL_MAX_SEC, 'mpm' the MPM tracker's
   * own 10 ms level (of the filtered take).
   */
  voiceLevel?: 'pitch' | 'fixed' | 'mpm';
  /**
   * Also compute the onset strength per frame from the filtered take (FrameTrack.onset; used by
   * the note segmentation, src/dsp/segment.ts, DECISIONS.md D18). Off by default: the frames are
   * then exactly as before.
   */
  onsets?: boolean;
  /**
   * Bridge capture dropouts (findDropouts on the raw take; D21). Default true. A take without
   * dropouts gives exactly the same frames either way.
   */
  bridgeDropouts?: boolean;
}

export interface TakeAnalysis {
  frames: FrameTrack;
  source: TakeSource;
  routing: RoutingEvidence;
  /** The capture dropouts that were bridged (sample ranges of the take). */
  dropouts: SampleRange[];
}

interface Resolved {
  source: 'auto' | TakeSource;
  highPassHz: number;
  voiceLevel: 'pitch' | 'fixed' | 'mpm';
  onsets: boolean;
  bridgeDropouts: boolean;
}

function resolve(o: AnalyzeTakeOptions): Resolved {
  return {
    source: o.source ?? 'auto',
    highPassHz: o.highPassHz ?? HIGH_PASS_HZ,
    voiceLevel: o.voiceLevel ?? 'pitch',
    onsets: o.onsets ?? false,
    bridgeDropouts: o.bridgeDropouts ?? true,
  };
}

/**
 * Extra margin (s) around a dropout within which a frame counts as touched by it: the zero-phase
 * high-pass spreads the glitch's edges a little into the audio around it.
 */
export const DROPOUT_PAD_SEC = 0.002;

/** Frames of `track` whose analysis window touches a dropout (inclusive ranges). */
export function dropoutFrames(track: FrameTrack, dropouts: readonly SampleRange[]): Array<[number, number]> {
  return framesTouching(dropouts, track.length, track.hop, 0, track.window, Math.round(DROPOUT_PAD_SEC * track.sampleRate));
}

/**
 * The track with f0, clarity and level of every frame touched by a dropout replaced from the
 * clean frames on either side: interpolated (f0 on a log scale) when both are voiced, else copied
 * from the nearer one (a dropout at a note's edge). A new track; `track` is not changed.
 */
export function bridgeFrames(track: FrameTrack, dropouts: readonly SampleRange[]): FrameTrack {
  const spans = dropoutFrames(track, dropouts);
  if (spans.length === 0) return track;
  const f0 = track.f0.slice();
  const clarity = track.clarity.slice();
  const db = track.db.slice();
  const n = track.length;
  for (const [first, last] of spans) {
    const l = first - 1;
    const r = last + 1;
    if (l < 0 && r >= n) continue;
    const voiced = l >= 0 && r < n && f0[l] > 0 && f0[r] > 0;
    for (let i = first; i <= last; i++) {
      if (voiced) {
        const t = (i - l) / (r - l);
        f0[i] = f0[l] * Math.pow(f0[r] / f0[l], t);
        clarity[i] = clarity[l] + (clarity[r] - clarity[l]) * t;
        db[i] = db[l] + (db[r] - db[l]) * t;
      } else {
        const k = r >= n || (l >= 0 && i - l <= r - i) ? l : r;
        f0[i] = f0[k];
        clarity[i] = clarity[k];
        db[i] = db[k];
      }
    }
  }
  return { ...track, f0, clarity, db };
}

function takeDropouts(samples: Float32Array, sampleRate: number, o: Resolved): SampleRange[] {
  return o.bridgeDropouts ? findDropouts(samples, sampleRate) : [];
}

/** Bridges the dropouts in the frames and adds the onset strength when asked for. */
function finish(frames: FrameTrack, x: Float32Array, o: Resolved, dropouts: readonly SampleRange[]): FrameTrack {
  const bridged = bridgeFrames(frames, dropouts);
  return o.onsets ? { ...bridged, onset: trackOnsets(bridged, x, dropouts) } : bridged;
}

/** Routing frames to leave out: the ones touched by a dropout (null when there are none). */
function skipMask(track: FrameTrack, dropouts: readonly SampleRange[]): Uint8Array | null {
  const spans = dropoutFrames(track, dropouts);
  if (spans.length === 0) return null;
  const m = new Uint8Array(track.length);
  for (const [a, b] of spans) m.fill(1, a, b + 1);
  return m;
}

function prefilter(samples: Float32Array, sampleRate: number, o: Resolved): Float32Array {
  return o.highPassHz > 0 ? zeroPhaseBand(samples, sampleRate, { highPassHz: o.highPassHz }) : samples;
}

/**
 * Synchronous take analysis (tests, the benchmark, the analysis worker). `onProgress` gets 0 … 1
 * now and then (the same fractions as analyzeTakeAsync); the result does not depend on it.
 */
export function analyzeTake(
  samples: Float32Array,
  sampleRate: number,
  options: AnalyzeTakeOptions = {},
  onProgress?: (fraction: number) => void,
): TakeAnalysis {
  const o = resolve(options);
  const dropouts = takeDropouts(samples, sampleRate, o);
  const x = prefilter(samples, sampleRate, o);
  const pass = analyzeBufferChunks(x, sampleRate);
  while (!pass.step(400)) onProgress?.((0.7 * pass.done) / Math.max(1, pass.total));
  const mpm = bridgeFrames(pass.track, dropouts);
  const { source, routing } = route(mpm, x, o, skipMask(mpm, dropouts));
  if (source === 'whistle') {
    const run = trackWhistleChunks(x, sampleRate);
    while (!run.step(400)) onProgress?.(0.7 + (0.3 * run.done) / Math.max(1, run.total));
    const frames = finish(run.track, x, o, dropouts);
    onProgress?.(1);
    return { frames, source, routing, dropouts };
  }
  const frames = finish(voiceTrack(mpm, x, o), x, o, dropouts);
  onProgress?.(1);
  return { frames, source, routing, dropouts };
}

/** The same, yielding to the event loop now and then; `onProgress` gets 0 … 1. */
export async function analyzeTakeAsync(
  samples: Float32Array,
  sampleRate: number,
  options: AnalyzeTakeOptions = {},
  onProgress?: (fraction: number) => void,
): Promise<TakeAnalysis> {
  const o = resolve(options);
  const dropouts = takeDropouts(samples, sampleRate, o);
  const x = prefilter(samples, sampleRate, o);
  await yieldToLoop();
  // The MPM pass is the larger part of the work for voice takes; the whistle pass adds ≈ 1/3.
  const mpm = bridgeFrames(await analyzeBuffer(x, sampleRate, onProgress ? (f) => onProgress(0.7 * f) : undefined), dropouts);
  const { source, routing } = route(mpm, x, o, skipMask(mpm, dropouts));
  if (source === 'whistle') {
    const run = trackWhistleChunks(x, sampleRate);
    const chunk = 400; // ≈ 4 s of audio per step
    while (!run.step(chunk)) {
      if (onProgress) onProgress(0.7 + (0.3 * run.done) / Math.max(1, run.total));
      await yieldToLoop();
    }
    if (o.onsets) await yieldToLoop();
    const frames = finish(run.track, x, o, dropouts);
    onProgress?.(1);
    return { frames, source, routing, dropouts };
  }
  const frames = finish(voiceTrack(mpm, x, o), x, o, dropouts);
  onProgress?.(1);
  return { frames, source, routing, dropouts };
}

function yieldToLoop(): Promise<void> {
  return new Promise((r) => setTimeout(r, 0));
}

/** The MPM track with its level re-measured on the filtered take. */
function voiceTrack(mpm: FrameTrack, x: Float32Array, o: Resolved): FrameTrack {
  if (o.voiceLevel === 'mpm') return mpm;
  const sr = mpm.sampleRate;
  const maxLen = Math.round(VOICE_LEVEL_MAX_SEC * sr);
  const minLen = Math.round(VOICE_LEVEL_MIN_SEC * sr);
  const lenOf =
    o.voiceLevel === 'fixed' ? () => maxLen : (f0: number) => (f0 > 0 ? Math.max(minLen, Math.min(maxLen, Math.round((2 * sr) / f0))) : maxLen);
  return { ...mpm, db: hannLevels(x, mpm, lenOf) };
}

/**
 * Hann-weighted RMS level (dBFS) of `x` centred on each frame's centre, over `lenOf(f0)` samples
 * for the frame's pitch f0. Samples past the ends of the take count as silence.
 */
export function hannLevels(x: Float32Array, track: FrameTrack, lenOf: (f0: number) => number): Float32Array {
  const out = new Float32Array(track.length);
  let w = new Float64Array(0);
  for (let f = 0; f < track.length; f++) {
    const len = Math.max(2, lenOf(track.f0[f]));
    if (w.length !== len) {
      w = new Float64Array(len);
      for (let i = 0; i < len; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i + 0.5)) / len);
    }
    const from = Math.round(f * track.hop + track.window / 2 - len / 2);
    let acc = 0;
    for (let i = Math.max(0, -from); i < len && from + i < x.length; i++) acc += w[i] * x[from + i] * x[from + i];
    const ms = acc / (len / 2); // Σw = len / 2
    out[f] = ms > 0 ? 10 * Math.log10(ms) : -200;
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Routing

/**
 * Decides whistle vs voice from the first-pass MPM track of the filtered take. Frames marked in
 * `skip` (touched by a capture dropout) are not used as evidence.
 */
export function route(
  mpm: FrameTrack,
  x: Float32Array,
  o: { source: 'auto' | TakeSource } = { source: 'auto' },
  skip: Uint8Array | null = null,
): { source: TakeSource; routing: RoutingEvidence } {
  const thr = levelThreshold(mpm, 0.5);
  const confident: number[] = [];
  for (let i = 0; i < mpm.length; i++) {
    if (skip?.[i]) continue;
    if (mpm.f0[i] > 0 && mpm.clarity[i] >= 0.9 && mpm.db[i] >= thr) confident.push(i);
  }
  const f0s = confident.map((i) => mpm.f0[i]).sort((a, b) => a - b);
  const medianF0 = f0s.length ? f0s[f0s.length >> 1] : 0;
  // Measure up to ROUTE_MAX_FRAMES of them, evenly spread over the take.
  const step = Math.max(1, confident.length / ROUTE_MAX_FRAMES);
  const meter = new HarmonicMeter(mpm.window, mpm.sampleRate);
  const hdb: number[] = [];
  let whistleLike = 0;
  let measured = 0;
  for (let k = 0; k < confident.length; k += step) {
    const i = confident[Math.floor(k)];
    const f0 = mpm.f0[i];
    const h = meter.harmonicDb(x, i * mpm.hop, f0);
    hdb.push(h);
    measured++;
    if (f0 >= ROUTE_WHISTLE_MIN_HZ && h <= ROUTE_MAX_HARMONIC_DB) whistleLike++;
  }
  hdb.sort((a, b) => a - b);
  const fraction = measured ? whistleLike / measured : 0;
  const evidence = {
    frames: confident.length,
    whistleLike,
    fraction,
    medianF0,
    medianHarmonicDb: hdb.length ? hdb[hdb.length >> 1] : 0,
  };
  const pct = `${Math.round(100 * fraction)}%`;
  let source: TakeSource = 'voice';
  let reason: string;
  if (o.source !== 'auto') {
    source = o.source;
    reason = `forced: ${o.source}`;
  } else if (confident.length < ROUTE_MIN_FRAMES) {
    reason = `too little clear pitch (${confident.length} frames)`;
  } else if (fraction >= ROUTE_MIN_FRACTION) {
    source = 'whistle';
    reason = `${pct} of the clear frames are whistle-like (≥ ${ROUTE_WHISTLE_MIN_HZ} Hz, harmonics ≤ ${ROUTE_MAX_HARMONIC_DB} dB)`;
  } else {
    reason = `only ${pct} of the clear frames are whistle-like`;
  }
  return { source, routing: { ...evidence, reason } };
}

/** Energy of harmonics 2–4 relative to the fundamental, from one Hann-windowed frame. */
class HarmonicMeter {
  private readonly n: number;
  private readonly sr: number;
  private readonly fft: RealFFT;
  private readonly win: Float64Array;
  private readonly frame: Float64Array;
  private readonly power: Float64Array;
  private readonly pad = 2;

  constructor(window: number, sampleRate: number) {
    this.n = window;
    this.sr = sampleRate;
    this.fft = new RealFFT(window * this.pad);
    this.win = new Float64Array(window);
    for (let i = 0; i < window; i++) this.win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / window);
    this.frame = new Float64Array(window);
    this.power = new Float64Array(window + 1);
  }

  harmonicDb(x: Float32Array, offset: number, f0: number): number {
    const n = this.n;
    for (let i = 0; i < n; i++) this.frame[i] = (x[offset + i] ?? 0) * this.win[i];
    const P = this.power;
    this.fft.powerSpectrum(this.frame, P);
    const df = this.sr / (n * this.pad);
    const lobe = 2 * this.pad; // Hann main lobe: ±2 bins of the unpadded window
    const lobePower = (hz: number): number => {
      // Strongest bin within ±1 unpadded bin of the expected harmonic (absorbs pitch error),
      // then the power of its main lobe.
      const t = Math.round(hz / df);
      let best = -1;
      let bestV = -1;
      for (let k = Math.max(1, t - this.pad); k <= Math.min(P.length - 2, t + this.pad); k++) {
        if (P[k] > bestV) {
          bestV = P[k];
          best = k;
        }
      }
      if (best < 0) return 0;
      let s = 0;
      for (let k = Math.max(0, best - lobe + 1); k <= Math.min(P.length - 1, best + lobe - 1); k++) s += P[k];
      return s;
    };
    const h1 = lobePower(f0);
    let hs = 0;
    // Only harmonics the whistle tracker would see.
    for (let h = 2; h <= 4; h++) if (h * f0 <= Math.min(WHISTLE_BAND_HI, 0.45 * this.sr)) hs += lobePower(h * f0);
    if (!(h1 > 0)) return 0;
    return 10 * Math.log10(Math.max(hs, 1e-30) / h1);
  }
}
