import { BACKUP_REMINDER_MS, BACKUP_TASK_TITLE, BIN_DAYS, BONUS_TASK_RATE, CHEST_ITEM_ID, COIN_REWARD, CUSTOM_REPEAT_DEFAULT_MS, DIFFICULTY_LABELS, DIFFICULTY_ORDER, FUN_TASK_COINS, FUN_TASK_COST, FUN_TASK_EFFORT, FUN_TASK_XP, GOAL_REWARD, GOOD_STREAK, HIGHLIGHT_COUNT, LOWER_AT_STREAK, RAISE_AT_DONE, REPEAT_VALUES, WEEKLY_GOAL_REWARD } from "./game-constants.js";
import { normalizeRule } from "./game-rules.js";
import { addEffort, payOut, removeEffort, rewardRate } from "./game-pace.js";
import { applyFirstTaskBonus, maybeStartBoost, reopenFirstTaskBonus, rolloverCheckpoints } from "./game-progression.js";
import { achievementProgressFromCompletion, announceAchievements, announceLevelUp, awardSubtask, buildRewardMessage, clawBackMilestone, computeReward, earnChest, grantMilestones, grantXpAndCoins, reachedGoalCount, reachedWeeklyGoalCount, smallRewardText, trackAchievement, trackDailyGoal, updateStreak } from "./game-rewards.js";
import { isIgnored, isoWeekKey, nextDeadlineFor, nextOccurrence, repeatKey } from "./game-schedule.js";
import { clampWeekdays, normalizeNotifyBefore, itemIsOwned, emitRender, saveState, emitToast, state } from "./game-state.js";
import { hapticImpact, hapticNotification } from "./native-bridge.js";
import { ICONS } from "./game-icons.js";

// Time limit is stored in minutes; any positive value is allowed, 0 = no limit.
function normalizeTimeLimit(v) {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

// After changing game logic, run npm run build:game-bundle to update the Android widget bundle.
function highlightRatingBreakdown(task, now = Date.now()) {
  const steps = [];
  let score = 0;
  const addStep = (id, label, detail, points) => {
    score += points;
    steps.push({ id, label, detail, points });
  };

  if (task.bonus) addStep("bonus", "Bonus task", "Random bonus task", 5);
  if (task.deadline !== null) {
    const hoursLeft = (task.deadline - now) / 3600000;
    if (hoursLeft < 0) {
      addStep("deadline", "Deadline urgency", "Overdue · fixed bonus", 50);
    } else if (hoursLeft < 48) {
      const points = Math.round(40 * (1 - hoursLeft / 48));
      addStep("deadline", "Deadline urgency", `${hoursLeft.toFixed(1)} h left · 40 × (1 − hours / 48), rounded`, points);
    }
  }
  if (task.repeat !== "none" && task.streak > 0) {
    const previousScore = score;
    const streakPoints = 15 + task.streak * 2;
    score = Math.min(50, score + streakPoints);
    steps.push({
      id: "streak",
      label: `Streak (${task.streak})`,
      detail: `15 + ${task.streak} × 2 = ${streakPoints}; running total ${previousScore} → ${score} (cap 50)`,
      points: score - previousScore,
    });
  }
  if (task.timeLimit && task.startedAt && now - task.startedAt < task.timeLimit * 60000) {
    addStep("time-limit", "Running time limit", "Currently within the time limit", 30);
  }
  if (task.difficulty === "hard") addStep("difficulty", "Hard difficulty", "Fixed difficulty bonus", 10);
  else if (task.difficulty === "medium") addStep("difficulty", "Medium difficulty", "Fixed difficulty bonus", 5);
  const subtasksDone = task.subtasks.filter((st) => st.done).length;
  if (subtasksDone > 0 && subtasksDone < task.subtasks.length) {
    addStep("started", "Already started", `${subtasksDone} of ${task.subtasks.length} subtasks done`, 10);
  }
  if (isIgnored(task, now)) addStep("ignored", "Ignored", "Ignored until it repeats", -30);
  const importance = task.importance || 0;
  addStep("importance", "Importance", `${importance} × 2`, importance * 2);
  if (task.fun) addStep("fun", "Fun task", "Fixed fun-task adjustment", 1);
  return { score, steps };
}

function highlightRating(task, now = Date.now()) {
  return highlightRatingBreakdown(task, now).score;
}

function highlightTasks() {
  const now = Date.now();
  // Groups themselves are not tasks (state.groups), so they never appear here;
  // tasks that belong to a group ARE highlight-eligible.
  const candidates = state.tasks
    .filter((t) => !t.done)
    .map((t) => ({ task: t, score: highlightRating(t, now), ignored: isIgnored(t, now) }))
    .sort((a, b) => b.score - a.score);
  // Pick up to HIGHLIGHT_COUNT chain heads, highest score first.
  const pick = (list) => {
    const result = [];
    const countedChains = new Set();
    for (const { task } of list) {
      const head = chainHead(state.tasks, task);
      if (countedChains.has(head.id)) continue;
      countedChains.add(head.id);
      const chainTasks = [];
      for (let cur = task; cur && !cur.done; cur = chainPredecessorIn(state.tasks, cur)) {
        chainTasks.unshift(cur);
      }
      for (const t of chainTasks) {
        if (!result.includes(t)) result.push(t);
      }
      if (countedChains.size >= HIGHLIGHT_COUNT) break;
    }
    return result;
  };
  // Ignored tasks are never prioritised over other tasks: they are only
  // shown when there is nothing else to highlight.
  let result = pick(candidates.filter((c) => !c.ignored));
  if (result.length === 0) result = pick(candidates.filter((c) => c.ignored));
  for (const p of state.tasks) {
    if (p.pinned && !p.done && !result.includes(p)) result.push(p);
  }
  return result;
}

// Display order for highlights, shared by the app's Highlight tab and the
// widget: pinned first, then by highlight rating (highest first), then
// creation order. (Done tasks never reach this - highlightTasks filters them.)
function sortHighlights(tasks, now = Date.now()) {
  return [...tasks].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    const byScore = highlightRating(b, now) - highlightRating(a, now);
    if (byScore !== 0) return byScore;
    if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;
    return a.id - b.id;
  });
}

