import { describe, expect, it } from 'vitest';
import { analyzeBufferSync } from '../src/dsp/pitch';
import { detectNotes } from '../src/dsp/notes';
import { type RhythmModel, transcribe } from '../src/music/quantize';
import { toAbc } from '../src/music/abc';
import { MELODIES, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';

const SR = 48000;

function detect(melody: Array<[number, number]>, qpm: number, synth: Record<string, number> = {}) {
  const notes = timeMelody(melody, { qpm, legato: 0.85, jitterSec: 0.012, seed: 5 });
  const audio = synthWhistle({ notes, sampleRate: SR, detuneCents: 25, vibratoCents: 20, ...synth });
  return detectNotes(analyzeBufferSync(audio, SR)).notes;
}

// The greedy rhythm stage (D5, the default) and the metrical one (D19) must both meet these.
const MODELS: RhythmModel[] = ['greedy', 'metrical'];

describe('whistle → score', () => {
  it('Ode to Joy', () => {
    const notes = detect(MELODIES.odeToJoy, 96);
    for (const rhythmModel of MODELS) {
      const { score } = transcribe(notes, { grid: 3, meter: { num: 4, den: 4 }, octaveShift: 'auto', rhythmModel });
      expect(score.key, rhythmModel).toEqual({ fifths: 1, mode: 'major' });
      expect(Math.abs(score.qpm - 96), rhythmModel).toBeLessThanOrEqual(3);
      let t = 0;
      const expected = MELODIES.odeToJoy.map(([m, beats]) => {
        const e = [m - 12, t, beats * 12];
        t += beats * 12;
        return e;
      });
      expect(score.notes.map((n) => [n.midi, n.start, n.dur]), rhythmModel).toEqual(expected);
      const { abc } = toAbc(score);
      expect(abc).toContain('K:G');
      expect(abc.trim().endsWith('|]')).toBe(true);
    }
  });

  it('Happy Birthday in 3/4 with its pickup', () => {
    const notes = detect(MELODIES.birthday, 120);
    for (const rhythmModel of MODELS) {
      const { score } = transcribe(notes, { grid: 3, meter: { num: 3, den: 4 }, octaveShift: 'auto', rhythmModel });
      expect(score.pickup, rhythmModel).toBe(12);
      expect(score.notes.map((n) => n.midi)).toEqual(MELODIES.birthday.map(([m]) => m - 12));
      expect(score.key.fifths).toBe(2); // D major
    }
  });

  it('Frère Jacques with eighth notes', () => {
    const notes = detect(MELODIES.jacques, 110);
    for (const rhythmModel of MODELS) {
      const { score } = transcribe(notes, { grid: 3, meter: { num: 4, den: 4 }, octaveShift: 'auto', rhythmModel });
      expect(score.notes.map((n) => n.dur), rhythmModel).toEqual(MELODIES.jacques.map(([, b]) => b * 12).map((d, i, a) => (i === a.length - 1 ? 12 : d)));
      expect(score.key.fifths).toBe(-1); // F major
    }
  });
});
