import { describe, expect, it } from 'vitest';
import { alignTake } from '../bench/whistles';
import { aggregate, align, barPosition, bestShift, editDistance, noteErrors, noteMetrics, rhythmMetrics, scoreClip } from '../bench/metrics';
import type { Key } from '../src/music/theory';
import type { Meter, Score } from '../src/music/score';

function score(notes: Array<[number, number, number]>, o: { qpm?: number; meter?: Meter; pickup?: number; key?: Key } = {}): Score {
  return {
    qpm: o.qpm ?? 100,
    meter: o.meter ?? { num: 4, den: 4 },
    key: o.key ?? { fifths: 0, mode: 'major' },
    pickup: o.pickup ?? 0,
    notes: notes.map(([midi, start, dur], i) => ({ id: i + 1, midi, start, dur })),
    nextId: notes.length + 1,
  };
}

/** Legato notes from [midi, ticks] pairs. */
function legato(notes: Array<[number, number]>, o: Parameters<typeof score>[1] = {}): Score {
  let t = 0;
  return score(
    notes.map(([m, d]) => {
      const n: [number, number, number] = [m, t, d];
      t += d;
      return n;
    }),
    o,
  );
}

function kinds(truth: number[], pred: number[]) {
  return noteMetrics(truth, pred).ops.map((o) => o.kind);
}

/** Every number in the object is finite (no NaN, no Infinity). */
function allFinite(x: unknown): boolean {
  if (typeof x === 'number') return Number.isFinite(x);
  if (Array.isArray(x)) return x.every(allFinite);
  if (x && typeof x === 'object') return Object.values(x).every(allFinite);
  return true;
}

