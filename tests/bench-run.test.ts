// End-to-end check of the benchmark's real-clip path: bundle → zip on disk → load → pipeline →
// metrics → report, with a known truth.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { buildBundle, makeManifest, type BenchmarkClip } from '../src/core/bundle';
import { createTune } from '../src/core/tune';
import { DEFAULT_SETTINGS } from '../src/core/settings';
import { decodeWav } from '../src/audio/wav';
import { analyzeBufferSync } from '../src/dsp/pitch';
import { type Score, splitNote } from '../src/music/score';
import { zipStore } from '../src/core/zip';
import { PIPELINES, selectPipelines } from '../bench/pipelines';
import { alignmentDiff, formatReport, loadClips, readSplits, runBenchmark, splitFor } from '../bench/run';
import { MELODIES, encodeWav, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';

const SR = 48000;
const dirs: string[] = [];
function tempDir(): string {
  const d = mkdtempSync(join(tmpdir(), 'tw-bench-'));
  dirs.push(d);
  return d;
}
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

/** A whistled Ode to Joy run through the app's createTune, so its score is what the app makes. */
function odeClip(): BenchmarkClip {
  const notes = timeMelody(MELODIES.odeToJoy, { qpm: 100, legato: 0.85, jitterSec: 0.01, seed: 3 });
  const wav = encodeWav(synthWhistle({ notes, sampleRate: SR, detuneCents: 20, vibratoCents: 20, seed: 3 }), SR);
  // Analyse the audio as stored in the WAV (16-bit), exactly what the benchmark will read.
  const { samples } = decodeWav(wav.slice().buffer);
  const tune = createTune({ frames: analyzeBufferSync(samples, SR), durationSec: samples.length / SR, sampleRate: SR, source: 'mic', title: 'Ode to Joy' }, DEFAULT_SETTINGS);
  const label = { inputType: 'whistle' as const, verified: true, notes: 'synthetic, kitchen' };
  return { manifest: makeManifest(tune, label, DEFAULT_SETTINGS, '1.0.0+test'), wav };
}

function withScore(clip: BenchmarkClip, id: string, title: string, score: Score, verified = true): BenchmarkClip {
  const label = { ...clip.manifest.label, verified };
  return { ...clip, manifest: { ...clip.manifest, label, tune: { ...clip.manifest.tune, id, title, score, benchmark: label } } };
}

describe('benchmark runner on real-style clips', () => {
  const ode = odeClip();
  const truth = ode.manifest.tune.score;
  // The owner "corrects" the score wrongly in three places: a pitch (+1 semitone), a repeated
  // note added (the 11th note split in two), and a length (the 21st note shortened to an eighth,
  // followed by a rest).
  let bad = truth;
  const [n3, n11, n21] = [truth.notes[2], truth.notes[10], truth.notes[20]];
  bad = { ...bad, notes: bad.notes.map((n) => (n.id === n3.id ? { ...n, midi: n.midi + 1 } : n.id === n21.id ? { ...n, dur: 6 } : n)) };
  bad = splitNote(bad, n11.id);
  expect(n21.dur).toBe(12);
  expect(bad.notes.length).toBe(truth.notes.length + 1);

  const dir = tempDir();
  writeFileSync(join(dir, 'ode.bench.zip'), buildBundle([ode]));
  writeFileSync(
    join(dir, 'more.bench.zip'),
    buildBundle([withScore(ode, 'corrupt-1', 'Ode (corrupted)', bad), withScore(ode, 'unverified-1', 'Ode (draft)', truth, false)]),
  );
  const result = runBenchmark({ clipsDir: dir, pipelines: [PIPELINES.current], synthetic: 0, commit: 'test' });
  const [p] = result.pipelines;
  const byName = (n: string) => p.clips.find((c) => c.name === n)!;

  it('scores the clip whose truth is the app output as exact', () => {
    expect(p.clips.map((c) => c.name).sort()).toEqual(['Ode (corrupted)', 'Ode to Joy']);
    const c = byName('Ode to Joy');
    expect(c.id).toBe(ode.manifest.tune.id);
    expect(c.source).toBe('real');
    expect(c.inputType).toBe('whistle');
    expect(c.metrics.notes).toMatchObject({ exact: true, shift: 0, truthCount: 30, correct: 30 });
    expect(c.metrics.rhythm).toMatchObject({ rhythmExact: true, scale: 1, ioiErrors: 0, durationErrors: 0, barErrors: 0, tempoRatio: 1, keyMatch: true, meterMatch: true });
  });

  it('finds exactly the injected errors', () => {
    const { notes, rhythm } = byName('Ode (corrupted)').metrics;
    expect(notes).toMatchObject({ truthCount: 31, predCount: 30, wrongPitch: 1, wrongSemitone: 1, merged: 1, missed: 0, split: 0, extra: 0, exact: false });
    expect(notes.ops.find((o) => o.kind === 'wrongPitch')).toMatchObject({ t: 2, p: 2, diff: -1 });
    expect(notes.ops.find((o) => o.kind === 'merged')).toMatchObject({ t: 11 });
    // The shortened note is the 22nd of the corrupted truth (one note was added before it).
    expect(rhythm).toMatchObject({ ioiErrors: 0, durationErrors: 1, durationErrorAt: [21], barErrors: 0, rhythmExact: false });
  });

  it('lists unverified clips without scoring them', () => {
    expect(result.skipped).toEqual([{ file: 'more.bench.zip', id: 'unverified-1', name: 'Ode (draft)', reason: 'unverified — skipped' }]);
  });

  it('uses the newest export when a tune was exported twice', () => {
    const d = tempDir();
    const old = withScore(ode, 'same-id', 'Old', bad);
    const fresh = withScore(ode, 'same-id', 'New', truth);
    old.manifest.exportedAt = '2026-01-01T00:00:00.000Z';
    fresh.manifest.exportedAt = '2026-02-01T00:00:00.000Z';
    // "a" sorts first but holds the older export.
    writeFileSync(join(d, 'a.zip'), buildBundle([fresh]));
    writeFileSync(join(d, 'b.zip'), buildBundle([old]));
    const loaded = loadClips(d);
    expect(loaded.items.map((i) => [i.name, i.file])).toEqual([['New', 'a.zip']]);
    expect(loaded.warnings).toEqual([expect.stringMatching(/same-id.*using the newer export in a\.zip, ignoring b\.zip/)]);
  });

  it('groups by split and input type', () => {
    const names = p.groups.map((g) => g.name);
    for (const c of p.clips) expect(names).toContain(`${c.split}/whistle`);
    expect(p.groups.reduce((n, g) => n + (g.name.endsWith('/all') ? g.metrics.clips : 0), 0)).toBe(2);
  });

  it('reports the errors in the tables and the alignment diff', () => {
    const c = byName('Ode (corrupted)');
    const diff = alignmentDiff(c).join('\n');
    expect(diff).toMatch(/PITCH/);
    expect(diff).toMatch(/MERGE/);
    expect(diff).toMatch(/\bD\b/);
    const { console: text, markdown } = formatReport(result, null);
    expect(text).toContain('Ode (corrupted)');
    expect(text).toContain('unverified — skipped');
    expect(markdown).toContain('| group |');
    expect(markdown).toContain('### Where the errors are');
  });
});

describe('benchmark loading', () => {
  it('splits deterministically, about half and half, with overrides', () => {
    const ids = Array.from({ length: 400 }, (_, i) => `id-${i}`);
    const dev = ids.filter((id) => splitFor(id) === 'dev').length;
    expect(dev).toBeGreaterThan(160);
    expect(dev).toBeLessThan(240);
    expect(ids.map((id) => splitFor(id))).toEqual(ids.map((id) => splitFor(id)));
    const id = ids.find((x) => splitFor(x) === 'dev')!;
    expect(splitFor(id, { [id]: 'test' })).toBe('test');
  });

  it('validates splits.json', () => {
    const dir = tempDir();
    writeFileSync(join(dir, 'splits.json'), JSON.stringify({ a: 'dev', b: 'train' }));
    expect(() => readSplits(join(dir, 'splits.json'))).toThrow(/"b" must be "dev" or "test"/);
    expect(readSplits(join(dir, 'missing.json'))).toEqual({});
  });

  it('works with no clips at all', () => {
    expect(loadClips(join(tempDir(), 'nothing-here'))).toEqual({ items: [], skipped: [], warnings: [] });
  });

  it('a broken or re-compressed zip is a hard error naming the file', () => {
    const dir = tempDir();
    writeFileSync(join(dir, 'notes.zip'), new TextEncoder().encode('hello'));
    // A stored archive whose central directory claims "deflate", as after re-zipping.
    const zip = zipStore([{ name: 'bundle.json', data: new TextEncoder().encode('{}') }]);
    const cd = zip.findIndex((_, i) => zip[i] === 0x50 && zip[i + 1] === 0x4b && zip[i + 2] === 1 && zip[i + 3] === 2);
    zip[cd + 10] = 8;
    writeFileSync(join(dir, 'recompressed.zip'), zip);
    expect(() => loadClips(dir)).toThrow(/2 benchmark file\(s\)[\s\S]*notes\.zip: Not a ZIP file[\s\S]*recompressed\.zip: Compressed ZIP entries[\s\S]*exactly as the app exported it/);
  });

  it('rejects unknown pipelines', () => {
    expect(selectPipelines(undefined).map((p) => p.name)).toEqual(['current']);
    expect(selectPipelines('current, current').length).toBe(2);
    expect(() => selectPipelines('nope')).toThrow(/Unknown pipeline "nope". Available: current/);
  });
});
