import { useEffect, useRef, useState } from 'react';
import { Mic, Settings, Upload } from 'lucide-react';
import { navigate } from '../router';
import { applyUpdate, useUpdateReady } from '../update';
import { toast } from '../components/Toast';
import { addTune, listTunes } from '../../core/db';
import { createTune, detectionOptions, engineInput, storedFrames, type TuneRecord } from '../../core/tune';
import { getSettings, useSettings } from '../../core/settings';
import { type EngineDetection, type EngineResult, analyzeWithEngineAsync, classicFromFrames } from '../../core/engine';
import { decodeAudioFile, encodeWavAsync } from '../../audio/wav';
import { analyseTake, fromWav } from '../analysis';
import { displayTempo, meterLabel, scoreEnd } from '../../music/score';
import { keyName } from '../../music/theory';

function formatDuration(sec: number): string {
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function formatDate(ms: number): string {
  const d = new Date(ms);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: d.getFullYear() === today.getFullYear() ? undefined : 'numeric' });
}

/** A tiny piano-roll picture of the melody. */
function Thumb({ tune }: { tune: TuneRecord }) {
  const notes = tune.score.notes;
  const end = Math.max(1, scoreEnd(tune.score));
  const lo = Math.min(...notes.map((n) => n.midi), 60) - 1;
  const hi = Math.max(...notes.map((n) => n.midi), lo + 8) + 1;
  return (
    <svg className="thumb" viewBox="0 0 64 40" aria-hidden="true">
      {notes.map((n) => (
        <rect
          key={n.id}
          x={2 + (n.start / end) * 60}
          y={2 + (1 - (n.midi - lo) / (hi - lo)) * 32}
          width={Math.max(2, (n.dur / end) * 60 - 0.8)}
          height={4}
          rx={2}
          fill="var(--accent)"
        />
      ))}
    </svg>
  );
}

export function Library() {
  const settings = useSettings();
  const updateReady = useUpdateReady();
  const [tunes, setTunes] = useState<TuneRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listTunes()
      .then(setTunes)
      .catch((e) => {
        setTunes([]);
        setError(`Your saved tunes could not be opened (${(e as Error).message}). Private browsing can block storage.`);
      });
  }, []);

  const importFile = async (file: File) => {
    setImporting(0);
    try {
      const { samples, sampleRate } = await decodeAudioFile(file);
      const durationSec = samples.length / sampleRate;
      if (durationSec > 600) throw new Error('Recordings up to 10 minutes can be imported.');
      const settings = getSettings();
      // The WAV first: the samples go to the analysis worker afterwards (transferred, not copied).
      const wav = await encodeWavAsync(samples, sampleRate);
      let analysis: EngineResult;
      let detected: EngineDetection | undefined;
      try {
        const a = await analyseTake({
          audio: { samples, sampleRate },
          engine: settings.engine,
          user: detectionOptions(settings),
          onProgress: setImporting,
          transfer: true,
          recover: fromWav(wav),
        });
        analysis = a.result;
        detected = a.detected;
      } catch (e) {
        if (settings.engine === 'classic') throw e;
        // Keep the import with the original method rather than losing it.
        const take = await fromWav(wav)();
        const classic = await analyzeWithEngineAsync('classic', take.samples, take.sampleRate, (f) => setImporting(f));
        analysis = classicFromFrames(classic.frames, `${settings.engine} analysis failed: ${(e as Error)?.message ?? String(e)}`);
      }
      const tune = createTune(
        { ...engineInput(analysis, detected), durationSec, sampleRate, source: 'import', title: file.name.replace(/\.[^.]+$/, '') },
        settings,
      );
      await addTune(tune, wav, storedFrames(analysis.frames));
      navigate({ name: 'tune', id: tune.id });
      if (tune.score.notes.length === 0) toast('No notes were found in that file.');
    } catch (e) {
      toast(`Could not import: ${(e as Error).message}`);
    } finally {
      setImporting(null);
    }
  };

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <img className="brand-mark" src="./icons/icon.svg" alt="" />
          Tune Whistler
        </div>
        <button className="icon-btn" onClick={() => navigate({ name: 'settings' })} aria-label="Settings">
          <Settings size={22} />
        </button>
      </header>
      <main className="page">
        <section className="card hero">
          <h2>Whistle it. See it. Play it.</h2>
          <p className="muted small">Whistle, hum or sing a melody and get sheet music, a piano playback and a MIDI file.</p>
          <button className="record-big" onClick={() => navigate({ name: 'record' })} aria-label="Record a new tune">
            <Mic size={36} />
          </button>
          <button className="btn small" onClick={() => fileRef.current?.click()}>
            <Upload size={16} /> Import a recording
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="audio/*,.m4a,.wav,.mp3,.aac,.caf"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void importFile(f);
            }}
          />
        </section>

        {updateReady && (
          <div className="banner info row" role="status">
            <span className="spacer">A new version of Tune Whistler is ready.</span>
            <button className="btn small primary" onClick={applyUpdate}>
              Update
            </button>
          </div>
        )}
        {error && <div className="banner err">{error}</div>}

        {tunes && tunes.length > 0 && <div className="section-title">Your tunes</div>}
        <div className="tune-list">
          {tunes?.map((t) => {
            const tempo = displayTempo(t.score);
            return (
              <button key={t.id} className="tune-item" onClick={() => navigate({ name: 'tune', id: t.id })}>
                <Thumb tune={t} />
                <span className="meta">
                  <div className="name">{t.title}</div>
                  <div className="sub">
                    {formatDate(t.updatedAt)} · {formatDuration(t.durationSec)} · {keyName(t.score.key, settings.naming)} · {meterLabel(t.score.meter)} · {tempo.bpm} bpm
                  </div>
                </span>
              </button>
            );
          })}
        </div>
        {tunes && tunes.length === 0 && !error && (
          <div className="empty small">
            Your tunes will appear here.
            <br />
            Everything stays on this device; nothing is uploaded.
          </div>
        )}
      </main>
      {importing !== null && (
        <div className="busy" role="status">
          <div className="spinner" />
          Listening to the recording…
          <div className="progress">
            <div style={{ width: `${Math.round(importing * 100)}%` }} />
          </div>
        </div>
      )}
    </>
  );
}
