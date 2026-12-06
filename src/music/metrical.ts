// Rhythm as a joint search over bar position and tempo (DECISIONS.md D19): a metrical hidden
// Markov model in the style of Nakamura et al. (2017) and Cemgil & Kappen (2003).
//
// Hidden state at each note: where it sits in the bar (a position on the tick grid) and the
// tempo (one of ~90 log-spaced bins). From one note to the next the position moves on by the
// written inter-onset interval and the tempo takes a small random step; the observed interval in
// seconds is the written one times the tempo, plus timing noise. Viterbi finds the most probable
// positions and tempi for the whole take at once, so tempo and quantisation are decided together
// and one badly timed note cannot shift the notes after it.
//
// The timing evidence decides wherever it is clear; the priors settle what it leaves open. A
// misread interval costs its Gaussian timing penalty, up to 8–10 nats (4–4.4σ) where the rare
// outlier part takes over; one syncopation costs 0.4 nats in the syncopated style. Priors
// (musical knowledge, not fitted to our synthetic takes):
// - Onsets: every grid position of the bar has a probability that a note starts there, by its
//   metrical level (downbeat, half bar, beat, eighth, sixteenth). The chance of the next onset
//   d ticks ahead is "nothing in between, then an onset" (Temperley, Music and Probability, 2007).
//   A note that runs through a position at least as strong as its own start is syncopated: that
//   costs once per note. These rates differ a lot between repertoires, so there are two onset styles,
//   folk and syncopated, each counted on its own part of a hand-encoded corpus of public-domain
//   melodies and figures (tests/rhythm-corpus.ts); the style is a property of the whole take, and
//   the take's own timing decides which fits (a mixture, decoded as the better of the two).
// - Tempo: a preference for beats near 100 per minute, applied per note, which settles the
//   half/double-time choice when the onset prior alone is indifferent (e.g. tunes in eighths).
// - Start: most tunes start on a downbeat; pickups are usually one beat or less.
// - End: the last note's written end is usually a barline.
//
// After the onsets, written lengths are decided note by note: legato to the next note, or a
// shorter note followed by a rest, whichever explains the measured sounding length better
// (offsets are much noisier than onsets, and people release notes early).
import { type Meter, TPQ, barTicks, beatTicks, isCompound } from './score';

/** What the rhythm stage needs from a note. */
export interface TimedNote {
  start: number;
  end: number;
}

export interface MetricalParams {
  /** Timing noise of an inter-onset interval that does not shrink with it (s): onsets scatter by
   * about 15–20 ms (performance and detection), an interval has two of them. */
  timingFloorSec: number;
  /** Timing noise that grows with the interval (fraction of it): the scalar part of motor timing
   * (Weber fractions of a few percent) minus the slow drift, which the tempo state follows. */
  timingRel: number;
  /** Share of intervals that are wrong by up to a factor of 2 (a gross onset error). */
  outlier: number;
  /** Share of the shortest written notes that are ornaments: grace notes, scoops or a note split
   * by the detector, sounding 20–80 ms whatever the tempo. */
  ornament: number;
  /** Standard deviation of the change of log tempo from one note to the next: a ±8% drift over a
   * 30–50-note tune is a random walk of ≈ 1.2–1.5% per note. */
  tempoWalk: number;
  /** Centre of the per-note tempo preference (quarter notes per minute). */
  preferredQpm: number;
  /** Spread of the tempo preference, in octaves of tempo. */
  tempoSpreadOctaves: number;
  /** Tempi considered (quarter notes per minute). */
  qpmRange: [number, number];
  /** Ratio between neighbouring tempo bins. */
  tempoStep: number;
  /** A note before a rest, and the last note, sound for about this share of their written length. */
  releaseRatio: number;
  /** Spread of that share (natural log). */
  releaseSpread: number;
  /** Silence between notes that are written legato: a fixed part (s)… */
  articulationSec: number;
  /** …and a part proportional to the interval. */
  articulationRel: number;
  /** Prior probability that a note is followed by a written rest. */
  restProb: number;
  /** Prior probability that a take is in the syncopated style rather than the folk style. */
  syncopatedStyle: number;
  /** Folk style: onset probability of a sixteenth position (simple meters). */
  folkSixteenth: number;
  /** Folk style: probability that a note not on a downbeat runs through the first position at
   * least as strong as its start (a syncopation). */
  folkSyncopation: number;
  /** Syncopated style: the same two. */
  syncSixteenth: number;
  syncSyncopation: number;
}

export const METRICAL_DEFAULTS: MetricalParams = {
  timingFloorSec: 0.025,
  timingRel: 0.015,
  outlier: 0.001,
  ornament: 0.1,
  tempoWalk: 0.015,
  preferredQpm: 100,
  tempoSpreadOctaves: 0.7,
  qpmRange: [40, 240],
  tempoStep: 1.02,
  releaseRatio: 0.9,
  releaseSpread: 0.2,
  articulationSec: 0.07,
  articulationRel: 0.1,
  restProb: 0.1,
  syncopatedStyle: 0.3,
  folkSixteenth: 0.006,
  folkSyncopation: 0.01,
  syncSixteenth: 0.16,
  syncSyncopation: 0.4,
};

// ---------------------------------------------------------------------------------------------
// Metrical levels and onset probabilities

/** 0 downbeat, 1 middle of a 4/4 or 12/8 bar, 2 beat, 3 first subdivision, 4 second, 5 finer. */
export type Level = 0 | 1 | 2 | 3 | 4 | 5;

/** The pulse: dotted quarter in 6/8, 9/8, 12/8; eighth in 3/8; else the beat. */
function pulseTicks(meter: Meter): number {
  if (isCompound(meter)) return 18;
  if (meter.den === 8) return 6;
  return beatTicks(meter);
}

