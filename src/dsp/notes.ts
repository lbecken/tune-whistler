// From a frame-level pitch track to discrete notes.
//
// Steps (DECISIONS.md D4):
//  1. Voicing: a frame is part of a note when it is loud enough (adaptive threshold from the
//     recording's own noise floor) and periodic enough (MPM clarity, with hysteresis).
//  2. Short dropouts inside a note are bridged; tiny voiced islands (clicks) are removed.
//  3. Each voiced run is split where the pitch moves away from the running note pitch for long
//     enough (a real note change, not vibrato), and where the level dips sharply (a repeated
//     note re-articulated with the tongue without a full silence).
//  4. Segments shorter than the minimum note length are glides or scoops: their time is given to
//     the neighbouring notes.
//  5. Tuning: whistlers are rarely tuned to A440. The offset from the semitone grid is estimated
//     as a duration-weighted circular mean, locally in time so that slow drift is followed, and
//     removed before rounding to semitones.
import { type FrameTrack, frameTime, hzToMidi } from './pitch';

export interface DetectedNote {
  /** Seconds from the start of the recording. */
  start: number;
  end: number;
  /** Measured pitch as a fractional MIDI number (relative to the A4 reference). */
  pitch: number;
  /** Nearest semitone after tuning correction. */
  midi: number;
  /** Remaining deviation from `midi`, in cents, after tuning correction. */
  cents: number;
  /** Mean MPM clarity of the note's frames. */
  clarity: number;
  /** Mean level, dBFS. */
  db: number;
  /**
   * Optional (note segmentation, src/dsp/segment.ts, DECISIONS.md D18): 0 … 1, how clearly this
   * note beats its best alternative labelling; detectNotes does not set it.
   */
  confidence?: number;
  /** Optional: what that alternative is ('pitch', 'merge', 'split' or 'onset'; see segment.ts). */
  doubt?: 'pitch' | 'merge' | 'split' | 'onset';
  /**
   * Optional (the join step, src/dsp/join.ts, D22): 0 … 1, how likely this note only continues the
   * one before it. Missing on the first note and after a longer gap.
   */
  samePrev?: number;
  /**
   * Optional (D22): this note was joined from several; if it is two notes after all, the second
   * most likely starts `at` (s), and these are the two semitones.
   */
  cut?: { at: number; before: number; after: number };
}

export interface NoteDetectionOptions {
  /** Reference frequency of A4 in Hz. */
  a4: number;
  /** 0 (strict, ignores weak sounds) … 1 (picks up quiet, breathy whistles). */
  sensitivity: number;
  /** Notes shorter than this are treated as glides between notes. */
  minNoteSec: number;
  /** Follow slow tuning drift (true) or use one tuning offset for the whole recording. */
  followDrift: boolean;
  /**
   * Estimate each note's pitch from its stable core (frames whose pitch holds still, weighted by
   * clarity and level) instead of the trimmed median of the whole segment, so scoops and
   * fall-offs do not pull it. Off by default (DECISIONS.md D17).
   */
  stableCorePitch?: boolean;
  /**
   * Smooth the level over 3 frames before looking for re-articulation dips (default true, as
   * before). The frame level is already a ≈10 ms average; smoothing it again spreads a 30 ms dip
   * over 50 ms and makes it shallower (DECISIONS.md D17).
   */
  dipSmoothing?: boolean;
  /**
   * What a re-articulation dip is measured against (default 'max', as before): the loudest frame
   * within 200 ms on each side, or 'median': the median level of the 100 ms on each side, starting
   * 20 ms from the dip. The median is the note's sustained level; the maximum of a level that
   * fluctuates (tremolo, a pure tone fading in and out in a reverberant room) overstates it and
   * turns ordinary fluctuations into "dips" (DECISIONS.md D17).
   */
  dipReference?: 'max' | 'median';
  /**
   * Engine v4 (D22): notes are joined where a new note is less likely than this (0 … 1). 0 keeps
   * every note the search found; higher gives fewer notes. Set by the "fewer / more notes" slider.
   */
  joinBelow?: number;
}

export const DEFAULT_DETECTION: NoteDetectionOptions = {
  a4: 440,
  sensitivity: 0.5,
  minNoteSec: 0.06,
  followDrift: true,
};

export interface NoteDetectionResult {
  notes: DetectedNote[];
  /** Global tuning offset in cents (positive: the whistler was sharp of the reference). */
  tuningCents: number;
  /** Fraction of frames classified as voiced. */
  voicedRatio: number;
  levelThresholdDb: number;
  /** Smoothed pitch (MIDI float) per frame, NaN where unvoiced. For display. */
  contour: Float32Array;
}

