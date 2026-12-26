// The staff, rendered by abcjs from the ABC that src/music/abc.ts writes. Notes are tappable;
// the selected and the playing note are coloured by adding classes to abcjs's SVG elements, so
// highlighting does not re-render the staff.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import abcjs from 'abcjs';
import { toAbc } from '../../music/abc';
import type { Score } from '../../music/score';
import type { NoteNaming } from '../../music/theory';

interface Props {
  score: Score;
  noteNames: NoteNaming | null;
  selectedId: number | null;
  playingId: number | null;
  uncertain: Set<number>;
  onSelect: (id: number | null) => void;
}

interface AbcVoiceElement {
  startChar?: number;
  abselem?: { elemset?: SVGElement[] };
}

export function ScoreView({ score, noteNames, selectedId, playingId, uncertain, onSelect }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const elementsRef = useRef(new Map<number, SVGElement[]>());
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const clickedRef = useRef(false);
  // abcjs selects on touchend without checking whether the finger moved, so a scroll that
  // starts on the staff would select (and play) a note. Track the gesture ourselves.
  const touchRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const lastPickRef = useRef<{ id: number | null; at: number }>({ id: null, at: 0 });

  const { abc, map } = useMemo(() => toAbc(score, { noteNames, showTempo: true }), [score, noteNames]);

  useLayoutEffect(() => {
    const el = hostRef.current!;
    const update = () => setWidth(Math.floor(el.clientWidth));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Render the staff.
  useEffect(() => {
    const host = hostRef.current;
    if (!host || width === 0) return;
    if (score.notes.length === 0) {
      host.innerHTML = '';
      elementsRef.current = new Map();
      return;
    }
    const phone = width < 520;
    const scale = phone ? 0.92 : 1.1;
    const tunes = abcjs.renderAbc(host, abc, {
      add_classes: true,
      responsive: 'resize',
      staffwidth: Math.max(240, Math.floor(width / scale) - 24),
      scale,
      paddingleft: 6,
      paddingright: 6,
      paddingtop: 4,
      paddingbottom: 8,
      foregroundColor: '#1b1a1f',
      selectionColor: '#1b1a1f',
      selectTypes: ['note'],
      wrap: { minSpacing: 1.5, maxSpacing: 2.4, preferredMeasuresPerLine: phone ? 2 : 4 },
      format: { titlefont: '"-apple-system", system-ui 17', tempofont: '"-apple-system", system-ui 12', annotationfont: '"-apple-system", system-ui 11' },
      clickListener: (abcelem) => {
        clickedRef.current = true;
        if (touchRef.current?.moved) return;
        const pos = (abcelem as unknown as { startChar?: number }).startChar ?? -1;
        const hit = map.find((m) => pos >= m.start && pos < m.end);
        const id = hit ? hit.noteId : null;
        // iOS may follow a touch with emulated mouse events: one tap, one selection.
        const now = performance.now();
        if (id === lastPickRef.current.id && now - lastPickRef.current.at < 500) return;
        lastPickRef.current = { id, at: now };
        onSelectRef.current(id);
      },
    });
    // Map note ids to their SVG elements (a tied note has several).
    const elements = new Map<number, SVGElement[]>();
    const tune = tunes[0] as unknown as { lines?: Array<{ staff?: Array<{ voices?: AbcVoiceElement[][] }> }> };
    for (const line of tune?.lines ?? []) {
      for (const staff of line.staff ?? []) {
        for (const voice of staff.voices ?? []) {
          for (const item of voice) {
            if (item.startChar === undefined || !item.abselem?.elemset) continue;
            const hit = map.find((m) => item.startChar! >= m.start && item.startChar! < m.end);
            if (!hit) continue;
            const list = elements.get(hit.noteId) ?? [];
            list.push(...item.abselem.elemset);
            elements.set(hit.noteId, list);
          }
        }
      }
    }
    elementsRef.current = elements;
    host.querySelector('svg')?.setAttribute('aria-label', 'Sheet music');
    // Re-apply highlight classes after a re-render.
    applyClass(elements, 'tw-uncertain', uncertain);
    applyClass(elements, 'tw-selected', selectedId !== null ? new Set([selectedId]) : new Set());
    applyClass(elements, 'tw-playing', playingId !== null ? new Set([playingId]) : new Set());
  }, [abc, map, width]);

  useEffect(() => {
    applyClass(elementsRef.current, 'tw-uncertain', uncertain);
  }, [uncertain, abc, width]);

  useEffect(() => {
    applyClass(elementsRef.current, 'tw-selected', selectedId !== null ? new Set([selectedId]) : new Set());
  }, [selectedId, abc, width]);

  // Selected from outside the staff (stepping through the notes): scroll it above the tools.
  useEffect(() => {
    if (selectedId === null) return;
    const el = elementsRef.current.get(selectedId)?.[0];
    const r = el?.getBoundingClientRect();
    if (r && (r.top < 70 || r.bottom > window.innerHeight - 280)) window.scrollBy({ top: r.top - window.innerHeight / 3, behavior: 'smooth' });
  }, [selectedId]);

  useEffect(() => {
    applyClass(elementsRef.current, 'tw-playing', playingId !== null ? new Set([playingId]) : new Set());
    if (playingId !== null) {
      const el = elementsRef.current.get(playingId)?.[0];
      const r = el?.getBoundingClientRect();
      if (el && r && (r.top < 70 || r.bottom > window.innerHeight - 180)) {
        window.scrollBy({ top: r.top - window.innerHeight / 3, behavior: 'smooth' });
      }
    }
  }, [playingId]);

  return (
    <div
      className="paper"
      onTouchStart={(e) => {
        const t = e.touches[0];
        touchRef.current = { x: t.clientX, y: t.clientY, moved: false };
      }}
      onTouchMove={(e) => {
        const t = e.touches[0];
        const s = touchRef.current;
        if (s && Math.hypot(t.clientX - s.x, t.clientY - s.y) > 10) s.moved = true;
      }}
      onClick={() => {
        // Taps outside any note clear the selection.
        if (!clickedRef.current) onSelectRef.current(null);
        clickedRef.current = false;
      }}
    >
      <div ref={hostRef} className="score-host" />
      {score.notes.length === 0 && <div className="score-empty">No notes yet.</div>}
    </div>
  );
}

function applyClass(elements: Map<number, SVGElement[]>, cls: string, ids: Set<number>): void {
  for (const [id, els] of elements) {
    const on = ids.has(id);
    for (const el of els) el.classList.toggle(cls, on);
  }
}
