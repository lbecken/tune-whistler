// Hash routes: they work on GitHub Pages without a 404 fallback.
import { useEffect, useState } from 'react';

export type Route = { name: 'library' } | { name: 'record' } | { name: 'tune'; id: string } | { name: 'settings' };

export function parseHash(hash: string): Route {
  const [, a, b] = hash.replace(/^#/, '').split('/');
  if (a === 'record') return { name: 'record' };
  if (a === 'settings') return { name: 'settings' };
  if (a === 'tune' && b) return { name: 'tune', id: decodeURIComponent(b) };
  return { name: 'library' };
}

export function href(route: Route): string {
  switch (route.name) {
    case 'library':
      return '#/';
    case 'record':
      return '#/record';
    case 'settings':
      return '#/settings';
    case 'tune':
      return `#/tune/${encodeURIComponent(route.id)}`;
  }
}

export function navigate(route: Route, replace = false): void {
  // Remember how deep inside the app we are, so "back" can use the browser history when it
  // leads somewhere in the app, and otherwise go to the library.
  const depth = ((history.state as { twDepth?: number } | null)?.twDepth ?? 0) + (replace ? 0 : 1);
  if (replace) history.replaceState({ twDepth: depth }, '', href(route));
  else history.pushState({ twDepth: depth }, '', href(route));
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

export function goBack(fallback: Route = { name: 'library' }): void {
  if (((history.state as { twDepth?: number } | null)?.twDepth ?? 0) > 0) history.back();
  else navigate(fallback, true);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(location.hash));
    window.addEventListener('hashchange', onChange);
    window.addEventListener('popstate', onChange);
    return () => {
      window.removeEventListener('hashchange', onChange);
      window.removeEventListener('popstate', onChange);
    };
  }, []);
  return route;
}
