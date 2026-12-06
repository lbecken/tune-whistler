import { useEffect, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { goBack } from '../router';
import { Stepper, Switch } from '../components/Sheet';
import { toast } from '../components/Toast';
import { deleteAll, listTunes } from '../../core/db';
import { resetSettings, updateSettings, useSettings } from '../../core/settings';
import { ENGINES, ENGINE_LABEL } from '../../core/engine';
import { METERS, meterLabel } from '../../music/score';
import { type PreparedParts, benchmarkTunes, prepareAllClips } from '../benchmark';
import { shareOrDownloadFiles } from '../share';

export function SettingsScreen() {
  const s = useSettings();
  const [storage, setStorage] = useState<string>('');
  const [count, setCount] = useState<number | null>(null);
  const [benchCount, setBenchCount] = useState(0);
  // Two taps: loading recordings is async, and iOS only opens the share sheet straight from a tap.
  const [bench, setBench] = useState<{ progress: string } | PreparedParts | null>(null);

  const prepareBench = async () => {
    setBench({ progress: 'Loading…' });
    try {
      setBench(await prepareAllClips((done, total) => setBench({ progress: `Loading ${done} of ${total}…` })));
    } catch (e) {
      setBench(null);
      toast(`Could not prepare the clips: ${(e as Error).message}`);
    }
  };

  useEffect(() => {
    listTunes()
      .then((t) => setCount(t.length))
      .catch(() => setCount(0));
    benchmarkTunes()
      .then((t) => setBenchCount(t.length))
      .catch(() => setBenchCount(0));
    navigator.storage
      ?.estimate?.()
      .then((e) => setStorage(`${((e.usage ?? 0) / 1e6).toFixed(1)} MB used`))
      .catch(() => {});
  }, []);

  return (
    <>
      <header className="topbar">
        <button className="icon-btn" onClick={() => goBack()} aria-label="Back">
          <ChevronLeft size={26} />
        </button>
        <h1>Settings</h1>
      </header>
      <main className="page">
        <div>
          <div className="section-title">Sheet music</div>
          <div className="group">
            <div className="field">
              <span className="lbl">
                <span>Note names under the staff</span>
                <span className="hint">Handy while learning to read music</span>
              </span>
              <Switch label="Note names under the staff" checked={s.showNoteNames} onChange={(v) => updateSettings({ showNoteNames: v })} />
            </div>
            <div className="field">
              <span className="lbl">
                <span>Note names</span>
              </span>
              <div className="segmented" role="radiogroup" aria-label="Note names">
                <button role="radio" aria-checked={s.naming === 'letters'} className={s.naming === 'letters' ? 'on' : ''} onClick={() => updateSettings({ naming: 'letters' })}>
                  C D E
                </button>
                <button role="radio" aria-checked={s.naming === 'solfege'} className={s.naming === 'solfege' ? 'on' : ''} onClick={() => updateSettings({ naming: 'solfege' })}>
                  Do Re Mi
                </button>
              </div>
            </div>
            <div className="field">
              <span className="lbl">
                <span>Fit melody to the treble staff</span>
                <span className="hint">Whistles sound 1–2 octaves above where melodies are usually written</span>
              </span>
              <Switch label="Fit melody to the treble staff" checked={s.autoOctave} onChange={(v) => updateSettings({ autoOctave: v })} />
            </div>
          </div>
        </div>

        <div>
          <div className="section-title">New recordings</div>
          <div className="group">
            <div className="field">
              <span className="lbl">
                <span>Time signature</span>
              </span>
              <select aria-label="Default time signature" value={meterLabel(s.meter)} onChange={(e) => updateSettings({ meter: METERS.find((m) => meterLabel(m) === e.target.value)! })}>
                {METERS.map((m) => (
                  <option key={meterLabel(m)}>{meterLabel(m)}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <span className="lbl">
                <span>Shortest note</span>
                <span className="hint">Eighths give simpler, cleaner rhythms</span>
              </span>
              <div className="segmented" role="radiogroup" aria-label="Shortest note">
                <button role="radio" aria-checked={s.grid === 6} className={s.grid === 6 ? 'on' : ''} onClick={() => updateSettings({ grid: 6 })}>
                  ♪ 8th
                </button>
                <button role="radio" aria-checked={s.grid === 3} className={s.grid === 3 ? 'on' : ''} onClick={() => updateSettings({ grid: 3 })}>
                  ♬ 16th
                </button>
              </div>
            </div>
            <div className="field">
              <span className="lbl">
                <span>Sensitivity</span>
                <span className="hint">Raise it for quiet or breathy whistling; lower it in noisy places</span>
              </span>
              <input type="range" min={0} max={1} step={0.05} value={s.sensitivity} aria-label="Sensitivity" onChange={(e) => updateSettings({ sensitivity: Number(e.target.value) })} />
            </div>
            <div className="field">
              <span className="lbl">
                <span>Recognition engine</span>
                <span className="hint">New handles repeated notes and noise better</span>
              </span>
              <div className="segmented" role="radiogroup" aria-label="Recognition engine">
                {ENGINES.map((e) => (
                  <button key={e} role="radio" aria-checked={s.engine === e} className={s.engine === e ? 'on' : ''} onClick={() => updateSettings({ engine: e })}>
                    {ENGINE_LABEL[e]}
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <span className="lbl">
                <span>Metronome volume</span>
              </span>
              <input type="range" min={0} max={1} step={0.05} value={s.metronomeVolume} aria-label="Metronome volume" onChange={(e) => updateSettings({ metronomeVolume: Number(e.target.value) })} />
            </div>
            <div className="field">
              <span className="lbl">
                <span>Reference pitch</span>
                <span className="hint">A4 in Hz. Your own tuning offset is corrected automatically.</span>
              </span>
              <Stepper label="reference pitch" value={s.a4} min={415} max={466} format={(v) => `${v} Hz`} onChange={(v) => updateSettings({ a4: v })} />
            </div>
          </div>
        </div>

        <div>
          <div className="section-title">Storage</div>
          <div className="group">
            <div className="field">
              <span className="lbl">
                <span>{count === null ? 'Saved tunes' : `${count} saved tune${count === 1 ? '' : 's'}`}</span>
                <span className="hint">{storage || 'Stored only on this device'}</span>
              </span>
              <button
                className="btn small danger"
                disabled={!count}
                onClick={async () => {
                  if (!window.confirm('Delete all tunes and recordings? This cannot be undone.')) return;
                  await deleteAll();
                  setCount(0);
                  setBenchCount(0);
                  setBench(null);
                  toast('All tunes deleted.');
                }}
              >
                Delete all
              </button>
            </div>
            <div className="field">
              <span className="lbl">
                <span>Reset settings</span>
              </span>
              <button className="btn small" onClick={() => (resetSettings(), toast('Settings reset.'))}>
                Reset
              </button>
            </div>
          </div>
        </div>

        <div>
          <div className="section-title">Accuracy testing</div>
          <div className="group">
            <div className="field">
              <span className="lbl">
                <span>Export all benchmark clips ({benchCount})</span>
                <span className="hint">
                  {bench === null
                    ? 'Tunes exported as a benchmark clip, in ZIP files of up to 20 MB'
                    : 'progress' in bench
                      ? bench.progress
                      : `Ready: ${bench.files.length} file${bench.files.length === 1 ? '' : 's'}, ${(bench.files.reduce((n, f) => n + f.size, 0) / 1e6).toFixed(1)} MB${bench.missing ? ` (${bench.missing} without a recording skipped)` : ''}`}
                </span>
              </span>
              {bench && 'files' in bench ? (
                <button
                  className="btn small primary"
                  disabled={bench.files.length === 0}
                  onClick={async () => {
                    const res = await shareOrDownloadFiles(bench.files, 'Benchmark clips');
                    if (res === 'downloaded') toast(`Saved ${bench.files.length} file${bench.files.length === 1 ? '' : 's'}`);
                  }}
                >
                  Share
                </button>
              ) : (
                <button className="btn small" disabled={benchCount === 0 || bench !== null} onClick={() => void prepareBench()}>
                  Prepare
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="section-title">About</div>
          <div className="card small">
            <p>
              <b>Tune Whistler</b> {__APP_VERSION__} ({__APP_COMMIT__})
            </p>
            <p className="muted">
              Everything happens on your device: the pitch detection, the sheet music and the piano. Recordings never leave your phone. After the first
              visit the app also works offline; on iPhone, use Share → Add to Home Screen.
            </p>
            <p className="muted">
              Built with <a href="https://www.abcjs.net/">abcjs</a> (sheet music), <a href="https://tonejs.github.io/">Tone.js</a> (playback),{' '}
              <a href="https://github.com/ianprime0509/pitchy">pitchy</a> (autocorrelation) and <a href="https://lucide.dev/">Lucide</a> icons. Piano:{' '}
              <a href="https://archive.org/details/SalamanderGrandPianoV3">Salamander Grand Piano</a> by Alexander Holm (CC BY 3.0).
            </p>
            <p>
              <a href="https://github.com/lbecken/tune-whistler">Source code and design notes</a>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
