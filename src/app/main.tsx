import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { registerServiceWorker } from './update';
import './app.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

// Offline support (production only; the dev server serves modules that change on every edit).
if (import.meta.env.PROD) window.addEventListener('load', registerServiceWorker);
// A successful start clears the one-shot "reload after a failed chunk load" guard.
setTimeout(() => sessionStorage.removeItem('tw.reloaded'), 10_000);
