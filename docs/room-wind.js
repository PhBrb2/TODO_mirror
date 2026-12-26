// The fan and what its wind does. Each item gets the wind in its own axes: the
// shader bends leaves, papers and fabrics with it (see `sway` in room-geometry.js),
// and moving parts such as flames and steam lean with it (room-animations.js).
import * as THREE from "three";

const SPIN_UP_SECONDS = 1.6;
const SWEEP = 0.75;
// Leaves that rustle when the pet brushes past them, and from how far.
const LEAFY = { plant: 1.05, fern: 0.8, flowervase: 0.6 };
const RUSTLE = 0.55;
const UP = new THREE.Vector3(0, 1, 0);
// Behind glass, the wind does not reach anything.
const SHELTERED = new Set(["aquarium", "fan"]);

export function createWind() {
  const wind = { on: false, power: 0, yaw: 0, spin: 0 };
  const head = new THREE.Vector3();
  const away = new THREE.Vector3();
  let last = null;
  let sweepTime = 0;
  const rustle = {};

  return {
    state: wind,
    toggle() { wind.on = !wind.on; },
    stop() {
      wind.on = false;
      wind.power = 0;
    },

    // items: Map of id => { group, material, wind: Vector3 }
    // cat: where a moving cat is, or null.
    update(time, items, size, cat) {
      this.blow(time, items, size);
      this.brush(items, cat);
    },

    brush(items, cat) {
      for (const [id, near] of Object.entries(LEAFY)) {
        const item = items.get(id);
        if (!item) continue;
        const push = (rustle[id] ??= { strength: 0, added: new THREE.Vector3() });
        const close = cat && Math.abs(cat.y - item.group.position.y) < 0.9 &&
          Math.hypot(cat.x - item.group.position.x, cat.z - item.group.position.z) < near;
        push.strength += ((close ? RUSTLE : 0) - push.strength) * (close ? 0.12 : 0.04);
        if (!wind.power) item.wind.set(0, 0, 0);
        if (push.strength < 0.005) continue;
        if (close) push.added.subVectors(item.group.position, cat).setY(0).normalize().applyAxisAngle(UP, -item.group.rotation.y);
        item.wind.addScaledVector(push.added, push.strength);
      }
    },

    blow(time, items, size) {
      const dt = last === null ? 0 : Math.min(0.1, Math.max(0, time - last));
      last = time;
      const step = dt / SPIN_UP_SECONDS;
      const before = wind.power;
      wind.power = Math.min(1, Math.max(0, wind.power + (wind.on ? step : -step)));
      const fan = items.get("fan");
      if (!fan) return;
      wind.spin += dt * wind.power * 14;
      sweepTime += dt * wind.power;
      // The head looks into the room, wherever the fan stands, and swings around.
      const { x, z } = fan.group.position;
      wind.yaw = Math.atan2(size / 2 - x, size / 2 - z) + SWEEP * Math.sin(sweepTime * 0.7);
      if (before === 0 && wind.power === 0) return;
      head.set(Math.sin(wind.yaw), 0, Math.cos(wind.yaw));
      for (const [id, item] of items) {
        if (SHELTERED.has(id)) continue;
        away.subVectors(item.group.position, fan.group.position).setY(0);
        const distance = away.length();
        if (distance > 0.01) away.divideScalar(distance);
        // Strongest straight ahead; a light breeze reaches the rest of the room.
        const aim = THREE.MathUtils.smoothstep(away.dot(head), 0.55, 0.98);
        const strength = wind.power * (0.45 + 0.75 * aim) / (1 + distance * 0.05);
        item.wind.copy(away).addScaledVector(head, 0.6).normalize().multiplyScalar(strength);
        item.wind.applyAxisAngle(UP, -item.group.rotation.y);
        // Things on a wall can only swing away from it.
        if (item.onWall) item.wind.z = Math.abs(item.wind.z);
      }
    },
  };
}
