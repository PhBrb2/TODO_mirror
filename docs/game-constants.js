import { ICONS } from "./game-icons.js";

const VERSION = "0.134.0";
const STORAGE_KEY = "todo-mwe-state";

// Importance (priority) 0-10 stripe colors, bucketed onto the same palette as
// the difficulty stripe (the --diff-color values): 0-2 too_easy gray,
// 3-5 easy teal, 6-8 medium orange, 9-10 hard red. Shared by the app's task
// stripe (--imp-color) and the Android widget (impColor in the mirror payload /
// game-bundle), so both always show the same color.
const IMPORTANCE_COLORS = [
  "#b5b3c3", "#b5b3c3", "#b5b3c3",
  "#70c4ae", "#70c4ae", "#70c4ae",
  "#e9a470", "#e9a470", "#e9a470",
  "#e08e87", "#e08e87",
];

function importanceColor(importance) {
  const i = Number.isFinite(importance) ? Math.min(10, Math.max(0, Math.round(importance))) : 3;
  return IMPORTANCE_COLORS[i];
}

const REMINDER_HOUR = 20;

const BACKUP_REMINDER_MS = 30 * 86400000;
// How long tasks the user deleted stay in the bin.
const BIN_DAYS = 30;

const BACKUP_TASK_TITLE = "create a backup";

// schema 5: groups are a first-class state.groups collection, not tasks with
// list === "group"; the task "list" field is gone.
const SCHEMA_VERSION = 5;

// Share of the coins, XP and gem chance that an overdue task still pays, however late it is.
const OVERDUE_RATE = 0.75;

const TIME_BONUS_COINS = { too_easy: 0, easy: 5, medium: 10, hard: 20 };

// Coins and XP per task are for a usual day of about 10 tasks; game-pace.js scales them.
const COIN_REWARD = { too_easy: 0, easy: 10, medium: 25, hard: 50 };

const DAILY_GOALS = [5, 10, 15, 25];

const GOAL_REWARD = 15;

const GEM_CHANCE = { medium: 0.25, hard: 0.5 };

const GEM_BONUS_AMOUNT = 2;

const MULTIPLIER_MIN = 1;

const MULTIPLIER_MAX = 1.3;

const STREAK_BONUS_START_DAY = 3;

const STREAK_BONUS_PER_DAY = 0.1;

const STREAK_BONUS_MAX = 1.9;

const BONUS_TASK_RATE = 0.15;

const BONUS_TASK_COINS = 10;

const BONUS_TASK_GEMS = 1;

const WEEKLY_GOALS = [10, 20, 30, 50];

const WEEKLY_GOAL_REWARD = 25;

const FIRST_TASK_COINS_MULT = { day1_2: 1, day3_6: 2.5, day7: 3 };

const FIRST_TASK_GEM_CHANCE = { day1_2: 0, day3_6: 0.5, day7: 0.5 };

// When to suggest another difficulty for a repeating task, by its difficulty now:
// a lower one on this streak (the easier, the later), a higher one when it was done
// this often without ever having a good streak (the harder, the later).
const LOWER_AT_STREAK = { easy: 20, medium: 10, hard: 5 };
const RAISE_AT_DONE = { too_easy: 10, easy: 15, medium: 20 };
const GOOD_STREAK = 3;

const XP_REWARD = { too_easy: 1, easy: 3, medium: 8, hard: 17 };

// Share of its XP that a repeating task pays on top.
const REPEAT_XP_BONUS = 0.2;

// How much work a task is, to work out the usual day (game-pace.js).
const EFFORT = { too_easy: 1, easy: 5, medium: 12, hard: 25 };
const FUN_TASK_EFFORT = 5;

const CONFETTI_COUNT = { too_easy: 12, easy: 24, medium: 48, hard: 80 };

const XP_BASE_LEVEL = 100;

const CHEST_OPEN_MS = 12 * 60 * 60 * 1000;

const CHEST_PURCHASE_OPEN_MS = 60 * 1000;

const CHEST_COINS = [20, 30, 40];

const CHEST_GEMS = [1, 2];

const CHEST_XP = [10, 20];

const BOOST_MULT = 1.5;

const BOOST_DURATION_MS = 60 * 60 * 1000;

const BOOST_CHANCE_PER_COMPLETION = 0.1;

const BOOST_COOLDOWN_MS = 2 * 60 * 60 * 1000;

