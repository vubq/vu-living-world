const CACHE_NAME = "vlw-asset-demo-v37";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k.startsWith("vlw-asset-demo-") && k !== CACHE_NAME).map((k) => caches.delete(k)),
      ),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never cache dynamic API, index HTML, or raw download links
  if (
    url.pathname.includes("/api/") ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith("/index.html") ||
    url.pathname.endsWith("/sw.js") ||
    url.searchParams.get("raw") === "1"
  ) {
    return;
  }

  // Immutable cache-first for versioned (?v=...) sheets, thumbs, previews, css/js
  if (url.searchParams.has("v")) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const resp = await fetch(req);
        if (resp.ok) {
          cache.put(req, resp.clone());
        }
        return resp;
      }),
    );
  }
});
