// From detected notes (seconds) to a score (ticks): tempo, rhythm, barlines, key and octave.
//
// Free tempo (DECISIONS.md D5): every candidate tempo between 40 and 240 quarter notes per minute
// is tried. For each one the inter-onset intervals are quantized one after the other with a
// slowly adapting beat length (so natural speeding up and slowing down is followed), and scored
// by the quantization error plus a small preference for common note values and for tempos near
// 100. The best candidate wins; the user can halve or double it afterwards.
//
// Metronome mode: the tempo and the downbeat are known from the click track, so onsets are
// simply rounded to the grid after removing the singer's average early/late offset.
import type { DetectedNote } from '../dsp/notes';
import { type Key, detectKey } from './theory';
import { type Meter, type Score, type ScoreNote, barTicks, beatTicks, isCompound, SIXTEENTH } from './score';
import { type MetricalParams, type RhythmReading, type AlternativeKind, rhythmAlternatives } from './metrical';

/** 'greedy': the original tempo search (D5). 'metrical': the joint bar-position/tempo model (D19). */
export type RhythmModel = 'greedy' | 'metrical';

export interface RhythmOptions {
  /** Grid in ticks: 3 = sixteenth notes, 6 = eighth notes. */
  grid: 3 | 6;
  meter: Meter;
  /** Known tempo in quarter notes per minute (metronome mode, or a user override). */
  qpm?: number;
  /** Time in seconds of the first downbeat (metronome mode). Requires `qpm`. */
  downbeatSec?: number;
  /** Free-tempo rhythm stage (default 'greedy'). Metronome mode always uses the click grid. */
  rhythmModel?: RhythmModel;
  /** Metrical model only: parameter overrides (for experiments). */
  metricalParams?: Partial<MetricalParams>;
}

export interface TranscribeOptions extends RhythmOptions {
  /** Override the detected key. */
  key?: Key;
  /** Octaves to move the melody; 'auto' places it on the treble staff. */
  octaveShift?: number | 'auto';
}

export interface TranscribeResult {
  score: Score;
  octaveShift: number;
  estimatedQpm: number;
  /**
   * Metrical model only: other plausible readings, best first (the first is `score` itself):
   * half/double time and other downbeats, with `relative` = log probability − the best one's.
   */
  alternatives?: ScoreAlternative[];
}

export interface ScoreAlternative {
  kind: AlternativeKind;
  score: Score;
  relative: number;
}

/** Cost of an interval of `d` sixteenth notes: common values are cheap. */
function durationPrior(d: number): number {
  switch (d) {
    case 2:
    case 4:
      return 0;
    case 8:
      return 0.05;
    case 6:
      return 0.15;
    case 12:
      return 0.15;
    case 16:
      return 0.2;
    case 3:
      return 0.25;
    case 1:
      return 0.35;
    default:
      return d % 4 === 0 ? 0.25 : d % 2 === 0 ? 0.4 : 0.6;
  }
}

interface SequentialResult {
  /** Positions in grid steps, first onset at 0. */
  pos: number[];
  /** Local length of one grid step (seconds) at each note. */
  step: number[];
  cost: number;
}

function sequential(onsets: number[], step0: number, gridSixteenths: number, alpha = 0.15): SequentialResult {
  const pos = [0];
  const step = [step0];
  let g = step0;
  let err = 0;
  let prior = 0;
  for (let i = 1; i < onsets.length; i++) {
    const ioi = onsets[i] - onsets[i - 1];
    const r = ioi / g;
    const k = Math.max(1, Math.round(r));
    const e = r - k;
    err += (e * e) / (1 + 0.15 * (k - 1));
    prior += durationPrior(k * gridSixteenths);
    pos.push(pos[i - 1] + k);
    g += alpha * (ioi / k - g);
    g = Math.min(step0 * 1.15, Math.max(step0 * 0.85, g));
    step.push(g);
  }
  const n = Math.max(1, onsets.length - 1);
  return { pos, step, cost: (err + 0.1 * prior) / n };
}

