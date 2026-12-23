/* Bill Management System: service worker (go-live P6).
   Always the newest file from the network; the saved copy is used only when there is no internet.
   Bills, sign-in and every other Supabase request are never touched or saved here. */
const CACHE = "bms-app-v1";
const FILES = ["./", "manifest.webmanifest", "icon-32.png", "icon-180.png", "icon-192.png", "icon-512.png", "icon-mask-512.png"];
const LIBS = ["cdn.jsdelivr.net", "unpkg.com"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache:"reload" }))))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith("bms-app-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url), page = r.mode === "navigate";
  const own = u.origin === location.origin && r.url.startsWith(self.registration.scope);
  if(r.method !== "GET" || !(own || LIBS.includes(u.hostname))) return;
  const key = page ? self.registration.scope : r;
  e.respondWith((async () => {
    try{
      const res = await fetch(page ? new Request(r.url, { cache:"no-cache", credentials:"same-origin" }) : r);
      if(res.ok || res.type === "opaque"){ const c = res.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(key, c)).catch(() => {})); }
      return res;
    }catch(err){ const old = await caches.match(key); if(old) return old; throw err; }
  })());
});
