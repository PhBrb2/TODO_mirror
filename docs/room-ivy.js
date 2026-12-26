// The ivy on its trellis. The whole plant is built once, fully grown. Every point
// knows when its leaf, stem or flower sprouts and from where, so growing only means
// moving points: anything can be shown between a seedling and a plant in bloom.
import * as THREE from "three";
import { part, stopwatch } from "./room-animation-parts.js";
import { TEXTURE, ModelBuilder, ellipsoid, leaf, seededRandom } from "./room-geometry.js";
import { IVY } from "./room-models-playful.js";
import { PALETTE as P } from "./room-parts.js";

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const VINES = 9;
const BLOOM = 0.74; // from here on it flowers
const CATCH_UP = 0.14; // of its growth is shown again when the room opens
const CATCH_UP_SECONDS = 7;
const SHADOW_SECONDS = 0.4;
const PATIENCE = 12; // seconds that a butterfly stays away without being asked to
const STRAY = 1; // the blue one, which stands out against the fur
const STRAY_SIZE = 1.35; // so that it can be made out in the middle of the room

// Returns { geometry, origin, birth, ripe }: for every point where it sprouts from, at
// which growth, and at which one it has its full size.
function plant() {
  const b = new ModelBuilder();
  const rnd = seededRandom(27);
  const origin = [];
  const birth = [];
  const ripe = [];
  const sprout = (at, from, to, add) => {
    const before = b.position.length;
    add();
    for (let i = before; i < b.position.length; i += 3) {
      origin.push(...at);
      birth.push(from);
      ripe.push(to);
    }
  };
  const leaves = [P.leaf, P.leafDark, P.leafLight, P.leafDark, 0x5fae45];
  for (let v = 0; v < VINES; v++) {
    const start = -0.64 + (v / (VINES - 1)) * 1.28;
    const height = [2.1, 2.9, 2.5, 3.2, 3.0, 3.25, 2.7, 3.1, 2.2][v];
    const lean = (rnd() - 0.5) * 0.5;
    const wave = 0.09 + rnd() * 0.08;
    const phase = rnd() * 6;
    const points = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      points.push(new THREE.Vector3(
        clamp(start + lean * t + Math.sin(t * 7 + phase) * wave * Math.min(1, t * 4), -0.86, 0.86),
        IVY.soil + height * t,
        lerp(0.28, 0.125, Math.min(1, t * 6)) + 0.02 * Math.sin(t * 15 + phase),
      ));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    // The middle ones start first.
    const first = 0.02 + Math.abs(v - 4) * 0.03;
    const when = (t) => first + (0.84 - first) * t;
    const rings = 44;
    const sides = 5;
    const stem = new THREE.TubeGeometry(curve, rings, 0.022, sides);
    const before = b.position.length / 3;
    b.add(stem, P.leafDark, { bottom: P.woodDeep, rough: 0.8 });
    for (let i = 0; i < b.position.length / 3 - before; i++) {
      const t = Math.floor(i / (sides + 1)) / rings;
      origin.push(...curve.getPointAt(t).toArray());
      birth.push(when(t));
      // Stems get thicker for the rest of their life.
      ripe.push(when(t) + 0.22);
    }
    const count = Math.round(height * 7.5);
    for (let i = 0; i < count; i++) {
      const t = (i + 0.7) / count;
      const at = curve.getPointAt(t).toArray();
      const side = i % 2 ? 1 : -1;
      const size = lerp(0.34, 0.22, t) * (0.85 + rnd() * 0.35);
      const from = when(t) + 0.01;
      sprout(at, from, from + 0.13, () => b.add(leaf(size, size * 0.92, { bend: 0.75, fold: 0.2 }), leaves[Math.floor(rnd() * leaves.length)], {
        at, rot: [0.45 + rnd() * 0.65, side * (0.35 + rnd() * 0.75), side * 0.15], rough: 0.5,
      }));
    }
    for (let i = 0; i < 4; i++) {
      const t = 0.2 + (i + rnd() * 0.7) * 0.2;
      const at = curve.getPointAt(Math.min(1, t)).toArray();
      at[0] += (rnd() - 0.5) * 0.16;
      at[2] += 0.15 + rnd() * 0.05;
      const from = BLOOM + rnd() * 0.18;
      const color = [0xfff4f0, 0xf7b9c4, 0xc9b6f7][(v + i) % 3];
      sprout(at, from, from + 0.07, () => b.group({ at, rot: [0.7, (rnd() - 0.5) * 0.9, 0], scale: 0.9 + rnd() * 0.5 }, () => {
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          b.add(ellipsoid(0.034, 0.012, 0.046, 8), color, { at: [Math.sin(a) * 0.05, 0.01, Math.cos(a) * 0.05], rot: [-0.3, a, 0], rough: 0.8 });
        }
        b.add(ellipsoid(0.022, 0.018, 0.022, 8), 0xf4b73f, { at: [0, 0.018, 0] });
      }));
    }
  }
  return { geometry: b.build(), origin, birth, ripe };
}

