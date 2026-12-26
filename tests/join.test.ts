import { describe, expect, it } from 'vitest';
import { SLIDING_TAKE, synthCurves } from '../scripts/whistle-synth.mjs';
import { applyCheck, splitPoint, tuneChecks, writtenShift } from '../src/core/checks';
import { analyzeWithEngine, detectWithEngine } from '../src/core/engine';
import { DEFAULT_SETTINGS } from '../src/core/settings';
import { type TuneRecord, createTune, redetect } from '../src/core/tune';
import { DEFAULT_JOIN_BELOW, JOIN_STEPS, joinSplitNotes } from '../src/dsp/join';
import { DEFAULT_DETECTION } from '../src/dsp/notes';
import type { FrameTrack } from '../src/dsp/pitch';
import { segmentNotes } from '../src/dsp/segment';
import { transposeAll, transposeNote } from '../src/music/score';

const SR = 48000;
const audio = synthCurves(SLIDING_TAKE, SR);
const v3 = analyzeWithEngine('v3', audio, SR);
const frames = v3.frames;
const midis = (notes: Array<{ midi: number }>) => notes.map((n) => n.midi);
const make = (engine: 'v3' | 'v4'): TuneRecord =>
  createTune({ frames, analysis: { ...v3.analysis, engine }, durationSec: audio.length / SR, sampleRate: SR, source: 'mic' }, DEFAULT_SETTINGS);

describe('the join step', () => {
  it('makes one note of a note that slides or sags across a semitone', () => {
    expect(midis(detectWithEngine('v3', frames, {}).notes)).toEqual([84, 85, 86, 88, 89, 88, 86, 84]);
    const { notes, options } = detectWithEngine('v4', frames, {});
    expect(midis(notes)).toEqual([84, 86, 88, 89, 86, 84]);
    expect(options).toEqual({ ...DEFAULT_DETECTION, joinBelow: DEFAULT_JOIN_BELOW });
  });

  it('gives a joined note the whole span, the held pitch, and where to cut it', () => {
    const found = segmentNotes(frames, {}).notes;
    const joined = joinSplitNotes(frames, found);
    const d6 = joined[1];
    expect([d6.start, d6.end]).toEqual([found[1].start, found[2].end]);
    expect(Math.abs(d6.cents)).toBeLessThan(10);
    expect(d6).toMatchObject({ doubt: 'merge', cut: { before: 85, after: 86 } });
    expect(d6.cut!.at).toBeCloseTo(found[2].start, 2);
    expect(d6.confidence!).toBeGreaterThan(1 - DEFAULT_JOIN_BELOW);
    // Untouched notes keep everything the note search said.
    expect(joined[0]).toEqual(found[0]);
  });

  it('joins less with a lower strength and nothing at 0; the slider only ever adds notes to the right', () => {
    const count = (joinBelow: number) => detectWithEngine('v4', frames, { joinBelow }).notes.length;
    const counts = JOIN_STEPS.map(count);
    expect(counts).toEqual([...counts].sort((a, b) => a - b));
    expect(JOIN_STEPS[(JOIN_STEPS.length - 1) / 2]).toBe(DEFAULT_JOIN_BELOW);
    expect(midis(detectWithEngine('v4', frames, { joinBelow: 0 }).notes)).toEqual(midis(segmentNotes(frames, {}).notes));
  });

  it('keeps repeated notes with an attack, quick detached notes and slurred steps', () => {
    const n = (m: number, sec: number): Array<[number, number]> => [[0, m], [sec, m]];
    const take = synthCurves([0.3, n(84, 0.3), 0.06, n(84, 0.3), 0.06, n(86, 0.12), 0.05, n(88, 0.12), 0.05, [[0, 86], [0.35, 86], [0.39, 84], [0.8, 84]], 0.3], SR);
    const notes = detectWithEngine('v4', analyzeWithEngine('v4', take, SR).frames, {}).notes;
    expect(midis(notes)).toEqual([84, 84, 86, 88, 86, 84]);
  });

  it('does not depend on the A4 reference, and works without a stored onset curve', () => {
    expect(detectWithEngine('v4', frames, { a4: 432 }).notes.length).toBe(6);
    const { onset: _, ...rest } = frames;
    expect(detectWithEngine('v4', rest as FrameTrack, {}).notes.length).toBe(6);
  });

  it('upgrades a v3 tune from its stored pitch track, and refuses a classic one', () => {
    const old = make('v3');
    const next = redetect(old, frames, {}, undefined, 'v4');
    expect(next.analysis).toEqual({ ...old.analysis, engine: 'v4' });
    expect(next.detection).toEqual(make('v4').detection);
    expect(next.score).toEqual(make('v4').score);
    // Without an engine, a v3 tune stays one.
    expect(redetect(old, frames).detection).toEqual(old.detection);
    expect(() => redetect({ ...old, analysis: { engine: 'classic' } }, frames, {}, undefined, 'v4')).toThrow();
  });
});

describe('notes to check', () => {
  const tune = make('v4');
  const id = (i: number) => tune.score.notes[i].id;
  const grid = tune.rhythm.grid;
  const edited = (score: TuneRecord['score']) => ({ ...tune, score });

  it('marks the doubtful join and the note between two pitches, with the fix', () => {
    const checks = tuneChecks(tune);
    expect([...checks.keys()]).toEqual([id(3), id(4)]);
    expect(checks.get(id(3))).toMatchObject({ kind: 'joined', point: { before: 0, after: -1 } });
    expect(checks.get(id(4))).toEqual({ kind: 'pitch', delta: 1 });
    // The confident join of the D6 is not marked, but splitting it cuts it where it was joined.
    expect(splitPoint(tune, tune.score.notes[1])).toMatchObject({ before: -1, after: 0 });
  });

  it('takes the fix, and a fixed or kept note is not marked again', () => {
    const checks = tuneChecks(tune);
    const up = applyCheck(tune.score, id(4), checks.get(id(4))!, grid);
    expect(up.notes[4].midi).toBe(tune.score.notes[4].midi + 1);
    expect([...tuneChecks(edited(up)).keys()]).toEqual([id(3)]);
    const split = applyCheck(up, id(3), checks.get(id(3))!, grid);
    expect(midis(split.notes.slice(3, 5))).toEqual([77, 76]);
    expect(tuneChecks(edited(split)).size).toBe(0);
  });

  it('suggests joining a likely double, and the longer piece gives the pitch', () => {
    // At the strength that just keeps it, the F6's sagging end is a likely double.
    const more = redetect(tune, frames, { joinBelow: 0.15 });
    expect(more.score.notes.length).toBe(7);
    const [nid, check] = [...tuneChecks(more)][0];
    expect(check).toEqual({ kind: 'double' });
    const joined = applyCheck(more.score, nid, check, grid);
    expect(midis(joined.notes)).toEqual(midis(tune.score.notes));
    expect(joined.notes[3].src).toMatchObject({ start: tune.score.notes[3].src!.start, end: tune.score.notes[3].src!.end });
  });

  it('knows how far the score is written from the whistle, also after transposing', () => {
    expect(writtenShift(tune)).toBe(-12);
    expect(writtenShift(edited(transposeNote(tune.score, id(0), 3)))).toBe(-12);
    expect(writtenShift(edited(transposeAll(tune.score, 2)))).toBe(-10);
  });
});
