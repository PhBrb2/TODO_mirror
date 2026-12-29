import { AppUI } from "./app-state.js";
import { ICONS } from "./game-icons.js";
import { nextFirstTaskBonus } from "./game-progression.js";

const FLY_MS = 900;
const COLLAPSE_MS = 300;
const row = document.getElementById("first-task-hint");
const pill = row.firstElementChild;
let pending = false; // whether the bonus was still open at the last render

// A small pill above the list while the first task of the day is still open.
// Fun tasks do not count as the first task, so the Fun tab does not show it.
function renderFirstTaskHint() {
  const bonus = nextFirstTaskBonus();
  const wasVisible = !row.classList.contains("hidden");
  if (bonus) pill.textContent = `${ICONS.sunrise} +${bonus.coins} ${ICONS.coin} first task`;
  if (pending && !bonus && wasVisible) flyOff();
  row.classList.toggle("hidden", !bonus || AppUI.activeTab === "fun");
  pending = Boolean(bonus);
}

function flyOff() {
  const from = pill.getBoundingClientRect();
  const target = AppUI.els.coinBalanceEl.getBoundingClientRect();
  const flyer = pill.cloneNode(true);
  flyer.classList.add("flying");
  flyer.style.left = `${from.left}px`;
  flyer.style.top = `${from.top}px`;
  document.body.appendChild(flyer);
  const dx = target.left + target.width / 2 - (from.left + from.width / 2);
  const dy = target.top + target.height / 2 - (from.top + from.height / 2);
  flyer.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1, easing: "ease-out" },
      { transform: "translate(0, -10px) scale(1.18)", opacity: 1, offset: 0.3, easing: "ease-in" },
      { transform: `translate(${dx * 0.85}px, ${dy * 0.85}px) scale(0.5)`, opacity: 1, offset: 0.9 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0 },
    ],
    { duration: FLY_MS, fill: "forwards" }
  ).onfinish = () => flyer.remove();
  // The list glides up into the free space instead of jumping.
  const height = from.height + parseFloat(getComputedStyle(row).marginBottom);
  AppUI.els.listEl.animate(
    [{ transform: `translateY(${height}px)` }, { transform: "translateY(0)" }],
    { duration: COLLAPSE_MS, easing: "ease-out" }
  );
}

export { renderFirstTaskHint };
