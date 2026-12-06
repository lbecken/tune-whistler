// Onset strength aligned to a frame track (DECISIONS.md D18): evidence that a note is
// (re-)articulated at a frame, for the note segmentation (src/dsp/segment.ts).
//
// Two cues from a short STFT (Hann, the power of two ≥ 20 ms, centred on each frame's centre):
// - spectral flux: the half-wave rectified increase of the magnitude spectrum (100 Hz – 5 kHz)
//   from the previous frame, as a fraction of the frame's total magnitude. A re-attack adds
//   energy across the tone's lobe(s) and harmonics within one or two hops, even when reverb fills
//   most of the level dip before it.
// - complex-domain deviation at the tonal bins (the main lobes of f0 and its harmonics), Bello /
//   Duxbury style: how far each bin is from the value predicted by continuing the previous frame's
//   magnitude and phase advance, relative to its magnitude. A steady tone (or a slow vibrato) is
//   predicted almost exactly; a re-attacked tone restarts with a new phase or a brief frequency
//   glitch, and its magnitude jumps.
// Each cue is taken above its local background (see BACKGROUND_*: the note's own fluctuation,
// e.g. vibrato beating against a room), expressed in units of about the fluctuation a held note
// exceeds ~2% of the time on the development takes, and the two are summed.
// Dropped (see D18 for the numbers): out-of-lobe "consonant" energy bursts (air noise and
// reverberation mask the 5–15 ms burst), the dip in tonality (clarity) and the level dip / rise,
// which add nothing to these two. The level rise alone is the fallback for tracks without audio.
// Frames disturbed by a capture dropout (src/dsp/dropout.ts, D21) carry no onset evidence.
import { type SampleRange, framesTouching } from './dropout';
import { RealFFT } from './fft';
import type { FrameTrack } from './pitch';

/** Flux of one onset unit: the spectrum's magnitude grows by 20% of its total in one hop. */
export const ONSET_FLUX_UNIT = 0.2;
/** Complex-domain deviation of one onset unit (relative to the bins' magnitude). */
export const ONSET_PHASE_UNIT = 0.25;
/** Fallback (frame track only): level rise over ≤ 40 ms (dB) worth one onset unit. */
export const ONSET_RISE_UNIT_DB = 3.5;
/**
 * Local background of a cue: its 85th percentile over the ±150 ms around a frame (about one
 * vibrato cycle each side), leaving out the frame's own ±20 ms. An onset must stand out from the
 * strongest fluctuations around it (vibrato beating against a room, tremolo), so the same peak
 * counts for less in a fluctuating stretch than in a steady one.
 */
const BACKGROUND_FRAMES = 15;
const BACKGROUND_QUANTILE = 0.85;
const BACKGROUND_SKIP = 2;
const BAND_LO = 100;
const TONAL_HI = 5000;

export interface OnsetCues {
  /** Normalised spectral flux per frame. */
  flux: Float32Array;
  /** Complex-domain deviation at the tonal bins per frame. */
  phase: Float32Array;
}

/** STFT length of the onset cues: the power of two ≥ 20 ms. */
export function onsetFftSize(sampleRate: number): number {
  let N = 64;
  while (N < sampleRate * 0.02) N *= 2;
  return N;
}

