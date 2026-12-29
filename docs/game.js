import * as constants from "./game-constants.js";
import * as state from "./game-state.js";
import * as schedule from "./game-schedule.js";
import * as progression from "./game-progression.js";
import * as pace from "./game-pace.js";
import * as rewards from "./game-rewards.js";
import * as estimate from "./game-estimate.js";
import * as tasks from "./game-tasks.js";
import * as shop from "./game-shop.js";
import * as rules from "./game-rules.js";
import * as notifications from "./game-notifications.js";
import * as assistant from "./game-assistant.js";

const Game = {
  ...constants,
  ...state,
  ...schedule,
  ...progression,
  ...pace,
  ...rewards,
  ...estimate,
  ...tasks,
  ...shop,
  ...rules,
  ...notifications,
  ...assistant,
};

window.Game = Game;

export * from "./game-constants.js";
export * from "./game-state.js";
export * from "./game-schedule.js";
export * from "./game-progression.js";
export * from "./game-pace.js";
export * from "./game-rewards.js";
export * from "./game-estimate.js";
export * from "./game-tasks.js";
export * from "./game-shop.js";
export * from "./game-rules.js";
export * from "./game-notifications.js";
export * from "./game-assistant.js";
export { Game };