// Charged once per task, also when it is switched to fun later on. Never refuses.
function payForFun(task) {
  if (task.funPaid !== null) return;
  task.funPaid = Math.min(FUN_TASK_COST, Math.max(0, state.coins));
  state.coins -= task.funPaid;
  if (task.funPaid > 0) emitToast(`${ICONS.party} Fun task: -${task.funPaid} ${ICONS.coin}`);
}

function addTask(title, difficulty, repeat, deadlineInput, importance = 3, fun = false, timeLimit = 0) {
  const isFun = fun === true;
  const isNonTask = isFun; // fun keeps the old fixed-reward, no-goal-counting behaviour
  const isBonus = !isNonTask && Math.random() < BONUS_TASK_RATE;
  const task = {
    id: state.nextId++,
    title,
    importance: Math.min(10, Math.max(0, Math.round(Number(importance) || 0))),
    fun: isFun,
    funPaid: null, // coins paid for making it a fun task
    difficulty: difficulty || null, // fun tasks may carry a difficulty (fixed reward stays)
    repeat: isNonTask ? "none" : repeat,
    done: false,
    createdAt: Date.now(),
    completedAt: null,
    streak: 0,
    streakDayKeys: [],
    bonus: isBonus,
    backupReminder: false,
    deadline: isNonTask ? null : (deadlineInput ? new Date(deadlineInput).getTime() : null),
    deadlineEnabled: true,
    repeatTime: NaN,
    repeatAfterCompletion: false,
    repeatWeekdays: [1],
    repeatMonthlyWeekday: null,
    repeatMonthlyFirst: false,
    repeatCustomMs: CUSTOM_REPEAT_DEFAULT_MS,
    chainedAfter: 0,
    groupId: null,
    deadlineRule: null,
    resetRule: null,
    ignoreRule: null,
    ignoredAt: null, // when the ignore button was tapped
    notifyBeforeMs: null,
    pinned: false,
    streakFreezeKey: null,
    brokenStreak: null,
    timeLimit: isNonTask ? 0 : normalizeTimeLimit(timeLimit),
    startedAt: 0,
    timesDone: 0, // at this difficulty
    bestStreak: 0, // of the streaks that ended
    difficultySuggested: null, // "raise" or "lower", at this difficulty
    completedViaSubtasks: false,
    subtasks: [],
  };
  if (isBonus) emitToast(ICONS.star + " New bonus task! Extra rewards");
  if (isFun) payForFun(task);
  state.tasks.push(task);
  saveState();
  emitRender();
  return task.id;
}

function setDifficulty(task, difficulty) {
  if (difficulty === task.difficulty) return;
  task.difficulty = difficulty;
  task.timesDone = 0;
  task.difficultySuggested = null;
}

function deriveDifficulty(task) {
  if (task.subtasks.length === 0) return task.difficulty;
  let best = "too_easy";
  for (const st of task.subtasks) {
    if (DIFFICULTY_ORDER.indexOf(st.difficulty) > DIFFICULTY_ORDER.indexOf(best)) {
      best = st.difficulty;
    }
  }
  return best;
}

function addSubtask(parentId, title, difficulty) {
  const parent = state.tasks.find((t) => t.id === parentId);
  if (!parent || !title) return;
  parent.subtasks.push({
    id: state.nextId++,
    title,
    difficulty,
    done: false,
    chainedAfter: 0,
  });
  setDifficulty(parent, deriveDifficulty(parent));
  saveState();
  emitRender();
}

function editSubtask(parent, subtask, title, difficulty) {
  const t = (title || "").trim();
  if (t) subtask.title = t;
  if (difficulty in COIN_REWARD) subtask.difficulty = difficulty;
  setDifficulty(parent, deriveDifficulty(parent));
  saveState();
  emitRender();
}

function chainPredecessorIn(siblings, item) {
  if (!item.chainedAfter) return null;
  return siblings.find((s) => s.id === item.chainedAfter) || null;
}

function chainSatisfiedIn(siblings, item) {
  const predecessor = chainPredecessorIn(siblings, item);
  return !predecessor || predecessor.done;
}

