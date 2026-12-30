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
  if (u.pathname.startsWith('/_next/static/')) return e.respondWith(caches.match(e.request).then((r) => r || net()));
  // Pri slabom signáli sa po štyroch sekundách otvorí uložená kópia, nová sa zatiaľ dotiahne na nabudúce.
  const old = () => caches.match(e.request, { ignoreSearch: true }), fresh = net();
  e.waitUntil(fresh.catch(() => {}));
  const slow = new Promise((ok) => setTimeout(async () => { const r = await old(); if (r) ok(r); }, 4000));
  e.respondWith(Promise.race([fresh, slow]).catch(async () => (await old()) || Response.error()));
});