const butterflyWing = (color, s) => (b) => {
  b.add(ellipsoid(0.075, 0.006, 0.06, 12), color, { at: [s * 0.065, 0, 0.035], rough: 0.8, glow: 0.15 });
  b.add(ellipsoid(0.055, 0.006, 0.045, 12), color, { at: [s * 0.05, 0, -0.045], rough: 0.8, glow: 0.15 });
  b.add(ellipsoid(0.024, 0.008, 0.02, 8), P.cream, { at: [s * 0.085, 0, 0.04] });
};

function butterfly(parent, material, color) {
  const group = new THREE.Group();
  parent.add(group);
  part(group, material, (b) => b.add(ellipsoid(0.014, 0.014, 0.07, 8), 0x4a3029, { texture: TEXTURE.fur }));
  const wings = [-1, 1].map((s) => part(group, material, butterflyWing(color, s)));
  return { group, wings };
}

// Lets a butterfly leave the plant and fly through the room, as far as the pet wants.
// It comes back when it is told to, or when nobody has asked for it for a while.
function createStray(body, { group, wings }) {
  const at = new THREE.Vector3(); // in the room
  const speed = new THREE.Vector3();
  const gap = new THREE.Vector3(); // to what it holds on to, closes by itself
  const home = new THREE.Vector3();
  const goal = new THREE.Vector3();
  const way = new THREE.Vector3();
  const turned = new THREE.Quaternion();
  const facing = new THREE.Euler(0, 0, 0, "YXZ");
  let state = "home"; // home, visiting, perched, leaving, settling
  let fastest = 0;
  let perch = null; // { object, offset }
  let patience = 0;
  let size = 1;

  function set(next) {
    if (state === "home") speed.set(0, 0, 0);
    state = next;
    patience = PATIENCE;
  }

  return {
    at,
    // Flies to a point of the room and flutters there.
    visit(point, pace = 1.8) {
      set("visiting");
      goal.copy(point);
      fastest = pace;
    },
    // Sits down on a part of the pet. offset: in the axes of that part.
    land(object, offset) {
      set("perched");
      perch = { object, offset };
      gap.copy(at).sub(object.localToWorld(way.copy(offset)));
    },
    leave() {
      if (state === "home" || state === "settling") return;
      set("leaving");
      fastest = 2.2;
    },
    // The plant has just put it where it would be if it had stayed.
    update(dt, time) {
      if (state === "home") {
        group.getWorldPosition(at);
        return;
      }
      patience -= dt;
      if (patience < 0) this.leave();
      home.copy(group.position);
      body.localToWorld(home);
      size += ((state === "settling" ? 1 : STRAY_SIZE) - size) * (1 - Math.exp(-3 * dt));
      const sits = state === "perched";
      if (sits || state === "settling") {
        gap.multiplyScalar(Math.exp((sits ? -5 : -2.5) * dt));
        if (sits) perch.object.localToWorld(at.copy(perch.offset));
        else at.copy(home);
        at.add(gap);
        speed.set(0, 0, 0);
        if (!sits && gap.length() < 0.01) {
          state = "home";
          group.scale.setScalar(size = 1);
          return;
        }
      } else {
        way.copy(state === "leaving" ? home : goal).sub(at);
        // Above the furniture on its way back.
        if (state === "leaving" && Math.hypot(way.x, way.z) > 0.9) way.y = Math.max(home.y, 3) - at.y;
        else if (state === "leaving" && way.length() < 0.5) {
          state = "settling";
          gap.copy(at).sub(home);
        }
        const far = way.length();
        way.multiplyScalar(Math.min(fastest, far * 4) / Math.max(far, 0.001));
        speed.lerp(way, 1 - Math.exp(-7 * dt));
        at.addScaledVector(speed, dt);
        // Never in a straight line.
        at.y += Math.sin(time * 8.5) * 0.4 * dt;
        at.x += Math.sin(time * 5.3) * 0.3 * dt;
        at.z += Math.cos(time * 4.1) * 0.3 * dt;
      }
      if (sits) {
        perch.object.getWorldDirection(way);
        facing.set(0.6, Math.atan2(way.x, way.z), 0);
      } else if (Math.hypot(speed.x, speed.z) > 0.15) facing.set(-0.35, Math.atan2(speed.x, speed.z), 0);
      group.position.copy(at);
      body.worldToLocal(group.position);
      body.getWorldQuaternion(turned).invert();
      group.quaternion.setFromEuler(facing).premultiply(turned);
      group.scale.setScalar(size);
      if (sits && gap.length() < 0.08) wings.forEach((wing, k) => { wing.rotation.z = (k ? 1 : -1) * (0.75 + 0.5 * Math.sin(time * 3.2)); });
    },
  };
}

