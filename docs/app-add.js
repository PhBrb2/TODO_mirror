import { AppUI } from "./app-state.js";
import { state } from "./game-state.js";

// The panel with the form for a new task, opened with the round "+" button.

// The group whose tab is open: new tasks go in there.
function openGroup() {
  if (!AppUI.activeTab.startsWith("group:")) return null;
  const id = Number(AppUI.activeTab.slice("group:".length));
  return state.groups.find((g) => g.id === id) || null;
}

// The on-screen keyboard covers the bottom of the page: lift the panel above it.
function fitToKeyboard() {
  const view = window.visualViewport;
  if (!view) return;
  const covered = Math.max(0, window.innerHeight - view.height - view.offsetTop);
  AppUI.els.addOverlay.style.paddingBottom = `${covered}px`;
  AppUI.els.addOverlay.style.setProperty("--visible-height", `${view.height}px`);
}

function openAddPanel() {
  const { addOverlay, addTitle, taskInput } = AppUI.els;
  const group = openGroup();
  addTitle.textContent = group ? `New task in ${group.title}` : "New task";
  addOverlay.classList.remove("hidden");
  fitToKeyboard();
  taskInput.focus();
}

function closeAddPanel() {
  const { addOverlay, addTaskBtn } = AppUI.els;
  if (addOverlay.classList.contains("hidden")) return;
  addOverlay.classList.add("hidden");
  addTaskBtn.focus({ preventScroll: true });
}

function initAddPanel() {
  const { addClose, addOverlay, addTaskBtn } = AppUI.els;
  addTaskBtn.addEventListener("click", openAddPanel);
  addClose.addEventListener("click", closeAddPanel);
  addOverlay.addEventListener("click", (e) => {
    if (e.target === addOverlay) closeAddPanel();
  });
  addOverlay.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAddPanel();
  });
  window.visualViewport?.addEventListener("resize", fitToKeyboard);
  window.visualViewport?.addEventListener("scroll", fitToKeyboard);
}

export { closeAddPanel, initAddPanel, openGroup };
