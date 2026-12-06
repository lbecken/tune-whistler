import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, Mic, Square } from 'lucide-react';
import { goBack, navigate } from '../router';
import { LivePitch, type LiveInfo } from '../components/PitchView';
import { Stepper } from '../components/Sheet';
import { MAX_RECORDING_SEC, Recorder, RecorderError } from '../../audio/recorder';
import { isIOS } from '../../audio/session';
import { addTune } from '../../core/db';
import { createTune, detectionOptions, engineInput, storedFrames } from '../../core/tune';
import { type EngineDetection, type EngineResult, classicFromFrames } from '../../core/engine';
import { encodeWavAsync } from '../../audio/wav';
import { analyseTake, fromWav } from '../analysis';
import { updateSettings, useSettings } from '../../core/settings';
import { METERS, meterLabel } from '../../music/score';
import { midiName } from '../../music/theory';

type Phase = 'idle' | 'starting' | 'recording' | 'saving';

function formatTime(sec: number): string {
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function Record() {
  const settings = useSettings();
  const recorderRef = useRef<Recorder | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [elapsed, setElapsed] = useState(0);
  /** Progress of the analysis after stop (new engine), 0 … 1. */
  const [analysing, setAnalysing] = useState<number | null>(null);
  const [info, setInfo] = useState<LiveInfo>({ midi: null, cents: 0 });
  const [beat, setBeat] = useState<{ beat: number; beatsPerBar: number; countIn: boolean } | null>(null);
  const [error, setError] = useState<{ kind: string; message: string } | null>(null);
  const stopRef = useRef<() => void>(() => {});

  const getTrack = useCallback(() => recorderRef.current?.frames ?? null, []);

  // Clock and beat display while recording.
  useEffect(() => {
    if (phase !== 'recording') return;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const r = recorderRef.current;
      if (!r) return;
      setElapsed(r.elapsed);
      const b = r.beat();
      setBeat((prev) => (prev?.beat === b?.beat && prev?.countIn === b?.countIn ? prev : b));
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // Leaving the screen cancels a recording in progress. A take that is already being analysed is
  // still saved, but then does not take the user away from wherever they went (e.g. a new
  // recording on a new Record screen; each analysis has its own worker and result).
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      void recorderRef.current?.cancel();
    };
  }, []);

  const start = async () => {
    setError(null);
    const rec = new Recorder();
    recorderRef.current = rec;
    rec.onMaxLength = () => stopRef.current();
    // Screen lock, a call or switching apps ends the recording; keep what was whistled so far.
    rec.onInterrupted = () => stopRef.current();
    setPhase('starting');
    try {
      await rec.start(
        settings.metronome
          ? { qpm: settings.metronomeQpm, meter: settings.meter, countInBars: settings.countInBars, volume: settings.metronomeVolume }
          : undefined,
      );
      setElapsed(0);
      setPhase('recording');
    } catch (e) {
      recorderRef.current = null;
      setPhase('idle');
      const kind = e instanceof RecorderError ? e.kind : 'failed';
      setError({ kind, message: (e as Error).message });
    }
  };

  const stop = async () => {
    const rec = recorderRef.current;
    if (!rec || phase !== 'recording') return;
    setPhase('saving');
    try {
      const result = await rec.stop();
      recorderRef.current = null;
      const { sampleRate } = result;
      const durationSec = result.audio.length / sampleRate;
      // The WAV first: the samples go to the analysis worker afterwards (transferred, not copied).
      const wav = await encodeWavAsync(result.audio, sampleRate);
      // The live MPM frames drove the pitch display. The chosen engine analyses the whole take
      // again, in a worker (or on the main thread if there is none); if that fails for any
      // reason, the take is kept with the live (classic) frames.
      let analysis: EngineResult;
      let detected: EngineDetection | undefined;
      if (settings.engine !== 'classic') {
        try {
          setAnalysing(0);
          const a = await analyseTake({
            audio: { samples: result.audio, sampleRate },
            engine: settings.engine,
            user: detectionOptions(settings),
            onProgress: setAnalysing,
            transfer: true,
            recover: fromWav(wav),
          });
          analysis = a.result;
          detected = a.detected;
        } catch (e) {
          analysis = classicFromFrames(result.frames, `${settings.engine} analysis failed: ${(e as Error)?.message ?? String(e)}`);
        } finally {
          setAnalysing(null);
        }
      } else {
        analysis = classicFromFrames(result.frames);
      }
      const tune = createTune(
        {
          ...engineInput(analysis, detected),
          durationSec,
          sampleRate,
          source: 'mic',
          metronome: result.metronome ? { qpm: result.metronome.qpm, meter: result.metronome.meter } : undefined,
          downbeatSec: result.downbeatSec,
          capture: result.capture,
        },
        settings,
      );
      if (tune.score.notes.length === 0) {
        setPhase('idle');
        setError({ kind: 'empty', message: 'No notes were heard. Whistle a little louder or closer to the phone, and try again.' });
        return;
      }
      await addTune(tune, wav, storedFrames(analysis.frames));
      if (mounted.current) navigate({ name: 'tune', id: tune.id }, true);
    } catch (e) {
      setPhase('idle');
      setError({ kind: 'failed', message: `Could not save the recording: ${(e as Error).message}` });
    }
  };
  stopRef.current = () => void stop();

  const recording = phase === 'recording';
  const counting = recording && beat?.countIn;
  const countNumber = counting && beat ? beat.beatsPerBar - (beat.beat % beat.beatsPerBar) : null;

  return (
    <div className="screen">
      <header className="topbar">
        <button className="icon-btn" onClick={() => goBack()} aria-label="Back" disabled={phase === 'saving'}>
          <ChevronLeft size={26} />
        </button>
        <h1>{recording ? 'Recording…' : 'Whistle a tune'}</h1>
      </header>
      <main className="page recorder">
        {phase === 'idle' && (
          <div className="card options">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <div className="segmented" role="radiogroup" aria-label="Tempo mode">
                <button role="radio" aria-checked={!settings.metronome} className={!settings.metronome ? 'on' : ''} onClick={() => updateSettings({ metronome: false })}>
                  Free tempo
                </button>
                <button role="radio" aria-checked={settings.metronome} className={settings.metronome ? 'on' : ''} onClick={() => updateSettings({ metronome: true })}>
                  Metronome
                </button>
              </div>
              <select
                aria-label="Time signature"
                className="chip"
                value={meterLabel(settings.meter)}
                onChange={(e) => updateSettings({ meter: METERS.find((m) => meterLabel(m) === e.target.value)! })}
              >
                {METERS.map((m) => (
                  <option key={meterLabel(m)}>{meterLabel(m)}</option>
                ))}
              </select>
            </div>
            {settings.metronome ? (
              <div className="row wrap" style={{ justifyContent: 'space-between' }}>
                <Stepper label="tempo" value={settings.metronomeQpm} min={40} max={220} step={2} format={(v) => `♩ ${v}`} onChange={(v) => updateSettings({ metronomeQpm: v })} />
                <Stepper
                  label="count-in bars"
                  value={settings.countInBars}
                  min={0}
                  max={2}
                  format={(v) => `${v} bar${v === 1 ? '' : 's'} in`}
                  onChange={(v) => updateSettings({ countInBars: v })}
                />
              </div>
            ) : (
              <p className="small muted">Whistle at your own pace; the tempo is worked out afterwards.</p>
            )}
            {settings.metronome && <p className="tiny muted">Headphones keep the click out of the recording, but it works without them too.</p>}
          </div>
        )}

        <div className="live-wrap">
          <LivePitch getTrack={getTrack} a4={settings.a4} naming={settings.naming} sensitivity={settings.sensitivity} onInfo={setInfo} />
          {recording && !counting && (
            <div className="live-note" aria-live="off">
              <div className="n">{info.midi !== null ? midiName(info.midi, settings.naming) : '–'}</div>
              <div className="c">{info.midi !== null ? `${info.cents > 0 ? '+' : ''}${info.cents} cents` : 'listening'}</div>
            </div>
          )}
          {countNumber !== null && <div className="live-count">{countNumber}</div>}
          {phase === 'idle' && (
            <div className="live-hint">
              <span>Your pitch will appear here as you whistle.</span>
            </div>
          )}
        </div>

        {error && (
          <div className={`banner ${error.kind === 'empty' ? '' : 'err'}`} role="alert">
            {error.kind === 'denied' ? (
              <>
                <b>Microphone access is off.</b>{' '}
                {isIOS()
                  ? 'In Safari, tap “aA” in the address bar → Website Settings → Microphone → Allow. For the Home Screen app: Settings → Apps → Safari → Microphone.'
                  : 'Allow the microphone for this site in your browser’s site settings, then try again.'}
              </>
            ) : error.kind === 'unsupported' ? (
              'This browser cannot record audio. Use Safari on iPhone, or a current Chrome, Edge or Firefox.'
            ) : (
              error.message
            )}
          </div>
        )}

        <div className="rec-controls">
          {recording && beat && (
            <div className="beats" aria-hidden="true">
              {Array.from({ length: beat.beatsPerBar }, (_, i) => (
                <span key={i} className={`${i === beat.beat % beat.beatsPerBar ? 'on' : ''}${i === 0 ? ' first' : ''}`} />
              ))}
            </div>
          )}
          <div className="timer" aria-live="polite">
            {recording ? (
              <>
                <span className="dot" />
                {formatTime(elapsed)} <span className="muted small">/ {formatTime(MAX_RECORDING_SEC)}</span>
              </>
            ) : phase === 'saving' ? (
              'Writing the music…'
            ) : phase === 'starting' ? (
              'Starting microphone…'
            ) : (
              <span className="muted small">Tap to start</span>
            )}
          </div>
          <button
            className={`record-big${recording ? ' stop' : ''}`}
            onClick={() => (recording ? void stop() : void start())}
            disabled={phase === 'starting' || phase === 'saving'}
            aria-label={recording ? 'Stop recording' : 'Start recording'}
          >
            {recording ? <Square size={30} fill="currentColor" /> : <Mic size={36} />}
          </button>
        </div>

        {phase === 'idle' && (
          <div className="tips">
            <b>Tips for a clean transcription</b>
            <ul>
              <li>Hold the phone 20–40 cm from your mouth, in a quiet room.</li>
              <li>Start repeated notes with a light “tu” so they don’t blur into one.</li>
              <li>Humming and singing work too; whistling is the most accurate.</li>
            </ul>
          </div>
        )}
      </main>
      {analysing !== null && (
        <div className="busy" role="status">
          <div className="spinner" />
          Listening to the recording…
          <div className="progress">
            <div style={{ width: `${Math.round(analysing * 100)}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}
