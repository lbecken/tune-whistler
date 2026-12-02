// MusicXML 4.0 (partwise) writer, for MuseScore, Sibelius, Finale, Dorico, Logic, …
import { engrave, type EngravedEvent } from './engrave';
import { type Score, TPQ, displayTempo } from './score';

const TYPES: Record<number, [string, number]> = {
  3: ['16th', 0],
  6: ['eighth', 0],
  9: ['eighth', 1],
  12: ['quarter', 0],
  18: ['quarter', 1],
  24: ['half', 0],
  36: ['half', 1],
  48: ['whole', 0],
};

const ACCIDENTAL_NAMES: Record<number, string> = { 2: 'double-sharp', 1: 'sharp', 0: 'natural', [-1]: 'flat', [-2]: 'flat-flat' };

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function toMusicXml(score: Score, title = 'Untitled', date = new Date()): string {
  const measures = engrave(score);
  const tempo = displayTempo(score);
  const out: string[] = [];
  out.push('<?xml version="1.0" encoding="UTF-8" standalone="no"?>');
  out.push('<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">');
  out.push('<score-partwise version="4.0">');
  out.push(`  <work><work-title>${esc(title)}</work-title></work>`);
  out.push('  <identification>');
  out.push('    <encoding>');
  out.push('      <software>Tune Whistler</software>');
  out.push(`      <encoding-date>${date.toISOString().slice(0, 10)}</encoding-date>`);
  out.push('    </encoding>');
  out.push('  </identification>');
  out.push('  <part-list>');
  out.push('    <score-part id="P1">');
  out.push('      <part-name>Melody</part-name>');
  out.push('      <score-instrument id="P1-I1"><instrument-name>Piano</instrument-name></score-instrument>');
  out.push('      <midi-instrument id="P1-I1"><midi-channel>1</midi-channel><midi-program>1</midi-program></midi-instrument>');
  out.push('    </score-part>');
  out.push('  </part-list>');
  out.push('  <part id="P1">');

  measures.forEach((m, mi) => {
    const number = score.pickup > 0 ? mi : mi + 1;
    out.push(`    <measure number="${number}"${m.pickup ? ' implicit="yes"' : ''}>`);
    if (mi === 0) {
      out.push('      <attributes>');
      out.push(`        <divisions>${TPQ}</divisions>`);
      out.push(`        <key><fifths>${score.key.fifths}</fifths><mode>${score.key.mode}</mode></key>`);
      out.push(`        <time><beats>${score.meter.num}</beats><beat-type>${score.meter.den}</beat-type></time>`);
      out.push('        <clef><sign>G</sign><line>2</line></clef>');
      out.push('      </attributes>');
      out.push('      <direction placement="above">');
      out.push('        <direction-type>');
      out.push(`          <metronome><beat-unit>quarter</beat-unit>${tempo.unit === 'dotted-quarter' ? '<beat-unit-dot/>' : ''}<per-minute>${tempo.bpm}</per-minute></metronome>`);
      out.push('        </direction-type>');
      out.push(`        <sound tempo="${Math.round(score.qpm)}"/>`);
      out.push('      </direction>');
    }
    const beams = beamValues(m.events);
    m.events.forEach((e, ei) => {
      out.push('      <note>');
      if (e.kind === 'rest') {
        out.push(e.wholeBar ? '        <rest measure="yes"/>' : '        <rest/>');
      } else {
        const s = e.spelling!;
        out.push(`        <pitch><step>${s.letter}</step>${s.alter ? `<alter>${s.alter}</alter>` : ''}<octave>${s.octave}</octave></pitch>`);
      }
      out.push(`        <duration>${e.ticks}</duration>`);
      if (e.tieStop) out.push('        <tie type="stop"/>');
      if (e.tieStart) out.push('        <tie type="start"/>');
      out.push('        <voice>1</voice>');
      if (!e.wholeBar) {
        const [type, dots] = TYPES[e.ticks] ?? ['quarter', 0];
        out.push(`        <type>${type}</type>`);
        for (let d = 0; d < dots; d++) out.push('        <dot/>');
      }
      if (e.kind === 'note' && e.accidental !== null) out.push(`        <accidental>${ACCIDENTAL_NAMES[e.accidental]}</accidental>`);
      for (const [level, value] of beams[ei]) out.push(`        <beam number="${level}">${value}</beam>`);
      if (e.tieStart || e.tieStop) {
        out.push('        <notations>');
        if (e.tieStop) out.push('          <tied type="stop"/>');
        if (e.tieStart) out.push('          <tied type="start"/>');
        out.push('        </notations>');
      }
      out.push('      </note>');
    });
    if (mi === measures.length - 1) {
      out.push('      <barline location="right"><bar-style>light-heavy</bar-style></barline>');
    }
    out.push('    </measure>');
  });
  out.push('  </part>');
  out.push('</score-partwise>');
  return out.join('\n') + '\n';
}

/** Beam elements per event: level 1 for eighths and shorter, level 2 for sixteenths. */
function beamValues(events: EngravedEvent[]): Array<Array<[number, string]>> {
  const res: Array<Array<[number, string]>> = events.map(() => []);
  const beams16 = (e: EngravedEvent | undefined) => (e && e.ticks === 3 ? 2 : 1);
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (e.beam < 0) continue;
    const prev = i > 0 && events[i - 1].beam === e.beam ? events[i - 1] : undefined;
    const next = i < events.length - 1 && events[i + 1].beam === e.beam ? events[i + 1] : undefined;
    res[i].push([1, !prev ? 'begin' : !next ? 'end' : 'continue']);
    if (beams16(e) === 2) {
      const p2 = prev && beams16(prev) === 2;
      const n2 = next && beams16(next) === 2;
      if (p2 && n2) res[i].push([2, 'continue']);
      else if (p2) res[i].push([2, 'end']);
      else if (n2) res[i].push([2, 'begin']);
      else res[i].push([2, next ? 'forward hook' : 'backward hook']);
    }
  }
  return res;
}
