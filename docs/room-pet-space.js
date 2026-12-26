// What is solid in the room: the real shapes of all items as a grid of small cubes,
// so that the pet finds jumps that lead around chair backs, lamps and shelves.
// Also the arc of a jump, which planning and moving share.
import * as THREE from "three";

const CUBE = 0.1;
const MARGIN = 2; // around the room, in cubes of CUBE the grid also covers this
const TOP = 6;
export const GRAVITY = 13;

// The pet in the air as balls around its spine, which tilts at the hips:
// [ahead of the hips, above them, radius]. Slightly slimmer than its fur.
const HIPS = [-0.27, 0.43];
const BALLS = [[0, 0, 0.14], [0.2, 0, 0.14], [0.4, 0.02, 0.14], [0.72, 0.33, 0.18]];
// Extra height tried for a jump, if the flattest one would hit something.
const LIFTS = [0, 0.15, 0.3, 0.5, 0.75];

// Everything in a group except parts that wander around.
function solids(node, visit) {
  if (node.userData.roams) return;
  visit(node);
  node.children.forEach((child) => solids(child, visit));
}

// Points all over the surface of an item, in its own axes: [x, y, z, x, y, z, ...]
export function surfacePoints(group) {
  const step = CUBE * 0.75;
  const seen = new Set();
  const points = [];
  const add = (x, y, z) => {
    const key = (Math.round(x / step) + 512) * 1048576 + (Math.round(y / step) + 512) * 1024 + Math.round(z / step) + 512;
    if (seen.has(key)) return;
    seen.add(key);
    points.push(x, y, z);
  };
  const toItem = new THREE.Matrix4();
  const corner = new THREE.Vector3();
  group.updateMatrixWorld(true);
  const back = group.matrixWorld.clone().invert();
  solids(group, (mesh) => {
    // Halos, screens and shades are not solid.
    if (!mesh.isMesh || !mesh.geometry.attributes.position || mesh.material.isMeshBasicMaterial) return;
    toItem.multiplyMatrices(back, mesh.matrixWorld);
    const { position } = mesh.geometry.attributes;
    const { index } = mesh.geometry;
    const at = new Float32Array(position.count * 3);
    for (let i = 0; i < position.count; i++) {
      corner.fromBufferAttribute(position, i).applyMatrix4(toItem).toArray(at, i * 3);
      add(at[i * 3], at[i * 3 + 1], at[i * 3 + 2]);
    }
    // Large triangles need points between their corners too.
    const count = index ? index.count : position.count;
    for (let i = 0; i < count; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => 3 * (index ? index.getX(i + k) : i + k));
      const length = (p, q) => Math.hypot(at[p] - at[q], at[p + 1] - at[q + 1], at[p + 2] - at[q + 2]);
      const n = Math.ceil(Math.max(length(a, b), length(b, c), length(c, a)) / step);
      for (let u = 0; n > 1 && u <= n; u++) for (let v = 0; v <= n - u; v++) {
        const w = n - u - v;
        const mix = (k) => (at[a + k] * u + at[b + k] * v + at[c + k] * w) / n;
        add(mix(0), mix(1), mix(2));
      }
    }
  });
  return Float32Array.from(points);
}

// The way through the air from one point to another. lift: extra height.
export function jumpArc(from, to, lift = 0) {
  const flat = Math.hypot(to.x - from.x, to.z - from.z);
  const rise = to.y - from.y;
  const height = Math.max(0, rise) + 0.3 + flat * 0.07 + lift;
  const up = Math.sqrt((2 * height) / GRAVITY);
  const total = up + Math.sqrt((2 * (height - rise)) / GRAVITY);
  const v0 = GRAVITY * up;
  return {
    flat, rise, height, total,
    angle: Math.atan2(to.x - from.x, to.z - from.z),
    yAt: (t) => from.y + v0 * t - (GRAVITY * t * t) / 2,
    pitchAt: (t) => THREE.MathUtils.clamp(Math.atan2(v0 - GRAVITY * t, (flat / total) * 1.6) * 0.6, -0.55, 0.8),
  };
}

// things: [{ points, x, y, z, r }], r in quarter turns.
export function createSpace(things, size) {
  const n = Math.ceil((size + 2 * MARGIN) / CUBE);
  const layers = Math.ceil(TOP / CUBE);
  const solid = new Uint8Array(n * n * layers);
  const cube = (v) => Math.floor(v / CUBE);
  for (const { points, x, y, z, r } of things) {
    const c = Math.round(Math.cos((r * Math.PI) / 2));
    const s = Math.round(Math.sin((r * Math.PI) / 2));
    for (let i = 0; i < points.length; i += 3) {
      const cx = cube(x + points[i] * c + points[i + 2] * s + MARGIN);
      const cy = cube(y + points[i + 1]);
      const cz = cube(z + points[i + 2] * c - points[i] * s + MARGIN);
      if (cx >= 0 && cx < n && cz >= 0 && cz < n && cy >= 0 && cy < layers) solid[(cy * n + cz) * n + cx] = 1;
    }
  }

  // Whether a ball touches anything solid.
  function hits(x, y, z, radius) {
    if (x < radius || z < radius) return true; // the two walls
    const reach = radius ** 2;
    for (let cy = Math.max(0, cube(y - radius)); cy <= Math.min(layers - 1, cube(y + radius)); cy++) {
      const dy = (cy + 0.5) * CUBE - y;
      for (let cz = Math.max(0, cube(z - radius + MARGIN)); cz <= Math.min(n - 1, cube(z + radius + MARGIN)); cz++) {
        const dz = (cz + 0.5) * CUBE - MARGIN - z;
        for (let cx = Math.max(0, cube(x - radius + MARGIN)); cx <= Math.min(n - 1, cube(x + radius + MARGIN)); cx++) {
          if (!solid[(cy * n + cz) * n + cx]) continue;
          const dx = (cx + 0.5) * CUBE - MARGIN - x;
          if (dx * dx + dy * dy + dz * dz < reach) return true;
        }
      }
    }
    return false;
  }

  // Whether the pet fits there. slim: crouching, with its head drawn in.
  function fits(x, y, z, heading, pitch = 0, slim = 0) {
    const [sin, cos] = [Math.sin(heading), Math.cos(heading)];
    const [tilt, level] = [Math.sin(pitch), Math.cos(pitch)];
    return BALLS.every(([ahead, up, radius]) => {
      const above = up - 0.12 * slim * (up > 0.1);
      const out = HIPS[0] + ahead * level - above * tilt;
      return !hits(x + sin * out, y + HIPS[1] - 0.08 * slim + ahead * tilt + above * level, z + cos * out, radius * (1 - 0.15 * slim));
    });
  }

  return {
    hits,
    fits,
    // The extra height with which the pet gets from one point to another without
    // touching anything, or null. least: jumps at least that much higher than needed.
    leap(from, to, least = 0) {
      for (const extra of LIFTS) {
        const lift = least + extra;
        const arc = jumpArc(from, to, lift);
        const steps = Math.ceil((arc.flat + arc.height * 2) / 0.12);
        let free = true;
        for (let i = 0; free && i <= steps; i++) {
          const u = i / steps;
          const t = u * arc.total;
          const x = from.x + (to.x - from.x) * u;
          const z = from.z + (to.z - from.z) * u;
          const slim = Math.max(0, 1 - Math.min(u, 1 - u) * 6);
          free = fits(x, arc.yAt(t), z, arc.angle, arc.pitchAt(t) * (1 - slim), slim);
        }
        if (free) return lift;
      }
      return null;
    },
  };
}