// The pets to choose from; the shop item is the same for all of them.
const COMPANION_ITEM_ID = "cat";
const COMPANIONS = [
  { id: "cat", name: "Cat", emoji: ICONS.cat },
  { id: "dog", name: "Dog", emoji: ICONS.dog },
];

// Treats for the companion, bought again and again. They are not part of the 100 days
// below. How they are eaten is in room-pet-treats.js, room-cat.js and room-dog.js.
const TREATS = [
  {
    id: "snack", costCoins: 15,
    cat: { name: "Fish cracker", emoji: ICONS.fish, trick: "Leaps and catches it" },
    dog: { name: "Dog biscuit", emoji: ICONS.biscuit, trick: "Balances it on the nose" },
  },
  {
    id: "bowl", costCoins: 30,
    cat: { name: "Bowl of cream", emoji: ICONS.milk, trick: "Laps it up and washes" },
    dog: { name: "Meatballs", emoji: ICONS.meatballs, trick: "Wolfs them down" },
  },
  {
    id: "special", costCoins: 50,
    cat: { name: "Catnip", emoji: ICONS.herb, trick: "Goes completely wild" },
    dog: { name: "Sausage", emoji: ICONS.sausage, trick: "Shows its best tricks" },
  },
];

// Looks, sizes and favourite places of the items are defined in room-models.js,
// room-layout.js and room-arrange.js.
// Prices and XP are tuned together: with 10 mixed tasks a day, half of them repeating
// daily and missed on 1 day in 10, the coins for everything and the level for the last
// item both take about 100 days (the level a little less, with REPEAT_XP_BONUS).
const SHOP_ITEMS = [
  { id: "plant",       name: "Corner Plant",     emoji: ICONS.plant, costCoins: 100, costGems: 0, minLevel: 1, category: "plants" },
  { id: "mug",         name: "Coffee Mug",       emoji: ICONS.coffee, costCoins: 120, costGems: 0, minLevel: 1, category: "cozy" },
  { id: "poster",      name: "Done Poster",      emoji: ICONS.checkeredFlag, costCoins: 120, costGems: 0, minLevel: 1, category: "decor" },
  { id: "chair",       name: "Desk Chair",       emoji: ICONS.chair, costCoins: 140, costGems: 0, minLevel: 1, category: "furniture" },
  { id: "pedestal",    name: "Chest Pedestal",   emoji: ICONS.chest, costCoins: 150, costGems: 0, minLevel: 1, category: "furniture" },
  { id: "cactus",      name: "Cactus",           emoji: ICONS.cactus, costCoins: 160, costGems: 0, minLevel: 1, category: "plants" },
  { id: "doormat",     name: "Paw Doormat",      emoji: ICONS.paw, costCoins: 160, costGems: 0, minLevel: 1, category: "cozy" },
  { id: "fern",        name: "Leafy Plant",      emoji: ICONS.herb, costCoins: 180, costGems: 0, minLevel: 1, category: "plants" },
  { id: "table",       name: "Coffee Table",     emoji: ICONS.couch, costCoins: 300, costGems: 0, minLevel: 1, category: "furniture" },
  { id: "desk",        name: "Work Desk",        emoji: ICONS.desk, costCoins: 360, costGems: 0, minLevel: 1, category: "furniture" },
  { id: "books",       name: "Book Stack",       emoji: ICONS.books, costCoins: 180, costGems: 0, minLevel: 2, category: "decor" },
  { id: "lamp",        name: "Table Lamp",       emoji: ICONS.bulb, costCoins: 200, costGems: 0, minLevel: 2, category: "lights" },
  { id: "nightstand",  name: "Nightstand",       emoji: ICONS.drawer, costCoins: 220, costGems: 0, minLevel: 2, category: "furniture" },
  { id: "boba",        name: "Boba Plushie",     emoji: ICONS.boba, costCoins: 240, costGems: 0, minLevel: 2, category: "cozy" },
  { id: "dresser",     name: "Drawer Cabinet",   emoji: ICONS.drawer, costCoins: 260, costGems: 0, minLevel: 2, category: "furniture" },
  { id: "clock",       name: "Wall Clock",       emoji: ICONS.clock, costCoins: 280, costGems: 0, minLevel: 2, category: "decor" },
  { id: "bed",         name: "Cozy Bed",         emoji: ICONS.bed, costCoins: 0, costGems: 0, minLevel: 1, category: "furniture" },
  { id: "desklamp",    name: "Desk Lamp",        emoji: ICONS.flashlight, costCoins: 220, costGems: 0, minLevel: 3, category: "lights" },
  { id: "pinboard",    name: "Pinboard",         emoji: ICONS.pin, costCoins: 240, costGems: 0, minLevel: 3, category: "decor" },
  { id: "rug",         name: "Checkered Rug",    emoji: ICONS.rug, costCoins: 320, costGems: 0, minLevel: 3, category: "cozy" },
  { id: "beanbag",     name: "Bean Bag",         emoji: ICONS.beanbag, costCoins: 360, costGems: 0, minLevel: 3, category: "furniture" },
  { id: "headphones",  name: "Headphones",       emoji: ICONS.headphones, costCoins: 400, costGems: 0, minLevel: 3, category: "tech" },
  { id: "shelves",     name: "Wall Shelves",     emoji: ICONS.shelf, costCoins: 440, costGems: 0, minLevel: 3, category: "furniture" },
  { id: "laptop",      name: "Laptop",           emoji: ICONS.laptop, costCoins: 560, costGems: 0, minLevel: 3, category: "tech" },
  { id: "cat",         name: "Companion",       emoji: ICONS.cat, costCoins: 800, costGems: 5, minLevel: 3, category: "pets" },
  { id: "bookcrate",   name: "Crate of Books",   emoji: ICONS.crate, costCoins: 240, costGems: 0, minLevel: 4, category: "decor" },
  { id: "lantern",     name: "Lantern",          emoji: ICONS.lantern, costCoins: 300, costGems: 0, minLevel: 4, category: "lights" },
  { id: "roundrug",    name: "Round Rug",        emoji: ICONS.roundrug, costCoins: 360, costGems: 0, minLevel: 4, category: "cozy" },
  { id: "bookcase",    name: "Bookcase",         emoji: ICONS.library, costCoins: 640, costGems: 0, minLevel: 4, category: "furniture" },
  { id: "pencilcup",   name: "Pencil Cup",      emoji: ICONS.pencils, costCoins: 140, costGems: 0, minLevel: 1, category: "decor" },
  { id: "cushions",    name: "Floor Cushions",  emoji: ICONS.cushion, costCoins: 180, costGems: 0, minLevel: 4, category: "cozy" },
  { id: "gift",        name: "Gift Box",        emoji: ICONS.gift, costCoins: 180, costGems: 0, minLevel: 2, category: "decor" },
  { id: "flowervase",  name: "Flower Vase",     emoji: ICONS.flowers, costCoins: 200, costGems: 0, minLevel: 2, category: "plants" },
  { id: "slippers",    name: "Bunny Slippers",  emoji: ICONS.slippers, costCoins: 220, costGems: 0, minLevel: 3, category: "cozy" },
  { id: "teddy",       name: "Teddy Bear",      emoji: ICONS.bear, costCoins: 280, costGems: 0, minLevel: 3, category: "cozy" },
  { id: "cake",        name: "Strawberry Cake", emoji: ICONS.cake, costCoins: 260, costGems: 0, minLevel: 4, category: "cozy" },
  { id: "photogarland", name: "Photo Garland",   emoji: ICONS.camera, costCoins: 320, costGems: 0, minLevel: 4, category: "decor" },
  { id: "mushroomlamp", name: "Mushroom Lamp",   emoji: ICONS.mushroom, costCoins: 300, costGems: 0, minLevel: 5, category: "lights" },
  { id: "candles",     name: "Candle Tray",     emoji: ICONS.candle, costCoins: 300, costGems: 0, minLevel: 5, category: "lights" },
  { id: "pouf",        name: "Round Pouf",      emoji: ICONS.pouf, costCoins: 300, costGems: 0, minLevel: 5, category: "furniture" },
  { id: "teaset",      name: "Tea Set",         emoji: ICONS.teapot, costCoins: 320, costGems: 0, minLevel: 5, category: "cozy" },
  { id: "coatrack",    name: "Coat Rack",       emoji: ICONS.coat, costCoins: 340, costGems: 0, minLevel: 6, category: "furniture" },
  { id: "radio",       name: "Retro Radio",     emoji: ICONS.radio, costCoins: 380, costGems: 0, minLevel: 6, category: "tech" },
  { id: "floorlamp",   name: "Arc Floor Lamp",  emoji: ICONS.bulb, costCoins: 440, costGems: 0, minLevel: 6, category: "lights" },
  { id: "armchair",    name: "Wing Armchair",   emoji: ICONS.armchair, costCoins: 560, costGems: 0, minLevel: 7, category: "furniture" },
  { id: "toytrain",    name: "Toy Train",       emoji: ICONS.train, costCoins: 600, costGems: 0, minLevel: 9, category: "tech" },
  { id: "retrotv",     name: "Retro TV",        emoji: ICONS.tv, costCoins: 640, costGems: 0, minLevel: 8, category: "tech" },
  { id: "aquarium",    name: "Little Aquarium", emoji: ICONS.fish, costCoins: 700, costGems: 0, minLevel: 8, category: "pets" },
  { id: "bunny",       name: "Bunny",           emoji: ICONS.bunny, costCoins: 800, costGems: 5, minLevel: 8, category: "pets" },
  { id: "readingtent", name: "Reading Tent",    emoji: ICONS.tent, costCoins: 760, costGems: 0, minLevel: 9, category: "furniture" },
  { id: "arcade",      name: "Arcade Machine",  emoji: ICONS.arcade, costCoins: 900, costGems: 0, minLevel: 9, category: "tech" },
  { id: "fan",          name: "Fan",             emoji: ICONS.fan, costCoins: 400, costGems: 0, minLevel: 6, category: "tech" },
  { id: "hamster",      name: "Pet Hamster",     emoji: ICONS.hamster, costCoins: 840, costGems: 5, minLevel: 8, category: "pets" },
  { id: "fireplace",   name: "Fireplace",       emoji: ICONS.fire, costCoins: 1000, costGems: 0, minLevel: 10, category: "lights" },
  { id: "ivy",           name: "Climbing Ivy",      emoji: ICONS.ivy, costCoins: 240, costGems: 0, minLevel: 2, category: "plants" },
  { id: "snowglobe",     name: "Snow Globe",        emoji: ICONS.snowglobe, costCoins: 300, costGems: 0, minLevel: 3, category: "decor" },
  { id: "dogbed",        name: "Pet Bed",           emoji: ICONS.bone, costCoins: 280, costGems: 0, minLevel: 3, category: "pets" },
  { id: "birdfeeder",    name: "Bird Feeder",       emoji: ICONS.bird, costCoins: 360, costGems: 0, minLevel: 4, category: "pets" },
  { id: "fireflyjar",    name: "Firefly Jar",       emoji: ICONS.firefly, costCoins: 340, costGems: 0, minLevel: 4, category: "lights" },
  { id: "shipbottle",    name: "Ship in a Bottle",  emoji: ICONS.ship, costCoins: 400, costGems: 0, minLevel: 5, category: "decor" },
  { id: "cattree",       name: "Cat Tree",          emoji: ICONS.cattree, costCoins: 520, costGems: 0, minLevel: 7, category: "pets" },
  { id: "recordplayer",  name: "Record Player",     emoji: ICONS.record, costCoins: 520, costGems: 0, minLevel: 7, category: "tech" },
  { id: "cuckooclock",   name: "Cuckoo Clock",      emoji: ICONS.cuckoo, costCoins: 560, costGems: 0, minLevel: 7, category: "decor" },
  { id: "vacuum",        name: "Robot Vacuum",      emoji: ICONS.vacuum, costCoins: 760, costGems: 3, minLevel: 8, category: "tech" },
  { id: "popcorn",       name: "Popcorn Cart",      emoji: ICONS.popcorn, costCoins: 640, costGems: 0, minLevel: 9, category: "tech" },
  { id: "telescope",     name: "Telescope",         emoji: ICONS.telescope, costCoins: 800, costGems: 0, minLevel: 10, category: "tech" },
  { id: "fountain",      name: "Indoor Fountain",   emoji: ICONS.fountain, costCoins: 900, costGems: 0, minLevel: 11, category: "decor" },
  { id: "flowerbasket",  name: "Flower Basket",     emoji: ICONS.bouquet, costCoins: 180, costGems: 0, minLevel: 2, category: "plants" },
  { id: "cardboardbox",  name: "Cardboard Box",     emoji: ICONS.box, costCoins: 120, costGems: 0, minLevel: 2, category: "pets" },
  { id: "pancakes",      name: "Pancake Stack",     emoji: ICONS.pancakes, costCoins: 160, costGems: 0, minLevel: 2, category: "cozy" },
  { id: "donuts",        name: "Plate of Donuts",   emoji: ICONS.donut, costCoins: 160, costGems: 0, minLevel: 3, category: "cozy" },
  { id: "skateboard",    name: "Skateboard",        emoji: ICONS.skateboard, costCoins: 240, costGems: 0, minLevel: 3, category: "tech" },
  { id: "fruitbasket",   name: "Fruit Basket",      emoji: ICONS.fruit, costCoins: 200, costGems: 0, minLevel: 3, category: "cozy" },
  { id: "ramen",         name: "Bowl of Ramen",     emoji: ICONS.ramen, costCoins: 180, costGems: 0, minLevel: 4, category: "cozy" },
  { id: "pumpkin",       name: "Pumpkin Lantern",   emoji: ICONS.pumpkin, costCoins: 260, costGems: 0, minLevel: 4, category: "lights" },
  { id: "penguin",       name: "Penguin Plushie",   emoji: ICONS.penguin, costCoins: 300, costGems: 0, minLevel: 4, category: "cozy" },
  { id: "fox",           name: "Fox Plushie",       emoji: ICONS.fox, costCoins: 300, costGems: 0, minLevel: 5, category: "cozy" },
  { id: "wreath",        name: "Berry Wreath",      emoji: ICONS.wreath, costCoins: 280, costGems: 0, minLevel: 5, category: "decor" },
  { id: "snowman",       name: "Plush Snowman",     emoji: ICONS.snowman, costCoins: 340, costGems: 0, minLevel: 5, category: "decor" },
  { id: "coffeemachine", name: "Coffee Machine",    emoji: ICONS.espresso, costCoins: 440, costGems: 0, minLevel: 5, category: "tech" },
  { id: "nutcracker",    name: "Nutcracker",        emoji: ICONS.soldier, costCoins: 360, costGems: 0, minLevel: 6, category: "decor" },
  { id: "sofa",          name: "Cozy Sofa",         emoji: ICONS.couch, costCoins: 600, costGems: 0, minLevel: 6, category: "furniture" },
  { id: "trophy",        name: "Golden Trophy",     emoji: ICONS.trophy, costCoins: 500, costGems: 0, minLevel: 7, category: "decor" },
  { id: "christmastree", name: "Christmas Tree",    emoji: ICONS.christmasTree, costCoins: 700, costGems: 0, minLevel: 7, category: "lights" },
  { id: "basketball",    name: "Basketball Game",   emoji: ICONS.basketball, costCoins: 760, costGems: 0, minLevel: 9, category: "tech" },
  { id: "pinball",       name: "Pinball Machine",   emoji: ICONS.pinball, costCoins: 900, costGems: 0, minLevel: 10, category: "tech" },
  { id: "clawmachine",   name: "Claw Machine",      emoji: ICONS.claw, costCoins: 960, costGems: 0, minLevel: 10, category: "tech" },
];