interface Segment {
  a: number; // first frame
  b: number; // one past last frame
  run: number;
  /** True when the boundary before this segment is a silence or a level dip. */
  hardStart: boolean;
  pitch: number;
}

export function detectNotes(track: FrameTrack, options: Partial<NoteDetectionOptions> = {}): NoteDetectionResult {
  const o = { ...DEFAULT_DETECTION, ...options };
  const s = clamp(o.sensitivity, 0, 1);
  const n = track.length;
  const hopSec = track.hop / track.sampleRate;
  const contour = new Float32Array(n).fill(NaN);
  if (n === 0) return { notes: [], tuningCents: 0, voicedRatio: 0, levelThresholdDb: -200, contour };

  const pitch = new Float32Array(n);
  for (let i = 0; i < n; i++) pitch[i] = track.f0[i] > 0 ? hzToMidi(track.f0[i], o.a4) : NaN;

  // 1. Voicing.
  const thr = levelThreshold(track, s);
  const cOn = 0.9 - 0.1 * s;
  const cOff = cOn - 0.17;
  const voiced = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (!(track.f0[i] > 0) || track.db[i] < thr) continue;
    const need = i > 0 && voiced[i - 1] ? cOff : cOn;
    if (track.clarity[i] >= need) voiced[i] = 1;
  }
  // Hysteresis backwards too, so note onsets are not clipped.
  for (let i = n - 2; i >= 0; i--) {
    if (!voiced[i] && voiced[i + 1] && track.f0[i] > 0 && track.db[i] >= thr && track.clarity[i] >= cOff) voiced[i] = 1;
  }

  // 2. Bridge short dropouts (clarity glitches at full level) and drop tiny islands.
  const maxGap = 3;
  for (let i = 1; i < n; i++) {
    if (voiced[i] || !voiced[i - 1]) continue;
    let j = i;
    while (j < n && !voiced[j] && j - i < maxGap + 1) j++;
    if (j < n && voiced[j] && j - i <= maxGap) {
      let loud = true;
      for (let k = i; k < j; k++) if (track.db[k] < thr) loud = false;
      if (loud && Math.abs(pitch[i - 1] - pitch[j]) < 1) {
        for (let k = i; k < j; k++) {
          voiced[k] = 1;
          pitch[k] = pitch[i - 1] + ((pitch[j] - pitch[i - 1]) * (k - i + 1)) / (j - i + 1);
        }
      }
    }
    i = j;
  }
  const minIsland = 3;
  for (let i = 0; i < n; ) {
    if (!voiced[i]) {
      i++;
      continue;
    }
    let j = i;
    while (j < n && voiced[j]) j++;
    if (j - i < minIsland) voiced.fill(0, i, j);
    i = j;
  }

  let voicedCount = 0;
  const runs: Array<[number, number]> = [];
  for (let i = 0; i < n; ) {
    if (!voiced[i]) {
      i++;
      continue;
    }
    let j = i;
    while (j < n && voiced[j]) j++;
    runs.push([i, j]);
    voicedCount += j - i;
    i = j;
  }

  // Level for dip detection, smoothed over 3 frames unless `dipSmoothing` is false.
  const dbs = new Float32Array(n);
  const dipSpan = o.dipSmoothing === false ? 0 : 1;
  for (let i = 0; i < n; i++) {
    const lo = Math.max(0, i - dipSpan);
    const hi = Math.min(n - 1, i + dipSpan);
    let sum = 0;
    for (let k = lo; k <= hi; k++) sum += track.db[k];
    dbs[i] = sum / (hi - lo + 1);
  }

  const minF = Math.max(2, Math.round(o.minNoteSec / hopSec));
  const confirm = Math.max(2, Math.round(0.03 / hopSec));
  const splitThr = 0.6;
  const dipDb = 9 - 4 * s;
  const scratch: number[] = [];

  const stableSegs: Segment[] = [];
  runs.forEach(([a, b], runIndex) => {
    // 3a. Median-smoothed pitch inside the run (also repairs isolated octave jumps).
    const p = new Float32Array(b - a);
    for (let i = a; i < b; i++) {
      scratch.length = 0;
      for (let k = Math.max(a, i - 2); k <= Math.min(b - 1, i + 2); k++) scratch.push(pitch[k]);
      p[i - a] = median(scratch);
      contour[i] = p[i - a];
    }
    const P = (i: number) => p[i - a];

    // 3b. Split where the pitch leaves the current note.
    const cuts: Array<{ at: number; hard: boolean }> = [];
    let segStart = a;
    let devStart = -1;
    let devSide = 0;
    for (let i = a + 1; i < b; i++) {
      const refEnd = devStart >= 0 ? devStart : i;
      const refStart = Math.max(segStart, refEnd - 40);
      scratch.length = 0;
      for (let k = refStart; k < refEnd; k++) scratch.push(P(k));
      const ref = scratch.length ? median(scratch) : P(i);
      const d = P(i) - ref;
      if (Math.abs(d) > splitThr) {
        const side = Math.sign(d);
        if (devStart < 0 || side !== devSide) {
          devStart = i;
          devSide = side;
        }
        if (i - devStart + 1 >= confirm) {
          cuts.push({ at: devStart, hard: false });
          segStart = devStart;
          devStart = -1;
        }
      } else {
        devStart = -1;
      }
    }

    // 3c. Split at sharp level dips (re-articulated notes).
    const bounds = [a, ...cuts.map((c) => c.at), b];
    const hardAt = new Set<number>();
    for (let si = 0; si < bounds.length - 1; si++) {
      const sa = bounds[si];
      const sb = bounds[si + 1];
      for (let j = sa + minF; j < sb - minF; j++) {
        if (!(dbs[j] <= dbs[j - 1] && dbs[j] <= dbs[j + 1])) continue;
        let before = -Infinity;
        let after = -Infinity;
        if (o.dipReference === 'median') {
          // The sustained level on each side: frames 3–12 away (20 ms clear of the dip's flanks,
          // about the length of a short note).
          scratch.length = 0;
          for (let k = Math.max(sa, j - 12); k < j - 2; k++) scratch.push(dbs[k]);
          before = scratch.length ? median(scratch) : -Infinity;
          scratch.length = 0;
          for (let k = j + 3; k < Math.min(sb, j + 13); k++) scratch.push(dbs[k]);
          after = scratch.length ? median(scratch) : -Infinity;
        } else {
          for (let k = Math.max(sa, j - 20); k < j; k++) before = Math.max(before, dbs[k]);
          for (let k = j + 1; k < Math.min(sb, j + 21); k++) after = Math.max(after, dbs[k]);
        }
        if (before - dbs[j] >= dipDb && after - dbs[j] >= dipDb) {
          cuts.push({ at: j, hard: true });
          hardAt.add(j);
          j += minF;
        }
      }
    }
    cuts.sort((x, y) => x.at - y.at);

    // 3d. Step check: a segment whose two parts sit at clearly different pitches is two notes
    // (catches semitone steps blurred by vibrato and glides, which the running test can miss).
    const stepCuts: number[] = [];
    const stepSplit = (sa: number, sb: number) => {
      if (sb - sa < 2 * minF) return;
      let total = 0;
      for (let i = sa; i < sb; i++) total += P(i);
      let left = 0;
      let bestK = -1;
      let bestScore = 0;
      for (let k = sa + 1; k < sb; k++) {
        left += P(k - 1);
        if (k - sa < minF || sb - k < minF) continue;
        const nl = k - sa;
        const nr = sb - k;
        const diff = Math.abs(left / nl - (total - left) / nr);
        const score = diff * Math.sqrt((nl * nr) / (nl + nr));
        if (score > bestScore) {
          bestScore = score;
          bestK = k;
        }
      }
      if (bestK < 0) return;
      scratch.length = 0;
      for (let i = sa; i < bestK; i++) scratch.push(P(i));
      const ml = median(scratch);
      scratch.length = 0;
      for (let i = bestK; i < sb; i++) scratch.push(P(i));
      const mr = median(scratch);
      if (Math.abs(ml - mr) < 0.7) return;
      stepCuts.push(bestK);
      stepSplit(sa, bestK);
      stepSplit(bestK, sb);
    };
    const pre = [a, ...cuts.map((c) => c.at), b];
    for (let k = 0; k < pre.length - 1; k++) stepSplit(pre[k], pre[k + 1]);
    for (const at of stepCuts) cuts.push({ at, hard: false });
    cuts.sort((x, y) => x.at - y.at);
    const edges = [a, ...cuts.map((c) => c.at), b];

    // 4. Keep segments long enough to be notes; give glide time to neighbours.
    const segs: Segment[] = [];
    for (let k = 0; k < edges.length - 1; k++) {
      const sa = edges[k];
      const sb = edges[k + 1];
      if (sb <= sa) continue;
      segs.push({ a: sa, b: sb, run: runIndex, hardStart: k === 0 || hardAt.has(sa), pitch: NaN });
    }
    // A short segment whose pitch keeps moving is a glide, not a note.
    const isGlide = (g: Segment) => {
      const len = g.b - g.a;
      if (len >= 2 * minF || len < 6) return false;
      // Look at the middle half only: real short notes are often entered and left with a
      // glide, but their middle holds still.
      const q = Math.floor(len / 4);
      const head = (P(g.a + q) + P(g.a + q + 1)) / 2;
      const tail = (P(g.b - q - 2) + P(g.b - q - 1)) / 2;
      return Math.abs(tail - head) > 0.5;
    };
    const keep = segs.filter((g) => g.b - g.a >= minF && !isGlide(g));
    if (keep.length === 0) {
      if (b - a >= minF) keep.push({ a, b, run: runIndex, hardStart: true, pitch: NaN });
      else return;
    }
    for (const g of keep) g.pitch = robustPitch(P, g.a, g.b, scratch);
    // A dip between two kept segments marks the boundary as hard even if the dip itself fell
    // inside a dropped glide segment.
    for (let k = 1; k < keep.length; k++) {
      for (const h of hardAt) if (h > keep[k - 1].a && h <= keep[k].a) keep[k].hardStart = true;
    }
    keep[0].a = a;
    keep[0].hardStart = true;
    keep[keep.length - 1].b = b;
    for (let k = 1; k < keep.length; k++) {
      const prev = keep[k - 1];
      const cur = keep[k];
      if (prev.b < cur.a) {
        const mid = Math.round((prev.b + cur.a) / 2);
        prev.b = mid;
        cur.a = mid;
      }
    }
    stableSegs.push(...keep);
  });

  // 5. Tuning.
  const centre = (g: Segment) => frameTime(track, (g.a + g.b) / 2);
  const weightOf = (g: Segment) => (g.b - g.a) * hopSec * meanOf(track.clarity, g.a, g.b);
  const devs = stableSegs.map((g) => g.pitch - Math.round(g.pitch));
  const weights = stableSegs.map(weightOf);
  const globalOffset = circularMean(devs, weights);
  const driftSigma = 5; // seconds
  // Local offsets are unwrapped in time order: a whistler drifting from +30 to +70 cents must
  // keep the same note names, not jump a semitone halfway through (the tune as a whole may then
  // read a semitone away from concert pitch, which the transpose control fixes).
  const offsets: number[] = [];
  let prevOffset = globalOffset;
  for (const g of stableSegs) {
    let off = globalOffset;
    if (o.followDrift) {
      const t = centre(g);
      const w = weights.map((wj, j) => wj * Math.exp(-((centre(stableSegs[j]) - t) ** 2) / (2 * driftSigma * driftSigma)));
      const local = circularMean(devs, w);
      const wl = w.reduce((x, y) => x + y, 0);
      // Blend with the global value so that a single local note cannot pull the offset around.
      off = globalOffset + (wl / (wl + 0.3)) * wrapHalf(local - globalOffset);
    }
    off = prevOffset + wrapHalf(off - prevOffset);
    offsets.push(off);
    prevOffset = off;
  }

  // 6. Merge neighbours that land on the same semitone without a hard boundary between them.
  type Work = { g: Segment; midi: number; offset: number };
  const work: Work[] = stableSegs.map((g, i) => ({ g, offset: offsets[i], midi: Math.round(g.pitch - offsets[i]) }));
  const merged: Work[] = [];
  for (const w of work) {
    const last = merged[merged.length - 1];
    if (last && last.g.run === w.g.run && !w.g.hardStart && last.midi === w.midi && last.g.b === w.g.a) {
      const la = last.g.b - last.g.a;
      const wa = w.g.b - w.g.a;
      last.g = { ...last.g, b: w.g.b, pitch: (last.g.pitch * la + w.g.pitch * wa) / (la + wa) };
      continue;
    }
    merged.push({ ...w, g: { ...w.g } });
  }

  // 7. Optionally re-measure each final note's pitch from its stable core. Only here, after the
  // merge: the pieces a note is cut into (e.g. by a wide vibrato) are judged on the trimmed
  // median, and a piece's still frames are its vibrato extremes, which would keep it apart.
  if (o.stableCorePitch) {
    const P = (i: number) => contour[i];
    for (const w of merged) {
      w.g.pitch = stableCorePitch(P, w.g.a, w.g.b, track, scratch);
      w.midi = Math.round(w.g.pitch - w.offset);
    }
  }

  const notes: DetectedNote[] = merged.map(({ g, offset, midi }) => {
    const start = frameTime(track, g.a) - hopSec / 2;
    const end = frameTime(track, g.b - 1) + hopSec / 2;
    return {
      start: Math.max(0, start),
      end,
      pitch: g.pitch,
      midi,
      cents: Math.round((g.pitch - offset - midi) * 100),
      clarity: meanOf(track.clarity, g.a, g.b),
      db: meanOf(track.db, g.a, g.b),
    };
  });

  return {
    notes,
    tuningCents: Math.round(globalOffset * 100),
    voicedRatio: voicedCount / n,
    levelThresholdDb: thr,
    contour,
  };
}

