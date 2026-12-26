// The robot vacuum. Tapped, it leaves its dock and cleans: straight ahead until
// something is in the way, then somewhere else. In the end it finds its way back.
// A pet may sit on it (see `ride` in room-pet-mind.js).
import * as THREE from "three";
import { dot, part, stopwatch } from "./room-animation-parts.js";
import { ITEMS, floorHeight, rotateOffset, spotTransform } from "./room-layout.js";
import { VACUUM, buildSideBrush, buildVacuum, buildVacuumEye } from "./room-models-playful.js";

const { clamp } = THREE.MathUtils;
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const between = (a, b) => a + Math.random() * (b - a);

const CELL = 0.25;
const PATCH = 0.1;
const GAP = VACUUM.radius + 0.02;
const SPEED = 0.95;
const TURN_SPEED = 2.6;
const CLEANING_SECONDS = 26;
const OWN_IDEA_SECONDS = [150, 300]; // until it starts by itself
const PET_GAP = 1.05;
const LOW = 0.32; // it fits below this
const RIDER = { gap: 0.03, height: 1.3 }; // a pet on it needs more space

// Where it can drive, for the middle of the robot. It fits below everything that leaves
// `height` free. gap: how close it may get to the rest. shapeOf: see room-pet-space.js.
function mapFloor(layout, size, shapeOf, gap, height) {
  const fine = Math.ceil(size / PATCH);
  const taken = new Uint8Array(fine * fine);
  const patch = (v) => Math.min(fine - 1, Math.max(0, Math.floor(v / PATCH)));
  for (const [id, spot] of Object.entries(layout)) {
    if (!spot || id === "vacuum" || ITEMS[id].kind === "rug" || ITEMS[id].kind === "pet") continue;
    const { x, y, z, r } = spotTransform(spot, layout);
    if (y > height) continue;
    const points = shapeOf(id);
    for (let i = 0; i < points.length; i += 3) {
      const up = y + points[i + 1];
      if (up < 0.04 || up > height) continue;
      const [dx, dz] = rotateOffset(points[i], points[i + 2], r);
      taken[patch(x + dx) + patch(z + dz) * fine] = 1;
    }
  }
  // Everything closer than `gap` to one of those is no place for the middle of the robot.
  const near = [];
  const reach = Math.ceil(gap / PATCH);
  for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) if (Math.hypot(i, j) * PATCH < gap) near.push([i, j]);
  const blocked = new Uint8Array(fine * fine);
  for (let c = 0; c < taken.length; c++) {
    if (!taken[c]) continue;
    const [x, z] = [c % fine, Math.floor(c / fine)];
    for (const [i, j] of near) if (x + i >= 0 && x + i < fine && z + j >= 0 && z + j < fine) blocked[x + i + (z + j) * fine] = 1;
  }
  const open = (x, z) => x > gap && z > gap && x < size - gap && z < size - gap && !blocked[patch(x) + patch(z) * fine];
  const straight = (a, b) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / PATCH));
    for (let i = 0; i <= steps; i++) if (!open(a.x + ((b.x - a.x) * i) / steps, a.z + ((b.z - a.z) * i) / steps)) return false;
    return true;
  };
  const n = Math.floor(size / CELL) + 1;
  const free = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) free[i + j * n] = open(i * CELL, j * CELL) ? 1 : 0;
  const point = (c) => ({ x: (c % n) * CELL, z: Math.floor(c / n) * CELL });

  // Every cell it can reach from `from`, with the cell it is reached through.
  function flood(from) {
    let start = -1;
    let best = 0.9;
    for (let c = 0; c < free.length; c++) {
      if (!free[c]) continue;
      const p = point(c);
      const d = Math.hypot(p.x - from.x, p.z - from.z);
      if (d < best) [start, best] = [c, d];
    }
    const via = new Int32Array(n * n).fill(-1);
    if (start < 0) return { cells: [], via };
    via[start] = start;
    const cells = [start];
    for (let k = 0; k < cells.length; k++) {
      const c = cells[k];
      for (const d of [1, -1, n, -n]) {
        if (!free[c + d] || via[c + d] >= 0) continue;
        via[c + d] = c;
        cells.push(c + d);
      }
    }
    return { cells, via };
  }

  return {
    straight,
    reachable: (from) => flood(from).cells.map(point),
    // Corner points of the way to `to`, without `to` itself.
    way(from, to) {
      const { cells, via } = flood(to);
      if (!cells.length) return null;
      let c = -1;
      let best = Infinity;
      for (const k of cells) {
        const p = point(k);
        const d = Math.hypot(p.x - from.x, p.z - from.z);
        if (d < best) [c, best] = [k, d];
      }
      const line = [point(c)];
      while (via[c] !== c) line.push(point(c = via[c]));
      const corners = [];
      for (let i = 0; i < line.length;) {
        corners.push(line[i]);
        let next = i + 1;
        for (let j = line.length - 1; j > i + 1; j--) if (straight(line[i], line[j])) {
          next = j;
          break;
        }
        i = next;
      }
      return corners;
    },
  };
}

