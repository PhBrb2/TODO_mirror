import * as Game from "./game.js";
import { AppUI } from "./app-state.js";
import { state } from "./game-state.js";
import { chainSubtask, chainTask, createGroup, moveTaskIntoGroup, removeTaskFromGroup } from "./game-tasks.js";
import { promptGroupName } from "./app-util.js";

const D = AppUI.drag;

const DRAG_HOLD_MS = 1000;

// While a hold-drag is armed or active, touch scrolling must not start:
// the browser would otherwise scroll the page and swallow the gesture.
document.addEventListener(
  "touchmove",
  (ev) => {
    if (D.armed || D.active) ev.preventDefault();
  },
  { passive: false }
);

function clearDropHighlights() {
  document.querySelectorAll(".drop-target").forEach((el) => el.classList.remove("drop-target"));
}

function dropTargetAt(dropEl, drag) {
  if (!dropEl || !dropEl.closest) return null;
  // Tab-row drop targets: "+" creates a new group for the task, a group tab
  // moves the task into that group, the Todo tab ungroups it.
  if (dropEl.closest("#add-group-btn")) return { kind: "add-group" };
  const tabBtn = dropEl.closest(".task-tabs-row button[data-tab]");
  if (tabBtn) {
    const tab = tabBtn.dataset.tab;
    if (tab.startsWith("group:")) return { kind: "group-tab", id: Number(tab.slice("group:".length)) };
    if (tab === "todo") return { kind: "ungroup" };
    return null; // highlight/fun tabs are not drop targets
  }
  if (drag.kind === "subtask") {
    const subRow = dropEl.closest(".subtask");
    if (subRow && subRow.dataset.parentId === String(drag.parent.id)) {
      return { kind: "subtask", id: Number(subRow.dataset.subtaskId) };
    }
    return null;
  }
  const taskRow = dropEl.closest(".task");
  if (!taskRow || taskRow === drag.sourceNode) return null;
  return { kind: "task", id: Number(taskRow.dataset.id) };
}

function finishDrag(ev) {
  const drag = D.active;
  D.active = null;
  drag.sourceNode.classList.remove("dragging");
  clearDropHighlights();
  if (!ev) return;
  const target = dropTargetAt(document.elementFromPoint(ev.clientX, ev.clientY), drag);
  if (!target) return;
  if (target.kind === "add-group") {
    if (drag.kind !== "task") return;
    const task = drag.task;
    // promptGroupName is async (in-app dialog); create the group when answered.
    promptGroupName().then((name) => {
      if (name === null) return;
      const gid = createGroup(name);
      AppUI.activeTab = "group:" + gid; // set before the move so its render shows the new tab
      moveTaskIntoGroup(task.id, gid);
    });
    return;
  }
  if (target.kind === "group-tab") {
    if (drag.kind === "task") moveTaskIntoGroup(drag.task.id, target.id);
    return;
  }
  if (target.kind === "ungroup") {
    if (drag.kind === "task") removeTaskFromGroup(drag.task.id);
    return;
  }
  if (drag.kind === "subtask") {
    Game.chainSubtask(drag.parent, drag.subtask, target.id);
  } else {
    const targetTask = state.tasks.find((t) => t.id === target.id);
    if (!targetTask) return;
    if (drag.task.groupId || targetTask.groupId) {
      // Group membership is only changed via the "+" tab button; dragging can
      // still chain tasks within the same group.
      if (drag.task.groupId && drag.task.groupId === targetTask.groupId) Game.chainTask(drag.task, target.id);
    } else {
      Game.chainTask(drag.task, target.id);
    }
  }
}

function holdDraggable(li, onDragStart) {
  li.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    if (e.target.closest("button, input, select, a")) return;
    const drag = createHoldSession(li, e, onDragStart);
    document.addEventListener("pointermove", drag.onMove, { passive: false });
    document.addEventListener("pointerup", drag.onUp);
    document.addEventListener("pointercancel", drag.cleanup);
  });
}

function createHoldSession(li, e, onDragStart) {
  const startX = e.clientX;
  const startY = e.clientY;
  let armed = false;
  const holdTimer = setTimeout(() => {
    armed = true;
    D.armed = li;
    li.classList.add("drag-ready");
  }, DRAG_HOLD_MS);

  const onContextMenu = (ev) => {
    if (armed) ev.preventDefault();
  };
  li.addEventListener("contextmenu", onContextMenu);

  const onMove = (ev) => {
    if (!armed) {
      if (Math.abs(ev.clientX - startX) > 8 || Math.abs(ev.clientY - startY) > 8) cleanup();
      return;
    }
    if (!D.active) {
      D.active = onDragStart();
      D.active.sourceNode = li;
      li.classList.add("dragging");
    }
    ev.preventDefault();
    clearDropHighlights();
    const dropEl = document.elementFromPoint(ev.clientX, ev.clientY);
    if (!dropEl) return;
    const target = dropTargetAt(dropEl, D.active);
    const targetRow = !target
      ? null
      : target.kind === "add-group"
        ? dropEl.closest("#add-group-btn")
        : target.kind === "group-tab" || target.kind === "ungroup"
          ? dropEl.closest(".task-tabs-row button[data-tab]")
          : target.kind === "subtask"
            ? dropEl.closest(".subtask")
            : dropEl.closest(".task");
    if (targetRow && targetRow !== li) targetRow.classList.add("drop-target");
  };

  const onUp = (ev) => {
    const wasDragging = Boolean(D.active && D.active.sourceNode === li);
    if (wasDragging) finishDrag(ev);
    cleanup();
  };

  const cleanup = () => {
    clearTimeout(holdTimer);
    armed = false;
    if (D.armed === li) D.armed = null;
    li.classList.remove("drag-ready");
    li.removeEventListener("contextmenu", onContextMenu);
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerup", onUp);
    document.removeEventListener("pointercancel", cleanup);
    if (D.active && D.active.sourceNode === li) finishDrag();
  };

  return { onMove, onUp, cleanup };
}

function taskDraggable(li, task) {
  holdDraggable(li, () => ({ kind: "task", task }));
}

function subtaskDraggable(row, parent, subtask) {
  holdDraggable(row, () => ({ kind: "subtask", parent, subtask }));
}

export { DRAG_HOLD_MS, clearDropHighlights, createHoldSession, dropTargetAt, finishDrag, holdDraggable, subtaskDraggable, taskDraggable  };
