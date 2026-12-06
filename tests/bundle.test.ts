import { describe, expect, it } from 'vitest';
import { analyzeBufferSync } from '../src/dsp/pitch';
import { createTune, engineInput } from '../src/core/tune';
import { analyzeWithEngine } from '../src/core/engine';
import { DEFAULT_SETTINGS } from '../src/core/settings';
import { decodeWav } from '../src/audio/wav';
import { BUNDLE_FORMAT, type BenchmarkClip, buildBundle, buildBundleParts, guessInputType, makeManifest, parseBundle } from '../src/core/bundle';
import { unzipStored, zipStore } from '../src/core/zip';
import { MELODIES, encodeWav, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';

const SR = 48000;

function clip(melody: Array<[number, number]>, title: string, seed: number): BenchmarkClip {
  const notes = timeMelody(melody, { qpm: 100, legato: 0.85, jitterSec: 0.01, seed });
  const audio = synthWhistle({ notes, sampleRate: SR, detuneCents: 15, vibratoCents: 20, seed });
  const tune = createTune(
    {
      frames: analyzeBufferSync(audio, SR),
      durationSec: audio.length / SR,
      sampleRate: SR,
      source: 'mic',
      title,
      capture: {
        trackSettings: { sampleRate: 48000, channelCount: 1, echoCancellation: false },
        trackLabel: 'iPhone Microphone',
        requested: { echoCancellation: false },
        contextSampleRate: 48000,
        metronome: false,
        userAgent: 'test',
        standalone: true,
        recordedAt: '2026-12-01T10:00:00.000Z',
      },
    },
    DEFAULT_SETTINGS,
  );
  const label = { inputType: guessInputType(tune), verified: true, notes: `${title}, kitchen` };
  return { manifest: makeManifest(tune, label, DEFAULT_SETTINGS, '1.0.0+test'), wav: encodeWav(audio, SR) };
}

const ode = clip(MELODIES.odeToJoy, 'Ode to Joy', 1);

function same(a: Uint8Array, b: Uint8Array) {
  return Buffer.from(a).equals(Buffer.from(b));
}

describe('benchmark bundle', () => {
  it('round-trips one clip with its files at the root', () => {
    const zip = buildBundle([ode]);
    expect(unzipStored(zip).map((e) => e.name)).toEqual(['bundle.json', 'audio.wav']);
    const [back] = parseBundle(zip);
    expect(back.manifest).toEqual(JSON.parse(JSON.stringify(ode.manifest)));
    expect(back.manifest.format).toBe(BUNDLE_FORMAT);
    expect(back.manifest.label).toEqual({ inputType: 'whistle', verified: true, notes: 'Ode to Joy, kitchen' });
    expect(back.manifest.tune.benchmark).toEqual(back.manifest.label);
    expect(back.manifest.tune.capture?.trackLabel).toBe('iPhone Microphone');
    expect(back.manifest.tune.score.notes.length).toBe(MELODIES.odeToJoy.length);
    expect(same(back.wav, ode.wav)).toBe(true);
    const { samples, sampleRate } = decodeWav(back.wav.slice().buffer);
    expect(sampleRate).toBe(SR);
    expect(samples.length).toBe((ode.wav.length - 44) / 2);
  });

  it('round-trips the analysis info of a tune made with the earlier new engine (v2)', () => {
    const notes = timeMelody(MELODIES.odeToJoy, { qpm: 100, legato: 0.85, seed: 4 });
    const audio = synthWhistle({ notes, sampleRate: SR, seed: 4 });
    const r = analyzeWithEngine('v2', audio, SR);
    const tune = createTune({ ...engineInput(r), durationSec: audio.length / SR, sampleRate: SR, source: 'mic', title: 'v2' }, DEFAULT_SETTINGS);
    const label = { inputType: 'whistle' as const, verified: true, notes: '' };
    const [back] = parseBundle(buildBundle([{ manifest: makeManifest(tune, label, DEFAULT_SETTINGS, '1.0.0+test'), wav: encodeWav(audio, SR) }]));
    expect(back.manifest.tune.analysis).toEqual(r.analysis);
    expect(back.manifest.tune.analysis?.engine).toBe('v2');
    expect(back.manifest.tune.analysis?.source).toBe('whistle');
    expect(back.manifest.tune.analysis?.routing?.reason).toMatch(/whistle-like/);
    expect(back.manifest.tune.detection.options).toEqual(tune.detection.options);
    expect(back.manifest.settings.engine).toBe('v3');
  });

  it('writes pretty-printed JSON', () => {
    const json = new TextDecoder().decode(unzipStored(buildBundle([ode]))[0].data);
    expect(json.startsWith('{\n  "format": "tune-whistler-benchmark"')).toBe(true);
  });

  it('round-trips three clips, one folder each', () => {
    const clips = [ode, clip(MELODIES.twinkle, 'Twinkle', 2), clip(MELODIES.jacques, 'Frère Jacques', 3)];
    const zip = buildBundle(clips);
    const names = unzipStored(zip).map((e) => e.name);
    expect(names).toHaveLength(6);
    expect(names[0]).toBe(`Ode-to-Joy-${ode.manifest.tune.id}/bundle.json`);
    expect(names[5]).toMatch(/^Frere-Jacques-.+\/audio\.wav$/);
    const back = parseBundle(zip);
    expect(back.map((c) => c.manifest.tune.title)).toEqual(['Ode to Joy', 'Twinkle', 'Frère Jacques']);
    back.forEach((c, i) => {
      expect(same(c.wav, clips[i].wav)).toBe(true);
      expect(c.manifest.tune.id).toBe(clips[i].manifest.tune.id);
    });
  });

  it('splits large exports into parts under the limit', () => {
    const clips = [ode, clip(MELODIES.twinkle, 'Twinkle', 2), clip(MELODIES.jacques, 'Frère Jacques', 3)];
    const one = ode.wav.length;
    // Room for two clips per part, not three.
    const parts = buildBundleParts(clips, one * 2 + 40_000);
    expect(parts.length).toBe(2);
    parts.forEach((p) => expect(p.length).toBeLessThanOrEqual(one * 2 + 40_000));
    expect(parts.flatMap((p) => parseBundle(p)).map((c) => c.manifest.tune.title)).toEqual(['Ode to Joy', 'Twinkle', 'Frère Jacques']);
    // A clip bigger than the limit still gets a part of its own.
    expect(buildBundleParts(clips, 1000).length).toBe(3);
  });

  it('guesses hum for low melodies', () => {
    const low = clip(MELODIES.odeToJoy.map(([m, b]) => [m - 24, b] as [number, number]), 'Low', 4);
    expect(guessInputType(low.manifest.tune)).toBe('hum');
  });

  it('rejects archives that are not bundles', () => {
    const enc = new TextEncoder();
    expect(() => parseBundle(zipStore([{ name: 'audio.wav', data: ode.wav }]))).toThrow(/No bundle\.json/);
    const wrong = { ...ode.manifest, format: 'something-else' };
    const bad = zipStore([
      { name: 'bundle.json', data: enc.encode(JSON.stringify(wrong)) },
      { name: 'audio.wav', data: ode.wav },
    ]);
    expect(() => parseBundle(bad)).toThrow(/format is "something-else"/);
    const noWav = zipStore([{ name: 'x/bundle.json', data: enc.encode(JSON.stringify(ode.manifest)) }]);
    expect(() => parseBundle(noWav)).toThrow(/no audio\.wav/);
    const v2 = zipStore([{ name: 'bundle.json', data: enc.encode(JSON.stringify({ ...ode.manifest, formatVersion: 2 })) }]);
    expect(() => parseBundle(v2)).toThrow(/formatVersion 2/);
  });
});