/** The raw cues for every frame of `track`, from the (filtered) take `x` it was made from. */
export function onsetCues(x: Float32Array, track: FrameTrack): OnsetCues {
  const sr = track.sampleRate;
  const N = onsetFftSize(sr);
  const fft = new RealFFT(N);
  const win = new Float64Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
  const frame = new Float64Array(N);
  const half = N / 2;
  const re = [new Float64Array(half + 1), new Float64Array(half + 1), new Float64Array(half + 1)];
  const im = [new Float64Array(half + 1), new Float64Array(half + 1), new Float64Array(half + 1)];
  const df = sr / N;
  const kLo = Math.max(1, Math.round(BAND_LO / df));
  const kHi = Math.min(half - 1, Math.floor(Math.min(TONAL_HI, 0.45 * sr) / df));
  const n = track.length;
  const flux = new Float32Array(n);
  const phase = new Float32Array(n);
  const tonal = new Uint8Array(half + 1);
  const prevMag = new Float64Array(half + 1);
  for (let f = 0; f < n; f++) {
    const from = Math.round(f * track.hop + track.window / 2 - N / 2);
    for (let i = 0; i < N; i++) {
      const s = from + i;
      frame[i] = s >= 0 && s < x.length ? x[s] * win[i] : 0;
    }
    const R = re[f % 3];
    const I = im[f % 3];
    const R1 = re[(f + 2) % 3];
    const I1 = im[(f + 2) % 3];
    const R2 = re[(f + 1) % 3];
    const I2 = im[(f + 1) % 3];
    fft.spectrum(frame, R, I);
    tonal.fill(0);
    const f0 = track.f0[f];
    if (f0 > 0) {
      for (let h = 1; h * f0 <= TONAL_HI && h * f0 < 0.45 * sr; h++) {
        const kc = Math.round((h * f0) / df);
        for (let k = Math.max(kLo, kc - 2); k <= Math.min(kHi, kc + 2); k++) tonal[k] = 1;
      }
    }
    let num = 0;
    let den = 0;
    let up = 0;
    let sum = 0;
    for (let k = kLo; k <= kHi; k++) {
      const mag = Math.hypot(R[k], I[k]);
      if (tonal[k] && f >= 2) {
        const m1 = Math.hypot(R1[k], I1[k]);
        const a = 2 * Math.atan2(I1[k], R1[k]) - Math.atan2(I2[k], R2[k]);
        num += Math.hypot(R[k] - m1 * Math.cos(a), I[k] - m1 * Math.sin(a));
        den += mag + m1;
      }
      if (f >= 1) up += Math.max(0, mag - prevMag[k]);
      sum += mag;
      prevMag[k] = mag;
    }
    flux[f] = sum > 0 ? up / sum : 0;
    phase[f] = den > 0 ? num / den : 0;
  }
  return { flux, phase };
}

/**
 * Frames whose cues a capture dropout disturbs (inclusive ranges): those whose STFT window
 * touches it (widened by `pad` samples), plus the two after, whose flux and phase prediction
 * compare with those frames.
 */
export function onsetDropoutFrames(track: FrameTrack, dropouts: readonly SampleRange[], pad: number): Array<[number, number]> {
  const N = onsetFftSize(track.sampleRate);
  const spans = framesTouching(dropouts, track.length, track.hop, Math.round(track.window / 2 - N / 2), N, pad);
  const out: Array<[number, number]> = [];
  for (const [a, b0] of spans) {
    const b = Math.min(track.length - 1, b0 + 2);
    const prev = out[out.length - 1];
    if (prev && a <= prev[1] + 1) prev[1] = Math.max(prev[1], b);
    else out.push([a, b]);
  }
  return out;
}

/** Mask of the frames whose cues capture dropouts disturb (onsetDropoutFrames); null if none. */
export function dropoutMask(track: FrameTrack, dropouts: readonly SampleRange[], pad: number): Uint8Array | null {
  const spans = onsetDropoutFrames(track, dropouts, pad);
  if (spans.length === 0) return null;
  const m = new Uint8Array(track.length);
  for (const [a, b] of spans) m.fill(1, a, b + 1);
  return m;
}

/**
 * A copy of `a` with each run of masked frames replaced by the median of the unmasked values
 * within ±BACKGROUND_FRAMES of it: what a held note's cue typically is there, so the run counts
 * in the background of the frames around it like the note it interrupted.
 */
function fillMasked(a: Float32Array, mask: Uint8Array): Float32Array {
  const out = a.slice();
  const n = a.length;
  for (let i = 0; i < n; ) {
    if (!mask[i]) {
      i++;
      continue;
    }
    let j = i;
    while (j < n && mask[j]) j++;
    const vals: number[] = [];
    for (let k = Math.max(0, i - BACKGROUND_FRAMES); k < Math.min(n, j + BACKGROUND_FRAMES); k++) if (!mask[k]) vals.push(a[k]);
    vals.sort((x, y) => x - y);
    const v = vals.length ? vals[vals.length >> 1] : 0;
    out.fill(v, i, j);
    i = j;
  }
  return out;
}

