// Recognition engines (DECISIONS.md D17, D18, D22): what turns a recording into a pitch track, and how
// that track is turned into notes. The one place that defines an engine; the app (recording,
// import, re-analysis, re-detection, the analysis worker) and the benchmark pipelines all use it.
// Pure and Node-compatible.
//   classic – the MPM pitch track (src/dsp/pitch.ts) → detectNotes with the default options.
//   v2      – analyzeTake (high-pass, whistle/voice routing, spectral whistle tracker or MPM with
//             a pitch-adaptive level) → detectNotes with dips measured unsmoothed against the
//             median level. Never offered for new tunes; tunes made with it keep working.
//   v3      – v2's analysis plus the onset strength from the audio → segmentNotes (the global
//             note search), then the metrical rhythm stage (D19).
//   v4      – v3 plus the join step (D22): boundaries that are probably not a new note are removed,
//             so one whistled note stays one note. Same pitch track as v3. The default.
import { type RoutingEvidence, type TakeSource, analyzeTake, analyzeTakeAsync } from '../dsp/analyze';
import { DEFAULT_DETECTION, type DetectedNote, type NoteDetectionOptions, type NoteDetectionResult, detectNotes } from '../dsp/notes';
import { type FrameTrack, analyzeBuffer, analyzeBufferChunks } from '../dsp/pitch';
import { DEFAULT_JOIN_BELOW, joinSplitNotes } from '../dsp/join';
import { segmentNotes } from '../dsp/segment';
import type { TranscribeOptions } from '../music/quantize';

export type Engine = 'classic' | 'v2' | 'v3' | 'v4';

/** The engines offered for new recordings, imports and re-analysis (Settings, the tune sheet). */
export const ENGINES: readonly Engine[] = ['v4', 'v3', 'classic'];

/** The engine of new tunes unless the user picked another. */
export const DEFAULT_ENGINE: Engine = 'v4';

/** Names for people who are not signal-processing experts. */
export const ENGINE_LABEL: Record<Engine, string> = { v4: 'New', v3: 'Previous', v2: 'Earlier version', classic: 'Classic' };

/** How a tune's stored pitch track was made. Tunes from before engines existed lack it: classic. */
export interface TuneAnalysis {
  engine: Engine;
  /** v2 and later: where the take was routed. */
  source?: TakeSource;
  /** v2 and later: the routing decision's evidence. */
  routing?: RoutingEvidence;
  /** Set when the chosen engine failed and the take was kept with the classic one instead. */
  fallback?: string;
}

/** The detection options the user controls (Settings and the tune's sensitivity and note-count sliders). */
export type UserDetectionOptions = Pick<NoteDetectionOptions, 'a4' | 'sensitivity' | 'minNoteSec' | 'followDrift' | 'joinBelow'>;

/** Only the user-level fields of `o` (anything engine-specific is dropped), defaults for the rest. */
export function userDetectionOptions(o: Partial<NoteDetectionOptions>): UserDetectionOptions {
  return {
    a4: o.a4 ?? DEFAULT_DETECTION.a4,
    sensitivity: o.sensitivity ?? DEFAULT_DETECTION.sensitivity,
    minNoteSec: o.minNoteSec ?? DEFAULT_DETECTION.minNoteSec,
    followDrift: o.followDrift ?? DEFAULT_DETECTION.followDrift,
    ...(o.joinBelow !== undefined ? { joinBelow: o.joinBelow } : {}),
  };
}

/** The user-level options without the ones only the join step has. */
function withoutJoin({ joinBelow: _, ...rest }: UserDetectionOptions): UserDetectionOptions {
  return rest;
}

/** What the analysis of a take gives an engine's note stage. */
interface TakeResult {
  frames: FrameTrack;
  source?: TakeSource;
  routing?: RoutingEvidence;
}

/**
 * An engine: its three stages. `analyze` turns audio into a frame track (sync for the benchmark,
 * the tests and the analysis worker; async, yielding to the event loop, for the main thread), `detect` turns a frame track
 * into notes (also used on stored tracks when the user re-detects), and `transcribe` holds the
 * engine's own options for the rhythm stage (v3 and v4: the metrical model, D19; classic and v2: the
 * greedy tempo search, D5). Every path that makes or remakes a score spreads them.
 */
export interface EngineDescriptor {
  analyze(samples: Float32Array, sampleRate: number, onProgress?: (fraction: number) => void): TakeResult;
  analyzeAsync(samples: Float32Array, sampleRate: number, onProgress?: (fraction: number) => void): Promise<TakeResult>;
  /** The complete note-stage options from the user-level ones (what the tune stores). */
  detectionOptions(user: UserDetectionOptions): NoteDetectionOptions;
  detect(frames: FrameTrack, options: NoteDetectionOptions): NoteDetectionResult;
  /** Engine-specific rhythm-stage options, under the tune's own rhythm settings. */
  transcribe: Partial<TranscribeOptions>;
}

const V2_DIPS: Partial<NoteDetectionOptions> = { dipSmoothing: false, dipReference: 'median' };

