// Writes fixtures/whistle.wav: Ode to Joy, whistled (synthetically) 25 cents sharp with vibrato,
// breath noise and glides, for the browser smoke test's fake microphone.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MELODIES, encodeWav, synthWhistle, timeMelody } from './whistle-synth.mjs';

const root = resolve(import.meta.dirname, '..');
const sampleRate = 48000;
const notes = timeMelody(MELODIES.odeToJoy, { qpm: 120, start: 1.2, legato: 0.85, jitterSec: 0.012, seed: 11 });
const audio = synthWhistle({ notes, sampleRate, detuneCents: 25, vibratoCents: 20, noiseDb: -26, floorDb: -58, tail: 1.5, seed: 4 });
mkdirSync(resolve(root, 'fixtures'), { recursive: true });
writeFileSync(resolve(root, 'fixtures/whistle.wav'), encodeWav(audio, sampleRate));
console.log(`fixtures/whistle.wav: ${(audio.length / sampleRate).toFixed(1)} s, ${notes.length} notes`);
