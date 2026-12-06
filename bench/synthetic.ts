// The synthetic groups: melodies made by scripts/whistle-synth.mjs, with a known score.
// `synthetic`: random melodies, same generator and seeds as the old survey in tests/stress.test.ts
// (its first N melodies), so numbers stay comparable with it; a check that the harness works.
// `synth-whistle-hard` / `synth-hum-hard` (below): metred melodies with the synthesiser's realism
// features, to measure pitch-tracker changes before real clips exist.
import { DEFAULT_DETECTION, type DetectedNote } from '../src/dsp/notes';
import { autoOctaveShift } from '../src/music/quantize';
import { type Score, type ScoreNote, SIXTEENTH, TPQ } from '../src/music/score';
import { detectKey } from '../src/music/theory';
import { type SynthNote, rng, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';
import type { BenchItem } from './run';

export const SYNTH_SAMPLE_RATE = 48000;
export const SYNTH_COUNT = 24;

/**
 * Melody `seed` of the survey: 16 notes, steps up to ±3 semitones within MIDI 66–98, lengths from
 * a sixteenth to a half note, tempo 70–150 qpm, legato 75–95%, ±15 ms timing jitter, vibrato,
 * glides, breath noise, detuning and drift.
 */
export function syntheticItem(seed: number): BenchItem {
  const SR = SYNTH_SAMPLE_RATE;
  const r = rng(seed * 13);
  const melody: Array<[number, number]> = [];
  let m = 72 + Math.floor(r() * 20);
  for (let i = 0; i < 16; i++) {
    m += Math.round((r() - 0.5) * 7);
    m = Math.max(66, Math.min(98, m));
    const beats = [0.5, 0.5, 1, 1, 1, 1.5, 2, 0.25][Math.floor(r() * 8)];
    melody.push([m, beats]);
  }
  const qpm = 70 + r() * 80;
  const notes = timeMelody(melody, { qpm, legato: 0.75 + r() * 0.2, jitterSec: 0.015, seed });
  const samples = synthWhistle({
    notes,
    sampleRate: SR,
    detuneCents: (r() - 0.5) * 80,
    vibratoCents: 10 + r() * 35,
    noiseDb: -30 + r() * 14,
    seed,
    driftCents: (r() - 0.5) * 50,
    glideSec: 0.02 + r() * 0.05,
  });

  // The score the owner would write: legato note values from the beats, 4/4 starting on a
  // downbeat, the true tempo, in the octave the app would put it on the staff.
  const octave = 12 * autoOctaveShift(melody.map(([midi]) => midi));
  let t = 0;
  const scoreNotes = melody.map(([midi, beats], i) => {
    const n = { id: i + 1, midi: midi + octave, start: t, dur: beats * TPQ };
    t += beats * TPQ;
    return n;
  });
  const truth: Score = {
    qpm: Math.round(qpm),
    meter: { num: 4, den: 4 },
    key: detectKey(scoreNotes.map((n) => ({ midi: n.midi, weight: n.dur }))),
    pickup: 0,
    notes: scoreNotes,
    nextId: scoreNotes.length + 1,
  };
  return {
    id: `synth-${String(seed).padStart(2, '0')}`,
    name: `synthetic #${seed} (${Math.round(qpm)} qpm)`,
    source: 'synthetic',
    inputType: 'whistle',
    truth,
    // Random note lengths have no metre: wherever the app puts the barlines is as good as 4/4
    // from the first note, so bar positions are not judged here.
    judgeBarPosition: false,
    input: {
      samples,
      sampleRate: SR,
      detection: { ...DEFAULT_DETECTION },
      rhythm: { grid: 3, meter: truth.meter, mode: 'free' },
      oracleNotes: performedNotes(notes),
    },
  };
}

/** The synthesiser's notes as a perfect note detector would report them (oracle pipelines). */
function performedNotes(notes: readonly SynthNote[]): DetectedNote[] {
  return notes.map((n) => ({ start: n.start, end: n.start + n.dur, pitch: n.midi, midi: n.midi, cents: 0, clarity: 1, db: -20 }));
}

export function syntheticItems(count = SYNTH_COUNT): BenchItem[] {
  return Array.from({ length: count }, (_, i) => syntheticItem(i + 1));
}

// ---------------------------------------------------------------------------------------------
// Hard synthetic groups: synth-whistle-hard and synth-hum-hard
//
// Melodies with a metre (4/4 or 3/4, sometimes a pickup), bar-aligned rhythms from sixteenths to
// whole notes, rests, runs of repeated notes, stepwise motion with semitones and leaps up to an
// octave; played with human timing (onset jitter, tempo drift, early/late note ends) and rendered
// with the synthesiser's realism features, drawn per take so some takes are easy and some nasty.
//
// Truth rules (what a careful listener would write):
// - pitches are the intended semitones; detuning (≤ ±40 cents) and drift (≤ ±30 cents over the
//   take) are absorbed by the transposition-invariant scoring and the detector's tuning estimate;
// - rhythm is the intended rhythm in ticks at the nominal tempo and metre, notes at their written
//   lengths (detached notes are not shortened in the truth; rests are written rests of at least an
//   eighth);
// - two equal pitches in a row are two notes only if they are audibly re-articulated: either a
//   silence of at least MIN_REPEAT_GAP_SEC, or a level dip of at least 10 dB lasting at least 30 ms
//   (the synthesiser's dips.minRepeatDb / minRepeatSec). An equal pitch is never slurred.
// - every note sounds at least MIN_SOUNDING_SEC.

export const HARD_COUNT = 24;
export const MIN_REPEAT_GAP_SEC = 0.04;
export const MIN_SOUNDING_SEC = 0.07;

export type HardVoice = 'whistle' | 'hum';

type Articulation = 'slur' | 'tongue' | 'gap';

/** One written event: a note (midi > 0) or a rest, in sixteenths. */
interface HardEvent {
  midi: number;
  len: number;
  /** How the note joins the previous note when there is no rest between them. */
  art: Articulation;
}

export interface HardTake {
  voice: HardVoice;
  seed: number;
  meter: { num: number; den: number };
  /** In sixteenths. */
  pickup: number;
  qpm: number;
  events: HardEvent[];
  notes: SynthNote[];
  synth: Omit<SynthOptions, 'notes'>;
  truth: Score;
  /** Short description of the drawn conditions, for listings. */
  info: Record<string, number | string>;
}

type SynthOptions = Parameters<typeof synthWhistle>[0];

const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 11], // harmonic minor: a semitone below the tonic
};

