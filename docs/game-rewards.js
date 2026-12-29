import { ACHIEVEMENTS, BONUS_TASK_COINS, BONUS_TASK_GEMS, BOOST_MULT, CHEST_COINS, CHEST_GEMS, CHEST_OPEN_MS, CHEST_XP, COIN_REWARD, DAILY_GOALS, EFFORT, GEM_BONUS_AMOUNT, GEM_CHANCE, GOAL_REWARD, MORNING_END_HOUR, NIGHT_START_HOUR, OVERDUE_RATE, TIME_BONUS_COINS, WEEKLY_GOALS, WEEKLY_GOAL_REWARD, XP_REWARD } from "./game-constants.js";
import { addEffort, payOut, rewardRate } from "./game-pace.js";
import { chestReady, isBoostActive, levelFromXp } from "./game-progression.js";
import { breakStreak, isOverdue, randomMultiplier, repeatKey, streakBonus, streakHasFailed } from "./game-schedule.js";
import { defaultState, emitRender, saveState, emitToast, state } from "./game-state.js";
import { ICONS } from "./game-icons.js";

function openChest(chest) {
  if (!chestReady(chest)) return;
  chest.opened = true;
  chest.openedAt = Date.now();
  announceAchievements(trackAchievement({
    chestsOpened: state.achievements.stats.chestsOpened + 1,
  }));
  const coins = CHEST_COINS[Math.floor(Math.random() * CHEST_COINS.length)];
  const gems = CHEST_GEMS[Math.floor(Math.random() * CHEST_GEMS.length)];
  const xp = CHEST_XP[Math.floor(Math.random() * CHEST_XP.length)];
  const leveledUp = grantXpAndCoins(coins, gems, xp);
  emitToast(
    `${ICONS.chest} +${coins} ${ICONS.coin} +${gems} ${ICONS.gem}` + (leveledUp ? ` ${ICONS.emDash} Level up!` : "")
  );
  saveState();
  emitRender();
}

function grantXpAndCoins(coins, gems, xp) {
  const xpBefore = levelFromXp(state.xp);
  state.coins += coins;
  state.gems += gems;
  state.xp += xp;
  return levelFromXp(state.xp) > xpBefore;
}

function announceLevelUp() {
  emitToast(`${ICONS.party} Level up! You are now level ${levelFromXp(state.xp)}`);
}

// What the rewards of this task, and of its subtasks, are multiplied with.
function taskRewardRate(task) {
  return rewardRate() * (isOverdue(task) ? OVERDUE_RATE : 1);
}

function awardSubtask(subtask, parent) {
  const base = baseReward(subtask.difficulty);
  const rate = taskRewardRate(parent);
  const { coins, xp } = payOut(base.coins * rate, base.xp * rate);
  const leveledUp = grantXpAndCoins(coins, 0, xp);
  subtask.reward = { coins, gems: 0, xp, ...addEffort(EFFORT[subtask.difficulty]) };
  if (leveledUp) {
    announceLevelUp();
  } else if (coins > 0) {
    emitToast(`+${coins} ${ICONS.coin}`);
  }
}

// Unchecking a task must not take back coins it earned before a reset.
function forgetReward(item) {
  if (item.reward) item.reward = { ...item.reward, coins: 0, gems: 0, xp: 0, chestEarned: false, chestId: null };
}

// Starts the game part over: coins, gems, level, chests, streak freezes and room
// items. Tasks, streaks, goals and achievements stay. Returns a function that
// undoes it and keeps what was earned or bought in the meantime.
function resetRewards() {
  const { coins, gems, xp, chests, boostUntil, boostCooldownUntil, streakFreezes, ownedItems, placedItems, plants, looks, roomSeed } = state;
  const tasks = [...state.tasks, ...state.bin.map((entry) => entry.task)];
  const items = tasks.flatMap((task) => [task, ...task.subtasks]);
  const rewards = items.map((item) => ({ item, before: item.reward }));
  items.forEach(forgetReward);
  for (const entry of rewards) entry.after = entry.item.reward;
  const fresh = defaultState();
  for (const key of ["coins", "gems", "xp", "chests", "boostUntil", "boostCooldownUntil", "streakFreezes", "ownedItems", "placedItems", "plants", "looks", "roomSeed", "rewardCarry"]) {
    state[key] = fresh[key];
  }
  saveState();
  emitRender();
  let used = false;
  return () => {
    if (used) return;
    used = true;
    for (const { item, before, after } of rewards) if (item.reward === after) item.reward = before;
    state.coins += coins;
    state.gems += gems;
    state.xp += xp;
    state.streakFreezes += streakFreezes;
    state.chests = [...chests, ...state.chests];
    state.boostUntil = Math.max(state.boostUntil, boostUntil);
    state.boostCooldownUntil = Math.max(state.boostCooldownUntil, boostCooldownUntil);
    const bought = state.ownedItems.filter((id) => !ownedItems.includes(id));
    state.placedItems = [...placedItems, ...state.placedItems.filter((p) => bought.includes(p.itemId))];
    state.ownedItems = [...ownedItems, ...bought];
    state.plants = { ...state.plants, ...plants };
    for (const [id, { used, owned }] of Object.entries(looks)) {
      const since = state.looks[id];
      state.looks[id] = { used: since?.used ?? used, owned: [...new Set([...owned, ...(since?.owned ?? [])])] };
    }
    state.roomSeed = roomSeed;
    saveState();
    emitRender();
  };
}

