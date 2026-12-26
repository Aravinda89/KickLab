import { useSyncExternalStore } from 'react';

/** Hash routes work on GitHub Pages without any server setup. */
const read = () => window.location.hash.replace(/^#\/?/, '');

const subscribe = (l: () => void) => {
  window.addEventListener('hashchange', l);
  return () => window.removeEventListener('hashchange', l);
};

/** The current route as its parts: `#/moves/jab` gives `['moves', 'jab']`. */
export function useRoute(): string[] {
  return useSyncExternalStore(subscribe, read).split('/').filter(Boolean);
}

export const go = (path: string) => {
  window.location.hash = `/${path}`;
};
