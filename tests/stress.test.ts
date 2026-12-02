// Accuracy survey over random synthetic melodies (pitch and rhythm). Opt-in, takes ~15 s:
//   STRESS=1 npx vitest run tests/stress.test.ts --silent=false
import { it } from 'vitest';
import { analyzeBufferSync } from '../src/dsp/pitch';
import { detectNotes } from '../src/dsp/notes';
import { transcribe } from '../src/music/quantize';
import { rng, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';

function editDistance(a: number[], b: number[]): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length];
}

it.skipIf(!process.env.STRESS)('accuracy survey', () => {
  const SR = 48000;
  let total = 0;
  let exact = 0;
  let noteErrs = 0;
  let noteTotal = 0;
  let rhythmChecked = 0;
  let rhythmExact = 0;
  let onsetErrs = 0;
  let onsetTotal = 0;
  for (let seed = 1; seed <= 60; seed++) {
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
    const audio = synthWhistle({
      notes,
      sampleRate: SR,
      detuneCents: (r() - 0.5) * 80,
      vibratoCents: 10 + r() * 35,
      noiseDb: -30 + r() * 14,
      seed,
      driftCents: (r() - 0.5) * 50,
      glideSec: 0.02 + r() * 0.05,
    });
    const res = detectNotes(analyzeBufferSync(audio, SR));
    const got = res.notes.map((n) => n.midi);
    const exp = notes.map((n) => n.midi);
    total++;
    noteErrs += editDistance(exp, got);
    noteTotal += exp.length;
    if (JSON.stringify(got) !== JSON.stringify(exp)) {
      console.log(`seed ${seed}: notes differ\n exp ${exp.join(' ')}\n got ${got.join(' ')}`);
      continue;
    }
    exact++;
    // Rhythm: compare written onsets (in ticks) up to a global factor (tempo halving/doubling
    // is a valid reading).
    const { score } = transcribe(res.notes, { grid: 3, meter: { num: 4, den: 4 }, octaveShift: 0 });
    let t = 0;
    const want = melody.map(([, b]) => {
      const s = t;
      t += b * 12;
      return s;
    });
    const gotStarts = score.notes.map((n) => n.start);
    const factor = [1, 2, 0.5].find((f) => gotStarts.every((s, i) => Math.abs(s - want[i] * f) < 1e-9)) ?? null;
    rhythmChecked++;
    if (factor !== null) rhythmExact++;
    else {
      const best = [1, 2, 0.5].map((f) => gotStarts.filter((s, i) => Math.abs(s - want[i] * f) > 1e-9).length).sort((a, b) => a - b)[0];
      onsetErrs += best;
      console.log(`seed ${seed}: rhythm differs (qpm ${qpm.toFixed(0)} → ${score.qpm})\n want ${want.join(' ')}\n got  ${gotStarts.join(' ')}`);
    }
    onsetTotal += gotStarts.length;
  }
  console.log(`notes: ${exact}/${total} melodies exact, note error rate ${((100 * noteErrs) / noteTotal).toFixed(2)}%`);
  console.log(`rhythm: ${rhythmExact}/${rhythmChecked} melodies exact (up to ×2/÷2), misplaced onsets ${((100 * onsetErrs) / Math.max(1, onsetTotal)).toFixed(1)}%`);
}, 300000);
