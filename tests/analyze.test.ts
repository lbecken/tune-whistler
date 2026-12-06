import { describe, expect, it } from 'vitest';
import { analyzeTake, analyzeTakeAsync } from '../src/dsp/analyze';
import { butterworth, filtfilt, magnitudeAt, zeroPhaseBand } from '../src/dsp/filter';
import { RealFFT } from '../src/dsp/fft';
import { detectNotes } from '../src/dsp/notes';
import { type FrameTrack, frameTime, hzToMidi, midiToHz } from '../src/dsp/pitch';
import { WhistleTracker, trackWhistleSync, whistleParams } from '../src/dsp/whistle';
import { MELODIES, rng, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';

const cents = (f: number, ref: number) => 1200 * Math.log2(f / ref);

/** A tone following `hzAt(t)` (phase-accumulated), times an envelope, plus white noise. */
function tone(sr: number, seconds: number, hzAt: (t: number) => number, o: { amp?: number; env?: (t: number) => number; noise?: number; seed?: number; harmonics?: number[] } = {}): Float32Array {
  const out = new Float32Array(Math.round(sr * seconds));
  const r = rng(o.seed ?? 1);
  const amp = o.amp ?? 0.3;
  const h = o.harmonics ?? [1];
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / sr;
    let v = 0;
    for (let k = 0; k < h.length; k++) v += h[k] * Math.sin((k + 1) * phase);
    out[i] = amp * (o.env ? o.env(t) : 1) * v + (o.noise ?? 0) * (r() * 2 - 1);
    phase += (2 * Math.PI * hzAt(t)) / sr;
  }
  return out;
}

/** Brown noise low-passed below ~120 Hz (handling rumble), scaled to `rms`. */
function rumble(sr: number, n: number, rms: number, seed = 5): Float32Array {
  const r = rng(seed);
  const out = new Float32Array(n);
  let y = 0;
  let z = 0;
  const a = Math.exp((-2 * Math.PI * 120) / sr);
  for (let i = 0; i < n; i++) {
    y = 0.999 * y + (r() * 2 - 1);
    z = a * z + (1 - a) * y;
    out[i] = z;
  }
  let s = 0;
  for (const v of out) s += v * v;
  const k = rms / Math.sqrt(s / n);
  return out.map((v) => v * k);
}

const add = (a: Float32Array, b: Float32Array) => a.map((v, i) => v + (b[i] ?? 0));

function median(a: number[]): number {
  const s = a.slice().sort((x, y) => x - y);
  return s[s.length >> 1];
}

describe('RealFFT', () => {
  it('matches a direct DFT', () => {
    const n = 64;
    const x = Array.from({ length: 40 }, (_, i) => Math.sin(i * 0.7) + 0.3 * Math.cos(i * 2.1) + (i % 5) * 0.1);
    const p = new Float64Array(n / 2 + 1);
    new RealFFT(n).powerSpectrum(x, p);
    for (let k = 0; k <= n / 2; k++) {
      let re = 0;
      let im = 0;
      for (let j = 0; j < x.length; j++) {
        re += x[j] * Math.cos((2 * Math.PI * k * j) / n);
        im -= x[j] * Math.sin((2 * Math.PI * k * j) / n);
      }
      expect(p[k]).toBeCloseTo(re * re + im * im, 8);
    }
  });
});

describe('zero-phase filter', () => {
  for (const sr of [44100, 48000]) {
    it(`puts the −3 dB point where asked (${sr} Hz)`, () => {
      for (const [kind, f3] of [['highpass', 55], ['highpass', 350], ['lowpass', 5000]] as const) {
        const sec = butterworth(kind, 4, f3, sr);
        // filtfilt squares the single-pass magnitude.
        expect(20 * Math.log10(magnitudeAt(sec, f3, sr) ** 2)).toBeCloseTo(-3.01, 1);
        // Measured on a real sine through filtfilt, too.
        const x = tone(sr, 1, () => f3, { amp: 1 });
        const y = filtfilt(x, sec, sr * 0.2);
        const rms = (a: Float32Array) => Math.sqrt(a.subarray(sr * 0.3, sr * 0.7).reduce((s, v) => s + v * v, 0) / (sr * 0.4));
        expect(20 * Math.log10(rms(y) / rms(x))).toBeCloseTo(-3.01, 1);
      }
      const hp = butterworth('highpass', 4, 55, sr);
      expect(magnitudeAt(hp, 70, sr) ** 2).toBeGreaterThan(Math.pow(10, -1.5 / 20)); // F0_MIN loses < 1.5 dB
      expect(magnitudeAt(hp, 30, sr) ** 2).toBeLessThan(Math.pow(10, -20 / 20)); // rumble ≥ 20 dB down
    });
  }

  it('is zero-phase: an impulse stays centred and symmetric', () => {
    const sr = 48000;
    const x = new Float32Array(48001);
    x[24000] = 1;
    const y = zeroPhaseBand(x, sr, { highPassHz: 55, lowPassHz: 5000 });
    let peak = 0;
    for (let i = 1; i < y.length; i++) if (Math.abs(y[i]) > Math.abs(y[peak])) peak = i;
    expect(peak).toBe(24000);
    for (const d of [1, 5, 20, 100, 1000]) expect(y[24000 + d]).toBeCloseTo(y[24000 - d], 6);
  });
});