export function levelOf(tick: number, meter: Meter): Level {
  const bar = barTicks(meter);
  const t = ((tick % bar) + bar) % bar;
  if (t === 0) return 0;
  const compound = isCompound(meter);
  if (((meter.num === 4 && meter.den === 4) || (compound && meter.num === 12)) && t === bar / 2) return 1;
  const pulse = pulseTicks(meter);
  if (t % pulse === 0) return 2;
  const sub = pulse === 6 ? 3 : 6;
  if (t % sub === 0) return 3;
  if (t % 3 === 0) return 4;
  return 5;
}

export type OnsetStyle = 'folk' | 'syncopated';
const STYLES: OnsetStyle[] = ['folk', 'syncopated'];

/**
 * Onset probabilities by level for a style, counted on tests/rhythm-corpus.ts (positions with an
 * onset / positions passed, add-one smoothed and rounded). A note that does not start on a
 * downbeat is syncopated when it passes the first position at least as strong as its own start
 * without an onset there (charged once per note, however many beats it hides; Lerdahl &
 * Jackendoff's "no syncopation" rule, which also places Happy Birthday's pickup); any other
 * position has the probability of its level.
 * - Folk (CORPUS, 18 tunes, 545 intervals): syncopated 1 of 216 (`folkSyncopation` 0.01);
 *   downbeat 5/8 (0.6), half bar 2/11 (0.25), beat 135/217 (0.6), eighth 58/452 (0.13), sixteenth
 *   4/860 (`folkSixteenth` 0.006); compound meters: beat 5/6 (0.75), eighth 30/104 (0.3),
 *   sixteenth 14/187 (0.08).
 * - Syncopated (SYNCOPATED, 8 ragtime, Latin and jazz-age figures, 195 intervals): syncopated 46
 *   of 115 (`syncSyncopation` 0.4); downbeat 5/5 (0.85), half bar 4/4 (0.8), beat 27/47 (0.57),
 *   eighth 43/126 (0.34), sixteenth 47/297 (`syncSixteenth` 0.16). No compound examples: the
 *   same values, with at least the folk compound sixteenth.
 * Level 5 (finer than a sixteenth, e.g. triplets) has probability 0: those positions are off the
 * grid. Enabling triplets later means a 1-tick grid and a value for their level here.
 */
function onsetProbs(meter: Meter, style: OnsetStyle, p: MetricalParams): { q: number[]; syncopation: number } {
  const compound = isCompound(meter);
  if (style === 'folk') {
    return { q: compound ? [0.6, 0.25, 0.75, 0.3, 0.08, 0] : [0.6, 0.25, 0.6, 0.13, p.folkSixteenth, 0], syncopation: p.folkSyncopation };
  }
  return { q: [0.85, 0.8, 0.57, 0.34, compound ? Math.max(0.08, p.syncSixteenth) : p.syncSixteenth, 0], syncopation: p.syncSyncopation };
}

/**
 * Where the last note's written end falls. Printed tunes end on a barline, or, after a pickup,
 * where the pickup started (the last bar completes the first): 16 of the 18 corpus tunes do one
 * or the other (the rest end with a rest). Half each, and 10% for any other position, weighted
 * by level.
 */
const END_BARLINE = 0.45;
const END_PICKUP = 0.45;
const END_OTHER = 0.1;
const END_OTHER_WEIGHT = [1, 0.5, 0.5, 0.2, 0.05, 0];
/** How likely a rest starts at a position of each level (relative weights). */
const REST_START_PROB = [1, 1, 1, 0.5, 0.1, 0];

// ---------------------------------------------------------------------------------------------
// The model for one meter and grid

const LN2PI_2 = 0.5 * Math.log(2 * Math.PI);
/** Search: states more than this many nats behind the best are dropped (exact in practice). */
const BEAM = 15;
/** The outlier part covers intervals up to this factor away from the written one (an onset missed
 * or added in between); nothing further is considered. */
const OUTLIER_FACTOR = 2;
const OUTLIER_RANGE = Math.log(OUTLIER_FACTOR);
/** How long an ornament (see `ornament`) sounds: grace notes, scoops and detector splits are
 * 20–80 ms, shorter than any written note below 190 qpm (a sixteenth there is 80 ms). */
const ORNAMENT_MIN_SEC = 0.02;
const ORNAMENT_MAX_SEC = 0.08;
const ORNAMENT_LOG_DENSITY = -Math.log(Math.log(ORNAMENT_MAX_SEC / ORNAMENT_MIN_SEC));

function logAddExp(a: number, b: number): number {
  if (a === -Infinity || b - a > 40) return b;
  if (b === -Infinity || a - b > 40) return a;
  return a > b ? a + Math.log1p(Math.exp(b - a)) : b + Math.log1p(Math.exp(a - b));
}

interface Model {
  meter: Meter;
  params: MetricalParams;
  unit: number;
  bar: number;
  /** Grid positions per bar. */
  J: number;
  /** Longest interval, in grid steps. */
  maxSteps: number;
  /** prior[j * (maxSteps + 1) + n]: log P(next onset n steps after position j). */
  prior: Float64Array;
  K: number;
  /** Seconds per tick of each tempo bin. */
  spt: Float64Array;
  qpm: Float64Array;
  /** Per-note tempo preference. */
  pref: Float64Array;
  W: number;
  walk: Float64Array;
  init: Float64Array;
  /** Share of END_OTHER for each position. */
  endOther: Float64Array;
  /** log P(last note ends at position e) with the start position unknown (its prior). */
  endMarginal: Float64Array;
  restLog: Float64Array;
  style: OnsetStyle;
  /** log prior probability of the style. */
  styleLog: number;
  /** Timing emission tables, index k * (maxSteps + 1) + n: log of the written interval (s), 1/σ
   * (log ratio), and the Gaussian part's log normalisation including its mixture weight. */
  lnMu: Float64Array;
  invS: Float64Array;
  gNorm: Float64Array;
  /** log density of the outlier and the ornament parts. */
  outLog: number;
  ornLog: number;
}

