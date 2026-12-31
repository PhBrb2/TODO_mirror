import { ACHIEVEMENTS, CHEST_OPEN_MS, COIN_REWARD, COMPANIONS, COMPANION_ITEM_ID, CUSTOM_REPEAT_DEFAULT_MS, GOOD_STREAK, GROWTH, LOOKS, LOOK_SOFT_ITEMS, PLACEMENT_VERSION, REPEAT_VALUES, SCHEMA_VERSION, SHOP_ITEMS, STARTER_ITEMS, STORAGE_KEY } from "./game-constants.js";
import { sanitizeSpot } from "./room-layout.js";
import { migratePace } from "./game-pace.js";
import { normalizeRule } from "./game-rules.js";

function defaultAchievementStats() {
  return {
    totalCompleted: 0,
    morningCompleted: 0,
    nightCompleted: 0,
    bestStreak: 0,
    funCompleted: 0,
    itemMoves: 0,
    weekendCompleted: 0,
    chainedCompleted: 0,
    bonusCompleted: 0,
    chestsOpened: 0,
    dailyGoalsReached: 0,
    coinsSpent: 0,
    itemsBought: 0,
  };
}

function defaultState() {
  return {
    coins: 0,
    gems: 0,
    dailyCompleted: 0,
    dailyKey: null, // the day that dailyCompleted counts
    tasks: [],
    groups: [],
    bin: [], // { task, deletedAt }: tasks the user deleted, newest last
    nextId: 1,
    firstTaskStreak: 0,
    lastFirstTaskDayKey: null,
    weeklyCompleted: 0,
    weekKey: null,
    xp: 0,
    pace: { firstDay: null, effort: {} }, // see game-pace.js; effort by day number
    rewardCarry: { coins: 0, xp: 0 }, // fractions not paid out yet
    chests: [],
    boostUntil: 0,
    boostCooldownUntil: 0,
    lastDailyMilestone: 0,
    lastWeeklyMilestone: 0,
    ownedItems: [...STARTER_ITEMS],
    placedItems: STARTER_ITEMS.map((id) => normalizePlaced(id, null)),
    roomSeed: 0, // another number gives another arrangement
    plants: {}, // itemId -> { at, tasks }: when it was bought, and after how many tasks
    looks: {}, // itemId -> { used, owned }: ids of LOOKS; used is null for the original look
    achievements: { unlocked: [], stats: defaultAchievementStats() },
    dayStartHour: 0,
    uiSheetHeightVh: 0,
    roomEnabled: true,
    companion: COMPANIONS[0].id,
    autoRemoveCompletedDays: 0,
    streakFreezes: 0,
    iceAgeUntil: 0,
    maxStreakSum: 0,
    createdAt: Date.now(),
    lastExportAt: 0,
    backupReminderSnoozedAt: 0,
    completionLog: [],
    lastWeekReviewKey: null,
    assistantActions: [], // what an AI assistant did last and can undo, see game-assistant.js
  };
}

const state = defaultState();

