const VERSION = '0.3.2';
const CACHE = 'anima-v' + VERSION;
const SOURCES = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './js/app.mjs', './js/chrono.mjs', './js/mise-a-jour.mjs', './data/catalogue.mjs',
  './data/atlas.mjs', './data/programme.mjs',
  './assets/marque.png', './assets/guide.webp', './assets/icon-180.png',
  './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable.png',
  ...[
    'ancrage-debout', 'ange-inverse', 'ange-mur', 'arbre',
    'bascule-t', 'bird-dog', 'burpee', 'burpee-sans-saut',
    'cercles-bras', 'cercles-epaules',
    'chaise-assis-debout', 'chaise-coude-genou', 'chaise-fente-arriere', 'chaise-genoux-hauts',
    'chaise-mur', 'chaise-pointes-arriere', 'chaise-step-jack', 'chaise-touche-talon', 'chat-vache',
    'chien-tete-en-bas', 'cobra', 'coude-genou', 'crunch',
    'crunch-velo', 'dead-bug', 'demi-squat', 'derouler-dos',
    'dips-chaise', 'elevation-y', 'enfant', 'equilibre-genou-leve',
    'equilibre-genou-leve-miroir', 'equilibre-jambe', 'equilibre-rotation', 'essuie-glaces',
    'extension-dos', 'fente-arriere', 'fente-arriere-miroir', 'fente-avant',
    'fente-croisee', 'fente-etiree', 'fente-etiree-miroir', 'fente-laterale',
    'fente-statique', 'fente-statique-miroir', 'flexion-avant', 'good-morning',
    'guerrier-i', 'guerrier-ii', 'hanches-90-90', 'hollow',
    'jumping-jack', 'main-pied', 'marche-crabe', 'marche-dynamique',
    'marche-ours', 'marche-talon-pointe', 'montee-pointes', 'montees-genoux',
    'mountain-climber', 'papillon', 'patineur', 'pike-push-up',
    'planche', 'planche-genoux', 'planche-inversee', 'planche-jacks',
    'planche-laterale', 'planche-laterale-miroir', 'planche-toucher', 'pompes-classiques',
    'pompes-diamant', 'pompes-genoux', 'pompes-inclinees', 'pompes-larges',
    'pompes-murales', 'pont-fessier', 'pont-une-jambe', 'releve-jambes',
    'retraction-menton', 'retraction-omoplates', 'rotation-bassin', 'rotation-buste',
    'rotation-chevilles', 'rotation-thoracique', 'russian-twist', 'savasana',
    'shadow-boxing', 'sphinx', 'squat', 'squat-pointes',
    'squat-profond', 'squat-pulse', 'squat-sumo', 'step-jack',
    'superman', 'talons-fesses', 'triangle',
  ].map(image => './assets/atlas/' + image + '.webp'),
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
