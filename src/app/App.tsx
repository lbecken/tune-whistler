import { lazy, Suspense, useEffect } from 'react';
import { useRoute } from './router';
import { Library } from './screens/Library';
import { Record } from './screens/Record';
import { SettingsScreen } from './screens/Settings';

// The editor pulls in abcjs (sheet music); load it only when a tune is opened.
const TuneEditor = lazy(() => import('./screens/TuneEditor').then((m) => ({ default: m.TuneEditor })));
import { ToastHost } from './components/Toast';
import { player, preloadAudioEngine } from '../audio/player';

export function App() {
  const route = useRoute();
  // Leaving a screen stops whatever it was playing.
  useEffect(() => () => player.stop(), [route]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.name]);
  useEffect(() => {
    const t = window.setTimeout(preloadAudioEngine, 1200);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <>
      {route.name === 'library' && <Library />}
      {route.name === 'record' && <Record />}
      {route.name === 'tune' && (
        <Suspense
          fallback={
            <div className="busy">
              <div className="spinner" />
            </div>
          }
        >
          <TuneEditor key={route.id} id={route.id} />
        </Suspense>
      )}
      {route.name === 'settings' && <SettingsScreen />}
      <ToastHost />
    </>
  );
}
