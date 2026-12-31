// What an AI assistant can do with the tasks (Android AppFunctions, see
// TodoAppFunctionService.kt). The same code runs in the WebView while the app is
// open and, while it is closed, inside the bundled game logic (Rhino, see
// AssistantRunner.kt) - after changing it, run `npm run build:game-bundle`.
//
// Every function returns plain data, or { error, message } with a message that
// tells the assistant what to do instead.
import { COIN_REWARD } from "./game-constants.js";
import { hasActiveDeadline } from "./game-notifications.js";
import { rolloverCheckpoints } from "./game-progression.js";
import { checkRecurringTasks, enabledAtMs, nextDeadlineFor, streakEndsAt } from "./game-schedule.js";
import { emitRender, saveState, state } from "./game-state.js";
import { EDIT_UPDATERS, addTask, chainPredecessor, chainSatisfiesDependency, clawBackReward, completeTask, deleteTask, editTask, highlightRatingBreakdown, highlightTasks, moveTaskIntoGroup, sortHighlights, subtaskChainSatisfies, subtaskPredecessor, toggleSubtask, uncompleteTask } from "./game-tasks.js";

const TITLE_MAX = 80; // same as the input field for new tasks
const ASSISTANT_REPEATS = ["none", "daily", "weekly", "monthly"];
const COMPLETED_MAX = 50;
const UNDO_MAX = 10;
// Everything updateTask can change, directly or as a consequence.
const EDITED_FIELDS = ["title", "importance", "difficulty", "repeat", "deadline", "deadlineEnabled", "deadlineRule", "resetRule", "ignoreRule", "ignoredAt", "repeatTime", "repeatWeekdays", "repeatMonthlyWeekday", "groupId", "streak", "streakDayKeys", "streakFreezeKey", "brokenStreak", "timesDone", "bestStreak", "difficultySuggested"];

function fail(error, message) {
  return { error, message };
}

function describeTask(task) {
  const group = state.groups.find((g) => g.id === task.groupId);
  const blockedBy = chainSatisfiesDependency(task) ? null : chainPredecessor(task);
  return {
    id: task.id,
    title: task.title,
    group: group ? group.title : null,
    difficulty: task.difficulty ?? null,
    importance: task.importance ?? 0,
    fun: task.fun === true,
    repeat: task.repeat,
    deadline: hasActiveDeadline(task) ? task.deadline : null,
    streak: task.streak,
    streakEndsAt: streakEndsAt(task),
    blockedBy: blockedBy ? blockedBy.title : null,
    subtasks: task.subtasks.filter((st) => !st.done).map((st) => ({ id: st.id, title: st.title })),
  };
}

function listOpenTasks() {
  return { tasks: sortHighlights(state.tasks.filter((t) => !t.done)).map(describeTask) };
}

function listCompletedTasks() {
  const tasks = state.tasks.filter((t) => t.done).sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
  return {
    tasks: tasks.slice(0, COMPLETED_MAX).map((t) => ({ id: t.id, title: t.title, completedAt: t.completedAt, opensAgainAt: enabledAtMs(t) })),
  };
}

function findTask(id) {
  return state.tasks.find((t) => t.id === id) || state.tasks.find((t) => t.subtasks.some((st) => st.id === id));
}

function noTask(id) {
  return fail("not_found", `There is no task with id ${id}. List the open tasks to get valid ids.`);
}

function getTaskDetails({ id }) {
  const task = findTask(id);
  if (!task) return noTask(id);
  return {
    task: describeTask(task),
    completedAt: task.done ? task.completedAt : null,
    opensAgainAt: task.done ? enabledAtMs(task) : null,
    completedSubtasks: task.subtasks.filter((st) => st.done).map((st) => st.title),
    streakFreezes: state.streakFreezes,
  };
}

// The Highlight tab, without the tasks that wait for another one.
function suggestTasks() {
  const now = Date.now();
  const tasks = sortHighlights(highlightTasks(), now).filter(chainSatisfiesDependency);
  return {
    tasks: tasks.map((task) => {
      const reasons = highlightRatingBreakdown(task, now).steps
        .filter((step) => step.points > 0 && step.id !== "importance")
        .map((step) => step.label);
      if (task.pinned) reasons.unshift("Pinned by the user");
      return { task: describeTask(task), reasons };
    }),
  };
}