/** Estimates the tempo (quarter notes per minute) from note onsets. */
export function estimateTempo(onsets: number[], grid: 3 | 6 = 3, range: [number, number] = [40, 240]): number {
  if (onsets.length < 3) return 100;
  const gs = grid / SIXTEENTH;
  const evaluate = (qpm: number) => {
    const step = (60 / qpm / 4) * gs;
    const tempoPrior = 0.05 * Math.log2(qpm / 100) ** 2;
    return sequential(onsets, step, gs).cost + tempoPrior;
  };
  let best = 100;
  let bestCost = Infinity;
  for (let q = range[0]; q <= range[1]; q *= 1.01) {
    const c = evaluate(q);
    if (c < bestCost) {
      bestCost = c;
      best = q;
    }
  }
  for (let q = best * 0.985; q <= best * 1.015; q += best * 0.001) {
    const c = evaluate(q);
    if (c < bestCost) {
      bestCost = c;
      best = q;
    }
  }
  return best;
}

/** Metric weight of a position (in sixteenths from the downbeat) in a bar. */
function metricWeight(p: number, meter: Meter): number {
  if (p === 0) return 1;
  const beat16 = beatTicks(meter) / SIXTEENTH;
  const bar16 = barTicks(meter) / SIXTEENTH;
  if (meter.num === 4 && meter.den === 4 && p === bar16 / 2) return 0.6;
  if (isCompound(meter) && meter.num === 12 && p === bar16 / 2) return 0.6;
  if (p % beat16 === 0) return 0.4;
  if (p % 2 === 0) return 0.12;
  return 0;
}

/**
 * Chooses where the first note sits in its bar (in sixteenths after the downbeat), so that long
 * notes and the final note fall on strong beats.
 */
function chooseBarOffset(pos16: number[], dur16: number[], meter: Meter, grid16: number): number {
  const bar16 = barTicks(meter) / SIXTEENTH;
  let best = 0;
  let bestScore = -Infinity;
  for (let o = 0; o < bar16; o += grid16) {
    let score = o === 0 ? 0.02 * pos16.length + 0.3 : 0;
    for (let i = 0; i < pos16.length; i++) {
      const sal = Math.min(2, 0.5 + dur16[i] / 4) * (i === pos16.length - 1 ? 1.5 : 1);
      score += metricWeight((((pos16[i] + o) % bar16) + bar16) % bar16, meter) * sal;
    }
    if (score > bestScore + 1e-9) {
      bestScore = score;
      best = o;
    }
  }
  return best;
}

/** Octave shift that puts the median note near the middle of the treble staff. */
export function autoOctaveShift(midis: number[]): number {
  if (midis.length === 0) return 0;
  const sorted = midis.slice().sort((a, b) => a - b);
  const med = sorted[sorted.length >> 1];
  let best = 0;
  for (let k = -3; k <= 2; k++) {
    if (Math.abs(med + 12 * k - 71) < Math.abs(med + 12 * best - 71)) best = k;
  }
  return best;
}

