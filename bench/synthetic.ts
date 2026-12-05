// The synthetic group: random melodies whistled by scripts/whistle-synth.mjs, with a known score.
// Same generator and seeds as the old survey in tests/stress.test.ts (its first N melodies), so
// numbers stay comparable with it. Useful while there are no real clips, and as a check that the
// harness itself works.
import { DEFAULT_DETECTION } from '../src/dsp/notes';
import { autoOctaveShift } from '../src/music/quantize';
import { type Score, TPQ } from '../src/music/score';
import { detectKey } from '../src/music/theory';
import { rng, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';
import type { BenchItem } from './run';

export const SYNTH_SAMPLE_RATE = 48000;
export const SYNTH_COUNT = 24;

/**
 * Melody `seed` of the survey: 16 notes, steps up to ±3 semitones within MIDI 66–98, lengths from
 * a sixteenth to a half note, tempo 70–150 qpm, legato 75–95%, ±15 ms timing jitter, vibrato,
 * glides, breath noise, detuning and drift.
 */
export function syntheticItem(seed: number): BenchItem {
  const SR = SYNTH_SAMPLE_RATE;
  const r = rng(seed * 13);
  const melody: Array<[number, number]> = [];
  let m = 72 + Math.floor(r() * 20);
  for (let i = 0; i < 16; i++) {
    m += Math.round((r() - 0.5) * 7);
    m = Math.max(66, Math.min(98, m));
    const beats = [0.5, 0.5, 1, 1, 1, 1.5, 2, 0.25][Math.floor(r() * 8)];
    melody.push([m, beats]);
  }
  const qpm = 70 + r() * 80;
  const notes = timeMelody(melody, { qpm, legato: 0.75 + r() * 0.2, jitterSec: 0.015, seed });
  const samples = synthWhistle({
    notes,
    sampleRate: SR,
    detuneCents: (r() - 0.5) * 80,
    vibratoCents: 10 + r() * 35,
    noiseDb: -30 + r() * 14,
    seed,
    driftCents: (r() - 0.5) * 50,
    glideSec: 0.02 + r() * 0.05,
  });

  // The score the owner would write: legato note values from the beats, 4/4 starting on a
  // downbeat, the true tempo, in the octave the app would put it on the staff.
  const octave = 12 * autoOctaveShift(melody.map(([midi]) => midi));
  let t = 0;
  const scoreNotes = melody.map(([midi, beats], i) => {
    const n = { id: i + 1, midi: midi + octave, start: t, dur: beats * TPQ };
    t += beats * TPQ;
    return n;
  });
  const truth: Score = {
    qpm: Math.round(qpm),
    meter: { num: 4, den: 4 },
    key: detectKey(scoreNotes.map((n) => ({ midi: n.midi, weight: n.dur }))),
    pickup: 0,
    notes: scoreNotes,
    nextId: scoreNotes.length + 1,
  };
  return {
    id: `synth-${String(seed).padStart(2, '0')}`,
    name: `synthetic #${seed} (${Math.round(qpm)} qpm)`,
    source: 'synthetic',
    inputType: 'whistle',
    truth,
    // Random note lengths have no metre: wherever the app puts the barlines is as good as 4/4
    // from the first note, so bar positions are not judged here.
    judgeBarPosition: false,
    input: {
      samples,
      sampleRate: SR,
      detection: { ...DEFAULT_DETECTION },
      rhythm: { grid: 3, meter: truth.meter, mode: 'free' },
    },
  };
}

export function syntheticItems(count = SYNTH_COUNT): BenchItem[] {
  return Array.from({ length: count }, (_, i) => syntheticItem(i + 1));
}
