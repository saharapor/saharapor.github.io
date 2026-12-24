const C = "saha-rapor-v202612231725";
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(["./", "./index.html", "./manifest.webmanifest", "./icon-192-ea2.png", "./icon-512-ea2.png", "./icon-mask-512-ea2.png", "./apple-touch-icon-ea2.png"])).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Önce ağ (güncel sürüm), ağ yoksa önbellek – internet olmadan da açılır
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== self.location.origin) return;  // harita karoları vb. önbelleğe alınmaz
  const sayfa = e.request.mode === "navigate";
  const bellek = () => caches.match(e.request, {ignoreSearch: true}).then(r => r || (sayfa ? caches.match("./index.html") : undefined));
  // 3.25: yalnız sağlam yanıt önbelleğe alınır. Sunucu hatası (404/503) ya da otel / misafir ağı giriş sayfası, çalışan uygulamanın yerine geçmez.
  const saglam = r => r.ok && !r.redirected && r.type === "basic";
  e.respondWith(fetch(e.request).then(async r => {
    if (saglam(r)) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)).catch(() => {}); return r; }
    if (r.type === "opaqueredirect") return r;   // adres taşınırsa yönlendirme çalışsın
    return (await bellek()) || r;
  }).catch(() => bellek().then(r => r || Response.error())));
});
