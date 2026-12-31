// Deadline notifications: which task should notify when, and whether a
// notification that is firing is still relevant. Pure logic over the game
// state; the Android app schedules the alarms. The same code runs in the
// WebView (assistant-bridge.js) and, while the app is closed, inside the
// bundled game logic (Rhino, see DeadlineNotifier.kt) - after changing it,
// run `npm run build:game-bundle`.
import { nextRuleOccurrence } from "./game-rules.js";
import { isIgnored, nextDeadlineFor, nextOccurrence } from "./game-schedule.js";
import { state } from "./game-state.js";

// Android may deliver an alarm late. Up to this long after the deadline the
// notification is still shown; later it is dropped as outdated.
const NOTIFY_GRACE_MS = 15 * 60000;

// Upper bound for simulated repeats (short custom intervals, app closed for long).
const MAX_CYCLES = 200;

function nextResetAt(task, fromMs) {
  const at = task.resetRule ? nextRuleOccurrence(task.resetRule, fromMs) : nextOccurrence(task, fromMs);
  return at !== null && Number.isFinite(at) ? at : null;
}

// The task's deadlines from the saved state onwards, assuming the user does
// nothing: mirrors how checkRecurringTasks() resets and rolls repeating tasks,
// so that repeats also notify while the app stays closed. Each entry is active
// from `from` (0 = already) until `until` (Infinity = no further reset).
// `visit` returns true to stop.
function walkDeadlines(task, now, visit) {
  const repeats = task.repeat !== "none" && task.repeat !== "manual";
  let from = 0;
  let deadline = task.deadline;
  const open = { ...task, completedAt: null };
  const roll = (resetAt, cycle) => {
    const base = cycle < MAX_CYCLES ? resetAt : Math.max(resetAt, now);
    const next = nextDeadlineFor(open, base);
    from = resetAt;
    deadline = Number.isFinite(next) ? next : null;
  };
  const closedAt = task.done ? task.completedAt : task.ignoredAt;
  if (task.done || closedAt !== null) {
    const resetAt = repeats && closedAt !== null ? nextResetAt(task, closedAt) : null;
    if (resetAt === null) return;
    roll(resetAt, 0);
  }
  for (let cycle = 1; deadline && cycle <= MAX_CYCLES + 2; cycle++) {
    const until = repeats ? nextResetAt(task, deadline) : null;
    if (visit({ deadline, from, until: until ?? Infinity })) return;
    if (until === null) return;
    roll(until, cycle);
  }
}

// The deadline toggle only exists for repeating tasks; a one-off task's
// deadline always counts (same rule as the deadline badge in the task list).
function hasActiveDeadline(task) {
  return Boolean(task.deadline) && (task.deadlineEnabled !== false || task.repeat === "none");
}

function wantsNotification(task) {
  return Number.isFinite(task.notifyBeforeMs) && hasActiveDeadline(task);
}

// Next future notification of a task, or null. A lead time longer than the
// repeat interval notifies as soon as the repeat becomes active.
function nextNotification(task, now = Date.now()) {
  if (!wantsNotification(task)) return null;
  let found = null;
  walkDeadlines(task, now, ({ deadline, from }) => {
    const fireAt = Math.max(deadline - task.notifyBeforeMs, from);
    if (fireAt <= now || isIgnored(task, fireAt)) return false;
    found = { taskId: task.id, title: task.title, deadline, fireAt };
    return true;
  });
  return found;
}

function upcomingNotifications(now = Date.now()) {
  return state.tasks.map((t) => nextNotification(t, now)).filter(Boolean);
}

// Checked at the moment a notification fires: the task still exists, is open,
// not ignored, still wants a notification and still has that very deadline.
function isNotificationRelevant(taskId, deadline, now = Date.now()) {
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task || !wantsNotification(task)) return false;
  if (deadline - task.notifyBeforeMs > now || now > deadline + NOTIFY_GRACE_MS) return false;
  if (isIgnored(task, now)) return false;
  let relevant = false;
  walkDeadlines(task, now, (d) => {
    if (d.from > now) return true;
    relevant = d.deadline === deadline;
    return relevant || d.until > now;
  });
  return relevant;
}

// `due` are the scheduled notifications whose time has come. Returns those
// still worth showing (with the current title) and the next ones to schedule.
function checkNotifications(due, now = Date.now()) {
  const show = due
    .filter((n) => isNotificationRelevant(n.taskId, n.deadline, now))
    .map((n) => ({ ...n, title: state.tasks.find((t) => t.id === n.taskId).title }));
  return { show, upcoming: upcomingNotifications(now) };
}

// Why a task that wants a notification will not get one for its current
// deadline: "no-deadline" | "past" | null (all fine, or none wanted).
function notificationProblem(task, now = Date.now()) {
  if (task.done || !Number.isFinite(task.notifyBeforeMs)) return null;
  if (!hasActiveDeadline(task)) return "no-deadline";
  return task.deadline - task.notifyBeforeMs <= now ? "past" : null;
}

export { NOTIFY_GRACE_MS, checkNotifications, hasActiveDeadline, isNotificationRelevant, nextNotification, notificationProblem, upcomingNotifications };
