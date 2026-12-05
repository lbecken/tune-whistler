// Accuracy metrics for the benchmark (DECISIONS.md D16). Pure functions, no I/O.
//
// The ground truth is the owner's corrected score, which has no reliable times in seconds, so
// everything here compares sequences: the order of notes (pitch) and their positions in ticks
// (rhythm). Every rate is `null` when there is nothing to divide by; nothing returns NaN.
import { type Score, type ScoreNote, barTicks } from '../src/music/score';
import { keyTonic } from '../src/music/theory';

// ---------------------------------------------------------------------------------------------
// Notes

export type NoteOpKind = 'correct' | 'wrongPitch' | 'merged' | 'missed' | 'split' | 'extra';
export type WrongPitchKind = 'semitone' | 'octave' | 'other';

export interface NoteOp {
  kind: NoteOpKind;
  /** Index into the truth sequence (null for split/extra). */
  t: number | null;
  /** Index into the prediction (null for merged/missed). */
  p: number | null;
  /** For wrongPitch: (prediction + shift) − truth, and its class. */
  diff?: number;
  sub?: WrongPitchKind;
}

export interface NoteCounts {
  truthCount: number;
  predCount: number;
  correct: number;
  wrongPitch: number;
  wrongSemitone: number;
  wrongOctave: number;
  wrongOther: number;
  /** Truth note fused into an equal neighbour (a repeated note heard as one). */
  merged: number;
  /** Truth note with no prediction (other than merged). */
  missed: number;
  /** Predicted note that is a fragment of an equal neighbour (one note heard as two). */
  split: number;
  /** Predicted note with no truth note (other than split). */
  extra: number;
}

export interface NoteMetrics extends NoteCounts {
  /** Semitones added to the prediction to line it up with the truth. */
  shift: number;
  /** Levenshtein distance after the shift (= the number of note errors). */
  distance: number;
  noteErrorRate: number | null;
  precision: number | null;
  recall: number | null;
  f1: number | null;
  exact: boolean;
  /** The alignment, in order. */
  ops: NoteOp[];
}

export const SHIFT_RANGE = 36;

/** Plain Levenshtein distance (unit costs). */
export function editDistance(a: readonly number[], b: readonly number[]): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

/**
 * The constant transposition k (semitones, |k| ≤ 36) of the prediction that minimises the edit
 * distance. Ties: prefer a multiple of 12 (the app and the owner move melodies by octaves), then
 * the smallest |k|, then k > 0.
 */
export function bestShift(truth: readonly number[], pred: readonly number[]): { shift: number; distance: number } {
  let best = { shift: 0, distance: editDistance(truth, pred) };
  const rank = (k: number) => [k % 12 === 0 ? 0 : 1, Math.abs(k), k > 0 ? 0 : 1];
  const better = (k: number, b: number) => {
    const x = rank(k);
    const y = rank(b);
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i];
    return false;
  };
  if (truth.length === 0 || pred.length === 0) return best;
  for (let k = -SHIFT_RANGE; k <= SHIFT_RANGE; k++) {
    const d = editDistance(truth, pred.map((m) => m + k));
    if (d < best.distance || (d === best.distance && better(k, best.shift))) best = { shift: k, distance: d };
  }
  return best;
}

/**
 * Levenshtein alignment with a backtrace. The table holds the distance between the *suffixes*
 * truth[i..] and pred[j..], and the path is traced from the start of the tune, at each step
 * preferring match/substitution, then deletion (a truth note without prediction), then insertion
 * (a predicted note without truth). Tracing from the start puts unavoidable gaps as late as
 * possible: when a repeated note is fused, the prediction lines up with the *first* repeat
 * (whose onset it shares) and the later one is the merged note; when a note is split, the first
 * fragment is the match and the later fragment is the split note.
 */
export function align(truth: readonly number[], pred: readonly number[]): Array<{ t: number | null; p: number | null }> {
  const n = truth.length;
  const m = pred.length;
  const d: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n; i >= 0; i--) {
    for (let j = m; j >= 0; j--) {
      if (i === n) d[i][j] = m - j;
      else if (j === m) d[i][j] = n - i;
      else d[i][j] = Math.min(d[i + 1][j + 1] + (truth[i] === pred[j] ? 0 : 1), d[i + 1][j] + 1, d[i][j + 1] + 1);
    }
  }
  const path: Array<{ t: number | null; p: number | null }> = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && d[i][j] === d[i + 1][j + 1] + (truth[i] === pred[j] ? 0 : 1)) {
      path.push({ t: i++, p: j++ });
    } else if (i < n && d[i][j] === d[i + 1][j] + 1) {
      path.push({ t: i++, p: null });
    } else {
      path.push({ t: null, p: j++ });
    }
  }
  return path;
}

