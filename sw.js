const cachePrefix = `home-power-assistant:${self.registration.scope}:`;
const cacheName = `${cachePrefix}v1`;
const home = new URL('./', self.registration.scope).href;
const assets = [
  './', './index.html', './style.css', './app.js', './decision.js',
  './manifest.webmanifest', './icon-192.png', './icon-512.png',
].map(path => new URL(path, home).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isHome = event.request.mode === 'navigate' &&
    [home, new URL('index.html', home).href].includes(url.origin + url.pathname);
  if (!isHome && !assets.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(isHome ? home : event.request) || fetch(event.request);
  })());
});