function chainWouldCycleIn(siblings, item, target) {
  if (target.id === item.id) return true;
  const predecessor = chainPredecessorIn(siblings, target);
  if (!predecessor) return false;
  return chainWouldCycleIn(siblings, item, predecessor);
}

function chainHead(siblings, item) {
  let head = item;
  while (head.chainedAfter) {
    const predecessor = siblings.find((s) => s.id === head.chainedAfter);
    if (!predecessor) break;
    head = predecessor;
  }
  return head;
}

function chainIn(siblings, item, targetId, linkEmoji) {
  if (!item) return { ok: false, reason: "not chainable" };
  const target = siblings.find((s) => s.id === targetId);
  if (!target || target.id === item.id) return { ok: false, reason: "invalid target" };
  if (item.fun || target.fun) {
    return { ok: false, reason: "fun not chainable" };
  }
  if ((item.groupId || 0) !== (target.groupId || 0)) {
    return { ok: false, reason: "different groups" };
  }
  if (target.chainedAfter === item.id) return { ok: false, reason: "would swap" };
  if (chainWouldCycleIn(siblings, item, target)) return { ok: false, reason: "cycle" };
  // Re-chaining only moves the item itself; tasks chained after it stay
  // attached to it instead of being re-linked to the new target.
  item.chainedAfter = target.id;
  saveState();
  emitRender();
  emitToast(`${linkEmoji} "${item.title}" is now chained after "${target.title}"`);
  return { ok: true };
}

function unchainIn(siblings, item) {
  if (!item.chainedAfter) return;
  // Successors stay chained to this item (it simply becomes the new head).
  item.chainedAfter = 0;
  saveState();
  emitRender();
}

function subtaskPredecessor(parent, subtask) {
  return chainPredecessorIn(parent.subtasks, subtask);
}

function subtaskChainSatisfies(parent, subtask) {
  return chainSatisfiedIn(parent.subtasks, subtask);
}

function chainSubtask(parent, subtask, targetId) {
  return chainIn(parent.subtasks, subtask, targetId, ICONS.link);
}

function unchainSubtask(parent, subtask) {
  return unchainIn(parent.subtasks, subtask);
}

// Takes the items with these ids out of a list and unlinks what is chained to
// them. Returns the remaining list and restore(list), which puts them back.
function withoutItems(list, ids) {
  const removed = list
    .map((item, index) => ({ item, index, chainedAfter: item.chainedAfter }))
    .filter(({ item }) => ids.has(item.id));
  const unlinked = list
    .filter((item) => !ids.has(item.id) && ids.has(item.chainedAfter))
    .map((item) => ({ item, chainedAfter: item.chainedAfter }));
  for (const { item } of unlinked) item.chainedAfter = 0;
  const restore = (current) => {
    const result = [...current];
    for (const { item, index } of removed) result.splice(Math.min(index, result.length), 0, item);
    const known = new Set(result.map((item) => item.id));
    for (const { item, chainedAfter } of removed) item.chainedAfter = known.has(chainedAfter) ? chainedAfter : 0;
    for (const { item, chainedAfter } of unlinked) {
      // Leave it alone if it was chained to something else in the meantime.
      const target = result.find((other) => other.id === chainedAfter);
      if (item.chainedAfter === 0 && known.has(item.id) && !chainWouldCycleIn(result, item, target)
        && (item.groupId || 0) === (target.groupId || 0)) item.chainedAfter = chainedAfter;
    }
    return result;
  };
  return { rest: list.filter((item) => !ids.has(item.id)), restore };
}

function undoOnce(restore) {
  let used = false;
  return () => {
    if (used) return;
    used = true;
    restore();
    saveState();
    emitRender();
  };
}

// Deletes a subtask and returns a function that undoes it.
function deleteSubtask(parent, subtaskId) {
  const { rest, restore } = withoutItems(parent.subtasks, new Set([subtaskId]));
  parent.subtasks = rest;
  setDifficulty(parent, deriveDifficulty(parent));
  saveState();
  emitRender();
  return undoOnce(() => {
    parent.subtasks = restore(parent.subtasks);
    setDifficulty(parent, deriveDifficulty(parent));
  });
}

function uncompleteSubtaskCascade(parent, subtask) {
  const affected = [subtask];
  const queue = [subtask];
  const seen = new Set([subtask.id]);
  while (queue.length) {
    const cur = queue.shift();
    for (const other of parent.subtasks) {
      if (other.chainedAfter === cur.id && other.done && !seen.has(other.id)) {
        seen.add(other.id);
        affected.push(other);
        queue.push(other);
      }
    }
  }
  for (const st of affected) {
    clawBackReward(st.reward);
    st.reward = null;
    st.done = false;
  }
  return affected;
}

