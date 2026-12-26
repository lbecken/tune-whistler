// Recognition engines (src/core/engine.ts) and how tunes and the benchmark use them (D17).
import { describe, expect, it } from 'vitest';
import {
  ENGINES,
  ENGINE_DEFS,
  analyzeWithEngine,
  analyzeWithEngineAsync,
  classicFromFrames,
  describeAnalysis,
  detectWithEngine,
  engineDetectionOptions,
  tuneEngine,
  userDetectionOptions,
} from '../src/core/engine';
import { type TuneRecord, createTune, engineInput, frameTrack, offersMeterHint, reanalyse, redetect, retranscribe, storedFrames } from '../src/core/tune';
import { transcribe } from '../src/music/quantize';
import { buildBundle, makeManifest, parseBundle } from '../src/core/bundle';
import { segmentNotes } from '../src/dsp/segment';
import { DEFAULT_SETTINGS, mergeSettings } from '../src/core/settings';
import { analyzeTake } from '../src/dsp/analyze';
import { DEFAULT_DETECTION, detectNotes } from '../src/dsp/notes';
import { type FrameTrack, analyzeBufferSync } from '../src/dsp/pitch';
import { PIPELINES } from '../bench/pipelines';
import { hardItem } from '../bench/synthetic';
import { MELODIES, encodeWav as encodeWavBytes, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';

const SR = 48000;
const V2_OPTIONS = { dipSmoothing: false, dipReference: 'median' } as const;

const melody = timeMelody(MELODIES.odeToJoy, { qpm: 110, legato: 0.85, jitterSec: 0.01, seed: 7 });
const audio = synthWhistle({ notes: melody, sampleRate: SR, detuneCents: 15, vibratoCents: 20, seed: 7 });

function sameFrames(a: FrameTrack, b: FrameTrack) {
  expect(a.length).toBe(b.length);
  expect([a.sampleRate, a.hop, a.window]).toEqual([b.sampleRate, b.hop, b.window]);
  expect(Buffer.from(a.f0.buffer, a.f0.byteOffset, 4 * a.length).equals(Buffer.from(b.f0.buffer, b.f0.byteOffset, 4 * b.length))).toBe(true);
  expect(Buffer.from(a.clarity.buffer, a.clarity.byteOffset, 4 * a.length).equals(Buffer.from(b.clarity.buffer, b.clarity.byteOffset, 4 * b.length))).toBe(true);
  expect(Buffer.from(a.db.buffer, a.db.byteOffset, 4 * a.length).equals(Buffer.from(b.db.buffer, b.db.byteOffset, 4 * b.length))).toBe(true);
}

describe('engines', () => {
  it('classic is the MPM track with the default detection options, bit for bit', async () => {
    const r = analyzeWithEngine('classic', audio, SR);
    sameFrames(r.frames, analyzeBufferSync(audio, SR));
    expect(r.analysis).toEqual({ engine: 'classic' });
    expect(engineDetectionOptions('classic', DEFAULT_DETECTION)).toEqual(DEFAULT_DETECTION);
    const progress: number[] = [];
    const a = await analyzeWithEngineAsync('classic', audio, SR, (f) => progress.push(f));
    sameFrames(a.frames, r.frames);
    expect(progress.at(-1)).toBe(1);
  });

  it('v2 is analyzeTake with unsmoothed dips against the median level', async () => {
    const r = analyzeWithEngine('v2', audio, SR);
    const t = analyzeTake(audio, SR);
    sameFrames(r.frames, t.frames);
    expect(r.frames.onset).toBeUndefined();
    expect(r.analysis).toEqual({ engine: 'v2', source: 'whistle', routing: t.routing });
    expect(JSON.parse(JSON.stringify(r.analysis))).toEqual(r.analysis);
    expect(engineDetectionOptions('v2', { ...DEFAULT_DETECTION, sensitivity: 0.8 })).toEqual({ ...DEFAULT_DETECTION, sensitivity: 0.8, ...V2_OPTIONS });
    const a = await analyzeWithEngineAsync('v2', audio, SR);
    sameFrames(a.frames, r.frames);
    expect(a.analysis).toEqual(r.analysis);
  });

  it('keeps only the user-level detection options', () => {
    expect(userDetectionOptions({ a4: 442, sensitivity: 0.7, minNoteSec: 0.05, followDrift: false, stableCorePitch: true, ...V2_OPTIONS })).toEqual({
      a4: 442,
      sensitivity: 0.7,
      minNoteSec: 0.05,
      followDrift: false,
    });
    expect(userDetectionOptions({})).toEqual(DEFAULT_DETECTION);
    // A classic re-detection of a v2 tune's options drops the v2 ones.
    expect(engineDetectionOptions('classic', { ...DEFAULT_DETECTION, ...V2_OPTIONS })).toEqual(DEFAULT_DETECTION);
  });

  it('describes the analysis for the tune sheet', () => {
    expect(describeAnalysis(undefined)).toBe('Classic');
    expect(describeAnalysis({ engine: 'v4', source: 'whistle' })).toBe('New · detected as whistle');
    expect(describeAnalysis({ engine: 'v4', source: 'voice' })).toBe('New · detected as voice (hum or song)');
    expect(describeAnalysis({ engine: 'v3', source: 'whistle' })).toBe('Previous · detected as whistle');
    expect(describeAnalysis({ engine: 'v2', source: 'whistle' })).toBe('Earlier version · detected as whistle');
    expect(describeAnalysis({ engine: 'classic', fallback: 'v2 analysis failed: x' })).toMatch(/^Classic \(/);
    expect(tuneEngine({})).toBe('classic');
    expect(tuneEngine({ analysis: { engine: 'v2' } })).toBe('v2');
    expect(ENGINES).toEqual(['v4', 'v3', 'classic']);
  });
});

describe('tunes and engines', () => {
  const input = { durationSec: audio.length / SR, sampleRate: SR, source: 'mic' as const };

  it('createTune without engine info is the classic tune of before', () => {
    const frames = analyzeBufferSync(audio, SR);
    const tune = createTune({ ...input, frames }, DEFAULT_SETTINGS);
    expect(tune.analysis).toBeUndefined();
    expect(tune.detection.options).toEqual(DEFAULT_DETECTION);
    expect(tune.detection.notes).toEqual(detectNotes(frames, DEFAULT_DETECTION).notes);
  });

  it('createTune stores the engine and exactly the options it used', () => {
    const r = analyzeWithEngine('v2', audio, SR);
    const tune = createTune({ ...input, ...engineInput(r) }, { ...DEFAULT_SETTINGS, sensitivity: 0.6 });
    expect(tune.analysis).toEqual(r.analysis);
    expect(tune.detection.options).toEqual({ ...DEFAULT_DETECTION, sensitivity: 0.6, ...V2_OPTIONS });
    expect(tune.detection.notes).toEqual(detectNotes(r.frames, tune.detection.options).notes);
    expect(tune.score.notes.length).toBe(MELODIES.odeToJoy.length);

    const c = createTune({ ...input, ...engineInput(classicFromFrames(analyzeBufferSync(audio, SR))) }, DEFAULT_SETTINGS);
    expect(c.analysis).toEqual({ engine: 'classic' });
    expect(c.detection.options).toEqual(DEFAULT_DETECTION);
  });

  it('redetect keeps the options of the engine that made the stored frames', () => {
    const r = analyzeWithEngine('v2', audio, SR);
    const tune = createTune({ ...input, ...engineInput(r) }, DEFAULT_SETTINGS);
    const again = redetect(tune, r.frames, { sensitivity: 0.3, a4: 441 });
    expect(again.detection.options).toEqual({ ...DEFAULT_DETECTION, sensitivity: 0.3, a4: 441, ...V2_OPTIONS });
    expect(again.analysis).toEqual(tune.analysis);
    // Even if the stored options had lost them (or carry another engine's), the engine decides.
    const stripped = { ...tune, detection: { ...tune.detection, options: { ...DEFAULT_DETECTION } } };
    expect(redetect(stripped, r.frames).detection.options).toEqual({ ...DEFAULT_DETECTION, ...V2_OPTIONS });
    const oldTune = { ...stripped, analysis: undefined, detection: { ...tune.detection, options: { ...DEFAULT_DETECTION, ...V2_OPTIONS } } };
    expect(redetect(oldTune, analyzeBufferSync(audio, SR)).detection.options).toEqual(DEFAULT_DETECTION);
  });

  it('reanalyse switches engine and keeps title, rhythm, capture and label', () => {
    const v2 = analyzeWithEngine('v2', audio, SR);
    const tune = {
      ...createTune({ ...input, ...engineInput(v2), title: 'Ode' }, { ...DEFAULT_SETTINGS, sensitivity: 0.55, grid: 6 }),
      benchmark: { inputType: 'whistle' as const, verified: false, notes: '' },
      edited: true,
    };
    const classic = analyzeWithEngine('classic', audio, SR);
    const back = reanalyse(tune, classic);
    expect(back.analysis).toEqual({ engine: 'classic' });
    expect(back.detection.options).toEqual({ ...DEFAULT_DETECTION, sensitivity: 0.55 });
    expect(back.detection.notes).toEqual(detectNotes(classic.frames, back.detection.options).notes);
    expect(back.title).toBe('Ode');
    expect(back.rhythm).toEqual(tune.rhythm);
    expect(back.benchmark).toEqual(tune.benchmark);
    expect(back.edited).toBe(false);
    expect(back.id).toBe(tune.id);
    expect(reanalyse(back, v2, { sensitivity: 0.4 }).detection.options).toEqual({ ...DEFAULT_DETECTION, sensitivity: 0.4, ...V2_OPTIONS });
  });
});

describe('benchmark pipelines', () => {
  it('use only the user-level options of a clip, so another engine’s options cannot leak in', () => {
    // A hard whistle whose transcription depends on the dip options.
    let item = hardItem('whistle', 1);
    for (let seed = 1; seed <= 24; seed++) {
      item = hardItem('whistle', seed);
      const frames = analyzeBufferSync(item.input.samples, item.input.sampleRate);
      const plain = detectNotes(frames, DEFAULT_DETECTION).notes.length;
      const dips = detectNotes(frames, { ...DEFAULT_DETECTION, ...V2_OPTIONS }).notes.length;
      if (plain !== dips) break;
    }
    const contaminated = { ...item.input, detection: { ...item.input.detection, ...V2_OPTIONS, stableCorePitch: true } };
    expect(PIPELINES.current.run(contaminated)).toEqual(PIPELINES.current.run(item.input));
    const frames = analyzeBufferSync(item.input.samples, item.input.sampleRate);
    expect(PIPELINES.current.run(contaminated).notes).toEqual(detectNotes(frames, DEFAULT_DETECTION).notes);
    expect(PIPELINES.current.run(contaminated).notes).not.toEqual(detectNotes(frames, { ...DEFAULT_DETECTION, ...V2_OPTIONS }).notes);
    // And v2 applies its own whatever the clip says.
    const classicClip = { ...item.input, detection: { ...item.input.detection, dipSmoothing: true, dipReference: 'max' as const } };
    expect(PIPELINES.v2.run(classicClip).notes).toEqual(PIPELINES.v2.run(item.input).notes);
  });
});

describe('settings', () => {
  it('default to the new engine (v4), also for settings saved before it existed', () => {
    expect(DEFAULT_SETTINGS.engine).toBe('v4');
    const old = JSON.stringify({ ...DEFAULT_SETTINGS, engine: undefined, sensitivity: 0.7 });
    expect(mergeSettings(old)).toEqual({ ...DEFAULT_SETTINGS, sensitivity: 0.7 });
    expect(mergeSettings(JSON.stringify({ engine: 'classic' })).engine).toBe('classic');
    expect(mergeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });

  it('move the old default (v3) to v4 once, and keep v3 when it was picked since', () => {
    const { engineGeneration: _, ...before } = { ...DEFAULT_SETTINGS, engine: 'v3' as const };
    expect(mergeSettings(JSON.stringify(before))).toEqual(DEFAULT_SETTINGS);
    expect(mergeSettings(JSON.stringify({ ...DEFAULT_SETTINGS, engine: 'v3' })).engine).toBe('v3');
  });

  it('map the unreleased v2 (and anything unknown) to v4', () => {
    expect(mergeSettings(JSON.stringify({ ...DEFAULT_SETTINGS, engine: 'v2', sensitivity: 0.3 }))).toEqual({ ...DEFAULT_SETTINGS, engine: 'v4', sensitivity: 0.3 });
    expect(mergeSettings(JSON.stringify({ engine: 'v9' })).engine).toBe('v4');
  });
});

describe('engine v3', () => {
  const input = { durationSec: audio.length / SR, sampleRate: SR, source: 'mic' as const };
  const r = analyzeWithEngine('v3', audio, SR);

  it('is v2’s analysis with the onset curve, then segmentNotes with the user-level options', async () => {
    const t = analyzeTake(audio, SR, { onsets: true });
    sameFrames(r.frames, t.frames);
    expect(Array.from(r.frames.onset!)).toEqual(Array.from(t.frames.onset!));
    sameFrames(r.frames, analyzeWithEngine('v2', audio, SR).frames); // same track, plus the onsets
    expect(r.analysis).toEqual({ engine: 'v3', source: 'whistle', routing: t.routing });
    expect(engineDetectionOptions('v3', { ...DEFAULT_DETECTION, ...V2_OPTIONS, sensitivity: 0.7 })).toEqual({ ...DEFAULT_DETECTION, sensitivity: 0.7 });
    const d = detectWithEngine('v3', r.frames, { sensitivity: 0.7 });
    expect(d.options).toEqual({ ...DEFAULT_DETECTION, sensitivity: 0.7 });
    expect(d.notes).toEqual(segmentNotes(r.frames, { ...DEFAULT_DETECTION, sensitivity: 0.7 }).notes);
    expect(d.notes.every((n) => typeof n.confidence === 'number' && typeof n.doubt === 'string')).toBe(true);
    const progress: number[] = [];
    const a = await analyzeWithEngineAsync('v3', audio, SR, (f) => progress.push(f));
    sameFrames(a.frames, r.frames);
    expect(Array.from(a.frames.onset!)).toEqual(Array.from(r.frames.onset!));
    expect(progress.at(-1)).toBe(1);
    // The synchronous path reports the same progress and gives the same frames.
    const syncProgress: number[] = [];
    sameFrames(analyzeWithEngine('v3', audio, SR, (f) => syncProgress.push(f)).frames, r.frames);
    expect(syncProgress.at(-1)).toBe(1);
    expect(syncProgress.every((f, i) => i === 0 || f >= syncProgress[i - 1])).toBe(true);
  });

  it('createTune, redetect and reanalyse go through the same note stage and store the same options', () => {
    const settings = { ...DEFAULT_SETTINGS, sensitivity: 0.6 };
    const tune = createTune({ ...input, ...engineInput(r) }, settings);
    const opts = { ...DEFAULT_DETECTION, sensitivity: 0.6 };
    expect(tune.analysis).toEqual(r.analysis);
    expect(tune.detection.options).toEqual(opts);
    expect(tune.detection.notes).toEqual(segmentNotes(r.frames, opts).notes);
    expect(tune.score.notes.length).toBe(MELODIES.odeToJoy.length);
    // A precomputed detection (the worker's) is used only when it is exactly the same stage.
    const pre = detectWithEngine('v3', r.frames, opts);
    expect(createTune({ ...input, ...engineInput(r, pre) }, settings)).toEqual({ ...tune, id: expect.any(String), createdAt: expect.any(Number), updatedAt: expect.any(Number) });
    const fake = { ...pre, notes: pre.notes.slice(0, 3) };
    expect(createTune({ ...input, ...engineInput(r, fake) }, settings).detection.notes).toEqual(fake.notes);
    expect(createTune({ ...input, ...engineInput(r, { ...fake, options: { ...opts, sensitivity: 0.2 } }) }, settings).detection.notes).toEqual(tune.detection.notes);
    expect(createTune({ ...input, ...engineInput(r, { ...fake, engine: 'v2' }) }, settings).detection.notes).toEqual(tune.detection.notes);

    // Re-detection on the stored frames (as IndexedDB returns them) with another sensitivity.
    const stored = frameTrack(structuredClone(storedFrames(r.frames)));
    expect(stored.onset).toBeDefined();
    const again = redetect(tune, stored, { sensitivity: 0.3 });
    expect(again.detection.options).toEqual({ ...DEFAULT_DETECTION, sensitivity: 0.3 });
    expect(again.detection.notes).toEqual(segmentNotes(r.frames, { ...DEFAULT_DETECTION, sensitivity: 0.3 }).notes);
    expect(again.analysis).toEqual(tune.analysis);
    expect(redetect(tune, stored).detection).toEqual(tune.detection);
    expect(redetect(tune, stored, { sensitivity: 0.3 }, detectWithEngine('v3', stored, { ...opts, sensitivity: 0.3 }))).toEqual({ ...again, updatedAt: expect.any(Number) });

    // Stored frames without the onset curve: still v3's note stage, with its level-rise fallback.
    const { onset: _onset, ...withoutOnset } = storedFrames(r.frames);
    const old = frameTrack(withoutOnset);
    const fallback = redetect(tune, old);
    expect(fallback.detection.options).toEqual(opts);
    expect(fallback.detection.notes).toEqual(segmentNotes(old, opts).notes);
    expect(segmentNotes(old, opts).onsets).toBe('track');
    expect(fallback.score.notes.length).toBe(MELODIES.odeToJoy.length);

    // Re-analysis to classic and back to v3: the same as making the tune with that engine.
    const classic = reanalyse(tune, analyzeWithEngine('classic', audio, SR));
    expect(classic.detection.options).toEqual(opts);
    const back = reanalyse(classic, r);
    expect(back.detection).toEqual(tune.detection);
    expect(back.analysis).toEqual(tune.analysis);
    expect(back.score).toEqual(tune.score);
  });

  it('v2 tunes keep working: their re-detection uses v2’s options and detectNotes', () => {
    const v2 = analyzeWithEngine('v2', audio, SR);
    const tune = createTune({ ...input, ...engineInput(v2) }, DEFAULT_SETTINGS);
    expect(tune.analysis?.engine).toBe('v2');
    const again = redetect(tune, frameTrack(storedFrames(v2.frames)), { sensitivity: 0.4 });
    expect(again.detection.options).toEqual({ ...DEFAULT_DETECTION, sensitivity: 0.4, ...V2_OPTIONS });
    expect(again.detection.notes).toEqual(detectNotes(v2.frames, again.detection.options).notes);
    expect(describeAnalysis(again.analysis)).toBe('Earlier version · detected as whistle');
  });

  it('the benchmark pipelines v3 and v3n are this engine with the metrical and the greedy rhythm stage', () => {
    const item = hardItem('whistle', 2);
    const v3 = PIPELINES.v3.run(item.input);
    expect(v3.notes).toEqual(PIPELINES.v3n.run(item.input).notes);
    const t = { grid: item.input.rhythm.grid, meter: item.input.rhythm.meter, octaveShift: 'auto' as const };
    expect(v3.score).toEqual(transcribe(v3.notes, { ...t, rhythmModel: 'metrical' }).score);
    expect(PIPELINES.v3n.run(item.input).score).toEqual(transcribe(v3.notes, t).score);
  });

  it('the benchmark pipeline v3n is this engine', () => {
    const item = hardItem('whistle', 2);
    const out = PIPELINES.v3n.run(item.input);
    const frames = analyzeWithEngine('v3', item.input.samples, item.input.sampleRate).frames;
    expect(out.notes).toEqual(segmentNotes(frames, userDetectionOptions(item.input.detection)).notes);
    // Another engine's options in the clip do not leak in.
    expect(PIPELINES.v3n.run({ ...item.input, detection: { ...item.input.detection, ...V2_OPTIONS } }).notes).toEqual(out.notes);
  });

  it('uses the metrical rhythm stage on every path that makes a score; classic and v2 keep the greedy one', () => {
    expect(ENGINE_DEFS.v3.transcribe.rhythmModel).toBe('metrical');
    expect(ENGINE_DEFS.classic.transcribe.rhythmModel ?? 'greedy').toBe('greedy');
    expect(ENGINE_DEFS.v2.transcribe.rhythmModel ?? 'greedy').toBe('greedy');
    const rhythmOf = (t: TuneRecord, rhythmModel: 'greedy' | 'metrical') =>
      transcribe(t.detection.notes, {
        grid: t.rhythm.grid,
        meter: t.rhythm.meter,
        qpm: t.rhythm.qpm,
        downbeatSec: t.rhythm.mode === 'metronome' ? t.rhythm.downbeatSec : undefined,
        octaveShift: 'auto',
        rhythmModel,
      }).score;
    const differs = (t: TuneRecord) => expect(rhythmOf(t, 'metrical')).not.toEqual(rhythmOf(t, 'greedy'));

    const tune = createTune({ ...input, ...engineInput(r) }, DEFAULT_SETTINGS);
    expect(tune.score).toEqual(rhythmOf(tune, 'metrical'));
    const scores = [
      retranscribe(tune, { grid: 6 }, true), // Shortest note
      retranscribe(tune, { meter: { num: 3, den: 4 } }, true), // Detect rhythm again in another meter
      retranscribe(tune, { qpm: 90 }), // a known tempo (free mode): the search stays within ±15% of it
      redetect(tune, r.frames, { sensitivity: 0.3 }),
      reanalyse(tune, r),
    ];
    for (const t of scores) expect(t.score).toEqual({ ...rhythmOf(t, 'metrical'), key: t.score.key });
    // On a take where the two stages disagree, a v3 tune gets the metrical reading.
    const hardNotes = hardItem('whistle', 1).input.oracleNotes!;
    const hard = retranscribe({ ...tune, detection: { ...tune.detection, notes: hardNotes } }, {});
    differs(hard);
    expect(hard.score).toEqual({ ...rhythmOf(hard, 'metrical'), key: hard.score.key });
    // A known tempo picks the reading: at half the performed tempo every value is written half as long.
    const half = retranscribe(tune, { qpm: tune.score.qpm / 2 });
    expect(half.score.notes.map((n) => 2 * n.start)).toEqual(tune.score.notes.map((n) => n.start));
    expect(Math.abs(half.score.qpm / (tune.score.qpm / 2) - 1)).toBeLessThan(0.05);

    // Re-analysed with classic: greedy, as classic tunes always were; and back.
    const classic = reanalyse(tune, analyzeWithEngine('classic', audio, SR));
    expect(classic.score).toEqual(rhythmOf(classic, 'greedy'));
    expect(retranscribe(classic, {}).score).toEqual(rhythmOf(classic, 'greedy'));
    expect(reanalyse(classic, r).score).toEqual(tune.score);
    const v2 = createTune({ ...input, ...engineInput(analyzeWithEngine('v2', audio, SR)) }, DEFAULT_SETTINGS);
    expect(v2.score).toEqual(rhythmOf(v2, 'greedy'));
    expect(retranscribe(v2, { grid: 6 }).score).toEqual(rhythmOf({ ...v2, rhythm: { ...v2.rhythm, grid: 6 } }, 'greedy'));

    // Metronome takes keep the click grid (the greedy stage's known-tempo path).
    const click = createTune({ ...input, ...engineInput(r), metronome: { qpm: 110, meter: { num: 4, den: 4 } }, downbeatSec: 0.5 }, DEFAULT_SETTINGS);
    expect(click.rhythm.mode).toBe('metronome');
    expect(click.score).toEqual(rhythmOf(click, 'greedy'));
    expect(retranscribe(click, {}).score).toEqual(rhythmOf(click, 'greedy'));
  });

  it('offers the meter hint only for free-tempo tunes of the metrical rhythm stage', () => {
    const tune = createTune({ ...input, ...engineInput(r) }, DEFAULT_SETTINGS);
    expect(offersMeterHint(tune)).toBe(true);
    expect(offersMeterHint({ ...tune, rhythm: { ...tune.rhythm, mode: 'metronome' } })).toBe(false);
    expect(offersMeterHint({ ...tune, analysis: { engine: 'classic' } })).toBe(false);
    expect(offersMeterHint({ ...tune, analysis: undefined })).toBe(false);
    expect(offersMeterHint({ ...tune, analysis: { engine: 'v2' } })).toBe(false);
  });

  it('a bundle keeps the v3 analysis and the notes’ confidence and doubt', () => {
    const tune = createTune({ ...input, ...engineInput(r), title: 'Ode' }, DEFAULT_SETTINGS);
    const label = { inputType: 'whistle' as const, verified: true, notes: '' };
    const zip = buildBundle([{ manifest: makeManifest(tune, label, DEFAULT_SETTINGS, '1.0.0'), wav: encodeWavBytes(audio.subarray(0, 4800), SR) }]);
    const [clip] = parseBundle(zip);
    expect(clip.manifest.tune.analysis).toEqual(tune.analysis);
    expect(clip.manifest.tune.analysis?.engine).toBe('v3');
    expect(clip.manifest.tune.detection).toEqual(JSON.parse(JSON.stringify(tune.detection))); // JSON: -0 → 0
    expect(clip.manifest.tune.detection.notes[0].confidence).toBeTypeOf('number');
    expect(clip.manifest.tune.detection.notes[0].doubt).toBeTypeOf('string');
    expect(clip.manifest.settings.engine).toBe('v4');
  });
});
