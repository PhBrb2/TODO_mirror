import { initForm, updateCreateFormMode } from "./app-form.js";
import { initAddPanel } from "./app-add.js";
import { initBin } from "./app-bin.js";
import { deleteGroupWithConfirm, refreshHighlights, render, renderAutomatically, spawnBonusSparkles, spawnBoostSparkle, spawnGoalSparkles, updateLiveClocks } from "./app-list.js";
import { promptDifficultyRating } from "./app-edit.js";
import { closeUndo, funToggleCelebration, showToast } from "./app-ui.js";
import { initOverlays, openWeekReview } from "./app-overlays.js";
import { initInfoOverlay } from "./app-info.js";
import { initTreats } from "./app-treats.js";
import { initLooks } from "./app-looks.js";
import { initActionsToggle, initUiSheet, setGlobalEditMode } from "./app-sheet.js";
import { AppUI } from "./app-state.js";
import { DIFFICULTY_OPTIONS, IMPORTANCE_OPTIONS, REPEAT_OPTIONS, createFieldToggle, createTimeLimitField, mountWheel, promptGroupName } from "./app-util.js";
import { ICONS } from "./game-icons.js";
import { DAILY_GOALS, FUN_TASK_COST, VERSION } from "./game-constants.js";
import { rolloverCheckpoints } from "./game-progression.js";
import { reachedGoalCount } from "./game-rewards.js";
import { checkRecurringTasks } from "./game-schedule.js";
import { createGroup, renameGroup, ensureBackupReminder, maybeAutoWeekReview, purgeBin, purgeOldCompletedTasks } from "./game-tasks.js";
import { loadState, resetState, saveState, state, ui } from "./game-state.js";
import { hydrateIcons } from "./game-icons.js";
import { adoptAssistantState, ensureNotificationPermission, syncDailyReminder } from "./native-bridge.js";

ui.render = () => render();
ui.showToast = (message) => showToast(message);
ui.promptDifficultyRating = (task) => promptDifficultyRating(task);

AppUI.els.versionEl.textContent = "v" + VERSION;

adoptAssistantState();
const saved = loadState();
if (saved) Object.assign(state, saved);
rolloverCheckpoints();
checkRecurringTasks();
purgeOldCompletedTasks();
purgeBin();
ensureBackupReminder();

const dailyGoal = DAILY_GOALS[reachedGoalCount(state.dailyCompleted)] ?? DAILY_GOALS[DAILY_GOALS.length - 1];
// Request notification permission at app start, then (re)schedule the daily reminder.
ensureNotificationPermission().then((granted) => {
  if (granted) syncDailyReminder({ streak: state.firstTaskStreak, dailyCompleted: state.dailyCompleted, dailyGoal });
});
setInterval(() => renderAutomatically(() => { checkRecurringTasks(); purgeOldCompletedTasks(); purgeBin(); ensureBackupReminder(); }), 15000);
setInterval(() => renderAutomatically(rolloverCheckpoints), 60000);
setInterval(refreshHighlights, 10000);
setInterval(updateLiveClocks, 1000);
setInterval(() => { if (state.boostUntil > Date.now()) spawnBoostSparkle(); }, 150);
setInterval(spawnGoalSparkles, 200);
setInterval(spawnBonusSparkles, 150);

AppUI.els.resetBtn.addEventListener("click", () => {
  if (!confirm("Reset ALL data? This can not be undone.")) return;
  closeUndo();
  resetState();
  saveState();
  render();
});

AppUI.els.tabsEl.addEventListener("click", async (e) => {
  // Delete x on a group tab (visible in edit mode).
  const del = e.target.closest("[data-del-group]");
  if (del) {
    const g = state.groups.find((t) => t.id === Number(del.dataset.delGroup));
    if (g) deleteGroupWithConfirm(g);
    return;
  }
  // Pencil on a group tab (visible in edit mode).
  const pencil = e.target.closest("[data-rename-group]");
  if (pencil) {
    const g = state.groups.find((t) => t.id === Number(pencil.dataset.renameGroup));
    const name = g ? await promptGroupName("New name for the group:", g.title) : null;
    if (name !== null) renameGroup(g.id, name);
    return;
  }
  const btn = e.target.closest("button[data-tab]");
  if (!btn) return;
  const tab = btn.dataset.tab;
  if (tab === "add-group") {
    // "+" clicked (no drag): create an empty group with a new name.
    const name = await promptGroupName();
    if (name === null) return;
    const gid = createGroup(name);
    AppUI.activeTab = "group:" + gid;
    setGlobalEditMode(false);
    render();
    return;
  }
  AppUI.activeTab = tab;
  setGlobalEditMode(false);
  render();
});

AppUI.wheels.importance = mountWheel("importance-wheel", IMPORTANCE_OPTIONS, "3", "Importance", updateCreateFormMode);
// Fun toggle as a regular field-toggle button, in its own row between the
// task input and the wheel row.
AppUI.createFun = false;
{
  const funField = document.getElementById("fun-field");
  if (funField) {
    const funBtn = createFieldToggle(false, (on) => {
      AppUI.createFun = on;
      updateCreateFormMode(); // gray/ungray repeat + time limit immediately
      if (on) funToggleCelebration(funBtn); // party burst at the button + short vibration
    }, `${ICONS.party} Fun (${FUN_TASK_COST} ${ICONS.coin})`, `Fun task: costs ${FUN_TASK_COST} coins, or what you have; small reward, not counted toward goals`);
    funField.appendChild(funBtn);
  }
}
AppUI.wheels.diff = mountWheel("difficulty-wheel", DIFFICULTY_OPTIONS, "easy", "Difficulty");
AppUI.wheels.repeat = mountWheel("repeat-wheel", REPEAT_OPTIONS, "none", "Repeat", updateCreateFormMode);
AppUI.wheels.timeLimit = createTimeLimitField(0, { enabled: false, compact: false });
document.getElementById("time-limit-row").appendChild(AppUI.wheels.timeLimit.el);

hydrateIcons();
initForm();
initAddPanel();
initOverlays();
initTreats();
initInfoOverlay();
initBin();
if (maybeAutoWeekReview()) openWeekReview();
initUiSheet();
initActionsToggle();
initLooks();
updateCreateFormMode();
render();
