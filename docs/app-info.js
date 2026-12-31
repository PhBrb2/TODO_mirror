import { AppUI } from "./app-state.js";
import { ICONS } from "./game-icons.js";
import { estimateReward } from "./game-estimate.js";
import { rewardRate } from "./game-pace.js";
import { highlightRatingBreakdown } from "./game-tasks.js";

const INFO_SECTIONS = [
  {
    heading: ICONS.wave + " How to use",
    items: [
      "Tap the round + button to add a task (in a group's tab it goes into that group), then tap its checkbox to complete it " + ICONS.emDash + " confetti, coins and a short vibration reward you instantly.",
      "Tap the " + ICONS.pencil + " button at the top of the panel to show edit/delete buttons on every task; tap " + ICONS.pencil + " on a task to change its title, importance, fun flag, difficulty, repeat, deadline, notification or time limit. Deleting can be undone for a few seconds, and deleted tasks stay in the bin in the settings for 30 days. Groups can be renamed or deleted on their tabs. " + ICONS.noEntry + " Ignore on a repeating task skips it until it repeats, without a reward; its streak can still break. In edit mode, " + ICONS.info + " next to the task pencil shows roughly what it will pay and explains its Highlight score.",
      "Hold a task for about a second and drag it onto another task to chain them " + ICONS.brick + ". A chained task only unlocks after the one before it is done; tap the " + ICONS.link + " symbol to remove a link.",
      "Add subtasks below a task to break big tasks into small steps " + ICONS.emDash + " the task completes automatically when all subtasks are done.",
      "Tabs: Highlight shows the most relevant open tasks (importance counts double, and a task with some subtasks done gets 10 extra points); Todo holds normal tasks, Fun the fun ones (each costs 10 coins to create, or whatever you have if it is less, and pays a small reward). Outside Highlight, pinned tasks come first, then tasks sort by importance (highest first): open, then ignored open, then completed repeating, then completed one-off tasks.",
      "Drag the handle at the top of the panel to resize it. Top-right buttons: info (this page), shop, achievements, settings.",
    ],
  },
  {
    heading: ICONS.sparkles + " Features",
    items: [
      "Difficulty (too easy " + ICONS.arrowRight + " hard) sets the coin/XP reward; deadlines count down and turn red when overdue. An overdue task and its subtasks pay 25% less, however late it is.",
      () => "Coins, XP and gem chances adapt to your usual day, the average of your last 7 days: the more you usually complete, the less a single task pays, and the other way round. Harder tasks and subtasks count too. Your rewards right now: x" + rewardRate().toFixed(2) + ".",
      "Notify " + ICONS.bell + ": open the block in the task form and pick how many days/hours/minutes before the deadline you want a notification (Android app only). It is skipped if the task is done, deleted, ignored or has a new deadline by then; repeating tasks notify again for every new deadline.",
      "Time limit: the label is a toggle (off collapses the wheels and means no limit); set days/hours/minutes - the " + ICONS.play + " Start button on the task is always visible, finish within the limit for a bonus.",
      "Repeat: none, daily, weekly, monthly, custom interval, or a 5-minute test mode " + ICONS.emDash + " optionally at a fixed time of day ('due at 6pm') or an interval after completion. Repeating tasks pay 20% more XP (" + ICONS.repeat + " in the reward message). XP is shown there as " + ICONS.sparkles + ", in percent of your current level.",
      "Streaks " + ICONS.fire + " count consecutive on-time completions of repeating tasks. A streak freeze from the shop covers a missed one. A streak of 3 or more that broke can be bought back for 3 days: tap Repair on the task. Longer streaks cost more, up to 500 coins.",
      "Daily/weekly goal bars pay coin bonuses; 1 task before a goal the bar turns golden and sparkles along its length (it stays golden through the goal celebration); a sparkling checkbox marks bonus tasks with extra rewards; " + ICONS.bolt + " is a random 1-hour x1.5 boost after completions.",
      ICONS.chest + " Chests are earned with the first task of the day (buy the chest pedestal in the shop first) and open after a delay.",
      "Spend coins/gems in the shop on room items (sorted into categories, or everything you do not own yet, with what you can buy now first); your room grows with your level. New items find a nice place by themselves; you can still move them, or let the settings rearrange the whole room.",
      ICONS.paw + " Tap your cat or dog to pet it and to give it a treat for a few coins. Each treat comes with a trick of its own. The shop has them too.",
      "Give your room items another color or material: tap an item in the room and then " + ICONS.palette + " Customize, or use the button on its card under Owned in the shop. You can try every look before you pay for it, and switch between the looks you own for free.",
      "Settings: choose when your day starts (daily reset, streaks, first-task bonus), or reset your rewards and room items while keeping your tasks.",
    ],
  },
  {
    heading: ICONS.brain + " Why this helps you",
    items: [
      "Chains build habits: they turn 'do A, then B' into one routine (cue " + ICONS.arrowRight + " routine " + ICONS.arrowRight + " reward), so you decide the order once instead of every time.",
      "Streaks and goals use gentle loss aversion " + ICONS.emDash + " a missed day only resets the counter, never your earned progress.",
      "Random gems, chests and boosts are variable rewards " + ICONS.emDash + " the mechanism that keeps games engaging, pointed at your goals.",
      "Subtasks shrink the hardest part: starting. A tiny first step lowers the barrier to begin.",
      "Confetti, coins and vibration give immediate feedback, so finishing a task feels good right away.",
      "The Highlight tab picks a few tasks that fit your energy, saving the willpower of deciding what to do next.",
      "Deadlines create healthy urgency; low-importance tasks sink to the bottom of the list.",
      "Your room grows with levels and purchases " + ICONS.emDash + " visible proof of your progress.",
      "Transparency: these mechanics exist to help you finish what matters to you, not to keep you hooked. You can reset everything anytime.",
    ],
  },
];

