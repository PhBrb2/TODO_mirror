import { BONUS_TASK_RATE, CUSTOM_REPEAT_DEFAULT_MS, MULTIPLIER_MAX, MULTIPLIER_MIN, STREAK_BONUS_MAX, STREAK_BONUS_PER_DAY, STREAK_BONUS_START_DAY } from "./game-constants.js";
import { emitRender, saveState, emitToast, state } from "./game-state.js";
import { nextRuleOccurrence, timeOfDayToMs } from "./game-rules.js";
import { ICONS } from "./game-icons.js";

function randomMultiplier() {
  return MULTIPLIER_MIN + Math.random() * (MULTIPLIER_MAX - MULTIPLIER_MIN);
}

function streakBonus(streak) {
  if (streak < STREAK_BONUS_START_DAY) return 1;
  const extraDays = streak - STREAK_BONUS_START_DAY + 1;
  return Math.min(
    STREAK_BONUS_MAX,
    1 + extraDays * STREAK_BONUS_PER_DAY
  );
}

function shiftedDate(ts) {
  const d = new Date(ts);
  d.setHours(d.getHours() - (state.dayStartHour ?? 0));
  return d;
}

function dayKey(ts) {
  const d = shiftedDate(ts);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function fiveMinKey(ts) {
  return `${dayKey(ts)}-${Math.floor(ts / 300000)}`;
}

const REPEAT_KEY_BUILDERS = {
  custom: (ts) => fiveMinKey(ts),
  weekly: (ts) => {
    const d = shiftedDate(ts);
    return `${d.getFullYear()}-W${isoWeek(d)}`;
  },
  monthly: (ts) => {
    const d = shiftedDate(ts);
    return `${d.getFullYear()}-${d.getMonth() + 1}`;
  },
};

function repeatKey(task, ts) {
  const builder = REPEAT_KEY_BUILDERS[task.repeat];
  return builder ? builder(ts) : dayKey(ts);
}

function isoWeek(d) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - dayNum + 3);
  const firstThursday = new Date(Date.UTC(date.getUTCFullYear(), 0, 4));
  const firstDayNum = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNum + 3);
  return 1 + Math.round((date - firstThursday) / 604800000);
}

function prevRepeatKey(task, ts) {
  if (task.repeat === "monthly") {
    const d = new Date(ts);
    d.setMonth(d.getMonth() - 1);
    return repeatKey(task, d.getTime());
  }
  if (task.repeat === "custom") {
    return fiveMinKey(ts - (task.repeatCustomMs || CUSTOM_REPEAT_DEFAULT_MS));
  }
  if (task.repeat === "weekly") {
    const d = new Date(ts);
    d.setDate(d.getDate() - 7);
    return repeatKey(task, d.getTime());
  }
  const d = new Date(ts);
  d.setDate(d.getDate() - 1);
  return dayKey(d.getTime());
}

function nextTimeOfDay(minutes) {
  const next = new Date();
  next.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1);
  return next.getTime();
}

function timeOfDayMs(repeatTime) {
  return Number.isFinite(repeatTime)
    ? (Math.floor(repeatTime / 60) * 3600000 + (repeatTime % 60) * 60000)
    : 0;
}

// Next occurrence strictly after fromMs. Callers pass the completion time
// for the reset check and "now" for deadline display.
function nextOccurrence(task, fromMs = Date.now()) {
  const repeat = task.repeat;
  if (repeat === "custom") {
    const interval = task.repeatCustomMs || CUSTOM_REPEAT_DEFAULT_MS;
    if (task.repeatAfterCompletion) return fromMs + interval;
    const anchor = task.createdAt || fromMs;
    const n = Math.floor((fromMs - anchor) / interval) + 1;
    return anchor + n * interval;
  }
  const base = Number.isFinite(fromMs) ? fromMs : Date.now();
  const d = new Date(base);
  const tod = timeOfDayMs(task.repeatTime);
  if (repeat === "daily") {
    d.setDate(d.getDate() + 1);
    d.setHours(0, 0, 0, 0);
    d.setTime(d.getTime() + tod);
    if (d.getTime() <= base) d.setTime(d.getTime() + 86400000);
    return d.getTime();
  }
  if (repeat === "weekly") {
    const weekdays = task.repeatWeekdays || [];
    for (let offset = 0; offset <= 7; offset++) {
      const candidate = new Date(base);
      candidate.setDate(candidate.getDate() + offset);
      if (!weekdays.includes(candidate.getDay())) continue;
      candidate.setHours(0, 0, 0, 0);
      candidate.setTime(candidate.getTime() + tod);
      if (candidate.getTime() > base) return candidate.getTime();
    }
    return Infinity;
  }
  if (repeat === "monthly") {
    for (let m = 1; m <= 2; m++) {
      const next = nthWeekdayOfMonth(d.getFullYear(), d.getMonth() + m, task.repeatMonthlyWeekday, task.repeatMonthlyFirst !== false);
      next.setHours(0, 0, 0, 0);
      next.setTime(next.getTime() + tod);
      if (next.getTime() > base) return next.getTime();
    }
    return Infinity;
  }
  return Infinity;
}

// Next deadline for the task: the deadline rule when set (offset rules are
// relative to the last completion), otherwise the repeat schedule.
function nextDeadlineFor(task, fromMs = Date.now()) {
  if (task.deadlineRule) {
    const base = task.deadlineRule.kind === "offset" ? (task.completedAt ?? fromMs) : fromMs;
    const at = nextRuleOccurrence(task.deadlineRule, base);
    if (at !== null) return at;
  }
  return nextOccurrence(task, fromMs);
}

