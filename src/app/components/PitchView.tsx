// Piano-roll style pitch display: the measured pitch contour plus the detected notes.
// Used live while recording and as the "Pitch" view of a saved tune, where the notes can be tapped
// (to hear and select them) and dragged up or down to another pitch.
import { type PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from 'react';
import { type FrameTrack, frameTime, hzToMidi } from '../../dsp/pitch';
import { type DetectedNote, detectNotes } from '../../dsp/notes';
import { type NoteNaming, midiName } from '../../music/theory';

interface Palette {
  bg: string;
  laneDark: string;
  line: string;
  label: string;
  contour: string;
  note: string;
  noteStroke: string;
  noteText: string;
  playhead: string;
  select: string;
  selectFill: string;
  uncertain: string;
  uncertainFill: string;
  playing: string;
}

function palette(el: Element): Palette {
  const css = getComputedStyle(el);
  const v = (name: string) => css.getPropertyValue(name).trim();
  const dark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  return {
    bg: v('--panel') || '#fff',
    laneDark: dark ? 'rgba(255,255,255,0.035)' : 'rgba(20,18,30,0.035)',
    line: dark ? 'rgba(255,255,255,0.07)' : 'rgba(20,18,30,0.07)',
    label: v('--faint') || '#999',
    contour: v('--record') || '#e5484d',
    note: dark ? 'rgba(141,151,255,0.28)' : 'rgba(60,72,201,0.16)',
    noteStroke: v('--accent') || '#3c48c9',
    noteText: v('--fg') || '#111',
    playhead: v('--fg') || '#111',
    select: v('--accent') || '#3c48c9',
    selectFill: dark ? 'rgba(141,151,255,0.6)' : 'rgba(60,72,201,0.42)',
    uncertain: v('--uncertain') || '#c26a00',
    uncertainFill: dark ? 'rgba(241,161,13,0.3)' : 'rgba(194,106,0,0.2)',
    playing: v('--playing') || '#e5484d',
  };
}

const BLACK = new Set([1, 3, 6, 8, 10]);

/** What draw needs of a note. */
interface DrawNote {
  start: number;
  end: number;
  midi: number;
  look?: 'selected' | 'playing' | 'uncertain';
}

interface DrawArgs {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  pal: Palette;
  t0: number; // seconds at x = left (after the label gutter)
  pxPerSec: number;
  lo: number; // midi at bottom
  hi: number; // midi at top
  track: FrameTrack | null;
  fromFrame: number;
  a4: number;
  /** Semitones added to the measured pitch (a score is often written octaves lower). */
  shift?: number;
  notes: DrawNote[];
  naming: NoteNaming;
  playhead?: number;
  gutter: number;
}

function draw(a: DrawArgs): void {
  const { ctx, width, height, pal, lo, hi, gutter } = a;
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, width, height);
  const rowH = height / (hi - lo);
  const y = (m: number) => height - (m - lo) * rowH;
  const x = (t: number) => gutter + (t - a.t0) * a.pxPerSec;

  // Semitone lanes.
  for (let m = Math.floor(lo); m <= Math.ceil(hi); m++) {
    const top = y(m + 0.5);
    if (BLACK.has(((m % 12) + 12) % 12)) {
      ctx.fillStyle = pal.laneDark;
      ctx.fillRect(gutter, top, width - gutter, rowH);
    }
    if (((m % 12) + 12) % 12 === 0 || rowH >= 13) {
      ctx.strokeStyle = pal.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gutter, Math.round(y(m - 0.5)) + 0.5);
      ctx.lineTo(width, Math.round(y(m - 0.5)) + 0.5);
      ctx.stroke();
    }
  }

  // Detected notes.
  ctx.font = '600 11px -apple-system, system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  for (const n of a.notes) {
    const x0 = x(n.start);
    const x1 = x(n.end);
    if (x1 < gutter || x0 > width) continue;
    const yc = y(n.midi);
    const h = Math.max(6, rowH * 0.8);
    ctx.fillStyle = n.look === 'selected' ? pal.selectFill : n.look === 'uncertain' ? pal.uncertainFill : pal.note;
    ctx.strokeStyle = n.look === 'playing' ? pal.playing : n.look === 'uncertain' ? pal.uncertain : pal.noteStroke;
    ctx.lineWidth = n.look === 'selected' || n.look === 'playing' ? 2.5 : 1.2;
    roundRect(ctx, Math.max(gutter, x0), yc - h / 2, Math.max(2, x1 - Math.max(gutter, x0)), h, Math.min(5, h / 2));
    ctx.fill();
    ctx.stroke();
    const label = midiName(n.midi, a.naming);
    if ((x1 - x0 > 30 || n.look === 'selected') && h >= 10) {
      ctx.fillStyle = pal.noteText;
      ctx.fillText(label, Math.max(gutter, x0) + 4, yc - h / 2 - 7 < 0 ? yc + h / 2 + 7 : yc - h / 2 - 7);
    }
  }

  // Pitch contour.
  const tr = a.track;
  if (tr) {
    ctx.strokeStyle = pal.contour;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    let drawing = false;
    let prevM = 0;
    ctx.beginPath();
    for (let i = a.fromFrame; i < tr.length; i++) {
      const t = frameTime(tr, i);
      const px = x(t);
      if (px < gutter - 4) continue;
      if (px > width + 4) break;
      const voiced = tr.f0[i] > 0 && tr.clarity[i] >= 0.8 && tr.db[i] > -62;
      if (!voiced) {
        drawing = false;
        continue;
      }
      const m = hzToMidi(tr.f0[i], a.a4) + (a.shift ?? 0);
      const py = y(m);
      if (!drawing || Math.abs(m - prevM) > 3) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
      drawing = true;
      prevM = m;
    }
    ctx.stroke();
  }

  // Labels gutter.
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, gutter, height);
  ctx.fillStyle = pal.label;
  ctx.font = '500 10px -apple-system, system-ui, sans-serif';
  for (let m = Math.ceil(lo); m <= Math.floor(hi); m++) {
    const pc = ((m % 12) + 12) % 12;
    if (pc === 0 || (rowH >= 13 && !BLACK.has(pc))) ctx.fillText(midiName(m, a.naming), 4, y(m));
  }

  if (a.playhead !== undefined) {
    const px = x(a.playhead);
    if (px >= gutter && px <= width) {
      ctx.strokeStyle = pal.playhead;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
    }
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function setupCanvas(canvas: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D {
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/** A slice of a frame track, as a frame track (shares memory). */
function sliceTrack(t: FrameTrack, from: number): FrameTrack {
  return { ...t, f0: t.f0.subarray(from, t.length), clarity: t.clarity.subarray(from, t.length), db: t.db.subarray(from, t.length), length: t.length - from };
}

export interface LiveInfo {
  midi: number | null;
  cents: number;
}

/** Scrolling live view of the last few seconds while recording. */
export function LivePitch({
  getTrack,
  a4,
  naming,
  sensitivity,
  onInfo,
}: {
  getTrack: () => FrameTrack | null;
  a4: number;
  naming: NoteNaming;
  sensitivity: number;
  onInfo?: (info: LiveInfo) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onInfoRef = useRef(onInfo);
  onInfoRef.current = onInfo;
  useEffect(() => {
    const canvas = canvasRef.current!;
    let raf = 0;
    let lo = 72;
    let hi = 96;
    let notes: DetectedNote[] = [];
    let notesOffset = 0;
    let lastDetect = 0;
    let lastInfo = 0;
    const pal = palette(canvas);
    const windowSec = 6;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0) return;
      const ctx = setupCanvas(canvas, rect.width, rect.height);
      const track = getTrack();
      const gutter = 34;
      const pxPerSec = (rect.width - gutter) / windowSec;
      let end = 0;
      let fromFrame = 0;
      if (track && track.length > 0) {
        end = frameTime(track, track.length - 1);
        fromFrame = Math.max(0, track.length - Math.ceil((windowSec + 1) * (track.sampleRate / track.hop)));
        if (now - lastDetect > 250) {
          lastDetect = now;
          const from = Math.max(0, track.length - Math.ceil(10 * (track.sampleRate / track.hop)));
          const res = detectNotes(sliceTrack(track, from), { a4, sensitivity });
          notesOffset = (from * track.hop) / track.sampleRate;
          notes = res.notes.map((n) => ({ ...n, start: n.start + notesOffset, end: n.end + notesOffset }));
          // Follow the singer's range smoothly.
          const recent = notes.filter((n) => n.end > end - windowSec).map((n) => n.midi);
          if (recent.length) {
            const mid = (Math.min(...recent) + Math.max(...recent)) / 2;
            const span = Math.max(16, Math.max(...recent) - Math.min(...recent) + 8);
            lo = lo + ((mid - span / 2) - lo) * 0.3;
            hi = hi + ((mid + span / 2) - hi) * 0.3;
          }
        }
        if (onInfoRef.current && now - lastInfo > 80) {
          lastInfo = now;
          const i = track.length - 1;
          const voiced = track.f0[i] > 0 && track.clarity[i] >= 0.85 && track.db[i] > -55;
          if (voiced) {
            const m = hzToMidi(track.f0[i], a4);
            const r = Math.round(m);
            onInfoRef.current({ midi: r, cents: Math.round((m - r) * 100) });
          } else onInfoRef.current({ midi: null, cents: 0 });
        }
      }
      const t0 = Math.max(0, end - windowSec * 0.92);
      draw({ ctx, width: rect.width, height: rect.height, pal, t0, pxPerSec, lo, hi, track, fromFrame, a4, notes, naming, gutter });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [getTrack, a4, naming, sensitivity]);
  return <canvas ref={canvasRef} aria-label="Live pitch display" role="img" />;
}

/** A note of the score at the time it sounds in the recording. */
export interface RollNote {
  id: number;
  midi: number;
  start: number;
  end: number;
}

const GUTTER = 34;
/** A finger must move this far (px) before a tap becomes a drag. */
const DRAG_FROM = 6;

/**
 * Whole-recording pitch roll with the score's notes over the measured pitch. Tap a note to hear
 * and select it; drag the selected note (with a mouse: any note) up or down to change its pitch;
 * tap beside the notes to hear the recording from there.
 *
 * Each note has a transparent button over the canvas: that gives keyboard and screen reader
 * access, and lets the browser tell a vertical drag on the selected note (ours) from a scroll.
 */
export function PitchRoll({
  track,
  notes,
  a4,
  shift,
  naming,
  selectedId,
  playingId,
  uncertain,
  playheadRef,
  onSelect,
  onTranspose,
  onPreview,
  onSeek,
}: {
  track: FrameTrack | null;
  notes: RollNote[];
  a4: number;
  /** Semitones from the measured pitch to the written one, tuning included. */
  shift: number;
  naming: NoteNaming;
  selectedId: number | null;
  playingId: number | null;
  uncertain: Set<number>;
  /** Returns the current playback time in seconds, or null. */
  playheadRef: { current: () => number | null };
  onSelect: (id: number) => void;
  onTranspose: (id: number, semitones: number) => void;
  onPreview: (midi: number) => void;
  onSeek?: (sec: number) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(90);
  const [drag, setDrag] = useState<{ id: number; delta: number } | null>(null);
  const press = useRef<{ id: number; y: number; delta: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const duration = track && track.length ? frameTime(track, track.length - 1) + 0.3 : Math.max(1, ...notes.map((n) => n.end + 0.3));
  const midis = notes.map((n) => n.midi);
  const lo = (midis.length ? Math.min(...midis) : 72) - 3;
  const hi = (midis.length ? Math.max(...midis) : 84) + 3;
  const height = Math.max(220, Math.min(420, (hi - lo) * 16));
  const rowH = height / (hi - lo);

  const drawn = useMemo<DrawNote[]>(
    () =>
      notes.map((n) => ({
        start: n.start,
        end: n.end,
        midi: n.midi + (drag?.id === n.id ? drag.delta : 0),
        look: n.id === playingId ? 'playing' : n.id === selectedId || n.id === drag?.id ? 'selected' : uncertain.has(n.id) ? 'uncertain' : undefined,
      })),
    [notes, drag, playingId, selectedId, uncertain],
  );

  useEffect(() => {
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const pal = palette(canvas);
    let raf = 0;
    let lastHead: number | null | undefined;
    let lastWidth = 0;
    const render = () => {
      raf = requestAnimationFrame(render);
      const width = Math.max(wrap.clientWidth, GUTTER + duration * zoom);
      const head = playheadRef.current();
      if (head === lastHead && width === lastWidth) return;
      lastHead = head;
      lastWidth = width;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = setupCanvas(canvas, width, height);
      draw({ ctx, width, height, pal, t0: 0, pxPerSec: zoom, lo, hi, track, fromFrame: 0, a4, shift, notes: drawn, naming, gutter: GUTTER, playhead: head ?? undefined });
      if (head !== null) {
        const px = GUTTER + head * zoom;
        if (px > wrap.scrollLeft + wrap.clientWidth - 40 || px < wrap.scrollLeft) wrap.scrollLeft = px - 60;
      }
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [track, drawn, a4, shift, naming, zoom, duration, lo, hi, height, playheadRef]);

  // Bring the selected note into view (when stepping from note to note).
  useEffect(() => {
    const wrap = wrapRef.current!;
    const n = notes.find((x) => x.id === selectedId);
    if (!n) return;
    const from = GUTTER + n.start * zoom;
    const to = GUTTER + n.end * zoom;
    if (from < wrap.scrollLeft + GUTTER || to > wrap.scrollLeft + wrap.clientWidth - 20) wrap.scrollTo({ left: Math.max(0, from - wrap.clientWidth / 3), behavior: 'smooth' });
  }, [selectedId, zoom]);

  const pointer = (n: RollNote) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
      dragged.current = false;
      if (e.button !== 0 || (n.id !== selectedId && e.pointerType !== 'mouse')) return;
      press.current = { id: n.id, y: e.clientY, delta: 0, moved: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLButtonElement>) => {
      const p = press.current;
      if (!p || p.id !== n.id) return;
      const dy = e.clientY - p.y;
      if (!p.moved && Math.abs(dy) < DRAG_FROM) return;
      p.moved = dragged.current = true;
      // Inside the picture; dragging again goes further.
      const delta = Math.max(Math.ceil(lo + 1) - n.midi, Math.min(Math.floor(hi - 1) - n.midi, Math.round(-dy / rowH)));
      if (delta === p.delta && drag) return;
      if (delta !== p.delta) onPreview(n.midi + delta);
      p.delta = delta;
      setDrag({ id: n.id, delta });
    },
    onPointerUp: () => {
      const p = press.current;
      press.current = null;
      setDrag(null);
      if (p?.moved && p.delta !== 0) onTranspose(n.id, p.delta);
    },
    onPointerCancel: () => {
      // The browser took the gesture over (a sideways scroll).
      press.current = null;
      setDrag(null);
    },
  });

  return (
    <>
      <div
        className="pitch-view"
        ref={wrapRef}
        onClick={(e) => {
          if (!onSeek) return;
          const rect = canvasRef.current!.getBoundingClientRect();
          const t = (e.clientX - rect.left - GUTTER) / zoom;
          if (t >= 0) onSeek(t);
        }}
      >
        <canvas ref={canvasRef} aria-label="Pitch of the recording with the notes of the score" role="img" />
        {notes.map((n, i) => {
          // As tall as a fingertip, and as wide as the neighbours leave room for.
          const h = Math.max(36, rowH * 1.6);
          const left = Math.min(6, i ? Math.max(0, ((n.start - notes[i - 1].end) * zoom) / 2) : 6);
          const right = Math.min(6, i < notes.length - 1 ? Math.max(0, ((notes[i + 1].start - n.end) * zoom) / 2) : 6);
          const midi = n.midi + (drag?.id === n.id ? drag.delta : 0);
          return (
            <button
              key={n.id}
              className={`roll-note${n.id === selectedId ? ' selected' : ''}`}
              style={{ left: GUTTER + n.start * zoom - left, width: Math.max(4, (n.end - n.start) * zoom + left + right), top: height - (midi - lo) * rowH - h / 2, height: h }}
              aria-label={`${midiName(midi, naming)}, note ${i + 1} of ${notes.length}${uncertain.has(n.id) ? ', to check' : ''}`}
              aria-pressed={n.id === selectedId}
              {...pointer(n)}
              onClick={(e) => {
                e.stopPropagation();
                if (dragged.current) return;
                onSelect(n.id);
              }}
            />
          );
        })}
      </div>
      <div className="legend">
        <span>
          <i style={{ background: 'var(--record)' }} />
          Whistled
        </span>
        <span>
          <i style={{ background: 'var(--accent)' }} />
          Notes
        </span>
        {uncertain.size > 0 && (
          <span>
            <i style={{ background: 'var(--uncertain)' }} />
            To check
          </span>
        )}
        <span className="spacer" />
        <span className="row">
          <button className="chip" onClick={() => setZoom((z) => Math.max(30, z / 1.5))} aria-label="Zoom out">
            −
          </button>
          <button className="chip" onClick={() => setZoom((z) => Math.min(400, z * 1.5))} aria-label="Zoom in">
            +
          </button>
        </span>
      </div>
      {notes.length > 0 && <p className="tiny muted">Tap a note to hear it, then drag it up or down to change its pitch.{onSeek && ' Tap beside the notes to hear your recording from there.'}</p>}
    </>
  );
}
