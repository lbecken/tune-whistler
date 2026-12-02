import { describe, expect, it } from 'vitest';
import { engrave, isWritable } from '../src/music/engrave';
import { toMusicXml } from '../src/music/musicxml';
import { toAbc } from '../src/music/abc';
import { METERS, barTicks, type Score } from '../src/music/score';
import { rng } from '../scripts/whistle-synth.mjs';

function randomScore(seed: number): Score {
  const r = rng(seed);
  const meter = METERS[Math.floor(r() * METERS.length)];
  const bar = barTicks(meter);
  const notes = [];
  let t = 0;
  for (let i = 0; i < 24; i++) {
    const dur = 3 * (1 + Math.floor(r() * 10));
    if (r() < 0.15) t += 3 * (1 + Math.floor(r() * 6)); // a rest
    notes.push({ id: i + 1, midi: 55 + Math.floor(r() * 30), start: t, dur });
    t += dur;
  }
  return {
    qpm: 90,
    meter,
    key: { fifths: Math.floor(r() * 12) - 5, mode: r() < 0.5 ? 'major' : 'minor' },
    pickup: r() < 0.5 ? 0 : 3 * Math.floor(r() * (bar / 3)),
    notes,
    nextId: 25,
  };
}

describe('engraving invariants on random scores', () => {
  for (let seed = 1; seed <= 150; seed++) {
    it(`seed ${seed}`, () => {
      const score = randomScore(seed);
      const measures = engrave(score);
      const bar = barTicks(score.meter);
      measures.forEach((m, i) => {
        const sum = m.events.reduce((s, e) => s + e.ticks, 0);
        expect(sum).toBe(m.length);
        expect(m.length).toBe(i === 0 && score.pickup > 0 ? score.pickup : bar);
        for (const e of m.events) expect(e.wholeBar || isWritable(e.ticks)).toBe(true);
      });
      // Every note's pieces add up to its length, and ties connect consecutive pieces.
      const pieces = measures.flatMap((m) => m.events).filter((e) => e.kind === 'note');
      for (const n of score.notes) {
        const mine = pieces.filter((p) => p.noteId === n.id);
        expect(mine.reduce((s, p) => s + p.ticks, 0)).toBe(n.dur);
        mine.forEach((p, i) => {
          expect(p.tieStop).toBe(i > 0);
          expect(p.tieStart).toBe(i < mine.length - 1);
        });
      }
      const xml = toMusicXml(score, 'x');
      expect(xml.split('<measure ').length - 1).toBe(measures.length);
      const { abc, map } = toAbc(score);
      expect(abc.trim().endsWith('|]')).toBe(true);
      expect(new Set(map.map((m) => m.noteId)).size).toBe(score.notes.length);
    });
  }
});