function reachedGoalCount(count) {
  return DAILY_GOALS.filter((g) => g <= count).length;
}

function updateStreak(task, completedAt) {
  if (task.repeat === "none") return;
  const key = repeatKey(task, completedAt);
  if (task.streakDayKeys.includes(key)) return;
  // Not failed also covers periods missed under a streak freeze or an ice age.
  if (streakHasFailed(task, completedAt)) breakStreak(task, completedAt);
  task.streak += 1;
  task.streakDayKeys.push(key);
}

// Coins and XP before scaling to the usual day (see game-pace.js).
function baseReward(difficulty, streakMult = 1) {
  const base = COIN_REWARD[difficulty] * streakMult;
  const mult = randomMultiplier();
  let coins = Math.round(base * mult);
  if (isBoostActive()) coins = Math.round(coins * BOOST_MULT);
  return { coins, xp: XP_REWARD[difficulty] || 0, mult };
}

function timeBonusEarned(task) {
  if (!task.timeLimit || !task.startedAt) return false;
  return Date.now() - task.startedAt <= task.timeLimit * 60000;
}

function applyTimeBonus(task, reward) {
  if (!timeBonusEarned(task)) return 0;
  const bonus = TIME_BONUS_COINS[task.difficulty] || 0;
  reward.coins += bonus;
  return bonus;
}

function computeReward(task) {
  const streakMult = task.streak > 0 ? streakBonus(task.streak) : 1;
  const rate = taskRewardRate(task);
  const reward = baseReward(task.difficulty, streakMult);
  reward.gems = 0;
  if (GEM_CHANCE[task.difficulty] !== undefined && Math.random() < GEM_CHANCE[task.difficulty] * rate) {
    reward.gems += GEM_BONUS_AMOUNT;
  }
  if (task.bonus) {
    reward.coins += BONUS_TASK_COINS;
    if (Math.random() < rate) reward.gems += BONUS_TASK_GEMS;
  }
  reward.timeBonus = Math.round(applyTimeBonus(task, reward) * rate);
  const effort = addEffort(EFFORT[task.difficulty] || 0);
  return { ...reward, ...payOut(reward.coins * rate, reward.xp * rate), ...effort };
}

function earnChest(openDelayMs) {
  const chest = {
    id: state.nextId++,
    earnedAt: Date.now(),
    opened: false,
    openedAt: 0,
    contents: null,
    openDelayMs: openDelayMs ?? CHEST_OPEN_MS,
  };
  state.chests.push(chest);
  return chest.id;
}

function reachedWeeklyGoalCount(count) {
  return WEEKLY_GOALS.filter((g) => g <= count).length;
}

function grantMilestone(reached, milestoneKey, rewardAmount) {
  if (reached <= (state[milestoneKey] ?? 0)) return 0;
  state.coins += rewardAmount;
  state[milestoneKey] = reached;
  return rewardAmount;
}

// Counts every daily goal reached, over all days.
function trackDailyGoal() {
  announceAchievements(trackAchievement({
    dailyGoalsReached: state.achievements.stats.dailyGoalsReached + 1,
  }));
}

// Takes back the goals that are no longer reached; returns how many.
function clawBackMilestone(reached, milestoneKey, rewardAmount) {
  const lost = (state[milestoneKey] ?? 0) - reached;
  if (lost <= 0) return 0;
  state.coins = Math.max(0, state.coins - lost * rewardAmount);
  state[milestoneKey] = reached;
  return lost;
}

