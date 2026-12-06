// The tune sheet's "Sounds like 3/4" hint (src/music/meterHint.ts, DECISIONS.md D19).
import { describe, expect, it } from 'vitest';
import type { DetectedNote } from '../src/dsp/notes';
import { METER_HINT_MARGIN, applyMeterHint, meterFamily, meterHint, meterHintLabel } from '../src/music/meterHint';
import { transcribe } from '../src/music/quantize';
import { type Meter, type Score, METERS, setMeter } from '../src/music/score';
import { rng } from '../scripts/whistle-synth.mjs';
import { CORPUS, type CorpusTune, SYNCOPATED } from './rhythm-corpus';

const Q2: Meter = { num: 2, den: 4 };
const Q3: Meter = { num: 3, den: 4 };
const Q4: Meter = { num: 4, den: 4 };

/** A take of a corpus rhythm: ±`jitter` s onset jitter, notes sounding 85% of their value. */
function perform(t: CorpusTune, qpm: number, jitter = 0.015, seed = 1): DetectedNote[] {
  const r = rng(seed);
  let time = 0.5;
  const notes: DetectedNote[] = [];
  for (const x of t.rhythm) {
    const sec = (Math.abs(x) * 60) / qpm / 4;
    if (x > 0) {
      const j = (r() * 2 - 1) * jitter;
      notes.push({ start: time + j, end: time + j + 0.85 * sec, pitch: 72, midi: 72, cents: 0, clarity: 1, db: -20 });
    }
    time += sec;
  }
  return notes;
}

/** The score engine v3 makes of the take in `meter`. */
function scoreIn(notes: DetectedNote[], meter: Meter): Score {
  return transcribe(notes, { grid: 3, meter, rhythmModel: 'metrical', octaveShift: 0 }).score;
}

const hintFor = (notes: DetectedNote[], meter: Meter) => meterHint(scoreIn(notes, meter), { grid: 3 });
const tune = (name: string) => [...CORPUS, ...SYNCOPATED].find((t) => t.name.startsWith(name))!;
const waltz: CorpusTune = { name: 'waltz', meter: Q3, pickup: 0, rhythm: Array.from({ length: 4 }, () => [8, 4, 4, 4, 4, 8, 4, 12]).flat() };

describe('meter hint', () => {
  it('groups meters that the timing cannot tell apart', () => {
    expect(METERS.map((m) => `${m.num}/${m.den} ${meterFamily(m)}`)).toEqual([
      '2/4 duple',
      '3/4 triple',
      '4/4 duple',
      '3/8 triple',
      '6/8 compound duple',
      '9/8 compound triple',
      '12/8 compound duple',
    ]);
  });

  it('suggests 3/4 for a waltz take in 4/4', () => {
    for (const qpm of [90, 120]) {
      for (const seed of [1, 2]) {
        const h = hintFor(perform(waltz, qpm, 0.015, seed), Q4);
        expect(h?.meter, `${qpm} qpm`).toEqual(Q3);
        expect(h!.margin).toBeGreaterThanOrEqual(METER_HINT_MARGIN);
        expect(meterHintLabel(h!)).toBe('Sounds like 3/4');
      }
    }
    expect(hintFor(perform(tune('Amazing Grace'), 100), Q4)?.meter).toEqual(Q3);
    // …and nothing once the tune is in 3/4.
    expect(hintFor(perform(waltz, 120), Q3)).toBeNull();
  });

  it('suggests 6/8 for a 6/8 tune in 4/4', () => {
    expect(meterFamily(hintFor(perform(tune('Greensleeves'), 100), Q4)!.meter)).toBe('compound duple');
  });

  it('gives no hint for Ode to Joy in 4/4, nor between 2/4 and 4/4', () => {
    const ode = perform(tune('Ode to Joy'), 118);
    expect(hintFor(ode, Q4)).toBeNull();
    expect(hintFor(ode, Q2)).toBeNull();
    const yankee = perform(tune('Yankee Doodle'), 110);
    expect(hintFor(yankee, Q4)).toBeNull();
    expect(hintFor(yankee, Q2)).toBeNull();
  });

  it('gives no hint for tunes in their own meter, syncopated ones included', () => {
    for (const t of [...CORPUS, ...SYNCOPATED]) expect(hintFor(perform(t, 100), t.meter), t.name).toBeNull();
  });

  it('gives no hint for a short take, nor for a score without recorded timing', () => {
    expect(hintFor(perform(waltz, 120).slice(0, 11), Q4)).toBeNull();
    expect(hintFor([], Q4)).toBeNull();
    const s = scoreIn(perform(waltz, 120), Q4);
    expect(meterHint({ ...s, notes: s.notes.map(({ src: _src, ...n }) => n) }, { grid: 3 })).toBeNull();
  });

  it('switches as the Time signature control does, with the downbeat found in the new meter', () => {
    const notes = perform(tune('Amazing Grace'), 100);
    const in4 = scoreIn(notes, Q4);
    const h = meterHint(in4, { grid: 3 })!;
    const switched = applyMeterHint(in4, h);
    const in3 = scoreIn(notes, Q3);
    expect(switched.meter).toEqual(Q3);
    expect(switched.notes).toEqual(in4.notes);
    expect(in3.notes.map((n) => n.start)).toEqual(in4.notes.map((n) => n.start));
    expect(switched.pickup).toBe(in3.pickup);
    expect(switched.pickup).toBe(12); // the printed pickup: one quarter
    // An edited score whose notes no longer match: only the meter changes.
    const edited = { ...in4, notes: in4.notes.slice(1) };
    expect(applyMeterHint(edited, h)).toEqual(setMeter(edited, Q3));
    // A score whose first note is not at tick 0 keeps its notes where they are.
    const later = { ...in4, notes: in4.notes.map((n) => ({ ...n, start: n.start + 6 })) };
    expect(applyMeterHint(later, h).pickup).toBe((12 + 6) % 36);
  });
});