export interface ModelOptions {
  grid: number;
  meter: Meter;
  /** A known tempo (the user typed it): the search stays close to it. */
  qpm?: number;
  params?: Partial<MetricalParams>;
  /** Timing noise of the take relative to `timingFloorSec`/`timingRel`. Decoding estimates it
   * from the take unless it is given here. */
  timingScale?: number;
}

function buildModel(o: ModelOptions, style: OnsetStyle = 'folk'): Model {
  const params = { ...METRICAL_DEFAULTS, ...o.params };
  const c = o.timingScale ?? 1;
  params.timingFloorSec *= c;
  params.timingRel *= c;
  const meter = o.meter;
  const unit = o.grid;
  const bar = barTicks(meter);
  const J = bar / unit;
  const maxSteps = Math.ceil(Math.max(2 * bar, 8 * TPQ) / unit);
  const { q, syncopation } = onsetProbs(meter, style, params);
  const levels = Array.from({ length: J }, (_, j) => levelOf(j * unit, meter));
  const S = maxSteps + 1;
  const prior = new Float64Array(J * S).fill(-Infinity);
  for (let j = 0; j < J; j++) {
    let skipped = 0;
    let strongPassed = false;
    for (let n = 1; n <= maxSteps; n++) {
      const l = levels[(j + n) % J];
      let v = q[l];
      if (!strongPassed && levels[j] > 0 && l <= levels[j]) {
        // The first position at least as strong as the note's start: an onset, or a syncopation.
        v = 1 - syncopation;
        strongPassed = true;
      }
      if (v > 0) prior[j * S + n] = skipped + Math.log(v);
      skipped += Math.log1p(-v);
    }
  }

  let [lo, hi] = params.qpmRange;
  let prefCentre = params.preferredQpm;
  let prefSpread = params.tempoSpreadOctaves;
  if (o.qpm) {
    lo = o.qpm / 1.15;
    hi = o.qpm * 1.15;
    prefCentre = o.qpm;
    prefSpread = 0.05;
  }
  const qpms: number[] = [];
  for (let x = lo; x <= hi * 1.0001; x *= params.tempoStep) qpms.push(x);
  const K = qpms.length;
  const qpm = Float64Array.from(qpms);
  const spt = Float64Array.from(qpms, (x) => 60 / x / TPQ);
  const pref = Float64Array.from(qpms, (x) => -0.5 * (Math.log2(x / prefCentre) / prefSpread) ** 2);
  const sigmaBins = params.tempoWalk / Math.log(params.tempoStep);
  const W = Math.max(1, Math.ceil(3 * sigmaBins));
  const walkRaw = Array.from({ length: 2 * W + 1 }, (_, i) => -0.5 * ((i - W) / sigmaBins) ** 2);
  const walkNorm = walkRaw.reduce((a, b) => logAddExp(a, b), -Infinity);
  const walk = Float64Array.from(walkRaw, (v) => v - walkNorm);

  // Start: a downbeat (60%), the last beat before one (one-beat pickup, 20%), anywhere else by
  // the onset prior of its level (20%). Corpus: 11 of 18 tunes start on the downbeat, 5 of the
  // 7 pickups are one beat or less.
  const init = new Float64Array(J);
  const pulse = pulseTicks(meter);
  const lastBeat = (bar - pulse) / unit;
  let otherSum = 0;
  for (let j = 1; j < J; j++) if (j !== lastBeat) otherSum += q[levelOf(j * unit, meter)];
  for (let j = 0; j < J; j++) {
    if (j === 0) init[j] = Math.log(0.6);
    else if (j === lastBeat) init[j] = Math.log(0.2);
    else init[j] = Math.log(0.2 * (otherSum > 0 ? q[levelOf(j * unit, meter)] / otherSum : 0));
  }
  const endW = Array.from({ length: J }, (_, j) => END_OTHER_WEIGHT[levelOf(j * unit, meter)]);
  const endWSum = endW.reduce((a, b) => a + b, 0);
  const endOther = Float64Array.from(endW, (w) => w / endWSum);
  const endMarginal = Float64Array.from({ length: J }, (_, e) => Math.log((e === 0 ? END_BARLINE : 0) + END_PICKUP * Math.exp(init[e]) + END_OTHER * endOther[e]));
  const restLog = Float64Array.from({ length: J }, (_, j) => Math.log(REST_START_PROB[levelOf(j * unit, meter)]));
  const styleLog = Math.log(style === 'folk' ? 1 - params.syncopatedStyle : params.syncopatedStyle);
  const lnMu = new Float64Array(K * S);
  const invS = new Float64Array(K * S);
  const gNorm = new Float64Array(K * S);
  for (let k = 0; k < K; k++) {
    for (let n = 1; n <= maxSteps; n++) {
      const mu = n * unit * spt[k];
      const sd = Math.sqrt(params.timingRel ** 2 + (params.timingFloorSec / mu) ** 2);
      lnMu[k * S + n] = Math.log(mu);
      invS[k * S + n] = 1 / sd;
      gNorm[k * S + n] = Math.log1p(-params.outlier - (n === 1 ? params.ornament : 0)) - Math.log(sd) - LN2PI_2;
    }
  }
  const outLog = Math.log(params.outlier / (2 * OUTLIER_RANGE));
  const ornLog = Math.log(params.ornament) + ORNAMENT_LOG_DENSITY;
  return {
    ...{ meter, params, unit, bar, J, maxSteps, prior, K, spt, qpm, pref, W, walk, init, endOther, endMarginal, restLog, style, styleLog },
    ...{ lnMu, invS, gNorm, outLog, ornLog },
  };
}

/** One model per onset style. */
function buildModels(o: ModelOptions): Model[] {
  return STYLES.map((style) => buildModel(o, style));
}

/** log P(last note ends at each position | the first note was at position j0). */
function endGiven(m: Model, j0: number): Float64Array {
  return Float64Array.from({ length: m.J }, (_, e) => Math.log((e === 0 ? END_BARLINE : 0) + (e === j0 ? END_PICKUP : 0) + END_OTHER * m.endOther[e]));
}

