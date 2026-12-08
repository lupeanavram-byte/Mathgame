const CACHE = 'mathquest-v5-school';
const SHELL = ['./', 'index.html', 'styles.css', 'i18n.js', 'store.js', 'progress.js',
               'content.js', 'leagues.js', 'curriculum.js', 'school.js', 'skins.js', 'audio.js', 'app.js', 'manifest.webmanifest',
               'icon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return Promise.allSettled(SHELL.map(function (u) { return c.add(u); })); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(function (cache) {
      return cache.match(e.request).then(function (cached) {
        const fresh = fetch(e.request).then(function (res) {
          if (res && (res.ok || res.type === 'opaque')) cache.put(e.request, res.clone());
          return res;
        }).catch(function () {
          if (cached) return cached;
          if (e.request.mode === 'navigate') return cache.match('index.html');
          return Response.error();
        });
        return cached || fresh;
      });
    })
  );
});
