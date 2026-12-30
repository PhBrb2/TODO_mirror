# TODO

<img width="1024" height="1536" alt="grafik" src="https://github.com/user-attachments/assets/5c151d02-1558-4dec-b9d5-9bdf692fee6e" />

## Web (GitHub Pages)

The app is a static site in `docs/`, deployed to GitHub Pages by `.github/workflows/pages.yml` on every push that touches `docs/`. No build step.

## Reward room

The 3D room is built entirely in code, without model or texture downloads. Each item is merged into one vertex-coloured mesh, and `docs/room-lighting.js` lights the scene with a dome of 25 small shadow maps that are only redrawn when something moves.

To add an item: list it in `SHOP_ITEMS` with one of the `SHOP_CATEGORIES` (`docs/game-constants.js`), describe its size in `docs/room-layout.js` (for small items also the furniture they like to stand on), describe what it likes in `TASTE` in `docs/room-arrange.js`, and model it in `docs/room-models.js`, `docs/room-models-cozy.js`, `docs/room-models-playful.js`, `docs/room-models-lounge.js` or `docs/room-models-treats.js`. Moving parts go into `docs/room-animations.js` or `docs/room-animations-playful.js`, with shared helpers in `docs/room-animation-parts.js`. The largest ones have files of their own: `room-vacuum.js`, `room-birds.js`, `room-ivy.js` and `room-sky.js` (the shooting stars of the telescope).

The room arranges itself: `docs/room-arrange.js` gives every free spot points (furniture against the walls, things that belong together next to each other, paths and fronts free, nothing hidden behind something taller) and takes the best one. An item without an entry in `TASTE` is arranged by its size and kind. What the player moved by hand stays where it is; "Rearrange my room" in the settings starts over with another arrangement each time.

An animation with a `tap` function plays when the item is tapped. Items in `GROWTH` (`docs/game-constants.js`) grow with the days since they were bought and the tasks completed since then.

The companion is a cat or a dog, chosen on its card in the shop. Both share the `docs/room-pet*.js` files: `room-pet-rig.js` and `room-pet-poses.js` move the bones, `room-pet-body.js` walks and jumps, `room-pet-nav.js` knows where it can walk and sit, `room-pet-space.js` checks its jumps against the real shapes of the furniture, `room-pet-mind.js` decides what it does next, and `room-pet-ball.js` is the ball the dog fetches, and `room-pet-treats.js` holds the treats and how they are eaten. What makes a cat a cat and a dog a dog is in `room-cat.js` and `room-dog.js` (behaviour) and `room-cat-model.js` and `room-dog-model.js` (looks). To let it sit on a new item, add the item to `SEATS` in `room-pet-nav.js`; dogs only use soft seats. To let an item react to it, see `reacting` in `docs/room-animation-parts.js`. Treats (`TREATS` in `docs/game-constants.js`) are bought again and again, in the shop or in the bar that opens when the companion is tapped (`docs/app-treats.js`). Each one comes with a trick, see `treats` in `room-cat.js` and `room-dog.js`, followed by a thank-you (`affection`); if the room changes meanwhile, the pet starts over, so a treat that was paid for is never lost.

Tap the companion to pet it, tap the ball to throw it, and tap the ivy in bloom to send the cat after a butterfly.

Every item except the companion can get another look for coins. The looks and their prices are in `LOOKS` and `LOOK_PRICES` (`docs/game-constants.js`), the panel is `docs/app-looks.js`, and `docs/room-looks.js` repaints the main part of the model. A new item needs an entry in `MAIN_PARTS` there, and in `LOOK_SOFT_ITEMS` if it is soft.

The room is drawn many times a second on a phone, so its models have no more corners than can be seen at the closest zoom: `ellipsoid`, `lathe`, `torus`, `tube` and `roundedBox` in `docs/room-geometry.js` use fewer than asked for if a shape is small. Pass `exact: true` to `ellipsoid` or `torus` if the points are moved afterwards.

Tap an item to select it, tap it again to turn it, drag it to move it. Items that do something when they are tapped turn with a double tap instead. Drag anywhere else to pan, pinch to zoom, double-tap the background to reset the view.

## Android app (Capacitor)