/**
 * log density of an observed interval `x` (s, `lnx` its log) when n grid steps at tempo bin k
 * were intended: Gaussian in the log ratio (onset jitter, which does not shrink with the
 * interval, plus a small relative part), mixed with a rare broad part. Slow tempo changes are
 * the tempo state's business, not noise. The shortest written value (one grid step) also stands
 * for an ornament: a share `ornament` of those notes sound only 20–80 ms (uniform in log time).
 */
function emission(m: Model, x: number, lnx: number, k: number, n: number): number {
  const idx = k * (m.maxSteps + 1) + n;
  const r = lnx - m.lnMu[idx];
  const z = r * m.invS[idx];
  let v = m.gNorm[idx] - 0.5 * z * z;
  if (r <= OUTLIER_RANGE && r >= -OUTLIER_RANGE) v = logAddExp(v, m.outLog);
  if (n === 1 && r < 0 && x >= ORNAMENT_MIN_SEC && x <= ORNAMENT_MAX_SEC) v = logAddExp(v, m.ornLog);
  return v;
}

/** log density (per second) of a sounding length `s` for a written length of `w` seconds. */
function logRelease(s: number, w: number, p: MetricalParams, outlier = 0.05): number {
  const r = Math.log(Math.max(1e-3, s) / (p.releaseRatio * w));
  const z = r / p.releaseSpread;
  const g = Math.log1p(-outlier) - 0.5 * z * z - Math.log(p.releaseSpread * s) - LN2PI_2;
  const range = Math.log(4);
  const out = Math.abs(r) <= range ? Math.log(outlier / (2 * range * s)) : -Infinity;
  return logAddExp(g, out);
}

/** Best written length (grid steps) of the last note starting at grid position j, and its log score. */
function finalLength(m: Model, endLog: Float64Array, j: number, sounding: number, spt: number): { steps: number; log: number } {
  let best = { steps: 1, log: -Infinity };
  for (let n = 1; n <= m.maxSteps; n++) {
    const end = endLog[(j + n) % m.J];
    if (end === -Infinity) continue;
    // Its length is the least certain of all (held as long as the singer likes): only where it
    // ends counts, not which beats it covers.
    const v = end + logRelease(sounding, n * m.unit * spt, m.params);
    if (v > best.log) best = { steps: n, log: v };
  }
  return best;
}

// ---------------------------------------------------------------------------------------------
// Decoding

export interface RhythmReading {
  /** Note starts in ticks from the first note (the first is 0). */
  starts: number[];
  /** Written lengths in ticks. */
  durs: number[];
  /** Anacrusis in ticks (0 when the first note is on a downbeat). */
  pickup: number;
  /** Representative tempo: median of the local tempo along the take (quarter notes per minute). */
  qpm: number;
  /** Joint log probability of this reading under the model (onsets, tempi, last note). */
  logProb: number;
  /** The onset style that explains the take better. */
  style: OnsetStyle;
  /** The take's timing noise relative to the nominal one (see ModelOptions.timingScale). */
  timingScale: number;
}

interface Path {
  /** Bar position (grid index) of the first note. */
  j0: number;
  /** Intervals in grid steps. */
  steps: number[];
  /** Tempo bin of each note (the tempo of the interval ending at it; note 0: the initial one). */
  k: number[];
  finalSteps: number;
  logProb: number;
}

/** Viterbi over the whole take; with `fixedJ0`, only readings whose first note is at that position. */
function viterbi(m: Model, notes: readonly TimedNote[], fixedJ0?: number): Path {
  const { J, K, W, maxSteps, spt, pref, walk, prior } = m;
  const S = maxSteps + 1;
  const N = notes.length;
  const JK = J * K;
  let delta = new Float64Array(JK);
  for (let j = 0; j < J; j++) {
    const init = fixedJ0 === undefined || fixedJ0 === j ? m.init[j] + m.styleLog : -Infinity;
    for (let k = 0; k < K; k++) delta[j * K + k] = init + pref[k];
  }
  const back = new Int32Array(Math.max(0, N - 1) * JK);
  const backSteps = new Int16Array(Math.max(0, N - 1) * JK);
  const M = new Float64Array(JK);
  const Marg = new Int32Array(JK);
  const emis = new Float64Array(S);
  const colActive = new Uint8Array(K);
  for (let i = 1; i < N; i++) {
    const x = Math.max(0.01, notes[i].start - notes[i - 1].start);
    const lnx = Math.log(x);
    // Tempo step: M[j,k'] = max_k delta[j,k] + walk(k' − k), only near the live tempo bins.
    M.fill(-Infinity);
    colActive.fill(0);
    for (let j = 0; j < J; j++) {
      const row = j * K;
      let kmin = K;
      let kmax = -1;
      for (let k = 0; k < K; k++) {
        if (delta[row + k] !== -Infinity) {
          if (k < kmin) kmin = k;
          kmax = k;
        }
      }
      if (kmax < 0) continue;
      for (let k2 = Math.max(0, kmin - W); k2 <= Math.min(K - 1, kmax + W); k2++) {
        colActive[k2] = 1;
        let best = -Infinity;
        let arg = -1;
        const a = Math.max(0, k2 - W);
        const b = Math.min(K - 1, k2 + W);
        for (let k = a; k <= b; k++) {
          const v = delta[row + k] + walk[k2 - k + W];
          if (v > best) {
            best = v;
            arg = k;
          }
        }
        M[row + k2] = best;
        Marg[row + k2] = arg;
      }
    }
    const next = new Float64Array(JK).fill(-Infinity);
    const off = (i - 1) * JK;
    for (let k2 = 0; k2 < K; k2++) {
      if (!colActive[k2]) continue;
      const stepSec = m.unit * spt[k2];
      let lo = Math.ceil(x / OUTLIER_FACTOR / stepSec);
      let hi = Math.floor((x * OUTLIER_FACTOR) / stepSec);
      lo = Math.min(maxSteps, Math.max(1, lo));
      hi = Math.min(maxSteps, Math.max(lo, hi));
      for (let n = lo; n <= hi; n++) emis[n] = emission(m, x, lnx, k2, n);
      for (let j = 0; j < J; j++) {
        const base = M[j * K + k2];
        if (base === -Infinity) continue;
        const pr = j * S;
        for (let n = lo; n <= hi; n++) {
          const pv = prior[pr + n];
          if (pv === -Infinity) continue;
          const v = base + pv + emis[n];
          const to = ((j + n) % J) * K + k2;
          if (v > next[to]) {
            next[to] = v;
            back[off + to] = j * K + Marg[j * K + k2];
            backSteps[off + to] = n;
          }
        }
      }
      for (let j = 0; j < J; j++) next[j * K + k2] += pref[k2];
    }
    // Beam: drop states that are hopelessly behind.
    let top = -Infinity;
    for (let t = 0; t < JK; t++) if (next[t] > top) top = next[t];
    for (let t = 0; t < JK; t++) if (next[t] < top - BEAM) next[t] = -Infinity;
    delta = next;
  }
  // The last note: its written length and where it ends.
  const last = notes[N - 1];
  const sounding = Math.max(0.01, last.end - last.start);
  let bestIdx = 0;
  let bestVal = -Infinity;
  let bestFinal = 1;
  const endLog = fixedJ0 === undefined ? m.endMarginal : endGiven(m, fixedJ0);
  for (let j = 0; j < J; j++) {
    for (let k = 0; k < K; k++) {
      const d = delta[j * K + k];
      if (d === -Infinity) continue;
      const f = finalLength(m, endLog, j, sounding, spt[k]);
      if (d + f.log > bestVal) {
        bestVal = d + f.log;
        bestIdx = j * K + k;
        bestFinal = f.steps;
      }
    }
  }
  const steps: number[] = new Array(Math.max(0, N - 1));
  const ks: number[] = new Array(N);
  let idx = bestIdx;
  for (let i = N - 1; i >= 1; i--) {
    const off = (i - 1) * JK;
    ks[i] = idx % K;
    steps[i - 1] = backSteps[off + idx];
    idx = back[off + idx];
  }
  ks[0] = idx % K;
  return { j0: Math.floor(idx / K), steps, k: ks, finalSteps: bestFinal, logProb: bestVal };
}