function weighted<T>(r: () => number, items: Array<[T, number]>): T {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let x = r() * total;
  for (const [v, w] of items) if ((x -= w) < 0) return v;
  return items[items.length - 1][0];
}

function gaussian(r: () => number): number {
  return Math.sqrt(-2 * Math.log(Math.max(1e-12, r()))) * Math.cos(2 * Math.PI * r());
}

/** Rhythm in sixteenths: an optional pickup, then whole bars; true marks a rest. */
function hardRhythm(r: () => number, beatsPerBar: number, targetNotes: number): { pickup: number; cells: Array<[number, boolean]> } {
  const cells: Array<[number, boolean]> = [];
  let pickup = 0;
  if (r() < 0.35) {
    const p = weighted(r, [[[4], 2], [[2], 1], [[2, 2], 1]] as Array<[number[], number]>);
    for (const x of p) cells.push([x, false]);
    pickup = p.reduce((a, b) => a + b, 0);
  }
  const notes = () => cells.filter(([, rest]) => !rest).length;
  for (let bar = 0; notes() < targetNotes - 1 || bar < 2; bar++) {
    let beat = 0;
    const phraseEnd = bar % 2 === 1;
    while (beat < beatsPerBar) {
      const left = beatsPerBar - beat;
      const options: Array<[number[], number]> = [
        [[4], 3],
        [[2, 2], 3.5],
        [[3, 1], 1],
        [[1, 1, 2], 0.7],
        [[2, 1, 1], 0.7],
        [[1, 1, 1, 1], 0.6],
      ];
      if (left >= 2) options.push([[8], 1.2], [[6, 2], 1.2]);
      if (left >= 3 && beatsPerBar === 3 && beat === 0) options.push([[12], 0.4]);
      const cell = weighted(r, options);
      const lastInBar = beat + cell.reduce((a, b) => a + b, 0) / 4 >= beatsPerBar;
      const restHere = (phraseEnd && lastInBar && r() < 0.4) || r() < 0.04;
      cell.forEach((x, k) => {
        if (restHere && k === cell.length - 1 && x >= 2 && cell.length > 1) cells.push([x, true]);
        else if (restHere && cell.length === 1 && x === 4 && lastInBar) {
          cells.push([2, false], [2, true]);
        } else cells.push([x, false]);
      });
      beat += cell.reduce((a, b) => a + b, 0) / 4;
    }
  }
  // Final bar: a long note (or a quarter and a long note) ending on the barline.
  const bar16 = beatsPerBar * 4;
  if (r() < 0.5) cells.push([bar16, false]);
  else cells.push([4, false], [bar16 - 4, false]);
  // No two rests in a row (merge them) and never a rest first.
  const out: Array<[number, boolean]> = [];
  for (const c of cells) {
    const last = out[out.length - 1];
    if (c[1] && last?.[1]) last[0] += c[0];
    else if (!(c[1] && out.length === 0)) out.push([c[0], c[1]]);
  }
  return { pickup, cells: out };
}