function toggleSubtask(parent, subtask) {
  subtask.done = !subtask.done;
  if (subtask.done) {
    if (subtasksLockedByChain(parent)) {
      subtask.done = false;
      emitToast(ICONS.link + " Finish the chained predecessor task first");
      saveState();
      emitRender();
      return;
    }
    if (!subtaskChainSatisfies(parent, subtask)) {
      subtask.done = false;
      const predecessor = subtaskPredecessor(parent, subtask);
      emitToast(`${ICONS.link} "${subtask.title}" is chained ${ICONS.emDash} complete "${predecessor.title}" first`);
      saveState();
      emitRender();
      return;
    }
    awardSubtask(subtask, parent);
    if (parent.subtasks.every((st) => st.done) && !parent.done) {
      completeTask(parent);
      parent.completedViaSubtasks = true;
    }
  } else {
    uncompleteSubtaskCascade(parent, subtask);
    if (parent.done && parent.completedViaSubtasks) {
      uncompleteTask(parent, false);
      parent.completedViaSubtasks = false;
    }
  }
  saveState();
  emitRender();
}

function startTask(task) {
  if (task.done || !task.timeLimit) return;
  if (task.startedAt && Date.now() - task.startedAt < task.timeLimit * 60000) return;
  task.startedAt = Date.now();
  saveState();
  emitRender();
}

function chainPredecessor(task) {
  return chainPredecessorIn(state.tasks, task);
}

function chainSatisfiesDependency(task) {
  return chainSatisfiedIn(state.tasks, task);
}

function subtasksLockedByChain(task) {
  return Boolean(task.chainedAfter) && !task.done && !chainSatisfiesDependency(task);
}

function chainTask(task, targetId) {
  return chainIn(state.tasks, task, targetId, ICONS.brick);
}

function unchainTask(task) {
  return unchainIn(state.tasks, task);
}

// Manual re-enable (the card's manual label button): just marks the task
// active again - no reward clawback, no streak/milestone changes.
function enableTask(task) {
  if (!task.done) return;
  task.done = false;
  task.completedAt = null;
  saveState();
  emitRender();
}

// Whether the ignore button makes sense: a manual task never opens again by
// itself, and one that its ignore rule already ignores needs no button.
function canIgnore(task) {
  if (task.done || task.repeat === "none" || task.repeat === "manual") return false;
  return task.ignoredAt !== null || !isIgnored(task);
}

// Skips the current round of a repeating task, or takes that back. Pays nothing
// and does not protect the streak. Returns a function that undoes it.
function setIgnored(task, ignored) {
  const before = task.ignoredAt;
  task.ignoredAt = ignored ? Date.now() : null;
  saveState();
  emitRender();
  return undoOnce(() => {
    if (!task.done) task.ignoredAt = before;
  });
}

// Groups are a first-class collection (state.groups), not tasks; they show up
// as tabs in the tab row.
function createGroup(title) {
  const group = { id: state.nextId++, title: title || "New group", createdAt: Date.now() };
  state.groups.push(group);
  saveState();
  emitRender();
  return group.id;
}

function renameGroup(groupId, title) {
  const group = state.groups.find((g) => g.id === groupId);
  const name = String(title || "").trim();
  if (!group || !name) return;
  group.title = name;
  saveState();
  emitRender();
}

// Chain links never cross group boundaries: moving a task (in or out of a
// group) unlinks it and anything chained to it.
function unlinkTaskChains(task) {
  task.chainedAfter = 0;
  for (const other of state.tasks) {
    if (other.chainedAfter === task.id) other.chainedAfter = 0;
  }
}

function moveTaskIntoGroup(taskId, groupId) {
  const task = state.tasks.find((t) => t.id === taskId);
  const group = state.groups.find((g) => g.id === groupId);
  if (!task || !group || task.groupId === groupId) return;
  unlinkTaskChains(task);
  task.groupId = groupId;
  saveState();
  emitRender();
}

// Drop on the Todo tab: move the task out of its group.
function removeTaskFromGroup(taskId) {
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task || !task.groupId) return;
  unlinkTaskChains(task);
  task.groupId = null;
  saveState();
  emitRender();
}

// Delete a group. With deleteMembers its tasks are removed too; otherwise
// they are ungrouped (groupId = null). Returns a function that undoes it.
function deleteGroup(groupId, deleteMembers = false) {
  const group = state.groups.find((g) => g.id === groupId);
  if (!group) return null;
  state.groups = state.groups.filter((g) => g !== group);
  const members = state.tasks.filter((t) => t.groupId === groupId);
  let restoreMembers;
  if (deleteMembers) {
    const { rest, restore } = withoutItems(state.tasks, new Set(members.map((t) => t.id)));
    const takeFromBin = moveToBin(members);
    state.tasks = rest;
    restoreMembers = () => {
      if (takeFromBin()) state.tasks = restore(state.tasks);
    };
  } else {
    const links = members.map((t) => t.chainedAfter);
    for (const t of members) {
      t.chainedAfter = 0;
      t.groupId = null;
    }
    restoreMembers = () => members.forEach((t, i) => {
      // Skip members that were moved or chained in the meantime.
      if (t.groupId !== null || t.chainedAfter !== 0 || state.tasks.some((o) => o.chainedAfter === t.id && !members.includes(o))) return;
      t.groupId = groupId;
      t.chainedAfter = links[i];
    });
  }
  saveState();
  emitRender();
  return undoOnce(() => {
    state.groups.push(group);
    restoreMembers();
    dropBrokenLinks();
  });
}