function isRecord(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function num(v, fallback) {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

function str(v, fallback) {
  return typeof v === "string" ? v : fallback;
}

const MIGRATE_REWARD = (raw) =>
  isRecord(raw)
    ? {
        coins: num(raw.coins, 0),
        gems: num(raw.gems, 0),
        xp: num(raw.xp, 0),
        chestEarned: raw.chestEarned === true,
        chestId: num(raw.chestId, null),
        firstTaskDay: num(raw.firstTaskDay, 0),
        effort: num(raw.effort, 0),
        effortDay: num(raw.effortDay, 0),
      }
    : null;

const MIGRATE_SUBTASK_REWARD = (raw) =>
  isRecord(raw)
    ? {
        coins: num(raw.coins, 0),
        gems: num(raw.gems, 0),
        xp: num(raw.xp, 0),
        effort: num(raw.effort, 0),
        effortDay: num(raw.effortDay, 0),
      }
    : null;

function migrateSubtask(st) {
  return {
    id: num(st.id, 0),
    title: str(st.title, "Untitled"),
    difficulty: st.difficulty in COIN_REWARD ? st.difficulty : "easy",
    done: st.done === true,
    chainedAfter: num(st.chainedAfter, 0),
    reward: MIGRATE_SUBTASK_REWARD(st.reward),
  };
}

function normalizeNotifyBefore(v) {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null;
}

const TASK_FIELD_MIGRATORS = {
  id: (raw, i) => num(raw.id, i + 1),
  title: (raw) => str(raw.title, "Untitled"),
  // schema 4: list kept only "group"; schema 5 drops the field (groups live in
  // state.groups). importance/fun still fall back to the old list values.
  importance: (raw) => {
    const n = num(raw.importance, NaN);
    if (Number.isFinite(n)) return Math.min(10, Math.max(0, Math.round(n)));
    return raw.list === "backlog" ? 2 : raw.list === "fun" ? 3 : 5;
  },
  fun: (raw) => raw.fun === true || raw.list === "fun",
  funPaid: (raw) => (typeof raw.funPaid === "number" ? raw.funPaid : raw.fun === true || raw.list === "fun" ? 0 : null),
  difficulty: (raw) => (raw.difficulty in COIN_REWARD ? raw.difficulty : "easy"),
  repeat: (raw) => (REPEAT_VALUES.includes(raw.repeat) ? raw.repeat : "none"),
  done: (raw) => raw.done === true,
  createdAt: (raw) => num(raw.createdAt, Date.now()),
  completedAt: (raw) => (typeof raw.completedAt === "number" ? raw.completedAt : null),
  streak: (raw) => num(raw.streak, 0),
  streakDayKeys: (raw) =>
    Array.isArray(raw.streakDayKeys)
      ? raw.streakDayKeys.filter((k) => typeof k === "string")
      : [],
  bonus: (raw) => raw.bonus === true,
  backupReminder: (raw) => raw.backupReminder === true,
  deadline: (raw) => (typeof raw.deadline === "number" ? raw.deadline : null),
  deadlineEnabled: (raw) => raw.deadlineEnabled !== false,
  deadlineRule: (raw) => normalizeRule(raw.deadlineRule, { allowOffset: true }),
  resetRule: (raw) => normalizeRule(raw.resetRule, { allowOffset: true }),
  ignoreRule: (raw) => normalizeRule(raw.ignoreRule, { allowOffset: false }),
  // when the ignore button was tapped; null = not ignored by hand
  ignoredAt: (raw) => (typeof raw.ignoredAt === "number" ? raw.ignoredAt : null),
  // lead time of the deadline notification; null = no notification
  notifyBeforeMs: (raw) => normalizeNotifyBefore(raw.notifyBeforeMs),
  repeatTime: (raw) => num(raw.repeatTime, NaN),
  repeatAfterCompletion: (raw) =>
    raw.repeatAfterCompletion === true || raw.repeatCustomFromCompletion === true,
  repeatWeekdays: (raw) => normalizeWeekdays(raw.repeatWeekdays, raw.repeatWeekday),
  repeatMonthlyWeekday: (raw) =>
    raw.repeatMonthlyWeekday == null
      ? null
      : Math.min(6, Math.max(0, Math.floor(num(raw.repeatMonthlyWeekday, 0)))),
  repeatMonthlyFirst: (raw) => raw.repeatMonthlyFirst === true,
  repeatCustomMs: (raw) => Math.max(60000, num(raw.repeatCustomMs, CUSTOM_REPEAT_DEFAULT_MS)),
  chainedAfter: (raw) => num(raw.chainedAfter, 0),
  groupId: (raw) => (typeof raw.groupId === "number" ? raw.groupId : null),
  pinned: (raw) => raw.pinned === true,
  // the streak that can still be repaired, see breakStreak in game-schedule.js
  brokenStreak: (raw) =>
    isRecord(raw.brokenStreak) && num(raw.brokenStreak.streak, 0) > 0 && Array.isArray(raw.brokenStreak.dayKeys)
      ? {
          streak: raw.brokenStreak.streak,
          dayKeys: raw.brokenStreak.dayKeys.filter((k) => typeof k === "string"),
          until: num(raw.brokenStreak.until, 0),
        }
      : null,
  streakFreezeKey: (raw) => (typeof raw.streakFreezeKey === "string" ? raw.streakFreezeKey : null),
  timeLimit: (raw) => num(raw.timeLimit, 0),
  startedAt: (raw) => num(raw.startedAt, 0),
  // Before 0.132.0 nothing was counted, and difficultySuggested was true once a
  // task had reached a streak of 5, which is a good one.
  timesDone: (raw) => num(raw.timesDone, num(raw.streak, 0)),
  bestStreak: (raw) => num(raw.bestStreak, raw.difficultySuggested === true ? GOOD_STREAK : 0),
  difficultySuggested: (raw) => (["lower", "raise"].includes(raw.difficultySuggested) ? raw.difficultySuggested : null),
  completedViaSubtasks: (raw) => raw.completedViaSubtasks === true,
  reward: (raw) => MIGRATE_REWARD(raw.reward),
  subtasks: (raw) =>
    Array.isArray(raw.subtasks) ? raw.subtasks.filter(isRecord).map(migrateSubtask) : [],
};

function migrateTask(raw, i) {
  if (!isRecord(raw)) return null;
  const task = {};
  for (const [field, migrate] of Object.entries(TASK_FIELD_MIGRATORS)) {
    task[field] = migrate(raw, i);
  }
  return task;
}

function ownedItemIds(raw) {
  const saved = Array.isArray(raw.ownedItems) ? raw.ownedItems : [];
  return [...new Set([...STARTER_ITEMS, ...saved])].filter((id) => SHOP_ITEMS.some((it) => it.id === id));
}

// spot: see room-layout.js; null = the room finds a place for it (room-arrange.js).
// auto: the room chose this spot, for a room of that size; null = the player did.
function normalizePlaced(itemId, spot, auto = null) {
  const clean = sanitizeSpot(itemId, spot);
  return { itemId, spot: clean, auto: clean && Number.isFinite(auto) ? auto : null, placementVersion: PLACEMENT_VERSION };
}

// Placements from before version 2 used cells of the old slab grid, which mean
// nothing in the new room: those items pick their own place.
function migratePlacedItems(rawPlaced, ownedIds) {
  const saved = new Map();
  for (const p of Array.isArray(rawPlaced) ? rawPlaced : []) {
    if (isRecord(p) && p.placementVersion === PLACEMENT_VERSION && !saved.has(p.itemId)) saved.set(p.itemId, p);
  }
  return ownedIds.map((id) => normalizePlaced(id, saved.get(id)?.spot ?? null, saved.get(id)?.auto));
}

function migratePlants(raw, ownedIds, tasksDone) {
  const plants = {};
  for (const id of ownedIds) {
    if (!GROWTH[id]) continue;
    const saved = isRecord(raw) && isRecord(raw[id]) ? raw[id] : {};
    plants[id] = { at: num(saved.at, Date.now()), tasks: num(saved.tasks, tasksDone) };
  }
  return plants;
}

// Whether a look can be bought for an item. The companion has its own looks.
function lookFits(itemId, look) {
  if (itemId === COMPANION_ITEM_ID) return false;
  return LOOK_SOFT_ITEMS.includes(itemId) ? !look.hard : !look.soft;
}

function migrateLooks(raw, ownedIds) {
  const looks = {};
  for (const id of ownedIds) {
    const saved = isRecord(raw) && isRecord(raw[id]) ? raw[id] : {};
    const owned = LOOKS.filter((look) => lookFits(id, look) && Array.isArray(saved.owned) && saved.owned.includes(look.id)).map((look) => look.id);
    if (owned.length) looks[id] = { used: owned.includes(saved.used) ? saved.used : null, owned };
  }
  return looks;
}

function migrateAchievements(raw) {
  const stats = defaultAchievementStats();
  const rawStats = isRecord(raw) && isRecord(raw.stats) ? raw.stats : {};
  for (const key of Object.keys(stats)) {
    stats[key] = num(rawStats[key], 0);
  }
  const validIds = new Set(ACHIEVEMENTS.map((a) => a.id));
  const unlocked = Array.isArray(raw && raw.unlocked)
    ? raw.unlocked.filter((id) => validIds.has(id))
    : [];
  return { unlocked, stats };
}

function migrateCompletionLog(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isRecord)
    .map((e) => ({
      title: str(e.title, ""),
      difficulty: e.difficulty ?? null,
      coins: num(e.coins, 0),
      gems: num(e.gems, 0),
      xp: num(e.xp, 0),
      completedAt: num(e.completedAt, 0),
      weekKey: str(e.weekKey, null),
    }))
    .slice(-500);
}

function migrateState(raw) {
  if (!isRecord(raw)) return null;
  const ownedIds = ownedItemIds(raw);
  const achievements = migrateAchievements(raw.achievements);
  const rawTasks = Array.isArray(raw.tasks) ? raw.tasks : [];
  // schema 5: groups used to be tasks with list === "group"; move them into
  // their own collection (merging raw.groups with legacy group tasks, deduped
  // by id) and keep the shared id counter above all ids.
  const legacyGroupTasks = rawTasks.filter((t) => isRecord(t) && t.list === "group");
  const rawGroups = [...(Array.isArray(raw.groups) ? raw.groups : []), ...legacyGroupTasks];
  const tasks = rawTasks
    .filter((t) => !(isRecord(t) && t.list === "group"))
    .map(migrateTask)
    .filter(Boolean);
  const seenGroupIds = new Set();
  let nextGroupId = tasks.reduce((m, t) => Math.max(m, t.id), 0) + 1;
  const freshGroupId = () => {
    while (seenGroupIds.has(nextGroupId)) nextGroupId++;
    return nextGroupId++;
  };
  const groups = [];
  for (const g of rawGroups.filter(isRecord)) {
    const rawId = num(g.id, 0);
    if (Number.isInteger(rawId) && rawId > 0 && seenGroupIds.has(rawId)) continue; // duplicate record: keep the first
    const id = Number.isInteger(rawId) && rawId > 0 ? rawId : freshGroupId();
    seenGroupIds.add(id);
    groups.push({ id, title: str(g.title, "Group"), createdAt: num(g.createdAt, Date.now()) });
  }
  // drop groupId references that point at no existing group (orphaned members
  // would otherwise be invisible in every tab)
  for (const t of tasks) {
    if (t.groupId !== null && !seenGroupIds.has(t.groupId)) t.groupId = null;
  }
  const bin = (Array.isArray(raw.bin) ? raw.bin : [])
    .filter((e) => isRecord(e) && isRecord(e.task))
    .map((e, i) => ({ task: migrateTask(e.task, i), deletedAt: num(e.deletedAt, Date.now()) }));
  const allIds = [...tasks.map((t) => t.id), ...bin.map((e) => e.task.id), ...groups.map((g) => g.id)];
  const dayStartHour = Math.min(23, Math.max(0, Math.floor(num(raw.dayStartHour, 0))));
  const completionLog = migrateCompletionLog(raw.completionLog);
  const carry = isRecord(raw.rewardCarry) ? raw.rewardCarry : {};
  return {
    coins: num(raw.coins, 0),
    gems: num(raw.gems, 0),
    dailyCompleted: num(raw.dailyCompleted, 0),
    dailyKey: str(raw.dailyKey, str(raw.lastFirstTaskDayKey, null)), // not saved before 0.129.2
    tasks,
    groups,
    bin,
    nextId: num(raw.nextId, allIds.length ? Math.max(...allIds) + 1 : 1),
    firstTaskStreak: num(raw.firstTaskStreak, 0),
    lastFirstTaskDayKey: str(raw.lastFirstTaskDayKey, null),
    weeklyCompleted: num(raw.weeklyCompleted, 0),
    weekKey: str(raw.weekKey, null),
    xp: num(raw.xp, 0),
    pace: migratePace(raw.pace, completionLog, dayStartHour),
    rewardCarry: { coins: num(carry.coins, 0), xp: num(carry.xp, 0) },
    chests: Array.isArray(raw.chests)
      ? raw.chests
          .filter(isRecord)
          .map((c) => ({
            id: num(c.id, 0),
            earnedAt: num(c.earnedAt, 0),
            opened: c.opened === true,
            openedAt: num(c.openedAt, 0),
            openDelayMs: num(c.openDelayMs, CHEST_OPEN_MS),
            contents: null,
          }))
      : [],
    boostUntil: num(raw.boostUntil, 0),
    boostCooldownUntil: num(raw.boostCooldownUntil, 0),
    lastDailyMilestone: raw.lastDailyMilestone ?? 0,
    lastWeeklyMilestone: raw.lastWeeklyMilestone ?? 0,
    ownedItems: ownedIds,
    placedItems: migratePlacedItems(raw.placedItems, ownedIds),
    plants: migratePlants(raw.plants, ownedIds, achievements.stats.totalCompleted),
    looks: migrateLooks(raw.looks, ownedIds),
    achievements,
    dayStartHour,
    uiSheetHeightVh: Math.min(95, Math.max(0, num(raw.uiSheetHeightVh, 0))),
    roomEnabled: raw.roomEnabled !== false,
    roomSeed: Math.max(0, Math.floor(num(raw.roomSeed, 0))),
    companion: (COMPANIONS.find((c) => c.id === raw.companion) || COMPANIONS[0]).id,
    autoRemoveCompletedDays: Math.max(0, Math.floor(num(raw.autoRemoveCompletedDays, 0))),
    streakFreezes: num(raw.streakFreezes, 0),
    iceAgeUntil: Math.max(0, num(raw.iceAgeUntil, 0)),
    maxStreakSum: Math.max(0, Math.floor(num(raw.maxStreakSum, 0))),
    createdAt: num(raw.createdAt, Date.now()),
    lastExportAt: num(raw.lastExportAt, 0),
    backupReminderSnoozedAt: num(raw.backupReminderSnoozedAt, 0),
    completionLog,
    lastWeekReviewKey: str(raw.lastWeekReviewKey, null),
    assistantActions: Array.isArray(raw.assistantActions) ? raw.assistantActions.filter(isRecord) : [],
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!isRecord(data)) return null;
    if (data.schemaVersion !== undefined && data.schemaVersion > SCHEMA_VERSION) {
      return null;
    }
    return migrateState(data.state);
  } catch {
    return null;
  }
}