/** Pitches on a scale: repeats, steps (incl. semitones), skips and leaps up to an octave. */
function hardPitches(r: () => number, count: number, voice: HardVoice): number[] {
  const scale = r() < 0.7 ? SCALES.major : SCALES.minor;
  const [lo, hi, tLo, tHi] = voice === 'whistle' ? [72, 98, 74, 84] : [45, 69, 48, 56];
  const tonic = tLo + Math.floor(r() * (tHi - tLo + 1));
  const midiOf = (deg: number) => tonic + 12 * Math.floor(deg / 7) + scale[((deg % 7) + 7) % 7];
  let deg = Math.floor(r() * 5);
  const out: number[] = [];
  let run = 1;
  for (let i = 0; i < count; i++) {
    if (i > 0) {
      const move = weighted(r, [['repeat', run < 4 ? 0.2 : 0], ['step', 0.5], ['skip', 0.17], ['leap', 0.13]] as Array<[string, number]>);
      let d = 0;
      if (move === 'step') d = 1;
      else if (move === 'skip') d = 2;
      else if (move === 'leap') d = 3 + Math.floor(r() * 5); // up to 7 degrees = an octave
      let dir = r() < 0.5 ? -1 : 1;
      if (midiOf(deg + dir * d) > hi || midiOf(deg + dir * d) < lo) dir = -dir;
      if (midiOf(deg + dir * d) <= hi && midiOf(deg + dir * d) >= lo) deg += dir * d;
      run = midiOf(deg) === out[out.length - 1] ? run + 1 : 1;
    }
    out.push(midiOf(deg));
  }
  return out;
}

