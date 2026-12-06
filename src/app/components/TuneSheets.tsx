// The "Tune" settings sheet (key, transpose, meter, tempo, rhythm) and the export sheet.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FileCode, FileMusic, FileText, Music4, Printer, AudioLines, FlaskConical } from 'lucide-react';
import { Sheet, Stepper } from './Sheet';
import { toast } from './Toast';
import { shareOrDownload } from '../share';
import { getAudio } from '../../core/db';
import { type TuneRecord, fileName, frameTrack, offersMeterHint, reanalyse, redetect, retranscribe, storedFrames, tuneUserOptions } from '../../core/tune';
import { DEFAULT_ENGINE, ENGINES, ENGINE_LABEL, type Engine, describeAnalysis, tuneEngine } from '../../core/engine';
import { analyseTake, detectStored, fromWav } from '../analysis';
import { getSettings } from '../../core/settings';
import { METERS, displayTempo, meterLabel, scaleDurations, setMeter, shiftBarlines, transposeAll } from '../../music/score';
import { type Key, detectKey, keyName } from '../../music/theory';
import { type MeterHint, applyMeterHint, meterHint, meterHintLabel } from '../../music/meterHint';
import { toMidi } from '../../music/midi';
import { toMusicXml } from '../../music/musicxml';
import { toAbc } from '../../music/abc';
import type { TuneEditor } from '../useTune';
import { type BenchmarkLabel, buildBundle, guessInputType } from '../../core/bundle';
import { benchmarkClip } from '../benchmark';

// 24 keys: signatures from 5 flats to 6 sharps (D♭ … F♯ major, B♭ … D♯ minor).
const KEY_OPTIONS: Key[] = (['major', 'minor'] as const).flatMap((mode) =>
  Array.from({ length: 12 }, (_, i) => ({ fifths: i - 5, mode })),
);

function confirmDiscard(tune: TuneRecord): boolean {
  return !tune.edited || window.confirm('This re-creates the score from the recording and replaces your edits (you can undo). Continue?');
}