export const ENGINE_DEFS: Record<Engine, EngineDescriptor> = {
  classic: {
    analyze: (samples, sampleRate, onProgress) => {
      const run = analyzeBufferChunks(samples, sampleRate);
      while (!run.step(400)) onProgress?.(run.done / Math.max(1, run.total));
      onProgress?.(1);
      return { frames: run.track };
    },
    analyzeAsync: async (samples, sampleRate, onProgress) => ({ frames: await analyzeBuffer(samples, sampleRate, onProgress) }),
    detectionOptions: withoutJoin,
    detect: detectNotes,
    transcribe: {},
  },
  v2: {
    analyze: (samples, sampleRate, onProgress) => analyzeTake(samples, sampleRate, {}, onProgress),
    analyzeAsync: (samples, sampleRate, onProgress) => analyzeTakeAsync(samples, sampleRate, {}, onProgress),
    detectionOptions: (user) => ({ ...withoutJoin(user), ...V2_DIPS }),
    detect: detectNotes,
    transcribe: {},
  },
  v3: {
    analyze: (samples, sampleRate, onProgress) => analyzeTake(samples, sampleRate, { onsets: true }, onProgress),
    analyzeAsync: (samples, sampleRate, onProgress) => analyzeTakeAsync(samples, sampleRate, { onsets: true }, onProgress),
    // segmentNotes takes only the user-level options; the onset curve comes with the frames.
    detectionOptions: withoutJoin,
    detect: (frames, options) => segmentNotes(frames, options),
    // The metrical rhythm stage (D19); metronome-mode takes still use the click grid.
    transcribe: { rhythmModel: 'metrical' },
  },
  v4: {
    // The analysis is v3's: a stored v3 track can go straight to this note stage (sharesFrames).
    analyze: (samples, sampleRate, onProgress) => analyzeTake(samples, sampleRate, { onsets: true }, onProgress),
    analyzeAsync: (samples, sampleRate, onProgress) => analyzeTakeAsync(samples, sampleRate, { onsets: true }, onProgress),
    detectionOptions: (user) => ({ ...user, joinBelow: user.joinBelow ?? DEFAULT_JOIN_BELOW }),
    detect: (frames, options) => {
      const found = segmentNotes(frames, options);
      return { ...found, notes: joinSplitNotes(frames, found.notes, options) };
    },
    transcribe: { rhythmModel: 'metrical' },
  },
};

/** Whether `b`'s note stage can run on a pitch track made by `a` (no new analysis needed). */
export function sharesFrames(a: Engine, b: Engine): boolean {
  const kind = (e: Engine) => (e === 'v4' ? 'v3' : e);
  return kind(a) === kind(b);
}

/** Complete note-stage options for frames made by `engine`, from (at least) the user-level ones. */
export function engineDetectionOptions(engine: Engine, user: Partial<NoteDetectionOptions>): NoteDetectionOptions {
  return ENGINE_DEFS[engine].detectionOptions(userDetectionOptions(user));
}

/** The engine that made a tune's stored frames. */
export function tuneEngine(tune: { analysis?: TuneAnalysis }): Engine {
  return tune.analysis?.engine ?? 'classic';
}

/** The note stage's result as a tune stores it. */
export interface EngineDetection {
  engine: Engine;
  /** The complete options used (engineDetectionOptions). */
  options: NoteDetectionOptions;
  notes: DetectedNote[];
  tuningCents: number;
}

/**
 * Notes from frames made by `engine`: THE note stage of every path (new tunes, re-detection,
 * re-analysis, the analysis worker, the benchmark). Only the user-level fields of `user` count.
 */
export function detectWithEngine(engine: Engine, frames: FrameTrack, user: Partial<NoteDetectionOptions>): EngineDetection {
  const options = engineDetectionOptions(engine, user);
  const r = ENGINE_DEFS[engine].detect(frames, options);
  return { engine, options, notes: r.notes, tuningCents: r.tuningCents };
}

/** True when `d` is what detectWithEngine(engine, …, user) would return the options of. */
export function detectionMatches(d: EngineDetection | undefined, engine: Engine, user: Partial<NoteDetectionOptions>): d is EngineDetection {
  if (!d || d.engine !== engine) return false;
  const want = engineDetectionOptions(engine, user) as unknown as Record<string, unknown>;
  const got = d.options as unknown as Record<string, unknown>;
  const keys = new Set([...Object.keys(want), ...Object.keys(got)]);
  for (const k of keys) if (want[k] !== got[k]) return false;
  return true;
}

export interface EngineResult {
  engine: Engine;
  frames: FrameTrack;
  /** What to store on the tune. */
  analysis: TuneAnalysis;
}

/** Classic result from frames that already exist (the recorder's live MPM track). */
export function classicFromFrames(frames: FrameTrack, fallback?: string): EngineResult {
  return { engine: 'classic', frames, analysis: { engine: 'classic', ...(fallback ? { fallback } : {}) } };
}

function engineResult(engine: Engine, r: TakeResult): EngineResult {
  const analysis: TuneAnalysis = { engine };
  if (r.source) analysis.source = r.source;
  if (r.routing) analysis.routing = r.routing;
  return { engine, frames: r.frames, analysis };
}

/** Synchronous analysis (tests, the benchmark, the analysis worker); `onProgress` gets 0 … 1. */
export function analyzeWithEngine(engine: Engine, samples: Float32Array, sampleRate: number, onProgress?: (fraction: number) => void): EngineResult {
  return engineResult(engine, ENGINE_DEFS[engine].analyze(samples, sampleRate, onProgress));
}

/** The same, yielding to the event loop now and then; `onProgress` gets 0 … 1. */
export async function analyzeWithEngineAsync(
  engine: Engine,
  samples: Float32Array,
  sampleRate: number,
  onProgress?: (fraction: number) => void,
): Promise<EngineResult> {
  return engineResult(engine, await ENGINE_DEFS[engine].analyzeAsync(samples, sampleRate, onProgress));
}

/** "New · detected as whistle", "Previous · …", "Classic (the new engine failed …)". */
export function describeAnalysis(analysis: TuneAnalysis | undefined): string {
  const a = analysis ?? { engine: 'classic' as const };
  let s = ENGINE_LABEL[a.engine] ?? a.engine;
  if (a.engine !== 'classic' && a.source) s += ` · detected as ${a.source === 'whistle' ? 'whistle' : 'voice (hum or song)'}`;
  if (a.fallback) s += ' (the new engine failed on this recording)';
  return s;
}
