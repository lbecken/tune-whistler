// Scoring for the real-whistle test (whistles.bench.ts): detected notes against a few pitches in
// a known order, without times.
import type { DetectedNote } from '../src/dsp/notes';

export interface NoteCounts {
  takes: number;
  /** True notes. */
  notes: number;
  extra: number;
  missing: number;
  /** Matched, but more than WRONG_FROM semitones off the measured pitch. */
  wrongPitch: number;
  /** Takes without extra or missing notes. */
  rightCount: number;
}

const WRONG_FROM = 0.6;
/** Cost of an extra or missing note, in semitones of mismatch. */
const GAP = 1.5;

export const emptyCounts = (): NoteCounts => ({ takes: 0, notes: 0, extra: 0, missing: 0, wrongPitch: 0, rightCount: 0 });

export function addCounts(a: NoteCounts, b: NoteCounts): NoteCounts {
  return {
    takes: a.takes + b.takes,
    notes: a.notes + b.notes,
    extra: a.extra + b.extra,
    missing: a.missing + b.missing,
    wrongPitch: a.wrongPitch + b.wrongPitch,
    rightCount: a.rightCount + b.rightCount,
  };
}

/** Best alignment of the notes to the true pitches (fractional MIDI); of equals, longer notes win. */
export function alignTake(truth: number[], notes: Array<Pick<DetectedNote, 'start' | 'end' | 'pitch'>>): NoteCounts {
  type Cell = { cost: number; extra: number; missing: number; wrong: number };
  let row: Cell[] = [];
  for (let i = 0; i <= truth.length; i++) {
    const next: Cell[] = [];
    for (let j = 0; j <= notes.length; j++) {
      const options: Cell[] = i + j === 0 ? [{ cost: 0, extra: 0, missing: 0, wrong: 0 }] : [];
      if (i && j) {
        const off = Math.abs(truth[i - 1] - notes[j - 1].pitch);
        const length = Math.min(1, (notes[j - 1].end - notes[j - 1].start) / 0.4);
        const from = row[j - 1];
        options.push({ ...from, cost: from.cost + Math.min(3, off) - 0.3 * length, wrong: from.wrong + (off > WRONG_FROM ? 1 : 0) });
      }
      if (j) options.push({ ...next[j - 1], cost: next[j - 1].cost + GAP, extra: next[j - 1].extra + 1 });
      if (i) options.push({ ...row[j], cost: row[j].cost + GAP, missing: row[j].missing + 1 });
      next.push(options.reduce((a, b) => (b.cost < a.cost ? b : a)));
    }
    row = next;
  }
  const { extra, missing, wrong } = row[notes.length];
  return { takes: 1, notes: truth.length, extra, missing, wrongPitch: wrong, rightCount: extra + missing === 0 ? 1 : 0 };
}
