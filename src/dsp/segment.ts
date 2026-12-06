// Note segmentation as one global search (DECISIONS.md D18).
//
// The whole take is decoded at once into segments, each a REST or a NOTE on a semitone of the
// tuning-corrected grid, by minimising one cost (dynamic programming over frames, exact):
//
//   Σ rest frames   V_i                                   (voiced, tonal frames resist a rest)
// + Σ note frames   w_i · ρ(q_i − m)                      (pitch fit; capped in the attack/release)
// + Σ notes         P_note − κ·ℓ_b                        (note cost, less the onset evidence at b)
//                   (+ P_note · (1 − L / L_min) if shorter than the shortest note)
// with a same-pitch note→note boundary allowed only after a note of ≥ L_min, and κ = P_note / Θ,
// so a repeat pays nothing net exactly when its onset evidence ℓ_b reaches Θ (repeatEvidence).
//
// V_i is the frame's voicing log-odds (level above the adaptive threshold and clarity, both moved
// by the sensitivity), w_i the pitch weight (how voiced the frame is), q_i the frame pitch minus
// the tuning offset, ρ(d) = ln(1 + (d/σ)²) a Cauchy (robust) pitch misfit. In the first and last
// ~80 ms of a note each frame's misfit is capped at ρ(transitionCents), so scoops, glides into a
// note, overshoot and the fall-off at its end are absorbed by the note instead of becoming notes,
// while a sustained deviation (vibrato) still costs in full. ℓ is kept only at its local peaks.
// Tuning and segmentation alternate (up to 3 rounds); each note's semitone is then decided from
// its stable part with a soft key prior; each note gets a confidence from cost margins.
import { detectKey } from '../music/theory';
import { type DetectedNote, DEFAULT_DETECTION, type NoteDetectionOptions, type NoteDetectionResult, circularMean, levelThreshold } from './notes';
import { trackOnsets } from './onset';
import { type FrameTrack, frameTime, hzToMidi } from './pitch';

/** Why a note may be wrong (lowest-margin alternative). */
export type NoteDoubt = NonNullable<DetectedNote['doubt']>;

export interface SegmentedNote extends DetectedNote {
  /** 0 … 1: how much better this note is than its best alternative labelling. */
  confidence: number;
  /**
   * The best alternative: 'pitch' another semitone, 'merge' this note may be two notes,
   * 'split' it may belong to its neighbour, 'onset' it may not be a note at all (a glide, noise).
   */
  doubt: NoteDoubt;
}

export interface SegmentResult extends NoteDetectionResult {
  notes: SegmentedNote[];
  /** Diagnostics: notes whose semitone the key prior changed (start in seconds, from, to). */
  keyChanges: Array<{ start: number; from: number; to: number }>;
  /** Onset strength source. */
  onsets: 'audio' | 'track';
}

/** The cost's parameters. Each has a physical or musical meaning; see DECISIONS.md D18. */
export interface SegmentParams {
  /** σ of the robust pitch misfit: typical scatter of a held note's frames (cents). */
  pitchToleranceCents: number;
  /** Attack/release allowance: how long at each end of a note its pitch may wander freely (ms). */
  transitionMs: number;
  /** In the attack/release, a frame's misfit is capped at that of this deviation (cents). */
  transitionCents: number;
  /** Cost of one note (nats): about the evidence of a few frames clearly at another pitch. */
  noteCost: number;
  /** Onset evidence (onset units) a same-pitch re-articulation needs. */
  repeatEvidence: number;
  /** Level difference worth one nat of voicing evidence (dB). */
  voicingDb: number;
  /** Clarity difference worth one nat of voicing evidence. */
  voicingClarity: number;
  /** Most voicing evidence one frame can carry (nats). */
  voicingCap: number;
  /** Intonation scatter of a note around its semitone after tuning correction (cents). */
  intonationCents: number;
  /** Weight of the key prior (1 = Krumhansl profile as a log-prior). 0 turns it off. */
  keyPrior: number;
  /** Tuning ↔ segmentation rounds. */
  tuningRounds: number;
}