/** Adaptive loudness threshold: above the noise floor, below the loud periodic frames. */
export function levelThreshold(track: FrameTrack, sensitivity: number): number {
  const all: number[] = [];
  const periodic: number[] = [];
  for (let i = 0; i < track.length; i++) {
    const d = track.db[i];
    if (!Number.isFinite(d) || d < -150) continue;
    all.push(d);
    if (track.f0[i] > 0 && track.clarity[i] >= 0.9) periodic.push(d);
  }
  if (all.length === 0) return 0;
  all.sort((x, y) => x - y);
  periodic.sort((x, y) => x - y);
  const floor = percentile(all, 0.1);
  const peak = periodic.length >= 5 ? percentile(periodic, 0.9) : percentile(all, 0.98);
  const range = 20 + 30 * sensitivity;
  const thr = Math.max(floor + 6, peak - range);
  return Math.max(-75, Math.min(thr, peak - 12));
}

function robustPitch(P: (i: number) => number, a: number, b: number, scratch: number[]): number {
  const len = b - a;
  const trim = len >= 8 ? Math.floor(len * 0.15) : 0;
  scratch.length = 0;
  for (let i = a + trim; i < b - trim; i++) scratch.push(P(i));
  return median(scratch);
}

/**
 * Largest pitch slope (semitones per second) of a frame that counts as holding still: the peak
 * slope of a ±30-cent, 6 Hz vibrato (2π · 6 · 0.3 ≈ 11 st/s), typical of whistling and humming.
 * Scoops, overshoots and fall-offs (50–200 cents in 20–120 ms) are mostly faster.
 */
