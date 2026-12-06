// Loads a tune, applies edits with undo/redo, and saves changes in the background.
//
// Re-analysing the recording (another engine) also replaces the stored pitch track, which the
// Pitch view and "Detect notes again" read. So that undo/redo never pairs a tune record with a
// pitch track from another analysis, every history entry remembers which track goes with it, and
// stepping across a re-analysis writes the record and that track back together, atomically. The
// tracks are kept in memory (≈ 12 bytes per 10 ms frame: 360 kB for a 5-minute take).
import { useCallback, useEffect, useRef, useState } from 'react';
import { getFrames, getTune, putTune, putTuneAndFrames } from '../core/db';
import type { StoredFrames, TuneRecord } from '../core/tune';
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
  /**
   * Replaces the record and the stored pitch track (re-analysis), as one undo step. `previous` is
   * the track stored until now; without it the step cannot be undone and the history is cleared.
   * Resolves once both are saved.
   */
  replaceAnalysis: (next: TuneRecord, frames: StoredFrames, previous: StoredFrames | undefined) => Promise<void>;
  /** The stored pitch track that goes with the current record (after any pending write). */
  loadFrames: () => Promise<StoredFrames | undefined>;
  /** Changes whenever the stored pitch track was replaced (re-analysis, or undo/redo across one). */
  framesRevision: number;
  /** Changes metadata without an undo step (e.g. the title). */
  patch: (fields: Partial<TuneRecord>) => void;
  undo: () => void;
  redo: () => void;
}

/** The pitch track of a history entry: 'initial' is the one stored when the tune was opened. */
type FramesRef = StoredFrames | 'initial';

interface Entry {
  tune: TuneRecord;
  frames: FramesRef;
}

export function useTuneEditor(id: string): TuneEditor {
  const [tune, setTune] = useState<TuneRecord | null>(null);
  const [missing, setMissing] = useState(false);
  const past = useRef<Entry[]>([]);
  const future = useRef<Entry[]>([]);
  const framesNow = useRef<FramesRef>('initial');
  const initialFrames = useRef<StoredFrames | undefined>(undefined);
  const framesWrite = useRef<Promise<void>>(Promise.resolve());
  const [framesRevision, setFramesRevision] = useState(0);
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

  /** Saves `t` together with the pitch track `frames`, cancelling any pending record-only save. */
  const saveWithFrames = useCallback((t: TuneRecord, frames: StoredFrames): Promise<void> => {
    window.clearTimeout(saveTimer.current);
    pending.current = null;
    const write = framesWrite.current.catch(() => {}).then(() => putTuneAndFrames(t, frames));
    framesWrite.current = write;
    return write.finally(() => setFramesRevision((n) => n + 1));
  }, []);

  /** Makes `t` current, with the pitch track of its history entry. */
  const restore = useCallback(
    (t: TuneRecord, frames: FramesRef) => {
      setTune(t);
      const stored = frames === 'initial' ? initialFrames.current : frames;
      if (frames !== framesNow.current && stored) {
        framesNow.current = frames;
        void saveWithFrames(t, stored).catch(() => {});
      } else {
        schedule(t);
      }
      force((n) => n + 1);
    },
    [schedule, saveWithFrames],
  );

  const commit = useCallback(
    (next: TuneRecord, undoable: boolean) => {
      setTune((prev) => {
        if (prev && undoable) {
          past.current.push({ tune: prev, frames: framesNow.current });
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

  const replaceAnalysis = useCallback(
    (next: TuneRecord, frames: StoredFrames, previous: StoredFrames | undefined): Promise<void> => {
      if (tune) {
        if (framesNow.current === 'initial' && previous) initialFrames.current = previous;
        if (framesNow.current === 'initial' && !previous) {
          past.current = []; // nothing to go back to
        } else {
          past.current.push({ tune, frames: framesNow.current });
          if (past.current.length > MAX_HISTORY) past.current.shift();
        }
        future.current = [];
      }
      framesNow.current = frames;
      setTune(next);
      force((n) => n + 1);
      return saveWithFrames(next, frames);
    },
    [tune, saveWithFrames],
  );

  const loadFrames = useCallback(async (): Promise<StoredFrames | undefined> => {
    const now = framesNow.current;
    if (now !== 'initial') return now;
    await framesWrite.current.catch(() => {});
    return getFrames(id);
  }, [id]);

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
    future.current.push({ tune, frames: framesNow.current });
    restore(keepLabel(popped.tune, tune), popped.frames);
  }, [tune, restore]);

  const redo = useCallback(() => {
    const popped = future.current.pop();
    if (!popped || !tune) return;
    past.current.push({ tune, frames: framesNow.current });
    restore(keepLabel(popped.tune, tune), popped.frames);
  }, [tune, restore]);

  return {
    tune,
    missing,
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
    edit,
    replace,
    replaceAnalysis,
    loadFrames,
    framesRevision,
    patch,
    undo,
    redo,
  };
}
