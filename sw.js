// Regenerate RELEASE whenever a cached file changes.
const RELEASE = 'survey-20261231-v5-focus-merge-polish';
const prefix = 'barojabda-floorplan:' + self.registration.scope + ':';
const cacheName = prefix + RELEASE;
const assetPaths = ['index.html', 'pwa.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const assetURLs = assetPaths.map(path => new URL(path, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(
    assetURLs.map(url => new Request(url, {cache: 'reload'}))
  )).then(()=>self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  const isApp = request.mode === 'navigate' &&
    (url.href === self.registration.scope || url.href === assetURLs[0]);
  const key = isApp ? assetURLs[0] : url.href;
  if (!assetURLs.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (isApp) {
      try {
        const response = await fetch(new Request(request.url, {cache:'no-cache', credentials:'same-origin'}));
        if (response.ok) { await cache.put(key,response.clone()); return response; }
      } catch {}
    }
    return (await cache.match(key)) || fetch(request);
  })());
});