function wrongPitchKind(diff: number): WrongPitchKind {
  const a = Math.abs(diff);
  if (a === 1) return 'semitone';
  if (a === 12 || a === 24) return 'octave';
  return 'other';
}

/** Compares two MIDI sequences (truth in score order, prediction in time order). */
export function noteMetrics(truth: readonly number[], pred: readonly number[]): NoteMetrics {
  const { shift, distance } = bestShift(truth, pred);
  const shifted = pred.map((m) => m + shift);
  const ops: NoteOp[] = align(truth, shifted).map(({ t, p }) => {
    if (t !== null && p !== null) {
      const diff = shifted[p] - truth[t];
      return diff === 0 ? { kind: 'correct', t, p } : { kind: 'wrongPitch', t, p, diff, sub: wrongPitchKind(diff) };
    }
    return t !== null ? { kind: 'missed', t, p } : { kind: 'extra', t, p };
  });

  // Merged / split: a deleted truth note (inserted predicted note) belongs to a run of equal
  // pitches, contiguous in its own sequence, that contains a correctly matched note. "Run" rather
  // than "neighbour" so that three repeats heard as one count as two merged notes.
  const truthOk = new Array<boolean>(truth.length).fill(false);
  const truthGone = new Array<boolean>(truth.length).fill(false);
  const predOk = new Array<boolean>(pred.length).fill(false);
  const predExtra = new Array<boolean>(pred.length).fill(false);
  for (const op of ops) {
    if (op.kind === 'correct') {
      truthOk[op.t!] = true;
      predOk[op.p!] = true;
    } else if (op.kind === 'missed') truthGone[op.t!] = true;
    else if (op.kind === 'extra') predExtra[op.p!] = true;
  }
  const runHasMatch = (seq: readonly number[], ok: boolean[], gone: boolean[], idx: number) => {
    for (const dir of [-1, 1]) {
      for (let k = idx + dir; k >= 0 && k < seq.length && seq[k] === seq[idx]; k += dir) {
        if (ok[k]) return true;
        if (!gone[k]) break;
      }
    }
    return false;
  };
  for (const op of ops) {
    if (op.kind === 'missed' && runHasMatch(truth, truthOk, truthGone, op.t!)) op.kind = 'merged';
    if (op.kind === 'extra' && runHasMatch(shifted, predOk, predExtra, op.p!)) op.kind = 'split';
  }

  const count = (k: NoteOpKind) => ops.filter((o) => o.kind === k).length;
  const wrong = ops.filter((o) => o.kind === 'wrongPitch');
  const counts: NoteCounts = {
    truthCount: truth.length,
    predCount: pred.length,
    correct: count('correct'),
    wrongPitch: wrong.length,
    wrongSemitone: wrong.filter((o) => o.sub === 'semitone').length,
    wrongOctave: wrong.filter((o) => o.sub === 'octave').length,
    wrongOther: wrong.filter((o) => o.sub === 'other').length,
    merged: count('merged'),
    missed: count('missed'),
    split: count('split'),
    extra: count('extra'),
  };
  return { ...counts, ...noteRates(counts), shift, distance, ops };
}

export function noteErrors(c: NoteCounts): number {
  return c.wrongPitch + c.merged + c.missed + c.split + c.extra;
}

function ratio(a: number, b: number): number | null {
  return b > 0 ? a / b : null;
}

function noteRates(c: NoteCounts) {
  const errors = noteErrors(c);
  return {
    noteErrorRate: ratio(errors, c.truthCount),
    precision: ratio(c.correct, c.predCount),
    recall: ratio(c.correct, c.truthCount),
    // The harmonic mean of precision and recall, written so that it is defined whenever either is.
    f1: ratio(2 * c.correct, c.truthCount + c.predCount),
    exact: errors === 0,
  };
}

// ---------------------------------------------------------------------------------------------
// Rhythm

