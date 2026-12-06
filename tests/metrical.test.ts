// The metrical rhythm model (DECISIONS.md D19): the same expectations as the greedy stage
// (tests/quantize.test.ts; the audio ones are in tests/pipeline.test.ts) plus robustness,
// alternatives and meter scores.
import { describe, expect, it } from 'vitest';
import type { DetectedNote } from '../src/dsp/notes';
import { type TranscribeOptions, transcribe } from '../src/music/quantize';
import { decodeRhythm, levelOf, readingLogProb, rhythmAlternatives, scoreMeters } from '../src/music/metrical';
import { engrave, isWritable } from '../src/music/engrave';
import { type Meter, type Score, barTicks, isCompound } from '../src/music/score';
import { MELODIES, rng, timeMelody } from '../scripts/whistle-synth.mjs';
import { CORPUS, type CorpusTune, SYNCOPATED } from './rhythm-corpus';

const Q4: Meter = { num: 4, den: 4 };
const Q3: Meter = { num: 3, den: 4 };

function detected(melody: Array<[number, number]>, qpm: number, jitterSec = 0, legato = 0.85, seed = 3): DetectedNote[] {
  return timeMelody(melody, { qpm, jitterSec, legato, seed }).map((n) => ({
    start: n.start,
    end: n.start + n.dur,
    pitch: n.midi,
    midi: n.midi,
    cents: 0,
    clarity: 0.98,
    db: -20,
  }));
}

function expectedTicks(melody: Array<[number, number]>) {
  let t = 0;
  return melody.map(([, beats]) => {
    const e: [number, number] = [t, beats * 12];
    t += beats * 12;
    return e;
  });
}

const metrical = (o: TranscribeOptions): TranscribeOptions => ({ ...o, rhythmModel: 'metrical' });

/**
 * A corpus tune performed: uniform onset jitter of ±`jitter` s, a tempo ramp of `drift` (e.g.
 * 0.08 = 8% faster by the end), notes held for 85% of their interval. Returns the notes and the
 * written starts in ticks.
 */
function perform(t: CorpusTune, qpm: number, jitter = 0, drift = 0, seed = 1) {
  const r = rng(seed);
  const total = t.rhythm.reduce((s, x) => s + Math.abs(x), 0);
  let time = 0.5;
  let pos = 0;
  const notes: DetectedNote[] = [];
  const starts: number[] = [];
  for (const x of t.rhythm) {
    const len = Math.abs(x);
    const sec = (len * 60) / (qpm * (1 + drift * ((pos + len / 2) / total))) / 4;
    if (x > 0) {
      const j = (r() * 2 - 1) * jitter;
      notes.push({ start: time + j, end: time + j + 0.85 * sec, pitch: 72, midi: 72, cents: 0, clarity: 1, db: -20 });
      starts.push(pos * 3);
    }
    time += sec;
    pos += len;
  }
  return { notes, starts };
}

/** Sorted, non-overlapping, positive lengths, a valid pickup, and engraves into written values. */
function expectValidScore(score: Score) {
  const bar = barTicks(score.meter);
  expect(score.pickup).toBeGreaterThanOrEqual(0);
  expect(score.pickup).toBeLessThan(bar);
  score.notes.forEach((n, i) => {
    expect(n.dur).toBeGreaterThan(0);
    expect(n.start % 3).toBe(0);
    expect(n.dur % 3).toBe(0);
    const next = score.notes[i + 1];
    if (next) expect(n.start + n.dur).toBeLessThanOrEqual(next.start);
  });
  expect(new Set(score.notes.map((n) => n.id)).size).toBe(score.notes.length);
  const measures = engrave(score);
  measures.forEach((m, i) => {
    expect(m.events.reduce((s, e) => s + e.ticks, 0)).toBe(m.length);
    expect(m.length).toBe(i === 0 && score.pickup > 0 ? score.pickup : bar);
    for (const e of m.events) expect(e.wholeBar || isWritable(e.ticks)).toBe(true);
  });
}

