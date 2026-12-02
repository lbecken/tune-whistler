// Service worker registration and the "new version ready" flow (see src/sw/sw-template.js).
import { useSyncExternalStore } from 'react';

let waiting: ServiceWorker | null = null;
let requested = false;
const listeners = new Set<() => void>();

function setWaiting(w: ServiceWorker | null): void {
  waiting = w;
  for (const fn of listeners) fn();
}

export function registerServiceWorker(): void {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker
    .register('./sw.js')
    .then((reg) => {
      const check = () => {
        // Only an update (not the first install) needs the user's go-ahead.
        if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);
      };
      check();
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w?.addEventListener('statechange', () => w.state === 'installed' && check());
      });
      // Home Screen apps stay open for days: look for a new version when they come back.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    })
    .catch(() => {
      // Offline support is a bonus; the app works without it.
    });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (requested) location.reload();
  });
}

export function applyUpdate(): void {
  if (!waiting) return;
  requested = true;
  waiting.postMessage('skip-waiting');
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useUpdateReady(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => waiting !== null,
    () => false,
  );
}
