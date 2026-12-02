import { describe, expect, it } from 'vitest';
import {
  type Score,
  deleteNote,
  mergeWithPrevious,
  nudgeStart,
  resizeNote,
  scaleDurations,
  setMeter,
  shiftBarlines,
  splitNote,
  transposeAll,
  transposeNote,
} from '../src/music/score';

const base = (): Score => ({
  qpm: 100,
  meter: { num: 4, den: 4 },
  key: { fifths: 0, mode: 'major' },
  pickup: 0,
  notes: [
    { id: 1, midi: 60, start: 0, dur: 12 },
    { id: 2, midi: 62, start: 12, dur: 12 },
    { id: 3, midi: 64, start: 30, dur: 6 }, // after an eighth rest
  ],
  nextId: 4,
});
const layout = (s: Score) => s.notes.map((n) => [n.id, n.midi, n.start, n.dur]);

describe('score edits', () => {
  it('transposes one note or everything (with the key)', () => {
    expect(layout(transposeNote(base(), 2, 1))[1]).toEqual([2, 63, 12, 12]);
    const t = transposeAll(base(), 2);
    expect(t.key).toEqual({ fifths: 2, mode: 'major' });
    expect(t.notes.map((n) => n.midi)).toEqual([62, 64, 66]);
  });

  it('lengthening a note moves later notes along (ripple)', () => {
    expect(layout(resizeNote(base(), 1, 6))).toEqual([[1, 60, 0, 18], [2, 62, 18, 12], [3, 64, 36, 6]]);
    expect(layout(resizeNote(base(), 2, -6))).toEqual([[1, 60, 0, 12], [2, 62, 12, 6], [3, 64, 24, 6]]);
    expect(resizeNote(base(), 3, -6, 6)).toEqual(base()); // never below the grid
  });

  it('moving a start changes only the boundary with the previous note', () => {
    expect(layout(nudgeStart(base(), 2, -3))).toEqual([[1, 60, 0, 9], [2, 62, 9, 15], [3, 64, 30, 6]]);
    expect(layout(nudgeStart(base(), 2, 3))).toEqual([[1, 60, 0, 15], [2, 62, 15, 9], [3, 64, 30, 6]]);
    // After a rest, a later start leaves the previous note alone (the rest grows).
    expect(layout(nudgeStart(base(), 3, 3))).toEqual([[1, 60, 0, 12], [2, 62, 12, 12], [3, 64, 33, 3]]);
    // An earlier start eats into the rest first, then shortens the previous note.
    expect(layout(nudgeStart(base(), 3, -9))).toEqual([[1, 60, 0, 12], [2, 62, 12, 9], [3, 64, 21, 15]]);
  });

  it('splits, merges and deletes', () => {
    const split = splitNote(base(), 1, 3);
    expect(layout(split)).toEqual([[1, 60, 0, 6], [4, 60, 6, 6], [2, 62, 12, 12], [3, 64, 30, 6]]);
    expect(split.nextId).toBe(5);
    expect(layout(mergeWithPrevious(base(), 3))).toEqual([[1, 60, 0, 12], [2, 62, 12, 24]]);
    expect(layout(deleteNote(base(), 2))).toEqual([[1, 60, 0, 12], [3, 64, 30, 6]]);
  });

  it('halves and doubles note values with the tempo', () => {
    const d = scaleDurations(base(), 2);
    expect(layout(d)).toEqual([[1, 60, 0, 24], [2, 62, 24, 24], [3, 64, 60, 12]]);
    expect(d.qpm).toBe(200);
    const h = scaleDurations(base(), 0.5);
    expect(layout(h)).toEqual([[1, 60, 0, 6], [2, 62, 6, 6], [3, 64, 15, 3]]);
    expect(h.qpm).toBe(50);
    expect(scaleDurations(h, 0.5)).toEqual(h); // would need 32nd notes
  });

  it('moves barlines and changes meter without moving notes', () => {
    expect(shiftBarlines(base(), 3).pickup).toBe(3);
    expect(shiftBarlines(base(), -3).pickup).toBe(45);
    expect(setMeter({ ...base(), pickup: 45 }, { num: 3, den: 4 }).pickup).toBe(9);
  });
});