export const DEFAULT_SEGMENT: SegmentParams = {
  pitchToleranceCents: 25,
  transitionMs: 80,
  transitionCents: 50,
  noteCost: 8,
  repeatEvidence: 2,
  voicingDb: 6,
  voicingClarity: 0.1,
  voicingCap: 2,
  intonationCents: 30,
  keyPrior: 1,
  tuningRounds: 3,
};

export interface SegmentOptions extends Partial<NoteDetectionOptions> {
  params?: Partial<SegmentParams>;
  /** Onset strength per frame (onset units); default track.onset, else the track-only fallback. */
  onset?: Float32Array;
}

/** Drift smoothing of the tuning offset (seconds), as in detectNotes. */
const DRIFT_SIGMA_SEC = 5;

interface Seg {
  a: number;
  b: number;
  /** Semitone (grid index, tuning removed); NaN for a rest. */
  m: number;
}

export function segmentNotes(track: FrameTrack, options: SegmentOptions = {}): SegmentResult {
  const o = { ...DEFAULT_DETECTION, ...options };
  const P = { ...DEFAULT_SEGMENT, ...(options.params ?? {}) };
  const s = Math.min(1, Math.max(0, o.sensitivity));
  const n = track.length;
  const hopSec = track.hop / track.sampleRate;
  const contour = new Float32Array(n).fill(NaN);
  const onsetSource: 'audio' | 'track' = options.onset || track.onset ? 'audio' : 'track';
  if (n === 0) return { notes: [], tuningCents: 0, voicedRatio: 0, levelThresholdDb: -200, contour, keyChanges: [], onsets: onsetSource };

  // Frame evidence.
  const pitch = new Float64Array(n);
  for (let i = 0; i < n; i++) pitch[i] = track.f0[i] > 0 ? hzToMidi(track.f0[i], o.a4) : NaN;
  const thr = levelThreshold(track, s);
  const cMid = 0.815 - 0.1 * s;
  const V = new Float64Array(n);
  const w = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const lv = (track.db[i] - thr) / P.voicingDb;
    const cv = Number.isFinite(pitch[i]) ? (track.clarity[i] - cMid) / P.voicingClarity : -Infinity;
    // Voiced = loud enough AND periodic enough: the weaker of the two log-odds, capped.
    V[i] = clampAbs(Math.min(lv, cv), P.voicingCap);
    // Pitch weight: 1 for voiced frames, falling to 0 at the most unvoiced.
    w[i] = Number.isFinite(pitch[i]) ? Math.max(0, Math.min(1, 1 + V[i] / P.voicingCap)) : 0;
  }
  const rawOnset = options.onset ?? track.onset ?? trackOnsets(track);
  // Onset evidence at a frame: only at peaks of the onset strength (the largest within ±2 frames,
  // so one onset cannot support two boundaries), saturating at twice the repeat threshold.
  const ell = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const v = rawOnset[i] ?? 0;
    let peak = v > 0;
    for (let k = Math.max(0, i - 2); k <= Math.min(n - 1, i + 2) && peak; k++) {
      const u = rawOnset[k] ?? 0;
      if (u > v || (u === v && k < i)) peak = false;
    }
    ell[i] = peak ? Math.min(v, 2 * P.repeatEvidence) : 0;
  }

  const ctx: Ctx = {
    n,
    pitch,
    V,
    w,
    ell,
    sigma: P.pitchToleranceCents / 100,
    cap: rho(P.transitionCents / P.pitchToleranceCents, 1),
    A: Math.max(1, Math.round(P.transitionMs / 1000 / hopSec)),
    R: Math.max(1, Math.round(P.transitionMs / 1000 / hopSec)),
    Lmin: Math.max(1, Math.round(o.minNoteSec / hopSec)),
    noteCost: P.noteCost,
    repeat: P.repeatEvidence,
    kappa: P.noteCost / P.repeatEvidence,
    off: new Float64Array(n),
  };
  ctx.A = Math.max(ctx.A, ctx.Lmin);

  // Tuning ↔ segmentation.
  let offsets = initialOffsets(ctx, track, hopSec, o.followDrift);
  let segs: Seg[] = [];
  let states: Int8Array = new Int8Array(n);
  for (let round = 0; round < Math.max(1, P.tuningRounds); round++) {
    ctx.off = offsets;
    ({ segs, states } = decode(ctx));
    const next = noteOffsets(ctx, segs, states, track, hopSec, o.followDrift);
    let change = 0;
    for (let i = 0; i < n; i++) change = Math.max(change, Math.abs(next[i] - offsets[i]));
    offsets = next;
    if (change < 0.02) break;
  }
  ctx.off = offsets;

  // Note pitch from the stable part; semitone with a soft key prior.
  const noteSegs = segs.filter((g) => !Number.isNaN(g.m));
  const est = noteSegs.map((g) => stablePitch(ctx, g, states));
  const sInt = P.intonationCents / 100;
  const devs = noteSegs.map((g, k) => est[k] - offsetAt(ctx, g));
  let midis = devs.map((d) => Math.round(d));
  const keyChanges: Array<{ start: number; from: number; to: number }> = [];
  let keyCost: (m: number) => number = () => 0;
  if (P.keyPrior > 0 && noteSegs.length >= 4) {
    const confident = noteSegs.map((g, k) => ({ midi: midis[k], weight: (g.b - g.a) * hopSec, ok: Math.abs(devs[k] - midis[k]) < 0.3 })).filter((x) => x.ok);
    if (confident.length >= 4) {
      const key = detectKey(confident);
      keyCost = keyLogPrior(key.fifths, key.mode, P.keyPrior);
    }
  }
  const pitchMargins: number[] = [];
  midis = devs.map((d, k) => {
    const base = Math.round(d);
    let best = base;
    let bestS = Infinity;
    let second = Infinity;
    for (const c of [base - 1, base, base + 1]) {
      const sc = (d - c) ** 2 / (2 * sInt * sInt) + keyCost(c);
      if (sc < bestS) {
        second = bestS;
        bestS = sc;
        best = c;
      } else if (sc < second) second = sc;
    }
    pitchMargins.push(second - bestS);
    if (best !== base) keyChanges.push({ start: Math.max(0, frameTime(track, noteSegs[k].a) - hopSec / 2), from: base, to: best });
    return best;
  });
  for (let k = 0; k < noteSegs.length; k++) noteSegs[k].m = midis[k];

  // A semitone change can leave two touching notes on the same pitch without onset evidence:
  // they are one note.
  const final: Array<{ g: Seg; est: number; margin: number }> = [];
  for (let k = 0; k < noteSegs.length; k++) {
    const g = noteSegs[k];
    const last = final[final.length - 1];
    if (last && last.g.b === g.a && last.g.m === g.m && ctx.ell[g.a] < ctx.repeat) {
      const la = last.g.b - last.g.a;
      const lb = g.b - g.a;
      last.est = (last.est * la + est[k] * lb) / (la + lb);
      last.g = { ...last.g, b: g.b };
      last.margin = Math.min(last.margin, pitchMargins[k]);
      continue;
    }
    final.push({ g: { ...g }, est: est[k], margin: pitchMargins[k] });
  }

  // Confidence from cost margins.
  const notes: SegmentedNote[] = final.map(({ g, est: p, margin }, k) => {
    const prev = final[k - 1]?.g;
    const next = final[k + 1]?.g;
    const doubts: Array<[NoteDoubt, number]> = [['pitch', margin]];
    doubts.push(['merge', splitMargin(ctx, g)]);
    const joinPrev = prev && prev.b === g.a ? joinMargin(ctx, prev, g) : Infinity;
    const joinNext = next && g.b === next.a ? joinMargin(ctx, g, next) : Infinity;
    doubts.push(['split', Math.min(joinPrev, joinNext)]);
    doubts.push(['onset', dropMargin(ctx, g, prev, next)]);
    doubts.sort((x, y) => x[1] - y[1]);
    const [doubt, d] = doubts[0];
    const off = offsetAt(ctx, g);
    for (let i = g.a; i < g.b; i++) if (Number.isFinite(pitch[i])) contour[i] = pitch[i];
    return {
      start: Math.max(0, frameTime(track, g.a) - hopSec / 2),
      end: frameTime(track, g.b - 1) + hopSec / 2,
      pitch: p,
      midi: g.m,
      cents: Math.round((p - off - g.m) * 100),
      clarity: mean(track.clarity, g.a, g.b),
      db: mean(track.db, g.a, g.b),
      confidence: Math.max(0, Math.min(1, 1 - Math.exp(-Math.max(0, d) / CONFIDENCE_SCALE))),
      doubt,
    };
  });

  let voiced = 0;
  for (const g of final) voiced += g.g.b - g.g.a;
  const wsum = final.reduce((acc, x) => acc + (x.g.b - x.g.a), 0);
  let globalOff = 0;
  if (wsum > 0) globalOff = circularMean(final.map((x) => offsetAt(ctx, x.g)), final.map((x) => x.g.b - x.g.a));
  return {
    notes,
    tuningCents: Math.round(globalOff * 100),
    voicedRatio: voiced / n,
    levelThresholdDb: thr,
    contour,
    keyChanges,
    onsets: onsetSource,
  };
}

