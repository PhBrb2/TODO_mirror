// Repairs a page that was put together from files of two different versions. That
// happens when the browser still holds some files of the previous version in its
// cache while a new one is deployed.
import { VERSION } from "./game-constants.js";

const GUARD_KEY = "room-recovery";

// Downloads all scripts again, past the browser cache, and restarts the page.
// Tried once per version and tab; false if that has already happened.
export function reloadFresh() {
  try {
    if (sessionStorage.getItem(GUARD_KEY) === VERSION) return false;
    sessionStorage.setItem(GUARD_KEY, VERSION);
  } catch {
    return false;
  }
  const files = performance.getEntriesByType("resource")
    .map((entry) => entry.name)
    .filter((name) => name.startsWith(location.origin) && /\.(js|css)$/.test(new URL(name).pathname));
  Promise.allSettled([location.href, ...new Set(files)].map((file) => fetch(file, { cache: "reload" })))
    .then(() => location.reload());
  return true;
}
