// The join step (DECISIONS.md D22): puts back together a whistled note that the note search
// (segment.ts) cut in two.
//
// The note search puts sound on a semitone grid, so a note that slides or drifts across the line
// between two semitones comes out as two or three touching notes. Whether such a boundary is a
// new note cannot be told from the pitch alone; this step looks at everything around it (the pitch
// step and how fast it is, how long each side holds still, the level dip, the attack) and gives
// the probability that it is a real new note: 80 small decision trees (joinModel.ts) over 14
// inputs, trained on hand-measured whistles by people of all skill levels (Belyk et al. 2018,
// CC0) plus synthetic takes. The least likely boundary is removed, the neighbouring ones are judged
// again, and so on until every boundary left reaches the threshold.
//
// How it was trained and tested: research_notes/Stopping split whistle notes/experiment.
import { JOIN_BIAS, JOIN_TREES, type JoinTree } from './joinModel';
import type { DetectedNote } from './notes';
import { trackOnsets } from './onset';
import { type FrameTrack, hzToMidi } from './pitch';

/** Boundaries less likely than this to be a real new note are joined (NoteDetectionOptions.joinBelow). */
export const DEFAULT_JOIN_BELOW = 0.5;

/** The stops of the "fewer / more notes" slider, fewest notes first; the default is the middle one. */
export const JOIN_STEPS: readonly number[] = [0.9, 0.8, 0.65, DEFAULT_JOIN_BELOW, 0.3, 0.1, 0];

/** Notes further apart than this are separate notes (s). */
const MAX_GAP_SEC = 0.15;
/** Pitch range within which a stretch of a note counts as held still (semitones). */
const PLATEAU_RANGE = 0.4;
/** Frames less clear than this have no usable pitch. */
const MIN_CLARITY = 0.6;

/** A note as a range of frames [a, b). */
interface Span {
  a: number;
  b: number;
  /** Indices of the first and last note it is made of. */
  first: number;
  last: number;
  /** The least unlikely of the boundaries that were removed inside it. */
  cut?: { frame: number; p: number; before: number; after: number };
}

interface Ctx {
  track: FrameTrack;
  onset: Float32Array;
  /** Smoothed pitch per frame (fractional MIDI), NaN without one. */
  pitch: Float64Array;
  hopSec: number;
}

function median(values: number[]): number {
  if (!values.length) return NaN;
  values.sort((x, y) => x - y);
  return values[values.length >> 1];
}

/** Pitch per frame, median of the ± 2 frames around it. */
function smoothPitch(track: FrameTrack, a4: number): Float64Array {
  const n = track.length;
  const raw = new Float64Array(n).fill(NaN);
  for (let i = 0; i < n; i++) if (track.f0[i] > 0 && track.clarity[i] > MIN_CLARITY) raw[i] = hzToMidi(track.f0[i], a4);
  const out = new Float64Array(n).fill(NaN);
  for (let i = 0; i < n; i++) {
    const w: number[] = [];
    for (let k = Math.max(0, i - 2); k <= Math.min(n - 1, i + 2); k++) if (!Number.isNaN(raw[k])) w.push(raw[k]);
    if (w.length >= 2) out[i] = median(w);
  }
  return out;
}

/** The longest stretch of frames [a, b) whose pitch stays within PLATEAU_RANGE, and its pitch. */
function plateau(pitch: Float64Array, a: number, b: number): { a: number; b: number; pitch: number } {
  let best = [a, a];
  let lo = a;
  for (let i = a; i < b; i++) {
    if (Number.isNaN(pitch[i])) {
      lo = i + 1;
      continue;
    }
    // Frame i is new: drop frames from the left up to the last one too far from it.
    for (let k = i - 1; k >= lo; k--) {
      if (Math.abs(pitch[k] - pitch[i]) > PLATEAU_RANGE) {
        lo = k + 1;
        break;
      }
    }
    if (i + 1 - lo > best[1] - best[0]) best = [lo, i + 1];
  }
  return { a: best[0], b: best[1], pitch: median(Array.from(pitch.subarray(best[0], best[1]))) };
}

function pitchRange(pitch: Float64Array, a: number, b: number): number {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = a; i < b; i++) {
    if (Number.isNaN(pitch[i])) continue;
    lo = Math.min(lo, pitch[i]);
    hi = Math.max(hi, pitch[i]);
  }
  return hi > lo ? hi - lo : 0;
}

/** What the model looks at around the boundary between two neighbouring notes, in its order. */
function boundaryFeatures(c: Ctx, x: Span, y: Span): { values: number[]; before: number; after: number } {
  const { track, onset, pitch, hopSec } = c;
  const at = y.a;
  const near = Math.round(0.06 / hopSec);
  const side = Math.round(0.2 / hopSec);
  let lowest = Infinity;
  for (let i = Math.max(x.a, at - near); i < Math.min(y.b, at + near); i++) lowest = Math.min(lowest, track.db[i]);
  let attack = 0;
  for (let i = Math.max(0, at - 3); i <= Math.min(track.length - 1, at + 3); i++) attack = Math.max(attack, onset[i]);
  const level = Math.min(median(Array.from(track.db.subarray(Math.max(x.a, at - side), at))), median(Array.from(track.db.subarray(at, Math.min(y.b, at + side)))));
  const before = plateau(pitch, x.a, x.b);
  const after = plateau(pitch, y.a, y.b);
  const finite = (v: number) => (Number.isFinite(v) ? v : 0);
  const step = Math.min(6, Math.abs(finite(after.pitch - before.pitch)));
  const between = Math.max(1, after.a - before.b) * hopSec;
  return {
    before: before.pitch,
    after: after.pitch,
    values: [
      step / 2, // pitch step (semitones)
      Math.min(40, Math.max(0, finite(level - lowest))) / 10, // level dip (dB)
      Math.min(4, attack) / 2, // onset strength
      Math.min(0.5, (before.b - before.a) * hopSec) * 4, // held still before (s)
      Math.min(0.5, (after.b - after.a) * hopSec) * 4, // held still after (s)
      Math.min(0.5, between) * 4, // time between the two (s)
      Math.min(40, finite(Math.abs(after.pitch - before.pitch) / between)) / 10, // speed of the step (semitones/s)
      Math.min(1, (x.b - x.a) * hopSec) * 2, // length before (s)
      Math.min(1, (y.b - y.a) * hopSec) * 2, // length after (s)
      Math.max(0, (y.a - x.b) * hopSec) * 10, // gap (s)
      Math.min(3, pitchRange(pitch, x.a, x.b)), // pitch range before, after and of both (semitones)
      Math.min(3, pitchRange(pitch, y.a, y.b)),
      Math.min(3, pitchRange(pitch, x.a, y.b)),
      step < 0.6 ? 1 : 0,
    ],
  };
}

