importScripts('./version.js');
const prefix = 'webapp:' + self.registration.scope + ':';
const version = prefix + RELEASE;
const files = [
  './', './index.html', './style.css', './app.js', './finder.js', './qr.js', './manifest.webmanifest',
  './version.js', './locales.js', './site.js', './download.js', './offline.html', './LICENSE',
  './icons/app-180.png', './icons/app-192.png', './icons/app-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(files.map(url => new Request(url, { cache: 'reload' })))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== version).map(key => caches.delete(key))
  )));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(version).then(async cache =>
    await cache.match(event.request, { ignoreSearch: true }) || fetch(event.request)
  ));
});
