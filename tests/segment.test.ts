import { describe, expect, it } from 'vitest';
import { analyzeTake } from '../src/dsp/analyze';
import type { FrameTrack } from '../src/dsp/pitch';
import { DEFAULT_SEGMENT, segmentNotes } from '../src/dsp/segment';
import { addReverb } from '../scripts/whistle-synth.mjs';

const SR = 48000;
const HOP = 480;

/** A frame track from per-frame pitch (MIDI, NaN = silence) with clean voicing. */
function track(pitch: number[], o: { db?: number[]; clarity?: number[]; onset?: number[] } = {}): FrameTrack {
  const n = pitch.length;
  const f0 = new Float32Array(n);
  const clarity = new Float32Array(n);
  const db = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = pitch[i];
    f0[i] = Number.isFinite(p) ? 440 * 2 ** ((p - 69) / 12) : 0;
    clarity[i] = o.clarity?.[i] ?? (Number.isFinite(p) ? 0.99 : 0.1);
    db[i] = o.db?.[i] ?? (Number.isFinite(p) ? -20 : -70);
  }
  return { sampleRate: SR, hop: HOP, window: 1024, length: n, f0, clarity, db, ...(o.onset ? { onset: Float32Array.from(o.onset) } : {}) };
}

const frames = (ms: number) => Math.round(ms / 10);
const hold = (midi: number, ms: number) => new Array<number>(frames(ms)).fill(midi);
const silence = (ms: number) => new Array<number>(frames(ms)).fill(NaN);
const midis = (t: FrameTrack, opts = {}) => segmentNotes(t, opts).notes.map((n) => n.midi);

describe('segmentNotes (global note segmentation)', () => {
  it('two notes joined by a glide are two notes', () => {
    const glide = Array.from({ length: frames(80) }, (_, i) => 72 + (2 * (i + 0.5)) / frames(80));
    expect(midis(track([...silence(200), ...hold(72, 400), ...glide, ...hold(74, 400), ...silence(200)]))).toEqual([72, 74]);
  });

  it('a 150-cent, 80 ms scoop belongs to its note, whose onset is the start of the scoop', () => {
    const n = frames(80);
    const scoop = Array.from({ length: n }, (_, i) => 74 - 1.5 * (1 - i / n) ** 2);
    const t = track([...silence(300), ...scoop, ...hold(74, 400), ...silence(300)]);
    const { notes } = segmentNotes(t);
    expect(notes.map((x) => x.midi)).toEqual([74]);
    // The scoop starts at frame 30, whose centre is 30·10 ms + 1024/2 samples.
    const scoopStart = (frames(300) * HOP + 512) / SR - 0.005;
    expect(Math.abs(notes[0].start - scoopStart)).toBeLessThan(0.011);
    expect(Math.abs(notes[0].pitch - 74)).toBeLessThan(0.05);
  });

  it('vibrato of ±40 cents stays one note', () => {
    const vib = Array.from({ length: frames(1200) }, (_, i) => 76 + 0.4 * Math.sin((2 * Math.PI * 6 * i) / 100));
    expect(midis(track([...silence(200), ...vib, ...silence(200)]))).toEqual([76]);
  });

  it('a same-pitch repeat is two notes only with onset evidence', () => {
    const p = [...silence(200), ...hold(79, 400), ...hold(79, 400), ...silence(200)];
    const db: number[] = p.map((x) => (Number.isFinite(x) ? -20 : -70));
    // A shallow 6 dB dip at the re-articulation (reverb filled the rest of it).
    const at = frames(600);
    for (let k = -2; k <= 1; k++) db[at + k] = -26;
    const onset = new Array<number>(p.length).fill(0);
    expect(midis(track(p, { db, onset }))).toEqual([79]);
    onset[at] = 2 * DEFAULT_SEGMENT.repeatEvidence;
    const { notes } = segmentNotes(track(p, { db, onset }));
    expect(notes.map((x) => x.midi)).toEqual([79, 79]);
    expect(Math.abs(notes[1].start - (at * HOP + 512) / SR + 0.005)).toBeLessThan(0.011);
  });

  it('a breath-noise burst between two notes is a rest, not a note', () => {
    const p = [...silence(200), ...hold(72, 400), ...silence(100), ...new Array(frames(150)).fill(0), ...silence(100), ...hold(76, 400), ...silence(200)];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const clarity: number[] = [];
    const db: number[] = [];
    const pitch = p.map((x) => {
      if (x === 0) {
        clarity.push(0.3 + 0.2 * rnd());
        db.push(-32);
        return 60 + 30 * rnd();
      }
      clarity.push(Number.isFinite(x) ? 0.99 : 0.1);
      db.push(Number.isFinite(x) ? -20 : -70);
      return x;
    });
    expect(midis(track(pitch, { clarity, db }))).toEqual([72, 76]);
  });

  it('a note right between two semitones takes the one in the key; a chromatic note stays', () => {
    // C major, in tune: C D E F G A G E C with one note at F♯ + 47 cents (G − 53).
    const tune = [60, 62, 64, 65, 67, 69, 67, 64, 60, 62, 64, 60];
    const build = (odd: number) => tune.flatMap((m, i) => [...(i === 5 ? hold(odd, 300) : hold(m, 300)), ...silence(60)]);
    const ambiguous = midis(track([...silence(200), ...build(66.47)]));
    expect(ambiguous[5]).toBe(67);
    const chromatic = midis(track([...silence(200), ...build(66.1)]));
    expect(chromatic[5]).toBe(66);
    // Without the key prior, plain rounding.
    expect(midis(track([...silence(200), ...build(66.47)]), { params: { keyPrior: 0 } })[5]).toBe(66);
  });

  it('keeps quieter and less tonal notes as the sensitivity rises', () => {
    const quiet = (db: number, clarity: number) => {
      const p = [...silence(200), ...hold(70, 300), ...silence(80), ...hold(72, 300), ...silence(80), ...hold(80, 300), ...silence(80), ...hold(74, 300), ...silence(200)];
      const from = p.length - frames(200 + 300 + 80 + 300);
      const to = from + frames(300);
      return track(p, {
        db: p.map((x, i) => (!Number.isFinite(x) ? -75 : i >= from && i < to ? db : -20)),
        clarity: p.map((x, i) => (!Number.isFinite(x) ? 0.1 : i >= from && i < to ? clarity : 0.99)),
      });
    };
    const kept = (t: FrameTrack, sensitivity: number) => segmentNotes(t, { sensitivity }).notes.some((n) => n.midi === 80);
    for (const t of [quiet(-50, 0.95), quiet(-30, 0.8)]) {
      expect(kept(t, 0)).toBe(false);
      expect(kept(t, 1)).toBe(true);
    }
    // A note whose frames are barely periodic is not a note at any sensitivity.
    expect(kept(quiet(-20, 0.6), 1)).toBe(false);
  });

  it('copes with empty and very short input', () => {
    expect(segmentNotes(track([])).notes).toEqual([]);
    expect(segmentNotes(track(silence(50))).notes).toEqual([]);
    const r = segmentNotes(track([NaN, 70, 70, NaN]));
    expect(r.notes.length).toBeLessThanOrEqual(1);
  });

  it('gives each note a confidence and a doubt', () => {
    const { notes } = segmentNotes(track([...silence(200), ...hold(72, 400), ...silence(100), ...hold(74, 400), ...silence(200)]));
    for (const n of notes) {
      expect(n.confidence).toBeGreaterThanOrEqual(0);
      expect(n.confidence).toBeLessThanOrEqual(1);
      expect(['pitch', 'merge', 'split', 'onset']).toContain(n.doubt);
    }
  });

  it('is deterministic', () => {
    const vib = Array.from({ length: 900 }, (_, i) => 70 + 3 * Math.floor(i / 75) % 5 + 0.3 * Math.sin(i / 3));
    const t = track(vib);
    expect(JSON.stringify(segmentNotes(t))).toBe(JSON.stringify(segmentNotes(t)));
  });

  it('decodes a 30 s take in well under a second', () => {
    // 3000 frames: a melody of 250 ms notes over two octaves with vibrato and short gaps.
    const p: number[] = [];
    for (let k = 0; p.length < 3000; k++) {
      const m = 70 + ((k * 7) % 24);
      for (let i = 0; i < 22; i++) p.push(m + 0.3 * Math.sin(i / 2));
      p.push(NaN, NaN, NaN);
    }
    const t = track(p.slice(0, 3000));
    const t0 = performance.now();
    const { notes } = segmentNotes(t);
    expect(performance.now() - t0).toBeLessThan(1000);
    expect(notes.length).toBe(120);
  });
});