// Kept in the state, so undoing works however the app was opened or closed since.
function remember(action) {
  state.assistantActions = [...state.assistantActions, action].slice(-UNDO_MAX);
  saveState();
}

// Everything the completion earned, including subtasks, daily goals and bonuses.
function complete(item, action) {
  const { coins, gems, xp } = state;
  action();
  return { title: item.title, coins: state.coins - coins, gems: state.gems - gems, xp: state.xp - xp };
}

function completeSubtask(parent, subtask) {
  if (subtask.done || parent.done) return fail("already_done", `"${subtask.title}" is already completed.`);
  if (!chainSatisfiesDependency(parent)) {
    return fail("blocked", `"${parent.title}" can only be worked on after "${chainPredecessor(parent).title}" is completed.`);
  }
  if (!subtaskChainSatisfies(parent, subtask)) {
    return fail("blocked", `"${subtask.title}" can only be completed after "${subtaskPredecessor(parent, subtask).title}".`);
  }
  const completed = complete(subtask, () => toggleSubtask(parent, subtask));
  remember({ kind: "completeSubtask", id: subtask.id });
  return { ...completed, parentCompleted: parent.done };
}

// `id` is the id of a task or of a subtask; both come from the same counter.
function completeById({ id }) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) {
    const parent = state.tasks.find((t) => t.subtasks.some((st) => st.id === id));
    if (parent) return completeSubtask(parent, parent.subtasks.find((st) => st.id === id));
    return noTask(id);
  }
  if (task.done) return fail("already_done", `"${task.title}" is already completed.`);
  if (!chainSatisfiesDependency(task)) {
    return fail("blocked", `"${task.title}" can only be completed after "${chainPredecessor(task).title}".`);
  }
  const openSubtasks = task.subtasks.filter((st) => !st.done).map((st) => st.id);
  const completed = complete(task, () => completeTask(task));
  remember({ kind: "complete", id, completedAt: task.completedAt, subtasks: openSubtasks });
  return { ...completed, parentCompleted: false };
}

// The schedule the form for new tasks would set for a repeating task.
function repeatSchedule(repeat, deadline) {
  if (deadline === null) return { deadlineEnabled: false };
  const at = new Date(deadline);
  const two = (n) => String(n).padStart(2, "0");
  const schedule = { deadlineEnabled: true, repeatTime: at.getHours() * 60 + at.getMinutes() };
  if (repeat === "weekly") {
    schedule.repeatWeekdays = [at.getDay()];
    schedule.deadlineRule = { kind: "fixed", slots: [{ weekday: at.getDay(), time: `${two(at.getHours())}:${two(at.getMinutes())}` }] };
  }
  return schedule;
}

function findGroup(name) {
  return state.groups.find((g) => g.title.trim().toLowerCase() === name.toLowerCase());
}

function noGroup(name) {
  const names = state.groups.map((g) => `"${g.title}"`).join(", ");
  return fail("invalid", `There is no group "${name}". ${names ? `Existing groups: ${names}.` : "The user has no groups."}`);
}

// Checks the values that are given (not null or undefined).
function invalidValue({ title, difficulty, repeat, importance, deadline }) {
  if (title != null && !title) return fail("invalid", "The title is empty.");
  if (title != null && title.length > TITLE_MAX) return fail("invalid", `The title is longer than ${TITLE_MAX} characters. Shorten it.`);
  if (difficulty != null && !Object.prototype.hasOwnProperty.call(COIN_REWARD, difficulty)) return fail("invalid", `Unknown difficulty "${difficulty}". Use one of: ${Object.keys(COIN_REWARD).join(", ")}.`);
  if (repeat != null && !ASSISTANT_REPEATS.includes(repeat)) return fail("invalid", `Unknown repeat "${repeat}". Use one of: ${ASSISTANT_REPEATS.join(", ")}.`);
  if (importance != null && !(importance >= 0 && importance <= 10)) return fail("invalid", "The importance must be between 0 and 10.");
  if (deadline != null && deadline <= Date.now()) return fail("invalid", "The deadline is in the past.");
  return null;
}

