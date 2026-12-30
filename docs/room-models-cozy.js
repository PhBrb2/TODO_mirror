// Second collection of items: lounge furniture, toys and lights. The moving parts
// of some of them (flames, fish, train) are built here as well and brought to life
// in room-animations.js.
import * as THREE from "three";
import {
  TEXTURE, cushion, cylinder, ellipsoid, lathe, leaf, meshField, sdf, seededRandom, torus, tube,
} from "./room-geometry.js";
import { FABRIC, PALETTE as P, TAU, book, foliage, mugShape, wood } from "./room-parts.js";

const ROSE = 0xeda9a0;
const MUSTARD = 0xf2c263;
const SAGE = 0x9cc49a;
const RED = 0xe2705a;
const INK = 0x4a3029;

// Flat outline [[x, y], ...] with soft edges, `depth` thick and centred on z = 0.
export function slab(points, depth, bevel = 0.03) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2,
  });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return g;
}

// Flat cloth between three or four corners, visible from both sides.
function cloth(corners, thickness = 0.04) {
  const v = corners.map((c) => new THREE.Vector3(...c));
  const n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize();
  const position = [];
  const normal = [];
  const face = (list, dir) => {
    for (let i = 1; i < list.length - 1; i++) for (const p of [list[0], list[i], list[i + 1]]) {
      position.push(p.x, p.y, p.z);
      normal.push(dir.x, dir.y, dir.z);
    }
  };
  const front = v.map((p) => p.clone().addScaledVector(n, thickness / 2));
  const back = v.map((p) => p.clone().addScaledVector(n, -thickness / 2));
  face(front, n);
  face([...back].reverse(), n.clone().negate());
  v.forEach((_, i) => {
    const j = (i + 1) % v.length;
    const quad = [front[i], back[i], back[j], front[j]];
    face(quad, quad[1].clone().sub(quad[0]).cross(quad[2].clone().sub(quad[0])).normalize());
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  return g;
}

function bow(b, at, size, color) {
  b.group({ at, scale: size }, () => {
    for (const s of [-1, 1]) {
      b.add(ellipsoid(0.3, 0.17, 0.11, 18), color, { at: [s * 0.29, 0.06, 0], rot: [0, 0, s * 0.35], texture: FABRIC, rough: 0.8 });
      b.box(0.13, 0.42, 0.05, color, { at: [s * 0.15, -0.42, 0], rot: [0, 0, s * 0.35], r: 0.02, texture: FABRIC });
    }
    b.add(ellipsoid(0.11, 0.12, 0.13, 14), color, { texture: FABRIC, rough: 0.8 });
  });
}

// ---- On the floor -------------------------------------------------------------

function armchair(b) {
  const cream = 0xf4dcc0;
  const soft = { texture: FABRIC, rough: 0.95, bottom: 0xe0b996 };
  for (const x of [-0.85, 0.85]) for (const z of [-0.7, 0.75]) b.add(cylinder(0.08, 0.34, { top: 0.12 }), P.woodDark, wood({ at: [x, 0, z] }));
  b.box(2.1, 0.5, 1.9, cream, { at: [0, 0.3, 0], r: 0.16, seg: 3, ...soft });
  b.box(2.0, 1.75, 0.56, cream, { at: [0, 0.6, -0.72], rot: [-0.13, 0, 0], r: 0.26, seg: 4, ...soft });
  for (const s of [-1, 1]) {
    b.box(0.46, 0.92, 1.8, cream, { at: [s * 0.95, 0.42, 0.06], r: 0.22, seg: 4, ...soft });
    // Wings that hug the sitter.
    b.box(0.34, 1.45, 0.8, cream, { at: [s * 0.9, 0.86, -0.5], rot: [-0.13, s * -0.12, 0], r: 0.17, seg: 4, ...soft });
  }
  b.box(1.42, 0.38, 1.5, 0xfae8d2, { at: [0, 0.74, 0.17], r: 0.17, seg: 4, texture: FABRIC, rough: 0.95 });
  b.add(cushion(0.95, 0.36, 0.8), P.blue, { at: [0.12, 1.42, -0.18], rot: [1.2, 0, 0.12], texture: FABRIC, rough: 0.95 });
}

function pouf(b) {
  const g = ellipsoid(1, 1, 1, 60, { exact: true });
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const seam = Math.pow(Math.abs(Math.cos(Math.atan2(z, x) * 6)), 0.5);
    const k = 0.93 + 0.08 * seam * Math.min(1, Math.hypot(x, z) * 1.5);
    const flat = Math.sign(y) * Math.pow(Math.abs(y), 0.7);
    p.setXYZ(i, x * k * 0.92, flat * 0.4 + 0.4, z * k * 0.92);
  }
  g.computeVertexNormals();
  b.add(g, MUSTARD, { texture: FABRIC, rough: 0.95, bottom: 0xd99a45 });
  b.add(ellipsoid(0.1, 0.05, 0.1, 14), 0xd99a45, { at: [0, 0.8, 0] });
}

function floorLamp(b) {
  b.add(cylinder(0.48, 0.1, { segments: 36, round: 0.04 }), P.woodDark, wood({}));
  b.add(tube([[0, 0.08, 0], [0, 1.4, 0], [0, 2.9, 0], [0.18, 3.6, 0.05], [0.62, 3.85, 0.15], [0.95, 3.62, 0.22]], 0.05, { segments: 40, sides: 10 }), P.brass, { rough: 0.35 });
  b.swaying((x, y) => (3.62 - y) * 0.2, () => b.group({ at: [0.97, 2.92, 0.23] }, () => {
    b.add(lathe([[0.55, 0], [0.32, 0.62], [0.28, 0.62], [0.51, 0]], 40, 0.02), 0xffe3a8, { glow: 0.9, rough: 0.9, texture: FABRIC });
    b.add(cylinder(0.3, 0.03, { segments: 30, round: 0.01 }), 0xfff0c4, { at: [0, 0.59, 0], glow: 1 });
    b.add(ellipsoid(0.13, 0.15, 0.13, 16), 0xfff2cc, { at: [0, 0.14, 0], glow: 2.6 });
  }));
}

function fireplace(b) {
  const stone = { texture: TEXTURE.clay, rough: 0.85 };
  const cream = 0xf3e4d6;
  b.box(3.1, 0.18, 1.35, 0xe2c9b4, { at: [0, 0, 0.08], r: 0.07, seg: 2, ...stone });
  for (const s of [-1, 1]) b.box(0.62, 1.75, 0.95, cream, { at: [s * 1.06, 0.16, -0.05], r: 0.08, seg: 2, ...stone });
  b.box(2.74, 0.55, 0.95, cream, { at: [0, 1.6, -0.05], r: 0.08, seg: 2, ...stone });
  b.box(1.7, 1.6, 0.12, 0x5a3a30, { at: [0, 0.16, -0.45], r: 0.03, bottom: 0xc2603a });
  b.box(3.0, 0.2, 1.2, P.wood, wood({ at: [0, 2.12, 0], r: 0.07, seg: 2 }));
  // Rounded arch over the fire.
  for (let i = 0; i < 7; i++) {
    const a = (i / 6 - 0.5) * 2.3;
    b.box(0.34, 0.26, 0.12, i % 2 ? 0xe5b9a0 : 0xd99f86, { at: [Math.sin(a) * 0.86, 0.82 + Math.cos(a) * 0.72, 0.43], rot: [0, 0, -a], r: 0.05, seg: 2, ...stone });
  }
  for (const [x, z, r] of [[-0.12, 0.02, 0.2], [0.14, 0.12, -0.25], [0, -0.1, 0.05]]) {
    b.add(cylinder(0.12, 1.05, { segments: 16 }), P.woodDeep, wood({ at: [-0.52 + x, 0.3 + (z < 0 ? 0.16 : 0), z], rot: [0, r, -Math.PI / 2] }));
  }
  // A few things on the mantelpiece.
  book(b, 0.6, 0.13, 0.46, P.blueDeep, [-0.95, 2.32, 0.05], [0, 0.15, 0]);
  book(b, 0.52, 0.12, 0.42, SAGE, [-0.95, 2.45, 0.05], [0, -0.12, 0]);
  b.add(lathe([[0, 0], [0.14, 0], [0.2, 0.2], [0.09, 0.4], [0.11, 0.48], [0, 0.48]], 24, 0.05), P.blueLight, { at: [0.95, 2.32, 0.05], rough: 0.4, texture: TEXTURE.clay });
  b.group({ at: [0.95, 2.74, 0.05] }, () => foliage(b, { count: 9, length: 0.42, width: 0.17, seed: 5, height: 0.25 }));
}

function readingTent(b) {
  const top = [0, 3.35, 0];
  const w = 1.45;
  const canvas = { texture: FABRIC, rough: 0.95 };
  const corners = [[-w, 0, w], [w, 0, w], [w, 0, -w], [-w, 0, -w]];
  const along = (c, t, push = 1) => [c[0] * (1 - t) * push, c[1] * (1 - t) + top[1] * t, c[2] * (1 - t) * push];
  for (const c of corners) {
    const over = along(c, 1.14);
    b.add(tube([[c[0] * 1.02, 0, c[2] * 1.02], over], 0.055, { segments: 2 }), P.woodLight, { rough: 0.6 });
  }
  // Closed sides at the back, left and right, each with a coloured hem.
  for (const [i, j] of [[1, 2], [2, 3], [3, 0]]) {
    const [p, q] = [corners[i], corners[j]];
    b.add(cloth([p, q, along(q, 0.98), along(p, 0.98)]), 0xfaeddb, canvas);
    b.add(cloth([along(p, 0.02, 1.015), along(q, 0.02, 1.015), along(q, 0.13, 1.015), along(p, 0.13, 1.015)], 0.05), P.blueLight, canvas);
  }
  // The front is open: two flaps, tied back.
  for (const s of [-1, 1]) {
    const c = [s * w, 0, w];
    const flap = [c, [s * 0.72, 0.02, w * 0.99], [s * 0.6, 1.3, w * 0.63], [s * 0.06, 2.85, w * 0.18], along(c, 0.98)];
    b.add(cloth(s > 0 ? [...flap].reverse() : flap, 0.05), 0xfaeddb, canvas);
    b.add(ellipsoid(0.09, 0.07, 0.07, 12), P.blue, { at: [s * 0.72, 1.28, w * 0.66] });
  }
  b.box(2.3, 0.18, 2.3, P.bluePale, { at: [0, 0.01, 0], r: 0.09, seg: 3, ...canvas });
  b.add(cushion(0.95, 0.34, 0.8), MUSTARD, { at: [-0.35, 0.42, -0.55], rot: [0.9, 0.3, 0], ...canvas });
  b.add(cushion(0.85, 0.32, 0.72), ROSE, { at: [0.42, 0.36, -0.35], rot: [0.8, -0.35, 0], ...canvas });
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    b.add(ellipsoid(0.055, 0.07, 0.055, 10), P.glow, { at: [-0.62 + t * 1.24, 1.62 - Math.sin(t * Math.PI) * 0.22, w * 0.5], glow: 2 });
  }
}