describe('note alignment', () => {
  it('edit distance', () => {
    expect(editDistance([], [])).toBe(0);
    expect(editDistance([1, 2, 3], [])).toBe(3);
    expect(editDistance([1, 2, 3], [1, 3])).toBe(1);
    expect(editDistance([1, 2, 3], [1, 4, 3, 5])).toBe(2);
  });

  it('a perfect transcription', () => {
    const m = noteMetrics([60, 62, 64, 65], [60, 62, 64, 65]);
    expect(m).toMatchObject({ shift: 0, correct: 4, distance: 0, noteErrorRate: 0, precision: 1, recall: 1, f1: 1, exact: true });
  });

  it('finds the transposition, preferring octaves', () => {
    expect(bestShift([60, 62, 64], [72, 74, 76])).toEqual({ shift: -12, distance: 0 });
    expect(noteMetrics([60, 62, 64], [48, 50, 52])).toMatchObject({ shift: 12, exact: true });
    // A whole tune a semitone off is reported as the shift, not as wrong notes.
    expect(noteMetrics([60, 62, 64], [61, 63, 65])).toMatchObject({ shift: -1, wrongPitch: 0, exact: true });
    // [72] fits 60 (k = −12) and 64 (k = −8) equally well: the octave wins.
    expect(bestShift([60, 64], [72])).toEqual({ shift: -12, distance: 1 });
    // Equal distance, both not octaves: the smaller |k| wins.
    expect(bestShift([60, 70], [65])).toEqual({ shift: 5, distance: 1 });
    // Nothing to align: no shift.
    expect(bestShift([60], [])).toEqual({ shift: 0, distance: 1 });
    expect(bestShift([], [60])).toEqual({ shift: 0, distance: 1 });
  });

  it('classifies wrong pitches', () => {
    const m = noteMetrics([60, 62, 64, 65, 67, 69], [60, 63, 64, 77, 70, 45]);
    expect(m).toMatchObject({ shift: 0, correct: 2, wrongPitch: 4, wrongSemitone: 1, wrongOctave: 2, wrongOther: 1 });
    expect(m.ops.map((o) => o.sub ?? null)).toEqual([null, 'semitone', null, 'octave', 'other', 'octave']);
    expect(m.ops[1].diff).toBe(1);
  });

  it('a repeated note heard as one is merged, and the first repeat keeps the match', () => {
    const m = noteMetrics([60, 62, 62, 64], [60, 62, 64]);
    expect(m).toMatchObject({ merged: 1, missed: 0, correct: 3, distance: 1 });
    expect(m.ops).toEqual([
      { kind: 'correct', t: 0, p: 0 },
      { kind: 'correct', t: 1, p: 1 },
      { kind: 'merged', t: 2, p: null },
      { kind: 'correct', t: 3, p: 2 },
    ]);
    // Three repeats heard as one: two merged notes.
    expect(noteMetrics([60, 62, 62, 62, 64], [60, 62, 64])).toMatchObject({ merged: 2, missed: 0 });
  });

  it('a note heard as two is split', () => {
    expect(kinds([60, 62, 64], [60, 62, 62, 64])).toEqual(['correct', 'correct', 'split', 'correct']);
    expect(noteMetrics([60, 62, 64], [60, 62, 62, 62, 64])).toMatchObject({ split: 2, extra: 0 });
  });

  it('other deletions and insertions are missed and extra', () => {
    expect(kinds([60, 62, 64], [60, 64])).toEqual(['correct', 'missed', 'correct']);
    expect(kinds([60, 62, 64], [60, 62, 70, 64])).toEqual(['correct', 'correct', 'extra', 'correct']);
    // A lost repeat whose twin was heard at the wrong pitch is not "merged": the neighbour must be correct.
    expect(noteMetrics([60, 62, 62, 64], [60, 63, 64])).toMatchObject({ wrongPitch: 1, merged: 0, missed: 1 });
  });

  it('error categories are disjoint and add up to the edit distance', () => {
    const truth = [60, 62, 62, 64, 65, 67, 67, 69, 71, 72];
    const pred = [60, 62, 64, 64, 66, 67, 80, 67, 69, 72, 72];
    const m = noteMetrics(truth, pred);
    expect(noteErrors(m)).toBe(m.distance);
    expect(m.correct + m.wrongPitch + m.merged + m.missed).toBe(truth.length);
    expect(m.correct + m.wrongPitch + m.split + m.extra).toBe(pred.length);
    expect(m.noteErrorRate).toBeCloseTo(m.distance / truth.length);
    expect(m.f1).toBeCloseTo((2 * m.precision! * m.recall!) / (m.precision! + m.recall!));
  });

  it('the backtrace is deterministic: substitution before deletion before insertion', () => {
    // [1, 2] vs [3]: substitute-then-delete and delete-then-substitute cost the same;
    // the substitution is taken first.
    expect(align([1, 2], [3])).toEqual([
      { t: 0, p: 0 },
      { t: 1, p: null },
    ]);
    // [1] vs [2, 3]: the substitution is taken first, the insertion comes last.
    expect(align([1], [2, 3])).toEqual([
      { t: 0, p: 0 },
      { t: null, p: 1 },
    ]);
  });

  it('edge cases give null rates, never NaN', () => {
    const none = noteMetrics([], []);
    expect(none).toMatchObject({ noteErrorRate: null, precision: null, recall: null, f1: null, exact: true });
    const noPred = noteMetrics([60, 62], []);
    expect(noPred).toMatchObject({ missed: 2, noteErrorRate: 1, precision: null, recall: 0, f1: 0, exact: false });
    const noTruth = noteMetrics([], [60]);
    expect(noTruth).toMatchObject({ extra: 1, noteErrorRate: null, precision: 0, recall: null, f1: 0 });
    const one = noteMetrics([60], [60]);
    expect(one).toMatchObject({ correct: 1, exact: true, f1: 1 });
    for (const m of [none, noPred, noTruth, one]) expect(allFinite({ ...m, noteErrorRate: m.noteErrorRate ?? 0 })).toBe(true);
  });
});

