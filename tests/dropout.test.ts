// Capture dropouts (DECISIONS.md D21): detection in the audio, the recorder's timeline, and the
// analysis bridging them.
import { describe, expect, it } from 'vitest';
import { CaptureTimeline, MAX_GAP_PAD_SEC } from '../src/audio/capture';
import { decodeWav, encodeWav } from '../src/audio/wav';
import { analyzeTake } from '../src/dsp/analyze';
import { DROPOUT_MAX_SEC, findDropouts, framesTouching, rangeStats } from '../src/dsp/dropout';
import { segmentNotes } from '../src/dsp/segment';
import { MELODIES, synthWhistle, timeMelody } from '../scripts/whistle-synth.mjs';
import { type HardVoice, hardTake } from '../bench/synthetic';

const SR = 48000;

/** Deterministic Gaussian noise. */
function noise(seed: number): () => number {
  let a = seed >>> 0;
  const u = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(Math.max(1e-12, u()))) * Math.cos(2 * Math.PI * u());
}

/**
 * Quiet-room noise at `floorDb` dBFS, with a 1.2 kHz tone (amplitude 0.2) from `from` to `to`
 * seconds (10 ms fades), `sec` long in all.
 */
function take(sec: number, from: number, to: number, floorDb = -65, hz = 1200): Float32Array {
  const n = Math.round(sec * SR);
  const x = new Float32Array(n);
  const g = noise(7);
  const floor = 10 ** (floorDb / 20);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.max(0, Math.min(1, (t - from) / 0.01, (to - t) / 0.01));
    x[i] = 0.2 * env * Math.sin(2 * Math.PI * hz * t) + floor * g();
  }
  return x;
}

const zero = (x: Float32Array, atSec: number, ms: number) => {
  const s = Math.round(atSec * SR);
  const e = s + Math.round((ms / 1000) * SR);
  x.fill(0, s, e);
  return { start: s, end: e };
};

describe('findDropouts', () => {
  it('finds a 10 ms block of zeros inside a tone, exactly', () => {
    const x = take(2, 0.3, 1.7);
    const r = zero(x, 1.0, 10);
    expect(findDropouts(x, SR)).toEqual([r]);
  });

  it('finds several, also inside a hum and with a DC offset outside the gap', () => {
    const x = take(2, 0.3, 1.7, -60, 110);
    for (let i = 0; i < x.length; i++) x[i] += 0.01;
    const a = zero(x, 0.6, 3);
    const b = zero(x, 1.2, 20);
    expect(findDropouts(x, SR)).toEqual([a, b]);
  });

  it('leaves digital silence at the start and end of a take alone', () => {
    const x = take(2, 0.3, 1.7);
    x.fill(0, 0, Math.round(0.02 * SR)); // short leading silence (shorter than the bridge limit)
    x.fill(0, x.length - Math.round(0.5 * SR));
    expect(findDropouts(x, SR)).toEqual([]);
  });

  it('leaves runs longer than the bridge limit alone (a real gap in the take)', () => {
    const x = take(2, 0.3, 1.7);
    zero(x, 1.0, DROPOUT_MAX_SEC * 1000 + 5);
    expect(findDropouts(x, SR)).toEqual([]);
  });

  it('leaves zero runs between quiet stretches alone (a muted input, not inside a note)', () => {
    const x = take(3, 0.3, 1.0);
    zero(x, 1.8, 10);
    expect(findDropouts(x, SR)).toEqual([]);
  });

  it('finds nothing in a take that is all digital silence, quickly', () => {
    const x = new Float32Array(SR * 60);
    const t0 = performance.now();
    expect(findDropouts(x, SR)).toEqual([]);
    expect(performance.now() - t0).toBeLessThan(500);
  });

  it('handles a take of tiny noise mostly at zero without slowing down or bridging', () => {
    // Very quiet dithered silence in 16 bits: most samples 0, the rest ±1 step.
    const g = noise(3);
    const x = new Float32Array(SR * 30).map(() => Math.round(0.4 * g()) / 32768);
    const t0 = performance.now();
    expect(findDropouts(x, SR)).toEqual([]);
    expect(performance.now() - t0).toBeLessThan(1000);
  });

  it('a real 30 ms dip to −25 dB (with noise) is not a dropout', () => {
    const x = take(2, 0.3, 1.7);
    const s = Math.round(1.0 * SR);
    const len = Math.round(0.03 * SR);
    for (let i = 0; i < len; i++) {
      const dip = 1 - (1 - 10 ** (-25 / 20)) * 0.5 * (1 - Math.cos((2 * Math.PI * i) / len));
      x[s + i] *= dip;
    }
    expect(findDropouts(x, SR)).toEqual([]);
  });

  it('a quiet room stored as a 16-bit WAV has no dropouts; a dropout survives the round trip', async () => {
    const x = take(3, 0.5, 1.5, -80); // −80 dBFS ≈ 3 steps of 16-bit noise in the silences
    const quiet = decodeWav(await encodeWav(x, SR).arrayBuffer()).samples;
    expect(findDropouts(quiet, SR)).toEqual([]);
    const r = zero(x, 1.0, 10);
    const y = decodeWav(await encodeWav(x, SR).arrayBuffer()).samples;
    expect(findDropouts(y, SR)).toEqual([r]);
  });

  it('summarises ranges in ms', () => {
    expect(rangeStats([{ start: 0, end: 480 }, { start: 1000, end: 1960 }], SR)).toEqual({ count: 2, totalMs: 30, maxMs: 20 });
  });

  it('maps ranges to the frames whose windows touch them', () => {
    // hop 480, window 2048: frame i covers [480 i, 480 i + 2048).
    expect(framesTouching([{ start: 10000, end: 10480 }], 100, 480, 0, 2048)).toEqual([[17, 21]]);
    expect(framesTouching([{ start: 10000, end: 10480 }, { start: 11000, end: 11100 }], 100, 480, 0, 2048)).toEqual([[17, 23]]);
    expect(framesTouching([{ start: 0, end: 100 }], 3, 480, 0, 2048)).toEqual([[0, 0]]);
  });
});