function grantMilestones() {
  return {
    dailyReward: grantMilestone(
      reachedGoalCount(state.dailyCompleted), "lastDailyMilestone", GOAL_REWARD),
    weeklyReward: grantMilestone(
      reachedWeeklyGoalCount(state.weeklyCompleted), "lastWeeklyMilestone", WEEKLY_GOAL_REWARD),
  };
}

function buildRewardMessage(task, reward, firstBonus) {
  const parts = [];
  if (reward.coins > 0) parts.push(`${reward.coins} ${ICONS.coin}`);
  if (reward.gems > 0) parts.push(`${reward.gems} ${ICONS.gem}`);
  if (parts.length === 0) parts.push("0 " + ICONS.coin);
  let msg = "+" + parts.join(" + ");
  if (reward.mult > 1.05) msg += ` (x${reward.mult.toFixed(2)})`;
  if (task.streak > 1) msg += ` ${ICONS.fire} ${task.streak}`;
  if (reward.timeBonus > 0) msg += ` ${ICONS.timeLimit} +${reward.timeBonus} on time`;
  if (isOverdue(task, task.completedAt)) msg += ` ${ICONS.alarm} overdue -${Math.round((1 - OVERDUE_RATE) * 100)}%`;
  if (firstBonus && firstBonus.streak >= 3) {
    msg += ` ${ICONS.sunrise} first task x${state.firstTaskStreak}`;
  }
  return msg;
}

function achievementById(id) {
  return ACHIEVEMENTS.find((a) => a.id === id) || null;
}

function achievementIsUnlocked(id) {
  return state.achievements.unlocked.includes(id);
}

function trackAchievement(progress) {
  const stats = state.achievements.stats;
  for (const [key, value] of Object.entries(progress)) {
    if (typeof value === "number") stats[key] = Math.max(stats[key], value);
  }
  const collectorGoal = ACHIEVEMENTS.find((a) => a.id === "collector").goal;
  const checks = [
    ["first_step", stats.totalCompleted >= 1],
    ["task_master", stats.totalCompleted >= 25],
    ["streak_3", stats.bestStreak >= 3],
    ["early_bird", stats.morningCompleted >= 5],
    ["night_owl", stats.nightCompleted >= 5],
    ["collector", state.ownedItems.length >= collectorGoal],
    ["redecorator", stats.itemMoves >= 10],
    ["fun_lover", stats.funCompleted >= 10],
    ["weekend_warrior", stats.weekendCompleted >= 5],
    ["marathon", stats.totalCompleted >= 100],
    ["chain_gang", stats.chainedCompleted >= 5],
    ["bonus_hunter", stats.bonusCompleted >= 5],
    ["chests_opened", stats.chestsOpened >= 5],
    ["goal_getter", stats.dailyGoalsReached >= 5],
    ["big_spender", stats.coinsSpent >= 500],
    ["decorator", stats.itemsBought >= 1],
  ];
  const newly = [];
  for (const [id, reached] of checks) {
    if (reached && !achievementIsUnlocked(id)) {
      state.achievements.unlocked.push(id);
      newly.push(id);
    }
  }
  return newly;
}

function announceAchievements(ids) {
  for (const id of ids) {
    const a = achievementById(id);
    if (a) emitToast(`${ICONS.trophy} Achievement unlocked: ${a.name}!`);
  }
}

function achievementProgressFromCompletion(task, completedAt) {
  const date = new Date(completedAt);
  const stats = state.achievements.stats;
  return {
    totalCompleted: stats.totalCompleted + 1,
    morningCompleted: stats.morningCompleted + (date.getHours() < MORNING_END_HOUR ? 1 : 0),
    nightCompleted: stats.nightCompleted + (date.getHours() >= NIGHT_START_HOUR ? 1 : 0),
    weekendCompleted: stats.weekendCompleted + (date.getDay() === 0 || date.getDay() === 6 ? 1 : 0),
    bestStreak: Math.max(stats.bestStreak, task.streak || 0),
    chainedCompleted: stats.chainedCompleted + (task.chainedAfter ? 1 : 0),
    bonusCompleted: stats.bonusCompleted + (task.bonus ? 1 : 0),
  };
}

export { achievementById, achievementIsUnlocked, achievementProgressFromCompletion, announceAchievements, announceLevelUp, applyTimeBonus, awardSubtask, baseReward, buildRewardMessage, clawBackMilestone, computeReward, earnChest, grantMilestone, grantMilestones, grantXpAndCoins, openChest, reachedGoalCount, reachedWeeklyGoalCount, resetRewards, timeBonusEarned, trackAchievement, trackDailyGoal, updateStreak };
