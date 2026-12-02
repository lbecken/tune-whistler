export interface SynthNote {
  midi: number;
  start: number;
  dur: number;
}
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
}): Float32Array;
export function timeMelody(
  melody: Array<[number, number]>,
  o: { qpm: number; start?: number; legato?: number; jitterSec?: number; seed?: number },
): SynthNote[];
export function encodeWav(samples: Float32Array, sampleRate: number): Uint8Array;
export const MELODIES: Record<'odeToJoy' | 'twinkle' | 'jacques' | 'birthday', Array<[number, number]>>;
