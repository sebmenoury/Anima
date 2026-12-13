const CACHE = 'anima-v0.2.0';
const SOURCES = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './js/app.mjs', './js/chrono.mjs', './data/catalogue.mjs',
  './data/atlas.mjs', './data/programme.mjs',
  './assets/marque.png', './assets/guide.webp', './assets/icon-180.png',
  './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable.png',
  ...[
    'bird-dog', 'chaise-mur', 'chat-vache', 'chien-tete-en-bas',
    'coude-genou', 'crunch-velo', 'dead-bug', 'demi-squat',
    'dips-chaise', 'equilibre-genou-leve', 'equilibre-genou-leve-miroir', 'fente-arriere',
    'fente-arriere-miroir', 'fente-avant', 'fente-croisee', 'fente-etiree',
    'fente-etiree-miroir', 'fente-statique', 'fente-statique-miroir', 'good-morning',
    'main-pied', 'marche-dynamique', 'montee-pointes', 'montees-genoux',
    'mountain-climber', 'planche', 'planche-genoux', 'planche-jacks',
    'planche-laterale', 'planche-laterale-miroir', 'planche-toucher', 'pompes-genoux',
    'pompes-inclinees', 'pompes-murales', 'pont-fessier', 'rotation-thoracique',
    'russian-twist', 'squat', 'squat-pointes', 'squat-profond',
    'squat-pulse', 'squat-sumo', 'step-jack', 'superman',
    'talons-fesses',
  ].map(image => './assets/atlas/' + image + '.webp'),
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