function exportState() {
  return JSON.stringify({ schemaVersion: SCHEMA_VERSION, state }, null, 2);
}

// Record that the user exported a backup (called by the export button).
function noteExport() {
  state.lastExportAt = Date.now();
  saveState();
}

function importState(data) {
  if (!isRecord(data) || data.schemaVersion > SCHEMA_VERSION) return false;
  const migrated = migrateState(data.state);
  if (!migrated) return false;
  Object.assign(state, migrated);
  saveState();
  return true;
}

function resetState() {
  Object.assign(state, defaultState());
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
}

function totalStreakSum() {
  return state.tasks.reduce((sum, t) => sum + (t.streak > 0 ? t.streak : 0), 0);
}

function saveState() {
  state.maxStreakSum = Math.max(state.maxStreakSum, totalStreakSum());
  const payload = JSON.stringify({ schemaVersion: SCHEMA_VERSION, state });
  try {
    localStorage.setItem(STORAGE_KEY, payload);
  } catch {
    // storage full or unavailable: keep running in-memory
  }
  // One-way mirror to native DataStore (Android app); hook is set by assistant-bridge.js.
  try {
    if (typeof window.__mirrorStateHook === "function") window.__mirrorStateHook(payload);
  } catch {}
  window.dispatchEvent(new CustomEvent("game-state-changed"));
}

function clampWeekdays(raw) {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.map((d) => Math.floor(Number(d))).filter((d) => d >= 0 && d <= 6))]
    .sort((a, b) => a - b);
}

function normalizeWeekdays(raw, legacySingle) {
  const fromArray = clampWeekdays(raw);
  if (fromArray.length > 0) return fromArray;
  if (Number.isFinite(legacySingle)) {
    return [Math.min(6, Math.max(0, Math.floor(legacySingle)))];
  }
  return [1];
}

const ui = {
  render() {},
  showToast() {},
};

function emitRender() { ui.render(); }

// details: optional lines { label, value } below the message.
// action: optional button { label, run } below the message.
function emitToast(message, details, action) { ui.showToast(message, details, action); }

function itemIsOwned(id) {
  return state.ownedItems.includes(id);
}

export { clampWeekdays, defaultAchievementStats, exportState, importState, defaultState, emitRender, emitToast, isRecord, itemIsOwned, loadState, lookFits, migrateAchievements, migratePlacedItems, migrateState, migrateTask, normalizeNotifyBefore, normalizePlaced, normalizeWeekdays, noteExport, num, ownedItemIds, resetState, saveState, state, str, totalStreakSum, ui };
