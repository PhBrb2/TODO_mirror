import * as Game from "./game.js";
import { AppUI } from "./app-state.js";
import { state } from "./game-state.js";
import { hapticNotification } from "./native-bridge.js";

const balanceAnim = new Map();

function animateBalance(el, target) {
  if (!el) return;
  const from = Number(el.textContent) || 0;
  if (from === target) return;
  if (balanceAnim.has(el)) cancelAnimationFrame(balanceAnim.get(el));
  const start = performance.now();
  const duration = Math.min(900, 200 + Math.abs(target - from) * 30);
  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(from + (target - from) * eased);
    if (t < 1) balanceAnim.set(el, requestAnimationFrame(tick));
    else balanceAnim.delete(el);
  }
  balanceAnim.set(el, requestAnimationFrame(tick));
}

function renderBalances() {
  animateBalance(AppUI.els.coinBalanceEl, Game.state.coins);
  animateBalance(AppUI.els.gemBalanceEl, Game.state.gems);
}

let toastTimer = null;

const toastQueue = [];

function displayNextToast() {
  const next = toastQueue.shift();
  if (next === undefined) {
    AppUI.els.toastEl.classList.add("hidden");
    toastTimer = null;
    return;
  }
  AppUI.els.toastEl.textContent = next;
  AppUI.els.toastEl.classList.remove("hidden");
  toastTimer = setTimeout(displayNextToast, 2000);
}

function showToast(message) {
  toastQueue.push(message);
  if (toastTimer === null) displayNextToast();
}

const VIBRATE_BASE_MS = 40;
const VIBRATE_MAX_MS = 250;

function vibrateForReward(reward) {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function" || !reward) return;
  const score = (reward.coins || 0) + (reward.gems || 0) * 20 + (reward.xp || 0) * 2;
  navigator.vibrate(Math.min(VIBRATE_MAX_MS, VIBRATE_BASE_MS + Math.round(score)));
}

// Short one-shot vibration (e.g. fun toggle). Prefers the WebView's
// navigator.vibrate (works in the Android app); falls back to the Capacitor
// haptics plugin where the web vibration API is missing.
function vibrateShort(ms = 60) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(ms);
    return;
  }
  hapticNotification("Success");
}

// Little party burst at a fun toggle button when it is switched on (shared by
// the create form and the edit form).
function funToggleCelebration(btn) {
  if (window.Confetti && btn) {
    Confetti.burstAt(Confetti.originOf(btn), 14, {
      colors: ["#FF5F6D", "#FFC371", "#F9F871", "#7BED9F", "#70A1FF", "#E056FD"],
      sizePx: 4, vyMin: -280, vyMax: -120, vx: 120, spin: 420, gravity: 700, lifetimeMs: 800,
    });
  }
  vibrateShort(60);
}

export { animateBalance, balanceAnim, displayNextToast, funToggleCelebration, renderBalances, showToast, toastQueue, toastTimer, vibrateForReward, vibrateShort };
