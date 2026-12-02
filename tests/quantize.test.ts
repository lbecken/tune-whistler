import { describe, expect, it } from 'vitest';
import type { DetectedNote } from '../src/dsp/notes';
import { estimateTempo, transcribe, autoOctaveShift } from '../src/music/quantize';
import { MELODIES, timeMelody } from '../scripts/whistle-synth.mjs';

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

/** Expected written starts/durations (ticks) for a [midi, beats] melody played legato. */
function expectedTicks(melody: Array<[number, number]>) {
  let t = 0;
  const out: Array<[number, number]> = [];
  for (const [, beats] of melody) {
    out.push([t, beats * 12]);
    t += beats * 12;
  }
  return out;
}

describe('estimateTempo', () => {
  for (const qpm of [60, 72, 90, 100, 120, 140]) {
    it(`recovers ${qpm} qpm for Frère Jacques (with eighths) within 3%`, () => {
      const notes = detected(MELODIES.jacques, qpm, 0.012);
      const est = estimateTempo(notes.map((n) => n.start));
      // A slow tune with eighths reads just as well at double tempo with quarters.
      const ratio = qpm < 70 && est > 1.5 * qpm ? est / (2 * qpm) : est / qpm;
      expect(Math.abs(ratio - 1)).toBeLessThan(0.03);
    });
  }
  it('recovers Ode to Joy at 96 qpm', () => {
    const est = estimateTempo(detected(MELODIES.odeToJoy, 96, 0.015).map((n) => n.start));
    expect(Math.abs(est / 96 - 1)).toBeLessThan(0.03);
  });
});

describe('transcribe', () => {
  it('writes Ode to Joy in 4/4 with the dotted rhythm and final half note', () => {
    const { score, octaveShift } = transcribe(detected(MELODIES.odeToJoy, 100, 0.015), { grid: 3, meter: { num: 4, den: 4 }, octaveShift: 'auto' });
    expect(octaveShift).toBe(-1);
    expect(score.key).toEqual({ fifths: 1, mode: 'major' });
    expect(score.pickup).toBe(0);
    const exp = expectedTicks(MELODIES.odeToJoy);
    expect(score.notes.map((n) => [n.start, n.dur])).toEqual(exp);
    expect(score.notes.map((n) => n.midi)).toEqual(MELODIES.odeToJoy.map(([m]) => m - 12));
    expect(Math.abs(score.qpm - 100)).toBeLessThanOrEqual(2);
  });

  it('finds the pickup in Happy Birthday (3/4)', () => {
    const { score } = transcribe(detected(MELODIES.birthday, 110, 0.01), { grid: 3, meter: { num: 3, den: 4 } });
    expect(score.pickup).toBe(12);
    expect(score.notes.slice(0, 6).map((n) => n.dur)).toEqual([9, 3, 12, 12, 12, 24]);
  });

  it('uses the known tempo and downbeat in metronome mode, including a pickup during the count-in', () => {
    const qpm = 90;
    const beat = 60 / qpm;
    const downbeat = 2.0;
    // Two eighth-note pickups before the downbeat, then quarters, sung 30 ms late.
    const melody: Array<[number, number]> = [[72, 0.5], [74, 0.5], [76, 1], [77, 1], [79, 1], [76, 1], [72, 2]];
    const notes = timeMelody(melody, { qpm, start: downbeat - beat + 0.03, legato: 0.85 }).map((n) => ({
      start: n.start,
      end: n.start + n.dur,
      pitch: n.midi,
      midi: n.midi,
      cents: 0,
      clarity: 1,
      db: -20,
    }));
    const { score } = transcribe(notes, { grid: 3, meter: { num: 4, den: 4 }, qpm, downbeatSec: downbeat, octaveShift: 0 });
    expect(score.qpm).toBe(90);
    expect(score.pickup).toBe(12);
    expect(score.notes.map((n) => n.start)).toEqual([0, 6, 12, 24, 36, 48, 60]);
  });

  it('writes rests for clear silences', () => {
    const notes: DetectedNote[] = [
      { start: 0, end: 0.55, pitch: 72, midi: 72, cents: 0, clarity: 1, db: -20 },
      { start: 0.6, end: 1.1, pitch: 74, midi: 74, cents: 0, clarity: 1, db: -20 },
      { start: 1.2, end: 1.45, pitch: 76, midi: 76, cents: 0, clarity: 1, db: -20 }, // short, then a rest
      { start: 1.8, end: 2.35, pitch: 77, midi: 77, cents: 0, clarity: 1, db: -20 },
      { start: 2.4, end: 3.5, pitch: 79, midi: 79, cents: 0, clarity: 1, db: -20 },
    ];
    const { score } = transcribe(notes, { grid: 3, meter: { num: 4, den: 4 }, qpm: 100, octaveShift: 0 });
    expect(score.notes.map((n) => [n.start, n.dur])).toEqual([[0, 12], [12, 12], [24, 6], [36, 12], [48, 24]]);
  });

  it('places whistles an octave down and leaves sung notes alone', () => {
    expect(autoOctaveShift([84, 86, 88, 89, 91])).toBe(-1);
    expect(autoOctaveShift([96, 98, 100])).toBe(-2);
    expect(autoOctaveShift([67, 69, 71, 72])).toBe(0);
  });

  it('handles an empty recording', () => {
    const { score } = transcribe([], { grid: 3, meter: { num: 4, den: 4 } });
    expect(score.notes).toEqual([]);
  });
});
