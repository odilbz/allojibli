const CACHE = 'allojibli-v7';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// الشبكة أولاً (باش التحديثات توصل)، والكاش كاحتياط
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  // خدمات البحث عن الأماكن: ما نمرّوهاش على الكاش
  if (r.url.includes('nominatim.openstreetmap.org') || r.url.includes('photon.komoot.io')) return;
  e.respondWith(
    fetch(r).then(res => {
      const copy = res.clone();
      if (res.ok && (r.url.startsWith(self.location.origin) || r.url.includes('cdnjs.cloudflare.com')))
        caches.open(CACHE).then(c => c.put(r, copy));
      return res;
    }).catch(() => caches.match(r).then(m => m || caches.match('index.html')))
  );
});
