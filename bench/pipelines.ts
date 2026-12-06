// Transcription pipelines the benchmark can run (DECISIONS.md D16). To try an algorithm change,
// add an entry to PIPELINES and run `BENCH_PIPELINE=current,<name> npm run bench`.
import type { RoutingEvidence, TakeSource } from '../src/dsp/analyze';
import { type DetectedNote, type NoteDetectionOptions, detectNotes } from '../src/dsp/notes';
import { type Engine, analyzeWithEngine, userDetectionOptions } from '../src/core/engine';
import { type RhythmModel, transcribe } from '../src/music/quantize';
import { analyzeTake } from '../src/dsp/analyze';
import { segmentNotes } from '../src/dsp/segment';
import type { Meter, Score } from '../src/music/score';

/**
 * What a pipeline gets for one clip. The runner fills it in the way the app would see the
 * recording, without leaking any of the owner's corrections:
 * - `detection`: the clip's own `tune.detection.options` (sensitivity, A4, …) as set in the app.
 *   Pipelines use only its user-level fields (userDetectionOptions): a clip recorded with one
 *   engine stores that engine's own options too, which must not leak into another pipeline.
 * - `rhythm.meter`: the TRUTH score's meter (in the app the owner picks the meter; the pipeline
 *   does not estimate it).
 * - `rhythm.grid`: `tune.rhythm.grid`.
 * - Free mode: no `qpm` (a tempo the user typed in is a correction; the pipeline must estimate it).
 *   Metronome mode: `qpm` and `downbeatSec` from the click track.
 * - Never the key; octave placement is always automatic.
 */
export interface PipelineInput {
  samples: Float32Array;
  sampleRate: number;
  detection: NoteDetectionOptions;
  rhythm: {
    grid: 3 | 6;
    meter: Meter;
    mode: 'free' | 'metronome';
    qpm?: number;
    downbeatSec?: number;
  };
  /**
   * Synthetic items only: the notes as the synthesiser performed them (onset jitter, tempo drift
   * and early/late ends included, true pitches), for judging the rhythm stage on its own
   * ("-oracle" pipelines, D19). Never used by the other pipelines.
   */
  oracleNotes?: DetectedNote[];
}

export interface PipelineOutput {
  notes: DetectedNote[];
  /** What the app would show. This is what gets scored. */
  score: Score;
  /** Pipelines that route a take to a whistle or a voice path: where it went, and why. */
  routing?: { source: TakeSource; evidence: RoutingEvidence };
}

export interface Pipeline {
  name: string;
  description: string;
  run(input: PipelineInput): PipelineOutput;
  /** Needs `oracleNotes`: the runner skips items without them (real clips). */
  oracle?: boolean;
}

/**
 * A pipeline that runs one of the app's recognition engines (src/core/engine.ts) exactly as the
 * app does: the engine's frames, the clip's user-level detection options plus the engine's own,
 * then the rhythm transcription.
 */
export function enginePipeline(name: string, engine: Engine, description: string, rhythmModel: RhythmModel = 'greedy'): Pipeline {
  return {
    name,
    description,
    run({ samples, sampleRate, detection, rhythm }) {
      const r = analyzeWithEngine(engine, samples, sampleRate);
      const { notes } = detectNotes(r.frames, { ...userDetectionOptions(detection), ...r.detection });
      const metronome = rhythm.mode === 'metronome';
      const { score } = transcribe(notes, {
        grid: rhythm.grid,
        meter: rhythm.meter,
        qpm: metronome ? rhythm.qpm : undefined,
        downbeatSec: metronome ? rhythm.downbeatSec : undefined,
        octaveShift: 'auto',
        rhythmModel,
      });
      const { source, routing } = r.analysis;
      return { notes, score, ...(source && routing ? { routing: { source, evidence: routing } } : {}) };
    },
  };
}

/** The app's classic engine (the original method). */
const current = enginePipeline('current', 'classic', 'MPM pitch track → detectNotes → transcribe, as in the app');

