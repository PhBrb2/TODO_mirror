import { AppUI } from "./app-state.js";

const SHRINK_MS = 260;
const TRAVEL_DELAY_MS = 130; // sets off while it still shrinks, so it never stands still
const TRAVEL_MS = 480;
const SETTLE_MS = 340;
const SNAP = "cubic-bezier(0.34, 1.4, 0.64, 1)"; // fast start, goes slightly too far and springs back
const SWOOSH = "cubic-bezier(0.5, 0, 0.15, 1)"; // picks up speed quickly, brakes softly
const DROP = "cubic-bezier(0.5, 0, 0.8, 0.7)"; // keeps its speed, for a task that leaves the screen
const GLIDE = "cubic-bezier(0.2, 0.9, 0.3, 1)"; // moves out of the way at once, brakes softly
const SMALL = 0.5; // size of a task while it travels
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let current = null; // the move that is playing

function listIsMoving() {
  return current !== null;
}

// Tasks that change their place between two orders, both lists of { id, score }.
// Everything else can stay where it is. A task whose own score changed is
// picked before one that it merely passed, and otherwise the one that goes down.
function movedIds(before, after) {
  const newIndex = new Map(after.map((entry, i) => [entry.id, i]));
  const common = before.filter((entry) => newIndex.has(entry.id));
  // Heaviest run of tasks that are in the same order in both lists.
  const runs = [];
  let best = null;
  for (const { id, score } of common) {
    const index = newIndex.get(id);
    let previous = null;
    for (const run of runs) {
      if (run.index < index && (!previous || run.weight >= previous.weight)) previous = run;
    }
    const unchanged = after[index].score === score;
    const run = { id, index, previous, weight: (previous ? previous.weight : 0) + (unchanged ? 100 : 99) };
    runs.push(run);
    if (!best || run.weight >= best.weight) best = run;
  }
  const staying = new Set();
  for (let run = best; run; run = run.previous) staying.add(run.id);
  return before.filter((entry) => !staying.has(entry.id)).map((entry) => entry.id);
}

function rowsById() {
  return new Map([...AppUI.els.listEl.querySelectorAll(":scope > li.task")].map((row) => [Number(row.dataset.id), row]));
}

// Plays the move on the list that still has the old order: the moved tasks
// shrink, leave their place and travel to the new one. Then `update` draws the
// new list, and the tasks glide apart. The list ignores taps until it is over.
// Returns false when there is nothing to see; the caller then updates at once.
// `pace` stretches the time that everything takes.
function playListMove(moved, newIds, update, pace) {
  if (document.hidden || reducedMotion.matches) return false;
  const { listEl } = AppUI.els;
  const view = listEl.closest(".sheet-content").getBoundingClientRect();
  const bottomEdge = Math.min(view.bottom, window.innerHeight);
  const rows = rowsById();
  const places = new Map([...rows].map(([id, row]) => [id, row.getBoundingClientRect()]));
  const inView = (id) => places.has(id) && places.get(id).bottom > view.top && places.get(id).top < bottomEdge;
  if (!moved.some(inView)) return false;

  const move = { flyers: [], animations: [] };
  current = move;
  listEl.classList.add("updating");
  const gap = parseFloat(getComputedStyle(listEl).rowGap) || 0;
  const animate = (node, frames, options) => {
    const animation = node.animate(frames, { fill: "both", ...options, duration: options.duration * pace, delay: (options.delay || 0) * pace });
    move.animations.push(animation);
    return animation;
  };

  // Where a task arrives: below the task that comes before it in the new list.
  const listTop = listEl.getBoundingClientRect().top;
  const targetY = (id) => {
    const others = newIds.slice(0, newIds.indexOf(id)).reverse();
    const neighbour = others.find((other) => rows.has(other) && !moved.includes(other));
    if (neighbour === undefined) return listTop;
    const { top, bottom } = places.get(neighbour);
    const freed = moved.filter((other) => places.has(other) && places.get(other).top < top)
      .reduce((sum, other) => sum + places.get(other).height + gap, 0);
    return bottom - freed;
  };

  for (const id of moved) {
    const row = rows.get(id);
    if (!row) continue;
    const from = places.get(id);
    if (inView(id)) {
      // The outer element travels and the card in it shrinks, each at its own pace.
      const flyer = document.createElement("div");
      const card = row.cloneNode(true);
      flyer.className = "task-flyer";
      flyer.inert = true;
      flyer.appendChild(card);
      Object.assign(flyer.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
      document.body.appendChild(flyer);
      move.flyers.push(flyer);
      const half = (from.height * SMALL) / 2;
      const leaves = !newIds.includes(id);
      // A task that drops out of the list goes past the bottom edge of the screen.
      const y = leaves ? window.innerHeight + from.height
        : Math.min(bottomEdge - half, Math.max(view.top + half, targetY(id) + half));
      const dy = y - (from.top + from.height / 2);
      animate(card, [{ transform: "scale(1)" }, { transform: `scale(${SMALL})` }], { duration: SHRINK_MS, easing: SNAP });
      animate(flyer, [{ transform: "translateY(0)" }, { transform: `translateY(${dy}px)` }], { duration: TRAVEL_MS, delay: TRAVEL_DELAY_MS, easing: leaves ? DROP : SWOOSH });
    }
    row.style.visibility = "hidden";
    row.style.overflow = "hidden";
    row.style.boxSizing = "border-box";
    animate(row, [
      { height: `${from.height}px`, marginBottom: "0px" },
      { height: "0px", paddingTop: "0px", paddingBottom: "0px", marginBottom: `${-gap}px` },
    ], { duration: TRAVEL_MS, delay: TRAVEL_DELAY_MS, easing: SWOOSH });
  }

  Promise.all(move.animations.map((animation) => animation.finished)).then(() => {
    if (current !== move) return;
    const tops = rowTops();
    stopListMove();
    update();
    settle(tops, moved, pace);
  }, () => {}); // cancelled
  return true;
}

function rowTops() {
  return new Map([...rowsById()].map(([id, row]) => [id, row.getBoundingClientRect().top]));
}

// For updates where tasks only come or go: the others glide to their new place.
function glideList(update, pace) {
  const tops = rowTops();
  update();
  if (!document.hidden && !reducedMotion.matches) settle(tops, [], pace);
}

// The new list opens up from the positions that the old one ended with.
function settle(tops, moved, pace) {
  const { listEl } = AppUI.els;
  listEl.classList.add("updating");
  const onTop = { transformOrigin: "top", zIndex: 3 };
  const opening = [...rowsById()].map(([id, row]) => {
    const from = tops.get(id);
    const dy = from === undefined ? 0 : from - row.getBoundingClientRect().top;
    const frames = moved.includes(id) ? [{ transform: `scale(${SMALL})`, ...onTop }, { transform: "scale(1)", ...onTop }]
      : from === undefined ? [{ opacity: 0 }, {}]
        : [{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }];
    return row.animate(frames, { duration: SETTLE_MS * pace, easing: moved.includes(id) ? SNAP : GLIDE });
  });
  Promise.allSettled(opening.map((animation) => animation.finished)).then(() => {
    if (!current) listEl.classList.remove("updating");
  });
}

function stopListMove() {
  if (!current) return;
  const { flyers, animations } = current;
  current = null;
  for (const animation of animations) animation.cancel();
  for (const flyer of flyers) flyer.remove();
  AppUI.els.listEl.classList.remove("updating");
}

export { glideList, listIsMoving, movedIds, playListMove, stopListMove };
