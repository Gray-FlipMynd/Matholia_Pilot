const CACHE_NAME = 'matholia-v17';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './content/vault.json',
  './assets/manifest.json',
  './assets/tiles_32.png',
  './assets/crops_32.png',
  './assets/chars_32.png',
  './assets/world_32.png',
  './assets/wildlife_hd.png',
  './assets/portraits_hd.png',
  './assets/pets_hd.png',
  './assets/interior_hd.jpg',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  // Network-first for HTML navigations so updates reach iPhone/Android immediately when online,
  // with full offline cache fallback when offline.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(res => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
            return res;
          }
          return caches.match(event.request).then(r => r || caches.match('./index.html') || res);
        })
        .catch(() => caches.match(event.request).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first for spritesheets, hashed JS/CSS bundles, and encrypted vault
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return res;
      }).catch(() => cached);
    })
  );
});