// Chain links to tasks that are gone or in another group.
function dropBrokenLinks() {
  for (const t of state.tasks) {
    const target = chainPredecessor(t);
    if (t.chainedAfter && (!target || (target.groupId || 0) !== (t.groupId || 0))) t.chainedAfter = 0;
  }
}

function completeFunTask(task) {
  task.done = true;
  task.completedAt = Date.now();
  const rate = rewardRate();
  const { coins, xp } = payOut(FUN_TASK_COINS * rate, FUN_TASK_XP * rate);
  task.reward = { coins, gems: 0, xp, ...addEffort(FUN_TASK_EFFORT) };
  const earned = smallRewardText(coins, FUN_TASK_XP * rate);
  const leveledUp = grantXpAndCoins(coins, 0, xp);
  logCompletion(task, task.reward);
  emitToast(`${ICONS.party} ${earned}`);
  if (leveledUp) announceLevelUp();
  announceAchievements(trackAchievement({
    totalCompleted: state.achievements.stats.totalCompleted + 1,
    funCompleted: state.achievements.stats.funCompleted + 1,
  }));
  hapticNotification("Success");
  saveState();
  emitRender();
}

function completeTask(task) {
  if (task.fun) return completeFunTask(task);
  if (!chainSatisfiesDependency(task)) {
    emitToast(`${ICONS.brick} "${task.title}" is chained ${ICONS.emDash} complete "${chainPredecessor(task).title}" first`);
    return;
  }
  rolloverCheckpoints(); // so that the task counts for the day it is completed on
  const reward = computeReward(task);
  task.done = true;
  task.startedAt = 0;
  task.ignoredAt = null;
  task.completedAt = Date.now();
  if (task.backupReminder) state.backupReminderSnoozedAt = task.completedAt;
  task.timesDone += 1;
  if (task.repeat !== "manual") updateStreak(task, task.completedAt);

  // Checking off a parent also checks off all its subtasks (the user did
  // them all at once). Subtasks already done are left untouched, so the
  // all-subtasks-done path in toggleSubtask does not double-award.
  if (task.subtasks && task.subtasks.length > 0) {
    for (const st of task.subtasks) {
      if (st.done) continue;
      st.done = true;
      awardSubtask(st, task);
    }
  }

  const firstBonus = applyFirstTaskBonus();
  if (firstBonus) {
    reward.coins += firstBonus.coins;
    reward.gems += firstBonus.gems;
  }

  const chestEarned = Boolean(firstBonus) && itemIsOwned(CHEST_ITEM_ID);
  const chestId = chestEarned ? earnChest() : null;

  const leveledUp = grantXpAndCoins(reward.coins, reward.gems, reward.xp);
  state.dailyCompleted += 1;
  state.weeklyCompleted += 1;
  const milestones = grantMilestones();
  if (milestones.dailyReward > 0) trackDailyGoal();

  task.reward = {
    coins: reward.coins,
    gems: reward.gems,
    xp: reward.xp,
    chestEarned,
    chestId,
    firstTaskDay: firstBonus ? firstBonus.streak : 0,
    timeBonus: reward.timeBonus || 0,
    effort: reward.effort,
    effortDay: reward.effortDay,
  };

  announceAchievements(trackAchievement(achievementProgressFromCompletion(task, task.completedAt)));
  if (leveledUp) announceLevelUp();
  if (milestones.weeklyReward > 0) {
    emitToast(`${ICONS.trophy} Weekly goal reached! +${WEEKLY_GOAL_REWARD} ${ICONS.coin}`);
  } else if (milestones.dailyReward > 0) {
    emitToast(`${ICONS.party} Daily goal reached! +${GOAL_REWARD} ${ICONS.coin}`);
  }
  const { message, details } = buildRewardMessage(reward, firstBonus);
  emitToast(message, details);
  logCompletion(task, reward);

  if (chestEarned) emitToast(ICONS.chest + " Chest earned! Opens in 12h");
  maybeStartBoost();
  maybeSuggestDifficulty(task);
  hapticNotification("Success");
  if (leveledUp) hapticImpact("Heavy");
  saveState();
  emitRender();
}

const COMPLETION_LOG_MAX = 500;

// Append a completion to the weekly review log (capped).
function logCompletion(task, reward) {
  const at = task.completedAt || Date.now();
  state.completionLog.push({
    title: task.title,
    difficulty: task.difficulty ?? null,
    coins: reward && reward.coins ? reward.coins : 0,
    gems: reward && reward.gems ? reward.gems : 0,
    xp: reward && reward.xp ? reward.xp : 0,
    completedAt: at,
    weekKey: isoWeekKey(at),
  });
  if (state.completionLog.length > COMPLETION_LOG_MAX) {
    state.completionLog.splice(0, state.completionLog.length - COMPLETION_LOG_MAX);
  }
}

// Completed-task log entries for the week containing `now` (ISO week, Mon-Sun).
function weekCompletions(now = Date.now()) {
  const wk = isoWeekKey(now);
  return (state.completionLog || [])
    .filter((e) => e.weekKey === wk)
    .sort((a, b) => (a.completedAt || 0) - (b.completedAt || 0));
}

