/* loqme service worker — نسخه‌ی برنامه: 3.8.0 */
const VERSION = '3.11.0';
const BUILD = 10; // با هر انتشار بدون تغییر شماره‌ی نسخه، این عدد را یکی بالا ببر
const CACHE = 'loqme-' + VERSION + '-b' + BUILD;
const FILES = ['./', './index.html', './style.css', './version.js', './core.js', './data.js', './app.js', './goals.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './maskable-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => (k.startsWith('lughme-') || k.startsWith('loqme-')) && k !== CACHE && k !== 'loqme-fonts').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // برنامه: اول حافظه، اگر نبود شبکه
    e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => req.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    // فونت: اگر یک‌بار دریافت شد برای بعد ذخیره می‌شود
    e.respondWith(caches.open('loqme-fonts').then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { c.put(req, res.clone()); return res; }).catch(() => hit || Response.error()))));
  }
});
