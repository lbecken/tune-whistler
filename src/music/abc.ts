// ABC notation writer. ABC is what abcjs renders on screen; it is also offered as an export.
import { engrave, type EngravedEvent } from './engrave';
import { type Score, displayTempo } from './score';
import { type NoteNaming, type Spelling, fifthsToName, noteName } from './theory';

export interface AbcOptions {
  title?: string;
  /** Print note names under the staff. */
  noteNames?: NoteNaming | null;
  showTempo?: boolean;
}

export interface AbcResult {
  abc: string;
  /** Character ranges of each written note, for mapping clicks and highlights. */
  map: Array<{ start: number; end: number; noteId: number }>;
}

const ACCIDENTALS: Record<number, string> = { 2: '^^', 1: '^', 0: '=', [-1]: '_', [-2]: '__' };

export function abcPitch(s: Spelling, accidental: number | null): string {
  const acc = accidental === null ? '' : ACCIDENTALS[accidental];
  const letter = s.octave >= 5 ? s.letter.toLowerCase() + "'".repeat(s.octave - 5) : s.letter + ','.repeat(Math.max(0, 4 - s.octave));
  return acc + letter;
}

export function abcKey(score: Pick<Score, 'key'>): string {
  const q = score.key.mode === 'major' ? score.key.fifths : score.key.fifths + 3;
  const { letter, alter } = fifthsToName(q);
  return `${letter}${alter > 0 ? '#' : alter < 0 ? 'b' : ''}${score.key.mode === 'minor' ? 'm' : ''}`;
}

function abcLength(ticks: number): string {
  const n = ticks / 3; // L:1/16
  return n === 1 ? '' : String(n);
}

function escapeText(s: string): string {
  return s.replace(/[\r\n"]/g, ' ').replace(/%/g, '').trim();
}

export function toAbc(score: Score, options: AbcOptions = {}): AbcResult {
  const measures = engrave(score);
  const tempo = displayTempo(score);
  const lines = ['X:1'];
  if (options.title) lines.push(`T:${escapeText(options.title)}`);
  lines.push(`M:${score.meter.num}/${score.meter.den}`);
  lines.push('L:1/16');
  if (options.showTempo !== false) lines.push(`Q:${tempo.unit === 'quarter' ? '1/4' : '3/8'}=${tempo.bpm}`);
  lines.push(`K:${abcKey(score)}`);
  let out = lines.join('\n') + '\n';
  const map: AbcResult['map'] = [];

  measures.forEach((m, mi) => {
    m.events.forEach((e: EngravedEvent, i) => {
      const start = out.length;
      let token = '';
      if (e.kind === 'rest') {
        // A full-bar rest is written with its length: abcjs draws a one-bar `Z` as a
        // multi-measure rest.
        token = `z${abcLength(e.ticks)}`;
      } else {
        if (options.noteNames && e.first && e.spelling) token += `"_${noteName(e.spelling, options.noteNames, false)}"`;
        token += abcPitch(e.spelling!, e.accidental) + abcLength(e.ticks);
        if (e.tieStart) token += '-';
      }
      out += token;
      if (e.kind === 'note' && e.noteId !== undefined) map.push({ start, end: out.length, noteId: e.noteId });
      const next = m.events[i + 1];
      const beamed = next && e.beam >= 0 && next.beam === e.beam;
      if (next && !beamed) out += ' ';
    });
    out += mi === measures.length - 1 ? ' |]' : ' | ';
  });
  out += '\n';
  return { abc: out, map };
}
