// Capture dropouts (DECISIONS.md D21): short runs of digital silence inside sound, left by a
// glitch of the capture chain (an audio-thread underrun that delivers a zero-filled block, or
// samples the recorder never received and padded with zeros, src/audio/capture.ts). Nobody can
// re-articulate a note in 10 ms, and a real dip, however short, is never digital silence: a
// microphone in a room always delivers some noise. So these runs are bridged by the analysis
// (src/dsp/analyze.ts) instead of being heard as note boundaries. Pure and Node-compatible.
//
// The rule: a run of samples with |x| < DROPOUT_ZERO (they are 0 in a 16-bit file) is a dropout
// when
// - it lasts DROPOUT_MIN_SEC … DROPOUT_MAX_SEC,
// - it touches neither end of the take (leading/trailing digital silence is not inside sound), and
// - the DROPOUT_FLANK_SEC of audio on each side of it is clearly above the take's noise floor
//   (flankThresholdDb). A zero run between quiet stretches (a muted input, a noise gate) is not
//   inside a note, so bridging it would change nothing that matters; leaving it alone keeps the
//   rule from ever touching real silence.

/** A range of samples, [start, end). */
export interface SampleRange {
  start: number;
  end: number;
}

/**
 * Largest |x| that counts as zero: half a 16-bit step. Such samples are 0 in a 16-bit WAV, and a
 * float capture's zero-filled block is exactly 0. Real audio crosses zero within a few samples
 * at this level (even a 70 Hz tone at −60 dBFS stays this close to zero for only ≈ 3), and the
 * noise of a real microphone in a quiet room is several steps: 1 ms of it never stays below this.
 */
export const DROPOUT_ZERO = 1 / 65536;
/**
 * Shortest run (s). 1 ms is 44–48 samples: far longer than any zero crossing, and shorter than one
 * Web Audio render quantum (128 samples), the smallest block a capture glitch can lose.
 */
export const DROPOUT_MIN_SEC = 0.001;
/**
 * Longest run that is bridged (s). Deliberate re-articulation dips last ≳ 20–30 ms and are never
 * digital silence; a 40 ms hole is about as long as a glitch gets before it is a real gap in the
 * take. Longer runs are left as they are: the note stage hears them as a break.
 */
export const DROPOUT_MAX_SEC = 0.04;
/** Audio measured on each side of a run (s). */
export const DROPOUT_FLANK_SEC = 0.01;
/** Flanks must be this far above the take's noise floor (the 10th percentile 10 ms level) … */
export const DROPOUT_FLOOR_MARGIN_DB = 15;
/** … unless that is above the take's loud level (90th percentile) minus this (a take that is all tone). */
export const DROPOUT_LOUD_MARGIN_DB = 25;
/** … and never below this (dBFS, ≈ 3 16-bit steps RMS). */
export const DROPOUT_ABS_MIN_DB = -80;

const dbOf = (ms: number) => (ms > 0 ? 10 * Math.log10(ms) : -Infinity);

/** Candidate zero runs: inside the take and of a bridgeable length. O(n), allocation-light. */
function zeroRuns(x: Float32Array, minLen: number, maxLen: number): SampleRange[] {
  const out: SampleRange[] = [];
  const n = x.length;
  let i = 0;
  while (i < n) {
    if (Math.abs(x[i]) >= DROPOUT_ZERO) {
      i++;
      continue;
    }
    const start = i;
    while (i < n && Math.abs(x[i]) < DROPOUT_ZERO) i++;
    const len = i - start;
    if (start > 0 && i < n && len >= minLen && len <= maxLen) out.push({ start, end: i });
  }
  return out;
}

/** 10 ms block levels (dBFS) of the take, leaving out blocks that are mostly digital silence. */
function blockLevels(x: Float32Array, block: number): number[] {
  const out: number[] = [];
  for (let b = 0; b + block <= x.length; b += block) {
    let acc = 0;
    let zeros = 0;
    for (let i = b; i < b + block; i++) {
      const v = x[i];
      if (Math.abs(v) < DROPOUT_ZERO) zeros++;
      acc += v * v;
    }
    if (zeros * 2 < block) out.push(dbOf(acc / block));
  }
  return out;
}