// The little game on the screen: a beating heart below a row of invaders.
export const ARCADE_SCREEN = { at: [0, 2.3, 0.14], rot: [-0.155, 0, 0], heart: [0, -0.1, 0.06], invaders: [0, 0.2, 0.06] };
const pixel = (b, x, y, color) => b.box(0.07, 0.07, 0.02, color, { at: [x, y - 0.035, 0], r: 0.004, glow: 1.3 });

export function arcadeHeart(b) {
  for (const [x, y] of [[-1, 1], [1, 1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, -1], [0, -1], [1, -1], [0, -2]]) {
    pixel(b, x * 0.07, (y + 0.4) * 0.07, 0xf2415a);
  }
}

export function arcadeInvaders(b) {
  for (let i = 0; i < 5; i++) pixel(b, -0.34 + i * 0.17, 0, i % 2 ? 0x9df0c0 : 0xffe08a);
}

function arcade(b) {
  const side = [[-0.62, 0], [0.62, 0], [0.62, 1.25], [0.82, 1.42], [0.82, 1.62], [0.22, 1.86], [0.08, 2.75], [0.46, 2.92], [0.46, 3.4], [-0.62, 3.4]];
  // The outline is drawn from the side, so turn it: its x becomes the depth.
  const profile = (x, width, color, shrink = 0) => b.add(
    slab(side.map(([u, v]) => [u - Math.sign(u) * shrink, v + (v > 3 ? -shrink : shrink)]), width, 0.03),
    color, { at: [x, 0, 0], rot: [0, -Math.PI / 2, 0], rough: 0.5 }
  );
  for (const s of [-1, 1]) profile(s * 0.72, 0.14, P.blue);
  profile(0, 1.34, P.navy, 0.06);
  b.group({ at: ARCADE_SCREEN.at, rot: ARCADE_SCREEN.rot }, () => {
    b.box(1.22, 0.86, 0.08, 0x22263a, { at: [0, -0.42, 0], r: 0.03 });
    b.box(1.04, 0.7, 0.04, 0x3b57b8, { at: [0, -0.34, 0.035], r: 0.015, glow: 0.9 });
  });
  b.box(1.26, 0.34, 0.06, 0xffd98a, { at: [0, 2.99, 0.45], r: 0.03, seg: 2, glow: 0.9 });
  for (let i = 0; i < 3; i++) b.add(ellipsoid(0.07, 0.07, 0.03, 12), RED, { at: [-0.3 + i * 0.3, 3.16, 0.49], glow: 0.3 });
  b.group({ at: [0, 1.7, 0.56], rot: [0.38, 0, 0] }, () => {
    b.add(cylinder(0.03, 0.2), 0xd9dbe6, { at: [-0.34, 0, 0], rough: 0.3 });
    b.add(ellipsoid(0.095, 0.095, 0.095, 16), RED, { at: [-0.34, 0.24, 0], rough: 0.3 });
    [MUSTARD, SAGE, ROSE].forEach((c, i) => b.add(cylinder(0.075, 0.06, { segments: 18, round: 0.02 }), c, { at: [0.05 + i * 0.2, 0.02, i % 2 ? -0.07 : 0.03], rough: 0.3 }));
  });
  b.box(0.62, 0.5, 0.05, P.blueDeep, { at: [0, 0.5, 0.6], r: 0.03, seg: 2 });
  for (const s of [-1, 1]) b.box(0.06, 0.16, 0.03, P.glow, { at: [s * 0.13, 0.68, 0.63], r: 0.01, glow: 0.7 });
}

function coatRack(b) {
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4;
    b.add(tube([[0, 0.38, 0], [Math.sin(a) * 0.3, 0.24, Math.cos(a) * 0.3], [Math.sin(a) * 0.62, 0.05, Math.cos(a) * 0.62]], 0.06), P.wood, { rough: 0.6 });
    const y = 3.35;
    b.add(tube([[0, y - 0.25, 0], [Math.sin(a) * 0.3, y - 0.06, Math.cos(a) * 0.3], [Math.sin(a) * 0.46, y + 0.2, Math.cos(a) * 0.46]], 0.045), P.wood, { rough: 0.6 });
    b.add(ellipsoid(0.075, 0.075, 0.075, 12), P.woodDark, { at: [Math.sin(a) * 0.47, y + 0.23, Math.cos(a) * 0.47] });
  }
  b.add(cylinder(0.085, 3.6, { segments: 18 }), P.wood, { at: [0, 0.2, 0], rough: 0.6 });
  b.add(ellipsoid(0.13, 0.13, 0.13, 16), P.woodDark, { at: [0, 3.85, 0] });
  // Straw hat.
  b.group({ at: [-0.36, 3.5, 0.36], rot: [0.5, 0, 0.42] }, () => {
    b.add(cylinder(0.56, 0.05, { segments: 36, round: 0.02 }), 0xf1d08e, { texture: FABRIC, rough: 1 });
    b.add(lathe([[0, 0], [0.33, 0], [0.29, 0.26], [0, 0.32]], 32, 0.09), 0xf1d08e, { at: [0, 0.03, 0], texture: FABRIC, rough: 1 });
    b.add(cylinder(0.335, 0.1, { segments: 32, round: 0.02 }), P.blue, { at: [0, 0.04, 0], texture: FABRIC });
  });
  // Striped scarf over the front right hook.
  b.swaying((x, y) => (3.35 - y) * 0.32, () => b.group({ at: [0.4, 3.42, 0.42], rot: [0, Math.PI / 4, 0] }, () => {
    b.add(torus(0.17, 0.12, { segments: 24, sides: 12 }), P.blue, { rot: [Math.PI / 2, 0, 0], scale: [1, 0.8, 1], texture: FABRIC, rough: 1 });
    for (const [x, long, tilt] of [[-0.1, 1.5, 0.05], [0.13, 1.15, -0.06]]) {
      const n = Math.round(long / 0.15);
      b.group({ at: [x, -0.02, 0.12], rot: [0.02, 0, tilt] }, () => {
        for (let i = 0; i < n; i++) b.box(0.27, 0.156, 0.09, i % 2 ? P.cream : P.blue, { at: [0, -(i + 1) * 0.15, 0], r: 0.03, seg: 2, texture: FABRIC, rough: 1 });
        for (let i = 0; i < 4; i++) b.box(0.035, 0.14, 0.035, P.blue, { at: [-0.09 + i * 0.06, -n * 0.15 - 0.12, 0], r: 0.015 });
      });
    }
  }));
}

