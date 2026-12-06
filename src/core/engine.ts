// Recognition engines (DECISIONS.md D17): what turns a recording into a pitch track, and the
// note-detection options that belong to that track. The one place that defines an engine; the app
// (recording, import, re-analysis, re-detection) and the benchmark pipelines all use it. Pure and
// Node-compatible.
//   classic – the MPM pitch track (src/dsp/pitch.ts) and the default dip options.
//   v2      – analyzeTake (high-pass, whistle/voice routing, spectral whistle tracker or MPM with
//             a pitch-adaptive level) and dips measured unsmoothed against the median level.
import { type RoutingEvidence, type TakeSource, analyzeTake, analyzeTakeAsync } from '../dsp/analyze';
import { DEFAULT_DETECTION, type NoteDetectionOptions } from '../dsp/notes';
import { type FrameTrack, analyzeBuffer, analyzeBufferSync } from '../dsp/pitch';

export type Engine = 'classic' | 'v2';

export const ENGINES: readonly Engine[] = ['v2', 'classic'];

/** Names for people who are not signal-processing experts. */
export const ENGINE_LABEL: Record<Engine, string> = { v2: 'New', classic: 'Classic' };

/** How a tune's stored pitch track was made. Tunes from before engines existed lack it: classic. */
export interface TuneAnalysis {
  engine: Engine;
  /** v2: where the take was routed. */
  source?: TakeSource;
  /** v2: the routing decision's evidence. */
  routing?: RoutingEvidence;
  /** Set when the chosen engine failed and the take was kept with the classic one instead. */
  fallback?: string;
}

/** The detection options the user controls (Settings and the tune's sensitivity slider). */
export type UserDetectionOptions = Pick<NoteDetectionOptions, 'a4' | 'sensitivity' | 'minNoteSec' | 'followDrift'>;

/** Only the user-level fields of `o` (anything engine-specific is dropped), defaults for the rest. */
export function userDetectionOptions(o: Partial<NoteDetectionOptions>): UserDetectionOptions {
  return {
    a4: o.a4 ?? DEFAULT_DETECTION.a4,
    sensitivity: o.sensitivity ?? DEFAULT_DETECTION.sensitivity,
    minNoteSec: o.minNoteSec ?? DEFAULT_DETECTION.minNoteSec,
    followDrift: o.followDrift ?? DEFAULT_DETECTION.followDrift,
  };
}

/** The engine's own detectNotes options, on top of the user-level ones. */
export function engineDetectionOverrides(engine: Engine): Partial<NoteDetectionOptions> {
  return engine === 'v2' ? { dipSmoothing: false, dipReference: 'median' } : {};
}

/** Complete detectNotes options for frames made by `engine`. */
export function engineDetectionOptions(engine: Engine, user: Partial<NoteDetectionOptions>): NoteDetectionOptions {
  return { ...userDetectionOptions(user), ...engineDetectionOverrides(engine) };
}

/** The engine that made a tune's stored frames. */
export function tuneEngine(tune: { analysis?: TuneAnalysis }): Engine {
  return tune.analysis?.engine ?? 'classic';
}

export interface EngineResult {
  engine: Engine;
  frames: FrameTrack;
  /** detectNotes options this engine needs on top of the user-level ones. */
  detection: Partial<NoteDetectionOptions>;
  /** What to store on the tune. */
  analysis: TuneAnalysis;
}

/** Classic result from frames that already exist (the recorder's live MPM track). */
export function classicFromFrames(frames: FrameTrack, fallback?: string): EngineResult {
  return { engine: 'classic', frames, detection: engineDetectionOverrides('classic'), analysis: { engine: 'classic', ...(fallback ? { fallback } : {}) } };
}

function v2Result(frames: FrameTrack, source: TakeSource, routing: RoutingEvidence): EngineResult {
  return { engine: 'v2', frames, detection: engineDetectionOverrides('v2'), analysis: { engine: 'v2', source, routing } };
}

/** Synchronous analysis (tests, the benchmark). */
export function analyzeWithEngine(engine: Engine, samples: Float32Array, sampleRate: number): EngineResult {
  if (engine === 'v2') {
    const { frames, source, routing } = analyzeTake(samples, sampleRate);
    return v2Result(frames, source, routing);
  }
  return classicFromFrames(analyzeBufferSync(samples, sampleRate));
}

/** The same, yielding to the event loop now and then; `onProgress` gets 0 … 1. */
export async function analyzeWithEngineAsync(
  engine: Engine,
  samples: Float32Array,
  sampleRate: number,
  onProgress?: (fraction: number) => void,
): Promise<EngineResult> {
  if (engine === 'v2') {
    const { frames, source, routing } = await analyzeTakeAsync(samples, sampleRate, {}, onProgress);
    return v2Result(frames, source, routing);
  }
  return classicFromFrames(await analyzeBuffer(samples, sampleRate, onProgress));
}

/** "New · detected as whistle", "Classic", "Classic (the new engine failed)". */
export function describeAnalysis(analysis: TuneAnalysis | undefined): string {
  const a = analysis ?? { engine: 'classic' as const };
  let s = ENGINE_LABEL[a.engine];
  if (a.engine === 'v2' && a.source) s += ` · detected as ${a.source === 'whistle' ? 'whistle' : 'voice (hum or song)'}`;
  if (a.fallback) s += ' (the new engine failed on this recording)';
  return s;
}