function treeValue(tree: JoinTree, inputs: number[]): number {
  while (typeof tree !== 'number') tree = inputs[tree[0]] <= tree[1] ? tree[2] : tree[3];
  return tree;
}

interface Boundary {
  /** Probability that a new note starts here. */
  p: number;
  before: number;
  after: number;
}

function judge(c: Ctx, x: Span, y: Span): Boundary | null {
  if ((y.a - x.b) * c.hopSec > MAX_GAP_SEC) return null;
  const f = boundaryFeatures(c, x, y);
  const z = JOIN_TREES.reduce<number>((sum, tree) => sum + treeValue(tree, f.values), JOIN_BIAS);
  return { p: 1 / (1 + Math.exp(-z)), before: f.before, after: f.after };
}

const average = (a: Float32Array, from: number, to: number): number => {
  let sum = 0;
  for (let i = from; i < to; i++) sum += a[i];
  return to > from ? sum / (to - from) : 0;
};

/**
 * `notes` (of segmentNotes, on `track`) with the doubtful boundaries removed. Notes that stay as
 * they were keep all their fields and get `samePrev`; a joined note gets its own pitch, the
 * `cut` where it is most likely to be two notes after all, and a confidence to match.
 * `joinBelow` 0 joins nothing; higher joins more.
 */
export function joinSplitNotes(track: FrameTrack, notes: DetectedNote[], options: { a4?: number; joinBelow?: number } = {}): DetectedNote[] {
  if (notes.length < 2) return notes;
  const joinBelow = options.joinBelow ?? DEFAULT_JOIN_BELOW;
  const hopSec = track.hop / track.sampleRate;
  // A note's start is half a hop before the centre of its first frame.
  const zero = track.window / 2 / track.sampleRate - hopSec / 2;
  const frame = (sec: number) => Math.max(0, Math.min(track.length, Math.round((sec - zero) / hopSec)));
  const c: Ctx = { track, onset: track.onset ?? trackOnsets(track), pitch: smoothPitch(track, options.a4 ?? 440), hopSec };

  const spans: Span[] = notes.map((n, i) => ({ a: frame(n.start), b: frame(n.end), first: i, last: i }));
  // bounds[i]: the boundary between spans i − 1 and i.
  const bounds: Array<Boundary | null> = spans.map((s, i) => (i ? judge(c, spans[i - 1], s) : null));
  for (;;) {
    let k = -1;
    let lowest = joinBelow;
    bounds.forEach((b, i) => {
      if (b && b.p < lowest) {
        lowest = b.p;
        k = i;
      }
    });
    if (k < 0) break;
    const [x, y, b] = [spans[k - 1], spans[k], bounds[k]!];
    const cuts = [x.cut, y.cut, { frame: y.a, p: b.p, before: b.before, after: b.after }].filter((q) => q !== undefined);
    const joined: Span = { a: x.a, b: y.b, first: x.first, last: y.last, cut: cuts.reduce((m, q) => (q.p > m.p ? q : m)) };
    spans.splice(k - 1, 2, joined);
    bounds.splice(k, 1);
    if (k - 1 > 0) bounds[k - 1] = judge(c, spans[k - 2], joined);
    if (k < spans.length) bounds[k] = judge(c, joined, spans[k]);
  }

  return spans.map((s, i) => {
    const b = bounds[i];
    const link = b ? { samePrev: 1 - b.p } : {};
    if (s.first === s.last) return { ...notes[s.first], ...link };
    const parts = notes.slice(s.first, s.last + 1);
    const total = parts.reduce((t, n) => t + n.end - n.start, 0);
    // The tuning offset the note search used here (it may follow a drift).
    const tuning = parts.reduce((t, n) => t + (n.pitch - n.midi - n.cents / 100) * (n.end - n.start), 0) / total;
    const longest = parts.reduce((m, n) => (n.end - n.start > m.end - m.start ? n : m));
    const held = plateau(c.pitch, s.a, s.b).pitch;
    const pitch = Number.isNaN(held) ? longest.pitch : held;
    const semitone = (p: number) => Math.round((Number.isNaN(p) ? pitch : p) - tuning);
    const midi = semitone(pitch);
    const cut = s.cut!;
    return {
      start: parts[0].start,
      end: parts[parts.length - 1].end,
      pitch,
      midi,
      cents: Math.round((pitch - tuning - midi) * 100),
      clarity: average(track.clarity, s.a, s.b),
      db: average(track.db, s.a, s.b),
      confidence: 1 - cut.p,
      doubt: 'merge' as const,
      ...link,
      cut: { at: zero + cut.frame * hopSec, before: semitone(cut.before), after: semitone(cut.after) },
    };
  });
}