// Looks to buy for items the player owns. The original look is free. What part of an item
// they change is defined in room-looks.js. kind: see LOOK_PRICES. For materials,
// soft: only for soft items, hard: only for the others (LOOK_SOFT_ITEMS).
const LOOKS = [
  { id: "rose",      name: "Rose",      kind: "color", color: 0xe8879f },
  { id: "red",       name: "Cherry",    kind: "color", color: 0xc94a50 },
  { id: "orange",    name: "Apricot",   kind: "color", color: 0xf0a062 },
  { id: "yellow",    name: "Honey",     kind: "color", color: 0xf0c850 },
  { id: "mint",      name: "Mint",      kind: "color", color: 0x7fcfae },
  { id: "green",     name: "Forest",    kind: "color", color: 0x4f8a5b },
  { id: "blue",      name: "Sky",       kind: "color", color: 0x5a9cf2 },
  { id: "lavender",  name: "Lavender",  kind: "color", color: 0xa88fe0 },
  { id: "white",     name: "Snow",      kind: "color", color: 0xeeebe8 },
  { id: "black",     name: "Charcoal",  kind: "color", color: 0x4a4b58 },
  { id: "walnut",    name: "Walnut",    kind: "material", hard: true, color: 0x7a4a30, texture: "wood", rough: 0.5 },
  { id: "porcelain", name: "Porcelain", kind: "material", hard: true, color: 0xe3edf5, texture: "none", rough: 0.12 },
  { id: "knit",      name: "Knitted",   kind: "material", soft: true, color: 0xe6cfae, texture: "knit", rough: 1 },
  { id: "silk",      name: "Silk",      kind: "material", soft: true, color: 0xd9a0b4, texture: "none", rough: 0.28 },
  { id: "rainbow",   name: "Rainbow",   kind: "rainbow", color: 0xf2d265, rainbow: true },
  { id: "gold",      name: "Gold",      kind: "gold", color: 0xf2b83a, texture: "none", rough: 0.2, glow: 0.12, glitter: true },
];
// Share of the item's own price that a look costs. Looks are extra: the 100 days
// above are for the items alone.
const LOOK_PRICES = { color: 0.3, material: 0.6, rainbow: 1, gold: 1.5 };
const LOOK_FREE_ITEM_PRICE = 360; // stands in for the price of an item that is free
const LOOK_SOFT_ITEMS = [
  "chair", "doormat", "lamp", "boba", "bed", "rug", "beanbag", "roundrug", "cushions", "slippers", "teddy", "pouf", "coatrack",
  "floorlamp", "armchair", "bunny", "readingtent", "dogbed", "cattree", "penguin", "fox", "wreath", "snowman", "sofa", "christmastree",
];

