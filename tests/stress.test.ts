import { analyzeBufferSync } from '../src/dsp/pitch';
import { detectNotes } from '../src/dsp/notes';
import { rng, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';
import { it } from 'vitest';

// Accuracy survey over random melodies. Run with: STRESS=1 npx vitest run tests/stress.test.ts
it.skipIf(!process.env.STRESS)('note accuracy survey', () => {

const SR = 48000;
let total = 0, exact = 0, noteErrs = 0, noteTotal = 0;
for (let seed = 1; seed <= 60; seed++) {
  const r = rng(seed * 13);
  const base = 72 + Math.floor(r() * 20);
  const melody: Array<[number, number]> = [];
  let m = base;
  for (let i = 0; i < 16; i++) {
    m += Math.round((r() - 0.5) * 7);
    m = Math.max(66, Math.min(98, m));
    const beats = [0.5, 0.5, 1, 1, 1, 1.5, 2, 0.25][Math.floor(r() * 8)];
    melody.push([m, beats]);
  }
  const qpm = 70 + r() * 80;
  const notes = timeMelody(melody, { qpm, legato: 0.75 + r() * 0.2, jitterSec: 0.015, seed });
  const audio = synthWhistle({ notes, sampleRate: SR, detuneCents: (r() - 0.5) * 80, vibratoCents: 10 + r() * 35, noiseDb: -30 + r() * 14, seed, driftCents: (r() - 0.5) * 50, glideSec: 0.02 + r() * 0.05 });
  const res = detectNotes(analyzeBufferSync(audio, SR));
  const got = res.notes.map((n) => n.midi);
  const exp = notes.map((n) => n.midi);
  total++;
  if (JSON.stringify(got) === JSON.stringify(exp)) exact++;
  else console.log(`seed ${seed} qpm ${qpm.toFixed(0)}\n exp ${exp.join(' ')}\n got ${got.join(' ')}\n durs ${notes.map(n=>n.dur.toFixed(2)).join(' ')}`);
  // edit distance
  const d = Array.from({ length: exp.length + 1 }, (_, i) => Array.from({ length: got.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= exp.length; i++) for (let j = 1; j <= got.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (exp[i - 1] === got[j - 1] ? 0 : 1));
  noteErrs += d[exp.length][got.length];
  noteTotal += exp.length;
}
console.log(`exact ${exact}/${total}, note error rate ${(100 * noteErrs / noteTotal).toFixed(2)}%`);
}, 300000);
