import { describe, expect, it } from 'vitest';
import { decodeWav, encodeWav, encodeWavAsync } from '../src/audio/wav';

describe('wav', () => {
  it('round-trips 16-bit mono', async () => {
    const x = new Float32Array(1000).map((_, i) => Math.sin(i / 10) * 0.5);
    const blob = encodeWav(x, 44100);
    const { samples, sampleRate } = decodeWav(await blob.arrayBuffer());
    expect(sampleRate).toBe(44100);
    expect(samples.length).toBe(1000);
    for (let i = 0; i < 1000; i++) expect(Math.abs(samples[i] - x[i])).toBeLessThan(1e-4);
  });
});

describe('encodeWavAsync', () => {
  it('writes the same bytes as encodeWav, in chunks', async () => {
    const x = new Float32Array(10001).map((_, i) => Math.sin(i / 7) * 1.2);
    const a = new Uint8Array(await encodeWav(x, 48000).arrayBuffer());
    const b = new Uint8Array(await (await encodeWavAsync(x, 48000, 1000)).arrayBuffer());
    expect(Buffer.from(b).equals(Buffer.from(a))).toBe(true);
  });
});
