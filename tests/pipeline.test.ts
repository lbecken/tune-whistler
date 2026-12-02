import { describe, expect, it } from 'vitest';
import { analyzeBufferSync } from '../src/dsp/pitch';
import { detectNotes } from '../src/dsp/notes';
import { transcribe } from '../src/music/quantize';
import { toAbc } from '../src/music/abc';
import { MELODIES, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';

const SR = 48000;

function pipeline(melody: Array<[number, number]>, qpm: number, meter: { num: number; den: number }, synth: Record<string, number> = {}) {
  const notes = timeMelody(melody, { qpm, legato: 0.85, jitterSec: 0.012, seed: 5 });
  const audio = synthWhistle({ notes, sampleRate: SR, detuneCents: 25, vibratoCents: 20, ...synth });
  const detection = detectNotes(analyzeBufferSync(audio, SR));
  return transcribe(detection.notes, { grid: 3, meter, octaveShift: 'auto' });
}

describe('whistle → score', () => {
  it('Ode to Joy', () => {
    const { score } = pipeline(MELODIES.odeToJoy, 96, { num: 4, den: 4 });
    expect(score.key).toEqual({ fifths: 1, mode: 'major' });
    expect(Math.abs(score.qpm - 96)).toBeLessThanOrEqual(3);
    let t = 0;
    const expected = MELODIES.odeToJoy.map(([m, beats]) => {
      const e = [m - 12, t, beats * 12];
      t += beats * 12;
      return e;
    });
    expect(score.notes.map((n) => [n.midi, n.start, n.dur])).toEqual(expected);
    const { abc } = toAbc(score);
    expect(abc).toContain('K:G');
    expect(abc.trim().endsWith('|]')).toBe(true);
  });

  it('Happy Birthday in 3/4 with its pickup', () => {
    const { score } = pipeline(MELODIES.birthday, 120, { num: 3, den: 4 });
    expect(score.pickup).toBe(12);
    expect(score.notes.map((n) => n.midi)).toEqual(MELODIES.birthday.map(([m]) => m - 12));
    expect(score.key.fifths).toBe(2); // D major
  });

  it('Frère Jacques with eighth notes', () => {
    const { score } = pipeline(MELODIES.jacques, 110, { num: 4, den: 4 });
    expect(score.notes.map((n) => n.dur)).toEqual(MELODIES.jacques.map(([, b]) => b * 12).map((d, i, a) => (i === a.length - 1 ? 12 : d)));
    expect(score.key.fifths).toBe(-1); // F major
  });
});
