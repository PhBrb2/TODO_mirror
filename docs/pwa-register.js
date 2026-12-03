import { PAGES_ORIGIN, VERSION } from "./game-constants.js";

// Register the service worker on the web AND inside the Capacitor app: the
// WebView serves the bundled docs/ from the fixed https://localhost origin,
// so the SW can hot-update the app shell from GitHub Pages while localStorage
// stays in the same origin bucket.
const isNative = Boolean(window.Capacitor?.isNativePlatform?.());

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(`./sw.js?v=${VERSION}&remote=${encodeURIComponent(PAGES_ORIGIN)}`)
      .then((reg) => {
        if (!isNative || !reg.active) return;
        reg.active.postMessage({ type: "check-update", version: VERSION });
      })
      .catch(() => {});
  });

  if (isNative) {
    navigator.serviceWorker.addEventListener("message", (ev) => {
      // Reload once onto the newer build reported by the service worker.
      if (ev.data && ev.data.type === "updated" && !sessionStorage.getItem("todo-hot-updated")) {
        sessionStorage.setItem("todo-hot-updated", "1");
        window.location.reload();
      }
    });
  }
}
