// Engraving: turns the score's notes (start + length in ticks) into measures of written note
// values with ties, rests, accidentals and beam groups, following common notation practice
// (Gould, "Behind Bars"): notes are split at barlines; a note that starts off the beat is split
// at the next beat; in 4/4 the middle of the bar stays visible; rests do not span beats.
// Both the ABC (on-screen staff) and MusicXML writers consume this.
import { type Score, barTicks, beatTicks, isCompound, scoreEnd } from './score';
import { type Spelling, keySignatureAlter, spell } from './theory';

/** Written values in ticks (TPQ = 12), largest first. */
const VALUES = [48, 36, 24, 18, 12, 9, 6, 3];

export function isWritable(ticks: number): boolean {
  return VALUES.includes(ticks);
}

export interface EngravedEvent {
  kind: 'note' | 'rest';
  /** Absolute start tick. */
  start: number;
  /** Written length in ticks (one of VALUES, or a whole-bar rest). */
  ticks: number;
  noteId?: number;
  midi?: number;
  spelling?: Spelling;
  /** Accidental to print, or null when the key signature / earlier accidental covers it. */
  accidental: number | null;
  tieStart: boolean;
  tieStop: boolean;
  /** First written piece of its note. */
  first: boolean;
  /** Beam group within the measure; −1 when the event is not beamed. */
  beam: number;
  /** A whole-measure rest (drawn as a whole rest whatever the meter). */
  wholeBar?: boolean;
}

export interface EngravedMeasure {
  index: number;
  start: number;
  length: number;
  /** True for a partial first measure (anacrusis). */
  pickup: boolean;
  events: EngravedEvent[];
}

/** Splits a span starting at metric position `p` (ticks after the downbeat) into written values. */
export function splitSpan(p: number, length: number, score: Pick<Score, 'meter'>, rest: boolean): number[] {
  const meter = score.meter;
  const beat = beatTicks(meter);
  const bar = barTicks(meter);
  const compound = isCompound(meter);
  const fourFour = meter.num === 4 && meter.den === 4;
  const out: number[] = [];
  let L = length;
  let pos = p;
  while (L > 0) {
    const onBeat = pos % beat === 0;
    const nextBeat = (Math.floor(pos / beat) + 1) * beat;
    let chunk = 0;
    if (!onBeat) {
      // Syncopation that reads well: a quarter starting on the "and" (8th–quarter–8th).
      if (!rest && !compound && beat === 12 && pos % 12 === 6 && L === 12 && !(fourFour && pos < 24 && pos + 12 > 24)) {
        chunk = 12;
      } else {
        chunk = largestValue(Math.min(L, nextBeat - pos));
      }
    } else if (rest) {
      if (pos === 0 && L >= bar) chunk = bar; // whole-bar rest (handled by caller as `wholeBar`)
      else if (fourFour && (pos === 0 || pos === 24) && L >= 24) chunk = 24;
      else chunk = largestValue(Math.min(L, beat));
    } else {
      for (const v of VALUES) {
        if (v > L) continue;
        if (fourFour && pos !== 0 && pos < 24 && pos + v > 24) continue; // keep the half-bar visible
        if (compound && v > beat && v % beat !== 0) continue; // show the beats in compound time
        chunk = v;
        break;
      }
    }
    if (chunk <= 0) chunk = Math.min(L, 3);
    out.push(chunk);
    pos += chunk;
    L -= chunk;
  }
  return out;
}

function largestValue(max: number): number {
  for (const v of VALUES) if (v <= max) return v;
  return max;
}