interface StartScore {
  j0: number;
  logProb: number;
  /** Tempo bin of each note. */
  k: number[];
  finalSteps: number;
}

/**
 * Log probability of a fixed reading (intervals in grid steps) for each possible position of
 * the first note in `starts` (default: all), maximised over the tempo path. With `finalSteps`
 * the last note's length is fixed too. All starts share one pass, so the emissions are computed
 * once per note.
 */
function scoreStarts(m: Model, notes: readonly TimedNote[], steps: readonly number[], finalSteps?: number, starts?: readonly number[]): StartScore[] {
  const { K, W, J, spt, pref, walk, prior, maxSteps, params } = m;
  const S = maxSteps + 1;
  const N = notes.length;
  const js = starts ?? Array.from({ length: J }, (_, j) => j);
  const R = js.length;
  let delta = new Float64Array(R * K);
  let next = new Float64Array(R * K);
  for (let r = 0; r < R; r++) for (let k = 0; k < K; k++) delta[r * K + k] = m.init[js[r]] + m.styleLog + pref[k];
  const back = new Int16Array(Math.max(0, N - 1) * R * K);
  const kmin = new Int32Array(R).fill(0);
  const kmax = new Int32Array(R).fill(K - 1);
  const emis = new Float64Array(K);
  let cum = 0;
  for (let i = 1; i < N; i++) {
    const n = steps[i - 1];
    const x = Math.max(0.01, notes[i].start - notes[i - 1].start);
    let lo = K;
    let hi = -1;
    for (let r = 0; r < R; r++) {
      if (kmax[r] < 0) continue;
      lo = Math.min(lo, Math.max(0, kmin[r] - W));
      hi = Math.max(hi, Math.min(K - 1, kmax[r] + W));
    }
    const lnx = Math.log(x);
    for (let k2 = lo; k2 <= hi; k2++) emis[k2] = emission(m, x, lnx, k2, n) + pref[k2];
    next.fill(-Infinity);
    const off = (i - 1) * R * K;
    for (let r = 0; r < R; r++) {
      if (kmax[r] < 0) continue;
      const j = (js[r] + cum) % J;
      const pv = n >= 1 && n <= maxSteps ? prior[j * S + n] : -Infinity;
      const row = r * K;
      const a0 = Math.max(0, kmin[r] - W);
      const b0 = Math.min(K - 1, kmax[r] + W);
      let top = -Infinity;
      for (let k2 = a0; k2 <= b0; k2++) {
        let best = -Infinity;
        let arg = 0;
        for (let k = Math.max(kmin[r], k2 - W); k <= Math.min(kmax[r], k2 + W); k++) {
          const v = delta[row + k] + walk[k2 - k + W];
          if (v > best) {
            best = v;
            arg = k;
          }
        }
        const v = best + pv + emis[k2];
        next[row + k2] = v;
        back[off + row + k2] = arg;
        if (v > top) top = v;
      }
      // Beam, as in viterbi(), per start.
      kmin[r] = K;
      kmax[r] = -1;
      for (let k2 = a0; k2 <= b0; k2++) {
        if (!(next[row + k2] >= top - BEAM)) next[row + k2] = -Infinity;
        else {
          if (k2 < kmin[r]) kmin[r] = k2;
          kmax[r] = k2;
        }
      }
    }
    [delta, next] = [next, delta];
    cum += n;
  }
  const last = notes[N - 1];
  const sounding = Math.max(0.01, last.end - last.start);
  const out: StartScore[] = [];
  for (let r = 0; r < R; r++) {
    const j0 = js[r];
    const j = (j0 + cum) % J;
    const endLog = endGiven(m, j0);
    let bestK = 0;
    let bestVal = -Infinity;
    let bestFinal = 1;
    for (let k = Math.max(0, kmin[r]); k <= kmax[r]; k++) {
      const d = delta[r * K + k];
      if (d === -Infinity) continue;
      let f: { steps: number; log: number };
      if (finalSteps !== undefined) {
        f = { steps: finalSteps, log: endLog[(j + finalSteps) % J] + logRelease(sounding, finalSteps * m.unit * spt[k], params) };
      } else f = finalLength(m, endLog, j, sounding, spt[k]);
      if (d + f.log > bestVal) {
        bestVal = d + f.log;
        bestK = k;
        bestFinal = f.steps;
      }
    }
    const ks = new Array<number>(N);
    ks[N - 1] = bestK;
    for (let i = N - 1; i >= 1; i--) ks[i - 1] = back[(i - 1) * R * K + r * K + ks[i]];
    out.push({ j0, logProb: bestVal, k: ks, finalSteps: bestFinal });
  }
  return out;
}

