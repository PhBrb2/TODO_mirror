import { CHEST_ITEM_ID, CHEST_PURCHASE_OPEN_MS, COMPANIONS, COMPANION_ITEM_ID, GROWTH, ICE_AGE_OPTIONS, LOOKS, LOOK_FREE_ITEM_PRICE, LOOK_PRICES, SEEDLING, SHOP_ITEMS, STREAK_FREEZE_GEM_COST, STREAK_REPAIR_COST, TREATS } from "./game-constants.js";
import { levelFromXp } from "./game-progression.js";
import { announceAchievements, earnChest, trackAchievement } from "./game-rewards.js";
import { repairableStreak, streakFreezeKeyFor } from "./game-schedule.js";
import { emitRender, emitToast, itemIsOwned, lookFits, normalizePlaced, saveState, state } from "./game-state.js";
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

function streakRepairPrice(streak) {
  const { base, perStreak, max } = STREAK_REPAIR_COST;
  return Math.min(max, base + perStreak * streak);
}

// Buys back a broken streak. What was completed since then counts on top.
function repairStreak(task, now = Date.now()) {
  const broken = repairableStreak(task, now);
  if (!broken) return { ok: false, reason: "too late" };
  const price = streakRepairPrice(broken.streak);
  if (state.coins < price) return { ok: false, reason: "coins" };
  state.coins -= price;
  state.achievements.stats.coinsSpent += price;
  task.streak += broken.streak;
  task.streakDayKeys = [...broken.dayKeys, ...task.streakDayKeys];
  // Protects the missed period like a freeze, or the streak would break again at once.
  task.streakFreezeKey = streakFreezeKeyFor(task, now);
  task.brokenStreak = null;
  announceAchievements(trackAchievement({ bestStreak: task.streak }));
  emitToast(`${ICONS.fire} Streak repaired ${ICONS.emDash} "${task.title}" is back at ${task.streak}`);
  saveState();
  emitRender();
  return { ok: true };
}

// Days for more than 24 hours; the options are whole days then.
function iceAgeDuration(hours) {
  return hours > 24 ? `${hours / 24} days` : `${hours}h`;
}

function buyIceAge(optionIndex) {
  const option = ICE_AGE_OPTIONS[optionIndex];
  if (!option) return { ok: false, reason: "unknown" };
  if (state.iceAgeUntil > Date.now()) return { ok: false, reason: "active" };
  if (state.gems < option.gems) return { ok: false, reason: "gems" };
  state.gems -= option.gems;
  state.iceAgeUntil = Date.now() + option.hours * 3600000;
  emitToast(`${ICONS.snowflake} Ice age started ${ICONS.emDash} all streaks protected for ${iceAgeDuration(option.hours)}`);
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
  if (GROWTH[id]) state.plants[id] = { at: Date.now(), tasks: state.achievements.stats.totalCompleted };
  state.achievements.stats.coinsSpent += item.costCoins;
  state.achievements.stats.itemsBought += 1;
  defaultPlaceItem(id);
  if (id === CHEST_ITEM_ID) earnChest(CHEST_PURCHASE_OPEN_MS);
  announceAchievements(trackAchievement({}));
  saveState();
  return { ok: true };
}

// How far a plant has grown, from SEEDLING to 1.
function plantGrowth(id) {
  const plant = state.plants[id];
  if (!plant) return SEEDLING;
  const days = Math.max(0, Date.now() - plant.at) / 86400000;
  const tasks = Math.max(0, state.achievements.stats.totalCompleted - plant.tasks);
  return Math.min(1, SEEDLING + (1 - SEEDLING) * (days / GROWTH[id].days + tasks / GROWTH[id].tasks));
}

function looksFor(itemId) {
  return LOOKS.filter((look) => lookFits(itemId, look));
}

function lookPrice(itemId, lookId) {
  const base = shopItemById(itemId).costCoins || LOOK_FREE_ITEM_PRICE;
  return Math.round((base * LOOK_PRICES[LOOKS.find((look) => look.id === lookId).kind]) / 10) * 10;
}

// The look an item wears, or null for the original one.
function currentLook(itemId) {
  return state.looks[itemId]?.used ?? null;
}