export function TuneSettingsSheet({ editor, onClose }: { editor: TuneEditor; onClose: () => void }) {
  const tune = editor.tune!;
  const score = tune.score;
  const settings = getSettings();
  const tempo = displayTempo(score);
  const [sensitivity, setSensitivity] = useState(tune.detection.options.sensitivity);
  const [busy, setBusy] = useState(false);
  const keyValue = `${score.key.fifths}:${score.key.mode}`;
  const grid = tune.rhythm.grid;

  // Re-analysis: the other engine than the one that made the current notes, by default (a tune
  // made with the earlier new engine, v2, offers Classic too; New is always the current one).
  const otherEngine = (e: Engine): Engine => (e === 'classic' ? DEFAULT_ENGINE : 'classic');
  const [engine, setEngine] = useState<Engine>(otherEngine(tuneEngine(tune)));
  const [progress, setProgress] = useState<number | null>(null);
  const [hasAudio, setHasAudio] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    getAudio(tune.id)
      .then((b) => alive && setHasAudio(!!b))
      .catch(() => alive && setHasAudio(false));
    return () => {
      alive = false;
    };
  }, [tune.id]);

  // "Sounds like 3/4": computed after the sheet opens and again only when the meter or the note
  // positions change (not on transposing, key or tempo edits), never during render.
  const [hint, setHint] = useState<MeterHint | null>(null);
  const hintKey = `${tune.id} ${meterLabel(score.meter)} ${grid} ${score.notes.map((n) => n.start).join(',')}`;
  useEffect(() => {
    setHint(null);
    if (!offersMeterHint(tune)) return;
    const timer = setTimeout(() => setHint(meterHint(score, { grid })), 0);
    return () => clearTimeout(timer);
  }, [hintKey]);

  const redetectNotes = async () => {
    if (!confirmDiscard(tune)) return;
    setBusy(true);
    try {
      const frames = await editor.loadFrames();
      if (!frames) {
        toast('The pitch data for this tune is missing.');
        return;
      }
      // Only the user-level options change; the note stage is that of the engine that made the
      // stored frames (a long track is detected in the worker; redetect then reuses that result).
      const user = { sensitivity, a4: settings.a4 };
      const detected = await detectStored(frames, tuneEngine(tune), tuneUserOptions(tune, user));
      editor.replace(redetect(tune, frameTrack(frames), user, detected));
      toast('Notes detected again.');
    } finally {
      setBusy(false);
    }
  };

  const reanalyseRecording = async () => {
    if (!confirmDiscard(tune)) return;
    setBusy(true);
    setProgress(0);
    try {
      const blob = await getAudio(tune.id);
      if (!blob) {
        toast('The original recording is not available.');
        return;
      }
      const previous = await editor.loadFrames();
      // The WAV is decoded and analysed in the worker (its bytes are transferred there).
      const user = { sensitivity };
      const { result, detected } = await analyseTake({
        audio: { wav: await blob.arrayBuffer() },
        engine,
        user: tuneUserOptions(tune, user),
        onProgress: setProgress,
        recover: fromWav(blob),
      });
      const next = reanalyse(tune, result, user, detected);
      await editor.replaceAnalysis(next, storedFrames(result.frames), previous);
      setEngine(otherEngine(engine)); // ready to compare back
      const as = result.analysis.source ? ` (${result.analysis.source})` : '';
      toast(`Re-analysed with the ${ENGINE_LABEL[engine].toLowerCase()} engine${as}: ${next.score.notes.length} notes`);
    } catch (e) {
      toast(`Could not re-analyse: ${(e as Error)?.message ?? String(e)}`);
    } finally {
      setProgress(null);
      setBusy(false);
    }
  };

  return (
    <Sheet title="Tune" onClose={onClose}>
      <div className="section-title">Key and pitch</div>
      <div className="group">
        <div className="field">
          <span className="lbl">
            <span>Key</span>
            <span className="hint">Changes the key signature and spelling only</span>
          </span>
          <select
            aria-label="Key"
            value={keyValue}
            onChange={(e) => {
              if (e.target.value === 'auto') {
                const key = detectKey(score.notes.map((n) => ({ midi: n.midi, weight: n.dur })));
                editor.edit((s) => ({ ...s, key }));
                return;
              }
              const [f, m] = e.target.value.split(':');
              editor.edit((s) => ({ ...s, key: { fifths: Number(f), mode: m as Key['mode'] } }));
            }}
          >
            <option value="auto">Detect automatically</option>
            {KEY_OPTIONS.map((k) => (
              <option key={`${k.fifths}:${k.mode}`} value={`${k.fifths}:${k.mode}`}>
                {keyName(k, settings.naming)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <span className="lbl">
            <span>Transpose</span>
            <span className="hint">Moves every note and the key</span>
          </span>
          <div className="row">
            <button className="btn small" onClick={() => editor.edit((s) => transposeAll(s, -12))} aria-label="Octave down">
              −8ve
            </button>
            <button className="btn small" onClick={() => editor.edit((s) => transposeAll(s, -1))} aria-label="Semitone down">
              −½
            </button>
            <button className="btn small" onClick={() => editor.edit((s) => transposeAll(s, 1))} aria-label="Semitone up">
              +½
            </button>
            <button className="btn small" onClick={() => editor.edit((s) => transposeAll(s, 12))} aria-label="Octave up">
              +8ve
            </button>
          </div>
        </div>
        <div className="field">
          <span className="lbl">
            <span>Your tuning</span>
            <span className="hint">
              {tune.detection.tuningCents === 0
                ? 'Right on A4 = ' + tune.detection.options.a4 + ' Hz'
                : `${Math.abs(tune.detection.tuningCents)} cents ${tune.detection.tuningCents > 0 ? 'sharp' : 'flat'} of A4 = ${tune.detection.options.a4} Hz (corrected)`}
              {tune.appliedOctaveShift !== 0 &&
                ` · written ${Math.abs(tune.appliedOctaveShift)} octave${Math.abs(tune.appliedOctaveShift) > 1 ? 's' : ''} ${tune.appliedOctaveShift < 0 ? 'lower' : 'higher'} than whistled`}
            </span>
          </span>
        </div>
      </div>

      <div className="section-title">Rhythm</div>
      <div className="group">
        <div className="field">
          <span className="lbl">
            <span>Time signature</span>
            {hint && <span className="hint">{meterHintLabel(hint)}</span>}
          </span>
          <div className="row">
            {hint && (
              <button className="btn small" onClick={() => editor.edit((s) => applyMeterHint(s, hint))} aria-label={`Switch to ${meterLabel(hint.meter)}`}>
                Switch
              </button>
            )}
            <select
              aria-label="Time signature"
              value={meterLabel(score.meter)}
              onChange={(e) => {
                const m = METERS.find((x) => meterLabel(x) === e.target.value)!;
                editor.edit((s) => setMeter(s, m));
              }}
            >
              {METERS.map((m) => (
                <option key={meterLabel(m)} value={meterLabel(m)}>
                  {meterLabel(m)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <span className="lbl">
            <span>Tempo</span>
            <span className="hint">{tempo.unit === 'quarter' ? 'Quarter notes' : 'Dotted quarters'} per minute</span>
          </span>
          <Stepper
            label="tempo"
            value={tempo.bpm}
            min={20}
            max={300}
            onChange={(v) => editor.edit((s) => ({ ...s, qpm: tempo.unit === 'quarter' ? v : v * 1.5 }))}
          />
        </div>
        <div className="field">
          <span className="lbl">
            <span>Note values</span>
            <span className="hint">Same sound, written twice as long or short</span>
          </span>
          <div className="row">
            <button className="btn small" onClick={() => editor.edit((s) => scaleDurations(s, 0.5))}>
              Halve
            </button>
            <button className="btn small" onClick={() => editor.edit((s) => scaleDurations(s, 2))}>
              Double
            </button>
          </div>
        </div>
        <div className="field">
          <span className="lbl">
            <span>Barlines</span>
            <span className="hint">Move the downbeat if the bars are off</span>
          </span>
          <div className="row">
            <button className="btn small" onClick={() => editor.edit((s) => shiftBarlines(s, grid))} aria-label="Move barlines earlier">
              ◀
            </button>
            <button className="btn small" onClick={() => editor.edit((s) => shiftBarlines(s, -grid))} aria-label="Move barlines later">
              ▶
            </button>
          </div>
        </div>
      </div>

      <div className="section-title">From the recording</div>
      <div className="group">
        <div className="field">
          <span className="lbl">
            <span>Shortest note</span>
            <span className="hint">Re-creates the rhythm</span>
          </span>
          <div className="segmented" role="radiogroup" aria-label="Shortest note">
            {([6, 3] as const).map((g) => (
              <button
                key={g}
                className={grid === g ? 'on' : ''}
                role="radio"
                aria-checked={grid === g}
                // In the score's current meter (the Time signature control only re-bars the score).
                onClick={() => grid !== g && confirmDiscard(tune) && editor.replace(retranscribe(tune, { grid: g, meter: score.meter }, true))}
              >
                {g === 6 ? '♪ 8th' : '♬ 16th'}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="lbl">
            <span>Detect rhythm again</span>
            <span className="hint">
              {tune.rhythm.mode === 'metronome' ? 'Uses the metronome tempo' : `Finds the tempo again, in ${meterLabel(score.meter)}`}
            </span>
          </span>
          <button
            className="btn small"
            onClick={() => {
              if (!confirmDiscard(tune)) return;
              const keepQpm = tune.rhythm.mode === 'metronome' ? tune.rhythm.qpm : undefined;
              editor.replace(retranscribe(tune, { meter: score.meter, qpm: keepQpm }, true));
              toast('Rhythm detected again.');
            }}
          >
            Redo
          </button>
        </div>
        <div className="field">
          <span className="lbl">
            <span>Sensitivity</span>
            <span className="hint">Higher picks up quieter, breathier notes</span>
          </span>
          <input type="range" min={0} max={1} step={0.05} value={sensitivity} aria-label="Sensitivity" onChange={(e) => setSensitivity(Number(e.target.value))} />
        </div>
        <div className="field">
          <span className="lbl">
            <span>Detect notes again</span>
            <span className="hint">With this sensitivity</span>
          </span>
          <button className="btn small" disabled={busy} onClick={() => void redetectNotes()}>
            Redo
          </button>
        </div>
        <div className="field">
          <span className="lbl">
            <span>Re-analyse with</span>
            <span className="hint">{hasAudio === false ? 'Needs the original recording' : 'Analyses the recording again'}</span>
          </span>
          <div className="segmented" role="radiogroup" aria-label="Re-analyse with">
            {ENGINES.map((e) => (
              <button key={e} role="radio" aria-checked={engine === e} className={engine === e ? 'on' : ''} disabled={busy} onClick={() => setEngine(e)}>
                {ENGINE_LABEL[e]}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="lbl">
            <span>Re-analyse recording</span>
            <span className="hint" data-testid="engine-line">
              Engine: {describeAnalysis(tune.analysis)}
            </span>
          </span>
          <button className="btn small" disabled={busy || !hasAudio} onClick={() => void reanalyseRecording()}>
            Redo
          </button>
        </div>
      </div>
      {progress !== null &&
        createPortal(
          <div className="busy" role="status">
            <div className="spinner" />
            Listening to the recording…
            <div className="progress">
              <div style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
          </div>,
          document.body,
        )}
    </Sheet>
  );
}

export function ExportSheet({ tune, onLabel, onClose }: { tune: TuneRecord; onLabel?: (label: BenchmarkLabel) => void; onClose: () => void }) {
  const [audio, setAudio] = useState<Blob | null | undefined>(undefined);
  const [wav, setWav] = useState<Uint8Array | null>(null);
  const [bench, setBench] = useState(false);
  useEffect(() => {
    // Fetched up front: the share sheet must open directly from the tap. The bytes too, so the
    // benchmark clip can be zipped synchronously inside that tap.
    let alive = true;
    getAudio(tune.id)
      .then(async (b) => {
        if (!alive) return;
        setAudio(b ?? null);
        if (b) {
          const bytes = new Uint8Array(await b.arrayBuffer());
          if (alive) setWav(bytes);
        }
      })
      .catch(() => alive && setAudio(null));
    return () => {
      alive = false;
    };
  }, [tune.id]);

  const send = async (blob: Blob, ext: string) => {
    const res = await shareOrDownload(blob, fileName(tune.title, ext), tune.title);
    if (res === 'downloaded') toast(`Saved ${fileName(tune.title, ext)}`);
  };

  if (bench && wav) {
    return (
      <Sheet title="Benchmark clip" onClose={onClose}>
        <BenchmarkForm
          tune={tune}
          onExport={(label) => {
            // Zipping a few MB of stored data is fast enough to stay inside the tap's activation.
            const zip = buildBundle([benchmarkClip(tune, label, wav)]);
            const shared = send(new Blob([zip as Uint8Array<ArrayBuffer>], { type: 'application/zip' }), 'bench.zip');
            onLabel?.(label); // saved in the background by the editor
            return shared;
          }}
        />
      </Sheet>
    );
  }

  const items = [
    {
      icon: <FileMusic size={20} />,
      title: 'MIDI file',
      desc: 'For GarageBand, Logic, any DAW or keyboard',
      run: () => send(new Blob([toMidi(tune.score, tune.title) as Uint8Array<ArrayBuffer>], { type: 'audio/midi' }), 'mid'),
    },
    {
      icon: <Music4 size={20} />,
      title: 'MusicXML',
      desc: 'For MuseScore, Sibelius, Finale, Dorico',
      run: () => send(new Blob([toMusicXml(tune.score, tune.title)], { type: 'application/vnd.recordare.musicxml+xml' }), 'musicxml'),
    },
    {
      icon: <FileText size={20} />,
      title: 'ABC notation',
      desc: 'Plain text, popular for folk tunes',
      run: () => send(new Blob([toAbc(tune.score, { title: tune.title }).abc], { type: 'text/plain' }), 'abc'),
    },
    {
      icon: <AudioLines size={20} />,
      title: 'Original recording',
      desc: audio === null ? 'Not available for this tune' : 'Your whistling, as a WAV file',
      disabled: !audio,
      run: () => audio && send(audio, 'wav'),
    },
    {
      icon: <FlaskConical size={20} />,
      title: 'Benchmark clip',
      desc: audio === null ? 'Needs the original recording' : 'Recording + corrected score, for accuracy testing',
      disabled: !audio || !wav,
      run: () => setBench(true),
    },
    {
      icon: <Printer size={20} />,
      title: 'Print or save as PDF',
      desc: 'Just the sheet music',
      run: () => {
        onClose();
        setTimeout(() => window.print(), 250);
      },
    },
  ];

  return (
    <Sheet title="Export" onClose={onClose}>
      <div className="group export-list">
        {items.map((it) => (
          <button key={it.title} className="export-item" disabled={it.disabled} onClick={() => void it.run()}>
            <span className="ic">{it.icon}</span>
            <span>
              <div className="t">{it.title}</div>
              <div className="d">{it.desc}</div>
            </span>
          </button>
        ))}
      </div>
      <p className="tiny muted" style={{ marginTop: '0.8rem' }}>
        <FileCode size={12} style={{ verticalAlign: '-2px' }} /> Files are made on your phone; nothing is uploaded.
      </p>
    </Sheet>
  );
}


const INPUT_TYPES: { value: BenchmarkLabel['inputType']; label: string }[] = [
  { value: 'whistle', label: 'Whistle' },
  { value: 'hum', label: 'Hum' },
  { value: 'sing', label: 'Sing' },
];

function BenchmarkForm({ tune, onExport }: { tune: TuneRecord; onExport: (label: BenchmarkLabel) => Promise<void> }) {
  const [inputType, setInputType] = useState(tune.benchmark?.inputType ?? guessInputType(tune));
  const [verified, setVerified] = useState(tune.benchmark?.verified ?? false);
  const [notes, setNotes] = useState(tune.benchmark?.notes ?? '');

  return (
    <>
      <div className="group">
        <div className="field">
          <span className="lbl">
            <span>Sound</span>
          </span>
          <div className="segmented" role="radiogroup" aria-label="Input type">
            {INPUT_TYPES.map((t) => (
              <button key={t.value} role="radio" aria-checked={inputType === t.value} className={inputType === t.value ? 'on' : ''} onClick={() => setInputType(t.value)}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <label className="field check-field">
          <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
          <span>The score is correct (I fixed every wrong note and rhythm)</span>
        </label>
        <div className="field">
          <input className="text-input" type="text" aria-label="Notes" placeholder="Tune name, room, anything unusual" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </div>
      {!verified && <p className="tiny muted">Unverified clips are kept, but not used as ground truth.</p>}
      <button className="btn primary block" style={{ marginTop: '0.8rem' }} onClick={() => void onExport({ inputType, verified, notes: notes.trim() })}>
        Export clip
      </button>
      <p className="tiny muted" style={{ marginTop: '0.8rem' }}>
        A ZIP with the recording, this score and the microphone settings (no device identifiers). Made on your phone; nothing is uploaded.
      </p>
    </>
  );
}
