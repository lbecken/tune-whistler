// The synthesiser (scripts/whistle-synth.mjs): the default output never changes, every realism
// feature is deterministic and produces a valid signal, the hummed voice has its fundamental
// where it should, and the reverb decays as specified.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { MIN_REPEAT_GAP_SEC, MIN_SOUNDING_SEC, hardTake } from '../bench/synthetic';
import { MELODIES, REALISM_FEATURES, type Realism, type RealismNotePlan, addReverb, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';

const hash = (a: Float32Array) => createHash('sha256').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex').slice(0, 16);

describe('default output', () => {
  // Checksums captured from the synthesiser before the realism options existed: tests, the smoke
  // fixture and the benchmark's `synthetic` group depend on this output bit for bit.
  it('is unchanged with default options', () => {
    const notes = timeMelody(MELODIES.odeToJoy, { qpm: 120, legato: 0.85, jitterSec: 0.012, seed: 11 });
    expect(hash(synthWhistle({ notes, sampleRate: 16000 }))).toBe('f4ed5a74d9ed3e5b');
  });

  it('is unchanged with every original option set', () => {
    const notes = timeMelody(MELODIES.jacques, { qpm: 100, legato: 1, seed: 3 });
    const o = { notes, sampleRate: 22050, detuneCents: 20, driftCents: -30, vibratoCents: 25, vibratoHz: 6, glideSec: 0.05, scoopCents: 80, noiseDb: -24, floorDb: -55, level: 0.4, seed: 9, tail: 0.2 };
    expect(hash(synthWhistle(o))).toBe('09623bba1f84e644');
  });
});

describe('realism features', () => {
  const SR = 16000;
  // Repeated notes (tongued and detached), a leap, a rest: something for every feature to act on.
  const notes = [
    { midi: 79, start: 0.3, dur: 0.33 },
    { midi: 79, start: 0.7, dur: 0.25 },
    { midi: 86, start: 0.95, dur: 0.5, tongued: true },
    { midi: 84, start: 1.45, dur: 0.3 },
    { midi: 84, start: 1.8, dur: 0.2 },
    { midi: 76, start: 2.6, dur: 0.6 },
  ];
  const options: Record<string, Realism> = Object.fromEntries(
    REALISM_FEATURES.map((f) => [f, { [f]: f === 'timbre' || f === 'reverb' || f === 'background' || f === 'rumble' || f === 'agc' || f === 'clip' ? {} : true }]),
  );
  // Settings that make the feature act on this short clip, for both voices.
  options.breaths = { breaths: { prob: 1 } };
  options.timbre = { timbre: { vowel: 'oo', weakH1: 0.5, airDb: -30 } };
  options.all = Object.assign({}, ...Object.values(options), { reverb: { rt60: 0.8, wet: 0.6 }, agc: { maxGainDb: 20 }, clip: { drive: 3 } });

  for (const voice of ['whistle', 'hum'] as const) {
    const v = (m: number) => (voice === 'hum' ? m - 24 : m);
    const ns = notes.map((n) => ({ ...n, midi: v(n.midi) }));
    for (const [name, realism] of Object.entries(options)) {
      it(`${voice}: ${name} is deterministic, finite and within [-1, 1]`, () => {
        const a = synthWhistle({ notes: ns, sampleRate: SR, seed: 5, voice, realism });
        const b = synthWhistle({ notes: ns, sampleRate: SR, seed: 5, voice, realism });
        expect(hash(a)).toBe(hash(b));
        let peak = 0;
        for (const x of a) {
          expect(Number.isFinite(x)).toBe(true);
          peak = Math.max(peak, Math.abs(x));
        }
        expect(peak).toBeLessThanOrEqual(1);
        expect(peak).toBeGreaterThan(0.05);
        // It does something: differs from the same voice without realism.
        expect(hash(a)).not.toBe(hash(synthWhistle({ notes: ns, sampleRate: SR, seed: 5, voice })));
      });
    }
  }

  it('re-articulates repeated notes with a dip of at least the minimum', () => {
    const inspect: { per?: RealismNotePlan[] } = {};
    synthWhistle({ notes, sampleRate: SR, seed: 5, realism: { dips: { db: [1, 2], sec: [0.005, 0.01] } }, inspect });
    // Note 1 repeats note 0 after a gap (no dip needed); note 2 is tongued; notes 3/4 have a gap.
    expect(inspect.per!.map((p) => !!p.dip)).toEqual([false, false, true, false, false, false]);
    const legatoRepeat = [{ midi: 80, start: 0.2, dur: 0.3 }, { midi: 80, start: 0.5, dur: 0.3 }];
    synthWhistle({ notes: legatoRepeat, sampleRate: SR, realism: { dips: { db: [1, 2], sec: [0.005, 0.01] } }, inspect });
    expect(inspect.per![1].dip!.db).toBeGreaterThanOrEqual(10);
    expect(inspect.per![1].dip!.sec).toBeGreaterThanOrEqual(0.03);
  });
});

/** Magnitude of the DFT of x at frequency f (Goertzel). */
function goertzel(x: Float32Array, sr: number, f: number): number {
  const w = (2 * Math.PI * f) / sr;
  const c = 2 * Math.cos(w);
  let s1 = 0;
  let s2 = 0;
  for (let i = 0; i < x.length; i++) {
    const s0 = x[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / x.length)) + c * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return Math.sqrt(s1 * s1 + s2 * s2 - c * s1 * s2);
}

describe('hummed voice', () => {
  const SR = 16000;
  for (const [label, realism] of [
    ['default hum', undefined],
    ['"da", weak fundamental', { timbre: { vowel: 'da' as const, weakH1: 1, weakH1Db: -12 } }],
  ] as const) {
    it(`${label}: the fundamental is at the intended f0`, () => {
      const midi = 52; // 164.8 Hz
      const f0 = 440 * Math.pow(2, (midi - 69) / 12);
      const x = synthWhistle({ notes: [{ midi, start: 0.1, dur: 1.2 }], sampleRate: SR, voice: 'hum', vibratoCents: 0, scoopCents: 0, noiseDb: -80, floorDb: -100, seed: 2, realism });
      const steady = x.subarray(Math.round(0.4 * SR), Math.round(1.2 * SR));
      const h1 = goertzel(steady, SR, f0);
      // A real fundamental: far above the noise between harmonics and at the subharmonic.
      for (const f of [0.5 * f0, 1.5 * f0, 2.5 * f0]) expect(h1).toBeGreaterThan(10 * goertzel(steady, SR, f));
      // Harmonics present (a buzzy voice, not a sine).
      expect(goertzel(steady, SR, 2 * f0)).toBeGreaterThan(0.1 * h1);
      // The autocorrelation peaks at the period of f0, not at half of it.
      const n = 2048;
      let best = 0;
      let bestLag = 0;
      for (let lag = Math.floor(SR / 500); lag <= Math.ceil(SR / 60); lag++) {
        let s = 0;
        for (let i = 0; i < n; i++) s += steady[i] * steady[i + lag];
        if (s > best) [best, bestLag] = [s, lag];
      }
      expect(Math.abs(SR / bestLag - f0) / f0).toBeLessThan(0.01);
    });
  }
});

describe('reverb', () => {
  for (const rt60 of [0.3, 0.6, 1.0]) {
    it(`decays by 60 dB in about ${rt60} s`, () => {
      const SR = 16000;
      const x = new Float32Array(Math.round((rt60 * 1.5 + 0.2) * SR));
      x[0] = 1;
      const y = addReverb(x, SR, { rt60, wet: 1 });
      y[0] -= 1; // the wet part only
      // Schroeder backward integration; T30 (−5 → −35 dB) extrapolated to 60 dB.
      const edc = new Float64Array(y.length);
      let acc = 0;
      for (let i = y.length - 1; i >= 0; i--) edc[i] = acc += y[i] * y[i];
      const db = (i: number) => 10 * Math.log10(edc[i] / edc[0]);
      const at = (lvl: number) => edc.findIndex((_, i) => db(i) <= lvl) / SR;
      const est = 2 * (at(-35) - at(-5));
      expect(est).toBeGreaterThan(0.8 * rt60);
      expect(est).toBeLessThan(1.2 * rt60);
    });
  }
});

describe('hard benchmark takes', () => {
  it('keep repeated notes audibly re-articulated and every note long enough', () => {
    for (const voice of ['whistle', 'hum'] as const) {
      for (let seed = 1; seed <= 24; seed++) {
        const { notes, truth } = hardTake(voice, seed);
        expect(notes.length).toBe(truth.notes.length);
        expect(truth.notes.length).toBeGreaterThanOrEqual(16);
        notes.forEach((n, i) => {
          expect(n.dur).toBeGreaterThanOrEqual(MIN_SOUNDING_SEC - 1e-9);
          const prev = notes[i - 1];
          if (!prev || prev.midi !== n.midi) return;
          const gap = n.start - (prev.start + prev.dur);
          // Either contiguous (the synthesiser then dips ≥ 10 dB for ≥ 30 ms) or a real silence.
          expect(gap === 0 || gap >= MIN_REPEAT_GAP_SEC - 1e-9).toBe(true);
        });
      }
    }
  });
});
