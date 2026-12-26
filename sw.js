// Kambili offline support. The app itself always loads fresh when there is internet,
// so updates appear straight away; the saved copy is used only when offline.
const CACHE = 'kambili-v75';
const FILES = ['./', './index.html', './manifest.webmanifest', './stories.json', './videos.json', './privacy.html', './support.html',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png',
  './fonts/fraunces-latin-opsz-normal.woff2', './fonts/fraunces-latin-ext-opsz-normal.woff2', './fonts/manrope-latin-wght-normal.woff2', './fonts/manrope-latin-ext-wght-normal.woff2',
  './fonts/great-vibes-latin-400-normal.woff2', './fonts/great-vibes-latin-ext-400-normal.woff2', './i18n-core.js', './moon.webp', './music/little-star.mp3',
  './lang/ar.js', './lang/es.js', './lang/fr.js', './lang/ha.js', './lang/ig.js', './lang/pt.js', './lang/yo.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const fresh = e.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html') || url.pathname.endsWith('stories.json') || url.pathname.endsWith('videos.json') || url.pathname.endsWith('.webmanifest');
  if (fresh) {
    e.respondWith(fetch(e.request, {cache: 'no-store'}).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
      .catch(() => caches.match(e.request).then(h => h || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok && (url.origin === location.origin || url.host.endsWith('gstatic.com') || url.host.endsWith('googleapis.com'))) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  })));
});