// The picture tube: a bulged rectangle with rounded corners. Its picture is drawn
// in room-animations.js.
export const TV_SCREEN_AT = [-0.23, 1.385, 0.575];
export function tvScreen() {
  const screen = ellipsoid(0.56, 0.44, 0.1, 40, { exact: true });
  const p = screen.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const [x, y] = [p.getX(i) / 0.56, p.getY(i) / 0.44];
    const k = Math.min(1.14, Math.hypot(x, y) / Math.max(1e-6, Math.pow(x ** 4 + y ** 4, 0.25)));
    p.setX(i, x * 0.56 * k);
    p.setY(i, y * 0.44 * k);
    uv.set([0.5 + x * k * 0.5, 0.5 + y * k * 0.5], i * 2);
  }
  screen.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return screen;
}

function retroTv(b) {
  for (const x of [-0.72, 0.72]) for (const s of [-1, 1]) {
    b.add(cylinder(0.05, 0.72, { top: 0.085 }), P.woodDark, { at: [x * 1.1, 0, s * 0.42], rot: [s * -0.1, 0, Math.sign(x) * 0.12], rough: 0.6 });
  }
  b.box(2.0, 1.45, 1.05, P.wood, wood({ at: [0, 0.66, 0], r: 0.16, seg: 4 }));
  b.box(1.82, 1.26, 0.08, P.cream, { at: [0, 0.755, 0.5], r: 0.04, seg: 2, rough: 0.5 });
  b.box(1.24, 1.02, 0.12, 0x3a3f55, { at: [-0.23, 0.875, 0.53], r: 0.06, seg: 3, rough: 0.4 });
  for (const [y, r] of [[1.62, 0.13], [1.3, 0.1]]) {
    b.add(cylinder(r, 0.1, { segments: 24 }), P.brass, { at: [0.65, y, 0.56], rot: [Math.PI / 2, 0, 0], rough: 0.35 });
    b.box(0.025, r * 1.3, 0.03, P.woodDeep, { at: [0.65, y - r * 0.4, 0.665], r: 0.008 });
  }
  for (let i = 0; i < 4; i++) b.box(0.3, 0.035, 0.03, P.woodDark, { at: [0.65, 0.92 + i * 0.075, 0.58], r: 0.01 });
  b.add(ellipsoid(0.16, 0.08, 0.16, 16), 0x565866, { at: [0, 2.11, -0.1], rough: 0.4 });
  for (const s of [-1, 1]) {
    b.add(tube([[0, 2.14, -0.1], [s * 0.55, 2.9, -0.14]], 0.022, { segments: 2 }), 0xc9ccd8, { rough: 0.3 });
    b.add(ellipsoid(0.05, 0.05, 0.05, 12), RED, { at: [s * 0.56, 2.92, -0.14] });
  }
}

// ---- Small things ----------------------------------------------------------------

function teddy(b) {
  const brown = 0xc98d55;
  const light = 0xf3d7b0;
  const ears = sdf.union(0.02, sdf.ellipsoid([-0.24, 1.2, 0], [0.13, 0.13, 0.08]), sdf.ellipsoid([0.24, 1.2, 0], [0.13, 0.13, 0.08]));
  const muzzle = sdf.ellipsoid([0, 0.9, 0.26], [0.155, 0.115, 0.12]);
  const belly = sdf.ellipsoid([0, 0.38, 0.17], [0.23, 0.26, 0.17]);
  const soles = sdf.union(0.01, sdf.ellipsoid([-0.31, 0.16, 0.57], [0.11, 0.13, 0.05]), sdf.ellipsoid([0.31, 0.16, 0.57], [0.11, 0.13, 0.05]));
  const body = sdf.union(0.07,
    sdf.ellipsoid([0, 0.38, 0], [0.35, 0.37, 0.3]),
    sdf.ellipsoid([0, 0.97, 0.02], [0.35, 0.31, 0.29]),
    sdf.capsule([-0.2, 0.18, 0.1], [-0.31, 0.16, 0.46], 0.15, 0.14),
    sdf.capsule([0.2, 0.18, 0.1], [0.31, 0.16, 0.46], 0.15, 0.14),
    sdf.capsule([-0.28, 0.6, 0.02], [-0.44, 0.32, 0.2], 0.11, 0.115),
    sdf.capsule([0.28, 0.6, 0.02], [0.44, 0.32, 0.2], 0.11, 0.115),
  );
  const field = sdf.union(0.03, body, ears, muzzle, belly, soles);
  b.add(meshField(field, [[-0.66, -0.08, -0.42], [0.66, 1.42, 0.74]], 0.03), brown, {
    texture: TEXTURE.fur, rough: 1,
    paint: (x, y, z) => {
      if (muzzle(x, y, z) < 0.012 || belly(x, y, z) < 0.008 || soles(x, y, z) < 0.012) return light;
      return z > 0.045 && Math.hypot(Math.abs(x) - 0.24, y - 1.2) < 0.075 ? light : null;
    },
  });
  for (const s of [-1, 1]) b.add(ellipsoid(0.036, 0.042, 0.03, 12), INK, { at: [s * 0.13, 1.04, 0.292], rough: 0.2 });
  b.add(ellipsoid(0.055, 0.04, 0.035, 12), INK, { at: [0, 0.95, 0.37], rough: 0.3 });
  bow(b, [0, 0.69, 0.3], 0.4, P.blue);
}

function bunny(b) {
  const white = 0xfbf3ec;
  const patch = 0xd9b48f;
  const pink = 0xf5b5ae;
  const ears = [-1, 1].map((s) => sdf.capsule([-0.32, 0.66, s * 0.1], [-0.17, 1.06, s * 0.17], 0.08, 0.085));
  const field = sdf.union(0.09,
    sdf.ellipsoid([0.16, 0.32, 0], [0.5, 0.35, 0.36]),
    sdf.ellipsoid([-0.36, 0.48, 0], [0.26, 0.26, 0.26]),
    sdf.ellipsoid([-0.55, 0.42, 0.06], [0.09, 0.08, 0.09]),
    sdf.ellipsoid([-0.55, 0.42, -0.06], [0.09, 0.08, 0.09]),
    sdf.ellipsoid([0.32, 0.2, 0.2], [0.26, 0.2, 0.18]),
    sdf.ellipsoid([0.32, 0.2, -0.2], [0.26, 0.2, 0.18]),
    sdf.ellipsoid([-0.3, 0.09, 0.14], [0.17, 0.08, 0.08]),
    sdf.ellipsoid([-0.3, 0.09, -0.14], [0.17, 0.08, 0.08]),
    sdf.ellipsoid([0.67, 0.34, 0], [0.13, 0.13, 0.13]),
    sdf.union(0.01, ...ears),
  );
  // Only the ears move in the wind.
  b.sway = (x, y) => (y - 0.74) * 0.35;
  b.group({ rot: [0, 1.05, 0] }, () => {
    b.add(meshField(field, [[-0.8, -0.06, -0.52], [0.9, 1.24, 0.52]], 0.032), white, {
      texture: TEXTURE.fur, rough: 1,
      paint: (x, y, z) => {
        if (ears.some((e) => e(x, y, z) < 0.012) && y > 0.72) return patch;
        return Math.hypot(x - 0.3, (y - 0.62) * 1.4, z - 0.12) < 0.3 ? patch : null;
      },
    });
    for (const s of [-1, 1]) {
      b.add(ellipsoid(0.036, 0.046, 0.03, 12), INK, { at: [-0.545, 0.55, s * 0.165], rough: 0.2 });
      b.add(ellipsoid(0.03, 0.026, 0.045, 10), pink, { at: [-0.56, 0.44, s * 0.18] });
    }
    b.add(ellipsoid(0.03, 0.024, 0.035, 10), pink, { at: [-0.635, 0.475, 0] });
  });
}