describe('metrical rhythm: the greedy stage’s expectations', () => {
  it('writes Ode to Joy in 4/4 with the dotted rhythm and final half note', () => {
    const { score, octaveShift } = transcribe(detected(MELODIES.odeToJoy, 100, 0.015), metrical({ grid: 3, meter: Q4, octaveShift: 'auto' }));
    expect(octaveShift).toBe(-1);
    expect(score.key).toEqual({ fifths: 1, mode: 'major' });
    expect(score.pickup).toBe(0);
    expect(score.notes.map((n) => [n.start, n.dur])).toEqual(expectedTicks(MELODIES.odeToJoy));
    expect(score.notes.map((n) => n.midi)).toEqual(MELODIES.odeToJoy.map(([m]) => m - 12));
    expect(Math.abs(score.qpm - 100)).toBeLessThanOrEqual(2);
    expectValidScore(score);
  });

  it('finds the pickup in Happy Birthday (3/4)', () => {
    const { score } = transcribe(detected(MELODIES.birthday, 110, 0.01), metrical({ grid: 3, meter: Q3 }));
    expect(score.pickup).toBe(12);
    expect(score.notes.slice(0, 6).map((n) => n.dur)).toEqual([9, 3, 12, 12, 12, 24]);
    expectValidScore(score);
  });

  it('writes rests for clear silences (tempo given)', () => {
    const notes: DetectedNote[] = [
      { start: 0, end: 0.55, pitch: 72, midi: 72, cents: 0, clarity: 1, db: -20 },
      { start: 0.6, end: 1.1, pitch: 74, midi: 74, cents: 0, clarity: 1, db: -20 },
      { start: 1.2, end: 1.45, pitch: 76, midi: 76, cents: 0, clarity: 1, db: -20 }, // short, then a rest
      { start: 1.8, end: 2.35, pitch: 77, midi: 77, cents: 0, clarity: 1, db: -20 },
      { start: 2.4, end: 3.5, pitch: 79, midi: 79, cents: 0, clarity: 1, db: -20 },
    ];
    const { score } = transcribe(notes, metrical({ grid: 3, meter: Q4, qpm: 100, octaveShift: 0 }));
    expect(score.notes.map((n) => [n.start, n.dur])).toEqual([[0, 12], [12, 12], [24, 6], [36, 12], [48, 24]]);
    expect(score.qpm).toBe(100);
  });

  for (const qpm of [60, 72, 90, 100, 120, 140]) {
    it(`recovers ${qpm} qpm for Frère Jacques (with eighths) within 3%`, () => {
      const r = decodeRhythm(detected(MELODIES.jacques, qpm, 0.012), { grid: 3, meter: Q4 });
      // A slow tune with eighths reads just as well at double tempo with quarters.
      const ratio = qpm < 70 && r.qpm > 1.5 * qpm ? r.qpm / (2 * qpm) : r.qpm / qpm;
      expect(Math.abs(ratio - 1)).toBeLessThan(0.03);
    });
  }

  it('keeps the metronome behaviour (click tempo and downbeat)', () => {
    const qpm = 90;
    const downbeat = 2.0;
    const melody: Array<[number, number]> = [[72, 0.5], [74, 0.5], [76, 1], [77, 1], [79, 1], [76, 1], [72, 2]];
    const notes = timeMelody(melody, { qpm, start: downbeat - 60 / qpm + 0.03, legato: 0.85 }).map((n) => ({
      start: n.start,
      end: n.start + n.dur,
      pitch: n.midi,
      midi: n.midi,
      cents: 0,
      clarity: 1,
      db: -20,
    }));
    const { score } = transcribe(notes, metrical({ grid: 3, meter: Q4, qpm, downbeatSec: downbeat, octaveShift: 0 }));
    expect(score.pickup).toBe(12);
    expect(score.notes.map((n) => n.start)).toEqual([0, 6, 12, 24, 36, 48, 60]);
  });

  it('handles an empty recording and a single note', () => {
    expect(transcribe([], metrical({ grid: 3, meter: Q4 })).score.notes).toEqual([]);
    const one = transcribe(detected([[72, 2]], 100), metrical({ grid: 3, meter: Q4 })).score;
    expect(one.notes.length).toBe(1);
    expectValidScore(one);
  });
});

