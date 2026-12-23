const version = new URL(self.location.href).searchParams.get("v") || "dev";
const CACHE = `todo-pwa-${version}`;

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Always ask the server whether a file changed. Otherwise the browser cache could
  // mix files of the previous version into a freshly deployed one.
  const { credentials, redirect } = request;
  event.respondWith(
    fetch(request.url, { cache: "no-cache", credentials, redirect })
      .then((response) => {
        if (response.ok && !url.pathname.includes("/models/")) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches
          .match(request)
          .then((cached) => cached || caches.match("./") || caches.match("./index.html"))
      )
  );
});