/** Turns detected notes into a score. */
export function transcribe(detected: DetectedNote[], options: TranscribeOptions): TranscribeResult {
  const notes = detected.slice().sort((a, b) => a.start - b.start);
  const meter = options.meter;
  const grid = options.grid;
  const gs = grid / SIXTEENTH; // grid step in sixteenths
  const bar16 = barTicks(meter) / SIXTEENTH;

  const octaveShift = options.octaveShift === 'auto' || options.octaveShift === undefined
    ? autoOctaveShift(notes.map((n) => n.midi))
    : options.octaveShift;

  if (notes.length === 0) {
    return {
      score: { qpm: options.qpm ?? 100, meter, key: options.key ?? { fifths: 0, mode: 'major' }, pickup: 0, notes: [], nextId: 1 },
      octaveShift,
      estimatedQpm: options.qpm ?? 100,
    };
  }

  if (options.rhythmModel === 'metrical' && !(options.qpm && options.downbeatSec !== undefined)) {
    return transcribeMetrical(notes, options, octaveShift);
  }

  const onsets = notes.map((n) => n.start);
  let qpm: number;
  let pos: number[]; // grid steps
  let step: number[]; // seconds per grid step
  let offset16: number; // position of the first note within its bar

  if (options.qpm && options.downbeatSec !== undefined) {
    qpm = options.qpm;
    const g = (60 / qpm / 4) * gs;
    const rel = onsets.map((t) => (t - options.downbeatSec!) / g);
    // The whistler's consistent lead or lag relative to the click (plus audio latency).
    const phase = circularPhase(rel, notes.map((n) => n.end - n.start));
    const raw = rel.map((r) => Math.round(r - phase));
    for (let i = 1; i < raw.length; i++) if (raw[i] <= raw[i - 1]) raw[i] = raw[i - 1] + 1;
    const first = raw[0];
    pos = raw.map((p) => p - first);
    step = notes.map(() => g);
    offset16 = ((((first * gs) % bar16) + bar16) % bar16);
  } else {
    qpm = options.qpm ?? estimateTempo(onsets, grid);
    const seq = sequential(onsets, (60 / qpm / 4) * gs, gs);
    pos = seq.pos;
    step = seq.step;
    offset16 = -1;
  }

  // Written lengths, in grid steps: legato up to the next note unless there is a clear rest.
  const durSteps: number[] = notes.map((n, i) => {
    const g = step[i];
    if (i === notes.length - 1) {
      // Final notes are usually held and then let go a little early: round up to whole beats.
      const d16 = ((n.end - n.start) / g) * gs;
      const beat16 = beatTicks(meter) / SIXTEENTH;
      if (d16 < 3) return Math.max(1, Math.round(d16 / gs));
      return Math.max(1, (Math.max(1, Math.round(d16 / beat16 + 0.25)) * beat16) / gs);
    }
    const ioi = pos[i + 1] - pos[i];
    const ioiSec = notes[i + 1].start - n.start;
    const gapSec = Math.max(0, notes[i + 1].start - n.end);
    const gap16 = (gapSec / g) * gs;
    if (gap16 >= 1.6 && gapSec >= 0.35 * ioiSec) {
      return Math.min(ioi, Math.max(1, ioi - Math.round(gapSec / g)));
    }
    return ioi;
  });

  if (offset16 < 0) {
    offset16 = chooseBarOffset(pos.map((p) => p * gs), durSteps.map((d) => d * gs), meter, gs);
  }
  const pickup = offset16 === 0 ? 0 : (bar16 - offset16) * SIXTEENTH;

  const scoreNotes: ScoreNote[] = notes.map((n, i) => ({
    id: i + 1,
    midi: Math.max(21, Math.min(108, n.midi + 12 * octaveShift)),
    start: pos[i] * gs * SIXTEENTH,
    dur: durSteps[i] * gs * SIXTEENTH,
    src: { start: n.start, end: n.end, cents: n.cents, clarity: n.clarity },
  }));

  const key = options.key ?? detectKey(scoreNotes.map((n) => ({ midi: n.midi, weight: n.dur })));

  return {
    score: { qpm: Math.round(qpm), meter, key, pickup, notes: scoreNotes, nextId: scoreNotes.length + 1 },
    octaveShift,
    estimatedQpm: qpm,
  };
}

/** Free tempo with the metrical model (D19). `notes` are sorted and non-empty. */
function transcribeMetrical(notes: DetectedNote[], options: TranscribeOptions, octaveShift: number): TranscribeResult {
  const alts = rhythmAlternatives(notes, { grid: options.grid, meter: options.meter, qpm: options.qpm, params: options.metricalParams });
  const toScore = (r: RhythmReading, key?: Score['key']): Score => {
    const scoreNotes: ScoreNote[] = notes.map((n, i) => ({
      id: i + 1,
      midi: Math.max(21, Math.min(108, n.midi + 12 * octaveShift)),
      start: r.starts[i],
      dur: r.durs[i],
      src: { start: n.start, end: n.end, cents: n.cents, clarity: n.clarity },
    }));
    const k = key ?? options.key ?? detectKey(scoreNotes.map((n) => ({ midi: n.midi, weight: n.dur })));
    return { qpm: Math.round(r.qpm), meter: options.meter, key: k, pickup: r.pickup, notes: scoreNotes, nextId: scoreNotes.length + 1 };
  };
  const score = toScore(alts[0].reading);
  return {
    score,
    octaveShift,
    estimatedQpm: alts[0].reading.qpm,
    alternatives: alts.map((a, i) => ({ kind: a.kind, score: i === 0 ? score : toScore(a.reading, score.key), relative: a.relative })),
  };
}

/** Weighted circular mean of the fractional parts, in (−0.5, 0.5]. */
function circularPhase(values: number[], weights: number[]): number {
  let sx = 0;
  let sy = 0;
  values.forEach((v, i) => {
    const a = 2 * Math.PI * (v - Math.round(v));
    sx += weights[i] * Math.cos(a);
    sy += weights[i] * Math.sin(a);
  });
  if (sx === 0 && sy === 0) return 0;
  return Math.atan2(sy, sx) / (2 * Math.PI);
}
