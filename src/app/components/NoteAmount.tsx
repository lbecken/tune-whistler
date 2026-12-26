// The "fewer / more notes" slider: runs the note stage again on the stored pitch track with
// another join strength (DECISIONS.md D22). No new recording or analysis; one undo step.
import { useEffect, useRef, useState } from 'react';
import type { TuneEditor } from '../useTune';
import { frameTrack, redetect, tuneUserOptions } from '../../core/tune';
import { DEFAULT_ENGINE, tuneEngine } from '../../core/engine';
import { DEFAULT_JOIN_BELOW, JOIN_STEPS } from '../../dsp/join';
import { detectStored } from '../analysis';
import { confirmDiscard } from './TuneSheets';
import { toast } from './Toast';

/** The slider stop for a join strength. */
function stepOf(joinBelow: number): number {
  let best = 0;
  JOIN_STEPS.forEach((v, i) => {
    if (Math.abs(v - joinBelow) < Math.abs(JOIN_STEPS[best] - joinBelow)) best = i;
  });
  return best;
}

/**
 * Notes again with the current engine and `joinBelow`, on the tune's stored pitch track (which
 * must be one the engine can use: sharesFrames). Returns whether it was done.
 */
export async function redoNotes(editor: TuneEditor, joinBelow: number, isCurrent: () => boolean = () => true): Promise<boolean> {
  const tune = editor.tune!;
  const frames = await editor.loadFrames();
  if (!frames) {
    toast('The pitch data for this tune is missing.');
    return false;
  }
  const user = { joinBelow };
  const detected = await detectStored(frames, DEFAULT_ENGINE, tuneUserOptions(tune, user));
  if (!isCurrent()) return false; // edited or undone meanwhile
  editor.replace(redetect(tune, frameTrack(frames), user, detected, DEFAULT_ENGINE));
  return true;
}

export function NoteAmount({ editor }: { editor: TuneEditor }) {
  const tune = editor.tune!;
  // A tune of the previous engine is one without any joining.
  const joinBelow = tuneEngine(tune) === DEFAULT_ENGINE ? (tune.detection.options.joinBelow ?? DEFAULT_JOIN_BELOW) : 0;
  const saved = stepOf(joinBelow);
  const [step, setStep] = useState(saved);
  const tuneRef = useRef(tune);
  tuneRef.current = tune;
  useEffect(() => setStep(saved), [saved, tune]);

  // Runs once the slider rests, so sliding across several stops is one undo step.
  useEffect(() => {
    if (step === saved) return;
    const timer = window.setTimeout(() => {
      if (!confirmDiscard(tune)) {
        setStep(saved);
        return;
      }
      void redoNotes(editor, JOIN_STEPS[step], () => tuneRef.current === tune).then((done) => done || setStep(saved));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [step]);

  return (
    <div className="group">
      <div className="field amount">
        <span className="lbl">
          <span>{tune.score.notes.length} notes</span>
          <span className="hint">Single notes split in two? Slide left. Notes missing? Slide right.</span>
        </span>
        <span className="amount-slider">
          <input
            type="range"
            min={0}
            max={JOIN_STEPS.length - 1}
            step={1}
            value={step}
            aria-label="Fewer or more notes"
            aria-valuetext={step === saved ? `${tune.score.notes.length} notes` : undefined}
            onChange={(e) => setStep(Number(e.target.value))}
          />
          <span className="ends tiny muted" aria-hidden="true">
            <span>Fewer</span>
            <span>More</span>
          </span>
        </span>
      </div>
    </div>
  );
}
