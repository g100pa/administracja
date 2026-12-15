// Administracja i zarządzanie — service worker: trzyma pliki aplikacji w pamięci telefonu, żeby działała offline.
// Po każdej zmianie plików aplikacji podbij VERSION albo BUILD (tu i w app.js) — inaczej iPhone nie pobierze nowej wersji.
'use strict';
const VERSION = '1.2.0';
const BUILD = 1;
const CACHE = 'aiz-' + VERSION + '-' + BUILD;
const FILES = [
  './',
  './index.html',
  './app.css',
  './app.js',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  // Pliki prosto z serwera (cache: 'reload'), żeby nowa wersja nie zapisała się ze starym app.js.
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('aiz-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Najpierw pamięć telefonu (działa bez zasięgu), sieć tylko dla brakujących plików.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    })
  );
});