export const STABLE_SLOPE_ST_PER_SEC = 12;

/**
 * Note pitch from its stable core: a clarity × amplitude weighted median over the frames whose
 * local pitch slope is below STABLE_SLOPE_ST_PER_SEC. Falls back to the trimmed median when the
 * note is too short (< 6 frames) or fewer than a third of its frames hold still.
 */
function stableCorePitch(P: (i: number) => number, a: number, b: number, track: FrameTrack, scratch: number[]): number {
  const len = b - a;
  if (len < 6) return robustPitch(P, a, b, scratch);
  const hopSec = track.hop / track.sampleRate;
  const maxStep = STABLE_SLOPE_ST_PER_SEC * hopSec;
  const vals: number[] = [];
  const ws: number[] = [];
  for (let i = a; i < b; i++) {
    const lo = Math.max(a, i - 1);
    const hi = Math.min(b - 1, i + 1);
    const slope = Math.abs(P(hi) - P(lo)) / (hi - lo);
    if (!(slope <= maxStep) || !Number.isFinite(P(i))) continue;
    vals.push(P(i));
    ws.push(Math.max(1e-6, track.clarity[i]) * Math.pow(10, track.db[i] / 20));
  }
  if (vals.length < Math.max(3, len / 3)) return robustPitch(P, a, b, scratch);
  return weightedMedian(vals, ws);
}

