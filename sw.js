'use strict';

const CACHE_NAME = 'lifedesk-shell-v3';
const SHELL_FILES = [
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/storage.js',
  './js/i18n.js',
  './js/tasks.js',
  './js/notes.js',
  './js/expense.js',
  './js/calculators.js',
  './js/shopping.js',
  './js/journal.js',
  './js/focus.js',
  './js/text-security.js',
  './js/image-tools.js',
  './js/app.js',
  './assets/lifedesk-icon.svg',
  './assets/lifedesk-192.png',
  './assets/lifedesk-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('lifedesk-shell-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request);
    })
  );
});