/** The written melody, its human performance and the synthesiser settings of one hard take. */
export function hardTake(voice: HardVoice, seed: number): HardTake {
  const SR = SYNTH_SAMPLE_RATE;
  const r = rng((voice === 'whistle' ? 1000 : 2000) + seed * 7919);
  const beatsPerBar = r() < 0.7 ? 4 : 3;
  const meter = { num: beatsPerBar, den: 4 };
  const targetNotes = 16 + Math.floor(r() * 9);
  const { pickup, cells } = hardRhythm(r, beatsPerBar, targetNotes);
  const pitches = hardPitches(r, cells.filter(([, rest]) => !rest).length, voice);
  const legatoStyle = voice === 'hum' ? 0.3 + 0.6 * r() : 0.6 * r();
  let k = 0;
  const events: HardEvent[] = cells.map(([len, rest], i) => {
    if (rest) return { midi: 0, len, art: 'gap' };
    const midi = pitches[k++];
    const prev = cells[i - 1];
    const prevMidi = prev && !prev[1] ? pitches[k - 2] : null;
    let art: Articulation = 'gap';
    if (prevMidi === midi) art = r() < 0.55 ? 'tongue' : 'gap';
    else if (prevMidi !== null) art = weighted(r, [['slur', 0.2 + 0.5 * legatoStyle], ['tongue', 0.3], ['gap', 0.5 - 0.4 * legatoStyle]] as Array<[Articulation, number]>);
    return { midi, len, art };
  });

  // Human timing: tempo drift (a ramp or an arch of ±5–8 %), onset jitter, early/late note ends.
  const qpm = voice === 'whistle' ? 72 + 60 * r() : 66 + 54 * r();
  const driftAmt = (r() < 0.5 ? -1 : 1) * (0.05 + 0.03 * r());
  const arch = r() < 0.5;
  const jitterSec = 0.015 + 0.015 * r();
  const total16 = events.reduce((s, e) => s + e.len, 0);
  const startSec = 0.4 + 0.4 * r();
  const timeAt: number[] = [startSec]; // seconds at each sixteenth
  for (let x = 0; x < total16; x++) {
    const u = (x + 0.5) / total16;
    const rel = 1 + driftAmt * (arch ? Math.sin(Math.PI * u) : u);
    timeAt.push(timeAt[x] + 60 / (qpm * rel) / 4);
  }
  let pos = 0;
  const written = events.map((e) => {
    const at = pos;
    pos += e.len;
    return { ...e, at };
  });
  const notes: SynthNote[] = [];
  let prevOnset = -Infinity;
  let prevNominal = 0;
  for (const e of written) {
    if (e.midi <= 0) continue;
    const nominal = timeAt[e.at];
    let onset = nominal + jitterSec * Math.max(-2, Math.min(2, gaussian(r)));
    // Jitter never squeezes an interval below 70 % of its nominal length.
    onset = Math.max(onset, prevOnset + 0.7 * (nominal - prevNominal));
    prevOnset = onset;
    prevNominal = nominal;
    notes.push({ midi: e.midi, start: onset, dur: timeAt[e.at + e.len] - nominal, tongued: e.art === 'tongue' });
  }
  // Ends: joined notes run into the next onset; detached ones stop 40–120 ms early; notes before a
  // rest (and the last one) end a little early or late.
  let n = 0;
  written.forEach((e, i) => {
    if (e.midi <= 0) return;
    const note = notes[n];
    const next = written[i + 1];
    const nextNote = notes[n + 1];
    n++;
    if (next && next.midi > 0) {
      const ioi = nextNote.start - note.start;
      let art = next.art;
      // Too short to detach audibly: tongue it instead (keeps a repeat a repeat).
      if (art === 'gap' && ioi < MIN_SOUNDING_SEC + MIN_REPEAT_GAP_SEC + 0.01) art = 'tongue';
      next.art = art;
      nextNote.tongued = art === 'tongue';
      if (art === 'gap') {
        const gap = Math.max(MIN_REPEAT_GAP_SEC, Math.min(0.04 + 0.08 * r(), 0.4 * ioi));
        note.dur = Math.max(MIN_SOUNDING_SEC, ioi - gap);
      } else note.dur = ioi;
    } else {
      const writtenEnd = timeAt[e.at + e.len] - note.start;
      let dur = writtenEnd * (0.8 + 0.2 * r()) + 0.02 * gaussian(r);
      if (nextNote) dur = Math.min(dur, nextNote.start - note.start - 0.12);
      note.dur = Math.max(MIN_SOUNDING_SEC, dur);
    }
  });

  // Conditions, from easy to nasty. `u` is the take's overall difficulty.
  const u = r();
  const hum = voice === 'hum';
  const reverb = r() < 0.55 ? { rt60: 0.2 + 0.8 * r(), wet: 0.1 + 0.6 * u * r() + 0.1 * r() } : undefined;
  const snrDb = 40 - 30 * u * (0.5 + 0.5 * r());
  const mains = r() < 0.25 ? -35 + 15 * r() : undefined;
  const toneOn = r() < 0.15;
  const toneDb = -35 + 10 * r();
  const toneHz = hum ? 200 + 300 * r() : 800 + 2200 * r();
  const rumble = r() < 0.4 ? { db: -30 + 18 * r(), thumpsPerMin: 6 * r() } : undefined;
  const agc = r() < 0.5 ? { maxGainDb: 6 + 14 * r(), releaseSec: 0.2 + 0.3 * r() } : undefined;
  const clip = r() < 0.15 ? { drive: 1.5 + 1.5 * r() } : undefined;
  const vibMax = 10 + 35 * r();
  const vowel = weighted(r, [['mm', 0.5], ['oo', 0.3], ['da', 0.2]] as Array<['mm' | 'oo' | 'da', number]>);
  const h2Db = -55 + 25 * r();
  const synth: Omit<SynthOptions, 'notes'> = {
    sampleRate: SR,
    seed: seed * 31 + (hum ? 7 : 3),
    voice,
    detuneCents: (r() - 0.5) * 80,
    driftCents: (r() - 0.5) * 60,
    noiseDb: hum ? -40 + 8 * r() : -34 + 12 * r(),
    floorDb: -70 + 10 * r(),
    level: 0.15 + 0.25 * r(),
    tail: 0.6,
    realism: {
      wander: { cents: 3 + 10 * u * r() + 2 * r(), sec: 0.1 + 0.2 * r() },
      vibrato: { depthCents: [5, vibMax] },
      scoop: { cents: [0, 80 + 120 * u] },
      overshoot: {},
      falloff: { prob: 0.2 + 0.4 * r() },
      glide: {},
      onsetWobble: { cents: hum ? 25 : 8 },
      dips: { burstProb: 0.3 + 0.3 * r() },
      attack: {},
      breaths: { prob: 0.5 },
      loudness: { db: 2 + 4 * u, tremoloDepth: 0.05 + 0.1 * r() },
      timbre: hum
        ? { vowel, aspirationDb: -40 + 12 * r(), weakH1: 0.1 + 0.3 * r() }
        : { h2Db, h3Db: h2Db - 10, airDb: -40 + 16 * r() },
      ...(reverb ? { reverb } : {}),
      background: { snrDb, ...(mains !== undefined ? { mainsDb: mains, mainsHz: r() < 0.5 ? 50 : 60 } : {}), ...(toneOn ? { toneDb, toneHz } : {}) },
      ...(rumble ? { rumble } : {}),
      ...(agc ? { agc } : {}),
      ...(clip ? { clip } : {}),
    },
  };

  // The truth: the written melody at the nominal tempo, in the octave the app would choose.
  const octave = 12 * autoOctaveShift(notes.map((x) => x.midi));
  const scoreNotes: ScoreNote[] = [];
  for (const e of written) if (e.midi > 0) scoreNotes.push({ id: scoreNotes.length + 1, midi: e.midi + octave, start: e.at * SIXTEENTH, dur: e.len * SIXTEENTH });
  const truth: Score = {
    qpm: Math.round(qpm),
    meter,
    key: detectKey(scoreNotes.map((x) => ({ midi: x.midi, weight: x.dur }))),
    pickup: pickup * SIXTEENTH,
    notes: scoreNotes,
    nextId: scoreNotes.length + 1,
  };
  // Repeated-note pairs: equal pitches with no rest between them.
  const repeats = written.filter((e, i) => e.midi > 0 && written[i - 1]?.midi === e.midi);
  const info = {
    meter: `${meter.num}/4`,
    pickup: pickup ? `${pickup}/16` : 'none',
    qpm: Math.round(qpm),
    drift: `${(driftAmt * 100).toFixed(1)}%${arch ? ' arch' : ' ramp'}`,
    jitterMs: Math.round(jitterSec * 1000),
    snrDb: Math.round(snrDb),
    rt60: reverb ? Number(reverb.rt60.toFixed(2)) : 0,
    wet: reverb ? Number(reverb.wet.toFixed(2)) : 0,
    vibratoMaxCents: Math.round(vibMax),
    repeats: repeats.length,
    tonguedRepeats: repeats.filter((e) => e.art === 'tongue').length,
    extras: [mains !== undefined ? 'mains' : '', toneOn ? 'tone' : '', rumble ? 'rumble' : '', agc ? 'agc' : '', clip ? 'clip' : '', hum ? vowel : ''].filter(Boolean).join('+') || '-',
  };
  return { voice, seed, meter, pickup, qpm, events: written, notes, synth, truth, info };
}

