// Stránka ide najprv zo siete, bez internetu z poslednej uloženej kópie. Rebríček (/api) a nahrávky (/hlas) sa neukladajú.
const CACHE = 'povala-1';
// Kópia stránky sa vymení až vtedy, keď sú uložené aj všetky jej súbory. Inak by sa bez internetu otvorila prázdna.
async function keep(r) {
  if (!r.ok || !(r.headers.get('content-type') || '').includes('text/html')) throw new Error('stránka ' + r.status);
  const c = await caches.open(CACHE), html = await r.clone().text();
  await Promise.all([...new Set(html.match(/\/_next\/static\/[^"'\\ )]+/g))].map(async (u) => (await c.match(u)) || c.add(u)));
  await c.put('/', r);
}
self.addEventListener('install', (e) => e.waitUntil(fetch('/', { cache: 'no-store' }).then(keep).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname.startsWith('/hlas/')) return;
  if (e.request.mode === 'navigate') {
    if (u.pathname !== '/') return;
    const old = () => caches.match('/'), net = fetch(e.request);
    // Keď server vráti chybu, lepšia je uložená kópia.
    const fresh = net.then(async (r) => (r.status >= 500 && (await old())) || r);
    e.waitUntil(net.then((r) => keep(r.clone())).catch(() => {}));
    // Pri slabom signáli sa po štyroch sekundách otvorí uložená kópia, nová sa zatiaľ dotiahne na nabudúce.
    const slow = new Promise((ok) => setTimeout(async () => { const r = await old(); if (r) ok(r); }, 4000));
    return e.respondWith(Promise.race([fresh, slow]).catch(async () => (await old()) || Response.error()));
  }
  // Súbory s odtlačkom v názve sa nemenia, preto môžu ísť rovno z pamäte.
  const net = async () => { const r = await fetch(e.request); if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then((k) => k.put(e.request, c)).catch(() => {})); } return r; };
  e.respondWith(u.pathname.startsWith('/_next/static/') ? caches.match(e.request).then((r) => r || net()) : net().catch(async () => (await caches.match(e.request)) || Response.error()));
});
