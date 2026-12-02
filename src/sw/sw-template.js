// Tune Whistler service worker: makes the app work offline.
// Generated at build time from src/sw/sw-template.js (see vite.config.ts); the precache list
// holds every file of the build, including the piano samples.
//
// Updates: a new worker installs in the background and waits. The page shows "New version
// ready" and, when the user taps it, sends 'skip-waiting' and reloads. Taking over an open page
// by itself would delete the cache that page still loads code from (DECISIONS.md D9).
'use strict';

const CACHE = '__CACHE_NAME__';
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE.map((p) => new Request(p, { cache: 'reload' })))),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('tune-whistler-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Pages: network first (to pick up new versions), but fall back to the cache after 3 s so a
  // weak connection does not leave the Home Screen app blank.
  if (req.mode === 'navigate') {
    const network = fetch(req).then((res) => {
      if (res.ok && !res.redirected) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('index.html', copy)).catch(() => {});
      }
      return res;
    });
    const cached = () => caches.match('index.html', { ignoreSearch: true }).then((r) => r || caches.match('./'));
    const timeout = new Promise((resolve) => setTimeout(resolve, 3000)).then(cached);
    event.respondWith(
      Promise.race([network.catch(cached), timeout]).then((res) => res || network),
    );
    return;
  }

  // Everything else (hashed assets, samples, icons): cache first.
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        }),
    ),
  );
});