// A task is ignored from its ignore-rule slot until the next reset
// (a reset also ends the ignore). With no upcoming reset, the ignore sticks.
function ignoreWindow(task, now = Date.now()) {
  const rule = task.ignoreRule;
  if (!rule || rule.kind !== "fixed" || !rule.slots.length) return null;
  let start = null;
  for (const slot of rule.slots) {
    const d = new Date(now);
    const back = (d.getDay() - slot.weekday + 7) % 7;
    let cand = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back).getTime() + timeOfDayToMs(slot.time);
    if (cand > now) cand -= 7 * 86400000;
    if (start === null || cand > start) start = cand;
  }
  if (start === null || now < start) return null;
  const resetAt = task.resetRule ? nextRuleOccurrence(task.resetRule, start) : nextOccurrence(task, start);
  if (resetAt === null || !Number.isFinite(resetAt)) return { start, end: Infinity };
  if (now >= resetAt) return null;
  return { start, end: resetAt };
}

function isIgnored(task, now = Date.now()) {
  return ignoreWindow(task, now) !== null;
}

// When a disabled (done recurring) or ignored task becomes actionable again:
// the next reset. null when that never happens (one-off/manual, no reset).
function enabledAtMs(task, now = Date.now()) {
  if (task.done && task.completedAt != null && task.repeat !== "none" && task.repeat !== "manual") {
    const r = task.resetRule ? nextRuleOccurrence(task.resetRule, task.completedAt) : nextOccurrence(task, task.completedAt);
    return r !== null && Number.isFinite(r) ? r : null;
  }
  const win = ignoreWindow(task, now);
  if (win && Number.isFinite(win.end)) return win.end;
  return null;
}

function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function nthWeekdayOfMonth(year, month, weekday, first) {
  if (weekday === null || weekday === undefined) {
    return new Date(year, month, 1);
  }
  if (first === false) {
    const lastDay = daysInMonth(year, month);
    const back = (new Date(year, month, lastDay).getDay() - weekday + 7) % 7;
    return new Date(year, month, lastDay - back);
  }
  const offset = (weekday - new Date(year, month, 1).getDay() + 7) % 7;
  return new Date(year, month, 1 + offset);
}

function streakHasFailed(task, now) {
  if (state.iceAgeUntil > now) return false;
  if (task.streak === 0 || task.streakDayKeys.length === 0) return false;
  const lastKey = task.streakDayKeys[task.streakDayKeys.length - 1];
  const currentKey = repeatKey(task, now);
  if (lastKey === currentKey) return false;
  const prevKey = prevRepeatKey(task, now);
  if (lastKey === prevKey) return false;
  if (task.streakFreezeKey === prevKey) return false;
  return true;
}

function checkRecurringTasks() {
  const now = Date.now();
  let changed = false;
  for (const task of state.tasks) {
    if (task.repeat === "none" || task.repeat === "manual") continue;
    if (task.done && task.completedAt !== null) {
      const resetAt = task.resetRule
        ? nextRuleOccurrence(task.resetRule, task.completedAt)
        : nextOccurrence(task, task.completedAt);
      if (resetAt !== null && resetAt <= now) {
        task.done = false;
        task.completedAt = null;
        for (const st of task.subtasks) {
          st.done = false;
          st.reward = null;
        }
        const next = nextDeadlineFor(task, now);
        task.deadline = next === null || next === Infinity ? task.deadline : next;
        const hadBonus = task.bonus;
        task.bonus = Math.random() < BONUS_TASK_RATE;
        if (task.bonus && !hadBonus) emitToast(`${ICONS.star} "${task.title}" has a bonus reward this time!`);
        if (hadBonus !== task.bonus) changed = true;
        changed = true;
      }
    } else if (task.deadline && task.deadline <= now && task.deadlineEnabled !== false) {
      // Not completed before the deadline: keep showing "overdue" until the
      // reset is due (the next reset slot after the deadline); only then roll
      // the deadline to the next occurrence after now.
      const resetAt = task.resetRule
        ? nextRuleOccurrence(task.resetRule, task.deadline)
        : nextOccurrence(task, task.deadline);
      if (resetAt !== null && Number.isFinite(resetAt) && resetAt <= now) {
        const next = nextDeadlineFor(task, now);
        if (next !== null && Number.isFinite(next) && next > task.deadline) {
          task.deadline = next;
          changed = true;
        }
      }
    }
    if (streakHasFailed(task, now)) {
      if (state.streakFreezes > 0) {
        state.streakFreezes -= 1;
        task.streakFreezeKey = prevRepeatKey(task, now);
        emitToast(`${ICONS.flag} Streak freeze used ${ICONS.emDash} "${task.title}" keeps its ${ICONS.fire} ${task.streak} streak`);
      } else {
        task.streak = 0;
        task.streakDayKeys = [];
      }
      changed = true;
    }
  }
  if (changed) { saveState(); emitRender(); }
}

function isoWeekKey(ts) {
  const d = shiftedDate(ts);
  return `${d.getFullYear()}-${isoWeek(d)}`;
}

export { checkRecurringTasks, dayKey, daysInMonth, enabledAtMs, fiveMinKey, ignoreWindow, isIgnored, isoWeek, isoWeekKey, nextDeadlineFor, nextOccurrence, nextTimeOfDay, nthWeekdayOfMonth, prevRepeatKey, randomMultiplier, repeatKey, streakBonus, streakHasFailed, timeOfDayMs };
