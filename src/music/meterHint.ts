// "Sounds like 3/4": a hint in the tune sheet when the score's note values would be barred
// clearly better in another meter family (DECISIONS.md D19). Pure; the sheet computes it once
// when it opens (and again after a meter change).
import { type TimedNote, scoreBarlines } from './metrical';
import { METERS, type Meter, type Score, barTicks, meterLabel, setMeter } from './score';

/**
 * Meters that only differ in how many beats a bar groups (2/4 and 4/4, 6/8 and 12/8, 3/4 and 3/8)
 * are one family: the timing cannot tell them apart, so the hint never offers one for another.
 */
export type MeterFamily = 'duple' | 'triple' | 'compound duple' | 'compound triple';

export function meterFamily(m: Meter): MeterFamily {
  if (m.den === 8 && m.num === 9) return 'compound triple';
  if (m.den === 8 && m.num % 6 === 0) return 'compound duple';
  if (m.num === 3) return 'triple';
  return 'duple';
}

/**
 * The hint needs this many nats (log probability) more for the other family: a likelihood ratio
 * of about 3000:1. Calibrated on the corpus plus a waltz (27 tunes at 80–150 qpm, 15 ms jitter,
 * or 25 ms and +8% drift; see D19), each transcribed in its own meter: another family led by at
 * most 1.8 nats on whole takes and 6.0 on their first 12 notes. Transcribed in a wrong family
 * (3/4 and 6/8 tunes in 4/4), the hint, when it came, led by ≥ 15 nats. Truly ambiguous takes
 * (Happy Birthday: 3/4 and 4/4 within 2 nats) get no hint, as they should.
 */
export const METER_HINT_MARGIN = 8;

/** No hint for takes shorter than this: a few notes fit several meters. */
export const METER_HINT_MIN_NOTES = 12;

/**
 * 3/8 has one beat per bar, so every eighth note can be a downbeat: syncopated sixteenth figures
 * (ragtime) fit it better than their own 2/4 by 8–10 nats. It is never suggested (it still counts
 * when it is the score's own meter).
 */
function isOneBeatBar(m: Meter): boolean {
  return m.num === 3 && m.den === 8;
}

export interface MeterHint {
  meter: Meter;
  /** log probability of the best barring in `meter` minus the best in the score's meter family. */
  margin: number;
  /** The downbeat found in `meter`: where the first note sits in its bar (ticks). */
  firstPosition: number;
  /** The score's note starts the hint was computed for (ticks, first note at 0). */
  starts: number[];
}

export interface MeterHintOptions {
  grid: 3 | 6;
  margin?: number;
  minNotes?: number;
}

/**
 * A meter of another family that bars the score's note values clearly better than its own
 * meter, or null. Uses each note's recorded timing (`src`); scores without it get no hint.
 */
export function meterHint(score: Score, o: MeterHintOptions): MeterHint | null {
  const notes = score.notes.slice().sort((a, b) => a.start - b.start);
  if (notes.length < (o.minNotes ?? METER_HINT_MIN_NOTES) || notes.some((n) => !n.src)) return null;
  const timed: TimedNote[] = notes.map((n) => ({ start: n.src!.start, end: n.src!.end }));
  if (timed.some((t, i) => i > 0 && t.start <= timed[i - 1].start)) return null;
  const starts = notes.map((n) => n.start - notes[0].start);
  const current = score.meter;
  const isCurrent = (m: Meter) => m.num === current.num && m.den === current.den;
  // The current meter first: the take's timing noise is estimated in it.
  const meters = METERS.filter((m) => !isOneBeatBar(m) || isCurrent(m)).sort((a, b) => Number(isCurrent(b)) - Number(isCurrent(a)));
  const scores = scoreBarlines(timed, meters, starts, notes[notes.length - 1].dur, { grid: o.grid });
  const family = meterFamily(current);
  const own = Math.max(...scores.filter((s) => meterFamily(s.meter) === family).map((s) => s.logProb));
  const other = scores.find((s) => meterFamily(s.meter) !== family);
  if (!other || !Number.isFinite(other.logProb)) return null;
  const margin = other.logProb - own;
  if (!(margin >= (o.margin ?? METER_HINT_MARGIN))) return null;
  const bar = barTicks(other.meter);
  return { meter: other.meter, margin, firstPosition: (bar - other.pickup) % bar, starts };
}

/** "Sounds like 3/4". */
export function meterHintLabel(h: MeterHint): string {
  return `Sounds like ${meterLabel(h.meter)}`;
}

/**
 * The score in the hint's meter: as the Time signature control does (setMeter, the notes are not
 * touched), with the downbeat the hint found when the score still has the notes it was computed for.
 */
export function applyMeterHint(score: Score, h: MeterHint): Score {
  const next = setMeter(score, h.meter);
  const notes = score.notes.slice().sort((a, b) => a.start - b.start);
  const same = notes.length === h.starts.length && notes.every((n, i) => n.start - notes[0].start === h.starts[i]);
  if (!same) return next;
  const bar = barTicks(h.meter);
  return { ...next, pickup: (((notes[0].start - h.firstPosition) % bar) + bar) % bar };
}