describe('onset strength', () => {
  /** A 1.3 kHz whistle-like tone with ±25-cent vibrato, re-articulated by a 20 dB, 40 ms dip. */
  function rearticulated(): { x: Float32Array; dipSec: number } {
    const dur = 1.6;
    const dipSec = 0.8;
    const x = new Float32Array(Math.round(dur * SR));
    let phase = 0;
    for (let s = 0; s < x.length; s++) {
      const t = s / SR;
      const f = 1300 * 2 ** ((0.25 * Math.sin(2 * Math.PI * 5.5 * t)) / 12);
      phase += (2 * Math.PI * f) / SR;
      let env = Math.min(1, t / 0.03, (dur - t) / 0.03);
      const u = (t - (dipSec - 0.02)) / 0.04;
      if (u > 0 && u < 1) env *= 1 - 0.9 * (0.5 - 0.5 * Math.cos(2 * Math.PI * u));
      x[s] = 0.3 * env * Math.sin(phase) + 0.001 * Math.sin(s * 12.9898) * 0.5;
    }
    return { x, dipSec };
  }

  function evidence(x: Float32Array, dipSec: number) {
    const { frames } = analyzeTake(x, SR, { onsets: true });
    const on = frames.onset!;
    const at = (sec: number) => Math.round((sec * SR - frames.window / 2) / frames.hop);
    let atDip = 0;
    for (let i = at(dipSec) - 3; i <= at(dipSec) + 3; i++) atDip = Math.max(atDip, on[i]);
    let held = 0;
    for (let i = at(0.25); i < at(0.65); i++) held = Math.max(held, on[i]);
    for (let i = at(0.95); i < at(1.4); i++) held = Math.max(held, on[i]);
    return { atDip, held };
  }

  it('marks a re-articulation and not the vibrato of the held tone', () => {
    const { x, dipSec } = rearticulated();
    const { atDip, held } = evidence(x, dipSec);
    expect(atDip).toBeGreaterThan(DEFAULT_SEGMENT.repeatEvidence);
    expect(held).toBeLessThan(DEFAULT_SEGMENT.repeatEvidence);
  });

  it('still marks it in a reverberant room (RT60 0.6 s) that fills the dip', () => {
    const { x, dipSec } = rearticulated();
    const wet = addReverb(x, SR, { rt60: 0.6, wet: 0.4, seed: 3 });
    const { atDip, held } = evidence(wet, dipSec);
    expect(atDip).toBeGreaterThan(DEFAULT_SEGMENT.repeatEvidence);
    expect(held).toBeLessThan(DEFAULT_SEGMENT.repeatEvidence);
  });

  it('is only computed when asked for', () => {
    const { x } = rearticulated();
    expect(analyzeTake(x, SR).frames.onset).toBeUndefined();
  });
});
