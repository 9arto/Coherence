/* Cohérence — mode hors-ligne et mises à jour.
   À CHAQUE PUBLICATION : augmenter VERSION (et App.VERSION dans js/app.js),
   et ajouter tout nouveau fichier à la liste FILES. */
const VERSION = 'coherence-v1.0.0';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/theme.js', 'js/icons.js', 'js/store.js', 'js/sound.js', 'js/update.js', 'js/app.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
  // Pas de skipWaiting : la nouvelle version attend « Installer » (bandeau). Première installation : active d'office.
});

self.addEventListener('message', (e) => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* D'abord le réseau (dernière version), et sans réseau au bout de 3 s, la copie en cache. */
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(new Promise((resolve) => {
    let settled = false;
    const fallback = () => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request));
    const timer = setTimeout(() => { if (!settled) { settled = true; resolve(fallback()); } }, 3000);
    fetch(e.request, { cache: 'no-cache' }).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
      if (!settled) { settled = true; clearTimeout(timer); resolve(res); }
    }).catch(() => {
      if (!settled) { settled = true; clearTimeout(timer); resolve(fallback()); }
    });
  }));
});