/**
 * The level (dBFS) a run's flanks must reach: max(DROPOUT_ABS_MIN_DB, min(floor +
 * DROPOUT_FLOOR_MARGIN_DB, loud − DROPOUT_LOUD_MARGIN_DB)) from the take's 10 ms block levels;
 * Infinity when the take has no blocks that are not digital silence.
 */
export function flankThresholdDb(x: Float32Array, sampleRate: number): number {
  const levels = blockLevels(x, Math.max(1, Math.round(sampleRate * 0.01))).sort((a, b) => a - b);
  if (levels.length === 0) return Infinity;
  const q = (p: number) => levels[Math.min(levels.length - 1, Math.floor(p * levels.length))];
  return Math.max(DROPOUT_ABS_MIN_DB, Math.min(q(0.1) + DROPOUT_FLOOR_MARGIN_DB, q(0.9) - DROPOUT_LOUD_MARGIN_DB));
}

/** RMS level (dBFS) of x[from, to) over its non-zero samples; −Infinity if fewer than half are. */
function flankDb(x: Float32Array, from: number, to: number): number {
  from = Math.max(0, from);
  to = Math.min(x.length, to);
  let acc = 0;
  let count = 0;
  for (let i = from; i < to; i++) {
    const v = x[i];
    if (Math.abs(v) >= DROPOUT_ZERO) {
      acc += v * v;
      count++;
    }
  }
  return count * 2 >= to - from && count > 0 ? dbOf(acc / count) : -Infinity;
}

/** Capture dropouts in a take (see the rule at the top of this file), in time order. */
export function findDropouts(x: Float32Array, sampleRate: number): SampleRange[] {
  const minLen = Math.max(2, Math.round(DROPOUT_MIN_SEC * sampleRate));
  const maxLen = Math.round(DROPOUT_MAX_SEC * sampleRate);
  const runs = zeroRuns(x, minLen, maxLen);
  if (runs.length === 0) return runs; // the usual case: no block levels needed
  const thr = flankThresholdDb(x, sampleRate);
  if (!Number.isFinite(thr)) return [];
  const flank = Math.max(1, Math.round(DROPOUT_FLANK_SEC * sampleRate));
  return runs.filter((r) => flankDb(x, r.start - flank, r.start) >= thr && flankDb(x, r.end, r.end + flank) >= thr);
}

/** Count, total and longest duration of some ranges, in ms (CaptureInfo, reports). */
export function rangeStats(ranges: readonly SampleRange[], sampleRate: number): { count: number; totalMs: number; maxMs: number } {
  let total = 0;
  let max = 0;
  for (const r of ranges) {
    total += r.end - r.start;
    max = Math.max(max, r.end - r.start);
  }
  const ms = (s: number) => Math.round((s / sampleRate) * 10000) / 10;
  return { count: ranges.length, totalMs: ms(total), maxMs: ms(max) };
}

/**
 * Frames of a track (frame i covers samples [i·hop + offset, i·hop + offset + span)) that overlap
 * a range widened by `pad` samples on each side, as inclusive frame ranges merged where they touch.
 */
export function framesTouching(ranges: readonly SampleRange[], frameCount: number, hop: number, offset: number, span: number, pad = 0): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const r of ranges) {
    // Frame i overlaps when i·hop + offset < end + pad and i·hop + offset + span > start − pad.
    const first = Math.max(0, Math.floor((r.start - pad - offset - span) / hop) + 1);
    const last = Math.min(frameCount - 1, Math.ceil((r.end + pad - offset) / hop) - 1);
    if (last < first) continue;
    const prev = out[out.length - 1];
    if (prev && first <= prev[1] + 1) prev[1] = Math.max(prev[1], last);
    else out.push([first, last]);
  }
  return out;
}