export type TempoScale = 0.5 | 1 | 2;
/** Tried in this order; on equal error counts the earlier one wins. */
export const SCALES: TempoScale[] = [1, 0.5, 2];

export interface RhythmCounts {
  ioiCompared: number;
  ioiErrors: number;
  durationCompared: number;
  durationErrors: number;
  /** 0/0 when bar positions are not comparable (meter differs, scale ≠ 1, or turned off). */
  barCompared: number;
  barErrors: number;
}

export interface RhythmMetrics extends RhythmCounts {
  /** Factor applied to the predicted ticks (0.5 = the prediction was in double time). */
  scale: TempoScale;
  ioiErrorRate: number | null;
  durationErrorRate: number | null;
  barPositionErrorRate: number | null;
  /** (predicted qpm × scale) / truth qpm: 1.0 means the same tempo once the scale is applied. */
  tempoRatio: number | null;
  meterMatch: boolean;
  /** Same tonic and mode after transposing the predicted key by the note shift. */
  keyMatch: boolean;
  /** No IOI or duration error and no inserted or deleted note. */
  rhythmExact: boolean;
  /** Truth indices of the second note of each wrong IOI, and of each wrong duration. */
  ioiErrorAt: number[];
  durationErrorAt: number[];
  barErrorAt: number[];
}

const mod = (a: number, b: number) => ((a % b) + b) % b;
const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/**
 * Position of a tick within its bar. Score ticks count from the start of the first, possibly
 * partial, measure: with a pickup of p ticks the first barline is at tick p, so tick 0 lies
 * p ticks before a downbeat, i.e. at bar position barTicks − p (engrave.ts lays measures out the
 * same way). Hence position = (tick − pickup) mod barTicks.
 */
export function barPosition(tick: number, pickup: number, bar: number): number {
  return mod(tick - pickup, bar);
}

/**
 * Rhythm of the predicted score against the truth, over the note alignment's matched pairs
 * (correct or wrong pitch: rhythm is judged independently of pitch).
 *
 * - IOI: for consecutive alignment steps that are both matched pairs (no inserted or deleted
 *   note between them), the predicted inter-onset interval × scale must equal the truth's.
 *   Local on purpose: one early error is counted once, not for every later note.
 * - Duration: written length × scale equals the truth's, for matched pairs NOT directly followed
 *   by an inserted or deleted note (such a note's length necessarily absorbs or loses the
 *   neighbour's time; that error is already counted as merged/split/missed/extra).
 * - Bar position: (start − pickup) mod bar, each score with its own pickup and the truth's bar
 *   length; only when the meters match and the scale is 1.
 */
export function rhythmMetrics(truth: Score, pred: Score, notes: NoteMetrics, options: ScoreOptions = {}): RhythmMetrics {
  const T = truth.notes;
  const P = pred.notes;
  const ops = notes.ops;
  const matched = (o: NoteOp | undefined) => !!o && o.t !== null && o.p !== null;
  const ioiPairs: Array<[NoteOp, NoteOp]> = [];
  const durPairs: NoteOp[] = [];
  for (let i = 0; i < ops.length; i++) {
    const o = ops[i];
    if (!matched(o)) continue;
    const next = ops[i + 1];
    if (matched(next)) ioiPairs.push([o, next]);
    if (!next || matched(next)) durPairs.push(o);
  }
  const ioi = (n: ScoreNote[], a: number, b: number) => n[b].start - n[a].start;

  const evaluate = (s: TempoScale) => {
    const ioiErrorAt = ioiPairs.filter(([a, b]) => !same(ioi(P, a.p!, b.p!) * s, ioi(T, a.t!, b.t!))).map(([, b]) => b.t!);
    const durationErrorAt = durPairs.filter((o) => !same(P[o.p!].dur * s, T[o.t!].dur)).map((o) => o.t!);
    return { s, ioiErrorAt, durationErrorAt };
  };
  let best = evaluate(SCALES[0]);
  for (const s of SCALES.slice(1)) {
    const e = evaluate(s);
    if (
      e.ioiErrorAt.length < best.ioiErrorAt.length ||
      (e.ioiErrorAt.length === best.ioiErrorAt.length && e.durationErrorAt.length < best.durationErrorAt.length)
    ) {
      best = e;
    }
  }

  const meterMatch = truth.meter.num === pred.meter.num && truth.meter.den === pred.meter.den;
  const bar = barTicks(truth.meter);
  const barPairs = meterMatch && best.s === 1 && options.barPosition !== false ? ops.filter(matched) : [];
  const barErrorAt = barPairs
    .filter((o) => barPosition(P[o.p!].start, pred.pickup, bar) !== barPosition(T[o.t!].start, truth.pickup, bar))
    .map((o) => o.t!);

  const indels = notes.merged + notes.missed + notes.split + notes.extra;
  const tempoRatio = truth.qpm > 0 && pred.qpm > 0 ? (pred.qpm * best.s) / truth.qpm : null;
  const keyMatch = truth.key.mode === pred.key.mode && mod(keyTonic(pred.key) + notes.shift, 12) === keyTonic(truth.key);
  const counts: RhythmCounts = {
    ioiCompared: ioiPairs.length,
    ioiErrors: best.ioiErrorAt.length,
    durationCompared: durPairs.length,
    durationErrors: best.durationErrorAt.length,
    barCompared: barPairs.length,
    barErrors: barErrorAt.length,
  };
  return {
    ...counts,
    ...rhythmRates(counts),
    scale: best.s,
    tempoRatio,
    meterMatch,
    keyMatch,
    rhythmExact: counts.ioiErrors === 0 && counts.durationErrors === 0 && indels === 0,
    ioiErrorAt: best.ioiErrorAt,
    durationErrorAt: best.durationErrorAt,
    barErrorAt,
  };
}