describe('rhythm', () => {
  const ode = legato([
    [64, 12],
    [64, 12],
    [65, 12],
    [67, 12],
    [67, 18],
    [65, 6],
    [64, 24],
  ]);

  it('a perfect rhythm', () => {
    const { rhythm } = scoreClip(ode, ode);
    expect(rhythm).toMatchObject({
      scale: 1,
      ioiCompared: 6,
      ioiErrors: 0,
      durationCompared: 7,
      durationErrors: 0,
      barCompared: 7,
      barErrors: 0,
      ioiErrorRate: 0,
      tempoRatio: 1,
      meterMatch: true,
      keyMatch: true,
      rhythmExact: true,
    });
  });

  it('accepts double and half time', () => {
    const double = { ...ode, qpm: 200, notes: ode.notes.map((n) => ({ ...n, start: n.start * 2, dur: n.dur * 2 })) };
    expect(scoreClip(ode, double).rhythm).toMatchObject({ scale: 0.5, ioiErrors: 0, durationErrors: 0, tempoRatio: 1, rhythmExact: true, barPositionErrorRate: null });
    const half = { ...ode, qpm: 50, notes: ode.notes.map((n) => ({ ...n, start: n.start / 2, dur: n.dur / 2 })) };
    expect(scoreClip(ode, half).rhythm).toMatchObject({ scale: 2, ioiErrors: 0, tempoRatio: 1, rhythmExact: true });
  });

  it('tempo ratio compares the tempo after the scale', () => {
    expect(scoreClip(ode, { ...ode, qpm: 110 }).rhythm.tempoRatio).toBeCloseTo(1.1);
  });

  it('counts one early onset error once (IOI is local)', () => {
    // The third note comes a sixteenth late, and everything after it moves with it.
    const late = score(ode.notes.map((n, i) => [n.midi, n.start + (i >= 2 ? 3 : 0), n.dur + (i === 1 ? 3 : 0)]));
    const { rhythm } = scoreClip(ode, late);
    expect(rhythm).toMatchObject({ scale: 1, ioiErrors: 1, durationErrors: 1, ioiErrorAt: [2], durationErrorAt: [1], rhythmExact: false });
    // Bar positions are absolute: every later note is off the beat.
    expect(rhythm.barErrors).toBe(5);
  });

  it('does not compare intervals or lengths across an inserted or deleted note', () => {
    const truth = legato([
      [60, 12],
      [62, 12],
      [64, 12],
      [65, 12],
    ]);
    // The 62 is lost and the 60 takes its time.
    const pred = score([
      [60, 0, 24],
      [64, 24, 12],
      [65, 36, 12],
    ]);
    const { notes, rhythm } = scoreClip(truth, pred);
    expect(notes.missed).toBe(1);
    expect(rhythm).toMatchObject({ ioiCompared: 1, ioiErrors: 0, durationCompared: 2, durationErrors: 0, rhythmExact: false });
  });

  it('a merged repeat costs one note error and no rhythm error', () => {
    const truth = legato([
      [60, 12],
      [62, 6],
      [62, 6],
      [64, 12],
    ]);
    const pred = legato([
      [60, 12],
      [62, 12],
      [64, 12],
    ]);
    const { notes, rhythm } = scoreClip(truth, pred);
    expect(notes).toMatchObject({ merged: 1, distance: 1 });
    expect(rhythm).toMatchObject({ ioiErrors: 0, durationErrors: 0, barErrors: 0, rhythmExact: false });
  });

  it('judges rhythm independently of pitch', () => {
    const wrong = { ...ode, notes: ode.notes.map((n, i) => (i === 3 ? { ...n, midi: 69 } : n)) };
    const { notes, rhythm } = scoreClip(ode, wrong);
    expect(notes.wrongPitch).toBe(1);
    expect(rhythm).toMatchObject({ ioiCompared: 6, ioiErrors: 0, rhythmExact: true });
  });

  it('bar position counts from the pickup', () => {
    expect(barPosition(0, 0, 48)).toBe(0);
    expect(barPosition(0, 12, 48)).toBe(36);
    expect(barPosition(12, 12, 48)).toBe(0);
    expect(barPosition(30, 12, 36)).toBe(18);
    const waltz = { num: 3, den: 4 };
    // Happy Birthday: a quarter-note pickup in 3/4.
    const truth = legato(
      [
        [60, 9],
        [60, 3],
        [62, 12],
        [60, 12],
        [65, 12],
        [64, 24],
      ],
      { meter: waltz, pickup: 12 },
    );
    // Same notes, but the app put the first note on a downbeat.
    const noPickup = { ...truth, pickup: 0 };
    expect(scoreClip(truth, noPickup).rhythm).toMatchObject({ barCompared: 6, barErrors: 6, ioiErrors: 0, rhythmExact: true });
    // A full bar of rest in front changes the ticks but not the bar positions.
    const later = { ...truth, notes: truth.notes.map((n) => ({ ...n, start: n.start + 36 })) };
    expect(scoreClip(truth, later).rhythm).toMatchObject({ barErrors: 0, ioiErrors: 0 });
    // Another meter: not comparable.
    expect(scoreClip(truth, { ...truth, meter: { num: 4, den: 4 } }).rhythm).toMatchObject({ meterMatch: false, barCompared: 0, barPositionErrorRate: null });
    // Turned off (synthetic melodies without metre).
    expect(scoreClip(truth, noPickup, { barPosition: false }).rhythm).toMatchObject({ barCompared: 0, barPositionErrorRate: null });
  });

  it('key match follows the note shift', () => {
    const g = legato([
      [67, 12],
      [71, 12],
      [74, 12],
      [67, 12],
    ], { key: { fifths: 1, mode: 'major' } });
    const f = { ...g, key: { fifths: -1, mode: 'major' as const }, notes: g.notes.map((n) => ({ ...n, midi: n.midi - 2 })) };
    expect(scoreClip(g, f)).toMatchObject({ notes: { shift: 2 }, rhythm: { keyMatch: true } });
    expect(scoreClip(g, { ...g, key: { fifths: 1, mode: 'minor' } }).rhythm.keyMatch).toBe(false);
  });

  it('edge cases', () => {
    const empty = score([]);
    const one = score([[60, 0, 12]]);
    const a = scoreClip(empty, empty).rhythm;
    expect(a).toMatchObject({ ioiErrorRate: null, durationErrorRate: null, barPositionErrorRate: null, rhythmExact: true });
    const b = scoreClip(one, empty).rhythm;
    expect(b).toMatchObject({ ioiErrorRate: null, durationErrorRate: null, rhythmExact: false });
    const c = scoreClip(empty, one).rhythm;
    expect(c).toMatchObject({ ioiErrorRate: null, rhythmExact: false });
    const d = scoreClip(one, one).rhythm;
    expect(d).toMatchObject({ ioiCompared: 0, ioiErrorRate: null, durationErrors: 0, durationErrorRate: 0, rhythmExact: true });
    expect(scoreClip(one, { ...one, qpm: 0 }).rhythm.tempoRatio).toBeNull();
    for (const r of [a, b, c, d]) {
      expect(Object.values(r).every((v) => v === null || typeof v !== 'number' || Number.isFinite(v))).toBe(true);
    }
  });
});