// On Sundays, flag the week review as due (once per week). Returns true when
// the review should be shown automatically.
function maybeAutoWeekReview(now = Date.now()) {
  if (new Date(now).getDay() !== 0) return false;
  const wk = isoWeekKey(now);
  if (state.lastWeekReviewKey === wk) return false;
  state.lastWeekReviewKey = wk;
  saveState();
  return true;
}

function clawBackReward(reward) {
  if (!reward) return;
  removeEffort(reward);
  state.coins = Math.max(0, state.coins - reward.coins);
  state.gems = Math.max(0, state.gems - reward.gems);
  state.xp = Math.max(0, state.xp - reward.xp);
  if (reward.chestEarned) {
    let idx = -1;
    if (reward.chestId !== undefined && reward.chestId !== null) {
      idx = state.chests.findIndex((c) => c.id === reward.chestId);
    }
    if (idx < 0) idx = state.chests.findIndex((c) => !c.opened);
    if (idx >= 0) state.chests.splice(idx, 1);
  }
}

// Manual unchecking removes the completion from the week review log.
function removeCompletionLogEntry(task) {
  const at = task.completedAt;
  if (!at || !Array.isArray(state.completionLog)) return;
  for (let i = state.completionLog.length - 1; i >= 0; i--) {
    const e = state.completionLog[i];
    if (e.completedAt === at && e.title === task.title) {
      state.completionLog.splice(i, 1);
      return;
    }
  }
}

function uncompleteFunTask(task) {
  task.done = false;
  removeCompletionLogEntry(task);
  task.completedAt = null;
  clawBackReward(task.reward);
  task.reward = null;
  saveState();
  emitRender();
}

function uncompleteOneTask(task) {
  task.done = false;
  task.timesDone = Math.max(0, task.timesDone - 1);
  task.startedAt = 0;
  removeCompletionLogEntry(task);
  const key = task.completedAt ? repeatKey(task, task.completedAt) : null;
  if (key && task.streakDayKeys.includes(key)) {
    task.streakDayKeys.pop();
    task.streak = Math.max(0, task.streak - 1);
  }
  const { completedAt } = task;
  task.completedAt = null;

  state.dailyCompleted = Math.max(0, state.dailyCompleted - 1);
  state.weeklyCompleted = Math.max(0, state.weeklyCompleted - 1);
  if (task.reward && task.reward.firstTaskDay > 0) {
    reopenFirstTaskBonus(task.reward.firstTaskDay, completedAt);
  }
  clawBackReward(task.reward);
  task.reward = null;
}

function chainedSuccessorsOf(task) {
  const out = [];
  const queue = [task];
  const seen = new Set([task.id]);
  while (queue.length) {
    const cur = queue.shift();
    for (const other of state.tasks) {
      if (other.chainedAfter === cur.id && other.done && !seen.has(other.id)) {
        seen.add(other.id);
        out.push(other);
        queue.push(other);
      }
    }
  }
  return out;
}

function uncompleteTask(task, cascadeSubtasks = true) {
  if (task.fun) return uncompleteFunTask(task);
  if (cascadeSubtasks && task.subtasks && task.subtasks.length > 0) {
    for (const st of task.subtasks) {
      if (!st.done) continue;
      clawBackReward(st.reward);
      st.reward = null;
      st.done = false;
    }
    task.completedViaSubtasks = false;
  }
  for (const t of [task, ...chainedSuccessorsOf(task)]) uncompleteOneTask(t);
  const lostGoals = clawBackMilestone(
    reachedGoalCount(state.dailyCompleted), "lastDailyMilestone", GOAL_REWARD);
  const stats = state.achievements.stats;
  stats.dailyGoalsReached = Math.max(0, stats.dailyGoalsReached - lostGoals);
  clawBackMilestone(
    reachedWeeklyGoalCount(state.weeklyCompleted), "lastWeeklyMilestone", WEEKLY_GOAL_REWARD);
  saveState();
  emitRender();
}

// Puts deleted tasks into the bin. Returns a
// function that takes them out again for an undo; it does nothing and returns
// false when they are no longer all in there.
function moveToBin(tasks) {
  const entries = tasks.map((task) => ({ task, deletedAt: Date.now() }));
  state.bin.push(...entries);
  return () => {
    if (!entries.every((e) => state.bin.includes(e))) return false;
    state.bin = state.bin.filter((e) => !entries.includes(e));
    return true;
  };
}

function leaveMissingGroup(task) {
  if (task.groupId && !state.groups.some((g) => g.id === task.groupId)) task.groupId = null;
}

function takeOutOfBin(taskId) {
  const entry = state.bin.find((e) => e.task.id === taskId);
  if (entry) state.bin = state.bin.filter((e) => e !== entry);
  return entry ? entry.task : null;
}

// Back into the list, and into its group if that still exists.
function restoreFromBin(taskId) {
  const task = takeOutOfBin(taskId);
  if (!task) return null;
  leaveMissingGroup(task);
  state.tasks.push(task);
  if (chainPredecessor(task) && chainWouldCycleIn(state.tasks, task, chainPredecessor(task))) task.chainedAfter = 0;
  dropBrokenLinks();
  saveState();
  emitRender();
  return task;
}