// How the shop is divided. Every item belongs to one category.
const SHOP_CATEGORIES = [
  { id: "furniture", name: "Furniture", emoji: ICONS.couch },
  { id: "lights", name: "Lights", emoji: ICONS.bulb },
  { id: "plants", name: "Plants", emoji: ICONS.plant },
  { id: "pets", name: "Pets", emoji: ICONS.paw },
  { id: "tech", name: "Tech & toys", emoji: ICONS.arcade },
  { id: "cozy", name: "Cozy", emoji: ICONS.teapot },
  { id: "decor", name: "Decor", emoji: ICONS.picture },
];

const CHEST_ITEM_ID = "pedestal";
// Everyone has these from the start.
const STARTER_ITEMS = ["bed"];

// Plants that grow over time, faster with every completed task: fully grown after
// this many days alone, or this many tasks alone.
const GROWTH = { ivy: { days: 45, tasks: 90 } };
const SEEDLING = 0.16;

// 2: free spots on the floor, on furniture and on the walls (1: slab cells)
const PLACEMENT_VERSION = 2;

const DIFFICULTY_ORDER = ["too_easy", "easy", "medium", "hard"];
const DIFFICULTY_LABELS = { too_easy: "Too easy", easy: "Easy", medium: "Medium", hard: "Hard" };

