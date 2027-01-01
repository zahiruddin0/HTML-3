/* Service Worker — Kalkulator Harga Print PWA
   Naikkan versi CACHE_NAME bila fail app dikemas kini. */
var CACHE_NAME = 'harga-print-v10';

var APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './logo.jpg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_SHELL);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (key) {
          return key !== CACHE_NAME;
        }).map(function (key) {
          return caches.delete(key);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function isCacheable(response) {
  return !!response && (response.status === 200 || response.status === 0);
}

self.addEventListener('fetch', function (event) {
  var request = event.request;

  // Hanya urus permintaan GET
  if (request.method !== 'GET') {
    return;
  }

  // Navigasi halaman: network-first, fallback kepada ./index.html dalam cache
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(function (response) {
        if (response && response.status === 200) {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(request, copy);
          });
          return response;
        }
        // Respons bukan 200 (contoh pelayan down / 502) -> cuba cache dahulu
        return caches.match('./index.html').then(function (cached) {
          return cached || response;
        });
      }).catch(function () {
        return caches.match('./index.html').then(function (cached) {
          return cached || caches.match('./');
        });
      })
    );
    return;
  }

  // Aset lain: stale-while-revalidate (cache-first + kemas kini di latar belakang)
  event.respondWith(
    caches.match(request).then(function (cached) {
      var network = fetch(request).then(function (response) {
        if (isCacheable(response)) {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(request, copy);
          });
        }
        return response;
      }).catch(function () {
        return null;
      });

      if (cached) {
        event.waitUntil(network);
        return cached;
      }

      return network.then(function (response) {
        return response || new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});
