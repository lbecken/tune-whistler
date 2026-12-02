import { describe, expect, it } from 'vitest';
import { analyzeBufferSync } from '../src/dsp/pitch';
import { detectNotes } from '../src/dsp/notes';
import { MELODIES, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';

const SR = 48000;

function run(melody: Array<[number, number]>, opts: Parameters<typeof synthWhistle>[0] extends infer T ? Partial<T> : never, timing: { qpm: number; legato?: number; jitterSec?: number }) {
  const notes = timeMelody(melody, timing);
  const audio = synthWhistle({ notes, sampleRate: SR, ...opts });
  const track = analyzeBufferSync(audio, SR);
  return { expected: notes, result: detectNotes(track) };
}

describe('detectNotes', () => {
  it('transcribes Ode to Joy whistled 30 cents sharp with vibrato and scoops', () => {
    const { expected, result } = run(MELODIES.odeToJoy, { detuneCents: 30, vibratoCents: 25 }, { qpm: 100, legato: 0.85 });
    expect(result.notes.map((n) => n.midi)).toEqual(expected.map((n) => n.midi));
    expect(Math.abs(result.tuningCents - 30)).toBeLessThan(8);
    for (let i = 0; i < expected.length; i++) {
      expect(Math.abs(result.notes[i].start - expected[i].start)).toBeLessThan(0.05);
    }
  });

  it('handles fully legato playing with glides between notes', () => {
    const { expected, result } = run(MELODIES.twinkle, { glideSec: 0.06, detuneCents: -20 }, { qpm: 110, legato: 1 });
    // Repeated notes played fully legato cannot be told apart from one long note, so compare
    // after collapsing repeats.
    const collapse = (m: number[]) => m.filter((v, i) => i === 0 || v !== m[i - 1]);
    expect(collapse(result.notes.map((n) => n.midi))).toEqual(collapse(expected.map((n) => n.midi)));
  });

  it('separates repeated notes with short gaps', () => {
    const { expected, result } = run(MELODIES.twinkle, {}, { qpm: 100, legato: 0.8 });
    expect(result.notes.map((n) => n.midi)).toEqual(expected.map((n) => n.midi));
  });

  it('follows slow tuning drift of 60 cents over the recording', () => {
    const { expected, result } = run(MELODIES.jacques, { driftCents: 60, detuneCents: -10 }, { qpm: 120, legato: 0.85 });
    expect(result.notes.map((n) => n.midi)).toEqual(expected.map((n) => n.midi));
  });

  it('copes with breathy whistles and a noisy room', () => {
    const { expected, result } = run(MELODIES.odeToJoy, { noiseDb: -16, floorDb: -50 }, { qpm: 90, legato: 0.85 });
    expect(result.notes.map((n) => n.midi)).toEqual(expected.map((n) => n.midi));
  });

  it('finds fast sixteenth-like notes', () => {
    const { expected, result } = run(MELODIES.jacques, {}, { qpm: 150, legato: 0.85, jitterSec: 0.01 });
    expect(result.notes.map((n) => n.midi)).toEqual(expected.map((n) => n.midi));
  });

  it('returns nothing for silence', () => {
    const audio = synthWhistle({ notes: [], sampleRate: SR, floorDb: -60 });
    const res = detectNotes(analyzeBufferSync(audio, SR));
    expect(res.notes).toEqual([]);
  });
});