/** Margin (nats) at which a note's confidence is 1 − 1/e ≈ 0.63. */
export const CONFIDENCE_SCALE = 3;

// ---------------------------------------------------------------------------------------------
// The decoder

interface Ctx {
  n: number;
  pitch: Float64Array;
  V: Float64Array;
  w: Float64Array;
  ell: Float64Array;
  sigma: number;
  /** Misfit cap per frame in the attack/release (times the frame's pitch weight). */
  cap: number;
  /** Attack and release allowance in frames. */
  A: number;
  R: number;
  /** Shortest note without extra cost, frames. */
  Lmin: number;
  noteCost: number;
  repeat: number;
  /** Nats per onset unit: Θ onset units pay for one note start. */
  kappa: number;
  /** Tuning offset per frame (semitones). */
  off: Float64Array;
}

const STATE_REST = -1;
/** Per-frame state codes in a note: attack 0, sustain 1, release 2. */
const ST_ATTACK = 0;
const ST_SUSTAIN = 1;
const ST_RELEASE = 2;

function rho(d: number, sigma: number): number {
  const x = d / sigma;
  return Math.log(1 + x * x);
}

/**
 * Cost of a note starting at frame i: the note cost minus its onset evidence. Only a same-pitch
 * repeat can be paid for by onset evidence beyond that (it has nothing else to win against a
 * held note); after a rest or a pitch change an onset makes a start cheaper but never pays for a
 * note by itself, or unvoiced sound at a level rise would become a note.
 */
