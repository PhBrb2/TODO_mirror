import { CHEST_ITEM_ID, CHEST_PURCHASE_OPEN_MS, ICE_AGE_OPTIONS, SHOP_ITEMS, STREAK_FREEZE_GEM_COST } from "./game-constants.js";
import { ITEMS } from "./room-layout.js";
import { levelFromXp } from "./game-progression.js";
import { announceAchievements, earnChest, trackAchievement } from "./game-rewards.js";
import { emitRender, emitToast, itemIsOwned, normalizePlaced, saveState, state } from "./game-state.js";
import { ICONS } from "./game-icons.js";

function shopItemById(id) {
  return SHOP_ITEMS.find((it) => it.id === id) || null;
}

function buyStreakFreeze() {
  if (state.gems < STREAK_FREEZE_GEM_COST) return { ok: false, reason: "gems" };
  state.gems -= STREAK_FREEZE_GEM_COST;
  state.streakFreezes += 1;
  emitToast(`${ICONS.flag} Streak freeze bought ${ICONS.emDash} ${state.streakFreezes} available`);
  saveState();
  emitRender();
  return { ok: true };
}

function buyIceAge(optionIndex) {
  const option = ICE_AGE_OPTIONS[optionIndex];
  if (!option) return { ok: false, reason: "unknown" };
  if (state.iceAgeUntil > Date.now()) return { ok: false, reason: "active" };
  if (state.gems < option.gems) return { ok: false, reason: "gems" };
  state.gems -= option.gems;
  state.iceAgeUntil = Date.now() + option.hours * 3600000;
  emitToast(`${ICONS.snowflake} Ice age started ${ICONS.emDash} all streaks protected for ${option.hours}h`);
  saveState();
  emitRender();
  return { ok: true };
}

function itemIsUnlockable(item) {
  return levelFromXp(state.xp) >= item.minLevel;
}

function purchaseItem(id) {
  const item = shopItemById(id);
  if (!item) return { ok: false, reason: "unknown" };
  if (itemIsOwned(id)) return { ok: false, reason: "owned" };
  if (!itemIsUnlockable(item)) return { ok: false, reason: "level" };
  if (state.coins < item.costCoins) return { ok: false, reason: "coins" };
  if (state.gems < item.costGems) return { ok: false, reason: "gems" };
  state.coins -= item.costCoins;
  state.gems -= item.costGems;
  state.ownedItems.push(id);
  state.achievements.stats.coinsSpent += item.costCoins;
  state.achievements.stats.itemsBought += 1;
  defaultPlaceItem(id);
  if (id === CHEST_ITEM_ID) earnChest(CHEST_PURCHASE_OPEN_MS);
  announceAchievements(trackAchievement({}));
  saveState();
  return { ok: true };
}

function itemPlacement(itemId) {
  return state.placedItems.find((p) => p.itemId === itemId) || null;
}

function defaultPlaceItem(id) {
  if (itemPlacement(id)) return;
  state.placedItems.push(normalizePlaced(id, null));
}

// The player moved or turned `itemId`. `layout` holds the current spot of every
// item in the room, so that all of them stay where the player sees them.
function moveRoomItem(itemId, layout) {
  if (!itemPlacement(itemId)) return { ok: false, reason: "not owned" };
  state.placedItems = state.placedItems.map((p) => {
    const spot = layout[p.itemId];
    if (!spot || (!p.spot && p.itemId !== itemId && ITEMS[p.itemId].spots.includes(spot))) return p;
    return normalizePlaced(p.itemId, spot);
  });
  announceAchievements(trackAchievement({ itemMoves: state.achievements.stats.itemMoves + 1 }));
  saveState();
  return { ok: true };
}

export { buyIceAge, buyStreakFreeze, defaultPlaceItem, itemIsUnlockable, itemPlacement, moveRoomItem, purchaseItem, shopItemById };