function aquarium(b) {
  const frame = wood({});
  b.box(1.7, 0.14, 0.86, P.wood, { ...frame, r: 0.05, seg: 2 });
  for (const s of [-1, 1]) {
    b.box(1.7, 0.12, 0.1, P.wood, { ...frame, at: [0, 1.02, s * 0.38], r: 0.04, seg: 2 });
    b.box(0.1, 0.12, 0.86, P.wood, { ...frame, at: [s * 0.8, 1.02, 0], r: 0.04, seg: 2 });
  }
  b.box(1.56, 0.92, 0.05, 0x7cc7ee, { at: [0, 0.12, -0.36], r: 0.01, glow: 0.65, bottom: 0x3f8fd0 });
  for (const s of [-1, 1]) {
    b.box(0.05, 0.92, 0.74, 0x7cc7ee, { at: [s * 0.77, 0.12, 0], r: 0.01, glow: 0.4, bottom: 0x3f8fd0 });
    b.box(0.08, 0.94, 0.08, P.wood, { ...frame, at: [s * 0.79, 0.11, 0.37] });
  }
  const rnd = seededRandom(9);
  b.box(1.5, 0.12, 0.74, 0xf3dba6, { at: [0, 0.12, 0], r: 0.05, seg: 2, rough: 1, texture: TEXTURE.clay });
  for (let i = 0; i < 9; i++) b.add(ellipsoid(0.06 + rnd() * 0.05, 0.05, 0.06, 10), [P.blueLight, P.white, ROSE][i % 3], { at: [-0.65 + rnd() * 1.3, 0.25, 0.1 + rnd() * 0.22] });
}

// Water plants sway, fish swim, bubbles rise. All of them live inside the tank.
export const TANK = { plants: [[-0.55, -0.12, 0.62], [-0.42, -0.2, 0.45], [0.58, -0.15, 0.56], [0.46, -0.22, 0.4]], bubbles: [0.14, 0.24] };

export const buildWaterPlant = (height) => (b) => {
  for (let k = 0; k < 3; k++) b.add(leaf(height * (1 - k * 0.15), 0.12, { bend: 0.4 }), [P.leaf, P.leafDark, P.leafLight][k], { at: [(k - 1) * 0.05, 0, 0], rot: [-1.4, (k - 1) * 0.9, 0], glow: 0.1 });
};

// Looks towards +x.
export const buildFish = (color) => (b) => {
  b.add(ellipsoid(0.2, 0.14, 0.09, 20, { exact: true }), color, { glow: 0.25, paint: (x) => (Math.abs(x - 0.03) < 0.035 ? P.white : null) });
  b.add(slab([[-0.08, 0], [0.08, 0], [-0.04, 0.1]], 0.025, 0.006), color, { at: [0, 0.11, 0], glow: 0.25 });
  for (const s of [-1, 1]) b.add(ellipsoid(0.022, 0.024, 0.014, 8), INK, { at: [0.13, 0.03, s * 0.068], rough: 0.2 });
};

export const buildFishTail = (color) => (b) => b.add(slab([[0.02, 0], [-0.16, 0.13], [-0.12, 0], [-0.16, -0.13]], 0.03, 0.008), color, { glow: 0.25 });

function radio(b) {
  b.box(1.25, 0.76, 0.5, P.blueLight, { at: [0, 0.05, 0], r: 0.14, seg: 4, rough: 0.45, bottom: P.blue });
  for (const x of [-0.42, 0.42]) b.box(0.16, 0.08, 0.36, P.woodDark, { at: [x, 0, 0], r: 0.03 });
  b.box(1.08, 0.58, 0.05, P.cream, { at: [0, 0.14, 0.235], r: 0.02, seg: 2, rough: 0.6 });
  b.add(cylinder(0.21, 0.04, { segments: 32, round: 0.015 }), P.woodDark, { at: [-0.27, 0.43, 0.25], rot: [Math.PI / 2, 0, 0], rough: 0.8 });
  for (let i = -2; i <= 2; i++) b.box(0.34 - Math.abs(i) * 0.05, 0.022, 0.02, P.cream, { at: [-0.27, 0.42 + i * 0.065, 0.292], r: 0.006 });
  b.box(0.42, 0.17, 0.03, 0xffdf9c, { at: [0.25, 0.5, 0.25], r: 0.012, glow: 0.7 });
  b.box(0.015, 0.13, 0.015, RED, { at: [0.31, 0.52, 0.275], r: 0.004 });
  for (const x of [0.13, 0.37]) b.add(cylinder(0.075, 0.07, { segments: 20 }), P.brass, { at: [x, 0.3, 0.25], rot: [Math.PI / 2, 0, 0], rough: 0.3 });
  b.add(tube([[-0.46, 0.76, 0], [-0.43, 1.0, 0], [0, 1.05, 0], [0.43, 1.0, 0], [0.46, 0.76, 0]], 0.04, { segments: 30, sides: 10 }), P.woodDark, { rough: 0.6 });
  b.add(tube([[0.5, 0.78, -0.14], [0.78, 1.5, -0.2]], 0.015, { segments: 2, sides: 6 }), 0xc9ccd8, { rough: 0.3 });
  b.add(ellipsoid(0.03, 0.03, 0.03, 10), 0xc9ccd8, { at: [0.78, 1.51, -0.2] });
}

function mushroomLamp(b) {
  b.add(cylinder(0.3, 0.07, { segments: 30 }), P.woodDark, wood({}));
  b.add(lathe([[0, 0], [0.2, 0], [0.13, 0.22], [0.12, 0.42], [0.17, 0.56], [0, 0.56]], 30, 0.07), 0xfff0d2, { at: [0, 0.05, 0], glow: 0.6, rough: 0.7 });
  const cap = lathe([[0, 0.02], [0.4, 0], [0.47, 0.08], [0.38, 0.32], [0.2, 0.44], [0, 0.48]], 44, 0.12);
  b.add(cap, 0xf0785c, { at: [0, 0.52, 0], glow: 0.35, rough: 0.45 });
  for (const [a, r, s] of [[0.2, 0.34, 0.075], [1.5, 0.3, 0.09], [2.7, 0.36, 0.065], [3.9, 0.31, 0.085], [5.1, 0.35, 0.07], [0.9, 0.12, 0.07]]) {
    const y = r < 0.2 ? 0.47 : 0.315 + (0.34 - r) * 1.4;
    b.add(ellipsoid(s, 0.025, s, 14), 0xfff4e0, { at: [Math.sin(a) * r * 1.04, 0.525 + y, Math.cos(a) * r * 1.04], rot: [Math.cos(a) * r * 2.3, 0, -Math.sin(a) * r * 2.3], glow: 0.7 });
  }
}

function teaSet(b) {
  b.box(1.5, 0.08, 0.95, P.wood, wood({ r: 0.04, seg: 2 }));
  for (const s of [-1, 1]) {
    b.box(0.07, 0.13, 0.95, P.woodDark, wood({ at: [s * 0.72, 0.02, 0] }));
    b.box(1.5, 0.13, 0.07, P.woodDark, wood({ at: [0, 0.02, s * 0.45] }));
  }
  b.group({ at: [-0.3, 0.08, -0.06] }, () => {
    const glaze = { rough: 0.3, texture: TEXTURE.clay };
    b.add(lathe([[0, 0], [0.2, 0], [0.31, 0.2], [0.24, 0.42], [0.13, 0.47], [0, 0.47]], 34, 0.09), P.blue, glaze);
    b.add(lathe([[0, 0], [0.14, 0], [0.1, 0.06], [0, 0.07]], 24, 0.02), P.blueLight, { at: [0, 0.46, 0], ...glaze });
    b.add(ellipsoid(0.045, 0.045, 0.045, 12), P.cream, { at: [0, 0.56, 0] });
    b.add(tube([[-0.25, 0.16, 0], [-0.4, 0.24, 0], [-0.45, 0.42, 0]], 0.045), P.blue, glaze);
    b.add(torus(0.14, 0.032, { segments: 20 }), P.blue, { at: [0.33, 0.25, 0], ...glaze });
    for (let i = 0; i < 5; i++) b.add(ellipsoid(0.04, 0.04, 0.015, 8), P.cream, { at: [Math.sin(i * 1.26) * 0.055, 0.2 + Math.cos(i * 1.26) * 0.055, 0.302] });
    b.add(ellipsoid(0.03, 0.03, 0.018, 8), MUSTARD, { at: [0, 0.2, 0.31] });
  });
  for (const [x, z] of [[0.36, -0.18], [0.44, 0.24]]) {
    b.add(cylinder(0.18, 0.025, { segments: 26, round: 0.01 }), P.cream, { at: [x, 0.08, z], rough: 0.4 });
    b.group({ at: [x, 0.1, z], rot: [0, -0.5, 0] }, () => mugShape(b, 0.115, 0.16, P.blueLight));
  }
}

