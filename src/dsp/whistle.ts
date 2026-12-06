// Spectral pitch tracker for whistled takes (DECISIONS.md D17).
//
// A whistle is a near-pure sine (2nd harmonic typically −45 dB) between about 0.5 and 4 kHz, so
// the strongest spectral peak inside the whistle band IS the pitch: no octave ambiguity, no need
// for autocorrelation. A short (≈21 ms) Hann window keeps onsets and short notes sharp; at whistle
// pitch it still spans 10–90 periods. Per frame (same hop and FrameTrack layout as the MPM
// tracker, so detectNotes' frame constants keep their meaning):
// - f0: the in-band peak, refined by a parabola through the log power of the peak bin and its two
//   neighbours on a 4× zero-padded spectrum (bias < 0.5 cent for a Hann window at that padding);
// - clarity: the fraction of in-band power inside the peak's main lobe (±2 bins of the window),
//   ≈ S/(S+N) for a sine in band noise, which is also what the NSDF peak height approximates, so
//   detectNotes' clarity thresholds keep their meaning;
// - db: the in-band level, from the same spectrum (band-limiting in the spectral domain). The
//   Hann window weights the frame centre: its energy-weighted duration is 0.51 × 21 ms ≈ 11 ms,
//   i.e. the ≈10 ms level at the frame centre that the MPM path measures.
import { RealFFT } from './fft';
import type { FrameTrack } from './pitch';

/** Whistle band (Hz): published whistle pitch range ≈0.5–4 kHz, with margin on both sides. */
export const WHISTLE_BAND_LO = 350;
export const WHISTLE_BAND_HI = 5000;

export interface WhistleParams {
  sampleRate: number;
  /** Analysis window in samples (power of two, ≈20 ms). */
  window: number;
  /** Hop in samples (10 ms, as the MPM tracker). */
  hop: number;
  /** Zero-padded FFT size. */
  fftSize: number;
  bandLo: number;
  bandHi: number;
}

export function whistleParams(sampleRate: number): WhistleParams {
  let window = 64;
  while (window < sampleRate * 0.02) window *= 2;
  return {
    sampleRate,
    window,
    hop: Math.max(1, Math.round(sampleRate * 0.01)),
    fftSize: window * 4,
    bandLo: WHISTLE_BAND_LO,
    bandHi: Math.min(WHISTLE_BAND_HI, 0.45 * sampleRate),
  };
}

export interface WhistleFrame {
  f0: number;
  clarity: number;
  db: number;
}

/** One-frame spectral analyser. Allocation-free after construction. */
export class WhistleTracker {
  readonly params: WhistleParams;
  private readonly fft: RealFFT;
  private readonly win: Float64Array;
  private readonly frame: Float64Array;
  private readonly power: Float64Array;
  private readonly kLo: number;
  private readonly kHi: number;
  /** Main-lobe half width in padded bins (Hann: 2 bins of the unpadded window). */
  private readonly lobe: number;
  /** Converts an in-band power sum to mean-square amplitude. */
  private readonly levelScale: number;

  constructor(params: WhistleParams) {
    this.params = params;
    const { window, fftSize, sampleRate, bandLo, bandHi } = params;
    this.fft = new RealFFT(fftSize);
    this.win = new Float64Array(window);
    let sumW2 = 0;
    for (let i = 0; i < window; i++) {
      // Periodic Hann: exact zeros of its transform at ±2, ±3 … bins.
      const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / window);
      this.win[i] = w;
      sumW2 += w * w;
    }
    this.frame = new Float64Array(window);
    this.power = new Float64Array(fftSize / 2 + 1);
    const df = sampleRate / fftSize;
    this.kLo = Math.max(1, Math.ceil(bandLo / df));
    this.kHi = Math.min(fftSize / 2 - 1, Math.floor(bandHi / df));
    this.lobe = 2 * (fftSize / window);
    // Parseval: Σ_k |X_k|² = N Σ (x w)²; a real signal's band power is twice the positive-
    // frequency sum; dividing by Σw² gives the mean square of the (unwindowed) band signal.
    this.levelScale = 2 / (fftSize * sumW2);
  }

  /** Analyses `window` samples of `input` starting at `offset`. */
  detect(input: Float32Array, offset: number): WhistleFrame {
    const { window, sampleRate, fftSize } = this.params;
    const x = this.frame;
    for (let i = 0; i < window; i++) x[i] = input[offset + i] * this.win[i];
    const P = this.power;
    this.fft.powerSpectrum(x, P);
    let band = 0;
    let peak = -1;
    let peakVal = 0;
    for (let k = this.kLo; k <= this.kHi; k++) {
      const v = P[k];
      band += v;
      if (v > peakVal) {
        peakVal = v;
        peak = k;
      }
    }
    const ms = band * this.levelScale;
    const db = ms > 0 ? 10 * Math.log10(ms) : -200;
    if (peak < 0 || !(ms > 1e-14)) return { f0: 0, clarity: 0, db };

    // Main-lobe power; the lobe may reach past the band edges, so they extend the total.
    const lo = Math.max(1, peak - this.lobe + 1);
    const hi = Math.min(P.length - 2, peak + this.lobe - 1);
    let lobe = 0;
    for (let k = lo; k <= hi; k++) lobe += P[k];
    let total = band;
    for (let k = lo; k < this.kLo; k++) total += P[k];
    for (let k = this.kHi + 1; k <= hi; k++) total += P[k];
    const clarity = Math.min(1, lobe / total);

    // Sub-bin refinement: parabola through the log power around the peak.
    const a = Math.log(P[peak - 1] + 1e-30);
    const b = Math.log(P[peak] + 1e-30);
    const c = Math.log(P[peak + 1] + 1e-30);
    const den = a - 2 * b + c;
    let delta = den < 0 ? (0.5 * (a - c)) / den : 0;
    if (delta > 0.5) delta = 0.5;
    else if (delta < -0.5) delta = -0.5;
    const f0 = ((peak + delta) * sampleRate) / fftSize;
    return { f0, clarity, db };
  }
}

function emptyTrack(p: WhistleParams, frames: number): FrameTrack {
  return {
    sampleRate: p.sampleRate,
    hop: p.hop,
    window: p.window,
    length: frames,
    f0: new Float32Array(frames),
    clarity: new Float32Array(frames),
    db: new Float32Array(frames),
  };
}

/** Number of complete frames in `n` samples (frame i covers [i·hop, i·hop + window)). */
export function frameCount(n: number, window: number, hop: number): number {
  return n >= window ? Math.floor((n - window) / hop) + 1 : 0;
}

/** Spectral whistle track of a whole buffer. */
export function trackWhistleSync(samples: Float32Array, sampleRate: number): FrameTrack {
  const run = trackWhistleChunks(samples, sampleRate);
  while (!run.step(Infinity));
  return run.track;
}

/** The same in steps of `maxFrames` frames, so an async caller can yield in between. */
export function trackWhistleChunks(samples: Float32Array, sampleRate: number) {
  const p = whistleParams(sampleRate);
  const tracker = new WhistleTracker(p);
  const total = frameCount(samples.length, p.window, p.hop);
  const track = emptyTrack(p, total);
  let i = 0;
  return {
    track,
    total,
    get done() {
      return i;
    },
    /** Analyses up to `maxFrames` more frames; true when finished. */
    step(maxFrames: number): boolean {
      const end = Math.min(total, i + maxFrames);
      for (; i < end; i++) {
        const r = tracker.detect(samples, i * p.hop);
        track.f0[i] = r.f0;
        track.clarity[i] = r.clarity;
        track.db[i] = r.db;
      }
      return i >= total;
    },
  };
}
