import { addTask, highlightTasks, sortHighlights } from "./game-tasks.js";
import { upcomingNotifications } from "./game-notifications.js";
import { exportState } from "./game-state.js";
import { HIGHLIGHT_COUNT, importanceColor } from "./game-constants.js";
import { ICONS } from "./game-icons.js";

function createTestTask() {
  const title = ICONS.testTube + " Assistant test task";
  const taskId = addTask(title, "easy", "none", null, 3, false, 0);
  return { taskId, title };
}

// The widget shows the same highlights as the app's Highlight tab.
const WIDGET_MAX_ITEMS = HIGHLIGHT_COUNT;

function assistantPlugin() {
  try {
    const plugin = window.Capacitor?.Plugins?.TodoAssistant;
    return plugin && typeof plugin.mirrorState === "function" ? plugin : null;
  } catch {
    return null;
  }
}

// One-way mirror: localStorage -> native DataStore. The WebView stays the
// source of truth; native (widget, app functions) only reads the mirror.
function mirrorStateToNative(stateJson) {
  const plugin = assistantPlugin();
  if (!plugin) return;
  try {
    const widget = JSON.stringify(
      sortHighlights(highlightTasks()).slice(0, WIDGET_MAX_ITEMS).map((t) => ({ title: t.title, difficulty: t.difficulty ?? null, fun: t.fun === true, importance: t.importance ?? null, impColor: importanceColor(t.importance ?? 3) }))
    );
    plugin.mirrorState({ state: stateJson, widget, notifications: JSON.stringify(upcomingNotifications()) });
  } catch {
    // not running inside the Android app
  }
}

window.todoAssistant = { createTestTask, mirrorStateToNative };
window.__mirrorStateHook = mirrorStateToNative;
// Initial mirror in case saveState already ran before this module loaded.
mirrorStateToNative(exportState());
export { mirrorStateToNative };
