import { describe, expect, it } from 'vitest';
import { Midi } from '@tonejs/midi';
import { engrave, splitSpan } from '../src/music/engrave';
import { toAbc } from '../src/music/abc';
import { toMusicXml } from '../src/music/musicxml';
import { toMidi } from '../src/music/midi';
import type { Score } from '../src/music/score';

function score(notes: Array<[number, number, number]>, extra: Partial<Score> = {}): Score {
  return {
    qpm: 100,
    meter: { num: 4, den: 4 },
    key: { fifths: 0, mode: 'major' },
    pickup: 0,
    notes: notes.map(([midi, start, dur], i) => ({ id: i + 1, midi, start, dur })),
    nextId: notes.length + 1,
    ...extra,
  };
}

describe('splitSpan', () => {
  const four = { meter: { num: 4, den: 4 } };
  it('keeps simple values whole', () => {
    expect(splitSpan(0, 18, four, false)).toEqual([18]); // dotted quarter on beat 1
    expect(splitSpan(0, 48, four, false)).toEqual([48]);
    expect(splitSpan(24, 24, four, false)).toEqual([24]);
  });
  it('shows the middle of a 4/4 bar', () => {
    expect(splitSpan(12, 24, four, false)).toEqual([12, 12]);
  });
  it('splits off-beat notes at the beat', () => {
    expect(splitSpan(3, 15, four, false)).toEqual([9, 6]);
  });
  it('allows the eighth–quarter–eighth syncopation', () => {
    expect(splitSpan(6, 12, four, false)).toEqual([12]);
  });
  it('shows beats in 6/8', () => {
    expect(splitSpan(0, 24, { meter: { num: 6, den: 8 } }, false)).toEqual([18, 6]);
  });
  it('does not let rests span beats', () => {
    expect(splitSpan(12, 24, four, true)).toEqual([12, 12]);
    expect(splitSpan(0, 24, four, true)).toEqual([24]);
  });
});

describe('engrave', () => {
  it('ties notes across barlines and pads the last bar with rests', () => {
    const m = engrave(score([[60, 0, 36], [62, 36, 24]]));
    expect(m).toHaveLength(2);
    const e = m[0].events;
    expect(e.map((x) => [x.ticks, x.tieStart, x.tieStop])).toEqual([[36, false, false], [12, true, false]]);
    expect(m[1].events.map((x) => [x.kind, x.ticks, x.tieStop])).toEqual([['note', 12, true], ['rest', 12, false], ['rest', 24, false]]);
  });

  it('prints accidentals once per bar and naturals when cancelled', () => {
    const m = engrave(score([[66, 0, 12], [66, 12, 12], [65, 24, 12], [66, 36, 12], [66, 48, 12]]));
    expect(m[0].events.map((x) => x.accidental)).toEqual([1, null, 0, 1]);
    expect(m[1].events[0].accidental).toBe(1);
  });

  it('beams eighths and sixteenths within a beat', () => {
    const m = engrave(score([[60, 0, 6], [62, 6, 6], [64, 12, 3], [65, 15, 3], [67, 18, 6], [69, 24, 24]]));
    expect(m[0].events.map((x) => x.beam)).toEqual([0, 0, 1, 1, 1, -1]);
  });

  it('starts with a partial measure for a pickup', () => {
    const m = engrave(score([[60, 0, 12], [65, 12, 48]], { pickup: 12 }));
    expect(m[0]).toMatchObject({ pickup: true, length: 12 });
    expect(m[1].events[0].ticks).toBe(48);
  });
});

describe('toAbc', () => {
  it('writes a small tune', () => {
    const { abc, map } = toAbc(score([[67, 0, 6], [69, 6, 6], [71, 12, 12], [72, 24, 24], [66, 48, 36]], { key: { fifths: 1, mode: 'major' } }), { title: 'Test' });
    expect(abc).toBe('X:1\nT:Test\nM:4/4\nL:1/16\nQ:1/4=100\nK:G\nG2A2 B4 c8 | F12 z4 |]\n');
    expect(map).toHaveLength(5);
    expect(abc.slice(map[2].start, map[2].end)).toBe('B4');
  });

  it('writes ties, accidentals, octaves and note names', () => {
    const { abc } = toAbc(score([[61, 0, 36], [84, 36, 24], [47, 60, 12]], { key: { fifths: -2, mode: 'minor' } }), { noteNames: 'letters', showTempo: false });
    expect(abc).toContain('K:Gm');
    expect(abc).toContain('"_C♯"^C12');
    expect(abc).toContain("\"_C\"c'4-");
    expect(abc).toContain("| c'4");
    expect(abc).toContain('"_B"=B,,4'); // B2, natural against the B♭ in the key
  });
});

function sumDurations(xml: string): number[] {
  return xml.split('<measure ').slice(1).map((m) => [...m.matchAll(/<duration>(\d+)<\/duration>/g)].reduce((s, x) => s + Number(x[1]), 0));
}

describe('toMusicXml', () => {
  it('produces balanced XML whose measures add up', () => {
    const xml = toMusicXml(score([[60, 0, 9], [62, 9, 3], [64, 12, 30], [65, 42, 18]], { meter: { num: 3, den: 4 }, pickup: 12 }), 'A & B');
    const tags = [...xml.matchAll(/<(\/?)([a-z-]+)[^>]*?(\/?)>/g)].filter((t) => !t[3]);
    const stack: string[] = [];
    for (const t of tags) {
      if (t[1]) expect(stack.pop()).toBe(t[2]);
      else stack.push(t[2]);
    }
    expect(stack).toEqual([]);
    expect(xml).toContain('<work-title>A &amp; B</work-title>');
    expect(xml).toContain('<measure number="0" implicit="yes">');
    expect(sumDurations(xml)).toEqual([12, 36, 36]);
    expect(xml).toContain('<beam number="2">backward hook</beam>');
  });
});

describe('toMidi', () => {
  it('round-trips through a MIDI parser', () => {
    const s = score([[67, 0, 12], [71, 12, 6], [74, 18, 30]], { qpm: 96, key: { fifths: 1, mode: 'major' }, meter: { num: 3, den: 4 }, pickup: 12 });
    const midi = new Midi(toMidi(s, 'My tune'));
    expect(midi.header.ppq).toBe(480);
    expect(Math.round(midi.header.tempos[0].bpm)).toBe(96);
    expect(midi.header.timeSignatures[0].timeSignature).toEqual([3, 4]);
    expect(midi.header.keySignatures[0]).toMatchObject({ key: 'G', scale: 'major' });
    expect(midi.name).toBe('My tune');
    // The parser drops the note-less conductor track of a format-1 file.
    expect(midi.tracks).toHaveLength(1);
    const notes = midi.tracks[0].notes;
    // The pickup sits at the end of an empty first bar (3/4: 24 ticks of silence × 40).
    expect(notes.map((n) => [n.midi, n.ticks, n.durationTicks])).toEqual([[67, 960, 480], [71, 1440, 240], [74, 1680, 1200]]);
  });
});