const REPEAT_VALUES = ["none", "daily", "weekly", "monthly", "custom", "manual"];

const CUSTOM_REPEAT_DEFAULT_MS = 86400000;

// Paid once when a task becomes a fun task; with fewer coins, whatever is there.
const FUN_TASK_COST = 10;

const FUN_TASK_COINS = 5;

const FUN_TASK_XP = 3;

const HIGHLIGHT_COUNT = 6;

const STREAK_FREEZE_GEM_COST = 2;

// A broken streak can be bought back with coins for a while. Longer streaks cost more,
// about what the lost streak bonus on a hard task is worth, so it never pays to miss a day.
const STREAK_REPAIR_MIN = 3; // shorter ones are quicker to rebuild
const STREAK_REPAIR_MS = 3 * 86400000;
const STREAK_REPAIR_COST = { base: 100, perStreak: 15, max: 500 };

const ICE_AGE_OPTIONS = [
  { hours: 24, gems: 3 },
  { hours: 72, gems: 6 },
  { hours: 168, gems: 10 },
];

const ACHIEVEMENTS = [
  { id: "first_step",  name: "First Step",      emoji: ICONS.checkeredFlag, hint: "Complete your first task",           goal: 1 },
  { id: "task_master", name: "Task Master",     emoji: ICONS.scroll, hint: "Complete 25 tasks",                   goal: 25 },
  { id: "streak_3",    name: "On Fire",         emoji: ICONS.fire, hint: "Reach a 3-day streak on a task",      goal: 3 },
  { id: "early_bird",  name: "Early Bird",      emoji: ICONS.calendar, hint: "Complete 5 tasks before noon",         goal: 5 },
  { id: "night_owl",   name: "Night Owl",       emoji: ICONS.moon, hint: "Complete 5 tasks after 8 PM",          goal: 5 },
  { id: "collector",   name: "Collector",       emoji: ICONS.castle, hint: "Own 9 room items",                goal: 9 },
  { id: "redecorator", name: "Redecorator",     emoji: ICONS.brick, hint: "Move or rotate room items 10 times",  goal: 10 },
  { id: "fun_lover",   name: "Fun Lover",       emoji: ICONS.party, hint: "Complete 10 fun tasks",               goal: 10 },
  { id: "weekend_warrior", name: "Weekend Warrior", emoji: ICONS.beach, hint: "Complete 5 tasks on weekends",     goal: 5 },
  { id: "marathon",    name: "Marathon",         emoji: ICONS.running, hint: "Complete 100 tasks",                 goal: 100 },
  { id: "chain_gang",  name: "Chain Gang",       emoji: ICONS.brick, hint: "Complete 5 chained tasks",           goal: 5 },
  { id: "bonus_hunter", name: "Bonus Hunter",     emoji: ICONS.star, hint: "Complete 5 bonus tasks",              goal: 5 },
  { id: "chests_opened", name: "Treasure Hunter", emoji: ICONS.chest, hint: "Open 5 chests",                     goal: 5 },
  { id: "goal_getter", name: "Goal Getter",      emoji: ICONS.trophy, hint: "Reach 5 daily goals",                 goal: 5 },
  { id: "big_spender", name: "Big Spender",       emoji: ICONS.coin, hint: "Spend 500 coins in the shop",         goal: 500 },
  { id: "decorator",   name: "Decorator",        emoji: ICONS.herb, hint: "Buy your first room item",            goal: 1 },
];
const MORNING_END_HOUR = 12;

