// Treats for the cat or dog: cards in the shop, and a small bar in the room that opens
// when the pet is tapped.
import * as Game from "./game.js";
import { showToast } from "./app-ui.js";
import { applySheetHeightVh } from "./app-sheet.js";
import { ICONS } from "./game-icons.js";

const BAR_MS = 8000;
const MIN_ROOM_PX = 220; // less of the room than this would hide the trick
const SHEET_VH = 50;

const petInRoom = () => window.Room?.lastInstance?.pet ?? null;

// Why the pet can't have a treat right now, or null.
function treatProblem(treat) {
  if (!petInRoom()) return `${ICONS.couch} Turn on "Show room" in the settings first`;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return `${ICONS.paw} Treats need animations, which are turned off on this device`;
  if (window.Room.isExample()) return `${ICONS.couch} Go back to your own room in the settings first`;
  if (!petInRoom().hungry) return `${ICONS.paw} One treat at a time`;
  if (Game.state.coins < treat.costCoins) return "Not enough coins " + ICONS.brokenHeart;
  return null;
}

// Buys a treat, which the pet gets at once. Returns whether it did.
function giveTreat(treat) {
  const problem = treatProblem(treat);
  if (problem) {
    showToast(problem);
    return false;
  }
  if (!Game.buyTreat(treat.id).ok) return false;
  petInRoom().give(treat.id);
  Game.emitRender();
  return true;
}

function treatCard(treat, onGiven) {
  const { name, emoji, trick } = Game.treatFor(treat);
  const card = document.createElement("div");
  card.className = "shop-item";
  const add = (className, text) => {
    const el = document.createElement("div");
    el.className = className;
    el.textContent = text;
    card.appendChild(el);
  };
  add("item-emoji", emoji);
  add("item-name", name);
  add("item-cost", `${treat.costCoins} ${ICONS.coin}`);
  add("item-lock", trick);
  const give = document.createElement("button");
  give.type = "button";
  give.textContent = "Give";
  give.disabled = Game.state.coins < treat.costCoins;
  give.addEventListener("click", () => {
    if (!giveTreat(treat)) return;
    onGiven();
    // The trick is the point of it, so there must be enough room to see it.
    const view = document.getElementById("room-view");
    const top = document.querySelector(".daily-progress").getBoundingClientRect().bottom;
    if (view.clientHeight - top < MIN_ROOM_PX) applySheetHeightVh(SHEET_VH);
  });
  card.appendChild(give);
  return card;
}

let bar = null;
let barTimer = null;

function closeBar() {
  clearTimeout(barTimer);
  bar?.remove();
  bar = null;
}

function openBar() {
  closeBar();
  if (!Game.itemIsOwned(Game.COMPANION_ITEM_ID) || window.Room.isExample() || !petInRoom()?.hungry) return;
  bar = document.createElement("div");
  bar.className = "treat-bar";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Give a treat");
  for (const treat of Game.TREATS) {
    const { name, emoji } = Game.treatFor(treat);
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.treat = treat.id;
    button.setAttribute("aria-label", `${name}, ${treat.costCoins} coins`);
    button.classList.toggle("unaffordable", Game.state.coins < treat.costCoins);
    const icon = document.createElement("span");
    icon.textContent = emoji;
    const cost = document.createElement("small");
    cost.textContent = `${treat.costCoins} ${ICONS.coin}`;
    button.append(icon, cost);
    button.addEventListener("click", () => { if (giveTreat(treat)) closeBar(); });
    bar.appendChild(button);
  }
  document.getElementById("room-view").appendChild(bar);
  barTimer = setTimeout(closeBar, BAR_MS);
}

function initTreats() {
  window.addEventListener("pet-tapped", openBar);
}

export { initTreats, treatCard };
