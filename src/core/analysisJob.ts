// The analysis worker's protocol and its message handler (DECISIONS.md D20). Pure and
// Node-compatible: the worker (src/app/analysis.worker.ts) only wires `self` to
// handleAnalysisRequest, and the unit tests call it directly.
//
//   worker → page   { type: 'ready' }                       once the module has loaded
//   page → worker   AnalysisRequest                         one per worker (it is then terminated)
//   worker → page   { type: 'progress', id, fraction }      0 … 1, now and then
//   worker → page   { type: 'analysed' | 'detected', … }    the result, its arrays transferred
//   worker → page   { type: 'error', id, message, samples? } the samples are handed back if they
//                                                           were transferred in
import { decodeWav } from '../audio/wav';
import { type Engine, type EngineDetection, type TuneAnalysis, type UserDetectionOptions, analyzeWithEngine, detectWithEngine } from './engine';
import type { StoredFrames } from './tune';

/** The audio of an analysis request: samples, or a 16-bit WAV file (decoded in the worker). */
export type JobAudio = { samples: Float32Array; sampleRate: number } | { wav: ArrayBuffer };

export type AnalysisRequest =
  | {
      type: 'analyse';
      id: number;
      audio: JobAudio;
      engine: Engine;
      /** The user-level detection options (the engine adds its own). */
      user: UserDetectionOptions;
    }
  | {
      /** Note detection on a stored pitch track (re-detection with another sensitivity). */
      type: 'detect';
      id: number;
      frames: StoredFrames;
      engine: Engine;
      user: UserDetectionOptions;
    };

export type AnalysisResponse =
  | { type: 'ready' }
  | { type: 'progress'; id: number; fraction: number }
  | {
      type: 'analysed';
      id: number;
      engine: Engine;
      /** Trimmed to their length, onset curve included (what IndexedDB stores). */
      frames: StoredFrames;
      analysis: TuneAnalysis;
      detected: EngineDetection;
      sampleRate: number;
      /** Number of samples analysed. */
      samples: number;
      ms: number;
    }
  | { type: 'detected'; id: number; detected: EngineDetection; ms: number }
  | { type: 'error'; id: number; message: string; samples?: Float32Array };

export type Post = (message: AnalysisResponse, transfer: Transferable[]) => void;

/** Share of the progress bar for the analysis; the note stage gets the rest. */
const ANALYSIS_SHARE = 0.9;

/** The buffers of a stored track's arrays, each once (for the transfer list). */
export function frameBuffers(f: StoredFrames): ArrayBuffer[] {
  const arrays = [f.f0, f.clarity, f.db, ...(f.onset ? [f.onset] : [])];
  return [...new Set(arrays.map((a) => a.buffer as ArrayBuffer))];
}

/** A stored track from a computed one: trimmed copies, so their buffers can be transferred. */
function stored(f: { sampleRate: number; hop: number; window: number; length: number; f0: Float32Array; clarity: Float32Array; db: Float32Array; onset?: Float32Array }): StoredFrames {
  return {
    sampleRate: f.sampleRate,
    hop: f.hop,
    window: f.window,
    f0: f.f0.slice(0, f.length),
    clarity: f.clarity.slice(0, f.length),
    db: f.db.slice(0, f.length),
    ...(f.onset ? { onset: f.onset.slice(0, f.length) } : {}),
  };
}

/**
 * Runs one request and posts its progress and result (or an error) through `post`. Never throws.
 * `now` is a clock in ms (performance.now in the browser).
 */
export function handleAnalysisRequest(req: AnalysisRequest, post: Post, now: () => number = () => Date.now()): void {
  const t0 = now();
  let samples: Float32Array | undefined;
  try {
    if (req.type === 'detect') {
      const frames = { ...req.frames, length: req.frames.f0.length };
      const detected = detectWithEngine(req.engine, frames, req.user);
      post({ type: 'detected', id: req.id, detected, ms: now() - t0 }, []);
      return;
    }
    let sampleRate: number;
    if ('wav' in req.audio) {
      const d = decodeWav(req.audio.wav);
      samples = d.samples;
      sampleRate = d.sampleRate;
    } else {
      samples = req.audio.samples;
      sampleRate = req.audio.sampleRate;
    }
    let last = -1;
    const progress = (f: number) => {
      const p = Math.round(100 * ANALYSIS_SHARE * f) / 100;
      if (p !== last) post({ type: 'progress', id: req.id, fraction: (last = p) }, []);
    };
    const r = analyzeWithEngine(req.engine, samples, sampleRate, progress);
    const detected = detectWithEngine(req.engine, r.frames, req.user);
    const frames = stored(r.frames);
    post(
      { type: 'analysed', id: req.id, engine: r.engine, frames, analysis: r.analysis, detected, sampleRate, samples: samples.length, ms: now() - t0 },
      frameBuffers(frames),
    );
  } catch (e) {
    // Hand transferred-in samples back, so the page can run the main-thread fallback on them.
    const back = req.type === 'analyse' && 'samples' in req.audio ? req.audio.samples : undefined;
    const message = (e as Error)?.message ?? String(e);
    post({ type: 'error', id: req.id, message, ...(back ? { samples: back } : {}) }, back ? [back.buffer as ArrayBuffer] : []);
  }
}