function createTask(args) {
  const title = String(args.title ?? "").trim();
  const difficulty = args.difficulty ?? "easy";
  const repeat = args.repeat ?? "none";
  const importance = args.importance ?? 3;
  const deadline = args.deadline ?? null;
  const groupName = String(args.group ?? "").trim();
  const fun = args.fun === true;

  const problem = invalidValue({ title, difficulty, repeat, importance, deadline });
  if (problem) return problem;
  if (fun && (deadline !== null || repeat !== "none")) return fail("invalid", "Fun tasks can not have a deadline or repeat.");
  const group = groupName ? findGroup(groupName) : null;
  if (groupName && !group) return noGroup(groupName);

  const id = addTask(title, difficulty, repeat, deadline, importance, fun, 0);
  if (repeat !== "none") editTask(id, repeatSchedule(repeat, deadline));
  if (group) moveTaskIntoGroup(id, group.id);
  remember({ kind: "create", id });
  return describeTask(state.tasks.find((t) => t.id === id));
}

// Whether a new deadline can replace the schedule of a repeating task without
// losing settings that an assistant can not express.
function hasSimpleSchedule(task) {
  const rule = task.deadlineRule;
  if (task.repeat === "daily") return !rule;
  if (task.repeat === "weekly") return task.repeatWeekdays.length <= 1 && (!rule || (rule.kind === "fixed" && rule.slots.length === 1));
  return false;
}

// The new values of the fields that make up the schedule, or { error, message }.
function changedSchedule(task, { deadline, removeDeadline, repeat }) {
  if (repeat != null && repeat !== task.repeat) {
    const due = removeDeadline ? null : deadline ?? (hasActiveDeadline(task) ? task.deadline : null);
    const fresh = { repeat, deadline: due, deadlineEnabled: true, deadlineRule: null, resetRule: null, ignoreRule: null, repeatTime: NaN, repeatWeekdays: [1], repeatMonthlyWeekday: null, streak: 0, streakDayKeys: [], streakFreezeKey: null };
    return repeat === "none" ? fresh : { ...fresh, ...repeatSchedule(repeat, due) };
  }
  if (removeDeadline) return task.repeat === "none" ? { deadline: null } : { deadlineEnabled: false, deadlineRule: null };
  if (deadline == null) return {};
  if (task.repeat === "none") return { deadline };
  if (!hasSimpleSchedule(task)) return fail("invalid", `The schedule of "${task.title}" can only be changed in the app.`);
  return repeatSchedule(task.repeat, deadline);
}

