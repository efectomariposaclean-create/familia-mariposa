// Guarda las pantallas para que la app abra al momento (aunque haya poca cobertura); los datos se piden al servidor
var CACHE = 'fm-3.81b';
var ARCHIVOS = ['./', 'index.html', 'styles.css?v=3.81', 'app.js?v=3.81b', 'config.js?v=3.81', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS.map(function (u) { return new Request(u, { cache: 'reload' }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.startsWith('fm-') && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.indexOf('/magia/') >= 0 || u.pathname.slice(-10) === 'magia.json') return;
  /* 3.78: abre al momento con lo guardado y se actualiza por detrás (con poca cobertura ya no se queda esperando) */
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request).then(function (guardado) {
      var red = fetch(e.request).then(function (r) { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(function () { return guardado; });
      return guardado || red;
    });
  }));
});
