const CACHE_NAME = 'waktu-solat-2027-oura-v5';
const CACHE_PREFIX = 'waktu-solat-2027-oura-v';
const PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function isValidResponse(response) {
  return !!response && (response.status === 200 || (response.type === 'opaque' && response.status === 0));
}

// Cross-origin assets (contoh: Google Fonts): cache-first, simpan hanya response sah.
function cacheFirst(request) {
  return caches.match(request).then((cached) => {
    if (cached) return cached;
    return fetch(request).then(async (response) => {
      if (isValidResponse(response)) {
        try {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        } catch (err) {}
      }
      return response;
    });
  });
}

// Aset static local: stale-while-revalidate (cache serta-merta, kemas kini di latar belakang).
function staleWhileRevalidate(event, request) {
  const network = caches.open(CACHE_NAME).then(async (cache) => {
    let response;
    try {
      response = await fetch(request);
    } catch (err) {
      return undefined;
    }
    if (response && response.status === 200) {
      try {
        await cache.put(request, response.clone());
      } catch (err) {}
    }
    return response;
  });
  event.waitUntil(network.catch(() => {}));
  return caches.match(request, { ignoreSearch: true }).then((cached) => {
    if (cached) return cached;
    return network.then((response) => response || Response.error());
  });
}

// Navigasi halaman: network-first dengan had masa.
// Jika rangkaian lambat/menggantung, papar ./index.html daripada cache serta-merta
// dan kemas kini cache di latar belakang supaya refresh tidak tersekat.
const NAVIGATION_TIMEOUT_MS = 1500;

function networkFirstNavigation(event, request) {
  const cachedPromise = caches.match('./index.html')
    .then((cached) => cached || caches.match(request, { ignoreSearch: true }))
    .catch(() => undefined);

  const networkPromise = fetch(request)
    .then(async (response) => {
      if (response && response.status === 200 && response.type === 'basic') {
        const copy = response.clone();
        networkPromise.cacheTask = caches.open(CACHE_NAME)
          .then((cache) => cache.put('./index.html', copy))
          .catch(() => {});
        return response;
      }
      const cached = await cachedPromise;
      return (cached && cached.ok) ? cached : response;
    })
    .catch(async () => {
      const cached = await cachedPromise;
      return cached || Response.error();
    });

  // Kekalkan SW hidup sehingga rangkaian selesai dan cache dikemas kini,
  // walaupun halaman sudah dijawab dengan salinan cache.
  event.waitUntil(
    networkPromise
      .then((response) => networkPromise.cacheTask || undefined)
      .catch(() => undefined)
  );

  return new Promise((resolve) => {
    let settled = false;
    let timer = 0;
    const finish = (response) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(response);
    };
    timer = setTimeout(() => {
      cachedPromise.then((cached) => {
        if (cached && cached.ok) finish(cached);
      });
    }, NAVIGATION_TIMEOUT_MS);
    networkPromise.then(finish, () => {
      cachedPromise.then((cached) => finish(cached || Response.error()));
    });
  });
}

// Manifest PWA: network-first supaya perubahan display/ikon terus diambil semasa install.
function networkFirstManifest(request) {
  return fetch(request)
    .then(async (response) => {
      if (response && response.status === 200) {
        try {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        } catch (err) {}
      }
      return response;
    })
    .catch(() => caches.match(request, { ignoreSearch: true })
      .then((cached) => cached || Response.error()));
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(event, request));
    return;
  }

  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    if (url.pathname.endsWith('/manifest.json')) {
      event.respondWith(networkFirstManifest(request));
      return;
    }
    event.respondWith(staleWhileRevalidate(event, request));
    return;
  }

  if (url.protocol === 'http:' || url.protocol === 'https:') {
    event.respondWith(cacheFirst(request));
  }
});
