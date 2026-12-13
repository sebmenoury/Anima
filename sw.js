const CACHE = 'anima-v0.1.1';
const SOURCES = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './js/app.mjs', './js/chrono.mjs', './data/catalogue.mjs',
  './assets/marque.png', './assets/guide.webp', './assets/icon-180.png',
  './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable.png',
  ...Array.from({ length: 10 }, (_, index) =>
    './assets/mouvements/' + String(index + 1).padStart(2, '0') + '.webp'),
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SOURCES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('anima-') && key !== CACHE)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {
      return (await cache.match('./index.html')) || fetch(request);
    }
    return (await cache.match(request)) || fetch(request);
  })());
});
