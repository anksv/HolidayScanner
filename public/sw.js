// Offline support: the whole planner runs in the browser, so caching these files is enough for
// the installed app to work without a connection. Bump VERSION whenever a file below changes.
const VERSION = 'v11';
const CACHE = `holidayscanner-${VERSION}`;
const FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './src/engine.js',
  './src/data/destinations.js',
  './src/data/world.js',
  './src/data/place.js',
  './src/data/climate.js',
  './src/data/visa.js',
  './src/data/countries.js',
  './src/data/pets.js',
  './src/data/de-places.js',
  './src/i18n.js',
  './src/data/europe.js',
  './src/data/india.js',
  './src/data/americas.js',
  './src/data/more.js',
  './src/data/origins.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('holidayscanner-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Network first, so a new deploy shows up at once; fall back to the cache when offline.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(request, copy));
        }
        return res;
      })
      .catch(() => caches.match(request, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html'))),
  );
});