describe('aggregation', () => {
  it('micro-averages: sums counts, then computes rates', () => {
    const big = scoreClip(
      legato(Array.from({ length: 10 }, (_, i) => [60 + i, 12] as [number, number])),
      legato(Array.from({ length: 10 }, (_, i) => [60 + i, 12] as [number, number])),
    );
    const small = scoreClip(legato([[60, 12], [62, 12]]), legato([[60, 12], [61, 12]]));
    const g = aggregate([big, small]);
    expect(g).toMatchObject({ clips: 2, truthCount: 12, predCount: 12, correct: 11, wrongPitch: 1, exact: 1, rhythmExact: 2, scaled: 0 });
    // Micro: 1/12, not the mean of 0 and 1/2.
    expect(g.noteErrorRate).toBeCloseTo(1 / 12);
    expect(g.ioiCompared).toBe(10);
    expect(g.ioiErrorRate).toBe(0);
  });

  it('an empty group has null rates', () => {
    const g = aggregate([]);
    expect(g).toMatchObject({ clips: 0, noteErrorRate: null, f1: null, ioiErrorRate: null, exact: 0 });
    expect(allFinite(Object.fromEntries(Object.entries(g).filter(([, v]) => v !== null)))).toBe(true);
  });

  it('rhythmMetrics can be used with a precomputed alignment', () => {
    const t = legato([[60, 12], [62, 12]]);
    const n = noteMetrics([60, 62], [60, 62]);
    expect(rhythmMetrics(t, t, n).rhythmExact).toBe(true);
  });
});

describe('real-whistle scoring', () => {
  const n = (pitch: number, sec = 0.4) => ({ start: 0, end: sec, pitch });
  it('counts extra, missing and wrong notes against pitches in order', () => {
    expect(alignTake([84, 86, 88], [n(84.2), n(86), n(88)])).toEqual({ takes: 1, notes: 3, extra: 0, missing: 0, wrongPitch: 0, rightCount: 1 });
    expect(alignTake([84, 86, 88], [n(84), n(85.1, 0.1), n(86), n(88)])).toMatchObject({ extra: 1, missing: 0, wrongPitch: 0, rightCount: 0 });
    expect(alignTake([84, 86, 88], [n(84), n(88)])).toMatchObject({ extra: 0, missing: 1, wrongPitch: 0 });
    expect(alignTake([84, 86, 88], [n(84), n(87), n(88)])).toMatchObject({ extra: 0, missing: 0, wrongPitch: 1, rightCount: 1 });
  });
});
