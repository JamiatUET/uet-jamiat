// Notifications (OneSignal) + offline app shell
importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');

const CACHE = 'uetjamiat-v22';
const SHELL = ['./', './index.html', './styles.css?v=22', './app.js?v=22', './config.js?v=22', './jamiat.png', './icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Tez khulna: versioned files (?v=) aur images seedha phone se; page (index) network se, 1.5s mein na aaye to phone wala
const put = (req, r) => { if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; };
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const immutable = url.searchParams.has('v') || /\.(png|jpg|jpeg|webp|svg|ico)$/i.test(url.pathname);
  if (immutable) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => put(e.request, r))));
    return;
  }
  if (url.searchParams.has('x')) return; // manual checks
  e.respondWith(new Promise(resolve => {
    let done = false;
    const net = fetch(e.request).then(r => put(e.request, r));
    const fallback = () => caches.match(e.request).then(r => r || caches.match('./index.html'));
    const t = setTimeout(() => fallback().then(r => { if (r && !done) { done = true; resolve(r); } }), 1500);
    net.then(r => { clearTimeout(t); if (!done) { done = true; resolve(r); } })
      .catch(() => { clearTimeout(t); if (!done) fallback().then(r => { done = true; resolve(r || Response.error()); }); });
  }));
});