export function vacuum({ body, material, halo, world }) {
  const robot = new THREE.Group();
  // It moves, so it is not part of the shape of its dock.
  robot.userData.roams = true;
  body.add(robot);
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: halo, color: 0x4a2f3c, transparent: true, opacity: 0.8, depthWrite: false })
  );
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = 0.012;
  shade.raycast = () => {};
  robot.add(shade);
  part(robot, material, buildVacuum);
  const eyes = [-1, 1].map((s) => part(robot, material, buildVacuumEye, [s * 0.085, 0.14, VACUUM.radius - 0.018]));
  const brushes = [-1, 1].map((s) => part(robot, material, buildSideBrush, [s * 0.33, 0.03, 0.33]));
  const dust = [0, 1, 2, 3].map(() => ({ sprite: dot(robot, halo, 0xb79a8c), phase: Math.random() }));

  const lap = stopwatch();
  const pos = { x: 0, y: 0, z: 0 }; // in the room
  let heading = 0;
  let state = "docked"; // cleaning, homing, parking
  let left = 0;
  let speed = 0;
  let goals = [];
  let maps = {};
  let mapped = null;
  let idle = between(...OWN_IDEA_SECONDS);
  let waiting = 0;
  let placed = null;
  const rider = { aboard: false, boarding: 0 };

  const dock = () => {
    const { position, rotation } = body.parent;
    const [, , ahead] = VACUUM.home;
    return { x: position.x + Math.sin(rotation.y) * ahead, z: position.z + Math.cos(rotation.y) * ahead, y: 0.035, heading: rotation.y };
  };
  const map = (ridden = rider.aboard) => {
    const layout = world.layout();
    if (mapped !== layout) {
      mapped = layout;
      maps = {};
    }
    return (maps[ridden] ??= mapFloor(layout, world.size(), world.shapeOf, GAP + (ridden ? RIDER.gap : 0), ridden ? RIDER.height : LOW));
  };

  function wander() {
    const cells = map().reachable(pos);
    const open = cells.filter((c) => Math.hypot(c.x - pos.x, c.z - pos.z) > 1.1 && map().straight(pos, c));
    const choice = open.length ? open : cells;
    goals = choice.length ? [choice[Math.floor(Math.random() * choice.length)]] : [];
  }

  function start(seconds = CLEANING_SECONDS) {
    if (state !== "docked") {
      left = Math.max(left, seconds);
      if (state !== "cleaning") goals = [];
      state = "cleaning";
      return;
    }
    const home = dock();
    left = seconds;
    state = "cleaning";
    // First straight out of the dock.
    goals = [{ x: home.x + Math.sin(home.heading) * 0.95, z: home.z + Math.cos(home.heading) * 0.95 }];
  }

  // One step towards a point. True when it is there.
  function drive(goal, dt, exact = false) {
    const dx = goal.x - pos.x;
    const dz = goal.z - pos.z;
    const far = Math.hypot(dx, dz);
    if (far < (exact ? 0.015 : 0.07)) return true;
    const off = wrap(Math.atan2(dx, dz) - heading);
    const turn = clamp(off, -TURN_SPEED * dt, TURN_SPEED * dt);
    if (far > 0.05) heading += turn;
    const limit = Math.abs(off) > 0.25 ? 0 : Math.min(SPEED, 0.12 + far * 2.2);
    speed += clamp(limit - speed, -4 * dt, 1.4 * dt);
    const step = Math.min(far, Math.max(speed, exact ? 0.1 : 0) * dt);
    if (Math.abs(off) > 0.6) return false;
    pos.x += (dx / far) * step;
    pos.z += (dz / far) * step;
    return false;
  }

  function petAhead() {
    const pet = world.pet();
    if (!pet || rider.aboard || pet.y > 0.6) return false;
    const dx = pet.x - pos.x;
    const dz = pet.z - pos.z;
    const far = Math.hypot(dx, dz);
    return far < PET_GAP && (far < 0.7 || Math.sin(heading) * dx + Math.cos(heading) * dz > 0);
  }

  const update = (time) => {
    const dt = lap(time);
    if (!body.parent) return;
    const home = dock();
    // The dock was moved: a robot that is at home comes along.
    if (!placed || state === "docked") {
      Object.assign(pos, { x: home.x, y: home.y, z: home.z });
      heading = home.heading;
      placed = true;
    }
    rider.boarding = Math.max(0, rider.boarding - dt);
    if (state === "docked") {
      idle -= dt;
      if (idle < 0 && !rider.boarding) start();
    } else if (rider.boarding) speed = 0;
    else if (petAhead()) {
      // Polite: waits, then looks for another way.
      speed = 0;
      waiting += dt;
      if (waiting > 1 && state === "cleaning") {
        waiting = 0;
        const pet = world.pet();
        wander();
        const away = map().reachable(pos).filter((c) => map().straight(pos, c) && (c.x - pos.x) * (pet.x - pos.x) + (c.z - pos.z) * (pet.z - pos.z) < 0);
        if (away.length) {
          goals = [away[Math.floor(Math.random() * away.length)]];
          heading += wrap(Math.atan2(goals[0].x - pos.x, goals[0].z - pos.z) - heading) * 0.5;
        }
      } else if (waiting > 5) waiting = -1.5; // it has waited long enough
    } else {
      waiting = Math.min(0, waiting + dt);
      left -= dt;
      if (state === "cleaning") {
        // Furniture may have been put in its way.
        if (mapped && mapped !== world.layout() && goals.length && !map().straight(pos, goals[0])) goals = [];
        if (!goals.length || drive(goals[0], dt)) {
          goals = [];
          if (left > 0) wander();
          if (!goals.length) {
            state = "homing";
            const front = { x: home.x + Math.sin(home.heading) * 0.95, z: home.z + Math.cos(home.heading) * 0.95 };
            goals = [...(map().way(pos, front) || map(false).way(pos, front) || []), front];
          }
        }
      } else if (state === "homing") {
        if (drive(goals[0], dt)) goals.shift();
        if (!goals.length) state = "parking";
      } else {
        // Backwards onto the dock.
        const off = wrap(home.heading - heading);
        if (Math.abs(off) > 0.02) heading += clamp(off, -TURN_SPEED * dt, TURN_SPEED * dt);
        else {
          const far = Math.hypot(home.x - pos.x, home.z - pos.z);
          const step = Math.min(far, 0.4 * dt);
          if (far > 0.004) {
            pos.x += ((home.x - pos.x) / far) * step;
            pos.z += ((home.z - pos.z) / far) * step;
          } else {
            state = "docked";
            idle = between(...OWN_IDEA_SECONDS);
          }
        }
      }
    }
    const onDock = Math.hypot(home.x - pos.x, home.z - pos.z) < 0.35;
    const ground = onDock ? home.y : floorHeight(world.layout(), pos.x, pos.z);
    pos.y += (ground - pos.y) * (1 - Math.exp(-9 * dt));

    // Into the axes of the item, which stands at the dock.
    const { position, rotation } = body.parent;
    const c = Math.cos(rotation.y);
    const s = Math.sin(rotation.y);
    const dx = pos.x - position.x;
    const dz = pos.z - position.z;
    robot.position.set(dx * c - dz * s, pos.y - position.y, dx * s + dz * c);
    robot.rotation.y = heading - rotation.y;

    const busy = state !== "docked";
    brushes.forEach((brush, i) => { if (busy) brush.rotation.y += (i ? 1 : -1) * dt * 11; });
    // Sleepy at home, wide awake at work, and it blinks.
    const blink = time % 3.7 < 0.13 ? 0.1 : 1;
    for (const eye of eyes) eye.scale.y = blink * (busy ? 1.15 : 0.35);
    dust.forEach(({ sprite, phase }) => {
      const t = (time * 1.5 + phase) % 1;
      sprite.position.set(Math.sin(phase * 40) * 0.3, 0.05 + t * 0.12, -VACUUM.radius - 0.05 - t * 0.35);
      sprite.scale.setScalar(0.1 + t * 0.2);
      sprite.material.opacity = Math.sin(t * Math.PI) * 0.6 * clamp(speed, 0, 1) * (busy ? 1 : 0);
    });
  };
  update.tap = () => start();
  update.focus = robot;
  // For the pets: where its top is, and asking for a ride.
  update.vehicle = {
    get docked() { return state === "docked"; },
    // Whether it is at its dock, maybe about to leave.
    get home() {
      const at = dock();
      return Math.hypot(at.x - pos.x, at.z - pos.z) < 0.05;
    },
    get place() { return { x: pos.x, y: pos.y + VACUUM.top, z: pos.z, heading }; },
    // The pet is getting on or off: it holds still.
    expect(seconds) { rider.boarding = seconds; },
    ride(aboard) { rider.aboard = aboard; },
    start,
  };
  return update;
}