const startCost = (c: Ctx, i: number, repeat = false) => {
  const v = c.noteCost - c.kappa * c.ell[i];
  return repeat ? v : Math.max(0, v);
};
const shortPen = (c: Ctx, len: number) => (len < c.Lmin ? c.noteCost * (1 - len / c.Lmin) : 0);

/** Exact Viterbi over REST and NOTE(m, phase) states. */
function decode(c: Ctx): { segs: Seg[]; states: Int8Array } {
  const { n, A, R } = c;
  // Semitone range of the voiced frames.
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < n; i++) {
    if (c.w[i] <= 0) continue;
    const q = c.pitch[i] - c.off[i];
    lo = Math.min(lo, q);
    hi = Math.max(hi, q);
  }
  if (!Number.isFinite(lo)) return { segs: [{ a: 0, b: n, m: NaN }], states: new Int8Array(n).fill(STATE_REST) };
  const m0 = Math.round(lo) - 1;
  const M = Math.round(hi) + 1 - m0 + 1;
  const K = A + 1 + R; // attack 0..A−1, sustain A, release A+1 … A+R
  const S = M * K;
  let prev = new Float64Array(S).fill(Infinity);
  let cur = new Float64Array(S).fill(Infinity);
  let restPrev = 0;
  const bpStart = new Int32Array(n * M); // origin of attack 0: −1 rest, else state index at i−1
  const bpSus = new Uint8Array(n * M); // sustain from: 0 sustain, 1 last attack
  const bpRel = new Uint8Array(n * M); // release 0 from: 0 sustain, 1 last attack
  const bpRest = new Int32Array(n);
  const r = new Float64Array(M);
  const exitBest = new Float64Array(M);
  const exitArg = new Int32Array(M);
  // The same for notes at least L_min long (a repeat can only follow those).
  const exitLong = new Float64Array(M);
  const exitLongArg = new Int32Array(M);

  for (let i = 0; i < n; i++) {
    // Pitch misfit per semitone.
    const q = c.pitch[i] - c.off[i];
    for (let j = 0; j < M; j++) r[j] = c.w[i] > 0 ? c.w[i] * rho(q - (m0 + j), c.sigma) : 0;
    // Best way to have ended a note at frame i − 1, per semitone.
    let b1 = Infinity;
    let j1 = -1;
    let b2 = Infinity;
    let j2 = -1;
    for (let j = 0; j < M; j++) {
      let e = Infinity;
      let arg = -1;
      let eL = Infinity;
      let argL = -1;
      if (i > 0) {
        const base = j * K;
        for (let k = 0; k < K; k++) {
          const v = prev[base + k] + (k < A ? shortPen(c, k + 1) : 0);
          if (v < e) {
            e = v;
            arg = base + k;
          }
          if (k >= c.Lmin - 1 && v < eL) {
            eL = v;
            argL = base + k;
          }
        }
      }
      exitBest[j] = e;
      exitArg[j] = arg;
      exitLong[j] = eL;
      exitLongArg[j] = argL;
      if (e < b1) {
        b2 = b1;
        j2 = j1;
        b1 = e;
        j1 = j;
      } else if (e < b2) {
        b2 = e;
        j2 = j;
      }
    }
    // REST.
    let restCost = restPrev;
    let restFrom = -1;
    if (i > 0 && b1 < restCost) {
      restCost = b1;
      restFrom = exitArg[j1];
    }
    const restNow = (i === 0 ? 0 : restCost) + c.V[i];
    bpRest[i] = i === 0 ? -1 : restFrom;
    const sc = startCost(c, i);
    const scRepeat = startCost(c, i, true);
    const startFromRest = (i === 0 ? 0 : restPrev) + sc;
    for (let j = 0; j < M; j++) {
      const base = j * K;
      // Attack 0: a new note.
      let best = startFromRest;
      let from = -1;
      if (i > 0) {
        // From the best note on another semitone, or a repeat of this one, which may only follow
        // a note of at least L_min (its start cost needs the onset evidence ℓ ≥ Θ to pay off).
        let v = (j1 !== j ? b1 : b2) + sc;
        let arg = j1 !== j ? (j1 >= 0 ? exitArg[j1] : -1) : j2 >= 0 ? exitArg[j2] : -1;
        const rep = exitLong[j] + scRepeat;
        if (exitLongArg[j] >= 0 && rep < v) {
          v = rep;
          arg = exitLongArg[j];
        }
        if (arg >= 0 && v < best) {
          best = v;
          from = arg;
        }
      }
      const rt = Math.min(r[j], c.cap * c.w[i]);
      cur[base] = best + rt;
      bpStart[i * M + j] = from;
      // Attack 1 … A−1.
      for (let t = 1; t < A; t++) cur[base + t] = prev[base + t - 1] + rt;
      // Sustain.
      const fromSus = prev[base + A];
      const fromAtt = prev[base + A - 1];
      const enter = Math.min(fromSus, fromAtt);
      bpSus[i * M + j] = fromAtt < fromSus ? 1 : 0;
      cur[base + A] = enter + r[j];
      // Release 0 … R−1.
      bpRel[i * M + j] = fromAtt < fromSus ? 1 : 0;
      cur[base + A + 1] = enter + rt;
      for (let t = 1; t < R; t++) cur[base + A + 1 + t] = prev[base + A + t] + rt;
    }
    if (i === 0) for (let k = 0; k < S; k++) if (k % K !== 0) cur[k] = Infinity;
    restPrev = restNow;
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }

  // Final state.
  let bestEnd = restPrev;
  let state = STATE_REST;
  for (let j = 0; j < M; j++) {
    for (let k = 0; k < K; k++) {
      const v = prev[j * K + k] + (k < A ? shortPen(c, k + 1) : 0);
      if (v < bestEnd) {
        bestEnd = v;
        state = j * K + k;
      }
    }
  }
  // Backtrack.
  const lab = new Int32Array(n); // semitone index or −1
  const states = new Int8Array(n);
  for (let i = n - 1; i >= 0; i--) {
    if (state === STATE_REST) {
      lab[i] = -1;
      states[i] = STATE_REST;
      state = bpRest[i];
      continue;
    }
    const j = Math.floor(state / K);
    const k = state % K;
    lab[i] = j;
    if (k < A) {
      states[i] = ST_ATTACK;
      if (k === 0) {
        state = bpStart[i * M + j];
        // Mark a new note even if the previous one is on the same semitone.
        lab[i] = j + (1 << 20);
      } else state = state - 1;
    } else if (k === A) {
      states[i] = ST_SUSTAIN;
      state = bpSus[i * M + j] ? j * K + A - 1 : j * K + A;
    } else {
      states[i] = ST_RELEASE;
      if (k === A + 1) state = bpRel[i * M + j] ? j * K + A - 1 : j * K + A;
      else state = state - 1;
    }
  }
  const segs: Seg[] = [];
  for (let i = 0; i < n; ) {
    let j = i + 1;
    const li = lab[i] >= 1 << 20 ? lab[i] - (1 << 20) : lab[i];
    while (j < n && lab[j] === li && lab[j] < 1 << 20) j++;
    segs.push({ a: i, b: j, m: li < 0 ? NaN : m0 + li });
    i = j;
  }
  return { segs, states };
}