function deleteFromBin(taskId) {
  if (takeOutOfBin(taskId)) saveState();
}

function emptyBin() {
  state.bin = [];
  saveState();
}

function purgeBin(now = Date.now()) {
  const kept = state.bin.filter((e) => now - e.deletedAt < BIN_DAYS * 86400000);
  if (kept.length === state.bin.length) return;
  state.bin = kept;
  saveState();
}

// Deletes a task and returns a function that undoes it.
function deleteTask(id) {
  const deleted = state.tasks.find((t) => t.id === id);
  if (!deleted) return null;
  const snoozedAt = state.backupReminderSnoozedAt;
  if (deleted.backupReminder) state.backupReminderSnoozedAt = Date.now();
  const { rest, restore } = withoutItems(state.tasks, new Set([id]));
  const takeFromBin = moveToBin([deleted]);
  state.tasks = rest;
  saveState();
  emitRender();
  return undoOnce(() => {
    if (!takeFromBin()) return;
    state.backupReminderSnoozedAt = snoozedAt;
    state.tasks = restore(state.tasks);
    leaveMissingGroup(deleted);
    dropBrokenLinks();
  });
}

function setDayStartHour(hour) {
  state.dayStartHour = Math.min(23, Math.max(0, Math.floor(hour)));
  saveState();
  emitRender();
}

function setUiSheetHeightVh(vh) {
  state.uiSheetHeightVh = Math.min(95, Math.max(0, vh));
  saveState();
}

function setRoomEnabled(enabled) {
  state.roomEnabled = !!enabled;
  saveState();
}

function setAutoRemoveCompletedDays(days) {
  state.autoRemoveCompletedDays = Math.max(0, Math.floor(Number(days) || 0));
  saveState();
  purgeOldCompletedTasks();
}

function normalizeTaskTitle(t) {
  return String(t || "").trim().toLowerCase().replace(/\s+/g, " ");
}

// Auto-create a one-off "create a backup" task when the last data export
// (or first use, if never exported) is at least BACKUP_REMINDER_MS ago.
// Never duplicates an unfinished task with the same title, and snoozes for
// BACKUP_REMINDER_MS after the reminder task was completed or deleted.
function ensureBackupReminder(now = Date.now()) {
  const lastExport = state.lastExportAt > 0 ? state.lastExportAt : state.createdAt || now;
  if (now - lastExport < BACKUP_REMINDER_MS) return false;
  if (state.backupReminderSnoozedAt > 0 && now - state.backupReminderSnoozedAt < BACKUP_REMINDER_MS) return false;
  const exists = state.tasks.some(
    (t) => !t.done && normalizeTaskTitle(t.title) === BACKUP_TASK_TITLE
  );
  if (exists) return false;
  const id = addTask(BACKUP_TASK_TITLE, "easy", "none", null, 3, false, 0);
  const task = state.tasks.find((t) => t.id === id);
  if (task) {
    task.backupReminder = true;
    saveState();
  }
  return true;
}

// Remove completed non-repeating tasks older than the configured retention
// (settings option: 30 days). Off when autoRemoveCompletedDays is 0.
function purgeOldCompletedTasks() {
  const days = state.autoRemoveCompletedDays | 0;
  if (days <= 0) return;
  const cutoff = Date.now() - days * 86400000;
  const removed = state.tasks.filter(
    (t) => t.done && t.completedAt && t.repeat === "none" && !t.fun && t.completedAt <= cutoff
  );
  if (!removed.length) return;
  const removedIds = new Set(removed.map((t) => t.id));
  for (const other of state.tasks) {
    if (removedIds.has(other.chainedAfter)) other.chainedAfter = 0;
    if (other.groupId && removedIds.has(other.groupId)) other.groupId = null;
  }
  state.tasks = state.tasks.filter((t) => !removedIds.has(t.id));
  emitToast(`${ICONS.trash} Removed ${removed.length} completed task${removed.length === 1 ? "" : "s"} older than ${days} days`);
  saveState();
  emitRender();
}

// "raise", "lower" or null. Each is suggested once per difficulty.
function difficultySuggestion(task) {
  if (task.repeat === "none" || task.repeat === "manual") return null;
  const bestStreak = Math.max(task.bestStreak, task.streak);
  // No limit for a difficulty means never: comparing with undefined is false.
  const lowerAt = LOWER_AT_STREAK[task.difficulty];
  if (task.streak >= lowerAt && task.timesDone >= lowerAt) {
    return task.difficultySuggested === "lower" ? null : "lower";
  }
  if (task.timesDone >= RAISE_AT_DONE[task.difficulty] && bestStreak < GOOD_STREAK) {
    return task.difficultySuggested === "raise" ? null : "raise";
  }
  return null;
}

