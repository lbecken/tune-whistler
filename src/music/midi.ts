// Standard MIDI File writer (format 1: a conductor track and a melody track).
//
// We write our own instead of using @tonejs/midi for export: its encoder writes key signatures
// with the wrong sign offset (C major comes out as 14 sharps). It is still used in the tests to
// read our files back. See DECISIONS.md D7.
import { type Score, TPQ, barTicks, isCompound } from './score';

export const PPQ = 480;

function vlq(n: number): number[] {
  const bytes = [n & 0x7f];
  n >>>= 7;
  while (n > 0) {
    bytes.unshift((n & 0x7f) | 0x80);
    n >>>= 7;
  }
  return bytes;
}

function text(s: string): number[] {
  return Array.from(new TextEncoder().encode(s));
}

interface Ev {
  tick: number;
  order: number;
  data: number[];
}

function chunk(type: string, body: number[]): number[] {
  const len = body.length;
  return [...text(type), (len >>> 24) & 0xff, (len >>> 16) & 0xff, (len >>> 8) & 0xff, len & 0xff, ...body];
}

function track(events: Ev[]): number[] {
  events.sort((a, b) => a.tick - b.tick || a.order - b.order);
  const body: number[] = [];
  let last = 0;
  for (const e of events) {
    body.push(...vlq(e.tick - last), ...e.data);
    last = e.tick;
  }
  body.push(0, 0xff, 0x2f, 0x00); // end of track
  return chunk('MTrk', body);
}

function meta(tick: number, type: number, data: number[], order = 0): Ev {
  return { tick, order, data: [0xff, type, ...vlq(data.length), ...data] };
}

export interface MidiOptions {
  /** General MIDI program, 0-based (0 = acoustic grand piano, 78 = whistle). */
  program?: number;
  velocity?: number;
}

export function toMidi(score: Score, title = 'Melody', options: MidiOptions = {}): Uint8Array {
  const scale = PPQ / TPQ;
  // Start the pickup at the end of an otherwise empty first bar so that DAW bar numbers line up.
  const offset = score.pickup > 0 ? (barTicks(score.meter) - score.pickup) * scale : 0;
  const usPerQuarter = Math.round(60_000_000 / score.qpm);

  const conductor: Ev[] = [
    meta(0, 0x03, text(title)),
    meta(0, 0x58, [score.meter.num, Math.log2(score.meter.den), isCompound(score.meter) ? 36 : 24, 8]),
    meta(0, 0x59, [score.key.fifths & 0xff, score.key.mode === 'minor' ? 1 : 0]),
    meta(0, 0x51, [(usPerQuarter >>> 16) & 0xff, (usPerQuarter >>> 8) & 0xff, usPerQuarter & 0xff]),
  ];

  const velocity = Math.max(1, Math.min(127, options.velocity ?? 90));
  const melody: Ev[] = [meta(0, 0x03, text('Melody')), { tick: 0, order: 1, data: [0xc0, (options.program ?? 0) & 0x7f] }];
  for (const n of score.notes) {
    const on = Math.round(n.start * scale + offset);
    const off = Math.round((n.start + n.dur) * scale + offset);
    // Note-offs sort before note-ons at the same tick so repeated notes re-trigger cleanly.
    melody.push({ tick: on, order: 3, data: [0x90, n.midi & 0x7f, velocity] });
    melody.push({ tick: off, order: 2, data: [0x80, n.midi & 0x7f, 0x40] });
  }

  const header = chunk('MThd', [0, 1, 0, 2, (PPQ >>> 8) & 0xff, PPQ & 0xff]);
  return new Uint8Array([...header, ...track(conductor), ...track(melody)]);
}
