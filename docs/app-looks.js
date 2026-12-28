import * as Game from "./game.js";
import { AppUI } from "./app-state.js";
import { renderBalances } from "./app-ui.js";
import { applySheetHeightVh, currentSheetVh } from "./app-sheet.js";
import { ICONS } from "./game-icons.js";

// Panel to give a room item another look. A look is shown in the room before it is bought.

const RAINBOW = "linear-gradient(135deg, #e8727e, #f2a25c, #f2d265, #7cc98c, #6aa8ec, #a98be6)";

let shownItem = null;
let tried = null; // the look being tried on that is not bought yet

const room = () => window.Room?.lastInstance ?? null;

function canCustomize(itemId) {
  return room() !== null && !window.Room.isExample() && Game.itemIsOwned(itemId) && Game.looksFor(itemId).length > 0;
}

function swatchNode(look) {
  const id = look?.id ?? null;
  const owned = Game.lookIsOwned(shownItem, id);
  const node = document.createElement("button");
  node.type = "button";
  node.className = "look";
  node.dataset.look = id ?? "original";
  node.setAttribute("aria-pressed", String((tried ?? Game.currentLook(shownItem)) === id));
  const swatch = document.createElement("span");
  swatch.className = "look-swatch";
  if (!look) swatch.textContent = ICONS.returnArrow;
  else if (look.rainbow) swatch.style.background = RAINBOW;
  else {
    swatch.style.backgroundColor = "#" + look.color.toString(16).padStart(6, "0");
    if (look.kind !== "color") swatch.classList.add("look-" + look.id);
  }
  const name = document.createElement("span");
  name.className = "look-name";
  name.textContent = look?.name ?? "Original";
  const price = document.createElement("span");
  price.className = "look-price";
  price.textContent = owned ? ICONS.checkMark : `${Game.lookPrice(shownItem, id)} ${ICONS.coin}`;
  node.append(swatch, name, price);
  node.addEventListener("click", () => choose(id));
  return node;
}

// Looks that are owned are put on right away, the others only tried on.
function choose(lookId) {
  tried = Game.lookIsOwned(shownItem, lookId) ? null : lookId;
  window.Room.tryLook(shownItem, tried);
  if (tried === null && Game.currentLook(shownItem) !== lookId) Game.wearLook(shownItem, lookId);
  else renderPanel();
}

function buy() {
  const itemId = shownItem;
  if (!Game.buyLook(itemId, tried).ok) return;
  tried = null;
  window.Room.tryLook(itemId, null);
  renderPanel();
  renderBalances();
}

function renderPanel() {
  const { looksTitle, looksList, looksBuy } = AppUI.els;
  const item = Game.shopItemById(shownItem);
  looksTitle.textContent = `${item.emoji} ${item.name}`;
  const { scrollTop } = looksList;
  const focused = looksList.contains(document.activeElement) ? document.activeElement.dataset.look : null;
  looksList.replaceChildren(...[null, ...Game.looksFor(shownItem)].map(swatchNode));
  looksList.scrollTop = scrollTop;
  if (focused) looksList.querySelector(`[data-look="${focused}"]`)?.focus();
  const missing = tried === null ? 0 : Game.lookPrice(shownItem, tried) - Game.state.coins;
  looksBuy.disabled = tried === null || missing > 0;
  if (tried === null) looksBuy.textContent = "Tap a look to try it on";
  else if (missing > 0) looksBuy.textContent = `${missing} ${ICONS.coin} more needed`;
  else looksBuy.textContent = `Buy for ${Game.lookPrice(shownItem, tried)} ${ICONS.coin}`;
}

function openLooks(itemId) {
  if (!canCustomize(itemId)) return;
  if (tried !== null) window.Room.tryLook(shownItem, null);
  shownItem = itemId;
  tried = null;
  AppUI.els.looksPanel.classList.remove("hidden");
  AppUI.els.looksBtn.classList.add("hidden");
  renderPanel();
  room().setVisibleHeightRatio(1 - AppUI.els.looksPanel.offsetHeight / window.innerHeight);
  room().focusOn(itemId);
}

function closeLooks() {
  if (shownItem === null) return;
  shownItem = null;
  tried = null;
  window.Room.tryLook(null, null);
  AppUI.els.looksPanel.classList.add("hidden");
  applySheetHeightVh(currentSheetVh());
  room().focusOn(null);
  showButton();
}

// The button in the room, for the item that is selected there.
function showButton() {
  const selected = room()?.selectedItem ?? null;
  AppUI.els.looksBtn.classList.toggle("hidden", shownItem !== null || selected === null || !canCustomize(selected));
}

function initLooks() {
  const { els } = AppUI;
  document.getElementById("room-view").appendChild(els.looksBtn);
  els.looksBtn.addEventListener("click", () => openLooks(room().selectedItem));
  els.looksClose.addEventListener("click", closeLooks);
  els.looksBuy.addEventListener("click", buy);
  window.addEventListener("room-item-selected", () => {
    const selected = room()?.selectedItem ?? null;
    if (shownItem !== null && selected !== null && selected !== shownItem) openLooks(selected);
    showButton();
  });
  window.addEventListener("game-state-changed", () => {
    if (shownItem === null) showButton();
    else if (canCustomize(shownItem)) renderPanel();
    else closeLooks();
  });
}

export { canCustomize, closeLooks, initLooks, openLooks };