function infoSectionNode(section) {
  const wrap = document.createElement("div");
  wrap.className = "info-section";
  const h = document.createElement("h3");
  h.textContent = section.heading;
  wrap.appendChild(h);
  if (section.intro) {
    const p = document.createElement("p");
    p.textContent = section.intro;
    wrap.appendChild(p);
  }
  const ul = document.createElement("ul");
  for (const item of section.items) {
    const li = document.createElement("li");
    li.textContent = typeof item === "function" ? item() : item;
    ul.appendChild(li);
  }
  wrap.appendChild(ul);
  return wrap;
}

function buildInfoContent() {
  const content = AppUI.els.infoContent;
  content.innerHTML = "";
  for (const section of INFO_SECTIONS) content.appendChild(infoSectionNode(section));
}

function initInfoOverlay() {
  const els = AppUI.els;
  const open = () => {
    buildInfoContent();
    els.infoOverlay.classList.remove("hidden");
  };
  const close = () => els.infoOverlay.classList.add("hidden");
  els.infoBtn.addEventListener("click", open);
  els.infoClose.addEventListener("click", close);
  els.infoOverlay.addEventListener("click", (e) => {
    if (e.target === els.infoOverlay) close();
  });
}

function formatScorePoints(points) {
  return points > 0 ? `+${points}` : String(points);
}

function rewardNumber(value) {
  return String(value < 10 ? Math.round(value * 10) / 10 : Math.round(value));
}

function rewardSummary({ coins, xp }) {
  return `${rewardNumber(coins)} ${ICONS.coin} + ${rewardNumber(xp)} XP`;
}

function totalNode(label, value) {
  const total = document.createElement("div");
  total.className = "highlight-score-total";
  const totalLabel = document.createElement("span");
  totalLabel.textContent = label;
  const totalValue = document.createElement("strong");
  totalValue.textContent = value;
  total.append(totalLabel, totalValue);
  return total;
}

function sectionHeading(text) {
  const heading = document.createElement("h3");
  heading.className = "task-info-heading";
  heading.textContent = text;
  return heading;
}

function hintNode(text) {
  const hint = document.createElement("p");
  hint.className = "highlight-score-hint";
  hint.textContent = text;
  return hint;
}

