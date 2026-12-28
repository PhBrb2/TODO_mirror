import { EFFORT, FUN_TASK_EFFORT } from "./game-constants.js";
import { state } from "./game-state.js";

// Rewards depend on how much the player usually gets done, because everyone cuts
// their work into tasks of a different size. "Effort" is how much work was
// completed on a day (see EFFORT); the usual day is its rolling average.

// Effort of a day with about 10 tasks of mixed difficulty: pays the listed rewards.
const REFERENCE_EFFORT = 80;
// 1 would pay everyone the same per day, 0 would not scale at all.
const SCALING = 0.8;
const RATE_MIN = 0.1;
const RATE_MAX = 2;
const USUAL_DAYS = 7;
// After a break the usual day is at least this share of the average over LONG_DAYS.
const LONG_DAYS = 28;
const LONG_SHARE = 1 / 3;

// Consecutive number of the player's day (which can start later than midnight).
function dayNumber(ts, startHour = state.dayStartHour ?? 0) {
  const d = new Date(ts);
  d.setHours(d.getHours() - startHour);
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

function dropOldDays(pace, today) {
  for (const day of Object.keys(pace.effort)) {
    if (Number(day) < today - LONG_DAYS) delete pace.effort[day];
  }
}

// `count` days of which `lastDay` is the last one.
function effortOfDays(lastDay, count) {
  let sum = 0;
  for (let day = lastDay - count + 1; day <= lastDay; day++) sum += state.pace.effort[day] || 0;
  return sum;
}

// The usual day as seen at the end of `lastDay`. Empty days count too.
function usualDayAt(lastDay) {
  if (state.pace.firstDay === null) return 0;
  const days = lastDay - state.pace.firstDay + 1;
  if (days <= 0) return 0;
  const recent = effortOfDays(lastDay, USUAL_DAYS);
  // Not a full week yet: halfway between the plain and the extrapolated average.
  if (days < USUAL_DAYS) return (recent / USUAL_DAYS + recent / days) / 2;
  const long = Math.min(days, LONG_DAYS);
  return Math.max(recent / USUAL_DAYS, (effortOfDays(lastDay, long) / long) * LONG_SHARE);
}

// What coins, XP and gem chances are multiplied with. Today only counts once it
// raises the average, so a quiet morning does not matter.
function rewardRate(now = Date.now()) {
  const today = dayNumber(now);
  const usual = Math.max(usualDayAt(today - 1), usualDayAt(today));
  if (usual <= 0) return RATE_MAX;
  return Math.min(RATE_MAX, Math.max(RATE_MIN, (REFERENCE_EFFORT / usual) ** SCALING));
}

function addEffort(effort, now = Date.now()) {
  const { pace } = state;
  const day = dayNumber(now);
  if (pace.firstDay === null) pace.firstDay = day;
  pace.effort[day] = (pace.effort[day] || 0) + effort;
  dropOldDays(pace, day);
  return { effort, effortDay: day };
}

function removeEffort({ effort, effortDay }) {
  const { pace } = state;
  if (!effort || !(effortDay in pace.effort)) return;
  pace.effort[effortDay] = Math.max(0, pace.effort[effortDay] - effort);
}

// Whole coins and XP to pay. The fractions are kept for the next reward, so that
// small rewards lose nothing to rounding.
function payOut(coins, xp) {
  const whole = (key, amount) => {
    const total = state.rewardCarry[key] + amount;
    const paid = Math.floor(total + 1e-9);
    state.rewardCarry[key] = Math.max(0, total - paid);
    return paid;
  };
  return { coins: whole("coins", coins), xp: whole("xp", xp) };
}

// Saves from before the scaling have no pace: take it from the completion log.
function paceFromLog(log, startHour) {
  const pace = { firstDay: null, effort: {} };
  for (const entry of log) {
    if (!entry.completedAt) continue;
    const day = dayNumber(entry.completedAt, startHour);
    pace.firstDay = pace.firstDay === null ? day : Math.min(pace.firstDay, day);
    pace.effort[day] = (pace.effort[day] || 0) + (EFFORT[entry.difficulty] ?? FUN_TASK_EFFORT);
  }
  return pace;
}

function migratePace(raw, log, startHour) {
  const effort = raw && typeof raw === "object" ? raw.effort : null;
  if (!effort || typeof effort !== "object") return paceFromLog(log, startHour);
  const pace = { firstDay: Number.isInteger(raw.firstDay) ? raw.firstDay : null, effort: {} };
  for (const [day, value] of Object.entries(effort)) {
    if (Number.isInteger(Number(day)) && Number.isFinite(value) && value > 0) pace.effort[day] = value;
  }
  return pace;
}

export { addEffort, dayNumber, migratePace, payOut, removeEffort, rewardRate };