function maybeSuggestDifficulty(task) {
  const suggestion = difficultySuggestion(task);
  if (!suggestion) return;
  task.difficultySuggested = suggestion;
  const raise = suggestion === "raise";
  const difficulty = DIFFICULTY_ORDER[DIFFICULTY_ORDER.indexOf(task.difficulty) + (raise ? 1 : -1)];
  const label = DIFFICULTY_LABELS[difficulty];
  const reason = raise
    ? `"${task.title}" seems hard to keep up. Raise its difficulty?`
    : `"${task.title}" is going strong (${ICONS.fire} ${task.streak}). Lower its difficulty?`;
  // With subtasks, the difficulty is that of the hardest one: nothing to set here.
  const action = task.subtasks.length > 0 ? null : {
    label: `Set to ${label}`,
    run: () => {
      editTask(task.id, { difficulty });
      emitToast(`${ICONS.check} Difficulty set to ${label}`);
    },
  };
  emitToast(`${ICONS.bulb} ${reason}`, [], action);
}

const EDIT_UPDATERS = {
  title(task, v) {
    const t = String(v).trim();
    if (t) task.title = t;
  },
  importance(task, v) {
    const n = Math.round(Number(v));
    task.importance = Number.isFinite(n) ? Math.min(10, Math.max(0, n)) : 0;
  },
  fun(task, v) {
    task.fun = v === true;
    if (task.fun) payForFun(task);
  },
  difficulty(task, v) {
    if (v in COIN_REWARD && task.subtasks.length === 0) setDifficulty(task, v);
  },
  repeat(task, v) {
    if (!REPEAT_VALUES.includes(v)) return;
    if (v !== task.repeat) {
      task.ignoredAt = null;
      task.brokenStreak = null;
      task.timesDone = 0;
      task.bestStreak = 0;
      task.difficultySuggested = null;
    }
    task.repeat = v;
    if (v === "none" || v === "manual") {
      task.streak = 0;
      task.streakDayKeys = [];
    }
    if (v === "manual") {
      // manual tasks have no deadline / reset / ignore settings
      task.deadline = null;
      task.deadlineRule = null;
      task.resetRule = null;
      task.ignoreRule = null;
    }
  },
  deadline(task, v) {
    task.deadline = v ? new Date(v).getTime() : null;
  },
  deadlineRule(task, v) {
    task.deadlineRule = normalizeRule(v, { allowOffset: true });
  },
  resetRule(task, v) {
    task.resetRule = normalizeRule(v, { allowOffset: true });
  },
  ignoreRule(task, v) {
    task.ignoreRule = normalizeRule(v, { allowOffset: false });
  },
  notifyBeforeMs(task, v) {
    task.notifyBeforeMs = normalizeNotifyBefore(v);
  },
  repeatAfterCompletion(task, v) {
    task.repeatAfterCompletion = v === true;
  },
  repeatWeekdays(task, v) {
    task.repeatWeekdays = clampWeekdays(v);
  },
  repeatMonthlyWeekday(task, v) {
    task.repeatMonthlyWeekday = v === null
      ? null
      : Math.min(6, Math.max(0, Math.floor(v)));
  },
  repeatMonthlyFirst(task, v) {
    task.repeatMonthlyFirst = v === true;
  },
  repeatCustomMs(task, v) {
    task.repeatCustomMs = Math.max(60000, Math.floor(v));
  },
  timeLimit(task, v) {
    task.timeLimit = normalizeTimeLimit(v);
  },
  pinned(task, v) {
    task.pinned = v === true;
  },
  repeatTime(task, v) {
    task.repeatTime = Number.isFinite(v)
      ? Math.min(1439, Math.max(0, Math.floor(v)))
      : NaN;
  },
  deadlineEnabled(task, v) {
    task.deadlineEnabled = v !== false;
  },
};

function editTask(id, updates) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return;
  for (const key of Object.keys(EDIT_UPDATERS)) {
    if (updates[key] !== undefined) EDIT_UPDATERS[key](task, updates[key]);
  }
  task.startedAt = 0;
  if (task.repeat !== "none" && !task.done) {
    const next = nextDeadlineFor(task, Date.now());
    if (next !== null && next !== Infinity) task.deadline = next;
  }
  saveState();
  emitRender();
}

export { EDIT_UPDATERS, addSubtask, addTask, canIgnore, chainHead, createGroup, deleteFromBin, deleteGroup, emptyBin, purgeBin, restoreFromBin, ensureBackupReminder, maybeAutoWeekReview, purgeOldCompletedTasks, removeTaskFromGroup, renameGroup, setAutoRemoveCompletedDays, chainIn, chainPredecessor, chainPredecessorIn, chainSatisfiedIn, chainSatisfiesDependency, chainSubtask, chainTask, chainWouldCycleIn, clawBackReward, completeFunTask, completeTask, deleteSubtask, deleteTask, deriveDifficulty, moveTaskIntoGroup, editSubtask, editTask, enableTask, highlightRating, highlightRatingBreakdown, highlightTasks, sortHighlights, setDayStartHour, setIgnored, setRoomEnabled, setUiSheetHeightVh, startTask, subtaskChainSatisfies, subtaskPredecessor, subtasksLockedByChain, toggleSubtask, unchainIn, unchainSubtask, unchainTask, uncompleteFunTask, uncompleteTask, weekCompletions };