// ---------------------------------------------------------------------------------------------
// Segment costs (the decoder's cost for one segment), for the confidence margins

/** Cost of frames [a, b) as one note on semitone m, best release length, without its start. */
function noteCost(c: Ctx, a: number, b: number, m: number): number {
  const L = b - a;
  let base = 0;
  const rr = new Float64Array(L);
  const rt = new Float64Array(L);
  for (let i = a; i < b; i++) {
    rr[i - a] = c.w[i] > 0 ? c.w[i] * rho(c.pitch[i] - c.off[i] - m, c.sigma) : 0;
    rt[i - a] = Math.min(rr[i - a], c.cap * c.w[i]);
  }
  if (L <= c.A) {
    for (let t = 0; t < L; t++) base += rt[t];
    return base + shortPen(c, L);
  }
  for (let t = 0; t < c.A; t++) base += rt[t];
  let sus = 0;
  for (let t = c.A; t < L; t++) sus += rr[t];
  // Release of up to R frames at the end: each frame saves rr − rt.
  let best = sus;
  let v = sus;
  for (let len = 1; len <= Math.min(c.R, L - c.A); len++) {
    v -= rr[L - len] - rt[L - len];
    best = Math.min(best, v);
  }
  return base + best;
}

/** Best semitone for a note on frames [a, b) (around m): cost and label. */
function bestNote(c: Ctx, a: number, b: number, m: number): { cost: number; m: number } {
  let best = { cost: Infinity, m };
  for (const x of [m - 1, m, m + 1]) {
    const v = noteCost(c, a, b, x);
    if (v < best.cost) best = { cost: v, m: x };
  }
  return best;
}

