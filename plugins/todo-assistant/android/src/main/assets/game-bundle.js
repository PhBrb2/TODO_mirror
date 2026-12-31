var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __values = (this && this.__values) || function(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
        next: function () {
            if (o && i >= o.length) o = void 0;
            return { value: o && o[i++], done: !o };
        }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
};
var __read = (this && this.__read) || function (o, n) {
    var m = typeof Symbol === "function" && o[Symbol.iterator];
    if (!m) return o;
    var i = m.call(o), r, ar = [], e;
    try {
        while ((n === void 0 || n-- > 0) && !(r = i.next()).done) ar.push(r.value);
    }
    catch (error) { e = { error: error }; }
    finally {
        try {
            if (r && !r.done && (m = i["return"])) m.call(i);
        }
        finally { if (e) throw e.error; }
    }
    return ar;
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var GameBundle = (function () {
    var __defProp = Object.defineProperty;
    var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames = Object.getOwnPropertyNames;
    var __hasOwnProp = Object.prototype.hasOwnProperty;
    var __export = function (target, all) {
        for (var name in all)
            __defProp(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps = function (to, from, except, desc) {
        var e_1, _a;
        if (from && typeof from === "object" || typeof from === "function") {
            var _loop_1 = function (key) {
                if (!__hasOwnProp.call(to, key) && key !== except)
                    __defProp(to, key, { get: function () { return from[key]; }, enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
            };
            try {
                for (var _b = __values(__getOwnPropNames(from)), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var key = _c.value;
                    _loop_1(key);
                }
            }
            catch (e_1_1) { e_1 = { error: e_1_1 }; }
            finally {
                try {
                    if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
                }
                finally { if (e_1) throw e_1.error; }
            }
        }
        return to;
    };
    var __toCommonJS = function (mod) { return __copyProps(__defProp({}, "__esModule", { value: true }), mod); };
    // docs/game.js
    var game_exports = {};
    __export(game_exports, {
        ACHIEVEMENTS: function () { return ACHIEVEMENTS; },
        BACKUP_REMINDER_MS: function () { return BACKUP_REMINDER_MS; },
        BACKUP_TASK_TITLE: function () { return BACKUP_TASK_TITLE; },
        BIN_DAYS: function () { return BIN_DAYS; },
        BONUS_TASK_COINS: function () { return BONUS_TASK_COINS; },
        BONUS_TASK_GEMS: function () { return BONUS_TASK_GEMS; },
        BONUS_TASK_RATE: function () { return BONUS_TASK_RATE; },
        BOOST_CHANCE_PER_COMPLETION: function () { return BOOST_CHANCE_PER_COMPLETION; },
        BOOST_COOLDOWN_MS: function () { return BOOST_COOLDOWN_MS; },
        BOOST_DURATION_MS: function () { return BOOST_DURATION_MS; },
        BOOST_MULT: function () { return BOOST_MULT; },
        CHEST_COINS: function () { return CHEST_COINS; },
        CHEST_GEMS: function () { return CHEST_GEMS; },
        CHEST_ITEM_ID: function () { return CHEST_ITEM_ID; },
        CHEST_OPEN_MS: function () { return CHEST_OPEN_MS; },
        CHEST_PURCHASE_OPEN_MS: function () { return CHEST_PURCHASE_OPEN_MS; },
        CHEST_XP: function () { return CHEST_XP; },
        COIN_REWARD: function () { return COIN_REWARD; },
        COMPANIONS: function () { return COMPANIONS; },
        COMPANION_ITEM_ID: function () { return COMPANION_ITEM_ID; },
        CONFETTI_COUNT: function () { return CONFETTI_COUNT; },
        CUSTOM_REPEAT_DEFAULT_MS: function () { return CUSTOM_REPEAT_DEFAULT_MS; },
        DAILY_GOALS: function () { return DAILY_GOALS; },
        DIFFICULTY_LABELS: function () { return DIFFICULTY_LABELS; },
        DIFFICULTY_ORDER: function () { return DIFFICULTY_ORDER; },
        EDIT_UPDATERS: function () { return EDIT_UPDATERS; },
        EFFORT: function () { return EFFORT; },
        FIRST_TASK_COINS_MULT: function () { return FIRST_TASK_COINS_MULT; },
        FIRST_TASK_GEM_CHANCE: function () { return FIRST_TASK_GEM_CHANCE; },
        FUN_TASK_COINS: function () { return FUN_TASK_COINS; },
        FUN_TASK_COST: function () { return FUN_TASK_COST; },
        FUN_TASK_EFFORT: function () { return FUN_TASK_EFFORT; },
        FUN_TASK_XP: function () { return FUN_TASK_XP; },
        GEM_BONUS_AMOUNT: function () { return GEM_BONUS_AMOUNT; },
        GEM_CHANCE: function () { return GEM_CHANCE; },
        GOAL_REWARD: function () { return GOAL_REWARD; },
        GOOD_STREAK: function () { return GOOD_STREAK; },
        GROWTH: function () { return GROWTH; },
        Game: function () { return Game; },
        HIGHLIGHT_COUNT: function () { return HIGHLIGHT_COUNT; },
        ICE_AGE_OPTIONS: function () { return ICE_AGE_OPTIONS; },
        IMPORTANCE_COLORS: function () { return IMPORTANCE_COLORS; },
        LOOKS: function () { return LOOKS; },
        LOOK_FREE_ITEM_PRICE: function () { return LOOK_FREE_ITEM_PRICE; },
        LOOK_PRICES: function () { return LOOK_PRICES; },
        LOOK_SOFT_ITEMS: function () { return LOOK_SOFT_ITEMS; },
        LOWER_AT_STREAK: function () { return LOWER_AT_STREAK; },
        MORNING_END_HOUR: function () { return MORNING_END_HOUR; },
        MULTIPLIER_MAX: function () { return MULTIPLIER_MAX; },
        MULTIPLIER_MIN: function () { return MULTIPLIER_MIN; },
        NIGHT_START_HOUR: function () { return NIGHT_START_HOUR; },
        NOTIFY_GRACE_MS: function () { return NOTIFY_GRACE_MS; },
        OVERDUE_RATE: function () { return OVERDUE_RATE; },
        PLACEMENT_VERSION: function () { return PLACEMENT_VERSION; },
        RAISE_AT_DONE: function () { return RAISE_AT_DONE; },
        REMINDER_HOUR: function () { return REMINDER_HOUR; },
        REPEAT_VALUES: function () { return REPEAT_VALUES; },
        REPEAT_XP_BONUS: function () { return REPEAT_XP_BONUS; },
        SCHEMA_VERSION: function () { return SCHEMA_VERSION; },
        SEEDLING: function () { return SEEDLING; },
        SHOP_CATEGORIES: function () { return SHOP_CATEGORIES; },
        SHOP_ITEMS: function () { return SHOP_ITEMS; },
        STARTER_ITEMS: function () { return STARTER_ITEMS; },
        STORAGE_KEY: function () { return STORAGE_KEY; },
        STREAK_BONUS_MAX: function () { return STREAK_BONUS_MAX; },
        STREAK_BONUS_PER_DAY: function () { return STREAK_BONUS_PER_DAY; },
        STREAK_BONUS_START_DAY: function () { return STREAK_BONUS_START_DAY; },
        STREAK_FREEZE_GEM_COST: function () { return STREAK_FREEZE_GEM_COST; },
        STREAK_REPAIR_COST: function () { return STREAK_REPAIR_COST; },
        STREAK_REPAIR_MIN: function () { return STREAK_REPAIR_MIN; },
        STREAK_REPAIR_MS: function () { return STREAK_REPAIR_MS; },
        TIME_BONUS_COINS: function () { return TIME_BONUS_COINS; },
        TREATS: function () { return TREATS; },
        VERSION: function () { return VERSION; },
        WEEKDAY_LABELS: function () { return WEEKDAY_LABELS; },
        WEEKLY_GOALS: function () { return WEEKLY_GOALS; },
        WEEKLY_GOAL_REWARD: function () { return WEEKLY_GOAL_REWARD; },
        XP_BASE_LEVEL: function () { return XP_BASE_LEVEL; },
        XP_REWARD: function () { return XP_REWARD; },
        achievementById: function () { return achievementById; },
        achievementIsUnlocked: function () { return achievementIsUnlocked; },
        achievementProgressFromCompletion: function () { return achievementProgressFromCompletion; },
        addEffort: function () { return addEffort; },
        addSubtask: function () { return addSubtask; },
        addTask: function () { return addTask; },
        announceAchievements: function () { return announceAchievements; },
        announceLevelUp: function () { return announceLevelUp; },
        applyFirstTaskBonus: function () { return applyFirstTaskBonus; },
        applyTimeBonus: function () { return applyTimeBonus; },
        awardSubtask: function () { return awardSubtask; },
        baseReward: function () { return baseReward; },
        breakStreak: function () { return breakStreak; },
        buildRewardMessage: function () { return buildRewardMessage; },
        buyIceAge: function () { return buyIceAge; },
        buyLook: function () { return buyLook; },
        buyStreakFreeze: function () { return buyStreakFreeze; },
        buyTreat: function () { return buyTreat; },
        canIgnore: function () { return canIgnore; },
        chainHead: function () { return chainHead; },
        chainIn: function () { return chainIn; },
        chainPredecessor: function () { return chainPredecessor; },
        chainPredecessorIn: function () { return chainPredecessorIn; },
        chainSatisfiedIn: function () { return chainSatisfiedIn; },
        chainSatisfiesDependency: function () { return chainSatisfiesDependency; },
        chainSubtask: function () { return chainSubtask; },
        chainTask: function () { return chainTask; },
        chainWouldCycleIn: function () { return chainWouldCycleIn; },
        checkNotifications: function () { return checkNotifications; },
        checkRecurringTasks: function () { return checkRecurringTasks; },
        chestReady: function () { return chestReady; },
        clampWeekdays: function () { return clampWeekdays; },
        clawBackMilestone: function () { return clawBackMilestone; },
        clawBackReward: function () { return clawBackReward; },
        completeFunTask: function () { return completeFunTask; },
        completeTask: function () { return completeTask; },
        computeReward: function () { return computeReward; },
        createGroup: function () { return createGroup; },
        currentLook: function () { return currentLook; },
        dayKey: function () { return dayKey; },
        dayNumber: function () { return dayNumber; },
        daysInMonth: function () { return daysInMonth; },
        defaultAchievementStats: function () { return defaultAchievementStats; },
        defaultPlaceItem: function () { return defaultPlaceItem; },
        defaultState: function () { return defaultState; },
        deleteFromBin: function () { return deleteFromBin; },
        deleteGroup: function () { return deleteGroup; },
        deleteSubtask: function () { return deleteSubtask; },
        deleteTask: function () { return deleteTask; },
        deriveDifficulty: function () { return deriveDifficulty; },
        earnChest: function () { return earnChest; },
        editSubtask: function () { return editSubtask; },
        editTask: function () { return editTask; },
        emitRender: function () { return emitRender; },
        emitToast: function () { return emitToast; },
        emptyBin: function () { return emptyBin; },
        enableTask: function () { return enableTask; },
        enabledAtMs: function () { return enabledAtMs; },
        ensureBackupReminder: function () { return ensureBackupReminder; },
        estimateReward: function () { return estimateReward; },
        exportState: function () { return exportState; },
        firstTaskTier: function () { return firstTaskTier; },
        grantMilestone: function () { return grantMilestone; },
        grantMilestones: function () { return grantMilestones; },
        grantXpAndCoins: function () { return grantXpAndCoins; },
        hasActiveDeadline: function () { return hasActiveDeadline; },
        highlightRating: function () { return highlightRating; },
        highlightRatingBreakdown: function () { return highlightRatingBreakdown; },
        highlightTasks: function () { return highlightTasks; },
        iceAgeDuration: function () { return iceAgeDuration; },
        ignoreWindow: function () { return ignoreWindow; },
        importState: function () { return importState; },
        importanceColor: function () { return importanceColor; },
        isBoostActive: function () { return isBoostActive; },
        isIgnored: function () { return isIgnored; },
        isNotificationRelevant: function () { return isNotificationRelevant; },
        isOverdue: function () { return isOverdue; },
        isRecord: function () { return isRecord; },
        isoWeek: function () { return isoWeek; },
        isoWeekKey: function () { return isoWeekKey; },
        itemIsOwned: function () { return itemIsOwned; },
        itemIsUnlockable: function () { return itemIsUnlockable; },
        itemPlacement: function () { return itemPlacement; },
        keepAutoSpots: function () { return keepAutoSpots; },
        levelFromXp: function () { return levelFromXp; },
        levelPercent: function () { return levelPercent; },
        levelStartXp: function () { return levelStartXp; },
        loadState: function () { return loadState; },
        lookFits: function () { return lookFits; },
        lookIsOwned: function () { return lookIsOwned; },
        lookPrice: function () { return lookPrice; },
        looksFor: function () { return looksFor; },
        maybeAutoWeekReview: function () { return maybeAutoWeekReview; },
        maybeStartBoost: function () { return maybeStartBoost; },
        migrateAchievements: function () { return migrateAchievements; },
        migratePace: function () { return migratePace; },
        migratePlacedItems: function () { return migratePlacedItems; },
        migrateState: function () { return migrateState; },
        migrateTask: function () { return migrateTask; },
        moveRoomItem: function () { return moveRoomItem; },
        moveTaskIntoGroup: function () { return moveTaskIntoGroup; },
        nextDeadlineFor: function () { return nextDeadlineFor; },
        nextFirstTaskBonus: function () { return nextFirstTaskBonus; },
        nextNotification: function () { return nextNotification; },
        nextOccurrence: function () { return nextOccurrence; },
        nextRuleOccurrence: function () { return nextRuleOccurrence; },
        nextTimeOfDay: function () { return nextTimeOfDay; },
        normalizeNotifyBefore: function () { return normalizeNotifyBefore; },
        normalizePlaced: function () { return normalizePlaced; },
        normalizeRule: function () { return normalizeRule; },
        normalizeSlot: function () { return normalizeSlot; },
        normalizeTimeOfDay: function () { return normalizeTimeOfDay; },
        normalizeWeekdays: function () { return normalizeWeekdays; },
        noteExport: function () { return noteExport; },
        notificationProblem: function () { return notificationProblem; },
        nthWeekdayOfMonth: function () { return nthWeekdayOfMonth; },
        num: function () { return num; },
        openChest: function () { return openChest; },
        ownedItemIds: function () { return ownedItemIds; },
        payOut: function () { return payOut; },
        plantGrowth: function () { return plantGrowth; },
        prevRepeatKey: function () { return prevRepeatKey; },
        purchaseItem: function () { return purchaseItem; },
        purgeBin: function () { return purgeBin; },
        purgeOldCompletedTasks: function () { return purgeOldCompletedTasks; },
        randomMultiplier: function () { return randomMultiplier; },
        reachedGoalCount: function () { return reachedGoalCount; },
        reachedWeeklyGoalCount: function () { return reachedWeeklyGoalCount; },
        rearrangeRoom: function () { return rearrangeRoom; },
        removeEffort: function () { return removeEffort; },
        removeTaskFromGroup: function () { return removeTaskFromGroup; },
        renameGroup: function () { return renameGroup; },
        reopenFirstTaskBonus: function () { return reopenFirstTaskBonus; },
        repairStreak: function () { return repairStreak; },
        repairableStreak: function () { return repairableStreak; },
        repeatBonusXp: function () { return repeatBonusXp; },
        repeatKey: function () { return repeatKey; },
        resetRewards: function () { return resetRewards; },
        resetState: function () { return resetState; },
        restoreFromBin: function () { return restoreFromBin; },
        rewardRate: function () { return rewardRate; },
        rolloverCheckpoints: function () { return rolloverCheckpoints; },
        runAssistantFunction: function () { return runAssistantFunction; },
        saveState: function () { return saveState; },
        setAutoRemoveCompletedDays: function () { return setAutoRemoveCompletedDays; },
        setCompanion: function () { return setCompanion; },
        setDayStartHour: function () { return setDayStartHour; },
        setIgnored: function () { return setIgnored; },
        setRoomEnabled: function () { return setRoomEnabled; },
        setUiSheetHeightVh: function () { return setUiSheetHeightVh; },
        shopItemById: function () { return shopItemById; },
        smallRewardText: function () { return smallRewardText; },
        sortHighlights: function () { return sortHighlights; },
        startTask: function () { return startTask; },
        state: function () { return state; },
        str: function () { return str; },
        streakBonus: function () { return streakBonus; },
        streakEndsAt: function () { return streakEndsAt; },
        streakFreezeKeyFor: function () { return streakFreezeKeyFor; },
        streakHasFailed: function () { return streakHasFailed; },
        streakRepairPrice: function () { return streakRepairPrice; },
        subtaskChainSatisfies: function () { return subtaskChainSatisfies; },
        subtaskPredecessor: function () { return subtaskPredecessor; },
        subtasksLockedByChain: function () { return subtasksLockedByChain; },
        timeBonusEarned: function () { return timeBonusEarned; },
        timeOfDayMs: function () { return timeOfDayMs; },
        timeOfDayToMs: function () { return timeOfDayToMs; },
        toggleSubtask: function () { return toggleSubtask; },
        totalStreakSum: function () { return totalStreakSum; },
        trackAchievement: function () { return trackAchievement; },
        trackDailyGoal: function () { return trackDailyGoal; },
        treatFor: function () { return treatFor; },
        ui: function () { return ui; },
        unchainIn: function () { return unchainIn; },
        unchainSubtask: function () { return unchainSubtask; },
        unchainTask: function () { return unchainTask; },
        uncompleteFunTask: function () { return uncompleteFunTask; },
        uncompleteTask: function () { return uncompleteTask; },
        upcomingNotifications: function () { return upcomingNotifications; },
        updateStreak: function () { return updateStreak; },
        wearLook: function () { return wearLook; },
        weekCompletions: function () { return weekCompletions; },
        xpForLevel: function () { return xpForLevel; }
    });
    // docs/game-constants.js
    var game_constants_exports = {};
    __export(game_constants_exports, {
        ACHIEVEMENTS: function () { return ACHIEVEMENTS; },
        BACKUP_REMINDER_MS: function () { return BACKUP_REMINDER_MS; },
        BACKUP_TASK_TITLE: function () { return BACKUP_TASK_TITLE; },
        BIN_DAYS: function () { return BIN_DAYS; },
        BONUS_TASK_COINS: function () { return BONUS_TASK_COINS; },
        BONUS_TASK_GEMS: function () { return BONUS_TASK_GEMS; },
        BONUS_TASK_RATE: function () { return BONUS_TASK_RATE; },
        BOOST_CHANCE_PER_COMPLETION: function () { return BOOST_CHANCE_PER_COMPLETION; },
        BOOST_COOLDOWN_MS: function () { return BOOST_COOLDOWN_MS; },
        BOOST_DURATION_MS: function () { return BOOST_DURATION_MS; },
        BOOST_MULT: function () { return BOOST_MULT; },
        CHEST_COINS: function () { return CHEST_COINS; },
        CHEST_GEMS: function () { return CHEST_GEMS; },
        CHEST_ITEM_ID: function () { return CHEST_ITEM_ID; },
        CHEST_OPEN_MS: function () { return CHEST_OPEN_MS; },
        CHEST_PURCHASE_OPEN_MS: function () { return CHEST_PURCHASE_OPEN_MS; },
        CHEST_XP: function () { return CHEST_XP; },
        COIN_REWARD: function () { return COIN_REWARD; },
        COMPANIONS: function () { return COMPANIONS; },
        COMPANION_ITEM_ID: function () { return COMPANION_ITEM_ID; },
        CONFETTI_COUNT: function () { return CONFETTI_COUNT; },
        CUSTOM_REPEAT_DEFAULT_MS: function () { return CUSTOM_REPEAT_DEFAULT_MS; },
        DAILY_GOALS: function () { return DAILY_GOALS; },
        DIFFICULTY_LABELS: function () { return DIFFICULTY_LABELS; },
        DIFFICULTY_ORDER: function () { return DIFFICULTY_ORDER; },
        EFFORT: function () { return EFFORT; },
        FIRST_TASK_COINS_MULT: function () { return FIRST_TASK_COINS_MULT; },
        FIRST_TASK_GEM_CHANCE: function () { return FIRST_TASK_GEM_CHANCE; },
        FUN_TASK_COINS: function () { return FUN_TASK_COINS; },
        FUN_TASK_COST: function () { return FUN_TASK_COST; },
        FUN_TASK_EFFORT: function () { return FUN_TASK_EFFORT; },
        FUN_TASK_XP: function () { return FUN_TASK_XP; },
        GEM_BONUS_AMOUNT: function () { return GEM_BONUS_AMOUNT; },
        GEM_CHANCE: function () { return GEM_CHANCE; },
        GOAL_REWARD: function () { return GOAL_REWARD; },
        GOOD_STREAK: function () { return GOOD_STREAK; },
        GROWTH: function () { return GROWTH; },
        HIGHLIGHT_COUNT: function () { return HIGHLIGHT_COUNT; },
        ICE_AGE_OPTIONS: function () { return ICE_AGE_OPTIONS; },
        IMPORTANCE_COLORS: function () { return IMPORTANCE_COLORS; },
        LOOKS: function () { return LOOKS; },
        LOOK_FREE_ITEM_PRICE: function () { return LOOK_FREE_ITEM_PRICE; },
        LOOK_PRICES: function () { return LOOK_PRICES; },
        LOOK_SOFT_ITEMS: function () { return LOOK_SOFT_ITEMS; },
        LOWER_AT_STREAK: function () { return LOWER_AT_STREAK; },
        MORNING_END_HOUR: function () { return MORNING_END_HOUR; },
        MULTIPLIER_MAX: function () { return MULTIPLIER_MAX; },
        MULTIPLIER_MIN: function () { return MULTIPLIER_MIN; },
        NIGHT_START_HOUR: function () { return NIGHT_START_HOUR; },
        OVERDUE_RATE: function () { return OVERDUE_RATE; },
        PLACEMENT_VERSION: function () { return PLACEMENT_VERSION; },
        RAISE_AT_DONE: function () { return RAISE_AT_DONE; },
        REMINDER_HOUR: function () { return REMINDER_HOUR; },
        REPEAT_VALUES: function () { return REPEAT_VALUES; },
        REPEAT_XP_BONUS: function () { return REPEAT_XP_BONUS; },
        SCHEMA_VERSION: function () { return SCHEMA_VERSION; },
        SEEDLING: function () { return SEEDLING; },
        SHOP_CATEGORIES: function () { return SHOP_CATEGORIES; },
        SHOP_ITEMS: function () { return SHOP_ITEMS; },
        STARTER_ITEMS: function () { return STARTER_ITEMS; },
        STORAGE_KEY: function () { return STORAGE_KEY; },
        STREAK_BONUS_MAX: function () { return STREAK_BONUS_MAX; },
        STREAK_BONUS_PER_DAY: function () { return STREAK_BONUS_PER_DAY; },
        STREAK_BONUS_START_DAY: function () { return STREAK_BONUS_START_DAY; },
        STREAK_FREEZE_GEM_COST: function () { return STREAK_FREEZE_GEM_COST; },
        STREAK_REPAIR_COST: function () { return STREAK_REPAIR_COST; },
        STREAK_REPAIR_MIN: function () { return STREAK_REPAIR_MIN; },
        STREAK_REPAIR_MS: function () { return STREAK_REPAIR_MS; },
        TIME_BONUS_COINS: function () { return TIME_BONUS_COINS; },
        TREATS: function () { return TREATS; },
        VERSION: function () { return VERSION; },
        WEEKLY_GOALS: function () { return WEEKLY_GOALS; },
        WEEKLY_GOAL_REWARD: function () { return WEEKLY_GOAL_REWARD; },
        XP_BASE_LEVEL: function () { return XP_BASE_LEVEL; },
        XP_REWARD: function () { return XP_REWARD; },
        importanceColor: function () { return importanceColor; }
    });
    // docs/game-icons.js
    var ICONS = {
        alarm: "\u23F0",
        arcade: "\uD83D\uDD79\uFE0F",
        armchair: "\uD83D\uDCBA",
        arrowRight: "\u2192",
        basketball: "\uD83C\uDFC0",
        beach: "\u26F1\uFE0F",
        beanbag: "\uD83E\uDED8",
        bear: "\uD83E\uDDF8",
        bed: "\uD83D\uDECF\uFE0F",
        bell: "\uD83D\uDD14",
        bird: "\uD83D\uDC26",
        biscuit: "\uD83C\uDF6A",
        boba: "\uD83E\uDDCB",
        bolt: "\u26A1",
        bone: "\uD83E\uDDB4",
        books: "\uD83D\uDCDA",
        bouquet: "\uD83C\uDF37",
        box: "\uD83D\uDDC3\uFE0F",
        brain: "\uD83E\uDDE0",
        brick: "\uD83E\uDDF1",
        brokenHeart: "\uD83D\uDC94",
        bulb: "\uD83D\uDCA1",
        bunny: "\uD83D\uDC07",
        cactus: "\uD83C\uDF35",
        cake: "\uD83C\uDF70",
        calendar: "\uD83D\uDCC5",
        camera: "\uD83D\uDCF7",
        candle: "\uD83D\uDD6F\uFE0F",
        cart: "\uD83D\uDED2",
        castle: "\uD83C\uDFF0",
        cat: "\uD83D\uDC08",
        cattree: "\uD83D\uDC31",
        chair: "\uD83E\uDE91",
        check: "\u2705",
        checkeredFlag: "\uD83C\uDFC1",
        checkMark: "\u2713",
        chest: "\uD83D\uDCE6",
        christmasTree: "\uD83C\uDF84",
        claw: "\uD83E\uDE9D",
        clock: "\uD83D\uDD54",
        coat: "\uD83E\uDDE3",
        coffee: "\u2615",
        coin: "\uD83E\uDE99",
        couch: "\uD83D\uDECB\uFE0F",
        crate: "\uD83E\uDEB5",
        cuckoo: "\uD83D\uDD70\uFE0F",
        cushion: "\uD83D\uDFE6",
        desk: "\uD83D\uDDA5\uFE0F",
        dog: "\uD83D\uDC15",
        donut: "\uD83C\uDF69",
        drawer: "\uD83D\uDDC4\uFE0F",
        emDash: "\u2014",
        espresso: "\u2668\uFE0F",
        fan: "\uD83C\uDF00",
        fire: "\uD83D\uDD25",
        firefly: "\uD83E\uDED9",
        fish: "\uD83D\uDC20",
        flag: "\uD83C\uDDF8\uFE0F",
        flashlight: "\uD83D\uDD26",
        floppy: "\uD83D\uDCBE",
        flowers: "\uD83D\uDC90",
        folder: "\uD83D\uDCC2",
        fountain: "\u26F2",
        fox: "\uD83E\uDD8A",
        fruit: "\uD83C\uDF4E",
        gear: "\u2699\uFE0F",
        gem: "\uD83D\uDC8E",
        gift: "\uD83C\uDF81",
        grin: "\uD83D\uDE04",
        hamster: "\uD83D\uDC39",
        headphones: "\uD83C\uDFA7",
        herb: "\uD83C\uDF3F",
        hourglass: "\u23F3",
        info: "\u2139\uFE0F",
        ivy: "\uD83C\uDF43",
        lantern: "\uD83C\uDFEE",
        laptop: "\uD83D\uDCBB",
        library: "\uD83D\uDCD6",
        link: "\uD83D\uDD17",
        lock: "\uD83D\uDD12",
        meatballs: "\uD83C\uDF56",
        menu: "\u2630",
        milk: "\uD83E\uDD5B",
        moon: "\uD83C\uDF19",
        mushroom: "\uD83C\uDF44",
        noEntry: "\uD83D\uDEAB",
        pancakes: "\uD83E\uDD5E",
        palette: "\uD83C\uDFA8",
        party: "\uD83C\uDF89",
        paw: "\uD83D\uDC3E",
        pencil: "\u270E",
        pencils: "\u270F\uFE0F",
        penguin: "\uD83D\uDC27",
        picture: "\uD83D\uDDBC\uFE0F",
        pin: "\uD83D\uDCCC",
        pinball: "\uD83C\uDFB0",
        plant: "\uD83E\uDEB4",
        play: "\u25B6",
        popcorn: "\uD83C\uDF7F",
        pouf: "\uD83D\uDFE1",
        pumpkin: "\uD83C\uDF83",
        puzzle: "\uD83E\uDDE9",
        radio: "\uD83D\uDCFB",
        ramen: "\uD83C\uDF5C",
        record: "\uD83C\uDFB5",
        repeat: "\uD83D\uDD01",
        resetIn: "\uD83D\uDD04",
        returnArrow: "\u21A9",
        roundrug: "\uD83D\uDD35",
        rug: "\uD83E\uDDF6",
        running: "\uD83C\uDFBD",
        sausage: "\uD83C\uDF2D",
        scroll: "\uD83D\uDCDC",
        shelf: "\uD83E\uDE9C",
        ship: "\u26F5",
        skateboard: "\uD83D\uDEF9",
        slippers: "\uD83E\uDE74",
        smile: "\uD83D\uDE0A",
        snowflake: "\u2744\uFE0F",
        snowglobe: "\uD83D\uDD2E",
        snowman: "\u26C4",
        soldier: "\uD83D\uDC82",
        sparkles: "\u2728",
        star: "\u2B50",
        sunrise: "\uD83C\uDF05",
        teapot: "\uD83E\uDED6",
        telescope: "\uD83D\uDD2D",
        tent: "\u26FA",
        testTube: "\uD83E\uDDEA",
        timeLimit: "\u23F1\uFE0F",
        times: "\xD7",
        train: "\uD83D\uDE82",
        trash: "\uD83D\uDDD1",
        triDown: "\u25BE",
        triRight: "\u25B8",
        trophy: "\uD83C\uDFC6",
        tv: "\uD83D\uDCFA",
        vacuum: "\uD83E\uDD16",
        warning: "\u26A0\uFE0F",
        wave: "\uD83D\uDC4B",
        wreath: "\uD83C\uDF80",
        x: "\u2715"
    };
    // docs/game-constants.js
    var VERSION = "0.134.0";
    var STORAGE_KEY = "todo-mwe-state";
    var IMPORTANCE_COLORS = [
        "#b5b3c3",
        "#b5b3c3",
        "#b5b3c3",
        "#70c4ae",
        "#70c4ae",
        "#70c4ae",
        "#e9a470",
        "#e9a470",
        "#e9a470",
        "#e08e87",
        "#e08e87"
    ];
    function importanceColor(importance) {
        var i = Number.isFinite(importance) ? Math.min(10, Math.max(0, Math.round(importance))) : 3;
        return IMPORTANCE_COLORS[i];
    }
    var REMINDER_HOUR = 20;
    var BACKUP_REMINDER_MS = 30 * 864e5;
    var BIN_DAYS = 30;
    var BACKUP_TASK_TITLE = "create a backup";
    var SCHEMA_VERSION = 5;
    var OVERDUE_RATE = 0.75;
    var TIME_BONUS_COINS = { too_easy: 0, easy: 5, medium: 10, hard: 20 };
    var COIN_REWARD = { too_easy: 0, easy: 10, medium: 25, hard: 50 };
    var DAILY_GOALS = [5, 10, 15, 25];
    var GOAL_REWARD = 15;
    var GEM_CHANCE = { medium: 0.25, hard: 0.5 };
    var GEM_BONUS_AMOUNT = 2;
    var MULTIPLIER_MIN = 1;
    var MULTIPLIER_MAX = 1.3;
    var STREAK_BONUS_START_DAY = 3;
    var STREAK_BONUS_PER_DAY = 0.1;
    var STREAK_BONUS_MAX = 1.9;
    var BONUS_TASK_RATE = 0.15;
    var BONUS_TASK_COINS = 10;
    var BONUS_TASK_GEMS = 1;
    var WEEKLY_GOALS = [10, 20, 30, 50];
    var WEEKLY_GOAL_REWARD = 25;
    var FIRST_TASK_COINS_MULT = { day1_2: 1, day3_6: 2.5, day7: 3 };
    var FIRST_TASK_GEM_CHANCE = { day1_2: 0, day3_6: 0.5, day7: 0.5 };
    var LOWER_AT_STREAK = { easy: 20, medium: 10, hard: 5 };
    var RAISE_AT_DONE = { too_easy: 10, easy: 15, medium: 20 };
    var GOOD_STREAK = 3;
    var XP_REWARD = { too_easy: 1, easy: 3, medium: 8, hard: 17 };
    var REPEAT_XP_BONUS = 0.2;
    var EFFORT = { too_easy: 1, easy: 5, medium: 12, hard: 25 };
    var FUN_TASK_EFFORT = 5;
    var CONFETTI_COUNT = { too_easy: 12, easy: 24, medium: 48, hard: 80 };
    var XP_BASE_LEVEL = 100;
    var CHEST_OPEN_MS = 12 * 60 * 60 * 1e3;
    var CHEST_PURCHASE_OPEN_MS = 60 * 1e3;
    var CHEST_COINS = [20, 30, 40];
    var CHEST_GEMS = [1, 2];
    var CHEST_XP = [10, 20];
    var BOOST_MULT = 1.5;
    var BOOST_DURATION_MS = 60 * 60 * 1e3;
    var BOOST_CHANCE_PER_COMPLETION = 0.1;
    var BOOST_COOLDOWN_MS = 2 * 60 * 60 * 1e3;
    var COMPANION_ITEM_ID = "cat";
    var COMPANIONS = [
        { id: "cat", name: "Cat", emoji: ICONS.cat },
        { id: "dog", name: "Dog", emoji: ICONS.dog }
    ];
    var TREATS = [
        {
            id: "snack",
            costCoins: 15,
            cat: { name: "Fish cracker", emoji: ICONS.fish, trick: "Leaps and catches it" },
            dog: { name: "Dog biscuit", emoji: ICONS.biscuit, trick: "Balances it on the nose" }
        },
        {
            id: "bowl",
            costCoins: 30,
            cat: { name: "Bowl of cream", emoji: ICONS.milk, trick: "Laps it up and washes" },
            dog: { name: "Meatballs", emoji: ICONS.meatballs, trick: "Wolfs them down" }
        },
        {
            id: "special",
            costCoins: 50,
            cat: { name: "Catnip", emoji: ICONS.herb, trick: "Goes completely wild" },
            dog: { name: "Sausage", emoji: ICONS.sausage, trick: "Shows its best tricks" }
        }
    ];
    var SHOP_ITEMS = [
        { id: "plant", name: "Corner Plant", emoji: ICONS.plant, costCoins: 100, costGems: 0, minLevel: 1, category: "plants" },
        { id: "mug", name: "Coffee Mug", emoji: ICONS.coffee, costCoins: 120, costGems: 0, minLevel: 1, category: "cozy" },
        { id: "poster", name: "Done Poster", emoji: ICONS.checkeredFlag, costCoins: 120, costGems: 0, minLevel: 1, category: "decor" },
        { id: "chair", name: "Desk Chair", emoji: ICONS.chair, costCoins: 140, costGems: 0, minLevel: 1, category: "furniture" },
        { id: "pedestal", name: "Chest Pedestal", emoji: ICONS.chest, costCoins: 150, costGems: 0, minLevel: 1, category: "furniture" },
        { id: "cactus", name: "Cactus", emoji: ICONS.cactus, costCoins: 160, costGems: 0, minLevel: 1, category: "plants" },
        { id: "doormat", name: "Paw Doormat", emoji: ICONS.paw, costCoins: 160, costGems: 0, minLevel: 1, category: "cozy" },
        { id: "fern", name: "Leafy Plant", emoji: ICONS.herb, costCoins: 180, costGems: 0, minLevel: 1, category: "plants" },
        { id: "table", name: "Coffee Table", emoji: ICONS.couch, costCoins: 300, costGems: 0, minLevel: 1, category: "furniture" },
        { id: "desk", name: "Work Desk", emoji: ICONS.desk, costCoins: 360, costGems: 0, minLevel: 1, category: "furniture" },
        { id: "books", name: "Book Stack", emoji: ICONS.books, costCoins: 180, costGems: 0, minLevel: 2, category: "decor" },
        { id: "lamp", name: "Table Lamp", emoji: ICONS.bulb, costCoins: 200, costGems: 0, minLevel: 2, category: "lights" },
        { id: "nightstand", name: "Nightstand", emoji: ICONS.drawer, costCoins: 220, costGems: 0, minLevel: 2, category: "furniture" },
        { id: "boba", name: "Boba Plushie", emoji: ICONS.boba, costCoins: 240, costGems: 0, minLevel: 2, category: "cozy" },
        { id: "dresser", name: "Drawer Cabinet", emoji: ICONS.drawer, costCoins: 260, costGems: 0, minLevel: 2, category: "furniture" },
        { id: "clock", name: "Wall Clock", emoji: ICONS.clock, costCoins: 280, costGems: 0, minLevel: 2, category: "decor" },
        { id: "bed", name: "Cozy Bed", emoji: ICONS.bed, costCoins: 0, costGems: 0, minLevel: 1, category: "furniture" },
        { id: "desklamp", name: "Desk Lamp", emoji: ICONS.flashlight, costCoins: 220, costGems: 0, minLevel: 3, category: "lights" },
        { id: "pinboard", name: "Pinboard", emoji: ICONS.pin, costCoins: 240, costGems: 0, minLevel: 3, category: "decor" },
        { id: "rug", name: "Checkered Rug", emoji: ICONS.rug, costCoins: 320, costGems: 0, minLevel: 3, category: "cozy" },
        { id: "beanbag", name: "Bean Bag", emoji: ICONS.beanbag, costCoins: 360, costGems: 0, minLevel: 3, category: "furniture" },
        { id: "headphones", name: "Headphones", emoji: ICONS.headphones, costCoins: 400, costGems: 0, minLevel: 3, category: "tech" },
        { id: "shelves", name: "Wall Shelves", emoji: ICONS.shelf, costCoins: 440, costGems: 0, minLevel: 3, category: "furniture" },
        { id: "laptop", name: "Laptop", emoji: ICONS.laptop, costCoins: 560, costGems: 0, minLevel: 3, category: "tech" },
        { id: "cat", name: "Companion", emoji: ICONS.cat, costCoins: 800, costGems: 5, minLevel: 3, category: "pets" },
        { id: "bookcrate", name: "Crate of Books", emoji: ICONS.crate, costCoins: 240, costGems: 0, minLevel: 4, category: "decor" },
        { id: "lantern", name: "Lantern", emoji: ICONS.lantern, costCoins: 300, costGems: 0, minLevel: 4, category: "lights" },
        { id: "roundrug", name: "Round Rug", emoji: ICONS.roundrug, costCoins: 360, costGems: 0, minLevel: 4, category: "cozy" },
        { id: "bookcase", name: "Bookcase", emoji: ICONS.library, costCoins: 640, costGems: 0, minLevel: 4, category: "furniture" },
        { id: "pencilcup", name: "Pencil Cup", emoji: ICONS.pencils, costCoins: 140, costGems: 0, minLevel: 1, category: "decor" },
        { id: "cushions", name: "Floor Cushions", emoji: ICONS.cushion, costCoins: 180, costGems: 0, minLevel: 4, category: "cozy" },
        { id: "gift", name: "Gift Box", emoji: ICONS.gift, costCoins: 180, costGems: 0, minLevel: 2, category: "decor" },
        { id: "flowervase", name: "Flower Vase", emoji: ICONS.flowers, costCoins: 200, costGems: 0, minLevel: 2, category: "plants" },
        { id: "slippers", name: "Bunny Slippers", emoji: ICONS.slippers, costCoins: 220, costGems: 0, minLevel: 3, category: "cozy" },
        { id: "teddy", name: "Teddy Bear", emoji: ICONS.bear, costCoins: 280, costGems: 0, minLevel: 3, category: "cozy" },
        { id: "cake", name: "Strawberry Cake", emoji: ICONS.cake, costCoins: 260, costGems: 0, minLevel: 4, category: "cozy" },
        { id: "photogarland", name: "Photo Garland", emoji: ICONS.camera, costCoins: 320, costGems: 0, minLevel: 4, category: "decor" },
        { id: "mushroomlamp", name: "Mushroom Lamp", emoji: ICONS.mushroom, costCoins: 300, costGems: 0, minLevel: 5, category: "lights" },
        { id: "candles", name: "Candle Tray", emoji: ICONS.candle, costCoins: 300, costGems: 0, minLevel: 5, category: "lights" },
        { id: "pouf", name: "Round Pouf", emoji: ICONS.pouf, costCoins: 300, costGems: 0, minLevel: 5, category: "furniture" },
        { id: "teaset", name: "Tea Set", emoji: ICONS.teapot, costCoins: 320, costGems: 0, minLevel: 5, category: "cozy" },
        { id: "coatrack", name: "Coat Rack", emoji: ICONS.coat, costCoins: 340, costGems: 0, minLevel: 6, category: "furniture" },
        { id: "radio", name: "Retro Radio", emoji: ICONS.radio, costCoins: 380, costGems: 0, minLevel: 6, category: "tech" },
        { id: "floorlamp", name: "Arc Floor Lamp", emoji: ICONS.bulb, costCoins: 440, costGems: 0, minLevel: 6, category: "lights" },
        { id: "armchair", name: "Wing Armchair", emoji: ICONS.armchair, costCoins: 560, costGems: 0, minLevel: 7, category: "furniture" },
        { id: "toytrain", name: "Toy Train", emoji: ICONS.train, costCoins: 600, costGems: 0, minLevel: 9, category: "tech" },
        { id: "retrotv", name: "Retro TV", emoji: ICONS.tv, costCoins: 640, costGems: 0, minLevel: 8, category: "tech" },
        { id: "aquarium", name: "Little Aquarium", emoji: ICONS.fish, costCoins: 700, costGems: 0, minLevel: 8, category: "pets" },
        { id: "bunny", name: "Bunny", emoji: ICONS.bunny, costCoins: 800, costGems: 5, minLevel: 8, category: "pets" },
        { id: "readingtent", name: "Reading Tent", emoji: ICONS.tent, costCoins: 760, costGems: 0, minLevel: 9, category: "furniture" },
        { id: "arcade", name: "Arcade Machine", emoji: ICONS.arcade, costCoins: 900, costGems: 0, minLevel: 9, category: "tech" },
        { id: "fan", name: "Fan", emoji: ICONS.fan, costCoins: 400, costGems: 0, minLevel: 6, category: "tech" },
        { id: "hamster", name: "Pet Hamster", emoji: ICONS.hamster, costCoins: 840, costGems: 5, minLevel: 8, category: "pets" },
        { id: "fireplace", name: "Fireplace", emoji: ICONS.fire, costCoins: 1e3, costGems: 0, minLevel: 10, category: "lights" },
        { id: "ivy", name: "Climbing Ivy", emoji: ICONS.ivy, costCoins: 240, costGems: 0, minLevel: 2, category: "plants" },
        { id: "snowglobe", name: "Snow Globe", emoji: ICONS.snowglobe, costCoins: 300, costGems: 0, minLevel: 3, category: "decor" },
        { id: "dogbed", name: "Pet Bed", emoji: ICONS.bone, costCoins: 280, costGems: 0, minLevel: 3, category: "pets" },
        { id: "birdfeeder", name: "Bird Feeder", emoji: ICONS.bird, costCoins: 360, costGems: 0, minLevel: 4, category: "pets" },
        { id: "fireflyjar", name: "Firefly Jar", emoji: ICONS.firefly, costCoins: 340, costGems: 0, minLevel: 4, category: "lights" },
        { id: "shipbottle", name: "Ship in a Bottle", emoji: ICONS.ship, costCoins: 400, costGems: 0, minLevel: 5, category: "decor" },
        { id: "cattree", name: "Cat Tree", emoji: ICONS.cattree, costCoins: 520, costGems: 0, minLevel: 7, category: "pets" },
        { id: "recordplayer", name: "Record Player", emoji: ICONS.record, costCoins: 520, costGems: 0, minLevel: 7, category: "tech" },
        { id: "cuckooclock", name: "Cuckoo Clock", emoji: ICONS.cuckoo, costCoins: 560, costGems: 0, minLevel: 7, category: "decor" },
        { id: "vacuum", name: "Robot Vacuum", emoji: ICONS.vacuum, costCoins: 760, costGems: 3, minLevel: 8, category: "tech" },
        { id: "popcorn", name: "Popcorn Cart", emoji: ICONS.popcorn, costCoins: 640, costGems: 0, minLevel: 9, category: "tech" },
        { id: "telescope", name: "Telescope", emoji: ICONS.telescope, costCoins: 800, costGems: 0, minLevel: 10, category: "tech" },
        { id: "fountain", name: "Indoor Fountain", emoji: ICONS.fountain, costCoins: 900, costGems: 0, minLevel: 11, category: "decor" },
        { id: "flowerbasket", name: "Flower Basket", emoji: ICONS.bouquet, costCoins: 180, costGems: 0, minLevel: 2, category: "plants" },
        { id: "cardboardbox", name: "Cardboard Box", emoji: ICONS.box, costCoins: 120, costGems: 0, minLevel: 2, category: "pets" },
        { id: "pancakes", name: "Pancake Stack", emoji: ICONS.pancakes, costCoins: 160, costGems: 0, minLevel: 2, category: "cozy" },
        { id: "donuts", name: "Plate of Donuts", emoji: ICONS.donut, costCoins: 160, costGems: 0, minLevel: 3, category: "cozy" },
        { id: "skateboard", name: "Skateboard", emoji: ICONS.skateboard, costCoins: 240, costGems: 0, minLevel: 3, category: "tech" },
        { id: "fruitbasket", name: "Fruit Basket", emoji: ICONS.fruit, costCoins: 200, costGems: 0, minLevel: 3, category: "cozy" },
        { id: "ramen", name: "Bowl of Ramen", emoji: ICONS.ramen, costCoins: 180, costGems: 0, minLevel: 4, category: "cozy" },
        { id: "pumpkin", name: "Pumpkin Lantern", emoji: ICONS.pumpkin, costCoins: 260, costGems: 0, minLevel: 4, category: "lights" },
        { id: "penguin", name: "Penguin Plushie", emoji: ICONS.penguin, costCoins: 300, costGems: 0, minLevel: 4, category: "cozy" },
        { id: "fox", name: "Fox Plushie", emoji: ICONS.fox, costCoins: 300, costGems: 0, minLevel: 5, category: "cozy" },
        { id: "wreath", name: "Berry Wreath", emoji: ICONS.wreath, costCoins: 280, costGems: 0, minLevel: 5, category: "decor" },
        { id: "snowman", name: "Plush Snowman", emoji: ICONS.snowman, costCoins: 340, costGems: 0, minLevel: 5, category: "decor" },
        { id: "coffeemachine", name: "Coffee Machine", emoji: ICONS.espresso, costCoins: 440, costGems: 0, minLevel: 5, category: "tech" },
        { id: "nutcracker", name: "Nutcracker", emoji: ICONS.soldier, costCoins: 360, costGems: 0, minLevel: 6, category: "decor" },
        { id: "sofa", name: "Cozy Sofa", emoji: ICONS.couch, costCoins: 600, costGems: 0, minLevel: 6, category: "furniture" },
        { id: "trophy", name: "Golden Trophy", emoji: ICONS.trophy, costCoins: 500, costGems: 0, minLevel: 7, category: "decor" },
        { id: "christmastree", name: "Christmas Tree", emoji: ICONS.christmasTree, costCoins: 700, costGems: 0, minLevel: 7, category: "lights" },
        { id: "basketball", name: "Basketball Game", emoji: ICONS.basketball, costCoins: 760, costGems: 0, minLevel: 9, category: "tech" },
        { id: "pinball", name: "Pinball Machine", emoji: ICONS.pinball, costCoins: 900, costGems: 0, minLevel: 10, category: "tech" },
        { id: "clawmachine", name: "Claw Machine", emoji: ICONS.claw, costCoins: 960, costGems: 0, minLevel: 10, category: "tech" }
    ];
    var LOOKS = [
        { id: "rose", name: "Rose", kind: "color", color: 15239071 },
        { id: "red", name: "Cherry", kind: "color", color: 13191760 },
        { id: "orange", name: "Apricot", kind: "color", color: 15769698 },
        { id: "yellow", name: "Honey", kind: "color", color: 15779920 },
        { id: "mint", name: "Mint", kind: "color", color: 8376238 },
        { id: "green", name: "Forest", kind: "color", color: 5212763 },
        { id: "blue", name: "Sky", kind: "color", color: 5938418 },
        { id: "lavender", name: "Lavender", kind: "color", color: 11046880 },
        { id: "white", name: "Snow", kind: "color", color: 15657960 },
        { id: "black", name: "Charcoal", kind: "color", color: 4868952 },
        { id: "walnut", name: "Walnut", kind: "material", hard: true, color: 8014384, texture: "wood", rough: 0.5 },
        { id: "porcelain", name: "Porcelain", kind: "material", hard: true, color: 14937589, texture: "none", rough: 0.12 },
        { id: "knit", name: "Knitted", kind: "material", soft: true, color: 15126446, texture: "knit", rough: 1 },
        { id: "silk", name: "Silk", kind: "material", soft: true, color: 14262452, texture: "none", rough: 0.28 },
        { id: "rainbow", name: "Rainbow", kind: "rainbow", color: 15913573, rainbow: true },
        { id: "gold", name: "Gold", kind: "gold", color: 15906874, texture: "none", rough: 0.2, glow: 0.12, glitter: true }
    ];
    var LOOK_PRICES = { color: 0.3, material: 0.6, rainbow: 1, gold: 1.5 };
    var LOOK_FREE_ITEM_PRICE = 360;
    var LOOK_SOFT_ITEMS = [
        "chair",
        "doormat",
        "lamp",
        "boba",
        "bed",
        "rug",
        "beanbag",
        "roundrug",
        "cushions",
        "slippers",
        "teddy",
        "pouf",
        "coatrack",
        "floorlamp",
        "armchair",
        "bunny",
        "readingtent",
        "dogbed",
        "cattree",
        "penguin",
        "fox",
        "wreath",
        "snowman",
        "sofa",
        "christmastree"
    ];
    var SHOP_CATEGORIES = [
        { id: "furniture", name: "Furniture", emoji: ICONS.couch },
        { id: "lights", name: "Lights", emoji: ICONS.bulb },
        { id: "plants", name: "Plants", emoji: ICONS.plant },
        { id: "pets", name: "Pets", emoji: ICONS.paw },
        { id: "tech", name: "Tech & toys", emoji: ICONS.arcade },
        { id: "cozy", name: "Cozy", emoji: ICONS.teapot },
        { id: "decor", name: "Decor", emoji: ICONS.picture }
    ];
    var CHEST_ITEM_ID = "pedestal";
    var STARTER_ITEMS = ["bed"];
    var GROWTH = { ivy: { days: 45, tasks: 90 } };
    var SEEDLING = 0.16;
    var PLACEMENT_VERSION = 2;
    var DIFFICULTY_ORDER = ["too_easy", "easy", "medium", "hard"];
    var DIFFICULTY_LABELS = { too_easy: "Too easy", easy: "Easy", medium: "Medium", hard: "Hard" };
    var REPEAT_VALUES = ["none", "daily", "weekly", "monthly", "custom", "manual"];
    var CUSTOM_REPEAT_DEFAULT_MS = 864e5;
    var FUN_TASK_COST = 10;
    var FUN_TASK_COINS = 5;
    var FUN_TASK_XP = 3;
    var HIGHLIGHT_COUNT = 6;
    var STREAK_FREEZE_GEM_COST = 2;
    var STREAK_REPAIR_MIN = 3;
    var STREAK_REPAIR_MS = 3 * 864e5;
    var STREAK_REPAIR_COST = { base: 100, perStreak: 15, max: 500 };
    var ICE_AGE_OPTIONS = [
        { hours: 24, gems: 3 },
        { hours: 72, gems: 6 },
        { hours: 168, gems: 10 }
    ];
    var ACHIEVEMENTS = [
        { id: "first_step", name: "First Step", emoji: ICONS.checkeredFlag, hint: "Complete your first task", goal: 1 },
        { id: "task_master", name: "Task Master", emoji: ICONS.scroll, hint: "Complete 25 tasks", goal: 25 },
        { id: "streak_3", name: "On Fire", emoji: ICONS.fire, hint: "Reach a 3-day streak on a task", goal: 3 },
        { id: "early_bird", name: "Early Bird", emoji: ICONS.calendar, hint: "Complete 5 tasks before noon", goal: 5 },
        { id: "night_owl", name: "Night Owl", emoji: ICONS.moon, hint: "Complete 5 tasks after 8 PM", goal: 5 },
        { id: "collector", name: "Collector", emoji: ICONS.castle, hint: "Own 9 room items", goal: 9 },
        { id: "redecorator", name: "Redecorator", emoji: ICONS.brick, hint: "Move or rotate room items 10 times", goal: 10 },
        { id: "fun_lover", name: "Fun Lover", emoji: ICONS.party, hint: "Complete 10 fun tasks", goal: 10 },
        { id: "weekend_warrior", name: "Weekend Warrior", emoji: ICONS.beach, hint: "Complete 5 tasks on weekends", goal: 5 },
        { id: "marathon", name: "Marathon", emoji: ICONS.running, hint: "Complete 100 tasks", goal: 100 },
        { id: "chain_gang", name: "Chain Gang", emoji: ICONS.brick, hint: "Complete 5 chained tasks", goal: 5 },
        { id: "bonus_hunter", name: "Bonus Hunter", emoji: ICONS.star, hint: "Complete 5 bonus tasks", goal: 5 },
        { id: "chests_opened", name: "Treasure Hunter", emoji: ICONS.chest, hint: "Open 5 chests", goal: 5 },
        { id: "goal_getter", name: "Goal Getter", emoji: ICONS.trophy, hint: "Reach 5 daily goals", goal: 5 },
        { id: "big_spender", name: "Big Spender", emoji: ICONS.coin, hint: "Spend 500 coins in the shop", goal: 500 },
        { id: "decorator", name: "Decorator", emoji: ICONS.herb, hint: "Buy your first room item", goal: 1 }
    ];
    var MORNING_END_HOUR = 12;
    var NIGHT_START_HOUR = 20;
    // docs/game-state.js
    var game_state_exports = {};
    __export(game_state_exports, {
        clampWeekdays: function () { return clampWeekdays; },
        defaultAchievementStats: function () { return defaultAchievementStats; },
        defaultState: function () { return defaultState; },
        emitRender: function () { return emitRender; },
        emitToast: function () { return emitToast; },
        exportState: function () { return exportState; },
        importState: function () { return importState; },
        isRecord: function () { return isRecord; },
        itemIsOwned: function () { return itemIsOwned; },
        loadState: function () { return loadState; },
        lookFits: function () { return lookFits; },
        migrateAchievements: function () { return migrateAchievements; },
        migratePlacedItems: function () { return migratePlacedItems; },
        migrateState: function () { return migrateState; },
        migrateTask: function () { return migrateTask; },
        normalizeNotifyBefore: function () { return normalizeNotifyBefore; },
        normalizePlaced: function () { return normalizePlaced; },
        normalizeWeekdays: function () { return normalizeWeekdays; },
        noteExport: function () { return noteExport; },
        num: function () { return num; },
        ownedItemIds: function () { return ownedItemIds; },
        resetState: function () { return resetState; },
        saveState: function () { return saveState; },
        state: function () { return state; },
        str: function () { return str; },
        totalStreakSum: function () { return totalStreakSum; },
        ui: function () { return ui; }
    });
    // docs/room-layout.js
    var ITEMS = {
        rug: { kind: "rug", size: [4.8, 3.6] },
        roundrug: { kind: "rug", size: [5, 5], round: true },
        doormat: { kind: "rug", size: [1.7, 1.2] },
        desk: {
            kind: "floor",
            size: [4.8, 2.1],
            surface: { y: 1.95, size: [4.5, 1.8] }
        },
        bed: {
            kind: "floor",
            size: [3.2, 4.7],
            surface: { y: 1.47, size: [2.6, 2.4], center: [0, 0.7] }
        },
        bookcase: {
            kind: "floor",
            size: [2, 1],
            surface: { y: 4.15, size: [1.7, 0.7] }
        },
        nightstand: {
            kind: "floor",
            size: [1.4, 1.4],
            surface: { y: 1.2, size: [1.1, 1.1] }
        },
        dresser: {
            kind: "floor",
            size: [1.5, 1.4],
            surface: { y: 1.6, size: [1.2, 1.1] }
        },
        table: {
            kind: "floor",
            size: [3.4, 1.7],
            surface: { y: 1.12, size: [3, 1.3] }
        },
        chair: { kind: "floor", size: [1.8, 1.8] },
        beanbag: { kind: "floor", size: [2.2, 2.2] },
        plant: { kind: "floor", size: [1.3, 1.3] },
        pedestal: { kind: "floor", size: [1.7, 1.5] },
        bookcrate: { kind: "floor", size: [1.7, 1] },
        fireplace: {
            kind: "floor",
            size: [3, 1.4],
            surface: { y: 2.32, size: [1.2, 0.9] }
        },
        armchair: {
            kind: "floor",
            size: [2.4, 2.1],
            surface: { y: 1.05, size: [0.9, 0.7], center: [0, 0.15] }
        },
        floorlamp: { kind: "floor", size: [1.6, 1.2] },
        retrotv: { kind: "floor", size: [2, 1.2] },
        pouf: {
            kind: "floor",
            size: [1.8, 1.8],
            surface: { y: 0.79, size: [1.1, 1.1] }
        },
        readingtent: { kind: "floor", size: [3, 3] },
        arcade: { kind: "floor", size: [1.6, 1.6] },
        fan: { kind: "floor", size: [1.2, 1.2] },
        coatrack: { kind: "floor", size: [1.4, 1.4] },
        laptop: { kind: "small", size: [1.5, 1.1], tops: [{ on: "desk", x: 0, z: 0.1 }, { on: "table", x: 0, z: 0 }] },
        desklamp: { kind: "small", size: [0.7, 0.7], tops: [{ on: "desk", x: 1.4, z: -0.45 }, { on: "dresser", x: 0, z: 0 }] },
        mug: { kind: "small", size: [0.55, 0.5], tops: [{ on: "desk", x: 1.4, z: 0.45 }, { on: "table", x: -1.1, z: -0.1 }] },
        headphones: { kind: "small", size: [0.8, 0.8], tops: [{ on: "desk", x: -1.5, z: 0.1 }, { on: "table", x: 0, z: 0 }] },
        lamp: { kind: "small", size: [0.9, 0.9], tops: [{ on: "nightstand", x: 0, z: 0 }, { on: "dresser", x: 0, z: 0 }] },
        fern: { kind: "small", size: [0.9, 0.9], tops: [{ on: "dresser", x: 0, z: 0 }] },
        cactus: { kind: "small", size: [0.6, 0.6], tops: [{ on: "bookcase", x: 0.6, z: 0 }, { on: "table", x: 0, z: -0.2 }, { on: "desk", x: -1.9, z: -0.5 }] },
        books: { kind: "small", size: [0.9, 0.7], tops: [{ on: "pouf", x: 0, z: 0 }, { on: "table", x: -1, z: 0.1 }, { on: "desk", x: 0.4, z: -0.6 }] },
        boba: { kind: "small", size: [0.8, 0.8], tops: [{ on: "table", x: 1.3, z: 0 }, { on: "bed", x: 0.8, z: 0.9 }] },
        lantern: { kind: "small", size: [0.8, 0.8] },
        cat: { kind: "pet", size: [1, 1] },
        radio: { kind: "small", size: [1.3, 0.6], tops: [{ on: "bookcase", x: -0.3, z: 0 }, { on: "table", x: 0, z: 0 }] },
        candles: { kind: "small", size: [1.1, 0.9], tops: [{ on: "fireplace", x: 0, z: 0 }, { on: "table", x: 0, z: 0 }] },
        pencilcup: { kind: "small", size: [0.5, 0.5], tops: [{ on: "desk", x: 2.1, z: -0.55 }, { on: "table", x: 0.6, z: -0.3 }] },
        flowervase: { kind: "small", size: [0.7, 0.7], tops: [{ on: "desk", x: -1.75, z: -0.6 }, { on: "table", x: 0, z: 0 }] },
        cake: { kind: "small", size: [1, 1], tops: [{ on: "table", x: 0.45, z: 0 }, { on: "pouf", x: 0, z: 0 }] },
        teddy: { kind: "small", size: [1.1, 1.1], tops: [{ on: "armchair", x: 0, z: 0.1 }] },
        cushions: { kind: "small", size: [1.7, 1.7] },
        teaset: { kind: "small", size: [1.5, 1], tops: [{ on: "table", x: -0.8, z: 0 }] },
        slippers: { kind: "small", size: [1, 1] },
        gift: { kind: "small", size: [1.1, 1.1] },
        toytrain: { kind: "small", size: [2.4, 2.4] },
        mushroomlamp: { kind: "small", size: [0.95, 0.95], tops: [{ on: "dresser", x: 0, z: 0 }] },
        bunny: { kind: "small", size: [1.4, 1.3] },
        hamster: { kind: "small", size: [2.5, 1.5] },
        aquarium: { kind: "small", size: [1.7, 0.9], tops: [{ on: "table", x: 0, z: 0 }] },
        photogarland: { kind: "wall", size: [3.7, 1.4] },
        shelves: { kind: "wall", size: [3.8, 2.6] },
        poster: { kind: "wall", size: [1.3, 1.1] },
        pinboard: { kind: "wall", size: [1.9, 2.1] },
        clock: { kind: "wall", size: [1.4, 1.4] },
        recordplayer: {
            kind: "floor",
            size: [3, 1.1],
            surface: { y: 1.12, size: [1.4, 0.9], center: [0.75, 0] }
        },
        vacuum: { kind: "floor", size: [1.1, 1.15] },
        telescope: { kind: "floor", size: [1.5, 1.5] },
        fountain: { kind: "floor", size: [2.1, 2.1] },
        popcorn: { kind: "floor", size: [1.6, 1.3] },
        cattree: { kind: "floor", size: [1.9, 1.5] },
        dogbed: { kind: "floor", size: [2.1, 1.7] },
        snowglobe: { kind: "small", size: [1.05, 1.05], tops: [{ on: "dresser", x: 0, z: 0 }, { on: "table", x: 0, z: 0 }] },
        fireflyjar: { kind: "small", size: [0.75, 0.75], tops: [{ on: "nightstand", x: 0, z: 0 }, { on: "table", x: 0, z: 0 }] },
        shipbottle: { kind: "small", size: [1.4, 0.55], tops: [{ on: "recordplayer", x: 0.7, z: 0 }, { on: "bookcase", x: 0, z: 0 }, { on: "table", x: 0, z: 0 }] },
        cuckooclock: { kind: "wall", size: [1.5, 2.3] },
        ivy: { kind: "wall", size: [1.9, 3.85] },
        birdfeeder: { kind: "sill", size: [1.5, 1.3] },
        sofa: {
            kind: "floor",
            size: [4.4, 2.1],
            surface: { y: 1.16, size: [2.9, 0.8], center: [0, 0.3] }
        },
        pinball: { kind: "floor", size: [1.7, 2.8] },
        clawmachine: { kind: "floor", size: [1.8, 1.9] },
        basketball: { kind: "floor", size: [1.7, 2.5] },
        christmastree: { kind: "floor", size: [2.3, 2.3] },
        cardboardbox: { kind: "small", size: [1.9, 1.7] },
        trophy: { kind: "small", size: [0.85, 0.7], tops: [{ on: "bookcase", x: 0, z: 0 }, { on: "dresser", x: 0, z: 0 }] },
        coffeemachine: { kind: "small", size: [1, 1], tops: [{ on: "dresser", x: 0, z: 0 }] },
        donuts: { kind: "small", size: [0.95, 0.95], tops: [{ on: "table", x: 1, z: 0 }] },
        pancakes: { kind: "small", size: [0.95, 0.95], tops: [{ on: "table", x: 0, z: 0 }] },
        ramen: { kind: "small", size: [1, 0.95], tops: [{ on: "desk", x: 0, z: 0.3 }] },
        fruitbasket: { kind: "small", size: [1, 1], tops: [{ on: "table", x: -1, z: 0 }] },
        flowerbasket: { kind: "small", size: [1, 1] },
        pumpkin: { kind: "small", size: [1.05, 1.05] },
        skateboard: { kind: "small", size: [1.9, 0.65] },
        snowman: { kind: "small", size: [1.6, 1.1] },
        nutcracker: { kind: "small", size: [0.8, 0.65], tops: [{ on: "fireplace", x: 0, z: 0 }] },
        penguin: { kind: "small", size: [1.15, 1], tops: [{ on: "bed", x: -0.7, z: 1.3 }] },
        fox: { kind: "small", size: [1.35, 1.05], tops: [{ on: "sofa", x: 0.9, z: 0.2 }] },
        wreath: { kind: "wall", size: [1.5, 1.6] }
    };
    var hangs = function (def) { return def.kind === "wall" || def.kind === "sill"; };
    function sanitizeSpot(id, raw) {
        var def = ITEMS[id];
        if (!def || def.kind === "pet" || raw === null || typeof raw !== "object")
            return null;
        var ok = function () {
            var values = [];
            for (var _i = 0; _i < arguments.length; _i++) {
                values[_i] = arguments[_i];
            }
            return values.every(function (v) { return Number.isFinite(v) && Math.abs(v) < 100; });
        };
        if (hangs(def)) {
            return (raw.wall === "x" || raw.wall === "z") && ok(raw.u, raw.v) ? { wall: raw.wall, u: raw.u, v: raw.v } : null;
        }
        if (!ok(raw.x, raw.z) || !Number.isInteger(raw.r) || raw.r < 0 || raw.r > 3)
            return null;
        var spot = { x: raw.x, z: raw.z, r: raw.r };
        if (raw.on !== void 0) {
            if (def.kind !== "small" || !ITEMS[raw.on] || !ITEMS[raw.on].surface)
                return null;
            spot.on = raw.on;
        }
        return spot;
    }
    // docs/game-pace.js
    var game_pace_exports = {};
    __export(game_pace_exports, {
        addEffort: function () { return addEffort; },
        dayNumber: function () { return dayNumber; },
        migratePace: function () { return migratePace; },
        payOut: function () { return payOut; },
        removeEffort: function () { return removeEffort; },
        rewardRate: function () { return rewardRate; }
    });
    var REFERENCE_EFFORT = 80;
    var SCALING = 0.8;
    var RATE_MIN = 0.1;
    var RATE_MAX = 2;
    var USUAL_DAYS = 7;
    var LONG_DAYS = 28;
    var LONG_SHARE = 1 / 3;
    function dayNumber(ts, startHour) {
        var _a;
        if (startHour === void 0) { startHour = (_a = state.dayStartHour) !== null && _a !== void 0 ? _a : 0; }
        var d = new Date(ts);
        d.setHours(d.getHours() - startHour);
        return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    }
    function dropOldDays(pace, today) {
        var e_2, _a;
        try {
            for (var _b = __values(Object.keys(pace.effort)), _c = _b.next(); !_c.done; _c = _b.next()) {
                var day = _c.value;
                if (Number(day) < today - LONG_DAYS)
                    delete pace.effort[day];
            }
        }
        catch (e_2_1) { e_2 = { error: e_2_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_2) throw e_2.error; }
        }
    }
    function effortOfDays(lastDay, count) {
        var sum = 0;
        for (var day = lastDay - count + 1; day <= lastDay; day++)
            sum += state.pace.effort[day] || 0;
        return sum;
    }
    function usualDayAt(lastDay) {
        if (state.pace.firstDay === null)
            return 0;
        var days = lastDay - state.pace.firstDay + 1;
        if (days <= 0)
            return 0;
        var recent = effortOfDays(lastDay, USUAL_DAYS);
        if (days < USUAL_DAYS)
            return (recent / USUAL_DAYS + recent / days) / 2;
        var long = Math.min(days, LONG_DAYS);
        return Math.max(recent / USUAL_DAYS, effortOfDays(lastDay, long) / long * LONG_SHARE);
    }
    function rewardRate(now) {
        if (now === void 0) { now = Date.now(); }
        var today = dayNumber(now);
        var usual = Math.max(usualDayAt(today - 1), usualDayAt(today));
        if (usual <= 0)
            return RATE_MAX;
        return Math.min(RATE_MAX, Math.max(RATE_MIN, Math.pow((REFERENCE_EFFORT / usual), SCALING)));
    }
    function addEffort(effort, now) {
        if (now === void 0) { now = Date.now(); }
        var pace = state.pace;
        var day = dayNumber(now);
        if (pace.firstDay === null)
            pace.firstDay = day;
        pace.effort[day] = (pace.effort[day] || 0) + effort;
        dropOldDays(pace, day);
        return { effort: effort, effortDay: day };
    }
    function removeEffort(_a) {
        var effort = _a.effort, effortDay = _a.effortDay;
        var pace = state.pace;
        if (!effort || !(effortDay in pace.effort))
            return;
        pace.effort[effortDay] = Math.max(0, pace.effort[effortDay] - effort);
    }
    function payOut(coins, xp) {
        var whole = function (key, amount) {
            var total = state.rewardCarry[key] + amount;
            var paid = Math.floor(total + 1e-9);
            state.rewardCarry[key] = Math.max(0, total - paid);
            return paid;
        };
        return { coins: whole("coins", coins), xp: whole("xp", xp) };
    }
    function paceFromLog(log, startHour) {
        var e_3, _a;
        var _b;
        var pace = { firstDay: null, effort: {} };
        try {
            for (var log_1 = __values(log), log_1_1 = log_1.next(); !log_1_1.done; log_1_1 = log_1.next()) {
                var entry = log_1_1.value;
                if (!entry.completedAt)
                    continue;
                var day = dayNumber(entry.completedAt, startHour);
                pace.firstDay = pace.firstDay === null ? day : Math.min(pace.firstDay, day);
                pace.effort[day] = (pace.effort[day] || 0) + ((_b = EFFORT[entry.difficulty]) !== null && _b !== void 0 ? _b : FUN_TASK_EFFORT);
            }
        }
        catch (e_3_1) { e_3 = { error: e_3_1 }; }
        finally {
            try {
                if (log_1_1 && !log_1_1.done && (_a = log_1.return)) _a.call(log_1);
            }
            finally { if (e_3) throw e_3.error; }
        }
        return pace;
    }
    function migratePace(raw, log, startHour) {
        var e_4, _a;
        var effort = raw && typeof raw === "object" ? raw.effort : null;
        if (!effort || typeof effort !== "object")
            return paceFromLog(log, startHour);
        var pace = { firstDay: Number.isInteger(raw.firstDay) ? raw.firstDay : null, effort: {} };
        try {
            for (var _b = __values(Object.entries(effort)), _c = _b.next(); !_c.done; _c = _b.next()) {
                var _d = __read(_c.value, 2), day = _d[0], value = _d[1];
                if (Number.isInteger(Number(day)) && Number.isFinite(value) && value > 0)
                    pace.effort[day] = value;
            }
        }
        catch (e_4_1) { e_4 = { error: e_4_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_4) throw e_4.error; }
        }
        return pace;
    }
    // docs/game-rules.js
    var game_rules_exports = {};
    __export(game_rules_exports, {
        WEEKDAY_LABELS: function () { return WEEKDAY_LABELS; },
        nextRuleOccurrence: function () { return nextRuleOccurrence; },
        normalizeRule: function () { return normalizeRule; },
        normalizeSlot: function () { return normalizeSlot; },
        normalizeTimeOfDay: function () { return normalizeTimeOfDay; },
        timeOfDayToMs: function () { return timeOfDayToMs; }
    });
    var WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    function normalizeTimeOfDay(v) {
        if (typeof v !== "string")
            return null;
        var m = /^(\d{1,2}):(\d{2})$/.exec(v.trim());
        if (!m)
            return null;
        var h = Math.min(23, Math.max(0, Number(m[1])));
        var min = Math.min(59, Math.max(0, Number(m[2])));
        return "".concat(String(h).padStart(2, "0"), ":").concat(String(min).padStart(2, "0"));
    }
    function timeOfDayToMs(time) {
        var _a = __read(time.split(":").map(Number), 2), h = _a[0], m = _a[1];
        return (h * 60 + m) * 6e4;
    }
    function normalizeSlot(raw) {
        if (!raw || typeof raw !== "object")
            return null;
        var weekday = Math.floor(Number(raw.weekday));
        var time = normalizeTimeOfDay(raw.time);
        if (!Number.isFinite(weekday) || weekday < 0 || weekday > 6 || !time)
            return null;
        return { weekday: weekday, time: time };
    }
    function normalizeRule(raw, _a) {
        var _b = _a === void 0 ? {} : _a, _c = _b.allowOffset, allowOffset = _c === void 0 ? true : _c;
        if (!raw || typeof raw !== "object")
            return null;
        if (raw.kind === "none")
            return null;
        if (raw.kind === "fixed") {
            var slots = Array.isArray(raw.slots) ? raw.slots.map(normalizeSlot).filter(Boolean) : [];
            return slots.length ? { kind: "fixed", slots: slots } : null;
        }
        if (raw.kind === "monthly") {
            var weekday = Math.floor(Number(raw.weekday));
            var time = normalizeTimeOfDay(raw.time);
            if (!Number.isFinite(weekday) || weekday < 0 || weekday > 6 || !time)
                return null;
            return { kind: "monthly", weekday: weekday, first: raw.first !== false, time: time };
        }
        if (raw.kind === "offset" && allowOffset) {
            var ms = Math.floor(Number(raw.ms));
            return Number.isFinite(ms) && ms > 0 ? { kind: "offset", ms: ms } : null;
        }
        return null;
    }
    function daysInMonthOf(year, month) {
        return new Date(year, month + 1, 0).getDate();
    }
    function nthWeekdayOfMonthLocal(year, month, weekday, first) {
        if (weekday === null || weekday === void 0) {
            return new Date(year, month, 1);
        }
        if (first === false) {
            var lastDay = daysInMonthOf(year, month);
            var back = (new Date(year, month, lastDay).getDay() - weekday + 7) % 7;
            return new Date(year, month, lastDay - back);
        }
        var offset = (weekday - new Date(year, month, 1).getDay() + 7) % 7;
        return new Date(year, month, 1 + offset);
    }
    function nextRuleOccurrence(rule, fromMs) {
        var e_5, _a;
        if (!rule)
            return null;
        if (rule.kind === "offset")
            return fromMs + rule.ms;
        if (rule.kind === "monthly") {
            var base = new Date(fromMs);
            for (var m = 0; m <= 13; m++) {
                var d = nthWeekdayOfMonthLocal(base.getFullYear(), base.getMonth() + m, rule.weekday, rule.first !== false);
                var cand = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() + timeOfDayToMs(rule.time);
                if (cand > fromMs)
                    return cand;
            }
            return null;
        }
        if (rule.kind === "fixed") {
            var best = null;
            try {
                for (var _b = __values(rule.slots), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var slot = _c.value;
                    var d = new Date(fromMs);
                    var addDays = (slot.weekday - d.getDay() + 7) % 7;
                    var cand = new Date(d.getFullYear(), d.getMonth(), d.getDate() + addDays).getTime() + timeOfDayToMs(slot.time);
                    if (cand <= fromMs)
                        cand += 7 * 864e5;
                    if (best === null || cand < best)
                        best = cand;
                }
            }
            catch (e_5_1) { e_5 = { error: e_5_1 }; }
            finally {
                try {
                    if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
                }
                finally { if (e_5) throw e_5.error; }
            }
            return best;
        }
        return null;
    }
    // docs/game-state.js
    function defaultAchievementStats() {
        return {
            totalCompleted: 0,
            morningCompleted: 0,
            nightCompleted: 0,
            bestStreak: 0,
            funCompleted: 0,
            itemMoves: 0,
            weekendCompleted: 0,
            chainedCompleted: 0,
            bonusCompleted: 0,
            chestsOpened: 0,
            dailyGoalsReached: 0,
            coinsSpent: 0,
            itemsBought: 0
        };
    }
    function defaultState() {
        return {
            coins: 0,
            gems: 0,
            dailyCompleted: 0,
            dailyKey: null,
            // the day that dailyCompleted counts
            tasks: [],
            groups: [],
            bin: [],
            // { task, deletedAt }: tasks the user deleted, newest last
            nextId: 1,
            firstTaskStreak: 0,
            lastFirstTaskDayKey: null,
            weeklyCompleted: 0,
            weekKey: null,
            xp: 0,
            pace: { firstDay: null, effort: {} },
            // see game-pace.js; effort by day number
            rewardCarry: { coins: 0, xp: 0 },
            // fractions not paid out yet
            chests: [],
            boostUntil: 0,
            boostCooldownUntil: 0,
            lastDailyMilestone: 0,
            lastWeeklyMilestone: 0,
            ownedItems: __spreadArray([], __read(STARTER_ITEMS), false),
            placedItems: STARTER_ITEMS.map(function (id) { return normalizePlaced(id, null); }),
            roomSeed: 0,
            // another number gives another arrangement
            plants: {},
            // itemId -> { at, tasks }: when it was bought, and after how many tasks
            looks: {},
            // itemId -> { used, owned }: ids of LOOKS; used is null for the original look
            achievements: { unlocked: [], stats: defaultAchievementStats() },
            dayStartHour: 0,
            uiSheetHeightVh: 0,
            roomEnabled: true,
            companion: COMPANIONS[0].id,
            autoRemoveCompletedDays: 0,
            streakFreezes: 0,
            iceAgeUntil: 0,
            maxStreakSum: 0,
            createdAt: Date.now(),
            lastExportAt: 0,
            backupReminderSnoozedAt: 0,
            completionLog: [],
            lastWeekReviewKey: null,
            assistantActions: []
            // what an AI assistant did last and can undo, see game-assistant.js
        };
    }
    var state = defaultState();
    function isRecord(v) {
        return v !== null && typeof v === "object" && !Array.isArray(v);
    }
    function num(v, fallback) {
        return typeof v === "number" && Number.isFinite(v) ? v : fallback;
    }
    function str(v, fallback) {
        return typeof v === "string" ? v : fallback;
    }
    var MIGRATE_REWARD = function (raw) { return isRecord(raw) ? {
        coins: num(raw.coins, 0),
        gems: num(raw.gems, 0),
        xp: num(raw.xp, 0),
        chestEarned: raw.chestEarned === true,
        chestId: num(raw.chestId, null),
        firstTaskDay: num(raw.firstTaskDay, 0),
        effort: num(raw.effort, 0),
        effortDay: num(raw.effortDay, 0)
    } : null; };
    var MIGRATE_SUBTASK_REWARD = function (raw) { return isRecord(raw) ? {
        coins: num(raw.coins, 0),
        gems: num(raw.gems, 0),
        xp: num(raw.xp, 0),
        effort: num(raw.effort, 0),
        effortDay: num(raw.effortDay, 0)
    } : null; };
    function migrateSubtask(st) {
        return {
            id: num(st.id, 0),
            title: str(st.title, "Untitled"),
            difficulty: st.difficulty in COIN_REWARD ? st.difficulty : "easy",
            done: st.done === true,
            chainedAfter: num(st.chainedAfter, 0),
            reward: MIGRATE_SUBTASK_REWARD(st.reward)
        };
    }
    function normalizeNotifyBefore(v) {
        return typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null;
    }
    var TASK_FIELD_MIGRATORS = {
        id: function (raw, i) { return num(raw.id, i + 1); },
        title: function (raw) { return str(raw.title, "Untitled"); },
        // schema 4: list kept only "group"; schema 5 drops the field (groups live in
        // state.groups). importance/fun still fall back to the old list values.
        importance: function (raw) {
            var n = num(raw.importance, NaN);
            if (Number.isFinite(n))
                return Math.min(10, Math.max(0, Math.round(n)));
            return raw.list === "backlog" ? 2 : raw.list === "fun" ? 3 : 5;
        },
        fun: function (raw) { return raw.fun === true || raw.list === "fun"; },
        funPaid: function (raw) { return typeof raw.funPaid === "number" ? raw.funPaid : raw.fun === true || raw.list === "fun" ? 0 : null; },
        difficulty: function (raw) { return raw.difficulty in COIN_REWARD ? raw.difficulty : "easy"; },
        repeat: function (raw) { return REPEAT_VALUES.includes(raw.repeat) ? raw.repeat : "none"; },
        done: function (raw) { return raw.done === true; },
        createdAt: function (raw) { return num(raw.createdAt, Date.now()); },
        completedAt: function (raw) { return typeof raw.completedAt === "number" ? raw.completedAt : null; },
        streak: function (raw) { return num(raw.streak, 0); },
        streakDayKeys: function (raw) { return Array.isArray(raw.streakDayKeys) ? raw.streakDayKeys.filter(function (k) { return typeof k === "string"; }) : []; },
        bonus: function (raw) { return raw.bonus === true; },
        backupReminder: function (raw) { return raw.backupReminder === true; },
        deadline: function (raw) { return typeof raw.deadline === "number" ? raw.deadline : null; },
        deadlineEnabled: function (raw) { return raw.deadlineEnabled !== false; },
        deadlineRule: function (raw) { return normalizeRule(raw.deadlineRule, { allowOffset: true }); },
        resetRule: function (raw) { return normalizeRule(raw.resetRule, { allowOffset: true }); },
        ignoreRule: function (raw) { return normalizeRule(raw.ignoreRule, { allowOffset: false }); },
        // when the ignore button was tapped; null = not ignored by hand
        ignoredAt: function (raw) { return typeof raw.ignoredAt === "number" ? raw.ignoredAt : null; },
        // lead time of the deadline notification; null = no notification
        notifyBeforeMs: function (raw) { return normalizeNotifyBefore(raw.notifyBeforeMs); },
        repeatTime: function (raw) { return num(raw.repeatTime, NaN); },
        repeatAfterCompletion: function (raw) { return raw.repeatAfterCompletion === true || raw.repeatCustomFromCompletion === true; },
        repeatWeekdays: function (raw) { return normalizeWeekdays(raw.repeatWeekdays, raw.repeatWeekday); },
        repeatMonthlyWeekday: function (raw) { return raw.repeatMonthlyWeekday == null ? null : Math.min(6, Math.max(0, Math.floor(num(raw.repeatMonthlyWeekday, 0)))); },
        repeatMonthlyFirst: function (raw) { return raw.repeatMonthlyFirst === true; },
        repeatCustomMs: function (raw) { return Math.max(6e4, num(raw.repeatCustomMs, CUSTOM_REPEAT_DEFAULT_MS)); },
        chainedAfter: function (raw) { return num(raw.chainedAfter, 0); },
        groupId: function (raw) { return typeof raw.groupId === "number" ? raw.groupId : null; },
        pinned: function (raw) { return raw.pinned === true; },
        // the streak that can still be repaired, see breakStreak in game-schedule.js
        brokenStreak: function (raw) { return isRecord(raw.brokenStreak) && num(raw.brokenStreak.streak, 0) > 0 && Array.isArray(raw.brokenStreak.dayKeys) ? {
            streak: raw.brokenStreak.streak,
            dayKeys: raw.brokenStreak.dayKeys.filter(function (k) { return typeof k === "string"; }),
            until: num(raw.brokenStreak.until, 0)
        } : null; },
        streakFreezeKey: function (raw) { return typeof raw.streakFreezeKey === "string" ? raw.streakFreezeKey : null; },
        timeLimit: function (raw) { return num(raw.timeLimit, 0); },
        startedAt: function (raw) { return num(raw.startedAt, 0); },
        // Before 0.132.0 nothing was counted, and difficultySuggested was true once a
        // task had reached a streak of 5, which is a good one.
        timesDone: function (raw) { return num(raw.timesDone, num(raw.streak, 0)); },
        bestStreak: function (raw) { return num(raw.bestStreak, raw.difficultySuggested === true ? GOOD_STREAK : 0); },
        difficultySuggested: function (raw) { return ["lower", "raise"].includes(raw.difficultySuggested) ? raw.difficultySuggested : null; },
        completedViaSubtasks: function (raw) { return raw.completedViaSubtasks === true; },
        reward: function (raw) { return MIGRATE_REWARD(raw.reward); },
        subtasks: function (raw) { return Array.isArray(raw.subtasks) ? raw.subtasks.filter(isRecord).map(migrateSubtask) : []; }
    };
    function migrateTask(raw, i) {
        var e_6, _a;
        if (!isRecord(raw))
            return null;
        var task = {};
        try {
            for (var _b = __values(Object.entries(TASK_FIELD_MIGRATORS)), _c = _b.next(); !_c.done; _c = _b.next()) {
                var _d = __read(_c.value, 2), field = _d[0], migrate = _d[1];
                task[field] = migrate(raw, i);
            }
        }
        catch (e_6_1) { e_6 = { error: e_6_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_6) throw e_6.error; }
        }
        return task;
    }
    function ownedItemIds(raw) {
        var saved = Array.isArray(raw.ownedItems) ? raw.ownedItems : [];
        return __spreadArray([], __read(/* @__PURE__ */ new Set(__spreadArray(__spreadArray([], __read(STARTER_ITEMS), false), __read(saved), false))), false).filter(function (id) { return SHOP_ITEMS.some(function (it) { return it.id === id; }); });
    }
    function normalizePlaced(itemId, spot, auto) {
        if (auto === void 0) { auto = null; }
        var clean = sanitizeSpot(itemId, spot);
        return { itemId: itemId, spot: clean, auto: clean && Number.isFinite(auto) ? auto : null, placementVersion: PLACEMENT_VERSION };
    }
    function migratePlacedItems(rawPlaced, ownedIds) {
        var e_7, _a;
        var saved = /* @__PURE__ */ new Map();
        try {
            for (var _b = __values(Array.isArray(rawPlaced) ? rawPlaced : []), _c = _b.next(); !_c.done; _c = _b.next()) {
                var p = _c.value;
                if (isRecord(p) && p.placementVersion === PLACEMENT_VERSION && !saved.has(p.itemId))
                    saved.set(p.itemId, p);
            }
        }
        catch (e_7_1) { e_7 = { error: e_7_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_7) throw e_7.error; }
        }
        return ownedIds.map(function (id) { var _a, _b, _c; return normalizePlaced(id, (_b = (_a = saved.get(id)) === null || _a === void 0 ? void 0 : _a.spot) !== null && _b !== void 0 ? _b : null, (_c = saved.get(id)) === null || _c === void 0 ? void 0 : _c.auto); });
    }
    function migratePlants(raw, ownedIds, tasksDone) {
        var e_8, _a;
        var plants = {};
        try {
            for (var ownedIds_1 = __values(ownedIds), ownedIds_1_1 = ownedIds_1.next(); !ownedIds_1_1.done; ownedIds_1_1 = ownedIds_1.next()) {
                var id = ownedIds_1_1.value;
                if (!GROWTH[id])
                    continue;
                var saved = isRecord(raw) && isRecord(raw[id]) ? raw[id] : {};
                plants[id] = { at: num(saved.at, Date.now()), tasks: num(saved.tasks, tasksDone) };
            }
        }
        catch (e_8_1) { e_8 = { error: e_8_1 }; }
        finally {
            try {
                if (ownedIds_1_1 && !ownedIds_1_1.done && (_a = ownedIds_1.return)) _a.call(ownedIds_1);
            }
            finally { if (e_8) throw e_8.error; }
        }
        return plants;
    }
    function lookFits(itemId, look) {
        if (itemId === COMPANION_ITEM_ID)
            return false;
        return LOOK_SOFT_ITEMS.includes(itemId) ? !look.hard : !look.soft;
    }
    function migrateLooks(raw, ownedIds) {
        var e_9, _a;
        var looks = {};
        var _loop_2 = function (id) {
            var saved = isRecord(raw) && isRecord(raw[id]) ? raw[id] : {};
            var owned = LOOKS.filter(function (look) { return lookFits(id, look) && Array.isArray(saved.owned) && saved.owned.includes(look.id); }).map(function (look) { return look.id; });
            if (owned.length)
                looks[id] = { used: owned.includes(saved.used) ? saved.used : null, owned: owned };
        };
        try {
            for (var ownedIds_2 = __values(ownedIds), ownedIds_2_1 = ownedIds_2.next(); !ownedIds_2_1.done; ownedIds_2_1 = ownedIds_2.next()) {
                var id = ownedIds_2_1.value;
                _loop_2(id);
            }
        }
        catch (e_9_1) { e_9 = { error: e_9_1 }; }
        finally {
            try {
                if (ownedIds_2_1 && !ownedIds_2_1.done && (_a = ownedIds_2.return)) _a.call(ownedIds_2);
            }
            finally { if (e_9) throw e_9.error; }
        }
        return looks;
    }
    function migrateAchievements(raw) {
        var e_10, _a;
        var stats = defaultAchievementStats();
        var rawStats = isRecord(raw) && isRecord(raw.stats) ? raw.stats : {};
        try {
            for (var _b = __values(Object.keys(stats)), _c = _b.next(); !_c.done; _c = _b.next()) {
                var key = _c.value;
                stats[key] = num(rawStats[key], 0);
            }
        }
        catch (e_10_1) { e_10 = { error: e_10_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_10) throw e_10.error; }
        }
        var validIds = new Set(ACHIEVEMENTS.map(function (a) { return a.id; }));
        var unlocked = Array.isArray(raw && raw.unlocked) ? raw.unlocked.filter(function (id) { return validIds.has(id); }) : [];
        return { unlocked: unlocked, stats: stats };
    }
    function migrateCompletionLog(raw) {
        if (!Array.isArray(raw))
            return [];
        return raw.filter(isRecord).map(function (e) {
            var _a;
            return ({
                title: str(e.title, ""),
                difficulty: (_a = e.difficulty) !== null && _a !== void 0 ? _a : null,
                coins: num(e.coins, 0),
                gems: num(e.gems, 0),
                xp: num(e.xp, 0),
                completedAt: num(e.completedAt, 0),
                weekKey: str(e.weekKey, null)
            });
        }).slice(-500);
    }
    function migrateState(raw) {
        var e_11, _a, e_12, _b;
        var _c, _d;
        if (!isRecord(raw))
            return null;
        var ownedIds = ownedItemIds(raw);
        var achievements = migrateAchievements(raw.achievements);
        var rawTasks = Array.isArray(raw.tasks) ? raw.tasks : [];
        var legacyGroupTasks = rawTasks.filter(function (t) { return isRecord(t) && t.list === "group"; });
        var rawGroups = __spreadArray(__spreadArray([], __read(Array.isArray(raw.groups) ? raw.groups : []), false), __read(legacyGroupTasks), false);
        var tasks = rawTasks.filter(function (t) { return !(isRecord(t) && t.list === "group"); }).map(migrateTask).filter(Boolean);
        var seenGroupIds = /* @__PURE__ */ new Set();
        var nextGroupId = tasks.reduce(function (m, t) { return Math.max(m, t.id); }, 0) + 1;
        var freshGroupId = function () {
            while (seenGroupIds.has(nextGroupId))
                nextGroupId++;
            return nextGroupId++;
        };
        var groups = [];
        try {
            for (var _e = __values(rawGroups.filter(isRecord)), _f = _e.next(); !_f.done; _f = _e.next()) {
                var g = _f.value;
                var rawId = num(g.id, 0);
                if (Number.isInteger(rawId) && rawId > 0 && seenGroupIds.has(rawId))
                    continue;
                var id = Number.isInteger(rawId) && rawId > 0 ? rawId : freshGroupId();
                seenGroupIds.add(id);
                groups.push({ id: id, title: str(g.title, "Group"), createdAt: num(g.createdAt, Date.now()) });
            }
        }
        catch (e_11_1) { e_11 = { error: e_11_1 }; }
        finally {
            try {
                if (_f && !_f.done && (_a = _e.return)) _a.call(_e);
            }
            finally { if (e_11) throw e_11.error; }
        }
        try {
            for (var tasks_1 = __values(tasks), tasks_1_1 = tasks_1.next(); !tasks_1_1.done; tasks_1_1 = tasks_1.next()) {
                var t = tasks_1_1.value;
                if (t.groupId !== null && !seenGroupIds.has(t.groupId))
                    t.groupId = null;
            }
        }
        catch (e_12_1) { e_12 = { error: e_12_1 }; }
        finally {
            try {
                if (tasks_1_1 && !tasks_1_1.done && (_b = tasks_1.return)) _b.call(tasks_1);
            }
            finally { if (e_12) throw e_12.error; }
        }
        var bin = (Array.isArray(raw.bin) ? raw.bin : []).filter(function (e) { return isRecord(e) && isRecord(e.task); }).map(function (e, i) { return ({ task: migrateTask(e.task, i), deletedAt: num(e.deletedAt, Date.now()) }); });
        var allIds = __spreadArray(__spreadArray(__spreadArray([], __read(tasks.map(function (t) { return t.id; })), false), __read(bin.map(function (e) { return e.task.id; })), false), __read(groups.map(function (g) { return g.id; })), false);
        var dayStartHour = Math.min(23, Math.max(0, Math.floor(num(raw.dayStartHour, 0))));
        var completionLog = migrateCompletionLog(raw.completionLog);
        var carry = isRecord(raw.rewardCarry) ? raw.rewardCarry : {};
        return {
            coins: num(raw.coins, 0),
            gems: num(raw.gems, 0),
            dailyCompleted: num(raw.dailyCompleted, 0),
            dailyKey: str(raw.dailyKey, str(raw.lastFirstTaskDayKey, null)),
            // not saved before 0.129.2
            tasks: tasks,
            groups: groups,
            bin: bin,
            nextId: num(raw.nextId, allIds.length ? Math.max.apply(Math, __spreadArray([], __read(allIds), false)) + 1 : 1),
            firstTaskStreak: num(raw.firstTaskStreak, 0),
            lastFirstTaskDayKey: str(raw.lastFirstTaskDayKey, null),
            weeklyCompleted: num(raw.weeklyCompleted, 0),
            weekKey: str(raw.weekKey, null),
            xp: num(raw.xp, 0),
            pace: migratePace(raw.pace, completionLog, dayStartHour),
            rewardCarry: { coins: num(carry.coins, 0), xp: num(carry.xp, 0) },
            chests: Array.isArray(raw.chests) ? raw.chests.filter(isRecord).map(function (c) { return ({
                id: num(c.id, 0),
                earnedAt: num(c.earnedAt, 0),
                opened: c.opened === true,
                openedAt: num(c.openedAt, 0),
                openDelayMs: num(c.openDelayMs, CHEST_OPEN_MS),
                contents: null
            }); }) : [],
            boostUntil: num(raw.boostUntil, 0),
            boostCooldownUntil: num(raw.boostCooldownUntil, 0),
            lastDailyMilestone: (_c = raw.lastDailyMilestone) !== null && _c !== void 0 ? _c : 0,
            lastWeeklyMilestone: (_d = raw.lastWeeklyMilestone) !== null && _d !== void 0 ? _d : 0,
            ownedItems: ownedIds,
            placedItems: migratePlacedItems(raw.placedItems, ownedIds),
            plants: migratePlants(raw.plants, ownedIds, achievements.stats.totalCompleted),
            looks: migrateLooks(raw.looks, ownedIds),
            achievements: achievements,
            dayStartHour: dayStartHour,
            uiSheetHeightVh: Math.min(95, Math.max(0, num(raw.uiSheetHeightVh, 0))),
            roomEnabled: raw.roomEnabled !== false,
            roomSeed: Math.max(0, Math.floor(num(raw.roomSeed, 0))),
            companion: (COMPANIONS.find(function (c) { return c.id === raw.companion; }) || COMPANIONS[0]).id,
            autoRemoveCompletedDays: Math.max(0, Math.floor(num(raw.autoRemoveCompletedDays, 0))),
            streakFreezes: num(raw.streakFreezes, 0),
            iceAgeUntil: Math.max(0, num(raw.iceAgeUntil, 0)),
            maxStreakSum: Math.max(0, Math.floor(num(raw.maxStreakSum, 0))),
            createdAt: num(raw.createdAt, Date.now()),
            lastExportAt: num(raw.lastExportAt, 0),
            backupReminderSnoozedAt: num(raw.backupReminderSnoozedAt, 0),
            completionLog: completionLog,
            lastWeekReviewKey: str(raw.lastWeekReviewKey, null),
            assistantActions: Array.isArray(raw.assistantActions) ? raw.assistantActions.filter(isRecord) : []
        };
    }
    function loadState() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY);
            if (!raw)
                return null;
            var data = JSON.parse(raw);
            if (!isRecord(data))
                return null;
            if (data.schemaVersion !== void 0 && data.schemaVersion > SCHEMA_VERSION) {
                return null;
            }
            return migrateState(data.state);
        }
        catch (_a) {
            return null;
        }
    }
    function exportState() {
        return JSON.stringify({ schemaVersion: SCHEMA_VERSION, state: state }, null, 2);
    }
    function noteExport() {
        state.lastExportAt = Date.now();
        saveState();
    }
    function importState(data) {
        if (!isRecord(data) || data.schemaVersion > SCHEMA_VERSION)
            return false;
        var migrated = migrateState(data.state);
        if (!migrated)
            return false;
        Object.assign(state, migrated);
        saveState();
        return true;
    }
    function resetState() {
        Object.assign(state, defaultState());
        try {
            localStorage.removeItem(STORAGE_KEY);
        }
        catch (_a) {
        }
    }
    function totalStreakSum() {
        return state.tasks.reduce(function (sum, t) { return sum + (t.streak > 0 ? t.streak : 0); }, 0);
    }
    function saveState() {
        state.maxStreakSum = Math.max(state.maxStreakSum, totalStreakSum());
        var payload = JSON.stringify({ schemaVersion: SCHEMA_VERSION, state: state });
        try {
            localStorage.setItem(STORAGE_KEY, payload);
        }
        catch (_a) {
        }
        try {
            if (typeof window.__mirrorStateHook === "function")
                window.__mirrorStateHook(payload);
        }
        catch (_b) {
        }
        window.dispatchEvent(new CustomEvent("game-state-changed"));
    }
    function clampWeekdays(raw) {
        if (!Array.isArray(raw))
            return [];
        return __spreadArray([], __read(new Set(raw.map(function (d) { return Math.floor(Number(d)); }).filter(function (d) { return d >= 0 && d <= 6; }))), false).sort(function (a, b) { return a - b; });
    }
    function normalizeWeekdays(raw, legacySingle) {
        var fromArray = clampWeekdays(raw);
        if (fromArray.length > 0)
            return fromArray;
        if (Number.isFinite(legacySingle)) {
            return [Math.min(6, Math.max(0, Math.floor(legacySingle)))];
        }
        return [1];
    }
    var ui = {
        render: function () {
        },
        showToast: function () {
        }
    };
    function emitRender() {
        ui.render();
    }
    function emitToast(message, details, action) {
        ui.showToast(message, details, action);
    }
    function itemIsOwned(id) {
        return state.ownedItems.includes(id);
    }
    // docs/game-schedule.js
    var game_schedule_exports = {};
    __export(game_schedule_exports, {
        breakStreak: function () { return breakStreak; },
        checkRecurringTasks: function () { return checkRecurringTasks; },
        dayKey: function () { return dayKey; },
        daysInMonth: function () { return daysInMonth; },
        enabledAtMs: function () { return enabledAtMs; },
        ignoreWindow: function () { return ignoreWindow; },
        isIgnored: function () { return isIgnored; },
        isOverdue: function () { return isOverdue; },
        isoWeek: function () { return isoWeek; },
        isoWeekKey: function () { return isoWeekKey; },
        nextDeadlineFor: function () { return nextDeadlineFor; },
        nextOccurrence: function () { return nextOccurrence; },
        nextTimeOfDay: function () { return nextTimeOfDay; },
        nthWeekdayOfMonth: function () { return nthWeekdayOfMonth; },
        prevRepeatKey: function () { return prevRepeatKey; },
        randomMultiplier: function () { return randomMultiplier; },
        repairableStreak: function () { return repairableStreak; },
        repeatKey: function () { return repeatKey; },
        streakBonus: function () { return streakBonus; },
        streakEndsAt: function () { return streakEndsAt; },
        streakFreezeKeyFor: function () { return streakFreezeKeyFor; },
        streakHasFailed: function () { return streakHasFailed; },
        timeOfDayMs: function () { return timeOfDayMs; }
    });
    function randomMultiplier() {
        return MULTIPLIER_MIN + Math.random() * (MULTIPLIER_MAX - MULTIPLIER_MIN);
    }
    function streakBonus(streak) {
        if (streak < STREAK_BONUS_START_DAY)
            return 1;
        var extraDays = streak - STREAK_BONUS_START_DAY + 1;
        return Math.min(STREAK_BONUS_MAX, 1 + extraDays * STREAK_BONUS_PER_DAY);
    }
    function isOverdue(task, now) {
        if (now === void 0) { now = Date.now(); }
        if (!task.deadline || task.deadlineEnabled === false && task.repeat !== "none")
            return false;
        return task.deadline < now;
    }
    function shiftedDate(ts) {
        var _a;
        var d = new Date(ts);
        d.setHours(d.getHours() - ((_a = state.dayStartHour) !== null && _a !== void 0 ? _a : 0));
        return d;
    }
    function dayKey(ts) {
        var d = shiftedDate(ts);
        return "".concat(d.getFullYear(), "-").concat(d.getMonth() + 1, "-").concat(d.getDate());
    }
    function customKey(ts) {
        return "at-".concat(ts);
    }
    function customKeyTime(key) {
        var n = Number(key.split("-").pop());
        return key.startsWith("at-") ? n : (n + 1) * 3e5 - 1;
    }
    var REPEAT_KEY_BUILDERS = {
        custom: function (ts) { return customKey(ts); },
        weekly: function (ts) {
            var d = shiftedDate(ts);
            return "".concat(isoWeekYear(d), "-W").concat(isoWeek(d));
        },
        monthly: function (ts) {
            var d = shiftedDate(ts);
            return "".concat(d.getFullYear(), "-").concat(d.getMonth() + 1);
        }
    };
    function repeatKey(task, ts) {
        var builder = REPEAT_KEY_BUILDERS[task.repeat];
        return builder ? builder(ts) : dayKey(ts);
    }
    function isoWeek(d) {
        var date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
        var dayNum = (date.getUTCDay() + 6) % 7;
        date.setUTCDate(date.getUTCDate() - dayNum + 3);
        var firstThursday = new Date(Date.UTC(date.getUTCFullYear(), 0, 4));
        var firstDayNum = (firstThursday.getUTCDay() + 6) % 7;
        firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNum + 3);
        return 1 + Math.round((date - firstThursday) / 6048e5);
    }
    function isoWeekYear(d) {
        var dayNum = (d.getDay() + 6) % 7;
        return new Date(d.getFullYear(), d.getMonth(), d.getDate() - dayNum + 3).getFullYear();
    }
    function prevRepeatKey(task, ts) {
        if (task.repeat === "monthly") {
            var d2 = shiftedDate(ts);
            var prev = new Date(d2.getFullYear(), d2.getMonth() - 1, 1);
            return "".concat(prev.getFullYear(), "-").concat(prev.getMonth() + 1);
        }
        if (task.repeat === "weekly") {
            var d2 = new Date(ts);
            d2.setDate(d2.getDate() - 7);
            return repeatKey(task, d2.getTime());
        }
        var d = new Date(ts);
        d.setDate(d.getDate() - 1);
        return dayKey(d.getTime());
    }
    function nextTimeOfDay(minutes) {
        var next = /* @__PURE__ */ new Date();
        next.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
        if (next.getTime() <= Date.now())
            next.setDate(next.getDate() + 1);
        return next.getTime();
    }
    function timeOfDayMs(repeatTime) {
        return Number.isFinite(repeatTime) ? Math.floor(repeatTime / 60) * 36e5 + repeatTime % 60 * 6e4 : 0;
    }
    function nextOccurrence(task, fromMs) {
        if (fromMs === void 0) { fromMs = Date.now(); }
        var repeat = task.repeat;
        if (repeat === "custom") {
            var interval = task.repeatCustomMs || CUSTOM_REPEAT_DEFAULT_MS;
            if (task.repeatAfterCompletion)
                return fromMs + interval;
            var anchor = task.createdAt || fromMs;
            var n = Math.floor((fromMs - anchor) / interval) + 1;
            return anchor + n * interval;
        }
        var base = Number.isFinite(fromMs) ? fromMs : Date.now();
        var d = new Date(base);
        var tod = timeOfDayMs(task.repeatTime);
        if (repeat === "daily") {
            d.setDate(d.getDate() + 1);
            d.setHours(0, 0, 0, 0);
            d.setTime(d.getTime() + tod);
            if (d.getTime() <= base)
                d.setTime(d.getTime() + 864e5);
            return d.getTime();
        }
        if (repeat === "weekly") {
            var weekdays = task.repeatWeekdays || [];
            for (var offset = 0; offset <= 7; offset++) {
                var candidate = new Date(base);
                candidate.setDate(candidate.getDate() + offset);
                if (!weekdays.includes(candidate.getDay()))
                    continue;
                candidate.setHours(0, 0, 0, 0);
                candidate.setTime(candidate.getTime() + tod);
                if (candidate.getTime() > base)
                    return candidate.getTime();
            }
            return Infinity;
        }
        if (repeat === "monthly") {
            for (var m = 1; m <= 2; m++) {
                var next = nthWeekdayOfMonth(d.getFullYear(), d.getMonth() + m, task.repeatMonthlyWeekday, task.repeatMonthlyFirst !== false);
                next.setHours(0, 0, 0, 0);
                next.setTime(next.getTime() + tod);
                if (next.getTime() > base)
                    return next.getTime();
            }
            return Infinity;
        }
        return Infinity;
    }
    function nextDeadlineFor(task, fromMs) {
        var _a;
        if (fromMs === void 0) { fromMs = Date.now(); }
        if (task.deadlineRule) {
            var base = task.deadlineRule.kind === "offset" ? (_a = task.completedAt) !== null && _a !== void 0 ? _a : fromMs : fromMs;
            var at = nextRuleOccurrence(task.deadlineRule, base);
            if (at !== null)
                return at;
        }
        return nextOccurrence(task, fromMs);
    }
    function ignoreWindow(task, now) {
        var e_13, _a;
        if (now === void 0) { now = Date.now(); }
        if (task.ignoredAt !== null && now >= task.ignoredAt) {
            var end = resetAfter(task, task.ignoredAt);
            if (now < end)
                return { start: task.ignoredAt, end: end };
        }
        var rule = task.ignoreRule;
        if (!rule || rule.kind !== "fixed" || !rule.slots.length)
            return null;
        var start = null;
        try {
            for (var _b = __values(rule.slots), _c = _b.next(); !_c.done; _c = _b.next()) {
                var slot = _c.value;
                var d = new Date(now);
                var back = (d.getDay() - slot.weekday + 7) % 7;
                var cand = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back).getTime() + timeOfDayToMs(slot.time);
                if (cand > now)
                    cand -= 7 * 864e5;
                if (start === null || cand > start)
                    start = cand;
            }
        }
        catch (e_13_1) { e_13 = { error: e_13_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_13) throw e_13.error; }
        }
        if (start === null || now < start)
            return null;
        var resetAt = task.resetRule ? nextRuleOccurrence(task.resetRule, start) : nextOccurrence(task, start);
        if (resetAt === null || !Number.isFinite(resetAt))
            return { start: start, end: Infinity };
        if (now >= resetAt)
            return null;
        return { start: start, end: resetAt };
    }
    function isIgnored(task, now) {
        if (now === void 0) { now = Date.now(); }
        return ignoreWindow(task, now) !== null;
    }
    function enabledAtMs(task, now) {
        if (now === void 0) { now = Date.now(); }
        if (task.done && task.completedAt != null && task.repeat !== "none" && task.repeat !== "manual") {
            var r = task.resetRule ? nextRuleOccurrence(task.resetRule, task.completedAt) : nextOccurrence(task, task.completedAt);
            return r !== null && Number.isFinite(r) ? r : null;
        }
        var win = ignoreWindow(task, now);
        if (win && Number.isFinite(win.end))
            return win.end;
        return null;
    }
    function daysInMonth(year, month) {
        return new Date(year, month + 1, 0).getDate();
    }
    function nthWeekdayOfMonth(year, month, weekday, first) {
        if (weekday === null || weekday === void 0) {
            return new Date(year, month, 1);
        }
        if (first === false) {
            var lastDay = daysInMonth(year, month);
            var back = (new Date(year, month, lastDay).getDay() - weekday + 7) % 7;
            return new Date(year, month, lastDay - back);
        }
        var offset = (weekday - new Date(year, month, 1).getDay() + 7) % 7;
        return new Date(year, month, 1 + offset);
    }
    function resetAfter(task, ts) {
        var at = task.resetRule ? nextRuleOccurrence(task.resetRule, ts) : nextOccurrence(task, ts);
        return at === null ? Infinity : at;
    }
    function customStreakEnd(task) {
        var last = customKeyTime(task.streakDayKeys[task.streakDayKeys.length - 1]);
        var end = resetAfter(task, resetAfter(task, last));
        var frozenUntil = task.streakFreezeKey ? customKeyTime(task.streakFreezeKey) : 0;
        return Math.max(end, frozenUntil);
    }
    function streakFreezeKeyFor(task, now) {
        return task.repeat === "custom" ? customKey(resetAfter(task, now)) : prevRepeatKey(task, now);
    }
    function streakHasFailed(task, now) {
        if (state.iceAgeUntil > now)
            return false;
        if (task.streak === 0 || task.streakDayKeys.length === 0)
            return false;
        if (task.repeat === "custom")
            return now >= customStreakEnd(task);
        var lastKey = task.streakDayKeys[task.streakDayKeys.length - 1];
        var currentKey = repeatKey(task, now);
        if (lastKey === currentKey)
            return false;
        var prevKey = prevRepeatKey(task, now);
        if (lastKey === prevKey)
            return false;
        if (task.streakFreezeKey === prevKey)
            return false;
        return true;
    }
    function periodStart(task, ts, offset) {
        var _a;
        var d = shiftedDate(ts);
        var _b = __read([d.getFullYear(), d.getMonth(), d.getDate(), (_a = state.dayStartHour) !== null && _a !== void 0 ? _a : 0], 4), y = _b[0], m = _b[1], day = _b[2], h = _b[3];
        if (task.repeat === "monthly")
            return new Date(y, m + offset, 1, h).getTime();
        if (task.repeat === "weekly")
            return new Date(y, m, day - (d.getDay() + 6) % 7 + 7 * offset, h).getTime();
        return new Date(y, m, day + offset, h).getTime();
    }
    function streakEndsAt(task, now) {
        if (now === void 0) { now = Date.now(); }
        if (task.streak === 0 || task.streakDayKeys.length === 0)
            return null;
        var from = Math.max(now, state.iceAgeUntil);
        if (task.repeat === "custom")
            return Math.max(from, customStreakEnd(task));
        if (streakHasFailed(task, from))
            return from;
        for (var i = 1; i <= 4; i++) {
            var start = periodStart(task, from, i);
            if (streakHasFailed(task, start))
                return start;
        }
        return null;
    }
    function streakLostAt(task, now) {
        if (task.repeat === "custom")
            return Math.max(customStreakEnd(task), state.iceAgeUntil);
        var lostAt = now;
        for (var i = 0; lostAt > now - STREAK_REPAIR_MS; i--) {
            var start = periodStart(task, now, i);
            if (!streakHasFailed(task, start))
                return state.iceAgeUntil > start ? state.iceAgeUntil : lostAt;
            lostAt = start;
        }
        return lostAt;
    }
    function repairableStreak(task, now) {
        if (now === void 0) { now = Date.now(); }
        return task.brokenStreak && now < task.brokenStreak.until ? task.brokenStreak : null;
    }
    function breakStreak(task, now) {
        var until = streakLostAt(task, now) + STREAK_REPAIR_MS;
        var waiting = repairableStreak(task, now);
        if (task.streak >= STREAK_REPAIR_MIN && until > now && !(waiting && waiting.streak > task.streak)) {
            task.brokenStreak = { streak: task.streak, dayKeys: task.streakDayKeys, until: until };
        }
        task.bestStreak = Math.max(task.bestStreak, task.streak);
        task.streak = 0;
        task.streakDayKeys = [];
    }
    function checkRecurringTasks() {
        var e_14, _a, e_15, _b;
        var now = Date.now();
        var changed = false;
        try {
            for (var _c = __values(state.tasks), _d = _c.next(); !_d.done; _d = _c.next()) {
                var task = _d.value;
                if (task.repeat === "none" || task.repeat === "manual")
                    continue;
                var closedAt = task.done ? task.completedAt : task.ignoredAt;
                if (closedAt !== null) {
                    if (resetAfter(task, closedAt) <= now) {
                        task.done = false;
                        task.completedAt = null;
                        task.ignoredAt = null;
                        try {
                            for (var _e = (e_15 = void 0, __values(task.subtasks)), _f = _e.next(); !_f.done; _f = _e.next()) {
                                var st = _f.value;
                                st.done = false;
                                st.reward = null;
                            }
                        }
                        catch (e_15_1) { e_15 = { error: e_15_1 }; }
                        finally {
                            try {
                                if (_f && !_f.done && (_b = _e.return)) _b.call(_e);
                            }
                            finally { if (e_15) throw e_15.error; }
                        }
                        var next = nextDeadlineFor(task, now);
                        task.deadline = next === null || next === Infinity ? task.deadline : next;
                        var hadBonus = task.bonus;
                        task.bonus = Math.random() < BONUS_TASK_RATE;
                        if (task.bonus && !hadBonus)
                            emitToast("".concat(ICONS.star, " \"").concat(task.title, "\" has a bonus reward this time!"));
                        if (hadBonus !== task.bonus)
                            changed = true;
                        changed = true;
                    }
                }
                else if (task.deadline && task.deadline <= now && task.deadlineEnabled !== false) {
                    var resetAt = task.resetRule ? nextRuleOccurrence(task.resetRule, task.deadline) : nextOccurrence(task, task.deadline);
                    if (resetAt !== null && Number.isFinite(resetAt) && resetAt <= now) {
                        var next = nextDeadlineFor(task, now);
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
                        emitToast("".concat(ICONS.flag, " Streak freeze used ").concat(ICONS.emDash, " \"").concat(task.title, "\" keeps its ").concat(ICONS.fire, " ").concat(task.streak, " streak"));
                    }
                    else {
                        breakStreak(task, now);
                    }
                    changed = true;
                }
                if (task.brokenStreak && !repairableStreak(task, now)) {
                    task.brokenStreak = null;
                    changed = true;
                }
            }
        }
        catch (e_14_1) { e_14 = { error: e_14_1 }; }
        finally {
            try {
                if (_d && !_d.done && (_a = _c.return)) _a.call(_c);
            }
            finally { if (e_14) throw e_14.error; }
        }
        if (changed) {
            saveState();
            emitRender();
        }
    }
    function isoWeekKey(ts) {
        var d = shiftedDate(ts);
        return "".concat(isoWeekYear(d), "-").concat(isoWeek(d));
    }
    // docs/game-progression.js
    var game_progression_exports = {};
    __export(game_progression_exports, {
        applyFirstTaskBonus: function () { return applyFirstTaskBonus; },
        chestReady: function () { return chestReady; },
        firstTaskTier: function () { return firstTaskTier; },
        isBoostActive: function () { return isBoostActive; },
        levelFromXp: function () { return levelFromXp; },
        levelPercent: function () { return levelPercent; },
        levelStartXp: function () { return levelStartXp; },
        maybeStartBoost: function () { return maybeStartBoost; },
        nextFirstTaskBonus: function () { return nextFirstTaskBonus; },
        reopenFirstTaskBonus: function () { return reopenFirstTaskBonus; },
        rolloverCheckpoints: function () { return rolloverCheckpoints; },
        xpForLevel: function () { return xpForLevel; }
    });
    function firstTaskTier(streak) {
        if (streak >= 7)
            return "day7";
        if (streak >= 3)
            return "day3_6";
        return "day1_2";
    }
    function xpForLevel(level) {
        return XP_BASE_LEVEL * level * (level + 1) / 2;
    }
    function levelFromXp(xp) {
        var level = 1;
        while (xp >= xpForLevel(level + 1))
            level++;
        return level;
    }
    function levelStartXp(level) {
        return level === 1 ? 0 : xpForLevel(level);
    }
    function levelPercent(xp) {
        var level = levelFromXp(state.xp);
        return xp / (levelStartXp(level + 1) - levelStartXp(level)) * 100;
    }
    function chestReady(chest) {
        var _a;
        if (chest.opened)
            return false;
        var openDelay = (_a = chest.openDelayMs) !== null && _a !== void 0 ? _a : CHEST_OPEN_MS;
        return Date.now() - chest.earnedAt >= openDelay;
    }
    function isBoostActive() {
        return Date.now() < state.boostUntil;
    }
    function maybeStartBoost() {
        if (isBoostActive())
            return;
        if (Date.now() < state.boostCooldownUntil)
            return;
        if (Math.random() >= BOOST_CHANCE_PER_COMPLETION)
            return;
        state.boostUntil = Date.now() + BOOST_DURATION_MS;
        state.boostCooldownUntil = state.boostUntil + BOOST_COOLDOWN_MS;
        emitToast("".concat(ICONS.bolt, " Reward boost active! x").concat(BOOST_MULT, " for 1h"));
    }
    function rolloverCheckpoints() {
        var now = Date.now();
        var today = dayKey(now);
        var changed = false;
        if (state.dailyKey !== today) {
            state.dailyKey = today;
            state.dailyCompleted = 0;
            state.lastDailyMilestone = 0;
            changed = true;
        }
        var week = isoWeekKey(now);
        if (state.weekKey !== week) {
            state.weekKey = week;
            state.weeklyCompleted = 0;
            state.lastWeeklyMilestone = 0;
            changed = true;
        }
        if (changed)
            saveState();
    }
    function previousDayKey(now) {
        var yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        return dayKey(yesterday.getTime());
    }
    function nextFirstTaskBonus(now) {
        if (now === void 0) { now = Date.now(); }
        if (state.lastFirstTaskDayKey === dayKey(now))
            return null;
        var streak = state.lastFirstTaskDayKey === previousDayKey(now) ? state.firstTaskStreak + 1 : 1;
        var tier = firstTaskTier(streak);
        return { streak: streak, coins: Math.round(FIRST_TASK_COINS_MULT[tier] * 10), gemChance: FIRST_TASK_GEM_CHANCE[tier] };
    }
    function applyFirstTaskBonus() {
        var now = Date.now();
        var bonus = nextFirstTaskBonus(now);
        if (!bonus)
            return null;
        state.firstTaskStreak = bonus.streak;
        state.lastFirstTaskDayKey = dayKey(now);
        var gems = Math.random() < bonus.gemChance ? GEM_BONUS_AMOUNT : 0;
        return { coins: bonus.coins, gems: gems, streak: bonus.streak };
    }
    function reopenFirstTaskBonus(streak, completedAt, now) {
        if (now === void 0) { now = Date.now(); }
        var today = dayKey(now);
        if (state.lastFirstTaskDayKey !== today || dayKey(completedAt) !== today)
            return;
        state.firstTaskStreak = Math.max(0, streak - 1);
        state.lastFirstTaskDayKey = streak > 1 ? previousDayKey(now) : null;
    }
    // docs/game-rewards.js
    var game_rewards_exports = {};
    __export(game_rewards_exports, {
        achievementById: function () { return achievementById; },
        achievementIsUnlocked: function () { return achievementIsUnlocked; },
        achievementProgressFromCompletion: function () { return achievementProgressFromCompletion; },
        announceAchievements: function () { return announceAchievements; },
        announceLevelUp: function () { return announceLevelUp; },
        applyTimeBonus: function () { return applyTimeBonus; },
        awardSubtask: function () { return awardSubtask; },
        baseReward: function () { return baseReward; },
        buildRewardMessage: function () { return buildRewardMessage; },
        clawBackMilestone: function () { return clawBackMilestone; },
        computeReward: function () { return computeReward; },
        earnChest: function () { return earnChest; },
        grantMilestone: function () { return grantMilestone; },
        grantMilestones: function () { return grantMilestones; },
        grantXpAndCoins: function () { return grantXpAndCoins; },
        openChest: function () { return openChest; },
        reachedGoalCount: function () { return reachedGoalCount; },
        reachedWeeklyGoalCount: function () { return reachedWeeklyGoalCount; },
        repeatBonusXp: function () { return repeatBonusXp; },
        resetRewards: function () { return resetRewards; },
        smallRewardText: function () { return smallRewardText; },
        timeBonusEarned: function () { return timeBonusEarned; },
        trackAchievement: function () { return trackAchievement; },
        trackDailyGoal: function () { return trackDailyGoal; },
        updateStreak: function () { return updateStreak; }
    });
    function openChest(chest) {
        if (!chestReady(chest))
            return;
        chest.opened = true;
        chest.openedAt = Date.now();
        announceAchievements(trackAchievement({
            chestsOpened: state.achievements.stats.chestsOpened + 1
        }));
        var coins = CHEST_COINS[Math.floor(Math.random() * CHEST_COINS.length)];
        var gems = CHEST_GEMS[Math.floor(Math.random() * CHEST_GEMS.length)];
        var xp = CHEST_XP[Math.floor(Math.random() * CHEST_XP.length)];
        var leveledUp = grantXpAndCoins(coins, gems, xp);
        emitToast("".concat(ICONS.chest, " +").concat(coins, " ").concat(ICONS.coin, " +").concat(gems, " ").concat(ICONS.gem) + (leveledUp ? " ".concat(ICONS.emDash, " Level up!") : ""));
        saveState();
        emitRender();
    }
    function grantXpAndCoins(coins, gems, xp) {
        var xpBefore = levelFromXp(state.xp);
        state.coins += coins;
        state.gems += gems;
        state.xp += xp;
        return levelFromXp(state.xp) > xpBefore;
    }
    function announceLevelUp() {
        emitToast("".concat(ICONS.party, " Level up! You are now level ").concat(levelFromXp(state.xp)));
    }
    function taskRewardRate(task) {
        return rewardRate() * (isOverdue(task) ? OVERDUE_RATE : 1);
    }
    function awardSubtask(subtask, parent) {
        var base = baseReward(subtask.difficulty);
        var rate = taskRewardRate(parent);
        var _a = payOut(base.coins * rate, base.xp * rate), coins = _a.coins, xp = _a.xp;
        var message = smallRewardText(coins, base.xp * rate);
        var leveledUp = grantXpAndCoins(coins, 0, xp);
        subtask.reward = __assign({ coins: coins, gems: 0, xp: xp }, addEffort(EFFORT[subtask.difficulty]));
        if (leveledUp) {
            announceLevelUp();
        }
        else if (coins > 0) {
            emitToast(message);
        }
    }
    function forgetReward(item) {
        if (item.reward)
            item.reward = __assign(__assign({}, item.reward), { coins: 0, gems: 0, xp: 0, chestEarned: false, chestId: null });
    }
    function resetRewards() {
        var e_16, _a, e_17, _b;
        var coins = state.coins, gems = state.gems, xp = state.xp, chests = state.chests, boostUntil = state.boostUntil, boostCooldownUntil = state.boostCooldownUntil, streakFreezes = state.streakFreezes, ownedItems = state.ownedItems, placedItems = state.placedItems, plants = state.plants, looks = state.looks, roomSeed = state.roomSeed;
        var tasks = __spreadArray(__spreadArray([], __read(state.tasks), false), __read(state.bin.map(function (entry) { return entry.task; })), false);
        var items = tasks.flatMap(function (task) { return __spreadArray([task], __read(task.subtasks), false); });
        var rewards = items.map(function (item) { return ({ item: item, before: item.reward }); });
        items.forEach(forgetReward);
        try {
            for (var rewards_1 = __values(rewards), rewards_1_1 = rewards_1.next(); !rewards_1_1.done; rewards_1_1 = rewards_1.next()) {
                var entry = rewards_1_1.value;
                entry.after = entry.item.reward;
            }
        }
        catch (e_16_1) { e_16 = { error: e_16_1 }; }
        finally {
            try {
                if (rewards_1_1 && !rewards_1_1.done && (_a = rewards_1.return)) _a.call(rewards_1);
            }
            finally { if (e_16) throw e_16.error; }
        }
        var fresh = defaultState();
        try {
            for (var _c = __values(["coins", "gems", "xp", "chests", "boostUntil", "boostCooldownUntil", "streakFreezes", "ownedItems", "placedItems", "plants", "looks", "roomSeed", "rewardCarry"]), _d = _c.next(); !_d.done; _d = _c.next()) {
                var key = _d.value;
                state[key] = fresh[key];
            }
        }
        catch (e_17_1) { e_17 = { error: e_17_1 }; }
        finally {
            try {
                if (_d && !_d.done && (_b = _c.return)) _b.call(_c);
            }
            finally { if (e_17) throw e_17.error; }
        }
        saveState();
        emitRender();
        var used = false;
        return function () {
            var e_18, _a, e_19, _b;
            var _c, _d;
            if (used)
                return;
            used = true;
            try {
                for (var rewards_2 = __values(rewards), rewards_2_1 = rewards_2.next(); !rewards_2_1.done; rewards_2_1 = rewards_2.next()) {
                    var _e = rewards_2_1.value, item = _e.item, before = _e.before, after = _e.after;
                    if (item.reward === after)
                        item.reward = before;
                }
            }
            catch (e_18_1) { e_18 = { error: e_18_1 }; }
            finally {
                try {
                    if (rewards_2_1 && !rewards_2_1.done && (_a = rewards_2.return)) _a.call(rewards_2);
                }
                finally { if (e_18) throw e_18.error; }
            }
            state.coins += coins;
            state.gems += gems;
            state.xp += xp;
            state.streakFreezes += streakFreezes;
            state.chests = __spreadArray(__spreadArray([], __read(chests), false), __read(state.chests), false);
            state.boostUntil = Math.max(state.boostUntil, boostUntil);
            state.boostCooldownUntil = Math.max(state.boostCooldownUntil, boostCooldownUntil);
            var bought = state.ownedItems.filter(function (id) { return !ownedItems.includes(id); });
            state.placedItems = __spreadArray(__spreadArray([], __read(placedItems), false), __read(state.placedItems.filter(function (p) { return bought.includes(p.itemId); })), false);
            state.ownedItems = __spreadArray(__spreadArray([], __read(ownedItems), false), __read(bought), false);
            state.plants = __assign(__assign({}, state.plants), plants);
            try {
                for (var _f = __values(Object.entries(looks)), _g = _f.next(); !_g.done; _g = _f.next()) {
                    var _h = __read(_g.value, 2), id = _h[0], _j = _h[1], used2 = _j.used, owned = _j.owned;
                    var since = state.looks[id];
                    state.looks[id] = { used: (_c = since === null || since === void 0 ? void 0 : since.used) !== null && _c !== void 0 ? _c : used2, owned: __spreadArray([], __read(/* @__PURE__ */ new Set(__spreadArray(__spreadArray([], __read(owned), false), __read((_d = since === null || since === void 0 ? void 0 : since.owned) !== null && _d !== void 0 ? _d : []), false))), false) };
                }
            }
            catch (e_19_1) { e_19 = { error: e_19_1 }; }
            finally {
                try {
                    if (_g && !_g.done && (_b = _f.return)) _b.call(_f);
                }
                finally { if (e_19) throw e_19.error; }
            }
            state.roomSeed = roomSeed;
            saveState();
            emitRender();
        };
    }
    function reachedGoalCount(count) {
        return DAILY_GOALS.filter(function (g) { return g <= count; }).length;
    }
    function updateStreak(task, completedAt) {
        if (task.repeat === "none")
            return;
        var key = repeatKey(task, completedAt);
        if (task.streakDayKeys.includes(key))
            return;
        if (streakHasFailed(task, completedAt))
            breakStreak(task, completedAt);
        task.streak += 1;
        task.streakDayKeys.push(key);
    }
    function baseReward(difficulty, streakMult) {
        if (streakMult === void 0) { streakMult = 1; }
        var base = COIN_REWARD[difficulty] * streakMult;
        var mult = randomMultiplier();
        var coins = Math.round(base * mult);
        if (isBoostActive())
            coins = Math.round(coins * BOOST_MULT);
        return { coins: coins, xp: XP_REWARD[difficulty] || 0, mult: mult };
    }
    function timeBonusEarned(task) {
        if (!task.timeLimit || !task.startedAt)
            return false;
        return Date.now() - task.startedAt <= task.timeLimit * 6e4;
    }
    function applyTimeBonus(task, reward) {
        if (!timeBonusEarned(task))
            return 0;
        var bonus = TIME_BONUS_COINS[task.difficulty] || 0;
        reward.coins += bonus;
        return bonus;
    }
    function repeatBonusXp(task) {
        return task.repeat === "none" ? 0 : (XP_REWARD[task.difficulty] || 0) * REPEAT_XP_BONUS;
    }
    function computeReward(task) {
        var streakMult = task.streak > 0 ? streakBonus(task.streak) : 1;
        var rate = taskRewardRate(task);
        var reward = baseReward(task.difficulty, streakMult);
        var partGems = { base: 0, bonus: 0 };
        if (GEM_CHANCE[task.difficulty] !== void 0 && Math.random() < GEM_CHANCE[task.difficulty] * rate) {
            partGems.base = GEM_BONUS_AMOUNT;
        }
        if (task.bonus) {
            reward.coins += BONUS_TASK_COINS;
            if (Math.random() < rate)
                partGems.bonus = BONUS_TASK_GEMS;
        }
        reward.gems = partGems.base + partGems.bonus;
        var timeBonus = applyTimeBonus(task, reward);
        reward.timeBonus = Math.round(timeBonus * rate);
        var bonusXp = repeatBonusXp(task);
        var parts = rewardParts(task, { mult: reward.mult, streakMult: streakMult, timeBonus: timeBonus, xp: reward.xp, bonusXp: bonusXp });
        var paid = payOut(reward.coins * rate, (reward.xp + bonusXp) * rate);
        var effort = addEffort(EFFORT[task.difficulty] || 0);
        return __assign(__assign(__assign(__assign({}, reward), { parts: parts, partGems: partGems, percent: levelPercent((reward.xp + bonusXp) * rate) }), paid), effort);
    }
    function earnChest(openDelayMs) {
        var chest = {
            id: state.nextId++,
            earnedAt: Date.now(),
            opened: false,
            openedAt: 0,
            contents: null,
            openDelayMs: openDelayMs !== null && openDelayMs !== void 0 ? openDelayMs : CHEST_OPEN_MS
        };
        state.chests.push(chest);
        return chest.id;
    }
    function reachedWeeklyGoalCount(count) {
        return WEEKLY_GOALS.filter(function (g) { return g <= count; }).length;
    }
    function grantMilestone(reached, milestoneKey, rewardAmount) {
        var _a;
        if (reached <= ((_a = state[milestoneKey]) !== null && _a !== void 0 ? _a : 0))
            return 0;
        state.coins += rewardAmount;
        state[milestoneKey] = reached;
        return rewardAmount;
    }
    function trackDailyGoal() {
        announceAchievements(trackAchievement({
            dailyGoalsReached: state.achievements.stats.dailyGoalsReached + 1
        }));
    }
    function clawBackMilestone(reached, milestoneKey, rewardAmount) {
        var _a;
        var lost = ((_a = state[milestoneKey]) !== null && _a !== void 0 ? _a : 0) - reached;
        if (lost <= 0)
            return 0;
        state.coins = Math.max(0, state.coins - lost * rewardAmount);
        state[milestoneKey] = reached;
        return lost;
    }
    function grantMilestones() {
        return {
            dailyReward: grantMilestone(reachedGoalCount(state.dailyCompleted), "lastDailyMilestone", GOAL_REWARD),
            weeklyReward: grantMilestone(reachedWeeklyGoalCount(state.weeklyCompleted), "lastWeeklyMilestone", WEEKLY_GOAL_REWARD)
        };
    }
    function rewardParts(task, _a) {
        var mult = _a.mult, streakMult = _a.streakMult, timeBonus = _a.timeBonus, xp = _a.xp, bonusXp = _a.bonusXp;
        var base = (COIN_REWARD[task.difficulty] || 0) * mult;
        var boost = isBoostActive() ? base * streakMult * (BOOST_MULT - 1) : 0;
        var parts = [
            { id: "base", coins: base, xp: xp },
            { id: "streak", coins: base * (streakMult - 1), xp: 0 },
            { id: "boost", coins: boost, xp: 0 },
            { id: "bonus", coins: task.bonus ? BONUS_TASK_COINS : 0, xp: 0 },
            { id: "time", coins: timeBonus, xp: 0 },
            { id: "repeat", coins: 0, xp: bonusXp }
        ];
        if (isOverdue(task)) {
            var lost = function (key) { return -parts.reduce(function (total, part) { return total + part[key]; }, 0) * (1 - OVERDUE_RATE); };
            parts.push({ id: "overdue", coins: lost("coins"), xp: lost("xp") });
        }
        return parts;
    }
    function spread(amounts, total) {
        var sum = amounts.reduce(function (all, amount) { return all + amount; }, 0);
        if (sum <= 0)
            return amounts.map(function (_, i) { return i === 0 ? total : 0; });
        var exact = 0;
        var given = 0;
        return amounts.map(function (amount) {
            exact += amount * total / sum;
            var whole = Math.round(exact) - given;
            given += whole;
            return whole;
        });
    }
    function percentDigits(percent) {
        return percent < 1 ? 2 : 1;
    }
    function amountText(coins, gems, percent) {
        if (percent === void 0) { percent = 0; }
        var signed = function (amount) { return "".concat(amount > 0 ? "+" : "-").concat(Math.abs(amount)); };
        var amounts = [];
        if (coins)
            amounts.push("".concat(signed(coins), " ").concat(ICONS.coin));
        if (gems)
            amounts.push("".concat(signed(gems), " ").concat(ICONS.gem));
        if (percent)
            amounts.push("".concat(signed(percent), "% ").concat(ICONS.sparkles));
        return amounts.join(" ");
    }
    function smallRewardText(coins, xp) {
        var percent = levelPercent(xp);
        return amountText(coins, 0, Number(percent.toFixed(percentDigits(percent))));
    }
    var PART_ICONS = {
        base: ICONS.puzzle,
        streak: ICONS.fire,
        boost: ICONS.bolt,
        bonus: ICONS.star,
        time: ICONS.timeLimit,
        overdue: ICONS.alarm,
        first: ICONS.sunrise,
        repeat: ICONS.repeat
    };
    function buildRewardMessage(reward, firstBonus) {
        var coins = spread(reward.parts.map(function (part) { return part.coins; }), reward.coins - (firstBonus ? firstBonus.coins : 0));
        var unit = Math.pow(10, percentDigits(reward.percent));
        var total = Math.max(1, Math.round(reward.percent * unit));
        var percents = spread(reward.parts.map(function (part) { return part.xp; }), total);
        var parts = reward.parts.map(function (_a, i) {
            var id = _a.id;
            return ({
                id: id,
                coins: coins[i],
                gems: reward.partGems[id] || 0,
                percent: percents[i] / unit
            });
        });
        if (firstBonus)
            parts.push({ id: "first", coins: firstBonus.coins, gems: firstBonus.gems, percent: 0 });
        var details = parts.filter(function (part) { return part.coins || part.gems || part.percent; }).map(function (part) { return ({ label: PART_ICONS[part.id], value: amountText(part.coins, part.gems, part.percent) }); });
        return { message: amountText(reward.coins, reward.gems, total / unit), details: details };
    }
    function achievementById(id) {
        return ACHIEVEMENTS.find(function (a) { return a.id === id; }) || null;
    }
    function achievementIsUnlocked(id) {
        return state.achievements.unlocked.includes(id);
    }
    function trackAchievement(progress) {
        var e_20, _a, e_21, _b;
        var stats = state.achievements.stats;
        try {
            for (var _c = __values(Object.entries(progress)), _d = _c.next(); !_d.done; _d = _c.next()) {
                var _e = __read(_d.value, 2), key = _e[0], value = _e[1];
                if (typeof value === "number")
                    stats[key] = Math.max(stats[key], value);
            }
        }
        catch (e_20_1) { e_20 = { error: e_20_1 }; }
        finally {
            try {
                if (_d && !_d.done && (_a = _c.return)) _a.call(_c);
            }
            finally { if (e_20) throw e_20.error; }
        }
        var collectorGoal = ACHIEVEMENTS.find(function (a) { return a.id === "collector"; }).goal;
        var checks = [
            ["first_step", stats.totalCompleted >= 1],
            ["task_master", stats.totalCompleted >= 25],
            ["streak_3", stats.bestStreak >= 3],
            ["early_bird", stats.morningCompleted >= 5],
            ["night_owl", stats.nightCompleted >= 5],
            ["collector", state.ownedItems.length >= collectorGoal],
            ["redecorator", stats.itemMoves >= 10],
            ["fun_lover", stats.funCompleted >= 10],
            ["weekend_warrior", stats.weekendCompleted >= 5],
            ["marathon", stats.totalCompleted >= 100],
            ["chain_gang", stats.chainedCompleted >= 5],
            ["bonus_hunter", stats.bonusCompleted >= 5],
            ["chests_opened", stats.chestsOpened >= 5],
            ["goal_getter", stats.dailyGoalsReached >= 5],
            ["big_spender", stats.coinsSpent >= 500],
            ["decorator", stats.itemsBought >= 1]
        ];
        var newly = [];
        try {
            for (var checks_1 = __values(checks), checks_1_1 = checks_1.next(); !checks_1_1.done; checks_1_1 = checks_1.next()) {
                var _f = __read(checks_1_1.value, 2), id = _f[0], reached = _f[1];
                if (reached && !achievementIsUnlocked(id)) {
                    state.achievements.unlocked.push(id);
                    newly.push(id);
                }
            }
        }
        catch (e_21_1) { e_21 = { error: e_21_1 }; }
        finally {
            try {
                if (checks_1_1 && !checks_1_1.done && (_b = checks_1.return)) _b.call(checks_1);
            }
            finally { if (e_21) throw e_21.error; }
        }
        return newly;
    }
    function announceAchievements(ids) {
        var e_22, _a;
        try {
            for (var ids_1 = __values(ids), ids_1_1 = ids_1.next(); !ids_1_1.done; ids_1_1 = ids_1.next()) {
                var id = ids_1_1.value;
                var a = achievementById(id);
                if (a)
                    emitToast("".concat(ICONS.trophy, " Achievement unlocked: ").concat(a.name, "!"));
            }
        }
        catch (e_22_1) { e_22 = { error: e_22_1 }; }
        finally {
            try {
                if (ids_1_1 && !ids_1_1.done && (_a = ids_1.return)) _a.call(ids_1);
            }
            finally { if (e_22) throw e_22.error; }
        }
    }
    function achievementProgressFromCompletion(task, completedAt) {
        var date = new Date(completedAt);
        var stats = state.achievements.stats;
        return {
            totalCompleted: stats.totalCompleted + 1,
            morningCompleted: stats.morningCompleted + (date.getHours() < MORNING_END_HOUR ? 1 : 0),
            nightCompleted: stats.nightCompleted + (date.getHours() >= NIGHT_START_HOUR ? 1 : 0),
            weekendCompleted: stats.weekendCompleted + (date.getDay() === 0 || date.getDay() === 6 ? 1 : 0),
            bestStreak: Math.max(stats.bestStreak, task.streak || 0),
            chainedCompleted: stats.chainedCompleted + (task.chainedAfter ? 1 : 0),
            bonusCompleted: stats.bonusCompleted + (task.bonus ? 1 : 0)
        };
    }
    // docs/game-estimate.js
    var game_estimate_exports = {};
    __export(game_estimate_exports, {
        estimateReward: function () { return estimateReward; }
    });
    var AVERAGE_LUCK = (MULTIPLIER_MIN + MULTIPLIER_MAX) / 2;
    function estimateReward(task) {
        var steps = [];
        var coins = 0;
        var xp = 0;
        var plus = function (id, label, detail, amount) {
            if (!amount)
                return;
            coins += amount;
            steps.push({ id: id, label: label, detail: detail, plus: amount });
        };
        var times = function (id, label, detail, factor) {
            if (factor === 1)
                return;
            coins *= factor;
            steps.push({ id: id, label: label, detail: detail, times: factor });
        };
        var pace = rewardRate();
        var paceStep = function () { return times("pace", "Your usual day", "The more you usually do, the less one task pays", pace); };
        if (task.fun) {
            plus("base", "Fun task", "Always the same", FUN_TASK_COINS);
            paceStep();
            return { coins: coins, xp: FUN_TASK_XP * pace, gems: 0, steps: steps };
        }
        var overdue = isOverdue(task) ? OVERDUE_RATE : 1;
        var rate = pace * overdue;
        var boost = isBoostActive() ? BOOST_MULT : 1;
        var base = COIN_REWARD[task.difficulty] || 0;
        steps.push({ id: "base", label: "Difficulty", detail: String(task.difficulty).replace("_", " "), plus: base });
        coins = base;
        if (base > 0) {
            times("streak", "Streak", "".concat(task.streak, " in a row"), task.streak > 0 ? streakBonus(task.streak) : 1);
            times("luck", "Luck", "Random, ".concat(MULTIPLIER_MIN, " to ").concat(MULTIPLIER_MAX), AVERAGE_LUCK);
            times("boost", "Reward boost", "Active right now", boost);
        }
        if (task.bonus)
            plus("bonus", "Bonus task", "Random bonus task", BONUS_TASK_COINS);
        if (timeBonusEarned(task)) {
            plus("time", "Time limit", "If you finish before it runs out", TIME_BONUS_COINS[task.difficulty] || 0);
        }
        if (coins > 0) {
            paceStep();
            times("overdue", "Overdue", "Past its deadline", overdue);
        }
        xp += ((XP_REWARD[task.difficulty] || 0) + repeatBonusXp(task)) * rate;
        var open = task.subtasks.filter(function (st) { return !st.done; });
        xp += open.reduce(function (sum, st) { return sum + (XP_REWARD[st.difficulty] || 0); }, 0) * rate;
        plus("subtasks", "Open subtasks", "".concat(open.length, " still to do, paid one by one"), open.reduce(function (sum, st) { return sum + (COIN_REWARD[st.difficulty] || 0); }, 0) * AVERAGE_LUCK * boost * rate);
        var first = nextFirstTaskBonus();
        if (first)
            plus("first", "First task today", "Day ".concat(first.streak, " in a row"), first.coins);
        var current = state.dailyKey === dayKey(Date.now());
        var today = current ? state.dailyCompleted : 0;
        if (reachedGoalCount(today + 1) > (current ? state.lastDailyMilestone : 0)) {
            plus("daily", "Daily goal", "This task reaches it", GOAL_REWARD);
        }
        if (reachedWeeklyGoalCount(state.weeklyCompleted + 1) > state.lastWeeklyMilestone) {
            plus("weekly", "Weekly goal", "This task reaches it", WEEKLY_GOAL_REWARD);
        }
        var gems = GEM_BONUS_AMOUNT * Math.min(1, (GEM_CHANCE[task.difficulty] || 0) * rate) + (task.bonus ? BONUS_TASK_GEMS * Math.min(1, rate) : 0) + (first ? GEM_BONUS_AMOUNT * first.gemChance : 0);
        return { coins: coins, xp: xp, gems: gems, steps: steps };
    }
    // docs/game-tasks.js
    var game_tasks_exports = {};
    __export(game_tasks_exports, {
        EDIT_UPDATERS: function () { return EDIT_UPDATERS; },
        addSubtask: function () { return addSubtask; },
        addTask: function () { return addTask; },
        canIgnore: function () { return canIgnore; },
        chainHead: function () { return chainHead; },
        chainIn: function () { return chainIn; },
        chainPredecessor: function () { return chainPredecessor; },
        chainPredecessorIn: function () { return chainPredecessorIn; },
        chainSatisfiedIn: function () { return chainSatisfiedIn; },
        chainSatisfiesDependency: function () { return chainSatisfiesDependency; },
        chainSubtask: function () { return chainSubtask; },
        chainTask: function () { return chainTask; },
        chainWouldCycleIn: function () { return chainWouldCycleIn; },
        clawBackReward: function () { return clawBackReward; },
        completeFunTask: function () { return completeFunTask; },
        completeTask: function () { return completeTask; },
        createGroup: function () { return createGroup; },
        deleteFromBin: function () { return deleteFromBin; },
        deleteGroup: function () { return deleteGroup; },
        deleteSubtask: function () { return deleteSubtask; },
        deleteTask: function () { return deleteTask; },
        deriveDifficulty: function () { return deriveDifficulty; },
        editSubtask: function () { return editSubtask; },
        editTask: function () { return editTask; },
        emptyBin: function () { return emptyBin; },
        enableTask: function () { return enableTask; },
        ensureBackupReminder: function () { return ensureBackupReminder; },
        highlightRating: function () { return highlightRating; },
        highlightRatingBreakdown: function () { return highlightRatingBreakdown; },
        highlightTasks: function () { return highlightTasks; },
        maybeAutoWeekReview: function () { return maybeAutoWeekReview; },
        moveTaskIntoGroup: function () { return moveTaskIntoGroup; },
        purgeBin: function () { return purgeBin; },
        purgeOldCompletedTasks: function () { return purgeOldCompletedTasks; },
        removeTaskFromGroup: function () { return removeTaskFromGroup; },
        renameGroup: function () { return renameGroup; },
        restoreFromBin: function () { return restoreFromBin; },
        setAutoRemoveCompletedDays: function () { return setAutoRemoveCompletedDays; },
        setDayStartHour: function () { return setDayStartHour; },
        setIgnored: function () { return setIgnored; },
        setRoomEnabled: function () { return setRoomEnabled; },
        setUiSheetHeightVh: function () { return setUiSheetHeightVh; },
        sortHighlights: function () { return sortHighlights; },
        startTask: function () { return startTask; },
        subtaskChainSatisfies: function () { return subtaskChainSatisfies; },
        subtaskPredecessor: function () { return subtaskPredecessor; },
        subtasksLockedByChain: function () { return subtasksLockedByChain; },
        toggleSubtask: function () { return toggleSubtask; },
        unchainIn: function () { return unchainIn; },
        unchainSubtask: function () { return unchainSubtask; },
        unchainTask: function () { return unchainTask; },
        uncompleteFunTask: function () { return uncompleteFunTask; },
        uncompleteTask: function () { return uncompleteTask; },
        weekCompletions: function () { return weekCompletions; }
    });
    // docs/native-bridge.js
    function hapticImpact() {
    }
    function hapticNotification() {
    }
    // docs/game-tasks.js
    function normalizeTimeLimit(v) {
        var n = Math.floor(Number(v));
        return Number.isFinite(n) && n > 0 ? n : 0;
    }
    function highlightRatingBreakdown(task, now) {
        if (now === void 0) { now = Date.now(); }
        var steps = [];
        var score = 0;
        var addStep = function (id, label, detail, points) {
            score += points;
            steps.push({ id: id, label: label, detail: detail, points: points });
        };
        if (task.bonus)
            addStep("bonus", "Bonus task", "Random bonus task", 5);
        if (task.deadline !== null) {
            var hoursLeft = (task.deadline - now) / 36e5;
            if (hoursLeft < 0) {
                addStep("deadline", "Deadline urgency", "Overdue \xB7 fixed bonus", 50);
            }
            else if (hoursLeft < 48) {
                var points = Math.round(40 * (1 - hoursLeft / 48));
                addStep("deadline", "Deadline urgency", "".concat(hoursLeft.toFixed(1), " h left \u00B7 40 \u00D7 (1 \u2212 hours / 48), rounded"), points);
            }
        }
        if (task.repeat !== "none" && task.streak > 0) {
            var previousScore = score;
            var streakPoints = 15 + task.streak * 2;
            score = Math.min(50, score + streakPoints);
            steps.push({
                id: "streak",
                label: "Streak (".concat(task.streak, ")"),
                detail: "15 + ".concat(task.streak, " \u00D7 2 = ").concat(streakPoints, "; running total ").concat(previousScore, " \u2192 ").concat(score, " (cap 50)"),
                points: score - previousScore
            });
        }
        if (task.timeLimit && task.startedAt && now - task.startedAt < task.timeLimit * 6e4) {
            addStep("time-limit", "Running time limit", "Currently within the time limit", 30);
        }
        if (task.difficulty === "hard")
            addStep("difficulty", "Hard difficulty", "Fixed difficulty bonus", 10);
        else if (task.difficulty === "medium")
            addStep("difficulty", "Medium difficulty", "Fixed difficulty bonus", 5);
        var subtasksDone = task.subtasks.filter(function (st) { return st.done; }).length;
        if (subtasksDone > 0 && subtasksDone < task.subtasks.length) {
            addStep("started", "Already started", "".concat(subtasksDone, " of ").concat(task.subtasks.length, " subtasks done"), 10);
        }
        if (isIgnored(task, now))
            addStep("ignored", "Ignored", "Ignored until it repeats", -30);
        var importance = task.importance || 0;
        addStep("importance", "Importance", "".concat(importance, " \u00D7 2"), importance * 2);
        if (task.fun)
            addStep("fun", "Fun task", "Fixed fun-task adjustment", 1);
        return { score: score, steps: steps };
    }
    function highlightRating(task, now) {
        if (now === void 0) { now = Date.now(); }
        return highlightRatingBreakdown(task, now).score;
    }
    function highlightTasks() {
        var e_23, _a;
        var now = Date.now();
        var candidates = state.tasks.filter(function (t) { return !t.done; }).map(function (t) { return ({ task: t, score: highlightRating(t, now), ignored: isIgnored(t, now) }); }).sort(function (a, b) { return b.score - a.score; });
        var pick = function (list) {
            var e_24, _a, e_25, _b;
            var result2 = [];
            var countedChains = /* @__PURE__ */ new Set();
            try {
                for (var list_1 = __values(list), list_1_1 = list_1.next(); !list_1_1.done; list_1_1 = list_1.next()) {
                    var task = list_1_1.value.task;
                    var head = chainHead(state.tasks, task);
                    if (countedChains.has(head.id))
                        continue;
                    countedChains.add(head.id);
                    var chainTasks = [];
                    for (var cur = task; cur && !cur.done; cur = chainPredecessorIn(state.tasks, cur)) {
                        chainTasks.unshift(cur);
                    }
                    try {
                        for (var chainTasks_1 = (e_25 = void 0, __values(chainTasks)), chainTasks_1_1 = chainTasks_1.next(); !chainTasks_1_1.done; chainTasks_1_1 = chainTasks_1.next()) {
                            var t = chainTasks_1_1.value;
                            if (!result2.includes(t))
                                result2.push(t);
                        }
                    }
                    catch (e_25_1) { e_25 = { error: e_25_1 }; }
                    finally {
                        try {
                            if (chainTasks_1_1 && !chainTasks_1_1.done && (_b = chainTasks_1.return)) _b.call(chainTasks_1);
                        }
                        finally { if (e_25) throw e_25.error; }
                    }
                    if (countedChains.size >= HIGHLIGHT_COUNT)
                        break;
                }
            }
            catch (e_24_1) { e_24 = { error: e_24_1 }; }
            finally {
                try {
                    if (list_1_1 && !list_1_1.done && (_a = list_1.return)) _a.call(list_1);
                }
                finally { if (e_24) throw e_24.error; }
            }
            return result2;
        };
        var result = pick(candidates.filter(function (c) { return !c.ignored; }));
        if (result.length === 0)
            result = pick(candidates.filter(function (c) { return c.ignored; }));
        try {
            for (var _b = __values(state.tasks), _c = _b.next(); !_c.done; _c = _b.next()) {
                var p = _c.value;
                if (p.pinned && !p.done && !result.includes(p))
                    result.push(p);
            }
        }
        catch (e_23_1) { e_23 = { error: e_23_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_23) throw e_23.error; }
        }
        return result;
    }
    function sortHighlights(tasks, now) {
        if (now === void 0) { now = Date.now(); }
        return __spreadArray([], __read(tasks), false).sort(function (a, b) {
            if (a.pinned !== b.pinned)
                return a.pinned ? -1 : 1;
            var byScore = highlightRating(b, now) - highlightRating(a, now);
            if (byScore !== 0)
                return byScore;
            if (a.createdAt !== b.createdAt)
                return a.createdAt - b.createdAt;
            return a.id - b.id;
        });
    }
    function payForFun(task) {
        if (task.funPaid !== null)
            return;
        task.funPaid = Math.min(FUN_TASK_COST, Math.max(0, state.coins));
        state.coins -= task.funPaid;
        if (task.funPaid > 0)
            emitToast("".concat(ICONS.party, " Fun task: -").concat(task.funPaid, " ").concat(ICONS.coin));
    }
    function addTask(title, difficulty, repeat, deadlineInput, importance, fun, timeLimit) {
        if (importance === void 0) { importance = 3; }
        if (fun === void 0) { fun = false; }
        if (timeLimit === void 0) { timeLimit = 0; }
        var isFun = fun === true;
        var isNonTask = isFun;
        var isBonus = !isNonTask && Math.random() < BONUS_TASK_RATE;
        var task = {
            id: state.nextId++,
            title: title,
            importance: Math.min(10, Math.max(0, Math.round(Number(importance) || 0))),
            fun: isFun,
            funPaid: null,
            // coins paid for making it a fun task
            difficulty: difficulty || null,
            // fun tasks may carry a difficulty (fixed reward stays)
            repeat: isNonTask ? "none" : repeat,
            done: false,
            createdAt: Date.now(),
            completedAt: null,
            streak: 0,
            streakDayKeys: [],
            bonus: isBonus,
            backupReminder: false,
            deadline: isNonTask ? null : deadlineInput ? new Date(deadlineInput).getTime() : null,
            deadlineEnabled: true,
            repeatTime: NaN,
            repeatAfterCompletion: false,
            repeatWeekdays: [1],
            repeatMonthlyWeekday: null,
            repeatMonthlyFirst: false,
            repeatCustomMs: CUSTOM_REPEAT_DEFAULT_MS,
            chainedAfter: 0,
            groupId: null,
            deadlineRule: null,
            resetRule: null,
            ignoreRule: null,
            ignoredAt: null,
            // when the ignore button was tapped
            notifyBeforeMs: null,
            pinned: false,
            streakFreezeKey: null,
            brokenStreak: null,
            timeLimit: isNonTask ? 0 : normalizeTimeLimit(timeLimit),
            startedAt: 0,
            timesDone: 0,
            // at this difficulty
            bestStreak: 0,
            // of the streaks that ended
            difficultySuggested: null,
            // "raise" or "lower", at this difficulty
            completedViaSubtasks: false,
            subtasks: []
        };
        if (isBonus)
            emitToast(ICONS.star + " New bonus task! Extra rewards");
        if (isFun)
            payForFun(task);
        state.tasks.push(task);
        saveState();
        emitRender();
        return task.id;
    }
    function setDifficulty(task, difficulty) {
        if (difficulty === task.difficulty)
            return;
        task.difficulty = difficulty;
        task.timesDone = 0;
        task.difficultySuggested = null;
    }
    function deriveDifficulty(task) {
        var e_26, _a;
        if (task.subtasks.length === 0)
            return task.difficulty;
        var best = "too_easy";
        try {
            for (var _b = __values(task.subtasks), _c = _b.next(); !_c.done; _c = _b.next()) {
                var st = _c.value;
                if (DIFFICULTY_ORDER.indexOf(st.difficulty) > DIFFICULTY_ORDER.indexOf(best)) {
                    best = st.difficulty;
                }
            }
        }
        catch (e_26_1) { e_26 = { error: e_26_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_26) throw e_26.error; }
        }
        return best;
    }
    function addSubtask(parentId, title, difficulty) {
        var parent = state.tasks.find(function (t) { return t.id === parentId; });
        if (!parent || !title)
            return;
        parent.subtasks.push({
            id: state.nextId++,
            title: title,
            difficulty: difficulty,
            done: false,
            chainedAfter: 0
        });
        setDifficulty(parent, deriveDifficulty(parent));
        saveState();
        emitRender();
    }
    function editSubtask(parent, subtask, title, difficulty) {
        var t = (title || "").trim();
        if (t)
            subtask.title = t;
        if (difficulty in COIN_REWARD)
            subtask.difficulty = difficulty;
        setDifficulty(parent, deriveDifficulty(parent));
        saveState();
        emitRender();
    }
    function chainPredecessorIn(siblings, item) {
        if (!item.chainedAfter)
            return null;
        return siblings.find(function (s) { return s.id === item.chainedAfter; }) || null;
    }
    function chainSatisfiedIn(siblings, item) {
        var predecessor = chainPredecessorIn(siblings, item);
        return !predecessor || predecessor.done;
    }
    function chainWouldCycleIn(siblings, item, target) {
        if (target.id === item.id)
            return true;
        var predecessor = chainPredecessorIn(siblings, target);
        if (!predecessor)
            return false;
        return chainWouldCycleIn(siblings, item, predecessor);
    }
    function chainHead(siblings, item) {
        var head = item;
        while (head.chainedAfter) {
            var predecessor = siblings.find(function (s) { return s.id === head.chainedAfter; });
            if (!predecessor)
                break;
            head = predecessor;
        }
        return head;
    }
    function chainIn(siblings, item, targetId, linkEmoji) {
        if (!item)
            return { ok: false, reason: "not chainable" };
        var target = siblings.find(function (s) { return s.id === targetId; });
        if (!target || target.id === item.id)
            return { ok: false, reason: "invalid target" };
        if (item.fun || target.fun) {
            return { ok: false, reason: "fun not chainable" };
        }
        if ((item.groupId || 0) !== (target.groupId || 0)) {
            return { ok: false, reason: "different groups" };
        }
        if (target.chainedAfter === item.id)
            return { ok: false, reason: "would swap" };
        if (chainWouldCycleIn(siblings, item, target))
            return { ok: false, reason: "cycle" };
        item.chainedAfter = target.id;
        saveState();
        emitRender();
        emitToast("".concat(linkEmoji, " \"").concat(item.title, "\" is now chained after \"").concat(target.title, "\""));
        return { ok: true };
    }
    function unchainIn(siblings, item) {
        if (!item.chainedAfter)
            return;
        item.chainedAfter = 0;
        saveState();
        emitRender();
    }
    function subtaskPredecessor(parent, subtask) {
        return chainPredecessorIn(parent.subtasks, subtask);
    }
    function subtaskChainSatisfies(parent, subtask) {
        return chainSatisfiedIn(parent.subtasks, subtask);
    }
    function chainSubtask(parent, subtask, targetId) {
        return chainIn(parent.subtasks, subtask, targetId, ICONS.link);
    }
    function unchainSubtask(parent, subtask) {
        return unchainIn(parent.subtasks, subtask);
    }
    function withoutItems(list, ids) {
        var e_27, _a;
        var removed = list.map(function (item, index) { return ({ item: item, index: index, chainedAfter: item.chainedAfter }); }).filter(function (_a) {
            var item = _a.item;
            return ids.has(item.id);
        });
        var unlinked = list.filter(function (item) { return !ids.has(item.id) && ids.has(item.chainedAfter); }).map(function (item) { return ({ item: item, chainedAfter: item.chainedAfter }); });
        try {
            for (var unlinked_1 = __values(unlinked), unlinked_1_1 = unlinked_1.next(); !unlinked_1_1.done; unlinked_1_1 = unlinked_1.next()) {
                var item = unlinked_1_1.value.item;
                item.chainedAfter = 0;
            }
        }
        catch (e_27_1) { e_27 = { error: e_27_1 }; }
        finally {
            try {
                if (unlinked_1_1 && !unlinked_1_1.done && (_a = unlinked_1.return)) _a.call(unlinked_1);
            }
            finally { if (e_27) throw e_27.error; }
        }
        var restore = function (current) {
            var e_28, _a, e_29, _b, e_30, _c;
            var result = __spreadArray([], __read(current), false);
            try {
                for (var removed_1 = __values(removed), removed_1_1 = removed_1.next(); !removed_1_1.done; removed_1_1 = removed_1.next()) {
                    var _d = removed_1_1.value, item = _d.item, index = _d.index;
                    result.splice(Math.min(index, result.length), 0, item);
                }
            }
            catch (e_28_1) { e_28 = { error: e_28_1 }; }
            finally {
                try {
                    if (removed_1_1 && !removed_1_1.done && (_a = removed_1.return)) _a.call(removed_1);
                }
                finally { if (e_28) throw e_28.error; }
            }
            var known = new Set(result.map(function (item) { return item.id; }));
            try {
                for (var removed_2 = __values(removed), removed_2_1 = removed_2.next(); !removed_2_1.done; removed_2_1 = removed_2.next()) {
                    var _e = removed_2_1.value, item = _e.item, chainedAfter = _e.chainedAfter;
                    item.chainedAfter = known.has(chainedAfter) ? chainedAfter : 0;
                }
            }
            catch (e_29_1) { e_29 = { error: e_29_1 }; }
            finally {
                try {
                    if (removed_2_1 && !removed_2_1.done && (_b = removed_2.return)) _b.call(removed_2);
                }
                finally { if (e_29) throw e_29.error; }
            }
            var _loop_3 = function (item, chainedAfter) {
                var target = result.find(function (other) { return other.id === chainedAfter; });
                if (item.chainedAfter === 0 && known.has(item.id) && !chainWouldCycleIn(result, item, target) && (item.groupId || 0) === (target.groupId || 0))
                    item.chainedAfter = chainedAfter;
            };
            try {
                for (var unlinked_2 = __values(unlinked), unlinked_2_1 = unlinked_2.next(); !unlinked_2_1.done; unlinked_2_1 = unlinked_2.next()) {
                    var _f = unlinked_2_1.value, item = _f.item, chainedAfter = _f.chainedAfter;
                    _loop_3(item, chainedAfter);
                }
            }
            catch (e_30_1) { e_30 = { error: e_30_1 }; }
            finally {
                try {
                    if (unlinked_2_1 && !unlinked_2_1.done && (_c = unlinked_2.return)) _c.call(unlinked_2);
                }
                finally { if (e_30) throw e_30.error; }
            }
            return result;
        };
        return { rest: list.filter(function (item) { return !ids.has(item.id); }), restore: restore };
    }
    function undoOnce(restore) {
        var used = false;
        return function () {
            if (used)
                return;
            used = true;
            restore();
            saveState();
            emitRender();
        };
    }
    function deleteSubtask(parent, subtaskId) {
        var _a = withoutItems(parent.subtasks, /* @__PURE__ */ new Set([subtaskId])), rest = _a.rest, restore = _a.restore;
        parent.subtasks = rest;
        setDifficulty(parent, deriveDifficulty(parent));
        saveState();
        emitRender();
        return undoOnce(function () {
            parent.subtasks = restore(parent.subtasks);
            setDifficulty(parent, deriveDifficulty(parent));
        });
    }
    function uncompleteSubtaskCascade(parent, subtask) {
        var e_31, _a, e_32, _b;
        var affected = [subtask];
        var queue = [subtask];
        var seen = /* @__PURE__ */ new Set([subtask.id]);
        while (queue.length) {
            var cur = queue.shift();
            try {
                for (var _c = (e_31 = void 0, __values(parent.subtasks)), _d = _c.next(); !_d.done; _d = _c.next()) {
                    var other = _d.value;
                    if (other.chainedAfter === cur.id && other.done && !seen.has(other.id)) {
                        seen.add(other.id);
                        affected.push(other);
                        queue.push(other);
                    }
                }
            }
            catch (e_31_1) { e_31 = { error: e_31_1 }; }
            finally {
                try {
                    if (_d && !_d.done && (_a = _c.return)) _a.call(_c);
                }
                finally { if (e_31) throw e_31.error; }
            }
        }
        try {
            for (var affected_1 = __values(affected), affected_1_1 = affected_1.next(); !affected_1_1.done; affected_1_1 = affected_1.next()) {
                var st = affected_1_1.value;
                clawBackReward(st.reward);
                st.reward = null;
                st.done = false;
            }
        }
        catch (e_32_1) { e_32 = { error: e_32_1 }; }
        finally {
            try {
                if (affected_1_1 && !affected_1_1.done && (_b = affected_1.return)) _b.call(affected_1);
            }
            finally { if (e_32) throw e_32.error; }
        }
        return affected;
    }
    function toggleSubtask(parent, subtask) {
        subtask.done = !subtask.done;
        if (subtask.done) {
            if (subtasksLockedByChain(parent)) {
                subtask.done = false;
                emitToast(ICONS.link + " Finish the chained predecessor task first");
                saveState();
                emitRender();
                return;
            }
            if (!subtaskChainSatisfies(parent, subtask)) {
                subtask.done = false;
                var predecessor = subtaskPredecessor(parent, subtask);
                emitToast("".concat(ICONS.link, " \"").concat(subtask.title, "\" is chained ").concat(ICONS.emDash, " complete \"").concat(predecessor.title, "\" first"));
                saveState();
                emitRender();
                return;
            }
            awardSubtask(subtask, parent);
            if (parent.subtasks.every(function (st) { return st.done; }) && !parent.done) {
                completeTask(parent);
                parent.completedViaSubtasks = true;
            }
        }
        else {
            uncompleteSubtaskCascade(parent, subtask);
            if (parent.done && parent.completedViaSubtasks) {
                uncompleteTask(parent, false);
                parent.completedViaSubtasks = false;
            }
        }
        saveState();
        emitRender();
    }
    function startTask(task) {
        if (task.done || !task.timeLimit)
            return;
        if (task.startedAt && Date.now() - task.startedAt < task.timeLimit * 6e4)
            return;
        task.startedAt = Date.now();
        saveState();
        emitRender();
    }
    function chainPredecessor(task) {
        return chainPredecessorIn(state.tasks, task);
    }
    function chainSatisfiesDependency(task) {
        return chainSatisfiedIn(state.tasks, task);
    }
    function subtasksLockedByChain(task) {
        return Boolean(task.chainedAfter) && !task.done && !chainSatisfiesDependency(task);
    }
    function chainTask(task, targetId) {
        return chainIn(state.tasks, task, targetId, ICONS.brick);
    }
    function unchainTask(task) {
        return unchainIn(state.tasks, task);
    }
    function enableTask(task) {
        if (!task.done)
            return;
        task.done = false;
        task.completedAt = null;
        saveState();
        emitRender();
    }
    function canIgnore(task) {
        if (task.done || task.repeat === "none" || task.repeat === "manual")
            return false;
        return task.ignoredAt !== null || !isIgnored(task);
    }
    function setIgnored(task, ignored) {
        var before = task.ignoredAt;
        task.ignoredAt = ignored ? Date.now() : null;
        saveState();
        emitRender();
        return undoOnce(function () {
            if (!task.done)
                task.ignoredAt = before;
        });
    }
    function createGroup(title) {
        var group = { id: state.nextId++, title: title || "New group", createdAt: Date.now() };
        state.groups.push(group);
        saveState();
        emitRender();
        return group.id;
    }
    function renameGroup(groupId, title) {
        var group = state.groups.find(function (g) { return g.id === groupId; });
        var name = String(title || "").trim();
        if (!group || !name)
            return;
        group.title = name;
        saveState();
        emitRender();
    }
    function unlinkTaskChains(task) {
        var e_33, _a;
        task.chainedAfter = 0;
        try {
            for (var _b = __values(state.tasks), _c = _b.next(); !_c.done; _c = _b.next()) {
                var other = _c.value;
                if (other.chainedAfter === task.id)
                    other.chainedAfter = 0;
            }
        }
        catch (e_33_1) { e_33 = { error: e_33_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_33) throw e_33.error; }
        }
    }
    function moveTaskIntoGroup(taskId, groupId) {
        var task = state.tasks.find(function (t) { return t.id === taskId; });
        var group = state.groups.find(function (g) { return g.id === groupId; });
        if (!task || !group || task.groupId === groupId)
            return;
        unlinkTaskChains(task);
        task.groupId = groupId;
        saveState();
        emitRender();
    }
    function removeTaskFromGroup(taskId) {
        var task = state.tasks.find(function (t) { return t.id === taskId; });
        if (!task || !task.groupId)
            return;
        unlinkTaskChains(task);
        task.groupId = null;
        saveState();
        emitRender();
    }
    function deleteGroup(groupId, deleteMembers) {
        var e_34, _a;
        if (deleteMembers === void 0) { deleteMembers = false; }
        var group = state.groups.find(function (g) { return g.id === groupId; });
        if (!group)
            return null;
        state.groups = state.groups.filter(function (g) { return g !== group; });
        var members = state.tasks.filter(function (t) { return t.groupId === groupId; });
        var restoreMembers;
        if (deleteMembers) {
            var _b = withoutItems(state.tasks, new Set(members.map(function (t) { return t.id; }))), rest = _b.rest, restore_1 = _b.restore;
            var takeFromBin_1 = moveToBin(members);
            state.tasks = rest;
            restoreMembers = function () {
                if (takeFromBin_1())
                    state.tasks = restore_1(state.tasks);
            };
        }
        else {
            var links_1 = members.map(function (t) { return t.chainedAfter; });
            try {
                for (var members_1 = __values(members), members_1_1 = members_1.next(); !members_1_1.done; members_1_1 = members_1.next()) {
                    var t = members_1_1.value;
                    t.chainedAfter = 0;
                    t.groupId = null;
                }
            }
            catch (e_34_1) { e_34 = { error: e_34_1 }; }
            finally {
                try {
                    if (members_1_1 && !members_1_1.done && (_a = members_1.return)) _a.call(members_1);
                }
                finally { if (e_34) throw e_34.error; }
            }
            restoreMembers = function () { return members.forEach(function (t, i) {
                if (t.groupId !== null || t.chainedAfter !== 0 || state.tasks.some(function (o) { return o.chainedAfter === t.id && !members.includes(o); }))
                    return;
                t.groupId = groupId;
                t.chainedAfter = links_1[i];
            }); };
        }
        saveState();
        emitRender();
        return undoOnce(function () {
            state.groups.push(group);
            restoreMembers();
            dropBrokenLinks();
        });
    }
    function dropBrokenLinks() {
        var e_35, _a;
        try {
            for (var _b = __values(state.tasks), _c = _b.next(); !_c.done; _c = _b.next()) {
                var t = _c.value;
                var target = chainPredecessor(t);
                if (t.chainedAfter && (!target || (target.groupId || 0) !== (t.groupId || 0)))
                    t.chainedAfter = 0;
            }
        }
        catch (e_35_1) { e_35 = { error: e_35_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_35) throw e_35.error; }
        }
    }
    function completeFunTask(task) {
        task.done = true;
        task.completedAt = Date.now();
        var rate = rewardRate();
        var _a = payOut(FUN_TASK_COINS * rate, FUN_TASK_XP * rate), coins = _a.coins, xp = _a.xp;
        task.reward = __assign({ coins: coins, gems: 0, xp: xp }, addEffort(FUN_TASK_EFFORT));
        var earned = smallRewardText(coins, FUN_TASK_XP * rate);
        var leveledUp = grantXpAndCoins(coins, 0, xp);
        logCompletion(task, task.reward);
        emitToast("".concat(ICONS.party, " ").concat(earned));
        if (leveledUp)
            announceLevelUp();
        announceAchievements(trackAchievement({
            totalCompleted: state.achievements.stats.totalCompleted + 1,
            funCompleted: state.achievements.stats.funCompleted + 1
        }));
        hapticNotification("Success");
        saveState();
        emitRender();
    }
    function completeTask(task) {
        var e_36, _a;
        if (task.fun)
            return completeFunTask(task);
        if (!chainSatisfiesDependency(task)) {
            emitToast("".concat(ICONS.brick, " \"").concat(task.title, "\" is chained ").concat(ICONS.emDash, " complete \"").concat(chainPredecessor(task).title, "\" first"));
            return;
        }
        rolloverCheckpoints();
        var reward = computeReward(task);
        task.done = true;
        task.startedAt = 0;
        task.ignoredAt = null;
        task.completedAt = Date.now();
        if (task.backupReminder)
            state.backupReminderSnoozedAt = task.completedAt;
        task.timesDone += 1;
        if (task.repeat !== "manual")
            updateStreak(task, task.completedAt);
        if (task.subtasks && task.subtasks.length > 0) {
            try {
                for (var _b = __values(task.subtasks), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var st = _c.value;
                    if (st.done)
                        continue;
                    st.done = true;
                    awardSubtask(st, task);
                }
            }
            catch (e_36_1) { e_36 = { error: e_36_1 }; }
            finally {
                try {
                    if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
                }
                finally { if (e_36) throw e_36.error; }
            }
        }
        var firstBonus = applyFirstTaskBonus();
        if (firstBonus) {
            reward.coins += firstBonus.coins;
            reward.gems += firstBonus.gems;
        }
        var chestEarned = Boolean(firstBonus) && itemIsOwned(CHEST_ITEM_ID);
        var chestId = chestEarned ? earnChest() : null;
        var leveledUp = grantXpAndCoins(reward.coins, reward.gems, reward.xp);
        state.dailyCompleted += 1;
        state.weeklyCompleted += 1;
        var milestones = grantMilestones();
        if (milestones.dailyReward > 0)
            trackDailyGoal();
        task.reward = {
            coins: reward.coins,
            gems: reward.gems,
            xp: reward.xp,
            chestEarned: chestEarned,
            chestId: chestId,
            firstTaskDay: firstBonus ? firstBonus.streak : 0,
            timeBonus: reward.timeBonus || 0,
            effort: reward.effort,
            effortDay: reward.effortDay
        };
        announceAchievements(trackAchievement(achievementProgressFromCompletion(task, task.completedAt)));
        if (leveledUp)
            announceLevelUp();
        if (milestones.weeklyReward > 0) {
            emitToast("".concat(ICONS.trophy, " Weekly goal reached! +").concat(WEEKLY_GOAL_REWARD, " ").concat(ICONS.coin));
        }
        else if (milestones.dailyReward > 0) {
            emitToast("".concat(ICONS.party, " Daily goal reached! +").concat(GOAL_REWARD, " ").concat(ICONS.coin));
        }
        var _d = buildRewardMessage(reward, firstBonus), message = _d.message, details = _d.details;
        emitToast(message, details);
        logCompletion(task, reward);
        if (chestEarned)
            emitToast(ICONS.chest + " Chest earned! Opens in 12h");
        maybeStartBoost();
        maybeSuggestDifficulty(task);
        hapticNotification("Success");
        if (leveledUp)
            hapticImpact("Heavy");
        saveState();
        emitRender();
    }
    var COMPLETION_LOG_MAX = 500;
    function logCompletion(task, reward) {
        var _a;
        var at = task.completedAt || Date.now();
        state.completionLog.push({
            title: task.title,
            difficulty: (_a = task.difficulty) !== null && _a !== void 0 ? _a : null,
            coins: reward && reward.coins ? reward.coins : 0,
            gems: reward && reward.gems ? reward.gems : 0,
            xp: reward && reward.xp ? reward.xp : 0,
            completedAt: at,
            weekKey: isoWeekKey(at)
        });
        if (state.completionLog.length > COMPLETION_LOG_MAX) {
            state.completionLog.splice(0, state.completionLog.length - COMPLETION_LOG_MAX);
        }
    }
    function weekCompletions(now) {
        if (now === void 0) { now = Date.now(); }
        var wk = isoWeekKey(now);
        return (state.completionLog || []).filter(function (e) { return e.weekKey === wk; }).sort(function (a, b) { return (a.completedAt || 0) - (b.completedAt || 0); });
    }
    function maybeAutoWeekReview(now) {
        if (now === void 0) { now = Date.now(); }
        if (new Date(now).getDay() !== 0)
            return false;
        var wk = isoWeekKey(now);
        if (state.lastWeekReviewKey === wk)
            return false;
        state.lastWeekReviewKey = wk;
        saveState();
        return true;
    }
    function clawBackReward(reward) {
        if (!reward)
            return;
        removeEffort(reward);
        state.coins = Math.max(0, state.coins - reward.coins);
        state.gems = Math.max(0, state.gems - reward.gems);
        state.xp = Math.max(0, state.xp - reward.xp);
        if (reward.chestEarned) {
            var idx = -1;
            if (reward.chestId !== void 0 && reward.chestId !== null) {
                idx = state.chests.findIndex(function (c) { return c.id === reward.chestId; });
            }
            if (idx < 0)
                idx = state.chests.findIndex(function (c) { return !c.opened; });
            if (idx >= 0)
                state.chests.splice(idx, 1);
        }
    }
    function removeCompletionLogEntry(task) {
        var at = task.completedAt;
        if (!at || !Array.isArray(state.completionLog))
            return;
        for (var i = state.completionLog.length - 1; i >= 0; i--) {
            var e = state.completionLog[i];
            if (e.completedAt === at && e.title === task.title) {
                state.completionLog.splice(i, 1);
                return;
            }
        }
    }
    function uncompleteFunTask(task) {
        task.done = false;
        removeCompletionLogEntry(task);
        task.completedAt = null;
        clawBackReward(task.reward);
        task.reward = null;
        saveState();
        emitRender();
    }
    function uncompleteOneTask(task) {
        task.done = false;
        task.timesDone = Math.max(0, task.timesDone - 1);
        task.startedAt = 0;
        removeCompletionLogEntry(task);
        var key = task.completedAt ? repeatKey(task, task.completedAt) : null;
        if (key && task.streakDayKeys.includes(key)) {
            task.streakDayKeys.pop();
            task.streak = Math.max(0, task.streak - 1);
        }
        var completedAt = task.completedAt;
        task.completedAt = null;
        state.dailyCompleted = Math.max(0, state.dailyCompleted - 1);
        state.weeklyCompleted = Math.max(0, state.weeklyCompleted - 1);
        if (task.reward && task.reward.firstTaskDay > 0) {
            reopenFirstTaskBonus(task.reward.firstTaskDay, completedAt);
        }
        clawBackReward(task.reward);
        task.reward = null;
    }
    function chainedSuccessorsOf(task) {
        var e_37, _a;
        var out = [];
        var queue = [task];
        var seen = /* @__PURE__ */ new Set([task.id]);
        while (queue.length) {
            var cur = queue.shift();
            try {
                for (var _b = (e_37 = void 0, __values(state.tasks)), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var other = _c.value;
                    if (other.chainedAfter === cur.id && other.done && !seen.has(other.id)) {
                        seen.add(other.id);
                        out.push(other);
                        queue.push(other);
                    }
                }
            }
            catch (e_37_1) { e_37 = { error: e_37_1 }; }
            finally {
                try {
                    if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
                }
                finally { if (e_37) throw e_37.error; }
            }
        }
        return out;
    }
    function uncompleteTask(task, cascadeSubtasks) {
        var e_38, _a, e_39, _b;
        if (cascadeSubtasks === void 0) { cascadeSubtasks = true; }
        if (task.fun)
            return uncompleteFunTask(task);
        if (cascadeSubtasks && task.subtasks && task.subtasks.length > 0) {
            try {
                for (var _c = __values(task.subtasks), _d = _c.next(); !_d.done; _d = _c.next()) {
                    var st = _d.value;
                    if (!st.done)
                        continue;
                    clawBackReward(st.reward);
                    st.reward = null;
                    st.done = false;
                }
            }
            catch (e_38_1) { e_38 = { error: e_38_1 }; }
            finally {
                try {
                    if (_d && !_d.done && (_a = _c.return)) _a.call(_c);
                }
                finally { if (e_38) throw e_38.error; }
            }
            task.completedViaSubtasks = false;
        }
        try {
            for (var _e = __values(__spreadArray([task], __read(chainedSuccessorsOf(task)), false)), _f = _e.next(); !_f.done; _f = _e.next()) {
                var t = _f.value;
                uncompleteOneTask(t);
            }
        }
        catch (e_39_1) { e_39 = { error: e_39_1 }; }
        finally {
            try {
                if (_f && !_f.done && (_b = _e.return)) _b.call(_e);
            }
            finally { if (e_39) throw e_39.error; }
        }
        var lostGoals = clawBackMilestone(reachedGoalCount(state.dailyCompleted), "lastDailyMilestone", GOAL_REWARD);
        var stats = state.achievements.stats;
        stats.dailyGoalsReached = Math.max(0, stats.dailyGoalsReached - lostGoals);
        clawBackMilestone(reachedWeeklyGoalCount(state.weeklyCompleted), "lastWeeklyMilestone", WEEKLY_GOAL_REWARD);
        saveState();
        emitRender();
    }
    function moveToBin(tasks) {
        var _a;
        var entries = tasks.map(function (task) { return ({ task: task, deletedAt: Date.now() }); });
        (_a = state.bin).push.apply(_a, __spreadArray([], __read(entries), false));
        return function () {
            if (!entries.every(function (e) { return state.bin.includes(e); }))
                return false;
            state.bin = state.bin.filter(function (e) { return !entries.includes(e); });
            return true;
        };
    }
    function leaveMissingGroup(task) {
        if (task.groupId && !state.groups.some(function (g) { return g.id === task.groupId; }))
            task.groupId = null;
    }
    function takeOutOfBin(taskId) {
        var entry = state.bin.find(function (e) { return e.task.id === taskId; });
        if (entry)
            state.bin = state.bin.filter(function (e) { return e !== entry; });
        return entry ? entry.task : null;
    }
    function restoreFromBin(taskId) {
        var task = takeOutOfBin(taskId);
        if (!task)
            return null;
        leaveMissingGroup(task);
        state.tasks.push(task);
        if (chainPredecessor(task) && chainWouldCycleIn(state.tasks, task, chainPredecessor(task)))
            task.chainedAfter = 0;
        dropBrokenLinks();
        saveState();
        emitRender();
        return task;
    }
    function deleteFromBin(taskId) {
        if (takeOutOfBin(taskId))
            saveState();
    }
    function emptyBin() {
        state.bin = [];
        saveState();
    }
    function purgeBin(now) {
        if (now === void 0) { now = Date.now(); }
        var kept = state.bin.filter(function (e) { return now - e.deletedAt < BIN_DAYS * 864e5; });
        if (kept.length === state.bin.length)
            return;
        state.bin = kept;
        saveState();
    }
    function deleteTask(id) {
        var deleted = state.tasks.find(function (t) { return t.id === id; });
        if (!deleted)
            return null;
        var snoozedAt = state.backupReminderSnoozedAt;
        if (deleted.backupReminder)
            state.backupReminderSnoozedAt = Date.now();
        var _a = withoutItems(state.tasks, /* @__PURE__ */ new Set([id])), rest = _a.rest, restore = _a.restore;
        var takeFromBin = moveToBin([deleted]);
        state.tasks = rest;
        saveState();
        emitRender();
        return undoOnce(function () {
            if (!takeFromBin())
                return;
            state.backupReminderSnoozedAt = snoozedAt;
            state.tasks = restore(state.tasks);
            leaveMissingGroup(deleted);
            dropBrokenLinks();
        });
    }
    function setDayStartHour(hour) {
        state.dayStartHour = Math.min(23, Math.max(0, Math.floor(hour)));
        saveState();
        emitRender();
    }
    function setUiSheetHeightVh(vh) {
        state.uiSheetHeightVh = Math.min(95, Math.max(0, vh));
        saveState();
    }
    function setRoomEnabled(enabled) {
        state.roomEnabled = !!enabled;
        saveState();
    }
    function setAutoRemoveCompletedDays(days) {
        state.autoRemoveCompletedDays = Math.max(0, Math.floor(Number(days) || 0));
        saveState();
        purgeOldCompletedTasks();
    }
    function normalizeTaskTitle(t) {
        return String(t || "").trim().toLowerCase().replace(/\s+/g, " ");
    }
    function ensureBackupReminder(now) {
        if (now === void 0) { now = Date.now(); }
        var lastExport = state.lastExportAt > 0 ? state.lastExportAt : state.createdAt || now;
        if (now - lastExport < BACKUP_REMINDER_MS)
            return false;
        if (state.backupReminderSnoozedAt > 0 && now - state.backupReminderSnoozedAt < BACKUP_REMINDER_MS)
            return false;
        var exists = state.tasks.some(function (t) { return !t.done && normalizeTaskTitle(t.title) === BACKUP_TASK_TITLE; });
        if (exists)
            return false;
        var id = addTask(BACKUP_TASK_TITLE, "easy", "none", null, 3, false, 0);
        var task = state.tasks.find(function (t) { return t.id === id; });
        if (task) {
            task.backupReminder = true;
            saveState();
        }
        return true;
    }
    function purgeOldCompletedTasks() {
        var e_40, _a;
        var days = state.autoRemoveCompletedDays | 0;
        if (days <= 0)
            return;
        var cutoff = Date.now() - days * 864e5;
        var removed = state.tasks.filter(function (t) { return t.done && t.completedAt && t.repeat === "none" && !t.fun && t.completedAt <= cutoff; });
        if (!removed.length)
            return;
        var removedIds = new Set(removed.map(function (t) { return t.id; }));
        try {
            for (var _b = __values(state.tasks), _c = _b.next(); !_c.done; _c = _b.next()) {
                var other = _c.value;
                if (removedIds.has(other.chainedAfter))
                    other.chainedAfter = 0;
                if (other.groupId && removedIds.has(other.groupId))
                    other.groupId = null;
            }
        }
        catch (e_40_1) { e_40 = { error: e_40_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_40) throw e_40.error; }
        }
        state.tasks = state.tasks.filter(function (t) { return !removedIds.has(t.id); });
        emitToast("".concat(ICONS.trash, " Removed ").concat(removed.length, " completed task").concat(removed.length === 1 ? "" : "s", " older than ").concat(days, " days"));
        saveState();
        emitRender();
    }
    function difficultySuggestion(task) {
        if (task.repeat === "none" || task.repeat === "manual")
            return null;
        var bestStreak = Math.max(task.bestStreak, task.streak);
        var lowerAt = LOWER_AT_STREAK[task.difficulty];
        if (task.streak >= lowerAt && task.timesDone >= lowerAt) {
            return task.difficultySuggested === "lower" ? null : "lower";
        }
        if (task.timesDone >= RAISE_AT_DONE[task.difficulty] && bestStreak < GOOD_STREAK) {
            return task.difficultySuggested === "raise" ? null : "raise";
        }
        return null;
    }
    function maybeSuggestDifficulty(task) {
        var suggestion = difficultySuggestion(task);
        if (!suggestion)
            return;
        task.difficultySuggested = suggestion;
        var raise = suggestion === "raise";
        var difficulty = DIFFICULTY_ORDER[DIFFICULTY_ORDER.indexOf(task.difficulty) + (raise ? 1 : -1)];
        var label = DIFFICULTY_LABELS[difficulty];
        var reason = raise ? "\"".concat(task.title, "\" seems hard to keep up. Raise its difficulty?") : "\"".concat(task.title, "\" is going strong (").concat(ICONS.fire, " ").concat(task.streak, "). Lower its difficulty?");
        var action = task.subtasks.length > 0 ? null : {
            label: "Set to ".concat(label),
            run: function () {
                editTask(task.id, { difficulty: difficulty });
                emitToast("".concat(ICONS.check, " Difficulty set to ").concat(label));
            }
        };
        emitToast("".concat(ICONS.bulb, " ").concat(reason), [], action);
    }
    var EDIT_UPDATERS = {
        title: function (task, v) {
            var t = String(v).trim();
            if (t)
                task.title = t;
        },
        importance: function (task, v) {
            var n = Math.round(Number(v));
            task.importance = Number.isFinite(n) ? Math.min(10, Math.max(0, n)) : 0;
        },
        fun: function (task, v) {
            task.fun = v === true;
            if (task.fun)
                payForFun(task);
        },
        difficulty: function (task, v) {
            if (v in COIN_REWARD && task.subtasks.length === 0)
                setDifficulty(task, v);
        },
        repeat: function (task, v) {
            if (!REPEAT_VALUES.includes(v))
                return;
            if (v !== task.repeat) {
                task.ignoredAt = null;
                task.brokenStreak = null;
                task.timesDone = 0;
                task.bestStreak = 0;
                task.difficultySuggested = null;
            }
            task.repeat = v;
            if (v === "none" || v === "manual") {
                task.streak = 0;
                task.streakDayKeys = [];
            }
            if (v === "manual") {
                task.deadline = null;
                task.deadlineRule = null;
                task.resetRule = null;
                task.ignoreRule = null;
            }
        },
        deadline: function (task, v) {
            task.deadline = v ? new Date(v).getTime() : null;
        },
        deadlineRule: function (task, v) {
            task.deadlineRule = normalizeRule(v, { allowOffset: true });
        },
        resetRule: function (task, v) {
            task.resetRule = normalizeRule(v, { allowOffset: true });
        },
        ignoreRule: function (task, v) {
            task.ignoreRule = normalizeRule(v, { allowOffset: false });
        },
        notifyBeforeMs: function (task, v) {
            task.notifyBeforeMs = normalizeNotifyBefore(v);
        },
        repeatAfterCompletion: function (task, v) {
            task.repeatAfterCompletion = v === true;
        },
        repeatWeekdays: function (task, v) {
            task.repeatWeekdays = clampWeekdays(v);
        },
        repeatMonthlyWeekday: function (task, v) {
            task.repeatMonthlyWeekday = v === null ? null : Math.min(6, Math.max(0, Math.floor(v)));
        },
        repeatMonthlyFirst: function (task, v) {
            task.repeatMonthlyFirst = v === true;
        },
        repeatCustomMs: function (task, v) {
            task.repeatCustomMs = Math.max(6e4, Math.floor(v));
        },
        timeLimit: function (task, v) {
            task.timeLimit = normalizeTimeLimit(v);
        },
        pinned: function (task, v) {
            task.pinned = v === true;
        },
        repeatTime: function (task, v) {
            task.repeatTime = Number.isFinite(v) ? Math.min(1439, Math.max(0, Math.floor(v))) : NaN;
        },
        deadlineEnabled: function (task, v) {
            task.deadlineEnabled = v !== false;
        }
    };
    function editTask(id, updates) {
        var e_41, _a;
        var task = state.tasks.find(function (t) { return t.id === id; });
        if (!task)
            return;
        try {
            for (var _b = __values(Object.keys(EDIT_UPDATERS)), _c = _b.next(); !_c.done; _c = _b.next()) {
                var key = _c.value;
                if (updates[key] !== void 0)
                    EDIT_UPDATERS[key](task, updates[key]);
            }
        }
        catch (e_41_1) { e_41 = { error: e_41_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_41) throw e_41.error; }
        }
        task.startedAt = 0;
        if (task.repeat !== "none" && !task.done) {
            var next = nextDeadlineFor(task, Date.now());
            if (next !== null && next !== Infinity)
                task.deadline = next;
        }
        saveState();
        emitRender();
    }
    // docs/game-shop.js
    var game_shop_exports = {};
    __export(game_shop_exports, {
        buyIceAge: function () { return buyIceAge; },
        buyLook: function () { return buyLook; },
        buyStreakFreeze: function () { return buyStreakFreeze; },
        buyTreat: function () { return buyTreat; },
        currentLook: function () { return currentLook; },
        defaultPlaceItem: function () { return defaultPlaceItem; },
        iceAgeDuration: function () { return iceAgeDuration; },
        itemIsUnlockable: function () { return itemIsUnlockable; },
        itemPlacement: function () { return itemPlacement; },
        keepAutoSpots: function () { return keepAutoSpots; },
        lookIsOwned: function () { return lookIsOwned; },
        lookPrice: function () { return lookPrice; },
        looksFor: function () { return looksFor; },
        moveRoomItem: function () { return moveRoomItem; },
        plantGrowth: function () { return plantGrowth; },
        purchaseItem: function () { return purchaseItem; },
        rearrangeRoom: function () { return rearrangeRoom; },
        repairStreak: function () { return repairStreak; },
        setCompanion: function () { return setCompanion; },
        shopItemById: function () { return shopItemById; },
        streakRepairPrice: function () { return streakRepairPrice; },
        treatFor: function () { return treatFor; },
        wearLook: function () { return wearLook; }
    });
    function shopItemById(id) {
        return SHOP_ITEMS.find(function (it) { return it.id === id; }) || null;
    }
    function buyStreakFreeze() {
        if (state.gems < STREAK_FREEZE_GEM_COST)
            return { ok: false, reason: "gems" };
        state.gems -= STREAK_FREEZE_GEM_COST;
        state.streakFreezes += 1;
        emitToast("".concat(ICONS.flag, " Streak freeze bought ").concat(ICONS.emDash, " ").concat(state.streakFreezes, " available"));
        saveState();
        emitRender();
        return { ok: true };
    }
    function streakRepairPrice(streak) {
        var base = STREAK_REPAIR_COST.base, perStreak = STREAK_REPAIR_COST.perStreak, max = STREAK_REPAIR_COST.max;
        return Math.min(max, base + perStreak * streak);
    }
    function repairStreak(task, now) {
        if (now === void 0) { now = Date.now(); }
        var broken = repairableStreak(task, now);
        if (!broken)
            return { ok: false, reason: "too late" };
        var price = streakRepairPrice(broken.streak);
        if (state.coins < price)
            return { ok: false, reason: "coins" };
        state.coins -= price;
        state.achievements.stats.coinsSpent += price;
        task.streak += broken.streak;
        task.streakDayKeys = __spreadArray(__spreadArray([], __read(broken.dayKeys), false), __read(task.streakDayKeys), false);
        task.streakFreezeKey = streakFreezeKeyFor(task, now);
        task.brokenStreak = null;
        announceAchievements(trackAchievement({ bestStreak: task.streak }));
        emitToast("".concat(ICONS.fire, " Streak repaired ").concat(ICONS.emDash, " \"").concat(task.title, "\" is back at ").concat(task.streak));
        saveState();
        emitRender();
        return { ok: true };
    }
    function iceAgeDuration(hours) {
        return hours > 24 ? "".concat(hours / 24, " days") : "".concat(hours, "h");
    }
    function buyIceAge(optionIndex) {
        var option = ICE_AGE_OPTIONS[optionIndex];
        if (!option)
            return { ok: false, reason: "unknown" };
        if (state.iceAgeUntil > Date.now())
            return { ok: false, reason: "active" };
        if (state.gems < option.gems)
            return { ok: false, reason: "gems" };
        state.gems -= option.gems;
        state.iceAgeUntil = Date.now() + option.hours * 36e5;
        emitToast("".concat(ICONS.snowflake, " Ice age started ").concat(ICONS.emDash, " all streaks protected for ").concat(iceAgeDuration(option.hours)));
        saveState();
        emitRender();
        return { ok: true };
    }
    function itemIsUnlockable(item) {
        return levelFromXp(state.xp) >= item.minLevel;
    }
    function purchaseItem(id) {
        var item = shopItemById(id);
        if (!item)
            return { ok: false, reason: "unknown" };
        if (itemIsOwned(id))
            return { ok: false, reason: "owned" };
        if (!itemIsUnlockable(item))
            return { ok: false, reason: "level" };
        if (state.coins < item.costCoins)
            return { ok: false, reason: "coins" };
        if (state.gems < item.costGems)
            return { ok: false, reason: "gems" };
        state.coins -= item.costCoins;
        state.gems -= item.costGems;
        state.ownedItems.push(id);
        if (GROWTH[id])
            state.plants[id] = { at: Date.now(), tasks: state.achievements.stats.totalCompleted };
        state.achievements.stats.coinsSpent += item.costCoins;
        state.achievements.stats.itemsBought += 1;
        defaultPlaceItem(id);
        if (id === CHEST_ITEM_ID)
            earnChest(CHEST_PURCHASE_OPEN_MS);
        announceAchievements(trackAchievement({}));
        saveState();
        return { ok: true };
    }
    function plantGrowth(id) {
        var plant = state.plants[id];
        if (!plant)
            return SEEDLING;
        var days = Math.max(0, Date.now() - plant.at) / 864e5;
        var tasks = Math.max(0, state.achievements.stats.totalCompleted - plant.tasks);
        return Math.min(1, SEEDLING + (1 - SEEDLING) * (days / GROWTH[id].days + tasks / GROWTH[id].tasks));
    }
    function looksFor(itemId) {
        return LOOKS.filter(function (look) { return lookFits(itemId, look); });
    }
    function lookPrice(itemId, lookId) {
        var base = shopItemById(itemId).costCoins || LOOK_FREE_ITEM_PRICE;
        return Math.round(base * LOOK_PRICES[LOOKS.find(function (look) { return look.id === lookId; }).kind] / 10) * 10;
    }
    function currentLook(itemId) {
        var _a, _b;
        return (_b = (_a = state.looks[itemId]) === null || _a === void 0 ? void 0 : _a.used) !== null && _b !== void 0 ? _b : null;
    }
    function lookIsOwned(itemId, lookId) {
        var _a;
        return lookId === null || Boolean((_a = state.looks[itemId]) === null || _a === void 0 ? void 0 : _a.owned.includes(lookId));
    }
    function buyLook(itemId, lookId) {
        var _a, _b;
        if (!itemIsOwned(itemId) || !looksFor(itemId).some(function (look) { return look.id === lookId; }))
            return { ok: false, reason: "unknown" };
        if (lookIsOwned(itemId, lookId))
            return { ok: false, reason: "owned" };
        var price = lookPrice(itemId, lookId);
        if (state.coins < price)
            return { ok: false, reason: "coins" };
        state.coins -= price;
        state.achievements.stats.coinsSpent += price;
        state.looks[itemId] = { used: lookId, owned: __spreadArray(__spreadArray([], __read((_b = (_a = state.looks[itemId]) === null || _a === void 0 ? void 0 : _a.owned) !== null && _b !== void 0 ? _b : []), false), [lookId], false) };
        announceAchievements(trackAchievement({}));
        saveState();
        return { ok: true };
    }
    function wearLook(itemId, lookId) {
        if (!state.looks[itemId] || !lookIsOwned(itemId, lookId))
            return { ok: false, reason: "not owned" };
        state.looks[itemId].used = lookId;
        saveState();
        return { ok: true };
    }
    function setCompanion(id) {
        if (!COMPANIONS.some(function (c) { return c.id === id; }) || state.companion === id)
            return;
        state.companion = id;
        saveState();
        emitRender();
    }
    function treatFor(treat) {
        return treat[state.companion];
    }
    function buyTreat(id) {
        var treat = TREATS.find(function (t) { return t.id === id; });
        if (!treat)
            return { ok: false, reason: "unknown" };
        if (!itemIsOwned(COMPANION_ITEM_ID))
            return { ok: false, reason: "no pet" };
        if (state.coins < treat.costCoins)
            return { ok: false, reason: "coins" };
        state.coins -= treat.costCoins;
        state.achievements.stats.coinsSpent += treat.costCoins;
        announceAchievements(trackAchievement({}));
        saveState();
        return { ok: true };
    }
    function itemPlacement(itemId) {
        return state.placedItems.find(function (p) { return p.itemId === itemId; }) || null;
    }
    function defaultPlaceItem(id) {
        if (itemPlacement(id))
            return;
        state.placedItems.push(normalizePlaced(id, null));
    }
    function keepAutoSpots(layout, size) {
        if (!state.placedItems.some(function (p) { return layout[p.itemId] && (!p.spot || p.auto && p.auto !== size); }))
            return;
        state.placedItems = state.placedItems.map(function (p) { return layout[p.itemId] && (!p.spot || p.auto) ? normalizePlaced(p.itemId, layout[p.itemId], size) : p; });
        saveState();
    }
    function rearrangeRoom() {
        var before = { placedItems: state.placedItems, roomSeed: state.roomSeed };
        if (state.placedItems.every(function (p) { return !p.spot || p.auto; }))
            state.roomSeed += 1;
        state.placedItems = state.placedItems.map(function (p) { return normalizePlaced(p.itemId, null); });
        saveState();
        emitRender();
        return function () {
            var bought = state.placedItems.filter(function (p) { return !before.placedItems.some(function (b) { return b.itemId === p.itemId; }); });
            state.placedItems = __spreadArray(__spreadArray([], __read(before.placedItems), false), __read(bought), false);
            state.roomSeed = before.roomSeed;
            saveState();
            emitRender();
        };
    }
    function moveRoomItem(itemId, layout, size) {
        if (!itemPlacement(itemId))
            return { ok: false, reason: "not owned" };
        state.placedItems = state.placedItems.map(function (p) {
            var spot = layout[p.itemId];
            if (!spot)
                return p;
            if (p.itemId === itemId)
                return normalizePlaced(itemId, spot);
            return p.spot && !p.auto ? p : normalizePlaced(p.itemId, spot, size);
        });
        announceAchievements(trackAchievement({ itemMoves: state.achievements.stats.itemMoves + 1 }));
        saveState();
        return { ok: true };
    }
    // docs/game-notifications.js
    var game_notifications_exports = {};
    __export(game_notifications_exports, {
        NOTIFY_GRACE_MS: function () { return NOTIFY_GRACE_MS; },
        checkNotifications: function () { return checkNotifications; },
        hasActiveDeadline: function () { return hasActiveDeadline; },
        isNotificationRelevant: function () { return isNotificationRelevant; },
        nextNotification: function () { return nextNotification; },
        notificationProblem: function () { return notificationProblem; },
        upcomingNotifications: function () { return upcomingNotifications; }
    });
    var NOTIFY_GRACE_MS = 15 * 6e4;
    var MAX_CYCLES = 200;
    function nextResetAt(task, fromMs) {
        var at = task.resetRule ? nextRuleOccurrence(task.resetRule, fromMs) : nextOccurrence(task, fromMs);
        return at !== null && Number.isFinite(at) ? at : null;
    }
    function walkDeadlines(task, now, visit) {
        var repeats = task.repeat !== "none" && task.repeat !== "manual";
        var from = 0;
        var deadline = task.deadline;
        var open = __assign(__assign({}, task), { completedAt: null });
        var roll = function (resetAt, cycle) {
            var base = cycle < MAX_CYCLES ? resetAt : Math.max(resetAt, now);
            var next = nextDeadlineFor(open, base);
            from = resetAt;
            deadline = Number.isFinite(next) ? next : null;
        };
        var closedAt = task.done ? task.completedAt : task.ignoredAt;
        if (task.done || closedAt !== null) {
            var resetAt = repeats && closedAt !== null ? nextResetAt(task, closedAt) : null;
            if (resetAt === null)
                return;
            roll(resetAt, 0);
        }
        for (var cycle = 1; deadline && cycle <= MAX_CYCLES + 2; cycle++) {
            var until = repeats ? nextResetAt(task, deadline) : null;
            if (visit({ deadline: deadline, from: from, until: until !== null && until !== void 0 ? until : Infinity }))
                return;
            if (until === null)
                return;
            roll(until, cycle);
        }
    }
    function hasActiveDeadline(task) {
        return Boolean(task.deadline) && (task.deadlineEnabled !== false || task.repeat === "none");
    }
    function wantsNotification(task) {
        return Number.isFinite(task.notifyBeforeMs) && hasActiveDeadline(task);
    }
    function nextNotification(task, now) {
        if (now === void 0) { now = Date.now(); }
        if (!wantsNotification(task))
            return null;
        var found = null;
        walkDeadlines(task, now, function (_a) {
            var deadline = _a.deadline, from = _a.from;
            var fireAt = Math.max(deadline - task.notifyBeforeMs, from);
            if (fireAt <= now || isIgnored(task, fireAt))
                return false;
            found = { taskId: task.id, title: task.title, deadline: deadline, fireAt: fireAt };
            return true;
        });
        return found;
    }
    function upcomingNotifications(now) {
        if (now === void 0) { now = Date.now(); }
        return state.tasks.map(function (t) { return nextNotification(t, now); }).filter(Boolean);
    }
    function isNotificationRelevant(taskId, deadline, now) {
        if (now === void 0) { now = Date.now(); }
        var task = state.tasks.find(function (t) { return t.id === taskId; });
        if (!task || !wantsNotification(task))
            return false;
        if (deadline - task.notifyBeforeMs > now || now > deadline + NOTIFY_GRACE_MS)
            return false;
        if (isIgnored(task, now))
            return false;
        var relevant = false;
        walkDeadlines(task, now, function (d) {
            if (d.from > now)
                return true;
            relevant = d.deadline === deadline;
            return relevant || d.until > now;
        });
        return relevant;
    }
    function checkNotifications(due, now) {
        if (now === void 0) { now = Date.now(); }
        var show = due.filter(function (n) { return isNotificationRelevant(n.taskId, n.deadline, now); }).map(function (n) { return (__assign(__assign({}, n), { title: state.tasks.find(function (t) { return t.id === n.taskId; }).title })); });
        return { show: show, upcoming: upcomingNotifications(now) };
    }
    function notificationProblem(task, now) {
        if (now === void 0) { now = Date.now(); }
        if (task.done || !Number.isFinite(task.notifyBeforeMs))
            return null;
        if (!hasActiveDeadline(task))
            return "no-deadline";
        return task.deadline - task.notifyBeforeMs <= now ? "past" : null;
    }
    // docs/game-assistant.js
    var game_assistant_exports = {};
    __export(game_assistant_exports, {
        runAssistantFunction: function () { return runAssistantFunction; }
    });
    var TITLE_MAX = 80;
    var ASSISTANT_REPEATS = ["none", "daily", "weekly", "monthly"];
    var COMPLETED_MAX = 50;
    var UNDO_MAX = 10;
    var EDITED_FIELDS = ["title", "importance", "difficulty", "repeat", "deadline", "deadlineEnabled", "deadlineRule", "resetRule", "ignoreRule", "ignoredAt", "repeatTime", "repeatWeekdays", "repeatMonthlyWeekday", "groupId", "streak", "streakDayKeys", "streakFreezeKey", "brokenStreak", "timesDone", "bestStreak", "difficultySuggested"];
    function fail(error, message) {
        return { error: error, message: message };
    }
    function describeTask(task) {
        var _a, _b;
        var group = state.groups.find(function (g) { return g.id === task.groupId; });
        var blockedBy = chainSatisfiesDependency(task) ? null : chainPredecessor(task);
        return {
            id: task.id,
            title: task.title,
            group: group ? group.title : null,
            difficulty: (_a = task.difficulty) !== null && _a !== void 0 ? _a : null,
            importance: (_b = task.importance) !== null && _b !== void 0 ? _b : 0,
            fun: task.fun === true,
            repeat: task.repeat,
            deadline: hasActiveDeadline(task) ? task.deadline : null,
            streak: task.streak,
            streakEndsAt: streakEndsAt(task),
            blockedBy: blockedBy ? blockedBy.title : null,
            subtasks: task.subtasks.filter(function (st) { return !st.done; }).map(function (st) { return ({ id: st.id, title: st.title }); })
        };
    }
    function listOpenTasks() {
        return { tasks: sortHighlights(state.tasks.filter(function (t) { return !t.done; })).map(describeTask) };
    }
    function listCompletedTasks() {
        var tasks = state.tasks.filter(function (t) { return t.done; }).sort(function (a, b) { return (b.completedAt || 0) - (a.completedAt || 0); });
        return {
            tasks: tasks.slice(0, COMPLETED_MAX).map(function (t) { return ({ id: t.id, title: t.title, completedAt: t.completedAt, opensAgainAt: enabledAtMs(t) }); })
        };
    }
    function findTask(id) {
        return state.tasks.find(function (t) { return t.id === id; }) || state.tasks.find(function (t) { return t.subtasks.some(function (st) { return st.id === id; }); });
    }
    function noTask(id) {
        return fail("not_found", "There is no task with id ".concat(id, ". List the open tasks to get valid ids."));
    }
    function getTaskDetails(_a) {
        var id = _a.id;
        var task = findTask(id);
        if (!task)
            return noTask(id);
        return {
            task: describeTask(task),
            completedAt: task.done ? task.completedAt : null,
            opensAgainAt: task.done ? enabledAtMs(task) : null,
            completedSubtasks: task.subtasks.filter(function (st) { return st.done; }).map(function (st) { return st.title; }),
            streakFreezes: state.streakFreezes
        };
    }
    function suggestTasks() {
        var now = Date.now();
        var tasks = sortHighlights(highlightTasks(), now).filter(chainSatisfiesDependency);
        return {
            tasks: tasks.map(function (task) {
                var reasons = highlightRatingBreakdown(task, now).steps.filter(function (step) { return step.points > 0 && step.id !== "importance"; }).map(function (step) { return step.label; });
                if (task.pinned)
                    reasons.unshift("Pinned by the user");
                return { task: describeTask(task), reasons: reasons };
            })
        };
    }
    function remember(action) {
        state.assistantActions = __spreadArray(__spreadArray([], __read(state.assistantActions), false), [action], false).slice(-UNDO_MAX);
        saveState();
    }
    function complete(item, action) {
        var coins = state.coins, gems = state.gems, xp = state.xp;
        action();
        return { title: item.title, coins: state.coins - coins, gems: state.gems - gems, xp: state.xp - xp };
    }
    function completeSubtask(parent, subtask) {
        if (subtask.done || parent.done)
            return fail("already_done", "\"".concat(subtask.title, "\" is already completed."));
        if (!chainSatisfiesDependency(parent)) {
            return fail("blocked", "\"".concat(parent.title, "\" can only be worked on after \"").concat(chainPredecessor(parent).title, "\" is completed."));
        }
        if (!subtaskChainSatisfies(parent, subtask)) {
            return fail("blocked", "\"".concat(subtask.title, "\" can only be completed after \"").concat(subtaskPredecessor(parent, subtask).title, "\"."));
        }
        var completed = complete(subtask, function () { return toggleSubtask(parent, subtask); });
        remember({ kind: "completeSubtask", id: subtask.id });
        return __assign(__assign({}, completed), { parentCompleted: parent.done });
    }
    function completeById(_a) {
        var id = _a.id;
        var task = state.tasks.find(function (t) { return t.id === id; });
        if (!task) {
            var parent = state.tasks.find(function (t) { return t.subtasks.some(function (st) { return st.id === id; }); });
            if (parent)
                return completeSubtask(parent, parent.subtasks.find(function (st) { return st.id === id; }));
            return noTask(id);
        }
        if (task.done)
            return fail("already_done", "\"".concat(task.title, "\" is already completed."));
        if (!chainSatisfiesDependency(task)) {
            return fail("blocked", "\"".concat(task.title, "\" can only be completed after \"").concat(chainPredecessor(task).title, "\"."));
        }
        var openSubtasks = task.subtasks.filter(function (st) { return !st.done; }).map(function (st) { return st.id; });
        var completed = complete(task, function () { return completeTask(task); });
        remember({ kind: "complete", id: id, completedAt: task.completedAt, subtasks: openSubtasks });
        return __assign(__assign({}, completed), { parentCompleted: false });
    }
    function repeatSchedule(repeat, deadline) {
        if (deadline === null)
            return { deadlineEnabled: false };
        var at = new Date(deadline);
        var two = function (n) { return String(n).padStart(2, "0"); };
        var schedule = { deadlineEnabled: true, repeatTime: at.getHours() * 60 + at.getMinutes() };
        if (repeat === "weekly") {
            schedule.repeatWeekdays = [at.getDay()];
            schedule.deadlineRule = { kind: "fixed", slots: [{ weekday: at.getDay(), time: "".concat(two(at.getHours()), ":").concat(two(at.getMinutes())) }] };
        }
        return schedule;
    }
    function findGroup(name) {
        return state.groups.find(function (g) { return g.title.trim().toLowerCase() === name.toLowerCase(); });
    }
    function noGroup(name) {
        var names = state.groups.map(function (g) { return "\"".concat(g.title, "\""); }).join(", ");
        return fail("invalid", "There is no group \"".concat(name, "\". ").concat(names ? "Existing groups: ".concat(names, ".") : "The user has no groups."));
    }
    function invalidValue(_a) {
        var title = _a.title, difficulty = _a.difficulty, repeat = _a.repeat, importance = _a.importance, deadline = _a.deadline;
        if (title != null && !title)
            return fail("invalid", "The title is empty.");
        if (title != null && title.length > TITLE_MAX)
            return fail("invalid", "The title is longer than ".concat(TITLE_MAX, " characters. Shorten it."));
        if (difficulty != null && !Object.prototype.hasOwnProperty.call(COIN_REWARD, difficulty))
            return fail("invalid", "Unknown difficulty \"".concat(difficulty, "\". Use one of: ").concat(Object.keys(COIN_REWARD).join(", "), "."));
        if (repeat != null && !ASSISTANT_REPEATS.includes(repeat))
            return fail("invalid", "Unknown repeat \"".concat(repeat, "\". Use one of: ").concat(ASSISTANT_REPEATS.join(", "), "."));
        if (importance != null && !(importance >= 0 && importance <= 10))
            return fail("invalid", "The importance must be between 0 and 10.");
        if (deadline != null && deadline <= Date.now())
            return fail("invalid", "The deadline is in the past.");
        return null;
    }
    function createTask(args) {
        var _a, _b, _c, _d, _e, _f;
        var title = String((_a = args.title) !== null && _a !== void 0 ? _a : "").trim();
        var difficulty = (_b = args.difficulty) !== null && _b !== void 0 ? _b : "easy";
        var repeat = (_c = args.repeat) !== null && _c !== void 0 ? _c : "none";
        var importance = (_d = args.importance) !== null && _d !== void 0 ? _d : 3;
        var deadline = (_e = args.deadline) !== null && _e !== void 0 ? _e : null;
        var groupName = String((_f = args.group) !== null && _f !== void 0 ? _f : "").trim();
        var fun = args.fun === true;
        var problem = invalidValue({ title: title, difficulty: difficulty, repeat: repeat, importance: importance, deadline: deadline });
        if (problem)
            return problem;
        if (fun && (deadline !== null || repeat !== "none"))
            return fail("invalid", "Fun tasks can not have a deadline or repeat.");
        var group = groupName ? findGroup(groupName) : null;
        if (groupName && !group)
            return noGroup(groupName);
        var id = addTask(title, difficulty, repeat, deadline, importance, fun, 0);
        if (repeat !== "none")
            editTask(id, repeatSchedule(repeat, deadline));
        if (group)
            moveTaskIntoGroup(id, group.id);
        remember({ kind: "create", id: id });
        return describeTask(state.tasks.find(function (t) { return t.id === id; }));
    }
    function hasSimpleSchedule(task) {
        var rule = task.deadlineRule;
        if (task.repeat === "daily")
            return !rule;
        if (task.repeat === "weekly")
            return task.repeatWeekdays.length <= 1 && (!rule || rule.kind === "fixed" && rule.slots.length === 1);
        return false;
    }
    function changedSchedule(task, _a) {
        var deadline = _a.deadline, removeDeadline = _a.removeDeadline, repeat = _a.repeat;
        if (repeat != null && repeat !== task.repeat) {
            var due = removeDeadline ? null : deadline !== null && deadline !== void 0 ? deadline : (hasActiveDeadline(task) ? task.deadline : null);
            var fresh = { repeat: repeat, deadline: due, deadlineEnabled: true, deadlineRule: null, resetRule: null, ignoreRule: null, repeatTime: NaN, repeatWeekdays: [1], repeatMonthlyWeekday: null, streak: 0, streakDayKeys: [], streakFreezeKey: null };
            return repeat === "none" ? fresh : __assign(__assign({}, fresh), repeatSchedule(repeat, due));
        }
        if (removeDeadline)
            return task.repeat === "none" ? { deadline: null } : { deadlineEnabled: false, deadlineRule: null };
        if (deadline == null)
            return {};
        if (task.repeat === "none")
            return { deadline: deadline };
        if (!hasSimpleSchedule(task))
            return fail("invalid", "The schedule of \"".concat(task.title, "\" can only be changed in the app."));
        return repeatSchedule(task.repeat, deadline);
    }
    function updateTask(args) {
        var e_42, _a;
        var _b, _c;
        var task = state.tasks.find(function (t) { return t.id === args.id; });
        if (!task) {
            return findTask(args.id) ? fail("invalid", "Subtasks can only be changed in the app.") : noTask(args.id);
        }
        if (task.done && task.repeat === "none")
            return fail("already_done", "\"".concat(task.title, "\" is already completed."));
        var title = args.title == null ? null : String(args.title).trim();
        var problem = invalidValue(__assign(__assign({}, args), { title: title }));
        if (problem)
            return problem;
        var removeDeadline = args.removeDeadline === true;
        if (removeDeadline && args.deadline != null)
            return fail("invalid", "Either set a deadline or remove it, not both.");
        if (task.fun && (args.deadline != null || ((_b = args.repeat) !== null && _b !== void 0 ? _b : "none") !== "none"))
            return fail("invalid", "Fun tasks can not have a deadline or repeat.");
        if (args.difficulty != null && task.subtasks.length > 0)
            return fail("invalid", "The difficulty of \"".concat(task.title, "\" comes from its subtasks."));
        var changes = changedSchedule(task, { deadline: args.deadline, removeDeadline: removeDeadline, repeat: args.repeat });
        if (changes.error)
            return changes;
        var scheduleChanged = Object.keys(changes).length > 0;
        if (title !== null)
            changes.title = title;
        if (args.importance != null)
            changes.importance = args.importance;
        if (args.difficulty != null)
            changes.difficulty = args.difficulty;
        var groupName = String((_c = args.group) !== null && _c !== void 0 ? _c : "").trim();
        if (groupName || args.removeFromGroup === true) {
            var group = groupName ? findGroup(groupName) : null;
            if (groupName && !group)
                return noGroup(groupName);
            changes.groupId = group ? group.id : null;
            var chained = task.chainedAfter || state.tasks.some(function (t) { return t.chainedAfter === task.id; });
            if (changes.groupId !== task.groupId && chained) {
                return fail("invalid", "\"".concat(task.title, "\" is chained to another task, so it can only be moved in the app."));
            }
        }
        var before = EDITED_FIELDS.map(function (field) { var _a; return [field, JSON.stringify((_a = task[field]) !== null && _a !== void 0 ? _a : null)]; });
        try {
            for (var _d = __values(Object.keys(changes)), _e = _d.next(); !_e.done; _e = _d.next()) {
                var field = _e.value;
                if (EDIT_UPDATERS[field])
                    EDIT_UPDATERS[field](task, changes[field]);
                else
                    task[field] = changes[field];
            }
        }
        catch (e_42_1) { e_42 = { error: e_42_1 }; }
        finally {
            try {
                if (_e && !_e.done && (_a = _d.return)) _a.call(_d);
            }
            finally { if (e_42) throw e_42.error; }
        }
        if (scheduleChanged && task.repeat !== "none" && !task.done) {
            var next = nextDeadlineFor(task);
            if (Number.isFinite(next))
                task.deadline = next;
        }
        var fields = before.map(function (_a) {
            var _b;
            var _c = __read(_a, 2), field = _c[0], was = _c[1];
            return ({ field: field, before: was, after: JSON.stringify((_b = task[field]) !== null && _b !== void 0 ? _b : null) });
        }).filter(function (f) { return f.before !== f.after; });
        if (fields.length === 0)
            return fail("invalid", "Nothing to change: \"".concat(task.title, "\" already is like that."));
        remember({ kind: "update", id: task.id, fields: fields });
        emitRender();
        return describeTask(task);
    }
    var UNDO = {
        complete: function (action) {
            var e_43, _a;
            var task = state.tasks.find(function (t) { return t.id === action.id; });
            if (!task || !task.done || task.completedAt !== action.completedAt)
                return null;
            try {
                for (var _b = __values(task.subtasks), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var st = _c.value;
                    if (!st.done || !action.subtasks.includes(st.id))
                        continue;
                    clawBackReward(st.reward);
                    st.reward = null;
                    st.done = false;
                }
            }
            catch (e_43_1) { e_43 = { error: e_43_1 }; }
            finally {
                try {
                    if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
                }
                finally { if (e_43) throw e_43.error; }
            }
            uncompleteTask(task, false);
            return { action: "completed", title: task.title };
        },
        completeSubtask: function (action) {
            var parent = findTask(action.id);
            var subtask = parent && parent.subtasks.find(function (st) { return st.id === action.id; });
            if (!subtask || !subtask.done)
                return null;
            toggleSubtask(parent, subtask);
            return { action: "completed", title: subtask.title };
        },
        create: function (action) {
            var task = state.tasks.find(function (t) { return t.id === action.id; });
            if (!task || task.done)
                return null;
            state.coins += task.funPaid || 0;
            if (task.fun)
                task.funPaid = 0;
            deleteTask(task.id);
            return { action: "created", title: task.title };
        },
        update: function (action) {
            var e_44, _a;
            var task = state.tasks.find(function (t) { return t.id === action.id; });
            if (!task || action.fields.some(function (f) { var _a; return JSON.stringify((_a = task[f.field]) !== null && _a !== void 0 ? _a : null) !== f.after; }))
                return null;
            try {
                for (var _b = __values(action.fields), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var f = _c.value;
                    var value = JSON.parse(f.before);
                    task[f.field] = f.field === "repeatTime" && value === null ? NaN : value;
                }
            }
            catch (e_44_1) { e_44 = { error: e_44_1 }; }
            finally {
                try {
                    if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
                }
                finally { if (e_44) throw e_44.error; }
            }
            if (task.groupId && !state.groups.some(function (g) { return g.id === task.groupId; }))
                task.groupId = null;
            saveState();
            emitRender();
            return { action: "changed", title: task.title };
        }
    };
    function undoLastAction() {
        var action = state.assistantActions[state.assistantActions.length - 1];
        if (!action || !UNDO[action.kind])
            return fail("invalid", "There is nothing to undo. Only what an assistant did can be undone here.");
        var undone = UNDO[action.kind](action);
        if (!undone)
            return fail("invalid", "The task was changed since then, so this can only be corrected in the app.");
        state.assistantActions = state.assistantActions.slice(0, -1);
        saveState();
        return undone;
    }
    var ASSISTANT_FUNCTIONS = { listOpenTasks: listOpenTasks, listCompletedTasks: listCompletedTasks, getTaskDetails: getTaskDetails, suggestTasks: suggestTasks, completeTask: completeById, createTask: createTask, updateTask: updateTask, undoLastAction: undoLastAction };
    function runAssistantFunction(name, args) {
        if (args === void 0) { args = {}; }
        rolloverCheckpoints();
        checkRecurringTasks();
        return ASSISTANT_FUNCTIONS[name](args);
    }
    // docs/game.js
    var Game = __assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign({}, game_constants_exports), game_state_exports), game_schedule_exports), game_progression_exports), game_pace_exports), game_rewards_exports), game_estimate_exports), game_tasks_exports), game_shop_exports), game_rules_exports), game_notifications_exports), game_assistant_exports);
    window.Game = Game;
    return __toCommonJS(game_exports);
})();