describe('metrical rhythm: clean and performed tunes', () => {
  it('reads every hand-encoded tune exactly when played cleanly at 100 qpm', () => {
    for (const t of CORPUS) {
      const { notes, starts } = perform(t, 100);
      const r = decodeRhythm(notes, { grid: 3, meter: t.meter });
      expect(r.starts, t.name).toEqual(starts);
    }
  });

  it('writes 6/8 with its beat structure (Row, Row, Row Your Boat)', () => {
    const t = CORPUS.find((c) => c.name.startsWith('Row'))!;
    const { notes, starts } = perform(t, 100, 0.015, 0, 4);
    const { score } = transcribe(notes, metrical({ grid: 3, meter: t.meter }));
    expect(score.notes.map((n) => n.start)).toEqual(starts);
    expect(score.pickup).toBe(0);
    expectValidScore(score);
  });

  it('dotted rhythms and pickups survive ±25 ms jitter and ±8% tempo drift', () => {
    let pickups = 0;
    let runs = 0;
    for (const t of CORPUS) {
      for (const [qpm, drift] of [[80, 0.08], [120, -0.08]] as const) {
        const { notes, starts } = perform(t, qpm, 0.025, drift, qpm);
        const { score } = transcribe(notes, metrical({ grid: 3, meter: t.meter }));
        const pred = score.notes.map((n) => n.start);
        // Half or double time counts as right (Für Elise and Yankee Doodle read either way).
        const scale = [1, 2, 0.5].find((f) => pred.every((s, i) => s * f === starts[i]));
        expect(scale, `${t.name} at ${qpm} qpm, drift ${drift}`).toBeDefined();
        if (scale === 1) {
          runs++;
          if (score.pickup === (t.pickup * 3) % barTicks(t.meter)) pickups++;
        }
        expectValidScore(score);
      }
    }
    // Downbeats are not always decidable (6/8 Greensleeves reads as well a beat later).
    expect(pickups / runs).toBeGreaterThan(0.85);
  });

  it('an early or late onset does not shift the notes after it', () => {
    const notes = detected(MELODIES.odeToJoy, 100, 0.01);
    const exp = expectedTicks(MELODIES.odeToJoy).map(([s]) => s);
    for (const [i, shift] of [[2, -0.12], [9, 0.11], [20, -0.13]] as const) {
      const moved = notes.map((n, k) => (k === i ? { ...n, start: n.start + shift, end: n.end + shift } : n));
      const r = decodeRhythm(moved, { grid: 3, meter: Q4 });
      // Notes from two after the moved one on are exactly where they were.
      expect(r.starts.slice(i + 1), `note ${i} moved ${shift} s`).toEqual(exp.slice(i + 1));
    }
  });

  it('a spurious short note inside a long one leaves the rest of the tune in place', () => {
    const notes = detected(MELODIES.odeToJoy, 100, 0.01);
    // The first 60 ms of note 14 (the first half note) detected as a note of its own (a scoop).
    const scoop = { ...notes[14], end: notes[14].start + 0.06 };
    const rest = { ...notes[14], start: notes[14].start + 0.06 };
    const split = [...notes.slice(0, 14), scoop, rest, ...notes.slice(15)];
    const r = decodeRhythm(split, { grid: 3, meter: Q4 });
    const exp = expectedTicks(MELODIES.odeToJoy).map(([s]) => s);
    // The extra onset costs at most the two notes before it; nothing after it moves.
    expect(r.starts.slice(0, 12)).toEqual(exp.slice(0, 12));
    expect(r.starts.slice(16)).toEqual(exp.slice(15));
  });
});

