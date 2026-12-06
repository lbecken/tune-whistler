// A saved tune: the recording's analysis plus the editable score.
import type { FrameTrack } from '../dsp/pitch';
import { type DetectedNote, type NoteDetectionOptions, detectNotes } from '../dsp/notes';
import { transcribe } from '../music/quantize';
import { type Meter, type Score } from '../music/score';
import type { Settings } from './settings';
import { type EngineResult, type TuneAnalysis, engineDetectionOptions, tuneEngine, userDetectionOptions } from './engine';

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
  /** The engine's own detectNotes options (EngineResult.detection), on top of the settings. */
  detectionOverrides?: Partial<NoteDetectionOptions>;
}

/** The engine-specific part of NewTuneInput, from an engine result. */
export function engineInput(r: EngineResult): Pick<NewTuneInput, 'frames' | 'analysis' | 'detectionOverrides'> {
  return { frames: r.frames, analysis: r.analysis, detectionOverrides: r.detection };
}

export function createTune(input: NewTuneInput, settings: Settings): TuneRecord {
  const options: NoteDetectionOptions = { ...detectionOptions(settings), ...input.detectionOverrides };
  const detection = detectNotes(input.frames, options);
  const rhythm: RhythmSettings = {
    grid: settings.grid,
    meter: input.metronome?.meter ?? settings.meter,
    mode: input.metronome && input.downbeatSec !== undefined ? 'metronome' : 'free',
    qpm: input.metronome?.qpm,
    downbeatSec: input.downbeatSec,
    octaveShift: settings.autoOctave ? null : 0,
  };
  const { score, octaveShift } = transcribeWith(detection.notes, rhythm);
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
    detection: { notes: detection.notes, tuningCents: detection.tuningCents, options },
    rhythm,
    appliedOctaveShift: octaveShift,
    score,
    edited: false,
    ...(input.capture ? { capture: input.capture } : {}),
    ...(input.analysis ? { analysis: input.analysis } : {}),
  };
}

function transcribeWith(notes: DetectedNote[], rhythm: RhythmSettings) {
  return transcribe(notes, {
    grid: rhythm.grid,
    meter: rhythm.meter,
    qpm: rhythm.qpm,
    downbeatSec: rhythm.mode === 'metronome' ? rhythm.downbeatSec : undefined,
    octaveShift: rhythm.octaveShift === null ? 'auto' : rhythm.octaveShift,
  });
}

/** Re-runs the rhythm transcription with new settings (discards manual edits). */
export function retranscribe(tune: TuneRecord, rhythm: Partial<RhythmSettings>, keepKey = false): TuneRecord {
  const next: RhythmSettings = { ...tune.rhythm, ...rhythm };
  const { score, octaveShift } = transcribeWith(tune.detection.notes, next);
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
 * Re-runs note detection on the stored pitch track (e.g. with a different sensitivity). Only the
 * user-level options are taken from `user` (the rest from the tune's current options); the
 * engine-specific ones always follow the engine that made the stored frames.
 */
export function redetect(tune: TuneRecord, frames: FrameTrack, user: Partial<NoteDetectionOptions> = {}): TuneRecord {
  const options = engineDetectionOptions(tuneEngine(tune), { ...tune.detection.options, ...user });
  const detection = detectNotes(frames, options);
  return retranscribe({ ...tune, detection: { notes: detection.notes, tuningCents: detection.tuningCents, options } }, {});
}

/**
 * The tune with a new analysis of its recording (another engine, or the same one again): new
 * notes from `result`'s frames with the tune's user-level options (`user` overrides them) and the
 * engine's own, then the rhythm with the tune's current rhythm settings. Discards manual edits; keeps the title, the
 * capture info and the benchmark label. The caller stores `result.frames` with it.
 */
export function reanalyse(tune: TuneRecord, result: EngineResult, user: Partial<NoteDetectionOptions> = {}): TuneRecord {
  const options = { ...userDetectionOptions({ ...tune.detection.options, ...user }), ...result.detection };
  const detection = detectNotes(result.frames, options);
  return retranscribe({ ...tune, analysis: result.analysis, detection: { notes: detection.notes, tuningCents: detection.tuningCents, options } }, {});
}

export function storedFrames(f: FrameTrack): StoredFrames {
  return {
    sampleRate: f.sampleRate,
    hop: f.hop,
    window: f.window,
    f0: f.f0.slice(0, f.length),
    clarity: f.clarity.slice(0, f.length),
    db: f.db.slice(0, f.length),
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