function scorePath(m: Model, notes: readonly TimedNote[], j0: number, steps: readonly number[], finalSteps?: number): StartScore {
  return scoreStarts(m, notes, steps, finalSteps, [j0])[0];
}

/** Median of the local tempo (±2 intervals around each note), in quarter notes per minute. */
function medianTempo(notes: readonly TimedNote[], startsTicks: readonly number[]): number {
  const N = notes.length;
  if (N < 2) return NaN;
  const local: number[] = [];
  for (let i = 0; i < N - 1; i++) {
    const a = Math.max(0, i - 2);
    const b = Math.min(N - 1, i + 3);
    const sec = notes[b].start - notes[a].start;
    const ticks = startsTicks[b] - startsTicks[a];
    if (sec > 0 && ticks > 0) local.push((60 * ticks) / TPQ / sec);
  }
  local.sort((x, y) => x - y);
  const h = local.length >> 1;
  return local.length % 2 ? local[h] : (local[h - 1] + local[h]) / 2;
}

/**
 * Written lengths in grid steps: legato up to the next note, or a shorter note and a rest when
 * that explains the measured sounding length better. `spt` is the local tempo of each note.
 */
function writtenSteps(m: Model, notes: readonly TimedNote[], j0: number, steps: readonly number[], spt: readonly number[], finalSteps: number): number[] {
  const p = m.params;
  const out: number[] = [];
  let j = j0;
  for (let i = 0; i < notes.length; i++) {
    if (i === notes.length - 1) {
      out.push(finalSteps);
      break;
    }
    const d = steps[i];
    const x = notes[i + 1].start - notes[i].start;
    const s = Math.max(0.01, Math.min(x, notes[i].end - notes[i].start));
    const gap = x - s;
    const sa = Math.sqrt(p.articulationSec ** 2 + (p.articulationRel * x) ** 2);
    // Legato: the silence is articulation (half-normal).
    let best = Math.log1p(-p.restProb) + Math.log(2) - 0.5 * (gap / sa) ** 2 - Math.log(sa) - LN2PI_2;
    let bestL = d;
    for (let L = 1; L < d; L++) {
      const pos = m.restLog[(j + L) % m.J];
      if (pos === -Infinity) continue;
      const v = Math.log(p.restProb) + pos + logRelease(s, L * m.unit * spt[i], p);
      if (v > best) {
        best = v;
        bestL = L;
      }
    }
    out.push(bestL);
    j = (j + d) % m.J;
  }
  return out;
}

function reading(m: Model, notes: readonly TimedNote[], j0: number, steps: readonly number[], ks: readonly number[], finalSteps: number, logProb: number): RhythmReading {
  const u = m.unit;
  const starts = [0];
  for (const n of steps) starts.push(starts[starts.length - 1] + n * u);
  // The tempo of note i's own interval is the bin of note i + 1.
  const spt = notes.map((_, i) => m.spt[ks[Math.min(ks.length - 1, i + 1)]]);
  const durs = writtenSteps(m, notes, j0, steps, spt, finalSteps).map((n) => n * u);
  const p0 = j0 * u;
  const qpm = notes.length >= 2 ? medianTempo(notes, starts) : m.qpm[ks[0]];
  return { starts, durs, pickup: p0 === 0 ? 0 : m.bar - p0, qpm, logProb, style: m.style, timingScale: 1 };
}

export interface DecodeOptions extends ModelOptions {}

/** The most probable rhythm of a take (notes sorted by start). */
export function decodeRhythm(notes: readonly TimedNote[], o: DecodeOptions): RhythmReading {
  if (notes.length === 0) return { starts: [], durs: [], pickup: 0, qpm: o.qpm ?? 100, logProb: 0, style: 'folk', timingScale: 1 };
  const { m, path, timingScale } = bestStyle(o, notes);
  return { ...reading(m, notes, path.j0, path.steps, path.k, path.finalSteps, path.logProb), timingScale };
}

interface Decoded {
  m: Model;
  path: Path;
  timingScale: number;
}

/**
 * The best reading over the onset styles and the take's timing noise. Both are properties of the
 * whole take: the style is decoded as the better of the two; the noise (some people play
 * cleanly, some do not, and detection adds its own) is chosen by maximum likelihood among half,
 * once, twice and four times the nominal level, so a nominal level set too narrow or too wide
 * corrects itself.
 */