export function hardItem(voice: HardVoice, seed: number): BenchItem {
  const take = hardTake(voice, seed);
  const samples = synthWhistle({ notes: take.notes, ...take.synth });
  const group = `synth-${voice}-hard`;
  const i = take.info;
  return {
    id: `${group}-${String(seed).padStart(2, '0')}`,
    name: `${voice}-hard #${seed} (${i.meter}, ${i.qpm} qpm, SNR ${i.snrDb} dB, RT60 ${i.rt60} s)`,
    source: 'synthetic',
    group,
    inputType: voice,
    truth: take.truth,
    // Bar-aligned rhythms: bar positions are meaningful and judged.
    judgeBarPosition: true,
    input: {
      samples,
      sampleRate: SYNTH_SAMPLE_RATE,
      detection: { ...DEFAULT_DETECTION },
      rhythm: { grid: 3, meter: take.truth.meter, mode: 'free' },
      oracleNotes: performedNotes(take.notes),
    },
  };
}

/**
 * `firstSeed` 1 gives the development set that algorithms are tuned on. Any other value gives
 * fresh melodies (same generator) to confirm a finished change on takes it was not tuned on.
 */
export function hardItems(count = HARD_COUNT, firstSeed = 1): BenchItem[] {
  return (['whistle', 'hum'] as const).flatMap((voice) => Array.from({ length: count }, (_, i) => hardItem(voice, firstSeed + i)));
}