const NIGHT_START_HOUR = 20;

export { ACHIEVEMENTS, BACKUP_REMINDER_MS, BACKUP_TASK_TITLE, BIN_DAYS, BONUS_TASK_COINS, BONUS_TASK_GEMS, BONUS_TASK_RATE, BOOST_CHANCE_PER_COMPLETION, BOOST_COOLDOWN_MS, BOOST_DURATION_MS, BOOST_MULT, CHEST_COINS, CHEST_GEMS, CHEST_ITEM_ID, CHEST_OPEN_MS, CHEST_PURCHASE_OPEN_MS, CHEST_XP, COIN_REWARD, COMPANIONS, COMPANION_ITEM_ID, CONFETTI_COUNT, CUSTOM_REPEAT_DEFAULT_MS, DAILY_GOALS, DIFFICULTY_LABELS, DIFFICULTY_ORDER, EFFORT, FIRST_TASK_COINS_MULT, FIRST_TASK_GEM_CHANCE, FUN_TASK_COINS, FUN_TASK_COST, FUN_TASK_EFFORT, FUN_TASK_XP, GEM_BONUS_AMOUNT, GEM_CHANCE, GOAL_REWARD, GOOD_STREAK, GROWTH, HIGHLIGHT_COUNT, ICE_AGE_OPTIONS, IMPORTANCE_COLORS, LOOKS, LOWER_AT_STREAK, LOOK_FREE_ITEM_PRICE, LOOK_PRICES, LOOK_SOFT_ITEMS, MORNING_END_HOUR, MULTIPLIER_MAX, MULTIPLIER_MIN, NIGHT_START_HOUR, OVERDUE_RATE, PLACEMENT_VERSION, REMINDER_HOUR, RAISE_AT_DONE, REPEAT_VALUES, REPEAT_XP_BONUS, SCHEMA_VERSION, SEEDLING, SHOP_CATEGORIES, SHOP_ITEMS, STARTER_ITEMS, STORAGE_KEY, STREAK_BONUS_MAX, STREAK_BONUS_PER_DAY, STREAK_BONUS_START_DAY, STREAK_FREEZE_GEM_COST, STREAK_REPAIR_COST, STREAK_REPAIR_MIN, STREAK_REPAIR_MS, TIME_BONUS_COINS, TREATS, VERSION, WEEKLY_GOALS, WEEKLY_GOAL_REWARD, XP_BASE_LEVEL, XP_REWARD, importanceColor };
