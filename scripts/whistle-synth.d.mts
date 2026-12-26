export interface SynthNote {
  midi: number;
  start: number;
  dur: number;
  /** Re-articulated by a level dip (realism.dips) even though it follows the previous note legato. */
  tongued?: boolean;
}

/** [lo, hi] drawn uniformly per note/event, or a fixed value. */
export type Range = number | [number, number];

/** Realism features of synthWhistle; every key is optional and off when absent (see the .mjs). */
export interface Realism {
  wander?: true | { cents?: number; sec?: number };
  vibrato?: true | { rateHz?: Range; depthCents?: Range; delaySec?: Range; minNoteSec?: number };
  scoop?: true | { cents?: Range; sec?: Range; fromAbove?: number };
  overshoot?: true | { cents?: Range; sec?: Range; minLeap?: number; prob?: number };
  falloff?: true | { prob?: number; cents?: Range; sec?: Range };
  glide?: true | { sec?: Range };
  onsetWobble?: true | { cents?: Range; sec?: Range };
  dips?: true | { db?: Range; sec?: Range; minRepeatDb?: number; minRepeatSec?: number; burstProb?: number; burstDb?: Range };
  attack?: true | { sec?: Range; releaseSec?: Range };
  breaths?: true | { prob?: number; sec?: Range; db?: Range; minRestSec?: number };
  loudness?: true | { db?: number; tremoloDepth?: number; tremoloHz?: Range };
  /** Whistle: h2Db/h3Db/airDb/airHz. Hum: vowel/aspirationDb/weakH1/weakH1Db. */
  timbre?: {
    h2Db?: number;
    h3Db?: number;
    airDb?: number;
    airHz?: Range;
    vowel?: 'mm' | 'oo' | 'da';
    aspirationDb?: number;
    weakH1?: number;
    weakH1Db?: Range;
  };
  reverb?: { rt60?: number; wet?: number; preDelaySec?: number };
  background?: { snrDb?: number; mainsDb?: number; mainsHz?: number; toneDb?: number; toneHz?: number };
  rumble?: { db?: number; thumpsPerMin?: number };
  agc?: { maxGainDb?: number; attackSec?: number; releaseSec?: number };
  clip?: { drive?: number };
}

/** What synthWhistle drew for one note (only the keys of enabled features are present). */
export interface RealismNotePlan {
  scoopCents?: number;
  scoopSec?: number;
  glideSec?: number;
  overshoot?: { cents: number; sec: number };
  falloff?: { cents: number; sec: number };
  wobble?: { cents: number; sec: number };
  vib?: { rate: number; depth: number; delay: number; phase: number; on: boolean };
  dip?: { db: number; sec: number; burst: boolean; burstDb: number; burstSec: number };
  attackSec?: number;
  releaseSec?: number;
  gainDb?: number;
  h1Db?: number;
}

export interface RealismEvent {
  kind: 'burst' | 'breath';
  start: number;
  dur: number;
  db: number;
  fc: number;
  q: number;
}

export const REALISM_FEATURES: ReadonlyArray<keyof Realism>;
export function rng(seed: number): () => number;
export function synthWhistle(o: {
  notes: SynthNote[];
  sampleRate?: number;
  detuneCents?: number;
  driftCents?: number;
  vibratoCents?: number;
  vibratoHz?: number;
  glideSec?: number;
  scoopCents?: number;
  noiseDb?: number;
  floorDb?: number;
  level?: number;
  seed?: number;
  tail?: number;
  voice?: 'whistle' | 'hum';
  realism?: Realism;
  /** With realism: receives what was drawn per note (in start order) and the noise events. */
  inspect?: { per?: RealismNotePlan[]; events?: RealismEvent[] };
}): Float32Array;
export function addReverb(x: Float32Array, sampleRate: number, o?: { rt60?: number; wet?: number; preDelaySec?: number; seed?: number }): Float32Array;
export function timeMelody(
  melody: Array<[number, number]>,
  o: { qpm: number; start?: number; legato?: number; jitterSec?: number; seed?: number },
): SynthNote[];
export function encodeWav(samples: Float32Array, sampleRate: number): Uint8Array;
export const MELODIES: Record<'odeToJoy' | 'twinkle' | 'jacques' | 'birthday', Array<[number, number]>>;
/** A rest in seconds, or a note as [seconds, MIDI pitch] points from 0 s. */
export type CurvePart = number | Array<[number, number]>;
export function synthCurves(parts: readonly CurvePart[], sampleRate?: number): Float32Array;
export const SLIDING_TAKE: readonly CurvePart[];
