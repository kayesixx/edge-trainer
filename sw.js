// Offline support: app files are cached; pages and scripts are fetched fresh when online.
const CACHE = 'edge-v24';
const SHELL = ['./', 'index.html', 'css/style.css', 'js/util.js', 'js/curriculum.js', 'js/lessons.js', 'js/pics.js', 'js/uni.js', 'js/uni-a.js', 'js/uni-a2.js', 'js/uni-b.js', 'js/uni-b2.js', 'js/uni-linear.js', 'js/market.js', 'js/plan.js', 'js/optiver.js', 'js/sigmock.js', 'js/slips.js', 'js/app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Network first so new questions and fixes arrive; cache as the offline fallback.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match('index.html'))));
});
