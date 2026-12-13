const VERSION = '0.2.1';
const CACHE = 'anima-v' + VERSION;
const SOURCES = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './js/app.mjs', './js/chrono.mjs', './js/mise-a-jour.mjs', './data/catalogue.mjs',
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
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SOURCES.map(source => new Request(source, { cache: 'reload' })));

    // Ces versions n’avaient pas de bouton pour demander l’activation.
    const versionsSansBouton = new Set(['anima-v0.1.0', 'anima-v0.1.1', 'anima-v0.2.0']);
    if ((await caches.keys()).some(nom => versionsSansBouton.has(nom))) await self.skipWaiting();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'ACTIVER_VERSION') {
    event.waitUntil(self.skipWaiting());
  } else if (event.data?.type === 'LIRE_VERSION') {
    event.ports[0]?.postMessage({ version: VERSION });
  }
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