describe('metrical rhythm: alternatives and meters', () => {
  it('returns half- and double-time readings that are re-scalings of the best one', () => {
    const notes = detected(MELODIES.odeToJoy, 100, 0.015);
    const alts = rhythmAlternatives(notes, { grid: 3, meter: Q4 });
    expect(alts[0].kind).toBe('best');
    expect(alts[0].relative).toBe(0);
    const best = alts[0].reading;
    for (const [kind, f] of [['double', 2], ['half', 0.5]] as const) {
      const a = alts.find((x) => x.kind === kind)!;
      expect(a, kind).toBeDefined();
      expect(a.reading.starts).toEqual(best.starts.map((s) => s * f));
      expect(a.reading.durs).toEqual(best.durs.map((d) => d * f));
      expect(a.reading.qpm / best.qpm).toBeCloseTo(f, 5);
      expect(a.relative).toBeLessThan(0);
    }
    for (const a of alts) expect(a.relative).toBeLessThanOrEqual(1e-9);
  });

  it('transcribe exposes the alternatives as scores, best first', () => {
    const { score, alternatives } = transcribe(detected(MELODIES.birthday, 110, 0.01), metrical({ grid: 3, meter: Q3 }));
    expect(alternatives![0].score).toBe(score);
    const double = alternatives!.find((a) => a.kind === 'double')!;
    expect(double.score.notes.map((n) => n.start)).toEqual(score.notes.map((n) => n.start * 2));
    expect(Math.abs(double.score.qpm - 2 * score.qpm)).toBeLessThanOrEqual(1);
    for (const a of alternatives!) expectValidScore(a.score);
  });

  it('lists another downbeat when it is close', () => {
    // Quarter notes only: nothing tells where the barlines are, so other downbeats score close.
    const notes = detected(Array.from({ length: 12 }, () => [72, 1] as [number, number]), 100, 0.005);
    const alts = rhythmAlternatives(notes, { grid: 3, meter: Q4 });
    const down = alts.filter((a) => a.kind === 'downbeat');
    expect(down.length).toBeGreaterThan(0);
    for (const d of down) {
      expect(d.reading.starts).toEqual(alts[0].reading.starts);
      expect(d.reading.pickup).not.toBe(alts[0].reading.pickup);
      expect(d.relative).toBeGreaterThanOrEqual(-6);
    }
  });

  it('the reported score of a reading is its log probability under the model', () => {
    const notes = detected(MELODIES.odeToJoy, 100, 0.015);
    const o = { grid: 3, meter: Q4 };
    const r = decodeRhythm(notes, o);
    const p0 = (barTicks(Q4) - r.pickup) % barTicks(Q4);
    // At the timing noise the decoder estimated for this take (here half the nominal: 15 ms jitter).
    expect(r.timingScale).toBe(0.5);
    expect(readingLogProb(notes, { ...o, timingScale: r.timingScale }, p0, r.starts, r.durs[r.durs.length - 1])).toBeCloseTo(r.logProb, 6);
    // It is the most probable reading: the same notes a sixteenth later score lower.
    const shifted = [...r.starts.slice(0, 5), ...r.starts.slice(5).map((s) => s + 3)];
    expect(readingLogProb(notes, { ...o, timingScale: r.timingScale }, p0, shifted)).toBeLessThan(r.logProb);
  });

  it('prefers 3/4 for waltz tunes and 4/4 for Ode to Joy', () => {
    const meters: Meter[] = [Q4, Q3, { num: 6, den: 8 }];
    const waltz: CorpusTune = { name: 'waltz', meter: Q3, pickup: 0, rhythm: Array.from({ length: 4 }, () => [8, 4, 4, 4, 4, 8, 4, 12]).flat() };
    for (const tune of [waltz, CORPUS.find((c) => c.name === 'Amazing Grace')!]) {
      const { notes } = perform(tune, 110, 0.015, 0.05, 2);
      const s = scoreMeters(notes, meters, { grid: 3 });
      expect(s[0].meter, tune.name).toEqual(Q3);
      expect(s[0].relative).toBe(0);
      expect(s[1].relative).toBeLessThan(0);
    }
    const ode = scoreMeters(detected(MELODIES.odeToJoy, 100, 0.015), meters, { grid: 3 });
    expect(ode[0].meter).toEqual(Q4);
    const row = scoreMeters(perform(CORPUS.find((c) => c.name.startsWith('Row'))!, 100, 0.015, 0, 3).notes, meters, { grid: 3 });
    expect(row[0].meter).toEqual({ num: 6, den: 8 });
  });

  it('works on the eighth-note grid', () => {
    const { score } = transcribe(detected(MELODIES.jacques, 110, 0.012), metrical({ grid: 6, meter: Q4 }));
    expect(score.notes.map((n) => n.start)).toEqual(expectedTicks(MELODIES.jacques).map(([s]) => s));
    for (const n of score.notes) expect(n.start % 6).toBe(0);
    expectValidScore(score);
  });

  it('gives valid scores for random note timings in every meter', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const r = rng(seed);
      const meter = [Q4, Q3, { num: 2, den: 4 }, { num: 3, den: 8 }, { num: 6, den: 8 }, { num: 9, den: 8 }, { num: 12, den: 8 }][seed % 7];
      const notes: DetectedNote[] = [];
      let t = 0.3;
      for (let i = 0; i < 20; i++) {
        const d = 0.08 + r() * 0.9;
        notes.push({ start: t, end: t + d * (0.4 + 0.6 * r()), pitch: 70, midi: 70, cents: 0, clarity: 1, db: -20 });
        t += d + (r() < 0.1 ? r() * 2 : 0);
      }
      const { score, alternatives } = transcribe(notes, metrical({ grid: seed % 3 ? 3 : 6, meter }));
      expect(score.notes.length).toBe(20);
      expectValidScore(score);
      for (const a of alternatives!) expectValidScore(a.score);
    }
  });
});