// Where the tea steams: spout and cups.
export const TEA_STEAM = [[-0.75, 0.55, -0.06], [0.36, 0.28, -0.18], [0.44, 0.28, 0.24]];

function cake(b) {
  b.add(lathe([[0, 0], [0.26, 0], [0.09, 0.08], [0.08, 0.2], [0.5, 0.25], [0.5, 0.29], [0, 0.29]], 40, 0.03), P.bluePale, { rough: 0.35 });
  b.add(cylinder(0.4, 0.16, { segments: 40, round: 0.03 }), 0xe2aa6a, { at: [0, 0.29, 0], rough: 0.95 });
  b.add(cylinder(0.405, 0.05, { segments: 40, round: 0.02 }), P.cream, { at: [0, 0.44, 0] });
  b.add(cylinder(0.4, 0.15, { segments: 40, round: 0.03 }), 0xe2aa6a, { at: [0, 0.48, 0], rough: 0.95 });
  const icing = { rough: 0.6 };
  b.add(cylinder(0.42, 0.08, { segments: 40, round: 0.035 }), 0xffd9d2, { at: [0, 0.6, 0], ...icing });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    b.add(ellipsoid(0.06, 0.07 + (i % 3) * 0.022, 0.035, 12), 0xffd9d2, { at: [Math.sin(a) * 0.4, 0.6 - (i % 3) * 0.015, Math.cos(a) * 0.4], rot: [0, a, 0], ...icing });
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    b.group({ at: [Math.sin(a) * 0.29, 0.67, Math.cos(a) * 0.29] }, () => {
      b.add(ellipsoid(0.085, 0.045, 0.085, 14), P.white, icing);
      b.add(lathe([[0, 0], [0.055, 0.01], [0.05, 0.06], [0, 0.12]], 14, 0.025), RED, { at: [0, 0.03, 0], rough: 0.35 });
    });
  }
  b.add(cylinder(0.022, 0.2, { segments: 12, round: 0.005 }), P.blue, { at: [0, 0.67, 0] });
}

function flowerVase(b) {
  b.add(lathe([[0, 0], [0.15, 0], [0.23, 0.2], [0.1, 0.44], [0.14, 0.54], [0.11, 0.54], [0.07, 0.44], [0, 0.4]], 32, 0.06), P.blue, { rough: 0.3, texture: TEXTURE.clay });
  const rnd = seededRandom(31);
  const colors = [ROSE, P.cream, MUSTARD, 0xf7c9c2, ROSE, 0xfff6e6, MUSTARD];
  b.sway = (x, y) => (y - 0.45) * 0.2;
  colors.forEach((color, i) => {
    const a = i * 2.4;
    const lean = i ? 0.17 + rnd() * 0.13 : 0;
    const top = [Math.sin(a) * lean * 1.5, 1.02 + (i ? rnd() * 0.16 - 0.12 : 0.18), Math.cos(a) * lean * 1.5];
    b.add(tube([[Math.sin(a) * 0.03, 0.45, Math.cos(a) * 0.03], [top[0] * 0.5, 0.75, top[2] * 0.5], top], 0.016, { sides: 6 }), P.leafDark);
    b.group({ at: top, rot: [Math.cos(a) * lean * 2.2 + 0.25, 0, -Math.sin(a) * lean * 2.2] }, () => {
      for (let k = 0; k < 8; k++) {
        const t = (k / 8) * TAU;
        b.add(ellipsoid(0.05, 0.022, 0.09, 10), color, { at: [Math.sin(t) * 0.085, 0.015, Math.cos(t) * 0.085], rot: [-0.35, t, 0], rough: 0.8 });
      }
      b.add(ellipsoid(0.055, 0.04, 0.055, 12), color === MUSTARD ? P.woodDeep : 0xf4b73f, { at: [0, 0.035, 0], rough: 1 });
    });
    if (i % 2) b.add(leaf(0.34, 0.13, { bend: 0.6 }), P.leaf, { at: [Math.sin(a) * 0.05, 0.56, Math.cos(a) * 0.05], rot: [-0.7, a + 0.8, 0] });
  });
}

function slippers(b) {
  const shell = 0xf9e4dc;
  const pink = 0xf2b0a8;
  for (const s of [-1, 1]) {
    b.group({ at: [s * 0.27, 0, s * 0.05], rot: [0, s * 0.12, 0] }, () => {
      b.box(0.42, 0.09, 0.98, pink, { r: 0.045, seg: 3, rough: 1, texture: FABRIC });
      b.box(0.36, 0.05, 0.9, 0xfff3ec, { at: [0, 0.07, 0], r: 0.025, seg: 2, rough: 1 });
      b.add(ellipsoid(0.23, 0.22, 0.3, 28), shell, { at: [0, 0.12, 0.22], rough: 1, texture: TEXTURE.fur });
      for (const e of [-1, 1]) {
        b.add(ellipsoid(0.06, 0.05, 0.19, 16), shell, { at: [e * 0.1, 0.36, 0.02], rot: [0.42, e * 0.2, 0], rough: 1, texture: TEXTURE.fur });
        b.add(ellipsoid(0.034, 0.03, 0.14, 12), pink, { at: [e * 0.103, 0.385, 0.03], rot: [0.42, e * 0.2, 0], rough: 1 });
        b.add(ellipsoid(0.021, 0.027, 0.018, 10), INK, { at: [e * 0.085, 0.24, 0.445], rough: 0.2 });
      }
      b.add(ellipsoid(0.03, 0.021, 0.018, 10), 0xe98a80, { at: [0, 0.19, 0.505] });
    });
  }
}

function gift(b) {
  b.box(0.95, 0.72, 0.95, P.blueLight, { r: 0.05, seg: 2, bottom: P.blue, rough: 0.8 });
  b.box(1.04, 0.2, 1.04, P.blueLight, { at: [0, 0.66, 0], r: 0.05, seg: 2, rough: 0.8 });
  const ribbon = { rough: 0.6, texture: FABRIC };
  b.box(0.19, 0.87, 1.07, P.cream, { at: [0, 0.01, 0], r: 0.02, ...ribbon });
  b.box(1.07, 0.87, 0.19, P.cream, { at: [0, 0.01, 0], r: 0.02, ...ribbon });
  for (const [yaw, size] of [[0.8, 1], [0.8 + Math.PI / 2, 0.85]]) {
    b.group({ at: [0, 0.94, 0], rot: [0, yaw, 0], scale: size }, () => {
      for (const s of [-1, 1]) b.add(torus(0.17, 0.05, { segments: 22, sides: 10 }), P.cream, { at: [s * 0.17, 0.1, 0], rot: [0, 0, s * 0.3], scale: [1.1, 0.75, 1.7], ...ribbon });
    });
  }
  b.add(ellipsoid(0.1, 0.09, 0.1, 14), P.cream, { at: [0, 0.97, 0], ...ribbon });
}

export const TRACK_RADIUS = 0.93;

