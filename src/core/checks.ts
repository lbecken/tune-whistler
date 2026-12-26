// Which notes of a tune are worth a second look, why, and the likely fix (DECISIONS.md D22).
// The editor marks them and offers the fix as one tap. The limits were set on real whistles: how
// often each kind of hint is right, against how many notes it asks the user to look at.
import type { DetectedNote } from '../dsp/notes';
import { type Score, type ScoreNote, type SplitPoint, deleteNote, mergeWithPrevious, splitNote, transposeNote } from '../music/score';
import type { TuneRecord } from './tune';

export type Check =
  /** Probably the same whistled note as the one before: join them. */
  | { kind: 'double' }
  /** Joined from two pieces, but may really be two notes: split it there. */
  | { kind: 'joined'; point: SplitPoint }
  /** May be a breath, a click or a slide, not a note. */
  | { kind: 'noise' }
  /** Whistled between two semitones: `delta` leads to the other one. */
  | { kind: 'pitch'; delta: 1 | -1 };

/** "Same note as the one before" from this probability on: 90% right on real whistles. */
const DOUBLE_FROM = 0.2;
/** "May be two notes" for joins whose boundary was at least this likely to be real. */
const JOINED_FROM = 0.35;
/** "May not be a note" below this confidence: two in three right on real whistles. */
const NOISE_BELOW = 0.6;
/** "Between two pitches" from this many cents off the semitone. */
const PITCH_FROM = 40;

/** The detected note each score note was written from. */
function detectedNotes(tune: Pick<TuneRecord, 'detection'>): Map<number, DetectedNote> {
  return new Map(tune.detection.notes.map((d) => [d.start, d]));
}

/**
 * How many semitones higher than whistled the score is written: the octave placement plus any
 * later transposing of the whole tune (the most common difference, so single fixes do not count).
 */
export function writtenShift(tune: Pick<TuneRecord, 'detection' | 'score' | 'appliedOctaveShift'>): number {
  const found = detectedNotes(tune);
  const counts = new Map<number, number>();
  for (const n of tune.score.notes) {
    const d = n.src && found.get(n.src.start);
    if (d) counts.set(n.midi - d.midi, (counts.get(n.midi - d.midi) ?? 0) + 1);
  }
  const placed = 12 * tune.appliedOctaveShift;
  let best = placed;
  for (const [shift, count] of counts) if (count > (counts.get(best) ?? 0)) best = shift;
  return best;
}

/** Where a joined note's second-best reading would cut it, as splitNote wants it. */
export function splitPoint(tune: Pick<TuneRecord, 'detection'>, note: ScoreNote): SplitPoint | undefined {
  const d = note.src && detectedNotes(tune).get(note.src.start);
  if (!d?.cut || d.cut.at >= note.src!.end) return undefined;
  return { at: d.cut.at, before: d.cut.before - d.midi, after: d.cut.after - d.midi };
}

/** The notes to look at, by score note id, in playing order. At most one check per note. */
export function tuneChecks(tune: Pick<TuneRecord, 'detection' | 'score' | 'rhythm'>): Map<number, Check> {
  const found = detectedNotes(tune);
  const checks = new Map<number, Check>();
  tune.score.notes.forEach((n, i) => {
    const d = n.src && found.get(n.src.start);
    if (!d || n.checked) return;
    const before = tune.score.notes[i - 1]?.src;
    if ((d.samePrev ?? 0) > DOUBLE_FROM && before && Math.abs(d.start - before.end) <= 0.15) {
      checks.set(n.id, { kind: 'double' });
      return;
    }
    if (d.doubt === 'onset' && (d.confidence ?? 1) < NOISE_BELOW) {
      checks.set(n.id, { kind: 'noise' });
      return;
    }
    const point = d.cut && 1 - (d.confidence ?? 1) >= JOINED_FROM ? splitPoint(tune, n) : undefined;
    if (point && n.dur >= 2 * tune.rhythm.grid) {
      checks.set(n.id, { kind: 'joined', point });
      return;
    }
    if (Math.abs(d.cents) >= PITCH_FROM) checks.set(n.id, { kind: 'pitch', delta: d.cents > 0 ? 1 : -1 });
  });
  return checks;
}

/** The score with the check's suggestion taken. */
export function applyCheck(score: Score, id: number, check: Check, grid: number): Score {
  switch (check.kind) {
    case 'double':
      return mergeWithPrevious(score, id);
    case 'joined':
      return splitNote(score, id, grid, check.point);
    case 'noise':
      return deleteNote(score, id);
    case 'pitch':
      return transposeNote(score, id, check.delta);
  }
}
