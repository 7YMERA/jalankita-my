// Minimal service worker: it exists only so the home-screen app can show a friendly page when there is no network.
// Pages and scripts are never cached here, so a deploy is always picked up straight away.
const CACHE = 'jalankita-offline-v1';
const OFFLINE = './offline.html';
// Re-wrap the page so a host redirect (clean URLs) is not stored: navigations cannot be answered with a redirected response.
async function precache() {
  const c = await caches.open(CACHE);
  const r = await fetch(OFFLINE);
  await c.put(OFFLINE, new Response(await r.blob(), { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
  await c.add('./assets/pwa/icon-192.png');
}
self.addEventListener('install', (e) => { e.waitUntil(precache().then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => caches.match(OFFLINE)));
});