function restCost(c: Ctx, a: number, b: number): number {
  let v = 0;
  for (let i = a; i < b; i++) v += c.V[i];
  return v;
}

/** How much worse the note gets as one note with its neighbour (no boundary). */
function joinMargin(c: Ctx, x: Seg, y: Seg): number {
  const sep = noteCost(c, x.a, x.b, x.m) + noteCost(c, y.a, y.b, y.m) + startCost(c, y.a, x.m === y.m);
  const joined = Math.min(bestNote(c, x.a, y.b, x.m).cost, bestNote(c, x.a, y.b, y.m).cost);
  return joined - sep;
}

/** How much worse the note gets as two notes (best inner boundary). */
function splitMargin(c: Ctx, g: Seg): number {
  const whole = noteCost(c, g.a, g.b, g.m);
  let best = Infinity;
  const minLen = Math.max(2, Math.round(c.Lmin / 2));
  for (let k = g.a + minLen; k <= g.b - minLen; k++) {
    for (const ml of [g.m - 1, g.m, g.m + 1]) {
      const left = noteCost(c, g.a, k, ml);
      for (const mr of [g.m - 1, g.m, g.m + 1]) {
        if (ml === mr && k - g.a < c.Lmin) continue;
        const v = left + noteCost(c, k, g.b, mr) + startCost(c, k, ml === mr);
        if (v - whole < best) best = v - whole;
      }
    }
  }
  return best;
}

