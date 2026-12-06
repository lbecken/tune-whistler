import { describe, expect, it } from 'vitest';
import { StreamAnalyzer, analyzeBuffer, analyzeBufferSync, hzToMidi, PitchDetector, analysisParams } from '../src/dsp/pitch';
import { rng } from '../scripts/whistle-synth.mjs';

function sine(freq: number, sr: number, seconds: number, amp = 0.3, noise = 0, seed = 1): Float32Array {
  const r = rng(seed);
  const out = new Float32Array(Math.round(sr * seconds));
  for (let i = 0; i < out.length; i++) out[i] = amp * Math.sin((2 * Math.PI * freq * i) / sr) + noise * (r() * 2 - 1);
  return out;
}

describe('PitchDetector', () => {
  for (const sr of [44100, 48000]) {
    const { window } = analysisParams(sr);
    const det = new PitchDetector(window, sr);
    for (const f of [110, 261.63, 523.25, 880, 1318.5, 2093, 3135.96, 4186]) {
      it(`finds ${f} Hz at ${sr} Hz within 3 cents`, () => {
        const res = det.detect(sine(f, sr, 0.1), 0);
        const cents = (hzToMidi(res.f0) - hzToMidi(f)) * 100;
        expect(Math.abs(cents)).toBeLessThan(3);
        expect(res.clarity).toBeGreaterThan(0.95);
      });
    }
  }

  it('reports low clarity for noise', () => {
    const r = rng(3);
    const noise = new Float32Array(4096).map(() => r() * 2 - 1);
    const det = new PitchDetector(2048, 48000);
    const res = det.detect(noise, 0);
    expect(res.clarity).toBeLessThan(0.6);
  });

  it('tolerates breath noise 20 dB below the tone', () => {
    const det = new PitchDetector(2048, 48000);
    const res = det.detect(sine(1500, 48000, 0.1, 0.3, 0.03), 0);
    expect(Math.abs(hzToMidi(res.f0) - hzToMidi(1500))).toBeLessThan(0.05);
    expect(res.clarity).toBeGreaterThan(0.85);
  });

  it('does not jump an octave on a tone with a strong second harmonic', () => {
    const sr = 48000;
    const x = new Float32Array(4096).map((_, i) => 0.3 * Math.sin((2 * Math.PI * 300 * i) / sr) + 0.25 * Math.sin((2 * Math.PI * 600 * i) / sr));
    const res = new PitchDetector(2048, sr).detect(x, 0);
    expect(Math.abs(res.f0 - 300)).toBeLessThan(2);
  });
});

describe('analyzeBufferSync', () => {
  it('produces one frame per 10 ms', () => {
    const sr = 48000;
    const track = analyzeBufferSync(sine(1000, sr, 1), sr);
    expect(track.hop).toBe(480);
    expect(track.length).toBe(Math.floor((sr - track.window) / track.hop) + 1);
    const mid = Math.floor(track.length / 2);
    expect(Math.abs(track.f0[mid] - 1000)).toBeLessThan(1);
  });
});

describe('whole-buffer analysis without a copy', () => {
  it('gives the stream analyser’s frames bit for bit, sync and async', async () => {
    const sr = 48000;
    const x = sine(660, sr, 2.37, 0.3, 0.05, 3);
    const s = new StreamAnalyzer(sr, 0.5);
    for (let i = 0; i < x.length; i += 2048) s.push(x.subarray(i, i + 2048));
    const want = s.finish();
    for (const got of [analyzeBufferSync(x, sr), await analyzeBuffer(x, sr)]) {
      expect(got.length).toBe(want.length);
      expect(Array.from(got.f0)).toEqual(Array.from(want.f0));
      expect(Array.from(got.clarity)).toEqual(Array.from(want.clarity));
      expect(Array.from(got.db)).toEqual(Array.from(want.db));
    }
  });

  it('caps the recorder buffer’s growth and hands the samples over without a copy', () => {
    const sr = 1000;
    const s = new StreamAnalyzer(sr, 1, 5);
    const x = sine(50, sr, 4.5);
    for (let i = 0; i < x.length; i += 256) s.push(x.subarray(i, i + 256));
    const audio = s.takeAudio();
    expect(Array.from(audio)).toEqual(Array.from(x));
    expect(audio.buffer.byteLength).toBe(5 * sr * 4); // 1 → 2 → 4 → 5 s, not 8
    // Past the cap it still grows.
    const t = new StreamAnalyzer(sr, 1, 2);
    t.push(new Float32Array(3500));
    expect(t.takeAudio().length).toBe(3500);
  });
});