The same `docs/` directory is wrapped as an Android app with [Capacitor](https://capacitorjs.com/). The web app stays the single source of truth; the Android project in `android/` is generated, not committed.

Prerequisites: Node.js 24+, JDK 21, Android Studio 2026.1+ (or Android SDK with platform 37 + `ANDROID_HOME`). Uses Capacitor 9 pre-release (npm dist-tag `next`: AGP 9.4.1 / Gradle 9.8.2 / compileSdk 37), which the AppFunctions integration requires.

```bash
npm ci                  # install Capacitor CLI + plugins
npm run cap:add-android # once: generates android/ (runs prepare + cap add)
npm run cap:sync        # copy docs/ into android assets, set version from docs/game-constants.js
npm run cap:open        # open in Android Studio
```

The APK build is currently on hold (assistant-side AppFunctions support is not available yet): `.github/workflows/android.yml` runs manually only via `workflow_dispatch` on any branch — the push trigger is commented out and can be re-enabled there. The Pages site deploys on every push to any branch that touches `docs/`.

Native OS features are wired through `docs/native-bridge.js`, which no-ops on the web: haptics on task completion and a daily local-notification reminder (hour configurable via `REMINDER_HOUR` in `docs/game-constants.js`). Per-task deadline notifications are described [below](#deadline-notifications). Plugin web code is vendored into `docs/vendor/capacitor/` by `scripts/prepare-capacitor.mjs` at sync time (gitignored; only present in the native build). To move progress between the web app and the Android app, use the backup export/import in the app's settings — it works in both environments.

## Deadline notifications

Each task can notify a chosen number of days/hours/minutes before its deadline (`notifyBeforeMs`, the 🔔 Notify block in the create and edit forms). `docs/game-notifications.js` decides when a task notifies and whether a notification is still relevant; `DeadlineNotifier.kt` does the Android part:

1. Every state save sends the next notification of each task to the native side, which sets one alarm for the earliest.
2. When the alarm fires, also with the app closed, the check runs on the last saved state. The notification is dropped if the task is done, deleted, ignored, no longer wants a notification, has another deadline, or the deadline passed more than 15 minutes ago.
3. The same run schedules the next notifications, so repeating tasks keep notifying while the app is closed. Alarms are set again after a reboot or app update.

The native side runs the game logic from `game-bundle.js` in Rhino; run `npm run build:game-bundle` after changing `docs/game-*.js`. The app declares `USE_EXACT_ALARM` so notifications arrive on the minute; Google Play only accepts that permission for alarm and calendar apps.

## AI assistant support (AppFunctions)

The Android app exposes functions to on-device AI assistants (Android 16+, e.g. Gemini) via [AppFunctions](https://developer.android.com/ai/appfunctions), so tasks can be managed by voice:

| Function | Purpose |
| --- | --- |
| `listOpenTasks` | All open tasks, for the assistant to find the one the user talks about |
| `listCompletedTasks` | The last 50 completed tasks, and when repeating ones open again |
| `getTaskDetails` | One task: deadline, streak and when it ends, open and completed subtasks |
| `suggestTasks` | What to do next: the Highlight tab with the reasons for each task |
| `completeTask` | Completes a task or subtask by id and pays out the reward |
| `createTask` | Title, and optionally deadline, difficulty, importance, repeat, group, fun |
| `updateTask` | Changes title, deadline, difficulty, importance, repeat or group |
| `undoLastAction` | Takes back the last of up to 10 actions by an assistant (`state.assistantActions`) |

The assistant matches what the user said to a task itself; the app only accepts ids. `res/xml/app_metadata.xml` and the KDoc in `TodoAppFunctionService.kt` tell it to ask back when more than one task could be meant.

The native side is a local Capacitor plugin in `plugins/todo-assistant/` (generated into `android/` by `cap sync`, uses `androidx.appfunctions` with KSP on AGP 9 / compileSdk 37). The logic is in `docs/game-assistant.js`, and `AssistantRunner.kt` runs it where the state is at that moment:

- **App open:** in the WebView, through `window.todoAssistant.run` (`docs/assistant-bridge.js`).
- **App closed:** in Rhino with `game-bundle.js`, on the mirrored state. The new state is stored in the mirror and flagged; when the app starts, `adoptAssistantState()` (`docs/native-bridge.js`) takes it over before the state is loaded.

Verify on a device (open the app once first):

```bash
adb shell cmd app_function list-app-functions --package dev.phbrb.todo
adb shell "cmd app_function execute-app-function --package dev.phbrb.todo --function 'dev.phbrb.todo.assistant.BaseTodoAppFunctionService#listOpenTasks' --parameters '{}'"
adb shell "cmd app_function execute-app-function --package dev.phbrb.todo --function 'dev.phbrb.todo.assistant.BaseTodoAppFunctionService#createTask' --parameters '{\"title\": \"Buy milk\"}'"
```

Note: assistant-side (Gemini) access to AppFunctions is in limited preview; the `adb` commands above work regardless.

## Install from the web (PWA)

The GitHub Pages site is also installable as a PWA: open it in Chrome on Android and use the menu → "Install app" / "Add to Home screen"; on iPhone use Safari's share sheet → "Add to Home Screen" (the `apple-touch-icon` and `apple-mobile-web-app-*` tags in `docs/index.html` cover iOS). Note: iOS may evict an installed PWA's storage after ~7 days of no use — keep a backup export in the app's settings. `docs/manifest.webmanifest` (icons in `docs/icons/`) plus `docs/sw.js` make it run standalone; the service worker is network-first, caches the app shell (not the 3D models in `docs/models/`) and is versioned with the app `VERSION` via `docs/pwa-register.js`. The service worker is not registered inside the Capacitor Android app.

## Credits

- Free models kept as candidates for new room items, shown in the asset viewer (`docs/asset-viewer.html`); the app itself does not load them, but some were the idea for items modelled in code: `docs/models/sooahs/` was extracted from [sooahs-room-folio](https://github.com/andrewwoan/sooahs-room-folio) (MIT License), `docs/models/kenney/` is from [Kenney](https://www.kenney.nl) (CC0).
