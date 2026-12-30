import { BOOST_CHANCE_PER_COMPLETION, BOOST_COOLDOWN_MS, BOOST_DURATION_MS, BOOST_MULT, CHEST_OPEN_MS, FIRST_TASK_COINS_MULT, FIRST_TASK_GEM_CHANCE, GEM_BONUS_AMOUNT, XP_BASE_LEVEL } from "./game-constants.js";
import { dayKey, isoWeekKey } from "./game-schedule.js";
import { saveState, emitToast, state } from "./game-state.js";
import { ICONS } from "./game-icons.js";

function firstTaskTier(streak) {
  if (streak >= 7) return "day7";
  if (streak >= 3) return "day3_6";
  return "day1_2";
}

function xpForLevel(level) {
  return XP_BASE_LEVEL * level * (level + 1) / 2;
}

function levelFromXp(xp) {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  return level;
}

function levelStartXp(level) {
  return level === 1 ? 0 : xpForLevel(level);
}

// How much of the current level this XP fills, in percent.
function levelPercent(xp) {
  const level = levelFromXp(state.xp);
  return (xp / (levelStartXp(level + 1) - levelStartXp(level))) * 100;
}

function chestReady(chest) {
  if (chest.opened) return false;
  const openDelay = chest.openDelayMs ?? CHEST_OPEN_MS;
  return Date.now() - chest.earnedAt >= openDelay;
}

function isBoostActive() {
  return Date.now() < state.boostUntil;
}

function maybeStartBoost() {
  if (isBoostActive()) return;
  if (Date.now() < state.boostCooldownUntil) return;
  if (Math.random() >= BOOST_CHANCE_PER_COMPLETION) return;
  state.boostUntil = Date.now() + BOOST_DURATION_MS;
  state.boostCooldownUntil = state.boostUntil + BOOST_COOLDOWN_MS;
  emitToast(`${ICONS.bolt} Reward boost active! x${BOOST_MULT} for 1h`);
}

function rolloverCheckpoints() {
  const now = Date.now();
  const today = dayKey(now);
  let changed = false;
  if (state.dailyKey !== today) {
    state.dailyKey = today;
    state.dailyCompleted = 0;
    state.lastDailyMilestone = 0;
    changed = true;
  }
  const week = isoWeekKey(now);
  if (state.weekKey !== week) {
    state.weekKey = week;
    state.weeklyCompleted = 0;
    state.lastWeeklyMilestone = 0;
    changed = true;
  }
  if (changed) saveState();
}

function previousDayKey(now) {
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  return dayKey(yesterday.getTime());
}

// What the next task pays on top if it is the first one today, otherwise null.
function nextFirstTaskBonus(now = Date.now()) {
  if (state.lastFirstTaskDayKey === dayKey(now)) return null;
  const streak = state.lastFirstTaskDayKey === previousDayKey(now) ? state.firstTaskStreak + 1 : 1;
  const tier = firstTaskTier(streak);
  return { streak, coins: Math.round(FIRST_TASK_COINS_MULT[tier] * 10), gemChance: FIRST_TASK_GEM_CHANCE[tier] };
}

function applyFirstTaskBonus() {
  const now = Date.now();
  const bonus = nextFirstTaskBonus(now);
  if (!bonus) return null;
  state.firstTaskStreak = bonus.streak;
  state.lastFirstTaskDayKey = dayKey(now);
  const gems = Math.random() < bonus.gemChance ? GEM_BONUS_AMOUNT : 0;
  return { coins: bonus.coins, gems, streak: bonus.streak };
}

// Unchecking the task that got today's bonus makes the bonus available again, as
// the same day in a row. The bonus of an earlier day does not come back.
function reopenFirstTaskBonus(streak, completedAt, now = Date.now()) {
  const today = dayKey(now);
  if (state.lastFirstTaskDayKey !== today || dayKey(completedAt) !== today) return;
  state.firstTaskStreak = Math.max(0, streak - 1);
  state.lastFirstTaskDayKey = streak > 1 ? previousDayKey(now) : null;
}

export { applyFirstTaskBonus, chestReady, firstTaskTier, isBoostActive, levelFromXp, levelPercent, levelStartXp, maybeStartBoost, nextFirstTaskBonus, reopenFirstTaskBonus, rolloverCheckpoints, xpForLevel };
