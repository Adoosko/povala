// Stránka ide najprv zo siete, bez internetu z poslednej uloženej kópie. Rebríček (/api) sa neukladá.
const CACHE = 'povala-1';
// Hneď pri prvej návšteve sa uloží stránka aj jej súbory, aby sa hra otvorila aj bez internetu.
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(CACHE), r = await fetch('/', { cache: 'no-store' }), html = await r.clone().text();
  await c.put('/', r);
  await Promise.all([...new Set(html.match(/\/_next\/static\/[^"'\\ )]+/g))].map((u) => c.add(u).catch(() => {})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  const net = async () => { const r = await fetch(e.request); if (r.ok) (await caches.open(CACHE)).put(e.request, r.clone()); return r; };
  // Súbory s odtlačkom v názve sa nemenia, preto môžu ísť rovno z pamäte.
  e.respondWith(u.pathname.startsWith('/_next/static/') ? caches.match(e.request).then((r) => r || net()) : net().catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
