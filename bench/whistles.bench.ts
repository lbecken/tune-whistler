// The real-whistle test (DECISIONS.md D22): people of all skill levels whistling five-note
// melodies, against the pitches the study's authors measured by hand (Belyk et al. 2018,
// Zenodo 5001716, CC0). It counts what the user would have to fix. Off unless given the data,
// which is 1.4 GB and stays out of the repository:
//
//   WHISTLE_DATA=/folder npm run bench:whistles
//
// The folder is the one that "research_notes/Stopping split whistle notes/experiment/run.sh"
// fills (its `w` subfolder has the takes). Only the held-out whistlers are used (even ids): the
// join step was trained on the others. BENCH_WHISTLES_EVERY=1 runs all their takes (default: every
// third, about a minute).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { decodeWav } from '../src/audio/wav';
import { type Engine, analyzeWithEngine, detectWithEngine } from '../src/core/engine';
import type { DetectedNote } from '../src/dsp/notes';
import { hzToMidi } from '../src/dsp/pitch';
import { type NoteCounts, addCounts, alignTake, emptyCounts } from './whistles';

const { WHISTLE_DATA, BENCH_WHISTLES_EVERY } = process.env;
/** Left out: the authors' notes say they cannot whistle, are monotone, or have a mixed-up log. */
const EXCLUDED = new Set(['s02', 's20', 's24', 's27', 's36']);
/** Each take starts with the melody to repeat, heard through the headphones (s). */
const PROMPT_SEC = 4.5;

interface Take {
  file: string;
  subject: string;
  /** The five measured pitches (fractional MIDI). */
  pitches: number[];
}

function heldOutTakes(dir: string): Take[] {
  const files = readdirSync(dir);
  const measured = new Map<string, number[]>();
  for (const f of files.filter((x) => /whistle_recordings__praat_output\.csv$/.test(x))) {
    for (const line of readFileSync(join(dir, f), 'latin1').split(/[\r\n]+/)) {
      const c = line.trim().split(',');
      if (c.length >= 6) measured.set(c[0].replace('.wav', ''), c.slice(1, 6).map((x) => (/^[\d.]+$/.test(x) ? Number(x) : NaN)));
    }
  }
  return files
    .filter((f) => f.endsWith('.wav'))
    .sort()
    .flatMap((file) => {
      const subject = /subject_(s\d+)__/.exec(file)?.[1] ?? '';
      const hz = measured.get(file.split('__').pop()!.replace('.wav', ''));
      if (!subject || EXCLUDED.has(subject) || Number(subject.slice(1)) % 2 || !hz || hz.some((x) => !(x > 300))) return [];
      return [{ file, subject, pitches: hz.map((x) => hzToMidi(x, 440)) }];
    });
}

it.skipIf(!WHISTLE_DATA)('real whistles, held-out whistlers', () => {
  const dir = join(WHISTLE_DATA!, 'w');
  const every = Number(BENCH_WHISTLES_EVERY ?? 3);
  const engines: Engine[] = ['classic', 'v3', 'v4'];
  const totals = new Map(engines.map((e) => [e, new Map<string, NoteCounts>()]));
  for (const take of heldOutTakes(dir).filter((_, i) => i % every === 0)) {
    const b = readFileSync(join(dir, take.file));
    const wav = decodeWav(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer);
    const x = wav.samples.slice(Math.round(PROMPT_SEC * wav.sampleRate));
    const frames = analyzeWithEngine('v3', x, wav.sampleRate).frames;
    if (frames.db.subarray(0, 8).some((db) => db > -45)) continue; // already whistling at the cut
    const notes: Record<string, DetectedNote[]> = {
      classic: detectWithEngine('classic', analyzeWithEngine('classic', x, wav.sampleRate).frames, {}).notes,
      v3: detectWithEngine('v3', frames, {}).notes,
      v4: detectWithEngine('v4', frames, {}).notes,
    };
    for (const e of engines) {
      const bySubject = totals.get(e)!;
      bySubject.set(take.subject, addCounts(bySubject.get(take.subject) ?? emptyCounts(), alignTake(take.pitches, notes[e])));
    }
  }
  const per100 = (n: number, c: NoteCounts) => (100 * n) / Math.max(1, c.notes);
  const fixes = (c: NoteCounts) => per100(c.extra + c.missing + c.wrongPitch, c);
  const all = (e: Engine) => [...totals.get(e)!.values()].reduce(addCounts, emptyCounts());
  const n = all('v4');
  console.log(`\nReal whistles: ${totals.get('v4')!.size} held-out whistlers, ${n.takes} takes, ${n.notes} notes. Per 100 notes:`);
  console.log('engine    extra  missing  wrong pitch  fixes  worst whistler  takes with the right count');
  for (const e of engines) {
    const c = all(e);
    const cols = [per100(c.extra, c), per100(c.missing, c), per100(c.wrongPitch, c), fixes(c), Math.max(...[...totals.get(e)!.values()].map(fixes))];
    console.log(`${e.padEnd(8)}${[7, 9, 13, 7, 16].map((w, i) => cols[i].toFixed(1).padStart(w)).join('')}${`${((100 * c.rightCount) / c.takes).toFixed(0)}%`.padStart(28)}`);
  }
  expect(n.takes).toBeGreaterThan(50);
  // The goal set in the plan: at most 10 fixes per 100 notes.
  expect(fixes(all('v4'))).toBeLessThanOrEqual(10);
});