export function engrave(score: Score): EngravedMeasure[] {
  const bar = barTicks(score.meter);
  const beat = beatTicks(score.meter);
  const end = Math.max(scoreEnd(score), 1);

  // Measure layout.
  const measures: EngravedMeasure[] = [];
  let start = 0;
  let index = 0;
  if (score.pickup > 0) {
    measures.push({ index: index++, start: 0, length: score.pickup, pickup: true, events: [] });
    start = score.pickup;
  }
  while (start < end || measures.length === 0) {
    measures.push({ index: index++, start, length: bar, pickup: false, events: [] });
    start += bar;
  }

  // Timeline of notes and rests.
  type Span = { kind: 'note' | 'rest'; start: number; dur: number; noteId?: number; midi?: number };
  const spans: Span[] = [];
  let t = 0;
  for (const n of score.notes) {
    if (n.start > t) spans.push({ kind: 'rest', start: t, dur: n.start - t });
    spans.push({ kind: 'note', start: n.start, dur: n.dur, noteId: n.id, midi: n.midi });
    t = Math.max(t, n.start + n.dur);
  }
  const total = measures[measures.length - 1].start + measures[measures.length - 1].length;
  if (t < total) spans.push({ kind: 'rest', start: t, dur: total - t });

  for (const span of spans) {
    const spelling = span.kind === 'note' ? spell(span.midi!, score.key.fifths, score.key.mode) : undefined;
    const pieces: Array<{ start: number; ticks: number; measure: EngravedMeasure; wholeBar: boolean }> = [];
    for (const m of measures) {
      const a = Math.max(span.start, m.start);
      const b = Math.min(span.start + span.dur, m.start + m.length);
      if (b <= a) continue;
      const metric = (m.pickup ? bar - m.length : 0) + (a - m.start);
      if (span.kind === 'rest' && a === m.start && b === m.start + m.length && !m.pickup) {
        pieces.push({ start: a, ticks: b - a, measure: m, wholeBar: true });
        continue;
      }
      let s = a;
      for (const len of splitSpan(metric, b - a, score, span.kind === 'rest')) {
        pieces.push({ start: s, ticks: len, measure: m, wholeBar: false });
        s += len;
      }
    }
    pieces.forEach((p, i) => {
      p.measure.events.push({
        kind: span.kind,
        start: p.start,
        ticks: p.ticks,
        noteId: span.noteId,
        midi: span.midi,
        spelling,
        accidental: null,
        tieStart: span.kind === 'note' && i < pieces.length - 1,
        tieStop: span.kind === 'note' && i > 0,
        first: i === 0,
        beam: -1,
        wholeBar: p.wholeBar || undefined,
      });
    });
  }

  // Accidentals (they last until the end of the measure) and beams.
  for (const m of measures) {
    const state = new Map<string, number>();
    m.events.forEach((e) => {
      if (e.kind !== 'note' || !e.spelling) return;
      // A tied continuation never shows an accidental. Tied over a barline, it also does not set
      // one for the rest of the new measure; within a measure the first piece already did.
      if (e.tieStop) return;
      const key = `${e.spelling.letter}${e.spelling.octave}`;
      const current = state.has(key) ? state.get(key)! : keySignatureAlter(e.spelling.letter, score.key.fifths);
      if (current !== e.spelling.alter) {
        e.accidental = e.spelling.alter;
        state.set(key, e.spelling.alter);
      }
    });

    const metricStart = m.pickup ? bar - m.length : 0;
    const beamUnit = score.meter.den === 8 ? (isCompound(score.meter) ? beat : barTicks(score.meter)) : beat;
    for (const e of m.events) {
      if (e.kind === 'note' && e.ticks < 12) e.beam = Math.floor((metricStart + e.start - m.start) / beamUnit);
    }
    // A beam needs at least two notes, uninterrupted by rests.
    for (let i = 0; i < m.events.length; i++) {
      const e = m.events[i];
      if (e.beam < 0) continue;
      const prev = m.events[i - 1];
      const next = m.events[i + 1];
      const joinsPrev = prev && prev.beam === e.beam && prev.kind === 'note';
      const joinsNext = next && next.beam === e.beam && next.kind === 'note';
      if (!joinsPrev && !joinsNext) e.beam = -1;
    }
  }
  return measures;
}