/** How much worse without this note: its frames a rest, or given to a touching neighbour. */
function dropMargin(c: Ctx, g: Seg, prev?: Seg, next?: Seg): number {
  const touchPrev = !!prev && prev.b === g.a;
  const own = noteCost(c, g.a, g.b, g.m) + startCost(c, g.a, touchPrev && prev!.m === g.m);
  let best = restCost(c, g.a, g.b) - own;
  if (touchPrev) best = Math.min(best, noteCost(c, prev!.a, g.b, prev!.m) - noteCost(c, prev!.a, prev!.b, prev!.m) - own);
  if (next && g.b === next.a) {
    const moved =
      noteCost(c, g.a, next.b, next.m) + startCost(c, g.a, touchPrev && prev!.m === next.m) - noteCost(c, next.a, next.b, next.m) - startCost(c, next.a, g.m === next.m);
    best = Math.min(best, moved - own);
  }
  return best;
}

// ---------------------------------------------------------------------------------------------
// Tuning

const wrapHalf = (x: number) => x - Math.round(x);

function offsetAt(c: Ctx, g: Seg): number {
  return c.off[Math.min(c.n - 1, (g.a + g.b) >> 1)];
}

/** First estimate: circular mean of the deviations of held, voiced frames from the grid. */
function initialOffsets(c: Ctx, track: FrameTrack, hopSec: number, followDrift: boolean): Float64Array {
  // Pitch averaged over ±90 ms (about one vibrato cycle: a vibrato's frames crowd at its
  // extremes, which a circular mean of single frames would mistake for two tunings), where the
  // whole window is voiced and spans less than a semitone (one held note).
  const devs: number[] = [];
  const ws: number[] = [];
  const at: number[] = [];
  const h = Math.max(1, Math.round(0.09 / hopSec));
  for (let i = h; i < c.n - h; i += 2) {
    let sum = 0;
    let lo = Infinity;
    let hi = -Infinity;
    let ok = true;
    for (let k = i - h; k <= i + h && ok; k++) {
      if (!(c.w[k] > 0.5)) ok = false;
      sum += c.pitch[k];
      lo = Math.min(lo, c.pitch[k]);
      hi = Math.max(hi, c.pitch[k]);
    }
    if (!ok || hi - lo > 1) continue;
    const m = sum / (2 * h + 1);
    devs.push(m - Math.round(m));
    ws.push(1);
    at.push(frameTime(track, i));
  }
  return offsetCurve(c.n, track, devs, ws, at, followDrift, hopSec);
}

/** Re-estimate from the notes: their stable-part pitch against their semitone. */
function noteOffsets(c: Ctx, segs: Seg[], states: Int8Array, track: FrameTrack, hopSec: number, followDrift: boolean): Float64Array {
  const devs: number[] = [];
  const ws: number[] = [];
  const at: number[] = [];
  for (const g of segs) {
    if (Number.isNaN(g.m)) continue;
    const p = stablePitch(c, g, states);
    if (!Number.isFinite(p)) continue;
    devs.push(p - Math.round(p));
    let wsum = 0;
    for (let i = g.a; i < g.b; i++) wsum += c.w[i];
    ws.push(wsum * hopSec);
    at.push(frameTime(track, (g.a + g.b) / 2));
  }
  if (devs.length === 0) return c.off;
  return offsetCurve(c.n, track, devs, ws, at, followDrift, hopSec);
}

