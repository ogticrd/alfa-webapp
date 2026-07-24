// Service worker ALFA — PWA Fase 1.
// Estrategia: cache-first para assets estáticos, network-first para páginas.
const CACHE = "alfa-v1";
const STATIC_PATTERNS = [/^\/assets\//, /^\/_next\/static\//, /^\/icon-/];

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isStatic = STATIC_PATTERNS.some((p) => p.test(url.pathname));

  if (isStatic) {
    // Cache-first: los assets versionados no cambian
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const res = await fetch(request);
        if (res.ok) cache.put(request, res.clone());
        return res;
      }),
    );
    return;
  }

  if (request.mode === "navigate") {
    // Network-first: contenido fresco, fallback a caché con red inestable
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return res;
        })
        .catch(async () => {
          const hit = await caches.match(request);
          return (
            hit ??
            new Response(
              "<html lang='es'><body style='font-family:sans-serif;padding:2rem;text-align:center'><h1>Sin conexión</h1><p>No hay conexión a internet. Tus datos del formulario no se pierden: vuelve a intentarlo cuando recuperes la señal.</p></body></html>",
              { headers: { "Content-Type": "text/html; charset=utf-8" } },
            )
          );
        }),
    );
  }
});