function weightedMedian(values: number[], weights: number[]): number {
  const idx = values.map((_, i) => i).sort((x, y) => values[x] - values[y]);
  let total = 0;
  for (const w of weights) total += w;
  let acc = 0;
  for (const i of idx) {
    acc += weights[i];
    if (acc >= total / 2) return values[i];
  }
  return values[idx[idx.length - 1]];
}

export function circularMean(values: number[], weights: number[]): number {
  let sx = 0;
  let sy = 0;
  for (let i = 0; i < values.length; i++) {
    const t = 2 * Math.PI * values[i];
    sx += weights[i] * Math.cos(t);
    sy += weights[i] * Math.sin(t);
  }
  if (sx === 0 && sy === 0) return 0;
  return Math.atan2(sy, sx) / (2 * Math.PI);
}

function wrapHalf(x: number): number {
  return x - Math.round(x);
}

function meanOf(a: Float32Array, from: number, to: number): number {
  let s = 0;
  for (let i = from; i < to; i++) s += a[i];
  return to > from ? s / (to - from) : 0;
}

export function median(values: number[]): number {
  if (values.length === 0) return NaN;
  const v = values.slice().sort((x, y) => x - y);
  const m = v.length >> 1;
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

function percentile(sorted: number[], q: number): number {
  if (sorted.length === 0) return NaN;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.round(q * (sorted.length - 1))));
  return sorted[idx];
}

function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x));
}
