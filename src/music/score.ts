// The quantized melody: what the staff shows, the piano plays and the exports contain.
import { type Key, transposeKey } from './theory';

/** Ticks per quarter note. 12 allows sixteenths (3) and, later, triplets (4). */
export const TPQ = 12;
export const SIXTEENTH = 3;
export const EIGHTH = 6;

export interface Meter {
  num: number;
  den: number;
}

export const METERS: Meter[] = [
  { num: 2, den: 4 },
  { num: 3, den: 4 },
  { num: 4, den: 4 },
  { num: 3, den: 8 },
  { num: 6, den: 8 },
  { num: 9, den: 8 },
  { num: 12, den: 8 },
];

export interface ScoreNote {
  /** Stable id, unique within the score. */
  id: number;
  midi: number;
  /** Start in ticks from the beginning of the first (possibly partial) measure. */
  start: number;
  /** Written length in ticks. */
  dur: number;
  /** Where this note came from in the recording (seconds), if it was detected. */
  src?: { start: number; end: number; cents: number; clarity: number };
}

export interface Score {
  qpm: number;
  meter: Meter;
  key: Key;
  /** Length of the anacrusis in ticks; 0 when the first note is on a downbeat. */
  pickup: number;
  /** Sorted by start, never overlapping. */
  notes: ScoreNote[];
  nextId: number;
}

export function barTicks(m: Meter): number {
  return (m.num * 4 * TPQ) / m.den;
}

export function isCompound(m: Meter): boolean {
  return m.den === 8 && m.num % 3 === 0 && m.num > 3;
}

/** Length of one beat (the pulse a conductor would beat). */
export function beatTicks(m: Meter): number {
  if (isCompound(m)) return (3 * 4 * TPQ) / 8;
  if (m.den === 8 && m.num === 3) return barTicks(m);
  return (4 * TPQ) / m.den;
}

export function meterLabel(m: Meter): string {
  return `${m.num}/${m.den}`;
}

/** Tempo as shown to musicians: dotted-quarter beats in compound meters. */
export function displayTempo(score: Pick<Score, 'qpm' | 'meter'>): { bpm: number; unit: 'quarter' | 'dotted-quarter' } {
  if (isCompound(score.meter)) return { bpm: Math.round(score.qpm / 1.5), unit: 'dotted-quarter' };
  return { bpm: Math.round(score.qpm), unit: 'quarter' };
}

export function scoreEnd(score: Score): number {
  const last = score.notes[score.notes.length - 1];
  return last ? last.start + last.dur : 0;
}

/** Seconds per tick at a playback speed factor. */
export function secondsPerTick(score: Pick<Score, 'qpm'>, speed = 1): number {
  return 60 / (score.qpm * speed) / TPQ;
}

/** Tick at which measure boundaries fall: pickup, pickup + bar, … */
export function measureStarts(score: Score, until: number): number[] {
  const bar = barTicks(score.meter);
  const starts = [0];
  let t = score.pickup > 0 ? score.pickup : bar;
  while (t < until) {
    starts.push(t);
    t += bar;
  }
  return starts;
}

export function emptyScore(): Score {
  return { qpm: 100, meter: { num: 4, den: 4 }, key: { fifths: 0, mode: 'major' }, pickup: 0, notes: [], nextId: 1 };
}

// ---------------------------------------------------------------------------------------------
// Edits. All return a new score and never mutate the input.

function withNotes(score: Score, notes: ScoreNote[]): Score {
  return { ...score, notes: notes.slice().sort((a, b) => a.start - b.start) };
}

function clampMidi(m: number): number {
  return Math.max(21, Math.min(108, m));
}

export function transposeNote(score: Score, id: number, semitones: number): Score {
  return withNotes(
    score,
    score.notes.map((n) => (n.id === id ? { ...n, midi: clampMidi(n.midi + semitones) } : n)),
  );
}

/** Transposes everything, moving the key signature along. */
export function transposeAll(score: Score, semitones: number): Score {
  return {
    ...score,
    key: transposeKey(score.key, semitones),
    notes: score.notes.map((n) => ({ ...n, midi: clampMidi(n.midi + semitones) })),
  };
}

/**
 * Changes a note's length by `delta` ticks. Everything after it moves with it (ripple), so fixing
 * one rhythm mistake does not damage the rest of the tune.
 */
export function resizeNote(score: Score, id: number, delta: number, minDur = SIXTEENTH): Score {
  const idx = score.notes.findIndex((n) => n.id === id);
  if (idx < 0) return score;
  const note = score.notes[idx];
  const dur = Math.max(minDur, note.dur + delta);
  const shift = dur - note.dur;
  if (shift === 0) return score;
  return withNotes(
    score,
    score.notes.map((n, i) => (i === idx ? { ...n, dur } : i > idx ? { ...n, start: n.start + shift } : n)),
  );
}

/**
 * Moves the boundary between a note and the one before it: the note starts earlier or later and
 * the previous note (or the rest before it) gets longer or shorter. Nothing else moves.
 */