// A round track with two little trees and a station in the middle.
function toyTrain(b) {
  const count = 26;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU;
    b.box(0.07, 0.09, 0.38, P.woodDark, { at: [Math.sin(a) * TRACK_RADIUS, 0, Math.cos(a) * TRACK_RADIUS], rot: [0, a, 0], r: 0.012, rough: 0.6 });
  }
  for (const s of [-1, 1]) b.add(torus(TRACK_RADIUS + s * 0.12, 0.022, { segments: 64, sides: 8 }), P.wood, { at: [0, 0.105, 0], rot: [Math.PI / 2, 0, 0], rough: 0.6 });
  b.add(cylinder(0.6, 0.1, { segments: 40, round: 0.02 }), 0xa9d98a, { rough: 1, texture: TEXTURE.rug });
  for (const [x, z, h] of [[-0.3, 0.02, 0.5], [-0.12, -0.3, 0.4]]) {
    b.add(cylinder(0.035, h * 0.4, { segments: 10 }), P.woodDark, { at: [x, 0.09, z] });
    for (let k = 0; k < 2; k++) b.add(lathe([[0, 0], [0.16 - k * 0.04, 0.02], [0.03, h * 0.45], [0, h * 0.5]], 18, 0.03), k ? P.leaf : P.leafDark, { at: [x, 0.05 + h * (0.3 + k * 0.28), z], rough: 0.8 });
  }
  b.group({ at: [0.22, 0.1, 0.06], rot: [0, 0.6, 0] }, () => {
    b.box(0.34, 0.24, 0.24, P.cream, { r: 0.02, rough: 0.7 });
    b.box(0.08, 0.14, 0.02, P.blue, { at: [-0.06, 0.01, 0.12], r: 0.006 });
    b.box(0.09, 0.08, 0.02, 0xffe39a, { at: [0.08, 0.09, 0.12], r: 0.006, glow: 0.7 });
    b.add(slab([[-0.17, 0], [0.17, 0], [0, 0.15]], 0.42, 0.015), RED, { at: [0, 0.23, 0], rot: [0, Math.PI / 2, 0], rough: 0.6 });
  });
}

// Engine and wagon stand on the rails, centred on their own origin, and drive
// towards -x.
const TRAIN_SCALE = 0.56;

function trainWheel(b, x, y, z, r, color) {
  b.add(cylinder(r, 0.08, { segments: 22, round: 0.02 }), color, { at: [x, y, z - 0.04], rot: [Math.PI / 2, 0, 0], rough: 0.5 });
  b.add(cylinder(r * 0.35, 0.1, { segments: 12, round: 0.01 }), P.cream, { at: [x, y, z - 0.05], rot: [Math.PI / 2, 0, 0] });
}

export const TRAIN_CARS = [
  // The engine.
  (b) => b.group({ scale: TRAIN_SCALE, at: [0.29, -0.045, 0] }, () => {
    b.box(0.95, 0.12, 0.42, P.woodDark, wood({ at: [-0.52, 0.21, 0] }));
    b.add(cylinder(0.18, 0.58, { segments: 26, round: 0.05 }), P.blue, { at: [-0.4, 0.5, 0], rot: [0, 0, Math.PI / 2], rough: 0.45 });
    b.add(cylinder(0.19, 0.06, { segments: 26, round: 0.02 }), MUSTARD, { at: [-0.92, 0.5, 0], rot: [0, 0, Math.PI / 2], rough: 0.4 });
    b.box(0.38, 0.5, 0.42, RED, { at: [-0.23, 0.32, 0], r: 0.04, seg: 2, rough: 0.5 });
    b.box(0.22, 0.17, 0.44, 0xfff0c0, { at: [-0.23, 0.56, 0], r: 0.02, glow: 0.4 });
    b.box(0.5, 0.07, 0.52, P.blueDeep, { at: [-0.23, 0.81, 0], r: 0.03, seg: 2, rough: 0.5 });
    b.add(lathe([[0, 0], [0.06, 0], [0.06, 0.13], [0.1, 0.21], [0, 0.21]], 18, 0.015), P.blueDeep, { at: [-0.8, 0.66, 0], rough: 0.5 });
    b.add(ellipsoid(0.06, 0.06, 0.06, 12), P.brass, { at: [-0.57, 0.7, 0], rough: 0.3 });
    for (const s of [-1, 1]) {
      trainWheel(b, -0.8, 0.2, s * 0.24, 0.12, MUSTARD);
      trainWheel(b, -0.28, 0.23, s * 0.24, 0.15, MUSTARD);
    }
  }),
  // The wagon with building blocks.
  (b) => b.group({ scale: TRAIN_SCALE, at: [-0.33, -0.045, 0] }, () => {
    b.box(0.85, 0.1, 0.42, P.woodDark, wood({ at: [0.6, 0.21, 0] }));
    b.box(0.85, 0.2, 0.44, SAGE, { at: [0.6, 0.3, 0], r: 0.04, seg: 2, rough: 0.5 });
    [[0.36, MUSTARD, 0.2], [0.62, P.blueLight, -0.15], [0.86, ROSE, 0.3]].forEach(([x, c, r]) => b.box(0.21, 0.21, 0.21, c, { at: [x, 0.44, 0], rot: [0, r, 0], r: 0.03, seg: 2, rough: 0.6 }));
    b.box(0.26, 0.05, 0.08, P.charcoal, { at: [0.1, 0.24, 0], r: 0.02 });
    for (const s of [-1, 1]) {
      trainWheel(b, 0.34, 0.2, s * 0.24, 0.12, P.blue);
      trainWheel(b, 0.86, 0.2, s * 0.24, 0.12, P.blue);
    }
  }),
];
export const TRAIN_CHIMNEY = [-0.16, 0.46, 0];

// x, z, radius, height, colour
const CANDLES = [
  [-0.24, -0.08, 0.17, 0.62, P.cream], [0.1, -0.16, 0.15, 0.42, 0xf7cdbf],
  [0.02, 0.2, 0.15, 0.27, P.bluePale], [0.34, 0.06, 0.12, 0.3, P.cream],
];

// Where the flames stand and how tall they are.
export const FIREPLACE_FLAMES = [
  { at: [-0.26, 0.42, 0.06], size: 0.6 }, { at: [0.26, 0.42, 0.04], size: 0.52 }, { at: [0, 0.46, 0], size: 0.86 },
];
export const CAKE_FLAMES = [{ at: [0, 0.88, 0], size: 0.16 }];
export const CANDLE_FLAMES = CANDLES.map(([x, z, , h]) => ({ at: [x, h + 0.095, z], size: 0.2 }));

// A teardrop that is yellow at the bottom and orange at the tip, with a bright
// core on the side of the viewer. It stands on its own origin.
export const buildFlame = (size) => (b) => {
  const fade = (bottom, tip) => {
    const from = new THREE.Color(bottom);
    const to = new THREE.Color(tip);
    return (x, y) => from.clone().lerp(to, Math.min(1, Math.max(0, y / size))).getHex();
  };
  b.add(lathe([[0, 0], [size * 0.24, size * 0.04], [size * 0.33, size * 0.28], [size * 0.2, size * 0.6], [size * 0.05, size * 0.88], [0, size]], 20, size * 0.16), 0xff7a26, { paint: fade(0xffa52a, 0xf2480c) });
  b.add(lathe([[0, 0], [size * 0.14, size * 0.03], [size * 0.19, size * 0.18], [size * 0.09, size * 0.42], [0, size * 0.6]], 16, size * 0.09), 0xffd860, { at: [size * 0.12, size * 0.02, size * 0.2], paint: fade(0xfff3b0, 0xffb52e) });
};

function candles(b) {
  b.add(cylinder(0.58, 0.09, { segments: 40, round: 0.035 }), P.wood, wood({ scale: [1, 1, 0.8] }));
  for (const [x, z, r, h, color] of CANDLES) {
    b.group({ at: [x, 0.08, z] }, () => {
      // Lit from inside near the flame.
      b.add(lathe([[0, 0], [r, 0], [r, h], [r * 0.72, h - 0.02], [0, h - 0.05]], 26, 0.035), color, { rough: 0.6, glow: 0.22 });
      b.add(cylinder(0.012, 0.09, { segments: 8, round: 0.002 }), INK, { at: [0, h - 0.05, 0] });
    });
  }
  for (let i = 0; i < 6; i++) b.add(leaf(0.24, 0.12, { bend: 0.3 }), i % 2 ? P.leaf : P.leafDark, { at: [-0.4 + i * 0.03, 0.1, 0.18 + (i % 3) * 0.03], rot: [-0.15, -1.6 + i * 0.55, 0] });
}

