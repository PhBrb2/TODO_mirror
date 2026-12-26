import * as Game from "./game.js";
import { AppUI } from "./app-state.js";
import { showToast } from "./app-ui.js";
import { armDeleteButton } from "./app-util.js";
import { ICONS } from "./game-icons.js";

// The bin in the settings: tasks the user deleted, for BIN_DAYS days.

const DAY_MS = 86400000;

function plural(n, word) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function ageText(deletedAt, now) {
  const days = Math.max(0, Math.floor((now - deletedAt) / DAY_MS));
  const left = Math.max(1, Math.ceil((deletedAt + Game.BIN_DAYS * DAY_MS - now) / DAY_MS));
  const age = days === 0 ? "Deleted in the last 24 hours" : `Deleted ${plural(days, "day")} ago`;
  return `${age}, ${plural(left, "day")} left`;
}

function binRow({ task, deletedAt }, now) {
  const row = document.createElement("li");
  row.className = "bin-row";
  const text = document.createElement("div");
  text.className = "bin-text";
  const title = document.createElement("div");
  title.className = "bin-task-title";
  title.textContent = task.title;
  const age = document.createElement("div");
  age.className = "bin-age";
  age.textContent = ageText(deletedAt, now);
  text.append(title, age);

  const restore = document.createElement("button");
  restore.type = "button";
  restore.className = "bin-restore";
  restore.textContent = "Restore";
  restore.setAttribute("aria-label", `Restore ${task.title}`);
  restore.addEventListener("click", () => {
    const restored = Game.restoreFromBin(task.id);
    renderBin();
    if (!restored) return;
    const group = Game.state.groups.find((g) => g.id === restored.groupId);
    showToast(`${ICONS.check} Restored to ${group ? group.title : restored.fun ? "Fun" : "Todo"}`);
  });

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "task-delete";
  remove.textContent = ICONS.x;
  remove.title = "Delete forever (tap twice)";
  remove.setAttribute("aria-label", `Delete ${task.title} forever`);
  armDeleteButton(remove, () => {
    Game.deleteFromBin(task.id);
    renderBin();
  });
  row.append(text, restore, remove);
  return row;
}

function renderBinCount() {
  const count = Game.state.bin.length;
  AppUI.els.binCount.textContent = count > 0 ? `Deleted tasks (${count})` : "Deleted tasks";
}

function renderBin() {
  const { binEmptyBtn, binHint, binList } = AppUI.els;
  const now = Date.now();
  const entries = [...Game.state.bin].reverse();
  binList.replaceChildren(...entries.map((entry) => binRow(entry, now)));
  binHint.textContent = entries.length > 0
    ? `Tasks you delete stay here for ${Game.BIN_DAYS} days.`
    : `Nothing in here. Tasks you delete stay here for ${Game.BIN_DAYS} days.`;
  binEmptyBtn.classList.toggle("hidden", entries.length === 0);
  renderBinCount();
}

async function emptyBinWithConfirm() {
  const count = Game.state.bin.length;
  if (!await ConfirmDialog.confirm(`Delete ${plural(count, "task")} forever? This can not be undone.`)) return;
  Game.emptyBin();
  renderBin();
}

function initBin() {
  const { binBtn, binClose, binEmptyBtn, binOverlay, settingsBtn } = AppUI.els;
  const close = () => binOverlay.classList.add("hidden");
  settingsBtn.addEventListener("click", renderBinCount);
  window.addEventListener("game-state-changed", renderBinCount);
  binBtn.addEventListener("click", () => {
    Game.purgeBin();
    renderBin();
    binOverlay.classList.remove("hidden");
  });
  binClose.addEventListener("click", close);
  binOverlay.addEventListener("click", (e) => {
    if (e.target === binOverlay) close();
  });
  binEmptyBtn.addEventListener("click", emptyBinWithConfirm);
}

export { initBin };
