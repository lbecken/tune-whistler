// The "Tune" settings sheet (key, transpose, meter, tempo, rhythm) and the export sheet.
import { useEffect, useState } from 'react';
import { FileCode, FileMusic, FileText, Music4, Printer, AudioLines } from 'lucide-react';
import { Sheet, Stepper } from './Sheet';
import { toast } from './Toast';
import { shareOrDownload } from '../share';
import { getAudio, getFrames } from '../../core/db';
import { type TuneRecord, fileName, frameTrack, redetect, retranscribe } from '../../core/tune';
import { getSettings } from '../../core/settings';
import { METERS, displayTempo, meterLabel, scaleDurations, setMeter, shiftBarlines, transposeAll } from '../../music/score';
import { type Key, detectKey, keyName } from '../../music/theory';
import { toMidi } from '../../music/midi';
import { toMusicXml } from '../../music/musicxml';
import { toAbc } from '../../music/abc';
import type { TuneEditor } from '../useTune';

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

  const redetectNotes = async () => {
    if (!confirmDiscard(tune)) return;
    setBusy(true);
    try {
      const frames = await getFrames(tune.id);
      if (!frames) {
        toast('The pitch data for this tune is missing.');
        return;
      }
      editor.replace(redetect(tune, frameTrack(frames), { ...tune.detection.options, sensitivity, a4: settings.a4 }));
      toast('Notes detected again.');
    } finally {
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
          </span>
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
                onClick={() => grid !== g && confirmDiscard(tune) && editor.replace(retranscribe(tune, { grid: g }, true))}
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
      </div>
    </Sheet>
  );
}

export function ExportSheet({ tune, onClose }: { tune: TuneRecord; onClose: () => void }) {
  const [audio, setAudio] = useState<Blob | null | undefined>(undefined);
  useEffect(() => {
    // Fetched up front: the share sheet must open directly from the tap.
    getAudio(tune.id)
      .then((b) => setAudio(b ?? null))
      .catch(() => setAudio(null));
  }, [tune.id]);

  const send = async (blob: Blob, ext: string) => {
    const res = await shareOrDownload(blob, fileName(tune.title, ext), tune.title);
    if (res === 'downloaded') toast(`Saved ${fileName(tune.title, ext)}`);
  };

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