describe('CaptureTimeline (recorder blocks → take)', () => {
  const block = (len: number, v = 0.5) => new Float32Array(len).fill(v);
  const concat = (parts: Float32Array[][]) => {
    const flat = parts.flat();
    const out = new Float32Array(flat.reduce((s, p) => s + p.length, 0));
    let o = 0;
    for (const p of flat) {
      out.set(p, o);
      o += p.length;
    }
    return out;
  };

  it('passes contiguous blocks through unchanged', () => {
    const t = new CaptureTimeline(SR);
    const a = block(2048);
    expect(t.accept(1000, a)).toEqual([a]);
    expect(t.accept(3048, block(2048))[0].length).toBe(2048);
    expect(t.accept(undefined, block(100))[0].length).toBe(100);
    expect(t.length).toBe(4196);
    expect(t.gaps).toEqual([]);
  });

  it('pads lost samples with zeros of exactly the lost length', () => {
    const t = new CaptureTimeline(SR);
    const out = concat([t.accept(0, block(2048)), t.accept(2048 + 441, block(2048)), t.accept(4096 + 441, block(2048))]);
    expect(out.length).toBe(3 * 2048 + 441);
    expect(Array.from(out.subarray(2048, 2048 + 441)).every((v) => v === 0)).toBe(true);
    expect(out[2047]).toBe(0.5);
    expect(out[2048 + 441]).toBe(0.5);
    expect(t.gaps).toEqual([{ start: 2048, end: 2489, lostSamples: 441 }]);
  });

  it('caps the padding of a long gap', () => {
    const t = new CaptureTimeline(SR);
    t.accept(0, block(100));
    const out = t.accept(100 + 5 * SR, block(100));
    expect(out[0].length).toBe(MAX_GAP_PAD_SEC * SR);
    expect(t.gaps[0].lostSamples).toBe(5 * SR);
  });

  it('drops samples for times already recorded (overlap, duplicate block)', () => {
    const t = new CaptureTimeline(SR);
    t.accept(0, block(2048, 0.1));
    const overlap = t.accept(2000, block(2048, 0.2));
    expect(overlap.length).toBe(1);
    expect(overlap[0].length).toBe(2000);
    expect(t.accept(0, block(2048, 0.3))).toEqual([]); // a duplicate: nothing new
    expect(t.accept(4048, block(10))[0].length).toBe(10); // and the timeline goes on
    expect(t.length).toBe(4058);
    expect(t.overlapCount).toBe(2);
    expect(t.gaps).toEqual([]);
  });

  it('reports lost samples, overlaps, and the zero runs the analysis will bridge', () => {
    const x = take(2, 0.2, 1.8);
    const t = new CaptureTimeline(SR);
    const parts: Float32Array[][] = [];
    let frame = 0;
    for (let i = 0; i < x.length; i += 2048) {
      if (i === 2048 * 20) frame += 480; // 10 ms lost inside the tone
      parts.push(t.accept(frame, x.subarray(i, i + 2048)));
      frame += Math.min(2048, x.length - i);
    }
    const audio = concat(parts);
    expect(audio.length).toBe(x.length + 480);
    const s = t.stats(audio);
    expect(s.lost).toEqual({ count: 1, totalMs: 10, maxMs: 10, atSec: [0.853] });
    expect(s.overlaps).toEqual({ count: 0, totalMs: 0 });
    // The padded gap is the one zero run inside sound: both sources agree.
    expect(s.zeroRuns).toEqual({ count: 1, totalMs: 10, maxMs: 10, atSec: [0.853] });
    expect(findDropouts(audio, SR)).toEqual([{ start: t.gaps[0].start, end: t.gaps[0].end }]);
  });
});

