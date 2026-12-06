// Runs a take's analysis and note detection in a Web Worker (DECISIONS.md D20), with the
// main-thread path as the fallback when the worker cannot be created, fails or stops answering.
//
// One worker per job, terminated when the job ends: nothing is shared between jobs (a second
// recording cannot receive the first one's result), and the worker's memory (filtered copies of
// the take) is released at once instead of whenever its garbage collector runs.
import type { AnalysisRequest, AnalysisResponse, JobAudio } from '../core/analysisJob';
import { type Engine, type EngineDetection, type EngineResult, type UserDetectionOptions, analyzeWithEngineAsync, detectWithEngine } from '../core/engine';
import { type StoredFrames, frameTrack } from '../core/tune';
import { decodeWav } from '../audio/wav';

/** The worker must say it has loaded within this time (a script that fails silently). */
const READY_MS = 10_000;
/** …and then report progress (or finish) at least this often. */
const IDLE_MS = 60_000;
/** Re-detection on a stored track shorter than this (frames, 10 ms each) stays on the main thread. */
const MAIN_THREAD_DETECT_FRAMES = 6000;

let nextId = 1;

class WorkerFailure extends Error {
  constructor(
    message: string,
    /** The samples, handed back by the worker. */
    readonly samples?: Float32Array,
  ) {
    super(message);
  }
}

type Done = Extract<AnalysisResponse, { type: 'analysed' | 'detected' }>;

function runInWorker(req: AnalysisRequest, transfer: Transferable[], onProgress?: (fraction: number) => void): Promise<Done> {
  return new Promise<Done>((resolve, reject) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL('./analysis.worker.ts', import.meta.url), { type: 'module' });
    } catch (e) {
      reject(new WorkerFailure(`no worker: ${(e as Error)?.message ?? String(e)}`));
      return;
    }
    let sent = false;
    let timer = 0;
    let settled = false;
    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      worker.terminate();
      fn();
    };
    const fail = (message: string, samples?: Float32Array) => finish(() => reject(new WorkerFailure(message, samples)));
    const arm = (ms: number, what: string) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => fail(`the worker ${what}`), ms);
    };
    arm(READY_MS, 'did not start');
    worker.onmessage = (e: MessageEvent<AnalysisResponse>) => {
      const m = e.data;
      if (m.type === 'ready') {
        if (sent) return;
        try {
          worker.postMessage(req, transfer);
        } catch (err) {
          // Nothing was transferred if postMessage threw.
          fail(`could not send the job: ${(err as Error)?.message ?? String(err)}`);
          return;
        }
        sent = true;
        arm(IDLE_MS, 'stopped answering');
        return;
      }
      if (m.id !== req.id) return;
      if (m.type === 'progress') {
        arm(IDLE_MS, 'stopped answering');
        onProgress?.(m.fraction);
      } else if (m.type === 'error') {
        fail(m.message, m.samples);
      } else {
        finish(() => resolve(m));
      }
    };
    worker.onerror = (e: ErrorEvent) => {
      e.preventDefault();
      fail(`worker error: ${e.message || 'the script did not load'}`);
    };
    worker.onmessageerror = () => fail('a worker message could not be read');
  });
}

export interface AnalysedTake {
  result: EngineResult;
  /** The engine's note stage on result.frames with the job's options. */
  detected: EngineDetection;
  via: 'worker' | 'main';
  /** Why the worker was not used. */
  workerError?: string;
}

export interface TakeJob {
  audio: JobAudio;
  engine: Engine;
  user: UserDetectionOptions;
  onProgress?: (fraction: number) => void;
  /**
   * The caller no longer needs `audio.samples`: their buffer is transferred to the worker (it is
   * then empty here). Otherwise they are copied once. A WAV buffer is always transferred.
   */
  transfer?: boolean;
  /** The take again, if the worker failed after it was transferred (e.g. by decoding its WAV). */
  recover: () => Promise<{ samples: Float32Array; sampleRate: number }>;
}

/**
 * The analysis and note detection of a take with `engine`, in a worker if possible, else on the
 * main thread (same engine, same functions). Throws only if the main-thread path throws too.
 */
export async function analyseTake(job: TakeJob): Promise<AnalysedTake> {
  const { engine, user, onProgress } = job;
  const id = nextId++;
  let audio: JobAudio = job.audio;
  let transfer: Transferable[];
  if ('wav' in audio) transfer = [audio.wav];
  else if (job.transfer) transfer = [audio.samples.buffer as ArrayBuffer];
  else {
    const copy = audio.samples.slice();
    audio = { samples: copy, sampleRate: audio.sampleRate };
    transfer = [copy.buffer];
  }
  const t0 = performance.now();
  let failure: WorkerFailure;
  try {
    const m = await runInWorker({ type: 'analyse', id, audio, engine, user }, transfer, onProgress);
    if (m.type !== 'analysed') throw new WorkerFailure('unexpected answer');
    console.debug(`[analysis] ${engine} in the worker: ${Math.round(m.ms)} ms (${Math.round(performance.now() - t0)} ms with start-up)`);
    return { result: { engine: m.engine, frames: frameTrack(m.frames), analysis: m.analysis }, detected: m.detected, via: 'worker' };
  } catch (e) {
    if (!(e instanceof WorkerFailure)) throw e;
    failure = e;
  }
  console.warn(`[analysis] worker not used (${failure.message}); analysing on the main thread`);
  // The samples: handed back by the worker, still here (not transferred, or never sent), or again.
  let take: { samples: Float32Array; sampleRate: number } | undefined;
  if ('samples' in job.audio) {
    if (failure.samples?.length) take = { samples: failure.samples, sampleRate: job.audio.sampleRate };
    else if (job.audio.samples.length > 0) take = job.audio; // copied, or never sent
  }
  take ??= await job.recover();
  onProgress?.(0);
  const result = await analyzeWithEngineAsync(engine, take.samples, take.sampleRate, onProgress ? (f) => onProgress(0.9 * f) : undefined);
  const detected = detectWithEngine(engine, result.frames, user);
  onProgress?.(1);
  return { result, detected, via: 'main', workerError: failure.message };
}

/** `recover` for a take stored as a WAV blob. */
export function fromWav(blob: Blob): () => Promise<{ samples: Float32Array; sampleRate: number }> {
  return async () => decodeWav(await blob.arrayBuffer());
}

/**
 * The note stage on a stored pitch track (re-detection). A long track goes to a worker (the v3
 * note search takes ≈ 1–2 s for 5 minutes in Node, several on a phone); a short one, or if the
 * worker fails, runs here. The track is copied to the worker (the editor keeps it for undo).
 */
export async function detectStored(frames: StoredFrames, engine: Engine, user: UserDetectionOptions): Promise<EngineDetection> {
  if (frames.f0.length >= MAIN_THREAD_DETECT_FRAMES) {
    try {
      const m = await runInWorker({ type: 'detect', id: nextId++, frames, engine, user }, []);
      if (m.type === 'detected') return m.detected;
    } catch (e) {
      if (!(e instanceof WorkerFailure)) throw e;
      console.warn(`[analysis] worker not used (${e.message}); detecting on the main thread`);
    }
  }
  return detectWithEngine(engine, frameTrack(frames), user);
}
