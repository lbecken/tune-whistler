// Editing tools for the selected note.
import {
  ArrowLeftToLine,
  ArrowRightToLine,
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
  | 'close';

export function NoteTools({
  note,
  score,
  naming,
  grid,
  isFirst,
  isLast,
  onAction,
}: {
  note: ScoreNote;
  score: Score;
  naming: NoteNaming;
  grid: number;
  isFirst: boolean;
  isLast: boolean;
  onAction: (a: NoteAction) => void;
}) {
  const name = noteName(spell(note.midi, score.key.fifths, score.key.mode), naming);
  const Tool = ({ action, label, children, disabled, danger }: { action: NoteAction; label: string; children: ReactNode; disabled?: boolean; danger?: boolean }) => (
    <button className={`tool${danger ? ' danger' : ''}`} onClick={() => onAction(action)} disabled={disabled} aria-label={label} title={label}>
      {children}
      <span aria-hidden="true">{label}</span>
    </button>
  );
  return (
    <div className="note-tools" role="toolbar" aria-label={`Edit note ${name}`}>
      <div className="label">
        <button className="icon-btn" onClick={() => onAction('prev')} disabled={isFirst} aria-label="Previous note">
          <ChevronLeft size={20} />
        </button>
        <b>{name}</b>
        <span className="muted">
          {durationName(note.dur)} · bar {measureNumber(score, note.start)}
          {note.src && Math.abs(note.src.cents) >= 35 ? ` · ${note.src.cents > 0 ? '+' : ''}${note.src.cents}¢, check pitch` : ''}
        </span>
        <span className="spacer" />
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