function rhythmRates(c: RhythmCounts) {
  return {
    ioiErrorRate: ratio(c.ioiErrors, c.ioiCompared),
    durationErrorRate: ratio(c.durationErrors, c.durationCompared),
    barPositionErrorRate: ratio(c.barErrors, c.barCompared),
  };
}

// ---------------------------------------------------------------------------------------------
// One clip, and groups of clips

export interface ClipMetrics {
  notes: NoteMetrics;
  rhythm: RhythmMetrics;
}

export interface ScoreOptions {
  /** false: the truth has no meaningful barlines (random synthetic rhythms); bar position is not judged. */
  barPosition?: boolean;
}

/** Scores a predicted score against the truth score. */
export function scoreClip(truth: Score, pred: Score, options: ScoreOptions = {}): ClipMetrics {
  const notes = noteMetrics(
    truth.notes.map((n) => n.midi),
    pred.notes.map((n) => n.midi),
  );
  return { notes, rhythm: rhythmMetrics(truth, pred, notes, options) };
}

export interface GroupMetrics extends NoteCounts, RhythmCounts {
  clips: number;
  exact: number;
  rhythmExact: number;
  /** Clips read at half or double time (scale ≠ 1). */
  scaled: number;
  noteErrorRate: number | null;
  precision: number | null;
  recall: number | null;
  f1: number | null;
  ioiErrorRate: number | null;
  durationErrorRate: number | null;
  barPositionErrorRate: number | null;
}

const NOTE_KEYS = ['truthCount', 'predCount', 'correct', 'wrongPitch', 'wrongSemitone', 'wrongOctave', 'wrongOther', 'merged', 'missed', 'split', 'extra'] as const;
const RHYTHM_KEYS = ['ioiCompared', 'ioiErrors', 'durationCompared', 'durationErrors', 'barCompared', 'barErrors'] as const;

/** Micro-average: counts are summed over the clips, then the rates are computed from the sums. */
export function aggregate(clips: readonly ClipMetrics[]): GroupMetrics {
  const n = Object.fromEntries(NOTE_KEYS.map((k) => [k, clips.reduce((s, c) => s + c.notes[k], 0)])) as unknown as NoteCounts;
  const r = Object.fromEntries(RHYTHM_KEYS.map((k) => [k, clips.reduce((s, c) => s + c.rhythm[k], 0)])) as unknown as RhythmCounts;
  const { exact: _exact, ...rates } = noteRates(n);
  return {
    clips: clips.length,
    ...n,
    ...r,
    ...rates,
    ...rhythmRates(r),
    exact: clips.filter((c) => c.notes.exact).length,
    rhythmExact: clips.filter((c) => c.rhythm.rhythmExact).length,
    scaled: clips.filter((c) => c.rhythm.scale !== 1).length,
  };
}
