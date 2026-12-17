const CACHE_NAME = "bugnex-shell-v15";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./css/style.css",
  "./css/welcome.css",
  "./css/ask-ai.css",
  "./js/database.js",
  "./js/debugger.js",
  "./js/challenges.js",
  "./js/firebase-config.js",
  "./js/welcome.js",
  "./js/ask-ai.js",
  "./js/auth.js",
  "./js/progression.js",
  "./js/bug-reports.js",
  "./js/dashboard.js",
  "./js/history.js",
  "./js/leaderboard.js",
  "./js/dsa-guide.js",
  "./js/code-flow.js",
  "./js/interview-prep.js",
  "./js/coding-speed-test.js",
  "./js/app.js",
  "./js/cursor.js"
];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE_NAME).then(function (cache) {
    return cache.addAll(APP_SHELL);
  }));
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) {
      return key.indexOf("bugnex-shell-") === 0 && key !== CACHE_NAME;
    }).map(function (key) { return caches.delete(key); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (event) {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || /\/api\/submit\/?$/.test(url.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(function (response) {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
      }
      return response;
    }).catch(function () {
      return caches.match(request).then(function (cached) {
        return cached || caches.match(new URL("./index.html", self.registration.scope).href);
      });
    }));
    return;
  }

  event.respondWith(fetch(request).then(function (response) {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
    }
    return response;
  }).catch(function () {
    return caches.match(request);
  }));
});