describe('metrical rhythm: syncopation and unmetred rhythms', () => {
  // Written intervals up to half/double time: the number of intervals that differ.
  function ioiErrors(pred: number[], truth: number[]) {
    return Math.min(...[1, 2, 0.5].map((f) => pred.slice(1).filter((s, i) => (s - pred[i]) * f !== truth[i + 1] - truth[i]).length));
  }

  it('writes syncopated figures exactly when played with ≤ 15 ms jitter', () => {
    for (const t of SYNCOPATED) {
      for (const qpm of [80, 100, 120]) {
        const { notes, starts } = perform(t, qpm, 0.015, 0, qpm + 1);
        const { score } = transcribe(notes, metrical({ grid: 3, meter: t.meter }));
        expect(ioiErrors(score.notes.map((n) => n.start), starts), `${t.name} at ${qpm} qpm`).toBe(0);
        expectValidScore(score);
      }
    }
  });

  it('syncopated figures nearly survive ±25 ms jitter and ±8% tempo drift', () => {
    let wrong = 0;
    let intervals = 0;
    let exact = 0;
    let runs = 0;
    for (const t of SYNCOPATED) {
      for (const [qpm, drift] of [[80, 0.08], [100, -0.08], [120, 0.08], [120, -0.08]] as const) {
        const { notes, starts } = perform(t, qpm, 0.025, drift, qpm * 3 + (drift > 0 ? 1 : 0));
        const { score } = transcribe(notes, metrical({ grid: 3, meter: t.meter }));
        const e = ioiErrors(score.notes.map((n) => n.start), starts);
        wrong += e;
        intervals += starts.length - 1;
        runs++;
        if (e === 0) exact++;
      }
    }
    expect(exact / runs).toBeGreaterThanOrEqual(0.9);
    expect(wrong / intervals).toBeLessThan(0.01);
  });

  it('writes unmetred random rhythms as performed when the timing is clear', () => {
    // The bench's `synthetic` group in miniature: lengths drawn at random from a sixteenth to a
    // half note (no metre, syncopations anywhere), ±10 ms jitter, 70–150 qpm.
    let wrong = 0;
    let intervals = 0;
    for (let seed = 1; seed <= 24; seed++) {
      const r = rng(seed * 31);
      const rhythm = Array.from({ length: 16 }, () => [2, 2, 4, 4, 4, 4, 6, 8, 1][Math.floor(r() * 9)]);
      const t: CorpusTune = { name: `random ${seed}`, meter: Q4, pickup: 0, rhythm };
      const { notes, starts } = perform(t, 70 + r() * 80, 0.01, 0, seed);
      const { score } = transcribe(notes, metrical({ grid: 3, meter: Q4 }));
      wrong += ioiErrors(score.notes.map((n) => n.start), starts);
      intervals += starts.length - 1;
    }
    expect(wrong / intervals).toBeLessThan(0.03);
  });

  it('estimates the timing noise of the take: wider for a sloppy performance', () => {
    const t = CORPUS[0];
    const clean = decodeRhythm(perform(t, 100, 0.005, 0, 1).notes, { grid: 3, meter: Q4 });
    const sloppy = perform(t, 100, 0.06, 0.08, 1);
    const r = decodeRhythm(sloppy.notes, { grid: 3, meter: Q4 });
    expect(clean.timingScale).toBeLessThan(r.timingScale);
    expect(r.timingScale).toBeGreaterThanOrEqual(1);
  });

  it('tells a folk tune from a syncopated one', () => {
    const ode = decodeRhythm(perform(CORPUS[0], 100, 0.015).notes, { grid: 3, meter: Q4 });
    expect(ode.style).toBe('folk');
    const rag = SYNCOPATED.find((t) => t.name.startsWith('The Entertainer'))!;
    expect(decodeRhythm(perform(rag, 100, 0.015).notes, { grid: 3, meter: rag.meter }).style).toBe('syncopated');
  });
});

