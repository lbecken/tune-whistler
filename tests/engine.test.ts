// Recognition engines (src/core/engine.ts) and how tunes and the benchmark use them (D17).
import { describe, expect, it } from 'vitest';
import {
  analyzeWithEngine,
  analyzeWithEngineAsync,
  classicFromFrames,
  describeAnalysis,
  engineDetectionOptions,
  tuneEngine,
  userDetectionOptions,
} from '../src/core/engine';
import { createTune, engineInput, reanalyse, redetect } from '../src/core/tune';
import { DEFAULT_SETTINGS, mergeSettings } from '../src/core/settings';
import { analyzeTake } from '../src/dsp/analyze';
import { DEFAULT_DETECTION, detectNotes } from '../src/dsp/notes';
import { type FrameTrack, analyzeBufferSync } from '../src/dsp/pitch';
import { PIPELINES } from '../bench/pipelines';
import { hardItem } from '../bench/synthetic';
import { MELODIES, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';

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
    expect(r.detection).toEqual({});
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
    expect(r.detection).toEqual(V2_OPTIONS);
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
    expect(describeAnalysis({ engine: 'v2', source: 'whistle' })).toBe('New · detected as whistle');
    expect(describeAnalysis({ engine: 'v2', source: 'voice' })).toBe('New · detected as voice (hum or song)');
    expect(describeAnalysis({ engine: 'classic', fallback: 'v2 analysis failed: x' })).toMatch(/^Classic \(/);
    expect(tuneEngine({})).toBe('classic');
    expect(tuneEngine({ analysis: { engine: 'v2' } })).toBe('v2');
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
  it('default to the new engine, also for settings saved before it existed', () => {
    expect(DEFAULT_SETTINGS.engine).toBe('v2');
    const old = JSON.stringify({ ...DEFAULT_SETTINGS, engine: undefined, sensitivity: 0.7 });
    expect(mergeSettings(old)).toEqual({ ...DEFAULT_SETTINGS, sensitivity: 0.7 });
    expect(mergeSettings(JSON.stringify({ engine: 'classic' })).engine).toBe('classic');
    expect(mergeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });
});
