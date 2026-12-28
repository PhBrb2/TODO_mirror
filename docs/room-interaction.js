// Touch and mouse handling for room items: tap selects, tapping the selected
// item turns it, dragging the selected item moves it. Items that do something when
// they are tapped are turned with a double tap instead. Everything else is left to
// the camera controls.
import * as THREE from "three";
import { ITEMS, rotateOffset, snapFloor, snapSill, snapSurface, snapWall, spotIsFree, spotTransform } from "./room-layout.js";

const MIN_DRAG_PX = 6;
const DOUBLE_TAP_MS = 320;
const COLOR_SELECTED = 0x5b8cff;
const COLOR_BLOCKED = 0xff5a4d;

export function createInteraction({ camera, domElement, room, setCameraEnabled, onMove, onSelect, onItemTap, onBackgroundDoubleTap }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const point = new THREE.Vector3();
  const plane = new THREE.Plane();
  const pointers = new Set();
  let selected = null;
  let press = null;
  let drag = null;
  let lastBackgroundTap = 0;
  let lastAct = { id: null, at: 0 }; // the last tap that made an item do something

  function aim(ev) {
    const rect = domElement.getBoundingClientRect();
    pointer.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
  }

  function itemUnder(ev) {
    aim(ev);
    for (const hit of raycaster.intersectObjects(room.itemGroups(), true)) {
      let node = hit.object;
      while (node && !(node.userData && node.userData.itemId)) node = node.parent;
      if (node) return { id: node.userData.itemId, part: hit.object };
    }
    return { id: null, part: null };
  }

  function hitPlane(normal, constant) {
    plane.normal.copy(normal);
    plane.constant = -constant;
    return raycaster.ray.intersectPlane(plane, point) ? point : null;
  }

  function setGlow(id, color, strength = 1) {
    const item = room.items.get(id);
    if (item) item.material.userData.glow.set(color).multiplyScalar(strength);
  }

  function select(id) {
    if (selected === id) return;
    deselect();
    selected = id;
    setGlow(id, COLOR_SELECTED);
    onSelect();
  }

  function deselect() {
    if (selected) setGlow(selected, 0x000000);
    selected = null;
  }

  // Spot below the pointer for the dragged item, or null if it points nowhere.
  function spotAt(id) {
    const def = ITEMS[id];
    const { layout, size } = room;
    if (def.kind === "sill") {
      const p = hitPlane(new THREE.Vector3(1, 0, 0), 0);
      return p ? snapSill(id, p.z, size) : null;
    }
    if (def.kind === "wall") {
      const onX = hitPlane(new THREE.Vector3(1, 0, 0), 0);
      if (onX && onX.z > 0 && onX.z < size && onX.y > 0) return snapWall(id, "x", onX.z, onX.y, size);
      const onZ = hitPlane(new THREE.Vector3(0, 0, 1), 0);
      if (onZ && onZ.x > 0 && onZ.x < size && onZ.y > 0) return snapWall(id, "z", onZ.x, onZ.y, size);
      return null;
    }
    const rotation = spotTransform(layout[id], layout).r % 4;
    if (def.kind === "small") {
      // The highest surface under the pointer wins.
      const hosts = Object.keys(ITEMS)
        .filter((h) => ITEMS[h].surface && layout[h])
        .sort((a, b) => ITEMS[b].surface.y - ITEMS[a].surface.y);
      for (const host of hosts) {
        const { y, size: [w, d], center = [0, 0] } = ITEMS[host].surface;
        const p = hitPlane(new THREE.Vector3(0, 1, 0), y);
        if (!p) continue;
        const [lx, lz] = rotateOffset(p.x - layout[host].x, p.z - layout[host].z, -layout[host].r);
        if (Math.abs(lx - center[0]) > w / 2 || Math.abs(lz - center[1]) > d / 2) continue;
        return snapSurface(host, p.x, p.z, rotation, layout);
      }
    }
    const p = hitPlane(new THREE.Vector3(0, 1, 0), 0);
    return p ? snapFloor(id, p.x - drag.offset.x, p.z - drag.offset.z, rotation, size) : null;
  }

  function startDrag(id) {
    drag = { id, spot: room.layout[id], free: true, offset: { x: 0, z: 0 } };
    const def = ITEMS[id];
    if (room.layout[id].wall || room.layout[id].on) return;
    // Keep the grabbed point under the finger instead of jumping to the centre.
    const p = hitPlane(new THREE.Vector3(0, 1, 0), 0);
    if (p) drag.offset = { x: p.x - room.layout[id].x, z: p.z - room.layout[id].z };
  }

  function moveDrag() {
    const spot = spotAt(drag.id);
    if (!spot || JSON.stringify(spot) === JSON.stringify(drag.shown)) return;
    drag.shown = spot;
    drag.free = spotIsFree(drag.id, spot, room.layout, room.size);
    if (drag.free) drag.spot = spot;
    setGlow(drag.id, drag.free ? COLOR_SELECTED : COLOR_BLOCKED, drag.free ? 1 : 1.6);
    room.preview({ ...room.layout, [drag.id]: spot });
  }

  function endDrag(cancelled) {
    const { id, spot } = drag;
    drag = null;
    setGlow(id, COLOR_SELECTED);
    if (!cancelled && spot !== room.layout[id]) onMove(id, spot);
    else room.preview(room.layout);
  }

  function rotate(id) {
    const { layout, size } = room;
    const spot = layout[id];
    if (!spot.wall) {
      // Turning may need a little room: try the neighbourhood, nearest first,
      // and skip a direction in which the item does not fit at all.
      const shifts = [];
      for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) shifts.push([x * 0.5, z * 0.5]);
      shifts.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
      for (let turn = 1; turn < 4; turn++) {
        const r = (spot.r + turn) % 4;
        const base = spot.on ? { on: spot.on, x: spot.x, z: spot.z, r } : snapFloor(id, spot.x, spot.z, r, size);
        for (const [dx, dz] of spot.on ? [[0, 0]] : shifts) {
          const candidate = { ...base, x: base.x + dx, z: base.z + dz };
          if (!spotIsFree(id, candidate, layout, size)) continue;
          onMove(id, candidate);
          return;
        }
      }
    }
    setGlow(id, COLOR_BLOCKED, 1.6);
    setTimeout(() => { if (selected === id && !drag) setGlow(id, COLOR_SELECTED); }, 250);
  }

  function onPointerDown(ev) {
    pointers.add(ev.pointerId);
    if (pointers.size > 1) {
      // A second finger means pinch or pan: give everything to the camera.
      if (drag) endDrag(true);
      press = null;
      setCameraEnabled(true);
      return;
    }
    if (ev.button) return;
    const { id, part } = itemUnder(ev);
    press = { id, part, x: ev.clientX, y: ev.clientY, pointerId: ev.pointerId, moved: false };
    if (id && id === selected) setCameraEnabled(false);
  }

  function onPointerMove(ev) {
    if (!press || ev.pointerId !== press.pointerId) return;
    if (!press.moved) {
      if (Math.hypot(ev.clientX - press.x, ev.clientY - press.y) < MIN_DRAG_PX) return;
      press.moved = true;
      if (press.id && press.id === selected) {
        aim({ clientX: press.x, clientY: press.y });
        startDrag(press.id);
      }
    }
    if (!drag) return;
    aim(ev);
    moveDrag();
  }

  function onPointerUp(ev) {
    pointers.delete(ev.pointerId);
    if (!press || ev.pointerId !== press.pointerId) return;
    const { id, part, moved } = press;
    press = null;
    setCameraEnabled(true);
    if (drag) {
      endDrag(ev.type === "pointercancel");
      return;
    }
    if (moved || ev.type === "pointercancel") return;
    if (!id) {
      deselect();
      onSelect();
      const now = performance.now();
      if (now - lastBackgroundTap < DOUBLE_TAP_MS) onBackgroundDoubleTap();
      lastBackgroundTap = now;
      return;
    }
    if (id === lastAct.id && ev.timeStamp - lastAct.at < DOUBLE_TAP_MS && !room.layout[id].wall) {
      lastAct = { id: null, at: 0 };
      rotate(id);
      return;
    }
    const handled = onItemTap(id, part);
    if (handled === "select") {
      select(id);
      lastAct = { id, at: ev.timeStamp };
    }
    if (handled) return;
    if (id === selected) rotate(id);
    else select(id);
  }

  domElement.addEventListener("pointerdown", onPointerDown);
  domElement.addEventListener("pointermove", onPointerMove);
  domElement.addEventListener("pointerup", onPointerUp);
  domElement.addEventListener("pointercancel", onPointerUp);

  return {
    isDragging: () => Boolean(drag),
    getSelected: () => selected,
    clearSelection: deselect,
    // Called after the room was updated from the saved state.
    sync() {
      if (selected && !room.items.has(selected)) {
        selected = null;
        onSelect();
      }
      if (drag && !room.items.has(drag.id)) drag = null;
    },
    dispose() {
      domElement.removeEventListener("pointerdown", onPointerDown);
      domElement.removeEventListener("pointermove", onPointerMove);
      domElement.removeEventListener("pointerup", onPointerUp);
      domElement.removeEventListener("pointercancel", onPointerUp);
    },
  };
}
