// Editing tools for the selected note.
import {
  ArrowLeftToLine,
  ArrowRightToLine,
  AudioLines,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsDown,
  ChevronsUp,
  ChevronUp,
  Merge,
  Minus,
  Plus,
  Split,
  Trash,
  Volume2,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { type Score, type ScoreNote, barTicks } from '../../music/score';
import { isWritable } from '../../music/engrave';
import { type NoteNaming, noteName, spell } from '../../music/theory';
import type { Check } from '../../core/checks';

const NAMES: Record<number, string> = {
  3: 'sixteenth',
  6: 'eighth',
  9: 'dotted eighth',
  12: 'quarter',
  18: 'dotted quarter',
  24: 'half',
  36: 'dotted half',
  48: 'whole',
};

export function durationName(ticks: number): string {
  if (isWritable(ticks)) return NAMES[ticks];
  const beats = ticks / 12;
  return `${Number.isInteger(beats) ? beats : beats.toFixed(2)} beats`;
}

export function measureNumber(score: Score, tick: number): number {
  const bar = barTicks(score.meter);
  if (score.pickup > 0) return tick < score.pickup ? 0 : Math.floor((tick - score.pickup) / bar) + 1;
  return Math.floor(tick / bar) + 1;
}

export type NoteAction =
  | 'down'
  | 'up'
  | 'octave-down'
  | 'octave-up'
  | 'earlier'
  | 'later'
  | 'shorter'
  | 'longer'
  | 'split'
  | 'merge'
  | 'delete'
  | 'prev'
  | 'next'
  | 'preview'
  | 'listen'
  | 'fix'
  | 'keep'
  | 'close';

/** What a check says and what its button does. */
function checkText(check: Check, name: (delta: number) => string): { text: string; fix: string } {
  switch (check.kind) {
    case 'double':
      return { text: 'Same note as the one before?', fix: 'Join' };
    case 'joined': {
      const [a, b] = [name(check.point.before), name(check.point.after)];
      return { text: a === b ? `Two ${a} notes?` : `Two notes, ${a} and ${b}?`, fix: 'Split' };
    }
    case 'noise':
      return { text: 'Maybe not a note', fix: 'Delete' };
    case 'pitch':
      return { text: `Between ${name(0)} and ${name(check.delta)}`, fix: `Make it ${name(check.delta)}` };
  }
}

export function NoteTools({
  note,
  score,
  naming,
  grid,
  isFirst,
  isLast,
  check,
  canListen,
  onAction,
}: {
  note: ScoreNote;
  score: Score;
  naming: NoteNaming;
  grid: number;
  isFirst: boolean;
  isLast: boolean;
  /** Why this note is marked, if it is. */
  check?: Check;
  /** The recording of this note can be played. */
  canListen: boolean;
  onAction: (a: NoteAction) => void;
}) {
  const nameOf = (delta: number) => noteName(spell(note.midi + delta, score.key.fifths, score.key.mode), naming);
  const name = nameOf(0);
  const hint = check && checkText(check, nameOf);
  const Tool = ({ action, label, children, disabled, danger }: { action: NoteAction; label: string; children: ReactNode; disabled?: boolean; danger?: boolean }) => (
    <button className={`tool${danger ? ' danger' : ''}`} onClick={() => onAction(action)} disabled={disabled} aria-label={label} title={label}>
      {children}
      <span aria-hidden="true">{label}</span>
    </button>
  );
  return (
    <div className="note-tools" role="toolbar" aria-label={`Edit note ${name}`}>
      {hint && (
        <div className="check-strip">
          <span className="text">{hint.text}</span>
          <button className="btn small primary" onClick={() => onAction('fix')}>
            {hint.fix}
          </button>
          <button className="btn small" onClick={() => onAction('keep')}>
            Keep
          </button>
        </div>
      )}
      <div className="label">
        <button className="icon-btn" onClick={() => onAction('prev')} disabled={isFirst} aria-label="Previous note">
          <ChevronLeft size={20} />
        </button>
        <b>{name}</b>
        <span className="muted">
          {durationName(note.dur)} · bar {measureNumber(score, note.start)}
        </span>
        <span className="spacer" />
        {canListen && (
          <button className="icon-btn" onClick={() => onAction('listen')} aria-label="Hear it as you whistled it">
            <AudioLines size={19} />
          </button>
        )}
        <button className="icon-btn" onClick={() => onAction('preview')} aria-label="Hear this note">
          <Volume2 size={19} />
        </button>
        <button className="icon-btn" onClick={() => onAction('next')} disabled={isLast} aria-label="Next note">
          <ChevronRight size={20} />
        </button>
        <button className="icon-btn" onClick={() => onAction('close')} aria-label="Done editing">
          <X size={20} />
        </button>
      </div>
      <div className="tool-row">
        <Tool action="down" label="Lower">
          <ChevronDown size={20} />
        </Tool>
        <Tool action="up" label="Higher">
          <ChevronUp size={20} />
        </Tool>
        <Tool action="octave-down" label="8ve down">
          <ChevronsDown size={20} />
        </Tool>
        <Tool action="octave-up" label="8ve up">
          <ChevronsUp size={20} />
        </Tool>
        <Tool action="earlier" label="Earlier" disabled={note.start === 0}>
          <ArrowLeftToLine size={19} />
        </Tool>
        <Tool action="later" label="Later" disabled={note.dur <= grid}>
          <ArrowRightToLine size={19} />
        </Tool>
      </div>
      <div className="tool-row">
        <Tool action="shorter" label="Shorter" disabled={note.dur <= grid}>
          <Minus size={20} />
        </Tool>
        <Tool action="longer" label="Longer">
          <Plus size={20} />
        </Tool>
        <Tool action="split" label="Split" disabled={note.dur < 2 * grid}>
          <Split size={19} />
        </Tool>
        <Tool action="merge" label="Join prev" disabled={isFirst}>
          <Merge size={19} />
        </Tool>
        <Tool action="delete" label="Delete" danger>
          <Trash size={19} />
        </Tool>
      </div>
    </div>
  );
}