describe('WhistleTracker', () => {
  for (const sr of [44100, 48000]) {
    const p = whistleParams(sr);
    const tracker = new WhistleTracker(p);
    it(`is within 2 cents on steady sines 400 Hz – 4.5 kHz at ${sr} Hz, clarity ≥ 0.97`, () => {
      for (let f = 400; f <= 4500; f *= 1.07) {
        const x = tone(sr, (p.window + 10) / sr, () => f, { amp: 0.3 });
        const r = tracker.detect(x, 0);
        expect(Math.abs(cents(r.f0, f))).toBeLessThan(2);
        expect(r.clarity).toBeGreaterThan(0.97);
      }
    });

    it(`follows a ±30-cent 6 Hz vibrato within 5 cents mean at ${sr} Hz`, () => {
      const base = 1200;
      const hzAt = (t: number) => base * Math.pow(2, (0.3 * Math.sin(2 * Math.PI * 6 * t)) / 12);
      const track = trackWhistleSync(tone(sr, 1, hzAt), sr);
      const errs: number[] = [];
      for (let i = 0; i < track.length; i++) errs.push(Math.abs(cents(track.f0[i], hzAt(frameTime(track, i)))));
      expect(errs.reduce((a, b) => a + b, 0) / errs.length).toBeLessThan(5);
    });
  }

  it('reports the level of the in-band signal in dBFS', () => {
    const sr = 48000;
    const x = tone(sr, 0.1, () => 1000, { amp: 0.3 });
    const r = new WhistleTracker(whistleParams(sr)).detect(x, 0);
    expect(r.db).toBeCloseTo(20 * Math.log10(0.3 / Math.SQRT2), 1);
  });

  it('ignores a −20 dB 100 Hz hum and strong sub-200 Hz rumble', () => {
    const sr = 48000;
    const n = sr;
    const whistle = tone(sr, 1, () => 1500, { amp: 0.1 });
    const hum = tone(sr, 1, () => 100, { amp: 0.01 });
    // Rumble 10 dB louder than the whistle.
    const x = add(add(whistle, hum), rumble(sr, n, (0.1 / Math.SQRT2) * Math.pow(10, 10 / 20)));
    const track = trackWhistleSync(x, sr);
    const f = Array.from(track.f0.subarray(5, track.length - 5));
    const c = Array.from(track.clarity.subarray(5, track.length - 5));
    for (const v of f) expect(Math.abs(cents(v, 1500))).toBeLessThan(5);
    expect(median(c)).toBeGreaterThan(0.95);
    // And through the whole take analysis: the high-pass keeps the rumble out of the routing
    // pass, which without it finds too little clear pitch and falls back to the voice path.
    const take = analyzeTake(x, sr);
    expect(take.source).toBe('whistle');
    expect(analyzeTake(x, sr, { highPassHz: 0 }).source).toBe('voice');
    const mid = take.frames.f0[Math.floor(take.frames.length / 2)];
    expect(Math.abs(cents(mid, 1500))).toBeLessThan(5);
  });

  it('gives low clarity on noise only', () => {
    const sr = 48000;
    const r = rng(9);
    const noise = new Float32Array(sr).map(() => 0.1 * (r() * 2 - 1));
    const track = trackWhistleSync(noise, sr);
    const c = Array.from(track.clarity.subarray(0, track.length));
    expect(median(c)).toBeLessThan(0.2);
    expect(Math.max(...c)).toBeLessThan(0.5);
  });
});

