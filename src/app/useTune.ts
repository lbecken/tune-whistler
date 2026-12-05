// Loads a tune, applies edits with undo/redo, and saves changes in the background.
import { useCallback, useEffect, useRef, useState } from 'react';
import { getTune, putTune } from '../core/db';
import type { TuneRecord } from '../core/tune';
import type { Score } from '../music/score';

const MAX_HISTORY = 100;

/** Undo/redo restores the score, not the benchmark label (it was set at export, without an undo step). */
function keepLabel(restored: TuneRecord, current: TuneRecord): TuneRecord {
  return current.benchmark ? { ...restored, benchmark: current.benchmark } : restored;
}

export interface TuneEditor {
  tune: TuneRecord | null;
  missing: boolean;
  canUndo: boolean;
  canRedo: boolean;
  /** Applies a score edit (marks the tune as edited). */
  edit: (fn: (score: Score) => Score) => void;
  /** Replaces the whole record (e.g. after re-transcribing). */
  replace: (next: TuneRecord) => void;
  /** Changes metadata without an undo step (e.g. the title). */
  patch: (fields: Partial<TuneRecord>) => void;
  undo: () => void;
  redo: () => void;
}

export function useTuneEditor(id: string): TuneEditor {
  const [tune, setTune] = useState<TuneRecord | null>(null);
  const [missing, setMissing] = useState(false);
  const past = useRef<TuneRecord[]>([]);
  const future = useRef<TuneRecord[]>([]);
  const [, force] = useState(0);
  const saveTimer = useRef(0);
  const pending = useRef<TuneRecord | null>(null);

  useEffect(() => {
    let alive = true;
    getTune(id)
      .then((t) => {
        if (!alive) return;
        if (t) setTune(t);
        else setMissing(true);
      })
      .catch(() => alive && setMissing(true));
    return () => {
      alive = false;
    };
  }, [id]);

  const flush = useCallback(() => {
    window.clearTimeout(saveTimer.current);
    if (pending.current) {
      const t = pending.current;
      pending.current = null;
      void putTune(t).catch(() => {});
    }
  }, []);

  const schedule = useCallback(
    (t: TuneRecord) => {
      pending.current = t;
      window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(flush, 400);
    },
    [flush],
  );

  useEffect(() => {
    const onHide = () => flush();
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onHide);
      flush();
    };
  }, [flush]);

  const commit = useCallback(
    (next: TuneRecord, undoable: boolean) => {
      setTune((prev) => {
        if (prev && undoable) {
          past.current.push(prev);
          if (past.current.length > MAX_HISTORY) past.current.shift();
          future.current = [];
        }
        return next;
      });
      schedule(next);
      force((n) => n + 1);
    },
    [schedule],
  );

  const edit = useCallback(
    (fn: (score: Score) => Score) => {
      if (!tune) return;
      const score = fn(tune.score);
      if (score === tune.score) return;
      commit({ ...tune, score, edited: true, updatedAt: Date.now() }, true);
    },
    [tune, commit],
  );

  const replace = useCallback((next: TuneRecord) => commit(next, true), [commit]);

  const patch = useCallback(
    (fields: Partial<TuneRecord>) => {
      if (!tune) return;
      commit({ ...tune, ...fields, updatedAt: Date.now() }, false);
    },
    [tune, commit],
  );

  const undo = useCallback(() => {
    const popped = past.current.pop();
    if (!popped || !tune) return;
    const prev = keepLabel(popped, tune);
    future.current.push(tune);
    setTune(prev);
    schedule(prev);
    force((n) => n + 1);
  }, [tune, schedule]);

  const redo = useCallback(() => {
    const popped = future.current.pop();
    if (!popped || !tune) return;
    const next = keepLabel(popped, tune);
    past.current.push(tune);
    setTune(next);
    schedule(next);
    force((n) => n + 1);
  }, [tune, schedule]);

  return {
    tune,
    missing,
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
    edit,
    replace,
    patch,
    undo,
    redo,
  };
}