function updateTask(args) {
  const task = state.tasks.find((t) => t.id === args.id);
  if (!task) {
    return findTask(args.id) ? fail("invalid", "Subtasks can only be changed in the app.") : noTask(args.id);
  }
  if (task.done && task.repeat === "none") return fail("already_done", `"${task.title}" is already completed.`);
  const title = args.title == null ? null : String(args.title).trim();
  const problem = invalidValue({ ...args, title });
  if (problem) return problem;
  const removeDeadline = args.removeDeadline === true;
  if (removeDeadline && args.deadline != null) return fail("invalid", "Either set a deadline or remove it, not both.");
  if (task.fun && (args.deadline != null || (args.repeat ?? "none") !== "none")) return fail("invalid", "Fun tasks can not have a deadline or repeat.");
  if (args.difficulty != null && task.subtasks.length > 0) return fail("invalid", `The difficulty of "${task.title}" comes from its subtasks.`);

  const changes = changedSchedule(task, { deadline: args.deadline, removeDeadline, repeat: args.repeat });
  if (changes.error) return changes;
  const scheduleChanged = Object.keys(changes).length > 0;
  if (title !== null) changes.title = title;
  if (args.importance != null) changes.importance = args.importance;
  if (args.difficulty != null) changes.difficulty = args.difficulty;

  const groupName = String(args.group ?? "").trim();
  if (groupName || args.removeFromGroup === true) {
    const group = groupName ? findGroup(groupName) : null;
    if (groupName && !group) return noGroup(groupName);
    changes.groupId = group ? group.id : null;
    const chained = task.chainedAfter || state.tasks.some((t) => t.chainedAfter === task.id);
    if (changes.groupId !== task.groupId && chained) {
      return fail("invalid", `"${task.title}" is chained to another task, so it can only be moved in the app.`);
    }
  }

  // Compared as JSON, the form in which the values are stored.
  const before = EDITED_FIELDS.map((field) => [field, JSON.stringify(task[field] ?? null)]);
  // Not editTask(): it would also move the deadline of a repeating task that is overdue.
  for (const field of Object.keys(changes)) {
    if (EDIT_UPDATERS[field]) EDIT_UPDATERS[field](task, changes[field]);
    else task[field] = changes[field];
  }
  if (scheduleChanged && task.repeat !== "none" && !task.done) {
    const next = nextDeadlineFor(task);
    if (Number.isFinite(next)) task.deadline = next;
  }
  const fields = before
    .map(([field, was]) => ({ field, before: was, after: JSON.stringify(task[field] ?? null) }))
    .filter((f) => f.before !== f.after);
  if (fields.length === 0) return fail("invalid", `Nothing to change: "${task.title}" already is like that.`);
  remember({ kind: "update", id: task.id, fields });
  emitRender();
  return describeTask(task);
}

const UNDO = {
  complete(action) {
    const task = state.tasks.find((t) => t.id === action.id);
    if (!task || !task.done || task.completedAt !== action.completedAt) return null;
    // Only the subtasks that were checked off along with the task.
    for (const st of task.subtasks) {
      if (!st.done || !action.subtasks.includes(st.id)) continue;
      clawBackReward(st.reward);
      st.reward = null;
      st.done = false;
    }
    uncompleteTask(task, false);
    return { action: "completed", title: task.title };
  },
  completeSubtask(action) {
    const parent = findTask(action.id);
    const subtask = parent && parent.subtasks.find((st) => st.id === action.id);
    if (!subtask || !subtask.done) return null;
    toggleSubtask(parent, subtask);
    return { action: "completed", title: subtask.title };
  },
  create(action) {
    const task = state.tasks.find((t) => t.id === action.id);
    if (!task || task.done) return null;
    state.coins += task.funPaid || 0;
    if (task.fun) task.funPaid = 0;
    deleteTask(task.id);
    return { action: "created", title: task.title };
  },
  update(action) {
    const task = state.tasks.find((t) => t.id === action.id);
    if (!task || action.fields.some((f) => JSON.stringify(task[f.field] ?? null) !== f.after)) return null;
    for (const f of action.fields) {
      const value = JSON.parse(f.before);
      task[f.field] = f.field === "repeatTime" && value === null ? NaN : value;
    }
    if (task.groupId && !state.groups.some((g) => g.id === task.groupId)) task.groupId = null;
    saveState();
    emitRender();
    return { action: "changed", title: task.title };
  },
};

function undoLastAction() {
  const action = state.assistantActions[state.assistantActions.length - 1];
  if (!action || !UNDO[action.kind]) return fail("invalid", "There is nothing to undo. Only what an assistant did can be undone here.");
  const undone = UNDO[action.kind](action);
  if (!undone) return fail("invalid", "The task was changed since then, so this can only be corrected in the app.");
  state.assistantActions = state.assistantActions.slice(0, -1);
  saveState();
  return undone;
}

const ASSISTANT_FUNCTIONS = { listOpenTasks, listCompletedTasks, getTaskDetails, suggestTasks, completeTask: completeById, createTask, updateTask, undoLastAction };

function runAssistantFunction(name, args = {}) {
  // The app may have been closed for days: open the repeating tasks that are due again.
  rolloverCheckpoints();
  checkRecurringTasks();
  return ASSISTANT_FUNCTIONS[name](args);
}

export { runAssistantFunction };