function bestStyle(o: ModelOptions, notes: readonly TimedNote[]): Decoded {
  const decode = (timingScale: number, style: OnsetStyle): Decoded => {
    const m = buildModel({ ...o, timingScale }, style);
    return { m, path: bestPath(m, notes), timingScale };
  };
  const better = (a: Decoded, b: Decoded) => (b.path.logProb > a.path.logProb ? b : a);
  const bothStyles = (c: number) => better(decode(c, 'folk'), decode(c, 'syncopated'));
  if (o.timingScale !== undefined) return bothStyles(o.timingScale);
  // Coordinate-wise: the style at the nominal noise; then the noise level for that style, by
  // maximum likelihood on a grid of factors of two (unimodal in practice: stop when a step does
  // not improve); then the other style again at that level.
  const one = bothStyles(1);
  let best = one;
  for (const dir of [0.5, 2]) {
    for (let c = dir; c >= MIN_SCALE && c <= MAX_SCALE; c *= dir) {
      const next = decode(c, one.m.style);
      if (!(next.path.logProb > best.path.logProb)) break;
      best = next;
    }
    if (best !== one) break;
  }
  if (best === one) return one;
  return better(best, decode(best.timingScale, best.m.style === 'folk' ? 'syncopated' : 'folk'));
}

/** The take's timing noise is searched from half the nominal one to four times it. */
const MIN_SCALE = 0.5;
const MAX_SCALE = 4;


/**
 * The most probable reading. The end of the tune depends on where it started (a pickup), which
 * the Viterbi state does not hold, so: decode once with the start marginalised in the end prior,
 * find the best start for those intervals, and if it differs from the first pass's, decode again
 * with that start fixed and keep the better of the two.
 */
function bestPath(m: Model, notes: readonly TimedNote[]): Path {
  const first = viterbi(m, notes);
  const re = bestDownbeat(m, notes, first.steps);
  if (!re) return first;
  const rescored: Path = { j0: re.j0, steps: first.steps, k: re.k, finalSteps: re.finalSteps, logProb: re.logProb };
  if (re.j0 === first.j0) return rescored;
  // The intervals were decoded for another start: decode again with this start.
  const fixed = viterbi(m, notes, re.j0);
  return fixed.logProb > rescored.logProb ? fixed : rescored;
}

// ---------------------------------------------------------------------------------------------
// Alternatives and meter scores

export type AlternativeKind = 'best' | 'half' | 'double' | 'downbeat';

export interface RhythmAlternative {
  kind: AlternativeKind;
  reading: RhythmReading;
  /** logProb − the best reading's logProb (≤ 0 for all but rounding). */
  relative: number;
}

export interface AlternativesOptions extends DecodeOptions {
  /** Other downbeats are listed when within this many nats of the best (default 6). */
  downbeatWithin?: number;
  /** At most this many other downbeats (default 2). */
  maxDownbeats?: number;
}

/** Best first position for fixed intervals, and its score. */
function bestDownbeat(m: Model, notes: readonly TimedNote[], steps: readonly number[], finalSteps?: number): StartScore | null {
  let best: StartScore | null = null;
  for (const sc of scoreStarts(m, notes, steps, finalSteps)) if (sc.logProb > -Infinity && (!best || sc.logProb > best.logProb)) best = sc;
  return best;
}

/**
 * The best reading and plausible others, best first: the same rhythm at double time (all
 * written values ×2) and half time (÷2, when it stays on the grid), and other downbeats (the
 * same intervals with the barlines elsewhere) that score within `downbeatWithin` nats.
 * Each re-scaled reading gets its own best downbeat. `relative` is the difference in log
 * probability to the best reading (e.g. −2.3 = ten times less likely).
 */
export function rhythmAlternatives(notes: readonly TimedNote[], o: AlternativesOptions): RhythmAlternative[] {
  if (notes.length === 0) return [];
  const { m, path, timingScale } = bestStyle(o, notes);
  const best = { ...reading(m, notes, path.j0, path.steps, path.k, path.finalSteps, path.logProb), timingScale };
  const out: RhythmAlternative[] = [{ kind: 'best', reading: best, relative: 0 }];

  // Half/double time are re-scalings of the best reading's written values (tempo with them),
  // scored in a model whose tempo range reaches that tempo (a known tempo is not imposed).
  const [lo, hi] = { ...METRICAL_DEFAULTS, ...o.params }.qpmRange;
  for (const [kind, f] of [['double', 2], ['half', 0.5]] as const) {
    const q = best.qpm * f;
    const range: [number, number] = [Math.min(lo, best.qpm / 1.3, q / 1.3), Math.max(hi, best.qpm * 1.3, q * 1.3)];
    const wide = buildModel({ ...o, qpm: undefined, timingScale, params: { ...o.params, qpmRange: range } }, m.style);
    const steps = path.steps.map((n) => n * f);
    const fin = path.finalSteps * f;
    if (!steps.every((n) => Number.isInteger(n) && n >= 1 && n <= m.maxSteps) || !Number.isInteger(fin) || fin < 1 || fin > m.maxSteps) continue;
    const b = bestDownbeat(wide, notes, steps, fin);
    if (!b) continue;
    const r = { ...reading(wide, notes, b.j0, steps, b.k, b.finalSteps, b.logProb), timingScale };
    // Lengths are the best reading's, re-scaled (a consistent re-scaling).
    r.durs = best.durs.map((d) => d * f);
    const refined = scorePath(wide, notes, path.j0, path.steps, path.finalSteps).logProb;
    out.push({ kind, reading: r, relative: b.logProb - refined });
  }

  const within = o.downbeatWithin ?? 6;
  const maxDown = o.maxDownbeats ?? 2;
  const others: RhythmAlternative[] = [];
  for (const sc of scoreStarts(m, notes, path.steps)) {
    if (sc.j0 === path.j0) continue;
    const rel = sc.logProb - path.logProb;
    if (!(rel >= -within)) continue;
    const r = { ...reading(m, notes, sc.j0, path.steps, sc.k, sc.finalSteps, sc.logProb), timingScale };
    others.push({ kind: 'downbeat', reading: r, relative: rel });
  }
  others.sort((a, b) => b.relative - a.relative);
  out.push(...others.slice(0, maxDown));
  return out;
}

export interface MeterScore {
  meter: Meter;
  logProb: number;
  /** logProb − the best meter's logProb. */
  relative: number;
}

