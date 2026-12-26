import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Ellipsis, Metronome, Pause, Piano, Play, Redo2, Repeat, Share, Trash, Undo2, AudioLines } from 'lucide-react';
import { useTuneEditor } from '../useTune';
import { goBack, navigate } from '../router';
import { ScoreView } from '../components/ScoreView';
import { NoteTools, type NoteAction } from '../components/NoteTools';
import { PitchRoll } from '../components/PitchView';
import { NoteAmount, redoNotes } from '../components/NoteAmount';
import { ExportSheet, TuneSettingsSheet } from '../components/TuneSheets';
import { Sheet } from '../components/Sheet';
import { toast } from '../components/Toast';
import { AudioLockedError, player } from '../../audio/player';
import { decodeWav } from '../../audio/wav';
import { deleteTune, getAudio } from '../../core/db';
import { frameTrack } from '../../core/tune';
import { type Check, applyCheck, splitPoint, tuneChecks, writtenShift } from '../../core/checks';
import { DEFAULT_ENGINE, sharesFrames, tuneEngine } from '../../core/engine';
import { DEFAULT_JOIN_BELOW } from '../../dsp/join';
import { updateSettings, useSettings } from '../../core/settings';
import type { FrameTrack } from '../../dsp/pitch';
import {
  deleteNote,
  displayTempo,
  markChecked,
  meterLabel,
  mergeWithPrevious,
  nudgeStart,
  resizeNote,
  soundingNotes,
  splitNote,
  transposeNote,
} from '../../music/score';
import { keyName } from '../../music/theory';

const SPEEDS = [0.5, 0.75, 1, 1.25];

/** ♩ drawn as SVG: the Unicode glyph is tiny or missing in many system fonts. */
function QuarterNote({ dotted }: { dotted?: boolean }) {
  return (
    <svg className="note-glyph" viewBox={`0 0 ${dotted ? 16 : 11} 18`} aria-label={dotted ? 'dotted quarter note' : 'quarter note'} role="img" style={dotted ? { width: '0.9em' } : undefined}>
      <ellipse cx="4.6" cy="14.4" rx="4.3" ry="3.1" transform="rotate(-22 4.6 14.4)" fill="currentColor" />
      <rect x="7.7" y="1" width="1.5" height="13.4" fill="currentColor" />
      {dotted && <circle cx="13.2" cy="14.2" r="1.6" fill="currentColor" />}
    </svg>
  );
}

