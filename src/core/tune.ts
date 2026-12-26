// A saved tune: the recording's analysis plus the editable score.
import type { DropoutStats } from '../audio/capture';
import type { FrameTrack } from '../dsp/pitch';
import type { DetectedNote, NoteDetectionOptions } from '../dsp/notes';
import { transcribe } from '../music/quantize';
import { type Meter, type Score } from '../music/score';
import type { Settings } from './settings';
import {
  ENGINE_DEFS,
  type Engine,
  type EngineDetection,
  type EngineResult,
  type TuneAnalysis,
  type UserDetectionOptions,
  detectWithEngine,
  detectionMatches,
  sharesFrames,
  tuneEngine,
  userDetectionOptions,
} from './engine';

/**
 * A pitch track as stored in IndexedDB (structured clone): the arrays trimmed to their length.
 * `onset` (engines v3 and v4) is the onset strength the note stage needs to re-detect with another
 * sensitivity; tracks stored before it existed lack it.
 */
export type StoredFrames = Omit<FrameTrack, 'length'>;

export interface RhythmSettings {
  grid: 3 | 6;
  meter: Meter;
  mode: 'free' | 'metronome';
  /** Metronome mode: the click tempo. Free mode: a user-chosen tempo, if any. */
  qpm?: number;
  downbeatSec?: number;
  /** null = automatic placement on the treble staff. */
  octaveShift: number | null;
}

export interface TuneRecord {
  id: string;
  version: 1;
  title: string;
  createdAt: number;
  updatedAt: number;
  source: 'mic' | 'import';
  durationSec: number;
  sampleRate: number;
  detection: {
    notes: DetectedNote[];
    tuningCents: number;
    options: NoteDetectionOptions;
  };
  rhythm: RhythmSettings;
  /** Octave shift that was applied when the score was made. */
  appliedOctaveShift: number;
  score: Score;
  /** True after manual edits (re-transcribing would discard them). */
  edited: boolean;
  /** What the microphone actually delivered (recordings only; tunes from before D15 lack it). */
  capture?: CaptureInfo;
  /** Set when the owner exports the tune as a benchmark clip (D15). */
  benchmark?: BenchmarkLabel;
  /** The engine that made the stored pitch track (D17). Missing on older tunes: classic. */
  analysis?: TuneAnalysis;
}

/**
 * The audio setup at record time. iOS may ignore the constraints we ask for (sample rate, voice
 * processing), so the benchmark records what the track reports. JSON-serialisable; the device
 * identifiers (deviceId, groupId) are removed because clips may end up in a public repository.
 */
export interface CaptureInfo {
  trackSettings: Record<string, unknown>;
  trackCapabilities?: Record<string, unknown>;
  trackLabel: string;
  requested: MediaTrackConstraints;
  contextSampleRate: number;
  baseLatency?: number;
  outputLatency?: number;
  audioSessionType?: string;
  /** The metronome click was playing. */
  metronome: boolean;
  userAgent: string;
  /** Running as a Home Screen app. */
  standalone: boolean;
  recordedAt: string;
  /**
   * Capture glitches in this take (src/audio/capture.ts, D21): samples lost between blocks (padded
   * with zeros), overlapping blocks, and the short zero runs inside sound that the analysis
   * bridges. Missing on takes recorded before it existed.
   */
  dropouts?: DropoutStats;
}

export interface BenchmarkLabel {
  inputType: 'whistle' | 'hum' | 'sing';
  /** The owner confirms the score in the bundle is the correct transcription. */
  verified: boolean;
  /** Free text: tune name, room, anything unusual. */
  notes: string;
}

export function newId(): string {
  const rand = crypto.getRandomValues(new Uint32Array(2));
  return `${Date.now().toString(36)}-${rand[0].toString(36)}${rand[1].toString(36)}`;
}

export function defaultTitle(date = new Date()): string {
  const day = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const time = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `Tune · ${day}, ${time}`;
}

export function detectionOptions(settings: Settings): NoteDetectionOptions {
  return { a4: settings.a4, sensitivity: settings.sensitivity, minNoteSec: 0.06, followDrift: true };
}

export function frameTrack(stored: StoredFrames): FrameTrack {
  return { ...stored, length: stored.f0.length };
}

export interface NewTuneInput {
  frames: FrameTrack;
  durationSec: number;
  sampleRate: number;
  source: 'mic' | 'import';
  title?: string;
  metronome?: { qpm: number; meter: Meter };
  downbeatSec?: number;
  capture?: CaptureInfo;
  /** How `frames` were made (default: classic, no record). */
  analysis?: TuneAnalysis;
  /**
   * The note stage's result if it already ran (in the analysis worker). Used only if it is
   * exactly what createTune would compute (same engine and options); otherwise detection runs here.
   */
  detected?: EngineDetection;
}

/** The engine-specific part of NewTuneInput, from an engine result (and its notes, if known). */
export function engineInput(r: EngineResult, detected?: EngineDetection): Pick<NewTuneInput, 'frames' | 'analysis' | 'detected'> {
  return { frames: r.frames, analysis: r.analysis, ...(detected ? { detected } : {}) };
}

/** The note stage of `engine` on `frames` with `user`'s user-level options, or `detected` if that is it. */
function detectionFor(engine: Engine, frames: FrameTrack, user: Partial<NoteDetectionOptions>, detected?: EngineDetection): TuneRecord['detection'] {
  const d = detectionMatches(detected, engine, user) ? detected : detectWithEngine(engine, frames, user);
  return { notes: d.notes, tuningCents: d.tuningCents, options: d.options };
}