describe('the v3 analysis bridges dropouts', () => {
  type Note = { midi: number; start: number };
  const v3 = (x: Float32Array, sr: number, bridgeDropouts = true) => {
    const a = analyzeTake(x, sr, { onsets: true, bridgeDropouts });
    return { notes: segmentNotes(a.frames, {}).notes as Note[], dropouts: a.dropouts };
  };
  /** Same pitch sequence, onsets within one frame (10 ms). */
  const same = (a: Note[], b: Note[]) => a.length === b.length && a.every((n, i) => n.midi === b[i].midi && Math.abs(n.start - b[i].start) <= 0.0105);
  const describeNotes = (n: Note[]) => n.map((q) => `${q.midi}@${q.start.toFixed(3)}`).join(' ');

  // Hard development takes (bench/synthetic.ts): reverberant whistles, a reverberant hum with
  // AGC, a dry hum with AGC and clipping.
  const takes: Array<[HardVoice, number]> = [
    ['whistle', 3],
    ['whistle', 6],
    ['hum', 1],
    ['hum', 3],
  ];
  takes.forEach(([voice, seed], t) => {
    it(`${voice}-hard #${seed}: 10 and 20 ms zero blocks inside notes change nothing`, () => {
      const take = hardTake(voice, seed);
      const sr = take.synth.sampleRate!;
      const clean = synthWhistle({ notes: take.notes, ...take.synth });
      const ref = v3(clean, sr);
      expect(ref.dropouts).toEqual([]);
      // Inside the three longest notes, away from their attack and release.
      const long = [...take.notes].sort((a, b) => b.dur - a.dur).slice(0, 3);
      // One to three blocks (alternating per take, to keep the test fast).
      const variants = t % 2 === 0 ? [[10, 1], [20, 3]] : [[10, 3], [20, 2]];
      for (const [ms, count] of variants) {
        const x = clean.slice();
        const ranges = long.slice(0, count).map((n, k) => zero2(x, sr, n.start + 0.15 + (0.3 + 0.2 * k) * (n.dur - 0.3), ms));
        const got = v3(x, sr);
        expect(got.dropouts).toEqual(ranges.sort((a, b) => a.start - b.start));
        expect(same(got.notes, ref.notes), `${ms} ms ×${count}\n${describeNotes(ref.notes)}\n${describeNotes(got.notes)}`).toBe(true);
        // Without the bridge the glitches are heard (a check that the test means something).
        if (ms === 20) expect(same(v3(x, sr, false).notes, ref.notes)).toBe(false);
      }
    });
  });

  it('the smoke test take (Ode to Joy) with 10 ms zero blocks inside notes keeps its 30 notes', async () => {
    // As scripts/make-whistle.mjs writes fixtures/whistle.wav, through the 16-bit WAV.
    const sr = 48000;
    const notes = timeMelody(MELODIES.odeToJoy, { qpm: 120, start: 1.2, legato: 0.85, jitterSec: 0.012, seed: 11 });
    const audio = synthWhistle({ notes, sampleRate: sr, detuneCents: 25, vibratoCents: 20, noiseDb: -26, floorDb: -58, tail: 1.5, seed: 4 });
    const clean = decodeWav(await encodeWav(audio, sr).arrayBuffer()).samples;
    const ref = v3(clean, sr);
    expect(ref.notes.length).toBe(30);
    const x = clean.slice();
    for (const i of [2, 7, 13, 20, 27]) zero2(x, sr, notes[i].start + notes[i].dur / 2, 10);
    const got = v3(x, sr);
    expect(got.dropouts.length).toBe(5);
    expect(same(got.notes, ref.notes), `${describeNotes(ref.notes)}\n${describeNotes(got.notes)}`).toBe(true);
    expect(v3(x, sr, false).notes.length).toBeGreaterThan(30);
  });

  it('a real re-articulation (a level dip) right next to dropouts is still heard', () => {
    const sr = 48000;
    const notes = [
      { midi: 79, start: 0.4, dur: 0.6 },
      { midi: 79, start: 1.0, dur: 0.6, tongued: true },
      { midi: 81, start: 1.6, dur: 0.5, tongued: true },
      { midi: 81, start: 2.1, dur: 0.7, tongued: true },
    ];
    const realism = { dips: { db: [12, 18] as [number, number], sec: [0.03, 0.05] as [number, number] }, reverb: { rt60: 0.5, wet: 0.3 }, background: { snrDb: 30 } };
    const clean = synthWhistle({ notes, sampleRate: sr, seed: 5, realism, tail: 0.4 });
    const ref = v3(clean, sr);
    expect(ref.notes.map((n) => n.midi)).toEqual([79, 79, 81, 81]);
    const x = clean.slice();
    // 10 ms zero blocks 100 ms before and after the first re-attack, 20 ms ones around the last.
    zero2(x, sr, 0.9, 10);
    zero2(x, sr, 1.1, 10);
    zero2(x, sr, 2.0, 20);
    zero2(x, sr, 2.2, 20);
    const got = v3(x, sr);
    expect(got.dropouts.length).toBe(4);
    expect(same(got.notes, ref.notes), `${describeNotes(ref.notes)}\n${describeNotes(got.notes)}`).toBe(true);
  });

  it('known limit: lost samples without zeros (a pure phase jump in a steady tone) are heard like a re-attack', () => {
    // 1.5 s of a steady 1.2 kHz whistle; 0.2 ms (10 samples, a quarter of a period) are removed in
    // the middle: no level change, no zeros, only the phase jumps. The phase cue fires on it as it
    // would on a tongued re-attack, which it cannot be told apart from; findDropouts sees
    // nothing to bridge. Documents today's behaviour (D21).
    const sr = 48000;
    const tone = synthWhistle({ notes: [{ midi: 74.6, start: 0.3, dur: 1.5 }], sampleRate: sr, seed: 9, vibratoCents: 0, tail: 0.3 });
    const cut = Math.round(1.05 * sr);
    const jumped = new Float32Array(tone.length - 10);
    jumped.set(tone.subarray(0, cut));
    jumped.set(tone.subarray(cut + 10), cut);
    expect(findDropouts(jumped, sr)).toEqual([]);
    expect(v3(tone, sr).notes.length).toBe(1);
    expect(v3(jumped, sr).notes.length).toBe(KNOWN_PHASE_JUMP_NOTES);
  });
});

/** What a phase jump in a held note gives today (1: ignored, 2: heard as a re-attack). */
const KNOWN_PHASE_JUMP_NOTES = 2;

function zero2(x: Float32Array, sr: number, atSec: number, ms: number) {
  const s = Math.round(atSec * sr);
  const e = s + Math.round((ms / 1000) * sr);
  x.fill(0, s, e);
  return { start: s, end: e };
}
