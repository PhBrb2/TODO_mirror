import { BONUS_TASK_RATE, CUSTOM_REPEAT_DEFAULT_MS, MULTIPLIER_MAX, MULTIPLIER_MIN, STREAK_BONUS_MAX, STREAK_BONUS_PER_DAY, STREAK_BONUS_START_DAY, STREAK_REPAIR_MIN, STREAK_REPAIR_MS } from "./game-constants.js";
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

// Past its deadline. A repeating task whose deadline is switched off only shows
// when it resets.
function isOverdue(task, now = Date.now()) {
  if (!task.deadline || (task.deadlineEnabled === false && task.repeat !== "none")) return false;
  return task.deadline < now;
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

// A custom repeat has no calendar period, so its key holds the completion time.
function customKey(ts) {
  return `at-${ts}`;
}

// The time in a custom key. Saves from before 0.102.0 hold the number of a
// 5-minute slot instead ("2026-12-24-5933333"): take the end of that slot.
function customKeyTime(key) {
  const n = Number(key.split("-").pop());
  return key.startsWith("at-") ? n : (n + 1) * 300000 - 1;
}

const REPEAT_KEY_BUILDERS = {
  custom: (ts) => customKey(ts),
  weekly: (ts) => {
    const d = shiftedDate(ts);
    return `${isoWeekYear(d)}-W${isoWeek(d)}`;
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

// The year an ISO week belongs to: that of its Thursday. The days around New
// Year can belong to a week of the other year.
function isoWeekYear(d) {
  const dayNum = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - dayNum + 3).getFullYear();
}

// Key of the calendar period before the one of ts (not for custom repeats).
function prevRepeatKey(task, ts) {
  if (task.repeat === "monthly") {
    const d = shiftedDate(ts);
    // From the 1st: "one month before the 31st" would skip shorter months.
    const prev = new Date(d.getFullYear(), d.getMonth() - 1, 1);
    return `${prev.getFullYear()}-${prev.getMonth() + 1}`;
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

// A task is ignored from its ignore-rule slot, or from the tap on its ignore
// button (ignoredAt), until the next reset (a reset also ends the ignore).
// With no upcoming reset, the ignore sticks.
function ignoreWindow(task, now = Date.now()) {
  if (task.ignoredAt !== null && now >= task.ignoredAt) {
    const end = resetAfter(task, task.ignoredAt);
    if (now < end) return { start: task.ignoredAt, end };
  }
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

// When a task that was completed or ignored at ts opens again.
function resetAfter(task, ts) {
  const at = task.resetRule ? nextRuleOccurrence(task.resetRule, ts) : nextOccurrence(task, ts);
  return at === null ? Infinity : at;
}

// A custom repeat keeps its streak while the task is done, and for the one
// period after that in which it is open again.
function customStreakEnd(task) {
  const last = customKeyTime(task.streakDayKeys[task.streakDayKeys.length - 1]);
  const end = resetAfter(task, resetAfter(task, last));
  const frozenUntil = task.streakFreezeKey ? customKeyTime(task.streakFreezeKey) : 0;
  return Math.max(end, frozenUntil);
}

// What a streak freeze used now protects: the missed calendar period, or for a
// custom repeat the time until the current period ends.
function streakFreezeKeyFor(task, now) {
  return task.repeat === "custom" ? customKey(resetAfter(task, now)) : prevRepeatKey(task, now);
}

function streakHasFailed(task, now) {
  if (state.iceAgeUntil > now) return false;
  if (task.streak === 0 || task.streakDayKeys.length === 0) return false;
  if (task.repeat === "custom") return now >= customStreakEnd(task);
  const lastKey = task.streakDayKeys[task.streakDayKeys.length - 1];
  const currentKey = repeatKey(task, now);
  if (lastKey === currentKey) return false;
  const prevKey = prevRepeatKey(task, now);
  if (lastKey === prevKey) return false;
  if (task.streakFreezeKey === prevKey) return false;
  return true;
}

// Start of the calendar period `offset` periods after the one of ts (not for custom repeats).
function periodStart(task, ts, offset) {
  const d = shiftedDate(ts);
  const [y, m, day, h] = [d.getFullYear(), d.getMonth(), d.getDate(), state.dayStartHour ?? 0];
  if (task.repeat === "monthly") return new Date(y, m + offset, 1, h).getTime();
  if (task.repeat === "weekly") return new Date(y, m, day - ((d.getDay() + 6) % 7) + 7 * offset, h).getTime();
  return new Date(y, m, day + offset, h).getTime();
}

// When the streak is lost if the task is not completed again before that, or
// null without a streak. Ignores that a streak freeze may save it.
function streakEndsAt(task, now = Date.now()) {
  if (task.streak === 0 || task.streakDayKeys.length === 0) return null;
  const from = Math.max(now, state.iceAgeUntil);
  if (task.repeat === "custom") return Math.max(from, customStreakEnd(task));
  if (streakHasFailed(task, from)) return from;
  for (let i = 1; i <= 4; i++) {
    const start = periodStart(task, from, i);
    if (streakHasFailed(task, start)) return start;
  }
  return null;
}

// When a streak that has failed by now was lost. The app may have been closed
// since. Looks back only as far as a repair is possible.
function streakLostAt(task, now) {
  if (task.repeat === "custom") return Math.max(customStreakEnd(task), state.iceAgeUntil);
  let lostAt = now;
  for (let i = 0; lostAt > now - STREAK_REPAIR_MS; i--) {
    const start = periodStart(task, now, i);
    if (!streakHasFailed(task, start)) return state.iceAgeUntil > start ? state.iceAgeUntil : lostAt;
    lostAt = start;
  }
  return lostAt;
}

// The broken streak that can be bought back now, or null.
function repairableStreak(task, now = Date.now()) {
  return task.brokenStreak && now < task.brokenStreak.until ? task.brokenStreak : null;
}

// Ends a streak that has failed and keeps it for a repair (repairStreak in game-shop.js).
function breakStreak(task, now) {
  const until = streakLostAt(task, now) + STREAK_REPAIR_MS;
  // A short new streak must not replace a longer one that still waits for its repair.
  const waiting = repairableStreak(task, now);
  if (task.streak >= STREAK_REPAIR_MIN && until > now && !(waiting && waiting.streak > task.streak)) {
    task.brokenStreak = { streak: task.streak, dayKeys: task.streakDayKeys, until };
  }
  task.bestStreak = Math.max(task.bestStreak, task.streak);
  task.streak = 0;
  task.streakDayKeys = [];
}

function checkRecurringTasks() {
  const now = Date.now();
  let changed = false;
  for (const task of state.tasks) {
    if (task.repeat === "none" || task.repeat === "manual") continue;
    // The ignore button skips a round: it ends like that of a completed task.
    const closedAt = task.done ? task.completedAt : task.ignoredAt;
    if (closedAt !== null) {
      if (resetAfter(task, closedAt) <= now) {
        task.done = false;
        task.completedAt = null;
        task.ignoredAt = null;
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
        task.streakFreezeKey = streakFreezeKeyFor(task, now);
        emitToast(`${ICONS.flag} Streak freeze used ${ICONS.emDash} "${task.title}" keeps its ${ICONS.fire} ${task.streak} streak`);
      } else {
        breakStreak(task, now);
      }
      changed = true;
    }
    if (task.brokenStreak && !repairableStreak(task, now)) {
      task.brokenStreak = null;
      changed = true;
    }
  }
  if (changed) { saveState(); emitRender(); }
}

function isoWeekKey(ts) {
  const d = shiftedDate(ts);
  return `${isoWeekYear(d)}-${isoWeek(d)}`;
}

export { breakStreak, checkRecurringTasks, dayKey, daysInMonth, enabledAtMs, ignoreWindow, isIgnored, isOverdue, isoWeek, isoWeekKey, nextDeadlineFor, nextOccurrence, nextTimeOfDay, nthWeekdayOfMonth, prevRepeatKey, randomMultiplier, repairableStreak, repeatKey, streakBonus, streakEndsAt, streakFreezeKeyFor, streakHasFailed, timeOfDayMs };