function pencilCup(b) {
  b.add(lathe([[0, 0], [0.2, 0], [0.22, 0.42], [0.185, 0.42], [0.18, 0.1], [0, 0.1]], 30, 0.025), P.blueLight, { rough: 0.35, texture: TEXTURE.clay });
  b.add(cylinder(0.215, 0.07, { segments: 30, round: 0.01 }), P.cream, { at: [0, 0.16, 0], rough: 0.4 });
  const pencil = (x, z, lean, turn, h, color) => b.group({ at: [x, 0.08, z], rot: [lean, turn, 0] }, () => {
    b.add(cylinder(0.034, h, { segments: 6, round: 0.004 }), color, { rough: 0.5 });
    b.add(cylinder(0.034, 0.1, { segments: 6, top: 0.012, round: 0.001 }), 0xf0cf9f, { at: [0, h, 0] });
    b.add(cylinder(0.012, 0.03, { segments: 6, top: 0.003, round: 0.001 }), color, { at: [0, h + 0.1, 0] });
  });
  pencil(0, 0.05, 0.16, 0.4, 0.62, MUSTARD);
  pencil(0.05, -0.02, 0.15, 1.9, 0.66, RED);
  pencil(-0.05, 0.03, 0.17, -1.2, 0.58, P.blue);
  pencil(-0.02, -0.06, 0.13, 3.3, 0.7, SAGE);
  b.box(0.1, 0.78, 0.02, 0xf4d58d, { at: [0.09, 0.08, 0.05], rot: [0.05, 0.3, -0.12], r: 0.008 });
}

function cushions(b) {
  const soft = { texture: FABRIC, rough: 0.95 };
  const button = (y, c) => b.add(ellipsoid(0.07, 0.035, 0.07, 12), c, { at: [0, y, 0] });
  b.add(cushion(1.6, 0.48, 1.6, 16), P.blue, { ...soft, bottom: P.blueDeep });
  b.add(cushion(1.5, 0.46, 1.5, 16), P.cream, { at: [0.04, 0.38, 0], rot: [0.02, 0.35, 0.02], ...soft, bottom: 0xe6cdb2 });
  b.add(cushion(1.35, 0.44, 1.35, 16), ROSE, { at: [-0.03, 0.74, 0.02], rot: [-0.02, -0.25, 0.02], ...soft, bottom: 0xd98c84 });
  button(1.17, P.cream);
}

// ---- On the wall ---------------------------------------------------------------------

function photoGarland(b) {
  const width = 3.6;
  const sag = (x) => 0.42 - 0.62 * (1 - Math.pow(x / (width / 2), 2));
  const line = [];
  for (let i = 0; i <= 12; i++) line.push([-width / 2 + (i / 12) * width, sag(-width / 2 + (i / 12) * width), 0.09]);
  b.add(tube(line, 0.018, { segments: 48, sides: 6 }), P.woodDeep);
  for (const s of [-1, 1]) b.add(ellipsoid(0.07, 0.07, 0.07, 12), P.brass, { at: [s * width / 2, 0.42, 0.06], rough: 0.3 });
  const glow = [0xffd27a, 0xffb27a, 0xfff0b8];
  // Everything below the line swings.
  b.sway = (x, y) => (sag(x) - y) * 0.35;
  for (let i = 0; i < 9; i++) {
    const x = -1.6 + i * 0.4;
    b.add(cylinder(0.035, 0.07, { segments: 10, round: 0.01 }), P.woodDeep, { at: [x, sag(x) - 0.06, 0.1] });
    b.add(ellipsoid(0.065, 0.09, 0.065, 14), glow[i % 3], { at: [x, sag(x) - 0.13, 0.1], glow: 2.2 });
  }
  const pictures = [
    [-1.2, 0.06, 0x9fd3f2, (y) => (y < 0 ? 0xa9d88a : null)],
    [-0.4, -0.05, 0xf7c59c, (y) => (y < -0.06 ? 0x7fa8ea : null)],
    [0.4, 0.05, 0xb7d6a4, (y) => (y > 0.08 ? 0xdff0ff : null)],
    [1.2, -0.06, 0xf2b3b0, (y) => (y < -0.02 ? 0xf8e3c0 : null)],
  ];
  for (const [x, tilt, color, paint] of pictures) {
    b.group({ at: [x, sag(x), 0.09], rot: [0, 0, tilt] }, () => {
      b.box(0.5, 0.6, 0.025, P.white, { at: [0, -0.68, -0.02], r: 0.01 });
      b.add(slab([[-0.2, -0.19], [0.2, -0.19], [0.2, 0.19], [-0.2, 0.19]], 0.02, 0.004), color, { at: [0, -0.33, 0], rough: 0.5 });
      b.add(slab([[-0.2, -0.19], [0.2, -0.19], [0.2, 0], [0.05, 0.04], [-0.1, -0.03], [-0.2, 0.02]], 0.02, 0.004), paint(-0.1) ?? paint(0.1), { at: [0, -0.33, 0.006], rough: 0.5 });
      b.add(ellipsoid(0.045, 0.045, 0.012, 12), 0xfff0a8, { at: [0.1, -0.23, 0.012] });
      b.box(0.06, 0.15, 0.05, P.wood, { at: [0, -0.12, 0.01], r: 0.01 });
    });
  }
}

// ---- Fan --------------------------------------------------------------------

// Round, so it looks the same however it is turned; the head turns by itself.
function fan(b) {
  b.add(lathe([[0, 0], [0.56, 0], [0.54, 0.09], [0.16, 0.17], [0, 0.17]], 44, 0.04), P.cream, { rough: 0.4 });
  b.add(torus(0.5, 0.025, { segments: 44 }), P.brass, { at: [0, 0.1, 0], rot: [Math.PI / 2, 0, 0], rough: 0.3 });
  b.add(cylinder(0.055, 1.75, { segments: 18 }), P.brass, { at: [0, 0.12, 0], rough: 0.3 });
  b.add(cylinder(0.085, 0.7, { segments: 20, round: 0.03 }), P.cream, { at: [0, 0.12, 0], rough: 0.4 });
  b.add(ellipsoid(0.06, 0.06, 0.06, 12), RED, { at: [0, 0.2, 0.3], rough: 0.3 });
}

export const FAN_HEAD = [0, 2.1, 0];
export const FAN_BLADES = [0, 0, 0.36];

// Motor and cage, blowing towards +z.
export function fanHead(b) {
  b.add(ellipsoid(0.2, 0.2, 0.3, 28), P.cream, { at: [0, 0, 0], rough: 0.4 });
  b.add(cylinder(0.08, 0.26, { segments: 18 }), P.cream, { at: [0, -0.3, 0], rough: 0.4 });
  const radius = 0.74;
  const wire = { rough: 0.3 };
  b.add(torus(radius, 0.034, { segments: 60 }), P.blue, { at: [0, 0, 0.36], ...wire });
  for (const [z, front] of [[0.52, 1], [0.22, -1]]) {
    b.add(torus(radius * 0.62, 0.012, { segments: 44, sides: 6 }), P.brass, { at: [0, 0, z], ...wire });
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU;
      const at = (r, depth) => [Math.sin(a) * r, Math.cos(a) * r, depth];
      b.add(tube([at(0.1, z + front * 0.02), at(radius * 0.62, z), at(radius, 0.36)], 0.01, { segments: 6, sides: 5 }), P.brass, wire);
    }
  }
  b.add(ellipsoid(0.13, 0.13, 0.035, 24), P.cream, { at: [0, 0, 0.55], rough: 0.4 });
  b.add(ellipsoid(0.055, 0.055, 0.03, 14), P.blue, { at: [0, 0, 0.58], rough: 0.3 });
}

export function fanBlades(b) {
  for (let i = 0; i < 3; i++) {
    b.group({ rot: [0, 0, (i / 3) * TAU] }, () => {
      b.add(ellipsoid(0.21, 0.31, 0.02, 24), P.blueLight, { at: [0.05, 0.36, 0], rot: [0, 0.35, -0.15], rough: 0.35 });
    });
  }
  b.add(cylinder(0.1, 0.12, { segments: 20, round: 0.03 }), P.blue, { at: [0, 0, -0.06], rot: [Math.PI / 2, 0, 0], rough: 0.35 });
}

// ---- Hamster ----------------------------------------------------------------

export const WHEEL = { at: [-0.58, 0.82, -0.2], radius: 0.53, width: 0.3 };
export const HAMSTER_FLOOR = 0.27;

