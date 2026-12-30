import { BONUS_TASK_COINS, BONUS_TASK_GEMS, BOOST_MULT, COIN_REWARD, FUN_TASK_COINS, FUN_TASK_XP, GEM_BONUS_AMOUNT, GEM_CHANCE, GOAL_REWARD, MULTIPLIER_MAX, MULTIPLIER_MIN, OVERDUE_RATE, TIME_BONUS_COINS, WEEKLY_GOAL_REWARD, XP_REWARD } from "./game-constants.js";
import { rewardRate } from "./game-pace.js";
import { isBoostActive, nextFirstTaskBonus } from "./game-progression.js";
import { reachedGoalCount, reachedWeeklyGoalCount, repeatBonusXp, timeBonusEarned } from "./game-rewards.js";
import { dayKey, isOverdue, streakBonus } from "./game-schedule.js";
import { state } from "./game-state.js";

const AVERAGE_LUCK = (MULTIPLIER_MIN + MULTIPLIER_MAX) / 2;

// What completing the task now would pay on average, with the same rules as
// computeReward and completeTask. Each step either multiplies (`times`) or adds to
// (`plus`) the coins of the steps before it.
function estimateReward(task) {
  const steps = [];
  let coins = 0;
  let xp = 0;
  const plus = (id, label, detail, amount) => {
    if (!amount) return;
    coins += amount;
    steps.push({ id, label, detail, plus: amount });
  };
  const times = (id, label, detail, factor) => {
    if (factor === 1) return;
    coins *= factor;
    steps.push({ id, label, detail, times: factor });
  };
  const pace = rewardRate();
  const paceStep = () => times("pace", "Your usual day", "The more you usually do, the less one task pays", pace);

  if (task.fun) {
    plus("base", "Fun task", "Always the same", FUN_TASK_COINS);
    paceStep();
    return { coins, xp: FUN_TASK_XP * pace, gems: 0, steps };
  }

  const overdue = isOverdue(task) ? OVERDUE_RATE : 1;
  const rate = pace * overdue;
  const boost = isBoostActive() ? BOOST_MULT : 1;
  const base = COIN_REWARD[task.difficulty] || 0;
  steps.push({ id: "base", label: "Difficulty", detail: String(task.difficulty).replace("_", " "), plus: base });
  coins = base;
  if (base > 0) {
    times("streak", "Streak", `${task.streak} in a row`, task.streak > 0 ? streakBonus(task.streak) : 1);
    times("luck", "Luck", `Random, ${MULTIPLIER_MIN} to ${MULTIPLIER_MAX}`, AVERAGE_LUCK);
    times("boost", "Reward boost", "Active right now", boost);
  }
  if (task.bonus) plus("bonus", "Bonus task", "Random bonus task", BONUS_TASK_COINS);
  if (timeBonusEarned(task)) {
    plus("time", "Time limit", "If you finish before it runs out", TIME_BONUS_COINS[task.difficulty] || 0);
  }
  if (coins > 0) {
    paceStep();
    times("overdue", "Overdue", "Past its deadline", overdue);
  }
  xp += ((XP_REWARD[task.difficulty] || 0) + repeatBonusXp(task)) * rate;

  const open = task.subtasks.filter((st) => !st.done);
  xp += open.reduce((sum, st) => sum + (XP_REWARD[st.difficulty] || 0), 0) * rate;
  plus("subtasks", "Open subtasks", `${open.length} still to do, paid one by one`,
    open.reduce((sum, st) => sum + (COIN_REWARD[st.difficulty] || 0), 0) * AVERAGE_LUCK * boost * rate);

  const first = nextFirstTaskBonus();
  if (first) plus("first", "First task today", `Day ${first.streak} in a row`, first.coins);
  // The counts of yesterday are only cleared with the first task or the next check.
  const current = state.dailyKey === dayKey(Date.now());
  const today = current ? state.dailyCompleted : 0;
  if (reachedGoalCount(today + 1) > (current ? state.lastDailyMilestone : 0)) {
    plus("daily", "Daily goal", "This task reaches it", GOAL_REWARD);
  }
  if (reachedWeeklyGoalCount(state.weeklyCompleted + 1) > state.lastWeeklyMilestone) {
    plus("weekly", "Weekly goal", "This task reaches it", WEEKLY_GOAL_REWARD);
  }

  const gems = GEM_BONUS_AMOUNT * Math.min(1, (GEM_CHANCE[task.difficulty] || 0) * rate)
    + (task.bonus ? BONUS_TASK_GEMS * Math.min(1, rate) : 0)
    + (first ? GEM_BONUS_AMOUNT * first.gemChance : 0);
  return { coins, xp, gems, steps };
}

export { estimateReward };