describe('metrical rhythm: priors agree with the hand-encoded tunes', () => {
  /**
   * The model's onset statistics counted on a set of tunes: how often a note that does not start
   * on a downbeat runs through the first position at least as strong as its start (syncopation),
   * and how often the other positions of each level have an onset.
   */
  function count(tunes: CorpusTune[]) {
    let first = 0;
    let firstOnsets = 0;
    const byLevel = Array.from({ length: 6 }, () => [0, 0]);
    for (const t of tunes) {
      const bar = barTicks(t.meter);
      const onsets: number[] = [];
      let pos = (bar - t.pickup * 3) % bar;
      for (const x of t.rhythm) {
        if (x > 0) onsets.push(pos);
        pos += Math.abs(x) * 3;
      }
      for (let i = 0; i + 1 < onsets.length; i++) {
        const la = levelOf(onsets[i], t.meter);
        let passed = false;
        for (let p = onsets[i] + 3; p <= onsets[i + 1]; p += 3) {
          const l = levelOf(p, t.meter);
          const onset = p === onsets[i + 1];
          if (!passed && la > 0 && l <= la) {
            passed = true;
            first++;
            if (onset) firstOnsets++;
          } else if (!isCompound(t.meter)) {
            byLevel[l][1]++;
            if (onset) byLevel[l][0]++;
          }
        }
      }
    }
    return { syncopation: 1 - firstOnsets / first, rate: byLevel.map(([o, n]) => (n ? o / n : NaN)) };
  }

  it('the folk and syncopated styles have the rates stated in the model', () => {
    const folk = count(CORPUS);
    expect(folk.syncopation).toBeLessThan(0.01); // model: 0.01
    expect(folk.rate[4]).toBeLessThan(0.01); // sixteenths, model: 0.006
    expect(Math.abs(folk.rate[2] - 0.6)).toBeLessThan(0.05); // beats
    expect(Math.abs(folk.rate[3] - 0.13)).toBeLessThan(0.02); // eighths
    const sync = count(SYNCOPATED);
    expect(Math.abs(sync.syncopation - 0.4)).toBeLessThan(0.03); // model: 0.4
    expect(Math.abs(sync.rate[4] - 0.16)).toBeLessThan(0.02); // model: 0.16
    expect(Math.abs(sync.rate[3] - 0.34)).toBeLessThan(0.02); // model: 0.34
  });
});