export function ivy({ body, material, world }) {
  const { geometry, origin, birth, ripe } = plant();
  const full = geometry.attributes.position.array.slice();
  geometry.computeBoundingSphere();
  const mesh = world.addSolid(body, geometry, material);
  const butterflies = [0xf2a65a, 0x8fa8ff, 0xf7b9c4].map((color) => butterfly(body, material, color));
  const stray = createStray(body, butterflies[STRAY]);
  const lap = stopwatch();
  let shown = null;
  let from = 0;
  let sinceStart = 0;
  let sinceShadow = 0;
  let shadowDue = false;
  let excited = 0;

  function grow(growth) {
    const { array } = mesh.geometry.attributes.position;
    for (let i = 0; i < birth.length; i++) {
      const size = growth >= ripe[i] ? 1 : growth <= birth[i] ? 0 : (growth - birth[i]) / (ripe[i] - birth[i]);
      for (let k = i * 3; k < i * 3 + 3; k++) array[k] = origin[k] + (full[k] - origin[k]) * size;
    }
    mesh.geometry.attributes.position.needsUpdate = true;
  }

  const update = (time, { wind, fan }) => {
    const dt = lap(time);
    const goal = world.growth("ivy");
    if (shown === null) {
      from = world.reducedMotion ? goal : Math.max(0.1, goal - CATCH_UP);
      shown = from;
      grow(shown);
    }
    sinceStart += dt;
    const next = Math.max(shown, lerp(from, goal, smoothstep(sinceStart, 1, CATCH_UP_SECONDS)));
    if (next - shown > 0.0004) {
      shown = next;
      grow(shown);
      shadowDue = true;
    }
    sinceShadow += dt;
    if (shadowDue && sinceShadow > SHADOW_SECONDS) {
      sinceShadow = 0;
      shadowDue = false;
      world.changed();
    }
    excited = Math.max(0, excited - dt / 5);
    // A tap rustles the leaves, unless the fan does already.
    if (!fan.power) wind.set(Math.sin(time * 9) * 0.5 * excited ** 2, 0, 0.3 * excited ** 2);
    butterflies.forEach(({ group, wings }, i) => {
      group.visible = shown > BLOOM + i * 0.07;
      if (!group.visible) return;
      const t = time * (0.42 + i * 0.06) * (1 + 0.4 * (excited > 0)) + i * 2.3;
      const x = 0.75 * Math.sin(t * 1.3 + i);
      const y = 0.4 + 1.05 * Math.sin(t * 0.8 + i * 1.9) + 0.07 * Math.sin(time * 5 + i);
      group.rotation.set(-0.35, Math.atan2(x - group.position.x || 0.001, 0.02) * 0.8, 0);
      group.position.set(x, y, 0.62 + 0.24 * Math.sin(t * 1.7) + excited * 0.35);
      const flap = 0.25 + 0.85 * Math.abs(Math.sin(time * (8 + i) + i));
      wings.forEach((wing, k) => { wing.rotation.z = (k ? 1 : -1) * flap; });
      if (i === STRAY) stray.update(dt, time);
    });
  };
  update.tap = () => { excited = 1; };
  // What a cat may hunt: a butterfly, once the plant is in bloom.
  Object.defineProperty(update, "prey", { get: () => (butterflies[STRAY].group.visible ? stray : null) });
  return update;
}
