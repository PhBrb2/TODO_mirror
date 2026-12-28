import { REMINDER_HOUR, STORAGE_KEY } from "./game-constants.js";
import { ICONS } from "./game-icons.js";

const REMINDER_NOTIFICATION_ID = 1;

function capacitor() {
  return typeof window !== "undefined" ? window.Capacitor : undefined;
}

function isNative() {
  const cap = capacitor();
  try {
    return Boolean(cap && cap.isNativePlatform && cap.isNativePlatform());
  } catch {
    return false;
  }
}

// Tasks that an AI assistant changed while the app was closed (see
// AssistantRunner.kt). Must run before the state is loaded.
function adoptAssistantState() {
  try {
    const stateJson = window.TodoAssistantNative?.takeOver();
    if (stateJson) localStorage.setItem(STORAGE_KEY, stateJson);
  } catch (e) {
    console.error("[assistant] taking over the state failed:", e);
  }
}

async function loadHaptics() {
  if (!isNative()) return null;
  try {
    return (await import("@capacitor/haptics")).Haptics;
  } catch {
    return null;
  }
}

async function loadNotifications() {
  if (!isNative()) return null;
  try {
    return (await import("@capacitor/local-notifications")).LocalNotifications;
  } catch {
    return null;
  }
}

async function hapticImpact(style = "Medium") {
  const haptics = await loadHaptics();
  if (!haptics) return;
  try {
    await haptics.impact({ style });
  } catch {}
}

async function hapticNotification(type = "Success") {
  const haptics = await loadHaptics();
  if (!haptics) return;
  try {
    await haptics.notification({ type });
  } catch {}
}

function nextOccurrence(hour) {
  const at = new Date();
  at.setHours(hour, 0, 0, 0);
  if (at.getTime() <= Date.now()) at.setDate(at.getDate() + 1);
  return at;
}

// Ask for notification permission (Android: POST_NOTIFICATIONS). Called
// once at app start; resolves true only when granted. Failures are logged,
// not swallowed silently.
async function ensureNotificationPermission() {
  if (!isNative()) return false;
  const notifications = await loadNotifications();
  if (!notifications) {
    console.warn("[notifications] plugin unavailable (not native or import failed)");
    return false;
  }
  try {
    const current = await notifications.checkPermissions();
    if (current?.display === "granted") return true;
    const requested = await notifications.requestPermissions();
    if (requested?.display !== "granted") {
      console.warn("[notifications] permission not granted:", JSON.stringify(requested));
      return false;
    }
    return true;
  } catch (e) {
    console.warn("[notifications] permission request failed:", e);
    return false;
  }
}

// Current notification permission without prompting ("granted" | "denied" | "prompt" | ...).
async function notificationPermissionStatus() {
  if (!isNative()) return "web";
  const notifications = await loadNotifications();
  if (!notifications) return "unavailable";
  try {
    const p = await notifications.checkPermissions();
    return p?.display ?? "unknown";
  } catch (e) {
    console.warn("[notifications] checkPermissions failed:", e);
    return "error";
  }
}

// Open the Android system settings page for this app's notifications.
async function openNotificationSettings() {
  if (!isNative()) return false;
  const plugin = window.Capacitor?.Plugins?.TodoAssistant;
  if (!plugin || typeof plugin.openNotificationSettings !== "function") return false;
  try {
    await plugin.openNotificationSettings();
    return true;
  } catch (e) {
    console.warn("[notifications] openNotificationSettings failed:", e);
    return false;
  }
}

async function syncDailyReminder({ streak = 0, dailyCompleted = 0, dailyGoal = 0 } = {}) {
  if (!(await ensureNotificationPermission())) return;
  const notifications = await loadNotifications();
  if (!notifications) return;
  try {
    await notifications.cancel({ notifications: [{ id: REMINDER_NOTIFICATION_ID }] });
    const goalText = dailyGoal > 0
      ? `Today: ${Math.min(dailyCompleted, dailyGoal)}/${dailyGoal} tasks done`
      : "Keep the momentum going";
    const title = streak > 0
      ? `${ICONS.fire} ${streak}-day streak ${ICONS.emDash} don't break it!`
      : "Time to plan your tasks";
    await notifications.schedule({
      notifications: [
        {
          id: REMINDER_NOTIFICATION_ID,
          title,
          body: goalText,
          schedule: { at: nextOccurrence(REMINDER_HOUR), repeats: true, every: "day" },
        },
      ],
    });
  } catch {}
}

// Writes a backup file via the native plugin (Downloads folder on Android).
// Returns the file path, or null when not on native / plugin missing.
async function exportBackupFile(json, filename) {
  if (!isNative()) return null;
  try {
    const plugin = window.Capacitor?.Plugins?.TodoAssistant;
    if (!plugin || typeof plugin.exportBackup !== "function") return null;
    const res = await plugin.exportBackup({ json, filename });
    return res?.path || null;
  } catch {
    return null;
  }
}

export { adoptAssistantState, ensureNotificationPermission, exportBackupFile, notificationPermissionStatus, openNotificationSettings, hapticImpact, hapticNotification, isNative, syncDailyReminder };