export function nudgeStart(score: Score, id: number, delta: number, minDur = SIXTEENTH): Score {
  const idx = score.notes.findIndex((n) => n.id === id);
  if (idx < 0) return score;
  const note = score.notes[idx];
  const prev = score.notes[idx - 1];
  const newStart = note.start + delta;
  const newDur = note.dur - delta;
  if (newDur < minDur || newStart < 0) return score;
  if (prev && newStart < prev.start + minDur) return score;
  return withNotes(
    score,
    score.notes.map((n, i) => {
      if (i === idx) return { ...n, start: newStart, dur: newDur };
      if (prev && i === idx - 1) {
        const prevEnd = prev.start + prev.dur;
        // A legato neighbour follows the boundary; a note followed by a rest only shrinks if needed.
        if (prevEnd === note.start || prevEnd > newStart) return { ...n, dur: newStart - prev.start };
      }
      return n;
    }),
  );
}

/** Replaces a note by a rest of the same length. */
export function deleteNote(score: Score, id: number): Score {
  return withNotes(
    score,
    score.notes.filter((n) => n.id !== id),
  );
}

/** Removes a note and closes the gap: later notes move earlier. */
export function deleteNoteRipple(score: Score, id: number): Score {
  const idx = score.notes.findIndex((n) => n.id === id);
  if (idx < 0) return score;
  const next = score.notes[idx + 1];
  const shift = next ? next.start - score.notes[idx].start : 0;
  return withNotes(
    score,
    score.notes.filter((_, i) => i !== idx).map((n, i) => (i >= idx ? { ...n, start: n.start - shift } : n)),
  );
}

/** Joins a note into the previous one (fixes a note split in two by a wobble). */
export function mergeWithPrevious(score: Score, id: number): Score {
  const idx = score.notes.findIndex((n) => n.id === id);
  if (idx <= 0) return score;
  const prev = score.notes[idx - 1];
  const note = score.notes[idx];
  const merged: ScoreNote = { ...prev, dur: note.start + note.dur - prev.start };
  return withNotes(
    score,
    score.notes.filter((_, i) => i !== idx).map((n) => (n.id === prev.id ? merged : n)),
  );
}

/** Splits a note into two halves (fixes a repeated note heard as one). */
export function splitNote(score: Score, id: number, grid = SIXTEENTH): Score {
  const idx = score.notes.findIndex((n) => n.id === id);
  if (idx < 0) return score;
  const note = score.notes[idx];
  if (note.dur < 2 * grid) return score;
  const first = Math.max(grid, Math.round(note.dur / 2 / grid) * grid);
  const a: ScoreNote = { ...note, dur: first };
  const b: ScoreNote = { ...note, id: score.nextId, start: note.start + first, dur: note.dur - first };
  const notes = score.notes.slice();
  notes.splice(idx, 1, a, b);
  return { ...withNotes(score, notes), nextId: score.nextId + 1 };
}

/** Inserts a note after the given one, taking time from the rest that follows or rippling. */
export function insertAfter(score: Score, id: number, grid = SIXTEENTH): Score {
  const idx = score.notes.findIndex((n) => n.id === id);
  if (idx < 0) return score;
  const note = score.notes[idx];
  const start = note.start + note.dur;
  const next = score.notes[idx + 1];
  const room = next ? next.start - start : Infinity;
  const dur = Math.max(grid, Math.min(note.dur, room === Infinity ? note.dur : room));
  const fresh: ScoreNote = { id: score.nextId, midi: note.midi, start, dur };
  const shift = room >= dur ? 0 : dur - room;
  const notes = score.notes.map((n, i) => (i > idx ? { ...n, start: n.start + shift } : n));
  notes.splice(idx + 1, 0, fresh);
  return { ...withNotes(score, notes), nextId: score.nextId + 1 };
}

/** Changes the meter. Notes keep their tick positions; the pickup is kept if it still fits. */
export function setMeter(score: Score, meter: Meter): Score {
  const bar = barTicks(meter);
  return { ...score, meter, pickup: score.pickup % bar };
}

/** Moves every note later or earlier relative to the barlines by changing the pickup. */
export function shiftBarlines(score: Score, delta: number): Score {
  const bar = barTicks(score.meter);
  const pickup = (((score.pickup + delta) % bar) + bar) % bar;
  return { ...score, pickup };
}

/** Doubles or halves all written lengths (e.g. eighth notes → quarter notes) and the tempo with it. */
export function scaleDurations(score: Score, factor: 2 | 0.5): Score {
  const notes = score.notes.map((n) => ({ ...n, start: Math.round(n.start * factor), dur: Math.round(n.dur * factor) }));
  if (factor === 0.5 && notes.some((n) => n.dur < SIXTEENTH || n.start % SIXTEENTH !== 0 || n.dur % SIXTEENTH !== 0)) {
    return score; // would need 32nd notes
  }
  const bar = barTicks(score.meter);
  return { ...score, notes, qpm: score.qpm * factor, pickup: Math.round(score.pickup * factor) % bar };
}

/** Re-numbers note ids to be sequential; useful after loading old data. */
export function normalize(score: Score): Score {
  const notes = score.notes
    .slice()
    .sort((a, b) => a.start - b.start)
    .filter((n) => n.dur > 0);
  // Remove overlaps defensively.
  for (let i = 0; i < notes.length - 1; i++) {
    const end = notes[i].start + notes[i].dur;
    if (end > notes[i + 1].start) notes[i] = { ...notes[i], dur: Math.max(1, notes[i + 1].start - notes[i].start) };
  }
  const nextId = notes.reduce((m, n) => Math.max(m, n.id), 0) + 1;
  return { ...score, notes, nextId: Math.max(nextId, score.nextId) };
}
