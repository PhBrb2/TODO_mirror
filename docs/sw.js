const params = new URL(self.location.href).searchParams;
const version = params.get("v") || "dev";
const remoteParam = params.get("remote") || null;
const remoteBase = remoteParam ? (remoteParam.endsWith("/") ? remoteParam : remoteParam + "/") : null;
const CACHE = `todo-pwa-${version}`;
// Set when the page reports a newer VERSION on the remote origin (hot update).
let remoteVersion = null;

function parseVersion(v) {
  return String(v).split(".").map((p) => parseInt(p, 10) || 0);
}

function compareVersions(a, b) {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d;
  }
  return 0;
}

// True when the remote origin has a newer build than the bundled one. The SW
// script itself is byte-stable across hot updates, so `version` (from the SW
// URL) always stays the bundled version and this stays true after an update.
function remoteIsNewer() {
  return Boolean(
    remoteBase && remoteVersion && self.location.origin !== new URL(remoteBase).origin && compareVersions(remoteVersion, version) > 0
  );
}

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

// The page (Android app only) asks at start whether the remote origin has a
// newer VERSION; the reply tells it whether to reload onto the new build.
self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "check-update" || !remoteBase || self.location.origin === new URL(remoteBase).origin) return;
  const localVersion = data.version || version;
  event.waitUntil(
    fetch(`${remoteBase}game-constants.js`, { cache: "no-store" })
      .then((res) => (res.ok ? res.text() : null))
      .then((text) => {
        const m = text ? /const VERSION = "([^"]+)"/.exec(text) : null;
        remoteVersion = m ? m[1] : null;
        const updated = remoteVersion && compareVersions(remoteVersion, localVersion) > 0;
        event.source.postMessage({ type: updated ? "updated" : "up-to-date", version: remoteVersion });
      })
      .catch(() => event.source.postMessage({ type: "up-to-date", version: null }))
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Hot update: serve the app shell from the remote origin while it is newer
  // than the bundled build. Requests stay on this origin, so localStorage is
  // shared with the bundled app.
  const source = remoteIsNewer() ? remoteBase + url.pathname.slice(1) + url.search : request;

  event.respondWith(
    fetch(source)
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
