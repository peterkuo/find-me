// Browser worker checks must never change the user's installed app release.
const prefix = 'webapp:' + self.registration.scope + ':';
const installed = prefix + 'manual';
const files = [
  './', './index.html', './style.css', './app.js', './finder.js', './qr.js', './manifest.webmanifest', './home-names.js',
  './manifest-zh-TW.webmanifest', './manifest-zh-CN.webmanifest', './manifest-ja.webmanifest',
  './manifest-ko.webmanifest', './manifest-es.webmanifest', './manifest-pt.webmanifest',
  './manifest-fr.webmanifest', './manifest-de.webmanifest', './manifest-it.webmanifest',
  './manifest-ru.webmanifest', './manifest-tr.webmanifest', './manifest-ar.webmanifest',
  './manifest-hi.webmanifest', './manifest-bn.webmanifest', './manifest-id.webmanifest',
  './manifest-vi.webmanifest', './manifest-th.webmanifest',
  './version.js', './locales.js', './site.js', './download.js', './offline.html', './LICENSE',
  './icons/app-180.png', './icons/app-192.png', './icons/app-512.png'
];

async function versionOf(response) {
  if (!response?.ok) throw Error('Missing version');
  const match = /^const RELEASE = 'v(\d+)';$/.exec((await response.text()).trim());
  if (!match) throw Error('Invalid version');
  return Number(match[1]);
}

// Cache.addAll replaces the batch atomically. A failed download leaves the old files intact.
function installFiles(cache) {
  return cache.addAll(files.map(url => new Request(url, {cache:'reload'})));
}

self.addEventListener('install', event => {
  event.waitUntil(caches.open(installed).then(async cache => {
    if (!await cache.match('./version.js')) await installFiles(cache);
    await self.skipWaiting();
  }));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== installed).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

async function checkAndUpdate() {
  const cache = await caches.open(installed);
  const current = await versionOf(await cache.match('./version.js'));
  const latest = await versionOf(await fetch('./version.js', {cache:'no-store'}));
  if (latest <= current) return current;
  await installFiles(cache);
  return versionOf(await cache.match('./version.js'));
}

// Multiple tabs can share a manual check. Opening or resuming never starts one.
let pending;
self.addEventListener('message', event => {
  const port = event.ports[0];
  if (event.data !== 'check-and-update' || !port) return;
  pending ??= checkAndUpdate().finally(() => { pending = null; });
  event.waitUntil(pending.then(n => port.postMessage(n), () => port.postMessage(null)));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(installed).then(async cache => {
    const hit = await cache.match(event.request, {ignoreSearch:true});
    if (!hit) return fetch(event.request);
    // A soft reload can reuse scripts from the renderer even after Cache Storage changed.
    if (!['script','style'].includes(event.request.destination)) return hit;
    const headers = new Headers(hit.headers);
    headers.set('Cache-Control', 'no-store');
    headers.delete('Content-Encoding');
    headers.delete('Content-Length');
    return new Response(hit.body, {headers});
  }));
});
