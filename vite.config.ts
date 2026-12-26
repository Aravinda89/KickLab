import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Writes sw.js with the list of files the app needs to open offline. */
function offline(): Plugin {
  return {
    name: 'kicklab-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const built = Object.values(bundle)
        // Fonts for other alphabets are only fetched if a page needs them.
        .filter((f) => !f.fileName.endsWith('.woff2') || f.fileName.includes('archivo-latin-wdth'))
        .map((f) => f.fileName);
      const files = ['./', ...built.filter((f) => f !== 'index.html'), ...readdirSync('public')];
      const hash = createHash('sha256');
      for (const f of Object.values(bundle)) hash.update(f.type === 'chunk' ? f.code : f.source);
      const version = hash.digest('hex').slice(0, 12);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: worker(version, files) });
    },
  };
}

const worker = (version: string, files: string[]) => `const CACHE = 'kicklab-${version}';
const FILES = ${JSON.stringify(files)};

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  // Other sites of the same account share this storage: only touch our own.
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('kicklab-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  if (request.mode === 'navigate') {
    // Newest version when online, saved copy when not.
    e.respondWith(fetch(request).catch(() => caches.open(CACHE).then((c) => c.match('./'))));
    return;
  }
  e.respondWith(caches.open(CACHE).then((c) => c.match(request)).then((hit) => hit || fetch(request)));
});
`;

export default defineConfig({
  // Relative paths, so the site works under any repository name.
  base: './',
  plugins: [react(), offline()],
});
