// Prima la rete, così si gioca sempre all'ultima versione; senza rete si usa la copia salvata.
const CACHE = 'cenone-/*VERSIONE*/';
const FILES = ['./', 'manifest.webmanifest', 'icona-192.png', 'icona-512.png', 'icona-apple.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cenone-') && k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, k))); } return r; });
  const saved = () => caches.match(key);
  // rete lenta: dopo 4 secondi si parte dalla copia salvata
  const slow = new Promise(ok => setTimeout(async () => { const s = await saved(); if (s) ok(s); }, 4000));
  e.waitUntil(net.catch(() => {}));
  e.respondWith(Promise.race([net, slow]).catch(async () => (await saved()) || Response.error()));
});
