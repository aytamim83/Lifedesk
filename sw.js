'use strict';

const CACHE_NAME = 'lifedesk-shell-v7';
const RUNTIME_CACHE = 'lifedesk-runtime-v1';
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
  './js/firebase-init.js',
  './js/auth.js',
  './assets/lifedesk-icon.svg',
  './assets/lifedesk-192.png',
  './assets/lifedesk-512.png'
];
const OPTIONAL_ASSETS = [
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
  'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_FILES))
      .then(() => caches.open(RUNTIME_CACHE))
      .then((cache) => Promise.all(
        OPTIONAL_ASSETS.map((url) => cache.add(url).catch((error) => {
          console.warn('LifeDesk optional offline asset was not cached:', url, error);
        }))
      ).then(() => cache.match(OPTIONAL_ASSETS[1])))
      .then((fontStylesheet) => fontStylesheet ? fontStylesheet.text() : '')
      .then((styles) => {
        const fontUrls = [...styles.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)]
          .map((match) => match[1]);
        return caches.open(RUNTIME_CACHE).then((cache) => Promise.all(
          [...new Set(fontUrls)].map((url) => cache.add(url).catch((error) => {
            console.warn('LifeDesk font could not be cached:', url, error);
          }))
        ));
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) =>
          (key.startsWith('lifedesk-shell-') && key !== CACHE_NAME) ||
          (key.startsWith('lifedesk-runtime-') && key !== RUNTIME_CACHE)
        )
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const host = new URL(request.url).hostname;
  if (
    host.endsWith('firebaseapp.com') ||
    host === 'identitytoolkit.googleapis.com' ||
    host === 'securetoken.googleapis.com' ||
    host === 'apis.google.com' ||
    host === 'accounts.google.com'
  ) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match(request)
        .then((cached) => cached || caches.match('./index.html'))
        .then((cached) => cached || fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            return caches.open(CACHE_NAME)
              .then((cache) => cache.put(request, copy))
              .catch((error) => {
                console.warn('LifeDesk page could not be cached:', error);
              })
              .then(() => response);
          }
          return response;
        }))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok || response.type === 'opaque') {
          const copy = response.clone();
          return caches.open(RUNTIME_CACHE)
            .then((cache) => cache.put(request, copy))
            .catch((error) => {
              console.warn('LifeDesk asset could not be cached:', request.url, error);
            })
            .then(() => response);
        }
        return response;
      });
    })
  );
});