/**
 * Each value minus its local background: the BACKGROUND_QUANTILE of the values within
 * ±BACKGROUND_FRAMES, leaving out ±BACKGROUND_SKIP around the frame itself; floored at 0.
 * Frames marked in `skip` are 0.
 */
function aboveBackground(a: ArrayLike<number>, skip: Uint8Array | null = null): Float32Array {
  const n = a.length;
  const out = new Float32Array(n);
  const buf: number[] = [];
  for (let i = 0; i < n; i++) {
    if (skip?.[i]) continue;
    buf.length = 0;
    for (let k = Math.max(0, i - BACKGROUND_FRAMES); k <= Math.min(n - 1, i + BACKGROUND_FRAMES); k++) {
      if (Math.abs(k - i) > BACKGROUND_SKIP) buf.push(a[k]);
    }
    if (buf.length === 0) {
      out[i] = Math.max(0, a[i]);
      continue;
    }
    buf.sort((x, y) => x - y);
    out[i] = Math.max(0, a[i] - buf[Math.min(buf.length - 1, Math.floor(BACKGROUND_QUANTILE * buf.length))]);
  }
  return out;
}

/**
 * Onset strength in onset units per frame, from the audio cues. Frames marked in `skip` (disturbed
 * by a capture dropout, dropoutMask; D21) get 0, and count in the background of the frames around
 * them as the median cue nearby (fillMasked): the glitch's own flux and phase spike neither makes
 * an onset nor, by raising the background, hides a real one next to it. (Leaving those frames
 * out of the background instead, or interpolating across them, each lost a real re-articulation
 * 0.1 s from a dropout on the development takes; the median lost none.)
 */
export function onsetStrength(cues: OnsetCues, skip: Uint8Array | null = null): Float32Array {
  const f = aboveBackground(skip ? fillMasked(cues.flux, skip) : cues.flux, skip);
  const p = aboveBackground(skip ? fillMasked(cues.phase, skip) : cues.phase, skip);
  const out = new Float32Array(f.length);
  for (let i = 0; i < f.length; i++) out[i] = f[i] / ONSET_FLUX_UNIT + p[i] / ONSET_PHASE_UNIT;
  return out;
}

/**
 * Fallback onset strength from the frame track alone (stored tunes analysed before onset cues
 * existed): the rise of the frame level into frame i+1 from the lowest of the 30 ms before it,
 * above its local background like the audio cues.
 */
export function onsetStrengthFromTrack(track: FrameTrack): Float32Array {
  const n = track.length;
  const rise = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let lo = Infinity;
    for (let k = Math.max(0, i - 3); k <= i; k++) lo = Math.min(lo, track.db[k]);
    const r = track.db[Math.min(n - 1, i + 1)] - lo;
    rise[i] = Number.isFinite(r) ? Math.max(0, r) : 0;
  }
  const out = aboveBackground(rise);
  for (let i = 0; i < n; i++) out[i] /= ONSET_RISE_UNIT_DB;
  return out;
}

/** Extra margin (s) around a dropout within which an onset frame counts as touched by it. */
export const ONSET_DROPOUT_PAD_SEC = 0.002;

/**
 * Onset strength for a take: cues from the audio when given (bridged across `dropouts`, sample
 * ranges of `x`, D21), else the track-only fallback.
 */
export function trackOnsets(track: FrameTrack, x?: Float32Array, dropouts: readonly SampleRange[] = []): Float32Array {
  if (!x) return onsetStrengthFromTrack(track);
  const skip = dropouts.length ? dropoutMask(track, dropouts, Math.round(ONSET_DROPOUT_PAD_SEC * track.sampleRate)) : null;
  return onsetStrength(onsetCues(x, track), skip);
}