function rewardNodes(task) {
  // A completed task shows what it really paid, with its subtasks.
  if (task.done) {
    const paid = [task, ...task.subtasks].map((item) => item.reward).filter(Boolean);
    const sum = (key) => paid.reduce((total, reward) => total + (reward[key] || 0), 0);
    const gems = sum("gems");
    return [sectionHeading("Reward"), totalNode("Paid", rewardSummary({ coins: sum("coins"), xp: sum("xp") }) + (gems ? ` + ${gems} ${ICONS.gem}` : ""))];
  }
  const estimate = estimateReward(task);
  const steps = document.createElement("div");
  steps.className = "highlight-score-steps";
  for (const step of estimate.steps) {
    const value = step.times === undefined ? `+${rewardNumber(step.plus)}` : `${ICONS.times}${Number(step.times.toFixed(2))}`;
    steps.appendChild(infoStepNode(step, value, step.times < 1));
  }
  const nodes = [sectionHeading("Estimated reward"), steps, totalNode("If you complete it now", "≈ " + rewardSummary(estimate))];
  if (estimate.gems > 0) nodes.push(hintNode(`Gems are random: ${rewardNumber(estimate.gems)} ${ICONS.gem} on average.`));
  return nodes;
}

function infoStepNode(step, value, negative) {
  const row = document.createElement("div");
  row.className = "highlight-score-step";
  row.dataset.factor = step.id;
  const main = document.createElement("div");
  main.className = "highlight-score-step-main";
  const label = document.createElement("strong");
  label.textContent = step.label;
  const detail = document.createElement("span");
  detail.className = "highlight-score-step-detail";
  detail.textContent = step.detail;
  main.append(label, detail);
  const points = document.createElement("span");
  points.className = "highlight-score-step-points" + (negative ? " negative" : "");
  points.textContent = value;
  row.append(main, points);
  return row;
}

function buildTaskInfoContent(task, now = Date.now()) {
  const breakdown = highlightRatingBreakdown(task, now);
  const content = document.createElement("div");
  content.className = "highlight-score-content";
  const taskTitle = document.createElement("p");
  taskTitle.className = "highlight-score-task";
  taskTitle.textContent = task.title;
  const steps = document.createElement("div");
  steps.className = "highlight-score-steps";
  for (const step of breakdown.steps) steps.appendChild(infoStepNode(step, formatScorePoints(step.points), step.points < 0));
  content.append(
    taskTitle,
    ...rewardNodes(task),
    sectionHeading("Highlight score"),
    steps,
    totalNode("Total Highlight score", String(breakdown.score)),
    hintNode("Use the task " + ICONS.pencil + " to fine-tune importance, deadline, repeat, difficulty, or other factors."),
  );
  return content;
}

function openTaskInfo(task, trigger) {
  const overlay = document.createElement("div");
  overlay.className = "shop-overlay highlight-score-overlay";
  const panel = document.createElement("div");
  panel.className = "shop-panel highlight-score-panel";
  panel.role = "dialog";
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-labelledby", "highlight-score-title");
  const header = document.createElement("div");
  header.className = "shop-header";
  const heading = document.createElement("h2");
  heading.id = "highlight-score-title";
  heading.textContent = ICONS.info + " Task info";
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "highlight-score-close";
  closeBtn.setAttribute("aria-label", "Close task info");
  closeBtn.textContent = ICONS.x;
  header.append(heading, closeBtn);
  panel.append(header, buildTaskInfoContent(task));
  overlay.appendChild(panel);

  const close = () => {
    document.removeEventListener("keydown", onKey);
    overlay.remove();
    if (trigger && trigger.isConnected) trigger.focus();
  };
  const onKey = (event) => {
    if (event.key === "Escape") close();
  };
  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) close();
  });
  document.addEventListener("keydown", onKey);
  document.body.appendChild(overlay);
  closeBtn.focus();
  return overlay;
}

export { INFO_SECTIONS, buildTaskInfoContent, buildInfoContent, formatScorePoints, infoSectionNode, infoStepNode, initInfoOverlay, openTaskInfo };