/** The user-level options a re-detection or re-analysis of `tune` uses: the tune's, then `user`'s. */
export function tuneUserOptions(tune: TuneRecord, user: Partial<NoteDetectionOptions> = {}): UserDetectionOptions {
  return userDetectionOptions({ ...tune.detection.options, ...user });
}

export function createTune(input: NewTuneInput, settings: Settings): TuneRecord {
  const engine = input.analysis?.engine ?? 'classic';
  const detection = detectionFor(engine, input.frames, detectionOptions(settings), input.detected);
  const rhythm: RhythmSettings = {
    grid: settings.grid,
    meter: input.metronome?.meter ?? settings.meter,
    mode: input.metronome && input.downbeatSec !== undefined ? 'metronome' : 'free',
    qpm: input.metronome?.qpm,
    downbeatSec: input.downbeatSec,
    octaveShift: settings.autoOctave ? null : 0,
  };
  const { score, octaveShift } = transcribeWith(detection.notes, rhythm, engine);
  const now = Date.now();
  return {
    id: newId(),
    version: 1,
    title: input.title ?? defaultTitle(),
    createdAt: now,
    updatedAt: now,
    source: input.source,
    durationSec: input.durationSec,
    sampleRate: input.sampleRate,
    detection,
    rhythm,
    appliedOctaveShift: octaveShift,
    score,
    edited: false,
    ...(input.capture ? { capture: input.capture } : {}),
    ...(input.analysis ? { analysis: input.analysis } : {}),
  };
}

function transcribeWith(notes: DetectedNote[], rhythm: RhythmSettings, engine: Engine) {
  return transcribe(notes, {
    ...ENGINE_DEFS[engine].transcribe,
    grid: rhythm.grid,
    meter: rhythm.meter,
    qpm: rhythm.qpm,
    downbeatSec: rhythm.mode === 'metronome' ? rhythm.downbeatSec : undefined,
    octaveShift: rhythm.octaveShift === null ? 'auto' : rhythm.octaveShift,
  });
}

/**
 * Whether the tune sheet may suggest another meter ("Sounds like 3/4", D19): only for tunes whose
 * rhythm stage is the metrical model (the hint comes from it) and in free tempo (a metronome take's
 * meter was the click's).
 */
export function offersMeterHint(tune: TuneRecord): boolean {
  return ENGINE_DEFS[tuneEngine(tune)].transcribe.rhythmModel === 'metrical' && tune.rhythm.mode === 'free';
}

/** Re-runs the rhythm transcription with new settings (discards manual edits). */
export function retranscribe(tune: TuneRecord, rhythm: Partial<RhythmSettings>, keepKey = false): TuneRecord {
  const next: RhythmSettings = { ...tune.rhythm, ...rhythm };
  const { score, octaveShift } = transcribeWith(tune.detection.notes, next, tuneEngine(tune));
  return {
    ...tune,
    rhythm: next,
    appliedOctaveShift: octaveShift,
    score: keepKey ? { ...score, key: tune.score.key } : score,
    edited: false,
    updatedAt: Date.now(),
  };
}

/**
 * Re-runs note detection on the stored pitch track (e.g. with a different sensitivity), with the
 * note stage of the engine that made the stored frames (for v3 and v4 that is segmentNotes, which uses
 * the stored onset curve, or its level-rise fallback for a track stored without one). Only the
 * user-level options are taken from `user` (the rest from the tune's current options).
 * `detected`: the same detection already computed elsewhere (the analysis worker).
 * `engine`: another engine's note stage, if it works on the same kind of pitch track (v3 → v4:
 * an older tune gets the join step without analysing its recording again).
 */
export function redetect(
  tune: TuneRecord,
  frames: FrameTrack,
  user: Partial<NoteDetectionOptions> = {},
  detected?: EngineDetection,
  engine: Engine = tuneEngine(tune),
): TuneRecord {
  const from = tuneEngine(tune);
  if (!sharesFrames(from, engine)) throw new Error(`a ${from} pitch track cannot be used by engine ${engine}`);
  const detection = detectionFor(engine, frames, tuneUserOptions(tune, user), detected);
  const analysis = engine === from ? {} : { analysis: { ...tune.analysis, engine } };
  return retranscribe({ ...tune, ...analysis, detection }, {});
}

/**
 * The tune with a new analysis of its recording (another engine, or the same one again): new
 * notes from `result`'s frames with the tune's user-level options (`user` overrides them) and the
 * engine's note stage, then the rhythm with the tune's current rhythm settings. Discards manual
 * edits; keeps the title, the capture info and the benchmark label. The caller stores
 * `result.frames` with it. `detected`: as for redetect.
 */
export function reanalyse(tune: TuneRecord, result: EngineResult, user: Partial<NoteDetectionOptions> = {}, detected?: EngineDetection): TuneRecord {
  const detection = detectionFor(result.engine, result.frames, tuneUserOptions(tune, user), detected);
  return retranscribe({ ...tune, analysis: result.analysis, detection }, {});
}

export function storedFrames(f: FrameTrack): StoredFrames {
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

/** A title reduced to letters, digits, '-' and '_', for file and folder names. */
export function safeName(title: string): string {
  const base = title
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60);
  return base || 'tune';
}

/** A safe file name from a title. */
export function fileName(title: string, ext: string): string {
  return `${safeName(title)}.${ext}`;
}