// null is the original look, which everyone has.
function lookIsOwned(itemId, lookId) {
  return lookId === null || Boolean(state.looks[itemId]?.owned.includes(lookId));
}

// Buys a look for an item and puts it on.
function buyLook(itemId, lookId) {
  if (!itemIsOwned(itemId) || !looksFor(itemId).some((look) => look.id === lookId)) return { ok: false, reason: "unknown" };
  if (lookIsOwned(itemId, lookId)) return { ok: false, reason: "owned" };
  const price = lookPrice(itemId, lookId);
  if (state.coins < price) return { ok: false, reason: "coins" };
  state.coins -= price;
  state.achievements.stats.coinsSpent += price;
  state.looks[itemId] = { used: lookId, owned: [...(state.looks[itemId]?.owned ?? []), lookId] };
  announceAchievements(trackAchievement({}));
  saveState();
  return { ok: true };
}

// Puts on a look that is already owned, as often as the player likes.
function wearLook(itemId, lookId) {
  if (!state.looks[itemId] || !lookIsOwned(itemId, lookId)) return { ok: false, reason: "not owned" };
  state.looks[itemId].used = lookId;
  saveState();
  return { ok: true };
}

// Cat or dog: which of them the companion is.
function setCompanion(id) {
  if (!COMPANIONS.some((c) => c.id === id) || state.companion === id) return;
  state.companion = id;
  saveState();
  emitRender();
}

// Name, emoji and trick of a treat, which depend on the companion.
function treatFor(treat) {
  return treat[state.companion];
}

function buyTreat(id) {
  const treat = TREATS.find((t) => t.id === id);
  if (!treat) return { ok: false, reason: "unknown" };
  if (!itemIsOwned(COMPANION_ITEM_ID)) return { ok: false, reason: "no pet" };
  if (state.coins < treat.costCoins) return { ok: false, reason: "coins" };
  state.coins -= treat.costCoins;
  state.achievements.stats.coinsSpent += treat.costCoins;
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

// Remembers where the room has put things, so that it need not think again next time.
function keepAutoSpots(layout, size) {
  if (!state.placedItems.some((p) => layout[p.itemId] && (!p.spot || (p.auto && p.auto !== size)))) return;
  state.placedItems = state.placedItems.map((p) => (layout[p.itemId] && (!p.spot || p.auto) ? normalizePlaced(p.itemId, layout[p.itemId], size) : p));
  saveState();
}

// Arranges the whole room anew, in another way each time. Returns a function that
// undoes it.
function rearrangeRoom() {
  const before = { placedItems: state.placedItems, roomSeed: state.roomSeed };
  // The first time shows the standard arrangement, unless the room has it already.
  if (state.placedItems.every((p) => !p.spot || p.auto)) state.roomSeed += 1;
  state.placedItems = state.placedItems.map((p) => normalizePlaced(p.itemId, null));
  saveState();
  emitRender();
  return () => {
    const bought = state.placedItems.filter((p) => !before.placedItems.some((b) => b.itemId === p.itemId));
    state.placedItems = [...before.placedItems, ...bought];
    state.roomSeed = before.roomSeed;
    saveState();
    emitRender();
  };
}

// The player moved or turned `itemId`. `layout` holds the current spot of every
// item in a room of that size. All others stay where the player sees them, until
// the room grows or something new makes another spot much better.
function moveRoomItem(itemId, layout, size) {
  if (!itemPlacement(itemId)) return { ok: false, reason: "not owned" };
  state.placedItems = state.placedItems.map((p) => {
    const spot = layout[p.itemId];
    if (!spot) return p;
    if (p.itemId === itemId) return normalizePlaced(itemId, spot);
    return p.spot && !p.auto ? p : normalizePlaced(p.itemId, spot, size);
  });
  announceAchievements(trackAchievement({ itemMoves: state.achievements.stats.itemMoves + 1 }));
  saveState();
  return { ok: true };
}

export { buyIceAge, buyLook, buyStreakFreeze, buyTreat, currentLook, defaultPlaceItem, iceAgeDuration, itemIsUnlockable, itemPlacement, keepAutoSpots, lookIsOwned, lookPrice, looksFor, moveRoomItem, plantGrowth, purchaseItem, rearrangeRoom, repairStreak, setCompanion, shopItemById, streakRepairPrice, treatFor, wearLook };
