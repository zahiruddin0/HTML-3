/* GitSlice service worker — app shell offline cache (relative paths, safe for subfolders). */
'use strict';

const CACHE_NAME = 'gitslice-v1';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './css/tokens.css',
  './css/site.css',
  './vendor/fflate.js',
  './js/i18n.js',
  './js/util.js',
  './js/naming.js',
  './js/github.js',
  './js/smooth.js',
  './js/app.js',
  './assets/favicon.svg',
  './assets/fonts/MonaSansVF.woff2',
  './assets/fonts/MonaSansMonoVF.woff2'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(APP_SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key !== CACHE_NAME) return caches.delete(key);
          return null;
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  /* Halaman: network-first, fallback ke shell cache (jangan cache-first untuk HTML). */
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(function () {
        return caches.match('./index.html');
      })
    );
    return;
  }

  /* Aset statik local: cache-first, simpan hanya respons 200 yang sah. */
  event.respondWith(
    caches.match(request).then(function (cached) {
      if (cached) return cached;
      return fetch(request).then(function (response) {
        if (!response || response.status !== 200) return response;
        const copy = response.clone();
        return caches.open(CACHE_NAME).then(function (cache) {
          return cache.put(request, copy);
        }).then(function () { return response; });
      });
    })
  );
});