describe('analyzeTake', () => {
  const SR = 48000;

  it('routes a whistled tune to the whistle path', () => {
    const audio = synthWhistle({ notes: timeMelody(MELODIES.odeToJoy, { qpm: 100, legato: 0.85 }), sampleRate: SR, seed: 3 });
    const take = analyzeTake(audio, SR);
    expect(take.source).toBe('whistle');
    expect(take.routing.fraction).toBeGreaterThan(0.95);
    expect(take.frames.window).toBe(1024);
    const notes = detectNotes(take.frames).notes;
    expect(notes.map((x) => x.midi)).toEqual(MELODIES.odeToJoy.map(([m]) => m));
  });

  it('routes a hummed tune to the voice path', () => {
    const melody = MELODIES.odeToJoy.map(([m, b]) => [m - 31, b] as [number, number]); // around G3 … C4
    const audio = synthWhistle({ notes: timeMelody(melody, { qpm: 100, legato: 0.85 }), sampleRate: SR, seed: 3, voice: 'hum' });
    const take = analyzeTake(audio, SR);
    expect(take.source).toBe('voice');
    expect(take.routing.medianHarmonicDb).toBeGreaterThan(-15);
    const notes = detectNotes(take.frames).notes;
    expect(notes.map((x) => x.midi)).toEqual(melody.map(([m]) => m));
  });

  it('sends a low whistle and a take with both whistling and humming to the voice path', () => {
    // Pure tones around 250–330 Hz: below the whistle band.
    const low = MELODIES.odeToJoy.map(([m, b]) => [m - 24, b] as [number, number]);
    const lowAudio = synthWhistle({ notes: timeMelody(low, { qpm: 100, legato: 0.85 }), sampleRate: SR, seed: 4 });
    expect(analyzeTake(lowAudio, SR).source).toBe('voice');
    // First half whistled, second half hummed.
    const whistle = synthWhistle({ notes: timeMelody(MELODIES.odeToJoy.slice(0, 15), { qpm: 100, legato: 0.85 }), sampleRate: SR, seed: 5 });
    const humMelody = MELODIES.odeToJoy.slice(15).map(([m, b]) => [m - 31, b] as [number, number]);
    const hum = synthWhistle({ notes: timeMelody(humMelody, { qpm: 100, legato: 0.85 }), sampleRate: SR, seed: 6, voice: 'hum' });
    const both = new Float32Array(whistle.length + hum.length);
    both.set(whistle);
    both.set(hum, whistle.length);
    const take = analyzeTake(both, SR);
    expect(take.source).toBe('voice');
    expect(take.routing.fraction).toBeGreaterThan(0.2);
    expect(take.routing.fraction).toBeLessThan(0.8);
  });

  it('finds the onset of a gated tone burst within 10 ms on both paths', () => {
    for (const sr of [44100, 48000]) {
      const onset = 0.5;
      const len = 0.4;
      // 5 ms raised-cosine ramps, quiet noise floor.
      const env = (t: number) => {
        const u = t - onset;
        if (u < 0 || u > len) return 0;
        const ramp = 0.005;
        return Math.min(1, u < ramp ? 0.5 - 0.5 * Math.cos((Math.PI * u) / ramp) : 1, len - u < ramp ? 0.5 - 0.5 * Math.cos((Math.PI * (len - u)) / ramp) : 1);
      };
      const cases: Array<[string, Float32Array, 'whistle' | 'voice']> = [
        ['whistle 1.2 kHz', tone(sr, 1.2, () => 1200, { env, noise: 0.001 }), 'whistle'],
        ['whistle 1.2 kHz, voice path', tone(sr, 1.2, () => 1200, { env, noise: 0.001 }), 'voice'],
        ['hum 150 Hz', tone(sr, 1.2, () => 150, { env, noise: 0.001, harmonics: [1, 0.5, 0.3, 0.2] }), 'voice'],
      ];
      for (const [name, x, source] of cases) {
        const take = analyzeTake(x, sr, { source });
        const notes = detectNotes(take.frames).notes;
        expect(notes.length, name).toBe(1);
        expect(Math.abs(notes[0].start - onset), `${name} at ${sr} Hz: onset ${notes[0].start}`).toBeLessThan(0.01);
        expect(Math.abs(notes[0].end - (onset + len)), `${name} at ${sr} Hz: end ${notes[0].end}`).toBeLessThan(0.03);
      }
      // Automatic routing picks the whistle path for the pure 1.2 kHz tone.
      expect(analyzeTake(cases[0][1], sr).source).toBe('whistle');
    }
  });

  it('async gives the same result as sync, with progress up to 1', async () => {
    const whistle = synthWhistle({ notes: timeMelody(MELODIES.twinkle, { qpm: 120, legato: 0.85 }), sampleRate: SR, seed: 2 });
    const hum = synthWhistle({ notes: timeMelody(MELODIES.twinkle.map(([m, b]) => [m - 36, b] as [number, number]), { qpm: 120, legato: 0.85 }), sampleRate: SR, seed: 2, voice: 'hum' });
    for (const audio of [whistle, hum]) {
      const sync = analyzeTake(audio, SR);
      const progress: number[] = [];
      const async = await analyzeTakeAsync(audio, SR, {}, (f) => progress.push(f));
      expect(async.source).toBe(sync.source);
      expect(async.routing).toEqual(sync.routing);
      expect(async.frames.length).toBe(sync.frames.length);
      expect(Array.from(async.frames.f0)).toEqual(Array.from(sync.frames.f0));
      expect(Array.from(async.frames.clarity)).toEqual(Array.from(sync.frames.clarity));
      expect(Array.from(async.frames.db)).toEqual(Array.from(sync.frames.db));
      expect(progress[progress.length - 1]).toBe(1);
      for (let i = 1; i < progress.length; i++) expect(progress[i]).toBeGreaterThanOrEqual(progress[i - 1]);
    }
  });
});

