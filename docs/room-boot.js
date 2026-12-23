import { STORAGE_KEY } from "./game-constants.js";
import { reloadFresh } from "./room-recovery.js";

function readRoomEnabled() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (isRecord(data) && isRecord(data.state)) return data.state.roomEnabled === true;
  } catch {}
  return false;
}

function isRecord(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

if (readRoomEnabled()) {
  import("./room.js").catch((error) => {
    console.error(error);
    if (navigator.onLine) reloadFresh();
  });
} else {
  document.body.classList.add("room-disabled");
}