/** Global circular mean, then (optionally) a local one (σ = 5 s) unwrapped in time. */
function offsetCurve(n: number, track: FrameTrack, devs: number[], ws: number[], at: number[], followDrift: boolean, hopSec: number): Float64Array {
  const out = new Float64Array(n);
  if (devs.length === 0) return out;
  const g = circularMean(devs, ws);
  if (!followDrift) return out.fill(g);
  // Local offsets on a 0.5 s grid, unwrapped, then interpolated per frame.
  const step = Math.max(1, Math.round(0.5 / hopSec));
  const knots: number[] = [];
  let prevOff = g;
  for (let i = 0; i < n; i += step) {
    const t = frameTime(track, i);
    const wl = ws.map((wj, j) => wj * Math.exp(-((at[j] - t) ** 2) / (2 * DRIFT_SIGMA_SEC * DRIFT_SIGMA_SEC)));
    const local = circularMean(devs, wl);
    const sum = wl.reduce((x, y) => x + y, 0);
    let off = g + (sum / (sum + 0.3)) * wrapHalf(local - g);
    off = prevOff + wrapHalf(off - prevOff);
    knots.push(off);
    prevOff = off;
  }
  for (let i = 0; i < n; i++) {
    const u = i / step;
    const k = Math.min(knots.length - 1, Math.floor(u));
    const k2 = Math.min(knots.length - 1, k + 1);
    const f = u - k;
    out[i] = knots[k] * (1 - f) + knots[k2] * f;
  }
  return out;
}

/** Weighted median pitch of the note's sustain frames (all frames, λ-weighted, if none). */
function stablePitch(c: Ctx, g: Seg, states: Int8Array): number {
  const vals: number[] = [];
  const ws: number[] = [];
  for (let i = g.a; i < g.b; i++) {
    if (states[i] === ST_SUSTAIN && c.w[i] > 0) {
      vals.push(c.pitch[i]);
      ws.push(c.w[i]);
    }
  }
  if (vals.length < 3) {
    vals.length = 0;
    ws.length = 0;
    const L = g.b - g.a;
    for (let i = g.a; i < g.b; i++) {
      if (c.w[i] <= 0) continue;
      const t = i - g.a;
      const middle = t >= Math.min(c.A, L / 4) && L - t > Math.min(c.R, L / 4);
      vals.push(c.pitch[i]);
      ws.push(c.w[i] * (middle ? 1 : 0.1));
    }
  }
  if (vals.length === 0) {
    return g.m + c.off[Math.min(c.n - 1, (g.a + g.b) >> 1)];
  }
  return weightedMedian(vals, ws);
}

function weightedMedian(values: number[], weights: number[]): number {
  const idx = values.map((_, i) => i).sort((x, y) => values[x] - values[y]);
  let total = 0;
  for (const x of weights) total += x;
  let acc = 0;
  for (const i of idx) {
    acc += weights[i];
    if (acc >= total / 2) return values[i];
  }
  return values[idx[idx.length - 1]];
}

// Krumhansl–Kessler profiles (as in src/music/theory.ts).
const KK_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const KK_MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

/** −weight · ln(profile share) of a semitone's pitch class in a key. */
function keyLogPrior(fifths: number, mode: 'major' | 'minor', weight: number): (m: number) => number {
  const q = mode === 'major' ? fifths : fifths + 3;
  const tonic = (((q * 7) % 12) + 12) % 12;
  const prof = mode === 'major' ? KK_MAJOR : KK_MINOR;
  const sum = prof.reduce((x, y) => x + y, 0);
  return (m: number) => -weight * Math.log(prof[(((m - tonic) % 12) + 12) % 12] / sum);
}

function clampAbs(x: number, cap: number): number {
  return x > cap ? cap : x < -cap ? -cap : x;
}

function mean(a: Float32Array, from: number, to: number): number {
  let s = 0;
  for (let i = from; i < to; i++) s += a[i];
  return to > from ? s / (to - from) : 0;
}
