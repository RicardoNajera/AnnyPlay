const CACHE = 'annyplay-v100';
const ARCHIVOS = ['./', './index.html', './css/app.css', './js/app.js', './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (claves) {
    return Promise.all(claves.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf('/eventos') >= 0 || (req.headers.get('accept') || '').indexOf('text/event-stream') >= 0) return;
  e.respondWith(fetch(req, { cache: 'no-store' }).then(function (res) {
    const copia = res.clone();
    caches.open(CACHE).then(function (c) { c.put(req, copia); }).catch(function () {});
    return res;
  }).catch(function () {
    return caches.match(req).then(function (hit) {
      return hit || caches.match('./index.html');
    });
  }));
});