// The enclosure: a wooden tray with bedding. Like the room it is open towards the
// viewer, so the bars only stand at the back and on the left.
function hamsterHome(b) {
  const [w, d, top] = [2.5, 1.5, 1.5];
  b.box(w, 0.12, d, P.woodDark, wood({ r: 0.04 }));
  for (const s of [-1, 1]) {
    b.box(w, 0.34, 0.09, P.wood, wood({ at: [0, 0, s * (d / 2 - 0.05)], r: 0.04 }));
    b.box(0.09, 0.34, d, P.wood, wood({ at: [s * (w / 2 - 0.05), 0, 0], r: 0.04 }));
  }
  for (const [x, z, height] of [[-1, -1, top], [1, -1, top], [-1, 1, top], [1, 1, 0.46]]) {
    b.box(0.12, height, 0.12, P.wood, wood({ at: [x * (w / 2 - 0.055), 0, z * (d / 2 - 0.055)], r: 0.045 }));
  }
  b.box(0.11, 0.1, d, P.wood, wood({ at: [-w / 2 + 0.055, top - 0.06, 0], r: 0.04 }));
  b.box(w, 0.1, 0.11, P.wood, wood({ at: [0, top - 0.06, -d / 2 + 0.055], r: 0.04 }));
  const bar = (x, z) => b.add(cylinder(0.014, top - 0.36, { segments: 8 }), P.brass, { at: [x, 0.32, z], rough: 0.3 });
  for (let i = 1; i < 14; i++) bar(-w / 2 + (i / 14) * w, -d / 2 + 0.055);
  for (let i = 1; i < 8; i++) bar(-w / 2 + 0.055, -d / 2 + (i / 8) * d);
  // Wood shavings.
  b.box(w - 0.14, 0.16, d - 0.14, 0xf5deb0, { at: [0, 0.1, 0], r: 0.05, rough: 1, texture: FABRIC });
  const rnd = seededRandom(5);
  for (let i = 0; i < 46; i++) {
    b.box(0.13, 0.02, 0.05, [0xf9e8c4, 0xecc98f, 0xfdf1d8][i % 3], {
      at: [(rnd() - 0.5) * (w - 0.35), 0.25, (rnd() - 0.5) * (d - 0.35)], rot: [rnd() * 0.5, rnd() * TAU, rnd() * 0.5], r: 0.008, rough: 1,
    });
  }
  // Little house in the back corner.
  b.group({ at: [0.72, 0.24, -0.3] }, () => {
    b.box(0.66, 0.42, 0.5, P.blueLight, { r: 0.03, rough: 0.7 });
    b.add(ellipsoid(0.15, 0.19, 0.02, 24), INK, { at: [0, 0.16, 0.25] });
    for (const s of [-1, 1]) b.box(0.48, 0.06, 0.62, RED, { at: [s * 0.18, 0.5, 0], rot: [0, 0, s * -0.55], r: 0.025, rough: 0.6 });
  });
  // Food bowl with seeds.
  b.group({ at: [0.72, 0.25, 0.34] }, () => {
    b.add(lathe([[0, 0], [0.16, 0], [0.2, 0.12], [0.16, 0.12], [0.13, 0.05], [0, 0.05]], 28, 0.02), ROSE, { rough: 0.35 });
    for (let i = 0; i < 12; i++) b.add(ellipsoid(0.035, 0.022, 0.022, 8), i % 2 ? MUSTARD : P.woodDeep, { at: [Math.sin(i * 2.4) * 0.09, 0.085, Math.cos(i * 2.4) * 0.09], rot: [0, i, 0] });
  });
  // Stand of the running wheel.
  const [x, y, z] = WHEEL.at;
  for (const s of [-1, 1]) b.add(tube([[x + s * 0.32, 0.22, z - 0.3], [x, y, z - 0.3]], 0.03, { segments: 2 }), P.wood, { rough: 0.6 });
  b.add(cylinder(0.05, 0.16, { segments: 14 }), P.brass, { at: [x, y, z - 0.34], rot: [Math.PI / 2, 0, 0], rough: 0.3 });
}

// Turns around its own middle.
export function hamsterWheel(b) {
  const { radius, width } = WHEEL;
  for (const s of [-1, 1]) b.add(torus(radius, 0.03, { segments: 48 }), P.blue, { at: [0, 0, s * width / 2], rough: 0.4 });
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU;
    b.box(0.07, 0.022, width, P.cream, { at: [Math.sin(a) * radius, -Math.cos(a) * radius, 0], rot: [0, 0, a], r: 0.008, rough: 0.5 });
  }
  for (let i = 0; i < 3; i++) b.box(radius * 2, 0.035, 0.025, P.blueLight, { at: [0, 0, -width / 2], rot: [0, 0, (i / 3) * Math.PI], r: 0.01, rough: 0.4 });
}

// Looks towards +x and stands on y = 0.
export function hamsterBody(b) {
  const fur = 0xeba65c;
  const cream = 0xfdf0dd;
  const pink = 0xf3aba0;
  const field = sdf.union(0.05,
    sdf.ellipsoid([-0.05, 0.2, 0], [0.26, 0.185, 0.19]),
    sdf.ellipsoid([0.17, 0.24, 0], [0.155, 0.15, 0.155]),
    sdf.ellipsoid([0.24, 0.19, 0.07], [0.085, 0.075, 0.075]),
    sdf.ellipsoid([0.24, 0.19, -0.07], [0.085, 0.075, 0.075]),
    sdf.ellipsoid([-0.31, 0.17, 0], [0.04, 0.035, 0.035]),
  );
  b.add(meshField(field, [[-0.4, -0.04, -0.26], [0.4, 0.46, 0.26]], 0.017), fur, {
    texture: TEXTURE.fur, rough: 1,
    paint: (x, y) => (y < 0.135 || (x > 0.2 && y < 0.225) ? cream : null),
  });
  for (const s of [-1, 1]) {
    b.add(ellipsoid(0.03, 0.06, 0.055, 14), fur, { at: [0.11, 0.385, s * 0.105], rot: [s * 0.3, 0, 0], rough: 1 });
    b.add(ellipsoid(0.014, 0.04, 0.036, 12), pink, { at: [0.137, 0.383, s * 0.107], rot: [s * 0.3, 0, 0] });
    b.add(ellipsoid(0.026, 0.032, 0.022, 12), 0x2b1c1a, { at: [0.275, 0.283, s * 0.092], rough: 0.15 });
    b.add(ellipsoid(0.008, 0.009, 0.006, 8), P.white, { at: [0.292, 0.297, s * 0.106], glow: 0.6 });
  }
  b.add(ellipsoid(0.02, 0.017, 0.024, 10), pink, { at: [0.328, 0.222, 0], rough: 0.4 });
}

export const hamsterFeet = (b) => {
  for (const s of [-1, 1]) b.add(ellipsoid(0.055, 0.03, 0.035, 12), 0xf3aba0, { at: [0, 0.025, s * 0.1], rough: 0.8 });
};

export const COZY_BUILDERS = {
  armchair, pouf, floorlamp: floorLamp, fireplace, readingtent: readingTent, arcade, coatrack: coatRack, retrotv: retroTv,
  teddy, bunny, aquarium, radio, mushroomlamp: mushroomLamp, teaset: teaSet, cake, flowervase: flowerVase, slippers, gift,
  toytrain: toyTrain, candles, pencilcup: pencilCup, cushions, photogarland: photoGarland,
  fan, hamster: hamsterHome,
};

// Same form as ITEM_LIGHTS in room-models.js; `flicker` = restless like a fire.
export const COZY_LIGHTS = {
  floorlamp: { at: [0.97, 2.6, 0.5], color: 0xff9d45, power: 16, reach: 7, halo: [0.97, 3.15, 0.23, 2.8] },
  fireplace: { at: [0, 0.9, 1.0], color: 0xff8a3a, power: 17, reach: 6, halo: [0, 0.75, 0.5, 2.2], flicker: true },
  mushroomlamp: { at: [0, 0.6, 0.6], color: 0xffa050, power: 5, reach: 4, halo: [0, 0.7, 0, 1.7] },
  candles: { at: [0, 0.9, 0.5], color: 0xffa24a, power: 4, reach: 4, halo: [0, 0.65, 0, 1.5], flicker: true },
};