/**
 * How well the take fits each meter: the log probability of its best reading in that meter,
 * best first. Cheap (one decode per meter and style), so the UI can suggest "this may be in 3/4".
 */
export function scoreMeters(notes: readonly TimedNote[], meters: readonly Meter[], o: Omit<DecodeOptions, 'meter'>): MeterScore[] {
  if (notes.length === 0) return meters.map((meter) => ({ meter, logProb: 0, relative: 0 }));
  const scored = meters.map((meter) => ({ meter, logProb: bestStyle({ ...o, meter }, notes).path.logProb }));
  const top = Math.max(...scored.map((s) => s.logProb));
  return scored.map((s) => ({ ...s, relative: s.logProb - top })).sort((a, b) => b.logProb - a.logProb);
}

export interface BarlineScore extends MeterScore {
  /** The best downbeat for these note values in `meter`: the pickup in ticks. */
  pickup: number;
}

/**
 * How well each meter bars a given rhythm: the note values stay as written (`starts` in ticks,
 * first note at 0, and the last note's `finalDur`), only the downbeat is searched. Answers "which
 * barlines suit this score", where scoreMeters answers "which meter suits this take" (with the
 * note values re-read in each meter). Best first; −Infinity where the values do not fit the grid.
 */
export function scoreBarlines(
  notes: readonly TimedNote[],
  meters: readonly Meter[],
  starts: readonly number[],
  finalDur: number,
  o: Omit<DecodeOptions, 'meter'>,
): BarlineScore[] {
  const sorted = notes.slice().sort((a, b) => a.start - b.start);
  if (sorted.length === 0 || starts.length !== sorted.length) return meters.map((meter) => ({ meter, logProb: -Infinity, relative: 0, pickup: 0 }));
  // The take's timing noise: estimated once, in the first meter (it hardly depends on the meter).
  const timingScale = o.timingScale ?? bestStyle({ ...o, meter: meters[0] }, sorted).timingScale;
  const scored = meters.map((meter) => {
    let best = { meter, logProb: -Infinity, relative: 0, pickup: 0 };
    for (const m of buildModels({ ...o, meter, timingScale })) {
      const steps = starts.slice(1).map((s, i) => (s - starts[i]) / m.unit);
      const fin = finalDur / m.unit;
      const fits = (n: number) => Number.isInteger(n) && n >= 1 && n <= m.maxSteps;
      if (!steps.every(fits) || !fits(fin)) continue;
      for (const sc of scoreStarts(m, sorted, steps, fin)) {
        if (sc.logProb > best.logProb) best = { meter, logProb: sc.logProb, relative: 0, pickup: sc.j0 === 0 ? 0 : m.bar - sc.j0 * m.unit };
      }
    }
    return best;
  });
  const top = Math.max(...scored.map((s) => s.logProb));
  return scored.map((s) => ({ ...s, relative: s.logProb - top })).sort((a, b) => b.logProb - a.logProb);
}

/** The log probability of a reading split into the model's terms (for diagnosis). */
export interface ReadingTerms {
  start: number;
  tempoPreference: number;
  tempoWalk: number;
  onsetPrior: number;
  timing: number;
  lastNote: number;
  total: number;
  style: OnsetStyle;
  /** Per interval: the timing term and the onset-prior term, and the tempo used (qpm). */
  intervals: { timing: number; prior: number; qpm: number; z: number }[];
}

/** The terms in the style that explains the reading better (or the given one); `start` includes the style's prior. */
export function readingTerms(notes: readonly TimedNote[], o: DecodeOptions, firstPosition: number, starts: readonly number[], finalDur?: number, style?: OnsetStyle): ReadingTerms {
  const fin = (m: Model) => (finalDur === undefined ? undefined : finalDur / m.unit);
  const stepsOf = (m: Model) => starts.slice(1).map((s, i) => (s - starts[i]) / m.unit);
  const models = style ? [buildModel(o, style)] : buildModels(o);
  const scored = models.map((m) => ({ m, sc: scorePath(m, notes, firstPosition / m.unit, stepsOf(m), fin(m)) }));
  const { m, sc } = scored.reduce((a, b) => (b.sc.logProb > a.sc.logProb ? b : a));
  const steps = stepsOf(m);
  const j0 = firstPosition / m.unit;
  const S = m.maxSteps + 1;
  const t: ReadingTerms = { style: m.style, start: m.init[j0] + m.styleLog, tempoPreference: 0, tempoWalk: 0, onsetPrior: 0, timing: 0, lastNote: 0, total: sc.logProb, intervals: [] };
  for (const k of sc.k) t.tempoPreference += m.pref[k];
  let j = j0;
  for (let i = 1; i < notes.length; i++) {
    const n = steps[i - 1];
    const x = Math.max(0.01, notes[i].start - notes[i - 1].start);
    const k = sc.k[i];
    t.tempoWalk += m.walk[k - sc.k[i - 1] + m.W];
    const pr = m.prior[j * S + n];
    const mu = n * m.unit * m.spt[k];
    const em = emission(m, x, Math.log(x), k, n);
    const s = Math.sqrt(m.params.timingRel ** 2 + (m.params.timingFloorSec / mu) ** 2);
    t.onsetPrior += pr;
    t.timing += em;
    t.intervals.push({ timing: em, prior: pr, qpm: m.qpm[k], z: Math.log(x / mu) / s });
    j = (j + n) % m.J;
  }
  t.lastNote = sc.logProb - (t.start + t.tempoPreference + t.tempoWalk + t.onsetPrior + t.timing);
  return t;
}

/** Exposed for tests: the log probability of a given reading (first note's bar position and starts in ticks). */
export function readingLogProb(notes: readonly TimedNote[], o: DecodeOptions, firstPosition: number, starts: readonly number[], finalDur?: number): number {
  return readingTerms(notes, o, firstPosition, starts, finalDur).total;
}