export function TuneEditor({ id }: { id: string }) {
  const editor = useTuneEditor(id);
  const { tune } = editor;
  const settings = useSettings();
  const [tab, setTab] = useState<'score' | 'pitch'>('score');
  const [selected, setSelected] = useState<number | null>(null);
  /** Going through the marked notes: a fix or "Keep" moves on to the next one. */
  const [reviewing, setReviewing] = useState(false);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  /** Play was tapped and the sound is not there yet (loading the piano or the recording). */
  const [starting, setStarting] = useState(false);
  const [source, setSource] = useState<'piano' | 'original'>('piano');
  const [loop, setLoop] = useState(false);
  const [sheet, setSheet] = useState<'tune' | 'export' | 'more' | null>(null);
  const [title, setTitle] = useState('');
  const [frames, setFrames] = useState<FrameTrack | null>(null);
  const audioRef = useRef<{ samples: Float32Array; sampleRate: number } | null>(null);
  const [hasAudio, setHasAudio] = useState(true);

  useEffect(() => {
    if (tune) setTitle(tune.title);
  }, [tune?.id]);

  // Warm up the piano and fetch the pitch data in the background.
  useEffect(() => {
    void player.load().catch(() => toast('Could not load the piano sounds.'));
    let alive = true;
    getAudio(id)
      .then((b) => alive && setHasAudio(!!b))
      .catch(() => {});
    return () => {
      alive = false;
      player.stop();
    };
  }, [id]);

  // The pitch track; loaded again when a re-analysis (or undo/redo across one) replaced it.
  const { loadFrames, framesRevision } = editor;
  useEffect(() => {
    let alive = true;
    loadFrames()
      .then((f) => alive && setFrames(f ? frameTrack(f) : null))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [loadFrames, framesRevision]);

  useEffect(() => player.subscribe(() => setIsPlaying(player.playing)), []);

  const score = tune?.score;
  const notes = score?.notes ?? [];
  const selIndex = notes.findIndex((n) => n.id === selected);
  const selNote = selIndex >= 0 ? notes[selIndex] : null;
  const grid = tune?.rhythm.grid ?? 3;

  // Notes detected again (or undone): the old selection means nothing.
  useEffect(() => {
    setSelected(null);
    setReviewing(false);
  }, [tune?.detection]);

  const checks = useMemo(() => (tune ? tuneChecks(tune) : new Map<number, Check>()), [tune]);
  const uncertain = useMemo(() => new Set(checks.keys()), [checks]);
  const roll = useMemo(() => (score ? soundingNotes(score) : []), [score]);
  const shift = useMemo(() => (tune ? writtenShift(tune) - tune.detection.tuningCents / 100 : 0), [tune]);

  const loadAudio = useCallback(async () => {
    if (audioRef.current) return audioRef.current;
    const blob = await getAudio(id);
    if (!blob) return null;
    audioRef.current = decodeWav(await blob.arrayBuffer());
    return audioRef.current;
  }, [id]);

  const stop = useCallback(() => {
    player.stop();
    setPlayingId(null);
  }, []);

  const play = useCallback(
    async (opts: { fromSec?: number; toSec?: number } = {}) => {
      if (!tune) return;
      if (player.playing) {
        stop();
        return;
      }
      setStarting(true);
      try {
        if (source === 'original' || opts.fromSec !== undefined) {
          const unlock = player.unlock(); // inside the tap, before any await
          const audio = await loadAudio();
          await unlock;
          if (!audio) {
            toast('The original recording is not available.');
            return;
          }
          const from = opts.fromSec ?? (selNote?.src ? selNote.src.start : 0);
          await player.playOriginal(audio.samples, audio.sampleRate, {
            fromSec: Math.max(0, from - 0.05),
            toSec: opts.toSec,
            notes: soundingNotes(tune.score),
            onNote: setPlayingId,
            onEnd: () => setPlayingId(null),
          });
        } else {
          if (!player.loaded) toast('Loading piano…');
          await player.playScore(tune.score, {
            speed: settings.playbackSpeed,
            fromTick: selNote ? selNote.start : 0,
            loop,
            metronome: settings.playMetronome,
            onNote: setPlayingId,
            onEnd: () => setPlayingId(null),
          });
        }
      } catch (e) {
        toast(e instanceof AudioLockedError ? 'Tap play again to start the sound.' : 'Playback failed. Tap play again.');
      } finally {
        setStarting(false);
      }
    },
    [tune, source, selNote, settings.playbackSpeed, settings.playMetronome, loop, loadAudio, stop],
  );

  const transposeTo = useCallback(
    (nid: number, d: number) => editor.edit((s) => transposeNote(s, nid, d)),
    [editor],
  );
  const preview = useCallback((midi: number) => {
    if (!player.playing) player.previewNote(Math.max(21, Math.min(108, midi)), 0.35).catch(() => {});
  }, []);
  const select = useCallback(
    (nid: number | null) => {
      setSelected(nid);
      setReviewing(false);
      const n = notes.find((x) => x.id === nid);
      if (n) preview(n.midi);
    },
    [notes, preview],
  );
  /** To the next marked note after `after` (or the first one); ends the review when none is left. */
  const nextCheck = useCallback(
    (after: number | null) => {
      const ids = [...checks.keys()];
      const at = after === null ? -1 : ids.indexOf(after);
      const next = ids[at + 1] ?? ids.find((x) => x !== after);
      setReviewing(next !== undefined);
      setSelected(next ?? null);
      const n = notes.find((x) => x.id === next);
      if (n) preview(n.midi);
      else toast('All notes checked.');
    },
    [checks, notes, preview],
  );

  const act = useCallback(
    (a: NoteAction) => {
      if (!selNote || !score) return;
      const idn = selNote.id;
      const check = checks.get(idn);
      switch (a) {
        case 'down':
        case 'up':
        case 'octave-down':
        case 'octave-up': {
          const d = { down: -1, up: 1, 'octave-down': -12, 'octave-up': 12 }[a];
          editor.edit((s) => transposeNote(s, idn, d));
          player.previewNote(Math.max(21, Math.min(108, selNote.midi + d)), 0.35).catch(() => {});
          break;
        }
        case 'earlier':
          editor.edit((s) => nudgeStart(s, idn, -grid));
          break;
        case 'later':
          editor.edit((s) => nudgeStart(s, idn, grid));
          break;
        case 'shorter':
          editor.edit((s) => resizeNote(s, idn, -grid, grid));
          break;
        case 'longer':
          editor.edit((s) => resizeNote(s, idn, grid, grid));
          break;
        case 'split':
          // A note that was joined from two is cut where it was joined.
          editor.edit((s) => splitNote(s, idn, grid, tune && splitPoint(tune, selNote)));
          break;
        case 'merge': {
          const prev = notes[selIndex - 1];
          editor.edit((s) => mergeWithPrevious(s, idn));
          if (prev) setSelected(prev.id);
          break;
        }
        case 'delete': {
          const next = notes[selIndex + 1] ?? notes[selIndex - 1];
          editor.edit((s) => deleteNote(s, idn));
          setSelected(next ? next.id : null);
          break;
        }
        case 'prev':
          if (selIndex > 0) setSelected(notes[selIndex - 1].id);
          break;
        case 'next':
          if (selIndex < notes.length - 1) setSelected(notes[selIndex + 1].id);
          break;
        case 'preview':
          player.previewNote(selNote.midi).catch(() => toast('Tap again to hear the note.'));
          break;
        case 'listen': {
          if (!selNote.src) break;
          player.stop();
          // For a suspected double, both notes.
          const from = (check?.kind === 'double' && notes[selIndex - 1]?.src) || selNote.src;
          void play({ fromSec: from.start, toSec: selNote.src.end + 0.05 });
          break;
        }
        case 'fix':
          if (!check) break;
          editor.edit((s) => applyCheck(s, idn, check, grid));
          if (reviewing) nextCheck(idn);
          else if (check.kind === 'double') setSelected(notes[selIndex - 1]?.id ?? null);
          else if (check.kind === 'noise') setSelected(null);
          break;
        case 'keep':
          editor.edit((s) => markChecked(s, idn));
          if (reviewing) nextCheck(idn);
          break;
        case 'close':
          setSelected(null);
          setReviewing(false);
          break;
      }
    },
    [selNote, score, editor, grid, notes, selIndex, tune, checks, reviewing, nextCheck, play],
  );

  // Keyboard shortcuts on computers.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (sheet || t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA') return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) editor.redo();
        else editor.undo();
        return;
      }
      const map: Record<string, NoteAction> = {
        ArrowUp: e.shiftKey ? 'octave-up' : 'up',
        ArrowDown: e.shiftKey ? 'octave-down' : 'down',
        ArrowLeft: 'prev',
        ArrowRight: 'next',
        Backspace: 'delete',
        Delete: 'delete',
        Escape: 'close',
        '-': 'shorter',
        '+': 'longer',
        '=': 'longer',
      };
      if (e.key === ' ') {
        e.preventDefault();
        void play();
        return;
      }
      const action = map[e.key];
      if (!action) return;
      if (!selNote) {
        if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && notes.length) setSelected(notes[0].id);
        return;
      }
      e.preventDefault();
      act(action);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [act, editor, notes, play, selNote, sheet]);

  const playheadRef = useRef<() => number | null>(() => null);
  playheadRef.current = () => {
    const p = player.position();
    return p && p.kind === 'original' ? p.sec : null;
  };

  if (editor.missing) {
    return (
      <div className="editor">
        <header className="topbar">
          <button className="icon-btn" onClick={() => navigate({ name: 'library' }, true)} aria-label="Back">
            <ChevronLeft size={26} />
          </button>
          <h1>Not found</h1>
        </header>
        <main className="page">
          <p className="muted">This tune does not exist any more.</p>
        </main>
      </div>
    );
  }
  if (!tune || !score) {
    return (
      <div className="busy">
        <div className="spinner" />
      </div>
    );
  }

  const tempo = displayTempo(score);
  const commitTitle = () => {
    const t = title.trim() || tune.title;
    setTitle(t);
    if (t !== tune.title) editor.patch({ title: t });
  };

  return (
    <div className="editor">
      <header className="topbar">
        <button className="icon-btn" onClick={() => goBack()} aria-label="Back to library">
          <ChevronLeft size={26} />
        </button>
        <input
          className="title-input"
          value={title}
          aria-label="Title"
          onChange={(e) => setTitle(e.target.value)}
          onBlur={commitTitle}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        />
        <button className="icon-btn" onClick={() => setSheet('export')} aria-label="Export">
          <Share size={21} />
        </button>
        <button className="icon-btn" onClick={() => setSheet('more')} aria-label="More">
          <Ellipsis size={22} />
        </button>
      </header>

      <main className={`page${selNote ? ' tools-open' : ''}`}>
        <div className="info-row">
          <button className="chip" onClick={() => setSheet('tune')}>
            {keyName(score.key, settings.naming)}
          </button>
          <button className="chip" onClick={() => setSheet('tune')}>
            {meterLabel(score.meter)}
          </button>
          <button className="chip" onClick={() => setSheet('tune')}>
            <QuarterNote dotted={tempo.unit !== 'quarter'} /> = {tempo.bpm}
          </button>
          <button className="chip" onClick={() => setSheet('tune')}>
            <span className="k">tuning</span> {tune.detection.tuningCents > 0 ? '+' : ''}
            {tune.detection.tuningCents}¢
          </button>
          <button className="chip" onClick={() => setSheet('tune')}>
            {score.notes.length} notes
          </button>
        </div>

        {tuneEngine(tune) !== DEFAULT_ENGINE && sharesFrames(tuneEngine(tune), DEFAULT_ENGINE) && settings.engine === DEFAULT_ENGINE && !tune.edited && (
          <div className="banner info row no-print">
            <span>This tune was made by the previous version, which often cut one note in two.</span>
            <button className="btn small primary" onClick={() => void redoNotes(editor, DEFAULT_JOIN_BELOW).then((done) => done && toast('Notes updated. Undo brings the old ones back.'))}>
              Update
            </button>
          </div>
        )}

        <div className="tabs no-print">
          <div className="segmented" role="tablist">
            <button role="tab" aria-selected={tab === 'score'} className={tab === 'score' ? 'on' : ''} onClick={() => setTab('score')}>
              Score
            </button>
            <button role="tab" aria-selected={tab === 'pitch'} className={tab === 'pitch' ? 'on' : ''} onClick={() => setTab('pitch')}>
              Pitch
            </button>
          </div>
        </div>

        {tab === 'score' ? (
          <>
            <h1 className="print-title">{tune.title}</h1>
            <ScoreView
              score={score}
              noteNames={settings.showNoteNames ? settings.naming : null}
              selectedId={selected}
              playingId={playingId}
              uncertain={uncertain}
              onSelect={select}
            />
            {score.notes.length > 0 && (
              <p className="tiny muted no-print">
                Tap a note to fix it.{uncertain.size > 0 && ' Orange notes may be wrong.'}
              </p>
            )}
            {score.notes.length === 0 && (
              <div className="banner info">
                No notes were found in this recording. Try “Detect notes again” with a higher sensitivity in the{' '}
                <a href="#" onClick={(e) => (e.preventDefault(), setSheet('tune'))}>
                  Tune settings
                </a>
                , or record again a bit louder.
              </div>
            )}
          </>
        ) : (
          <>
            <PitchRoll
              track={frames}
              notes={roll}
              a4={tune.detection.options.a4}
              shift={shift}
              naming={settings.naming}
              selectedId={selected}
              playingId={playingId}
              uncertain={uncertain}
              playheadRef={playheadRef}
              onSelect={select}
              onTranspose={transposeTo}
              onPreview={preview}
              onSeek={hasAudio ? (sec) => void (player.stop(), play({ fromSec: sec })) : undefined}
            />
            {sharesFrames(tuneEngine(tune), DEFAULT_ENGINE) && <NoteAmount editor={editor} />}
          </>
        )}
      </main>

      <div className="bottom-dock no-print">
        <div className="dock-inner">
          {!selNote && checks.size > 0 && !isPlaying && (
            <div className="check-strip">
              <span className="text">
                {checks.size} {checks.size === 1 ? 'note' : 'notes'} to check
              </span>
              <button className="btn small primary" onClick={() => nextCheck(null)}>
                Check
              </button>
            </div>
          )}
          {selNote && (
            <NoteTools
              note={selNote}
              score={score}
              naming={settings.naming}
              grid={grid}
              isFirst={selIndex === 0}
              isLast={selIndex === notes.length - 1}
              check={checks.get(selNote.id)}
              canListen={hasAudio && !!selNote.src}
              onAction={act}
            />
          )}
          <div className="transport">
            <button className="icon-btn" onClick={editor.undo} disabled={!editor.canUndo} aria-label="Undo">
              <Undo2 size={21} />
            </button>
            <button className="icon-btn" onClick={editor.redo} disabled={!editor.canRedo} aria-label="Redo">
              <Redo2 size={21} />
            </button>
            <span className="spacer" />
            <div className="segmented" role="radiogroup" aria-label="Play">
              <button role="radio" aria-checked={source === 'piano'} className={source === 'piano' ? 'on' : ''} onClick={() => (stop(), setSource('piano'))} aria-label="Piano">
                <Piano size={17} />
              </button>
              <button
                role="radio"
                aria-checked={source === 'original'}
                className={source === 'original' ? 'on' : ''}
                onClick={() => (stop(), setSource('original'))}
                aria-label="Original recording"
                disabled={!hasAudio}
              >
                <AudioLines size={17} />
              </button>
            </div>
            <button
              className="play-btn"
              onClick={() => void play()}
              aria-label={isPlaying ? 'Stop' : 'Play'}
              aria-busy={starting && !isPlaying}
              disabled={score.notes.length === 0 && source === 'piano'}
            >
              {isPlaying ? (
                <Pause size={26} fill="currentColor" />
              ) : starting ? (
                <span className="spinner" />
              ) : (
                <Play size={26} fill="currentColor" style={{ marginLeft: 3 }} />
              )}
            </button>
            <button
              className="speed-btn"
              disabled={source === 'original'}
              onClick={() => {
                const i = SPEEDS.indexOf(settings.playbackSpeed);
                updateSettings({ playbackSpeed: SPEEDS[(i + 1) % SPEEDS.length] });
                stop();
              }}
              aria-label="Playback speed"
            >
              {source === 'original' ? '1×' : `${settings.playbackSpeed}×`}
            </button>
            <button
              className={`icon-btn${settings.playMetronome ? ' on' : ''}`}
              disabled={source === 'original'}
              onClick={() => (updateSettings({ playMetronome: !settings.playMetronome }), stop())}
              aria-label="Metronome"
              aria-pressed={settings.playMetronome}
            >
              <Metronome size={20} />
            </button>
            <button className={`icon-btn${loop ? ' on' : ''}`} onClick={() => (setLoop(!loop), stop())} aria-label="Loop" aria-pressed={loop} disabled={source === 'original'}>
              <Repeat size={19} />
            </button>
            <span className="spacer" />
          </div>
        </div>
      </div>

      {sheet === 'tune' && <TuneSettingsSheet editor={editor} onClose={() => setSheet(null)} />}
      {sheet === 'export' && <ExportSheet tune={tune} onLabel={(benchmark) => editor.patch({ benchmark })} onClose={() => setSheet(null)} />}
      {sheet === 'more' && (
        <Sheet title="More" onClose={() => setSheet(null)}>
          <div className="group export-list">
            <button className="export-item" onClick={() => setSheet('tune')}>
              <span className="ic">♯</span>
              <span>
                <div className="t">Key, tempo and rhythm</div>
                <div className="d">Transpose, time signature, detect again</div>
              </span>
            </button>
            <button
              className="export-item"
              onClick={async () => {
                if (!window.confirm(`Delete “${tune.title}”? This cannot be undone.`)) return;
                player.stop();
                await deleteTune(tune.id);
                navigate({ name: 'library' }, true);
                toast('Tune deleted.');
              }}
            >
              <span className="ic" style={{ color: 'var(--err)' }}>
                <Trash size={19} />
              </span>
              <span>
                <div className="t" style={{ color: 'var(--err)' }}>
                  Delete tune
                </div>
                <div className="d">Removes the score and the recording</div>
              </span>
            </button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