/**
 * The app's default engine since D17: zero-phase high-pass, whistle/voice routing per take, the
 * spectral whistle tracker for whistled takes, the pitch-adaptive voice level, and
 * re-articulation dips measured without extra smoothing against the median level around them.
 * (The stable-core note pitch exists as an option but is off: it made no measurable difference.)
 */
const v2 = enginePipeline(
  'v2',
  'v2',
  'high-pass → whistle/voice routing → spectral whistle tracker or MPM (pitch-adaptive level) → detectNotes (unsmoothed dips vs the median level) → transcribe',
);

/** v2's analysis and notes with the metrical rhythm stage (D19). */
const v2m = enginePipeline(
  'v2m',
  'v2',
  'as v2, with the metrical rhythm model (joint bar position + tempo, D19) instead of the greedy tempo search',
  'metrical',
);

/**
 * The rhythm stage alone (D19): the synthetic takes' performed notes instead of detected ones,
 * so note-detection errors do not mix into the rhythm columns. Real clips have no such notes and
 * are skipped.
 */
function oraclePipeline(name: string, rhythmModel: RhythmModel, description: string): Pipeline {
  return {
    name,
    description,
    oracle: true,
    run({ oracleNotes, rhythm }) {
      const notes = oracleNotes ?? [];
      const { score } = transcribe(notes, { grid: rhythm.grid, meter: rhythm.meter, octaveShift: 'auto', rhythmModel });
      return { notes, score };
    },
  };
}

/**
 * v2's analysis plus onset strength from the audio, then the note segmentation as one global
 * search (src/dsp/segment.ts, DECISIONS.md D18) instead of detectNotes; the clip's user-level
 * options only (no engine-specific detectNotes options apply).
 */
function segmentPipeline(name: string, description: string, rhythmModel: RhythmModel = 'greedy'): Pipeline {
  return {
    name,
    description,
    run({ samples, sampleRate, detection, rhythm }) {
      const { frames, source, routing } = analyzeTake(samples, sampleRate, { onsets: true });
      const { notes } = segmentNotes(frames, userDetectionOptions(detection));
      const metronome = rhythm.mode === 'metronome';
      const { score } = transcribe(notes, {
        grid: rhythm.grid,
        meter: rhythm.meter,
        qpm: metronome ? rhythm.qpm : undefined,
        downbeatSec: metronome ? rhythm.downbeatSec : undefined,
        octaveShift: 'auto',
        rhythmModel,
      });
      return { notes, score, routing: { source, evidence: routing } };
    },
  };
}

const v3n = segmentPipeline('v3n', 'v2 analysis + onset strength → global note segmentation (segmentNotes) → transcribe');

/** v3n's notes with the metrical rhythm stage (D19). */
const v3 = segmentPipeline('v3', 'as v3n, with the metrical rhythm model (D19) instead of the greedy tempo search', 'metrical');

export const PIPELINES: Record<string, Pipeline> = {
  current,
  v2,
  v2m,
  v3n,
  v3,
  'greedy-oracle': oraclePipeline(
    'greedy-oracle',
    'greedy',
    'performed notes of the synthetic takes (no detection) → greedy rhythm stage (as current/v2)',
  ),
  'metrical-oracle': oraclePipeline(
    'metrical-oracle',
    'metrical',
    'performed notes of the synthetic takes (no detection) → metrical rhythm stage (as v2m)',
  ),
};

export const DEFAULT_PIPELINE = 'current';

/** Parses `BENCH_PIPELINE` ("a" or "a,b"); throws for unknown names. */
export function selectPipelines(spec: string | undefined): Pipeline[] {
  const names = (spec ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (names.length === 0) names.push(DEFAULT_PIPELINE);
  return names.map((name) => {
    const p = PIPELINES[name];
    if (!p) throw new Error(`Unknown pipeline "${name}". Available: ${Object.keys(PIPELINES).join(', ')}`);
    return p;
  });
}