describe('stable-core note pitch', () => {
  // A short (150 ms) note entered with a 150-cent scoop (50 ms) and left with a 100-cent fall
  // while fading (60 ms): most of its frames are off pitch. (On notes of 200 ms and more the
  // trimmed median is already exact, see DECISIONS.md D17.)
  const sr = 48000;
  const target = 81; // A5
  const start = 0.3;
  const dur = 0.15;
  const midiAt = (t: number) => {
    const u = t - start;
    let m = target;
    if (u < 0.05) m -= 1.5 * (1 - u / 0.05);
    if (u > dur - 0.06) m -= (u - (dur - 0.06)) / 0.06;
    return m;
  };
  const env = (t: number) => {
    const u = t - start;
    if (u < 0 || u > dur) return 0;
    return Math.min(1, u / 0.02) * (u > dur - 0.06 ? 1 - 0.8 * ((u - (dur - 0.06)) / 0.06) : 1);
  };
  const x = tone(sr, 0.8, (t) => midiToHz(midiAt(t)), { env, noise: 0.0005 });
  const err = (p: number) => Math.round(100 * (p - target));

  for (const [name, frames] of [
    ['MPM track', analyzeTake(x, sr, { source: 'voice' }).frames],
    ['whistle track', trackWhistleSync(x, sr)],
  ] as Array<[string, FrameTrack]>) {
    it(`is within 10 cents of the intended pitch (${name})`, () => {
      const old = detectNotes(frames).notes;
      const core = detectNotes(frames, { stableCorePitch: true }).notes;
      expect(old.length).toBe(1);
      expect(core.length).toBe(1);
      const msg = `core ${err(core[0].pitch)} cents, old ${err(old[0].pitch)} cents`;
      expect(Math.abs(err(core[0].pitch)), msg).toBeLessThanOrEqual(10);
      // With the 43 ms MPM window the scoop and the fall smear over more frames and pull the
      // trimmed median down; the 21 ms whistle window mostly avoids that on its own.
      if (name === 'MPM track') expect(err(old[0].pitch), msg).toBeLessThanOrEqual(err(core[0].pitch) - 10);
      else expect(Math.abs(err(old[0].pitch)), msg).toBeLessThanOrEqual(10);
      expect(hzToMidi(midiToHz(target))).toBeCloseTo(target, 6);
    });
  }
});

describe('re-articulation dips (dipSmoothing / dipReference)', () => {
  it('splits a repeated note at a 35 ms, 12 dB dip in a level that fluctuates by ±3 dB', () => {
    const sr = 48000;
    // One 1 kHz tone from 0.3 to 1.3 s; ±3 dB level wobble at 9 Hz (e.g. a room); dip at 0.8 s.
    const env = (t: number) => {
      if (t < 0.3 || t > 1.3) return 0;
      const wobble = Math.pow(10, (3 * Math.sin(2 * Math.PI * 9 * t)) / 20);
      const d = Math.abs(t - 0.8);
      const dip = d < 0.0175 ? Math.pow(10, -12 / 20) : d < 0.0275 ? Math.pow(10, (-12 * (0.0275 - d)) / 0.01 / 20) : 1;
      return Math.min(1, (t - 0.3) / 0.02, (1.3 - t) / 0.02) * wobble * dip;
    };
    const frames = analyzeTake(tone(sr, 1.6, () => 1000, { env, noise: 0.0005 }), sr).frames;
    const fresh = detectNotes(frames, { dipSmoothing: false, dipReference: 'median' }).notes;
    expect(fresh.map((n) => n.midi)).toEqual([83, 83]);
    expect(Math.abs(fresh[1].start - 0.8)).toBeLessThan(0.03);
  });
});
