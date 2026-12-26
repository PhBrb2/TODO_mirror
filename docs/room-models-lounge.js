// Fourth collection of items: a sofa, games and things for the season. The ideas come
// from the free models in docs/models, rebuilt with the shapes, colours and
// textures of the room.
import * as THREE from "three";
import {
  TEXTURE, blanket, cushion, cylinder, ellipsoid, lathe, leaf, seededRandom, torus, tube,
} from "./room-geometry.js";
import { slab } from "./room-models-cozy.js";
import { FABRIC, PALETTE as P, TAU, wood } from "./room-parts.js";

const ROSE = 0xeda9a0;
const ROSE_DEEP = 0xe2a39a;
const MUSTARD = 0xf2c263;
const SAGE = 0x9cc49a;
const RED = 0xe2705a;
const INK = 0x4a3029;
const GOLD = 0xffcf62;
const STEEL = 0xd9dbe6;
const flat = [Math.PI / 2, 0, 0];

function star(size, depth, inner = 0.5) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + Math.PI / 2;
    const r = i % 2 ? size * inner : size;
    points.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return slab(points, depth, Math.min(0.03, depth * 0.35));
}

// ---- Sofa ----------------------------------------------------------------------

function sofa(b) {
  const soft = { texture: FABRIC, rough: 0.95, bottom: ROSE_DEEP };
  const piping = { texture: FABRIC, rough: 0.9 };
  for (const x of [-1.75, 1.75]) for (const z of [-0.72, 0.78]) b.add(cylinder(0.08, 0.34, { top: 0.12 }), P.woodDark, wood({ at: [x, 0, z] }));
  b.box(4.0, 0.52, 1.95, 0xf4c6be, { at: [0, 0.3, 0], r: 0.17, seg: 4, ...soft });
  b.box(3.8, 1.55, 0.55, 0xf4c6be, { at: [0, 0.6, -0.76], rot: [-0.12, 0, 0], r: 0.26, seg: 5, ...soft });
  for (const s of [-1, 1]) {
    // Rolled arms with a piped front.
    b.box(0.46, 0.82, 1.86, 0xf4c6be, { at: [s * 1.86, 0.4, 0.05], r: 0.2, seg: 4, ...soft });
    b.add(cylinder(0.29, 1.9, { segments: 36, round: 0.09 }), 0xf4c6be, { at: [s * 1.9, 1.2, -0.89], rot: flat, texture: FABRIC, rough: 0.95 });
    b.add(torus(0.21, 0.022, { segments: 32, sides: 8 }), P.cream, { at: [s * 1.9, 1.2, 1.005], ...piping });
    b.add(ellipsoid(0.055, 0.055, 0.03, 14), P.cream, { at: [s * 1.9, 1.2, 1.01], ...piping });
    // Seat and back cushions, plump and a little askew.
    b.box(1.57, 0.4, 1.5, 0xf9d5cd, { at: [s * 0.8, 0.76, 0.2], rot: [0, s * 0.012, 0], r: 0.18, seg: 5, texture: FABRIC, rough: 0.95 });
    b.add(cushion(1.62, 0.56, 1.08, 16, 4), 0xf9d5cd, { at: [s * 0.8, 1.6, -0.62], rot: [1.38, 0, s * -0.015], texture: FABRIC, rough: 0.95 });
    b.add(ellipsoid(0.06, 0.06, 0.03, 14), P.cream, { at: [s * 0.8, 1.68, -0.1], rot: [-0.18, 0, 0], ...piping });
  }
  b.add(cushion(0.86, 0.34, 0.8), P.blue, { at: [-1.2, 1.5, 0.12], rot: [1.12, 0.3, 0.1], texture: FABRIC, rough: 0.95 });
  b.add(cushion(0.72, 0.3, 0.66), MUSTARD, { at: [-0.68, 1.43, 0.3], rot: [1.02, -0.14, -0.14], texture: FABRIC, rough: 0.95 });
  // Knitted throw over the right arm, with fringes.
  const throwOver = (x0, y0, z0) => {
    const stripes = [P.cream, P.blueLight, P.cream, P.cream, P.blueLight, P.cream];
    stripes.forEach((color, i) => {
      const z = z0 + (i - 2.5) * 0.15;
      const path = [[x0 - 0.36, y0 - 0.36, z], [x0 - 0.335, y0, z], [x0 - 0.22, y0 + 0.26, z], [x0, y0 + 0.335, z], [x0 + 0.23, y0 + 0.26, z], [x0 + 0.34, y0, z], [x0 + 0.35, y0 - 0.45, z], [x0 + 0.37, y0 - 0.78, z]];
      b.add(ribbon(path, 0.156, 0.05), color, { texture: TEXTURE.knit, rough: 1 });
      for (const o of [-0.045, 0.045]) b.box(0.03, 0.13, 0.035, P.cream, { at: [x0 + 0.37, y0 - 0.9, z + o], r: 0.012, texture: FABRIC });
    });
  };
  throwOver(1.9, 1.2, 0.36);
}

// Band of cloth along a path in the x-y plane, `width` deep in z.
function ribbon(path, width, thickness) {
  const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)));
  const steps = 28;
  const section = [];
  // Rounded rectangle: [across the thickness, along z, normal].
  const [t, w] = [thickness / 2, width / 2];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    section.push([Math.sign(c) * Math.abs(c) ** 0.6 * t, Math.sign(s) * Math.abs(s) ** 0.35 * w]);
  }
  const position = [];
  const index = [];
  for (let i = 0; i <= steps; i++) {
    const p = curve.getPoint(i / steps);
    const d = curve.getTangent(i / steps);
    const n = [-d.y, d.x];
    for (const [u, v] of section) position.push(p.x + n[0] * u, p.y + n[1] * u, p.z + v);
  }
  const m = section.length;
  for (let i = 0; i < steps; i++) for (let j = 0; j < m; j++) {
    const [a, c] = [i * m + j, i * m + ((j + 1) % m)];
    index.push(a, a + m, c, c, a + m, c + m);
  }
  for (let j = 1; j < m - 1; j++) index.push(0, j, j + 1, steps * m, steps * m + j + 1, steps * m + j);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// ---- Cardboard box ---------------------------------------------------------------

function cardboardBox(b) {
  const kraft = 0xecc696;
  const inside = 0xd9a874;
  const card = { rough: 0.95, texture: FABRIC };
  const [w, h, d] = [1.5, 1.0, 1.3];
  b.box(w, 0.06, d, inside, { r: 0.02, ...card });
  for (const s of [-1, 1]) {
    b.box(w, h, 0.06, kraft, { at: [0, 0, s * (d / 2 - 0.03)], r: 0.022, seg: 2, bottom: 0xe0b27e, ...card });
    b.box(0.06, h, d, kraft, { at: [s * (w / 2 - 0.03), 0, 0], r: 0.022, seg: 2, bottom: 0xe0b27e, ...card });
  }
  // Flaps, folded outwards at slightly different angles, with a paler cut edge.
  const flap = (width, length, at, yaw, open, bend) => b.group({ at, rot: [0, yaw, 0] }, () => b.group({ rot: [open, 0, 0] }, () => {
    b.box(width - 0.05, length, 0.05, 0xf2cfa2, { at: [0, 0, 0], rot: [0, 0, bend], r: 0.02, seg: 2, ...card });
    b.box(width - 0.1, 0.025, 0.056, 0xf3d3a6, { at: [-Math.sin(bend) * length, length - 0.02, 0], rot: [0, 0, bend], r: 0.01, ...card });
  }));
  flap(w, 0.4, [0, h - 0.02, d / 2 - 0.03], 0, 1.72, 0.015);
  flap(w, 0.52, [0, h - 0.02, -d / 2 + 0.03], Math.PI, 0.72, -0.02);
  flap(d, 0.38, [w / 2 - 0.03, h - 0.02, 0], Math.PI / 2, 1.58, -0.02);
  flap(d, 0.5, [-w / 2 + 0.03, h - 0.02, 0], -Math.PI / 2, 0.95, 0.02);
  // Strip of tape and a printed paw.
  b.box(0.2, 0.3, 0.02, 0xf0dcb8, { at: [0, 0.0, d / 2], r: 0.006, rough: 0.5 });
  b.group({ at: [w / 2 + 0.004, 0.36, 0.0], rot: [0, Math.PI / 2, 0] }, () => {
    b.add(ellipsoid(0.15, 0.12, 0.012, 24), P.woodDeep, { rough: 0.95 });
    for (const [x, y] of [[-0.19, 0.13], [-0.07, 0.21], [0.07, 0.21], [0.19, 0.13]]) b.add(ellipsoid(0.05, 0.062, 0.012, 16), P.woodDeep, { at: [x, y, 0], rough: 0.95 });
  });
  // A blanket makes it a nest.
  b.add(blanket(w - 0.14, 0.52, d - 0.16, 0.13, { depth: 0.1, phase: 1.2 }), P.blueLight, { at: [0, 0.06, 0], rough: 1, texture: FABRIC, bottom: P.blue });
  b.add(cushion(0.72, 0.24, 0.6), P.cream, { at: [-0.3, 0.53, -0.18], rot: [0.16, 0.5, 0.06], rough: 0.95, texture: FABRIC });
}

// ---- Trophy ------------------------------------------------------------------------

function trophyShape(b) {
  const gold = { rough: 0.22, bottom: 0xffb450, glow: 0.16 };
  b.box(0.82, 0.2, 0.82, P.woodDark, wood({ r: 0.05, seg: 3 }));
  b.box(0.64, 0.2, 0.64, P.wood, wood({ at: [0, 0.18, 0], r: 0.045, seg: 3 }));
  b.box(0.34, 0.12, 0.03, 0xffe0a0, { at: [0, 0.22, 0.32], r: 0.012, seg: 2, rough: 0.3 });
  b.add(lathe([
    [0, 0], [0.23, 0], [0.21, 0.07], [0.075, 0.16], [0.06, 0.27], [0.1, 0.32], [0.06, 0.37], [0.12, 0.44],
    [0.33, 0.62], [0.4, 0.9], [0.42, 1.14], [0.46, 1.18], [0.45, 1.23], [0.38, 1.21], [0.35, 0.9], [0.24, 0.66], [0, 0.58],
  ], 48, 0.05), GOLD, { at: [0, 0.37, 0], ...gold });
  for (const s of [-1, 1]) {
    b.add(tube([[s * 0.39, 1.45, 0], [s * 0.56, 1.52, 0], [s * 0.68, 1.36, 0], [s * 0.58, 1.12, 0], [s * 0.34, 1.02, 0]], 0.042, { segments: 32, sides: 12 }), GOLD, { rough: 0.22, glow: 0.16 });
    b.add(ellipsoid(0.055, 0.055, 0.055, 14), 0xffd685, { at: [s * 0.68, 1.36, 0], rough: 0.2 });
  }
  b.add(star(0.17, 0.07), 0xfff0c0, { at: [0, 1.27, 0.395], rot: [-0.09, 0, 0], rough: 0.3, glow: 0.15 });
  // Ribbon around the stem.
  b.add(torus(0.085, 0.035, { segments: 24, sides: 10 }), P.blue, { at: [0, 0.74, 0], rot: flat, texture: FABRIC, rough: 0.8 });
  for (const s of [-1, 1]) {
    b.add(torus(0.075, 0.026, { segments: 20, sides: 8 }), P.blue, { at: [s * 0.09, 0.755, 0.11], rot: [0, 0, s * 0.3], scale: [1.15, 0.75, 1.5], texture: FABRIC, rough: 0.8 });
    b.box(0.065, 0.26, 0.025, P.blue, { at: [s * 0.06, 0.5, 0.17], rot: [-0.32, 0, s * 0.22], r: 0.01, texture: FABRIC, rough: 0.8 });
  }
}

const trophy = (b) => b.group({ scale: 0.82 }, trophyShape);

// ---- Pinball ----------------------------------------------------------------------------

export const PINBALL = {
  field: { at: [0, 1.53, 0], rot: [Math.atan2(0.45, 2.32), 0, 0] },
  bumpers: [[-0.3, -0.5, RED], [0.16, -0.46, MUSTARD], [-0.08, -0.12, RED]],
  flippers: [-1, 1].map((s) => [-0.08 + s * 0.3, 0.02, 0.85, s]),
};

export const pinballBall = (b) => b.add(ellipsoid(0.065, 0.065, 0.065, 20), 0xeef1fa, { rough: 0.12 });

export const pinballFlipper = (side) => (b) => b.box(0.3, 0.08, 0.085, P.white, { at: [-side * 0.125, 0, 0], r: 0.038, seg: 3, rough: 0.35 });

function pinball(b) {
  for (const [x, z, y] of [[-0.6, 1.0, 1.0], [0.6, 1.0, 1.0], [-0.6, -0.95, 1.1], [0.6, -0.95, 1.1]]) {
    b.add(cylinder(0.055, y, { top: 0.09, segments: 18 }), P.woodDark, wood({ at: [x * 1.06, 0, z], rot: [z > 0 ? 0.05 : -0.05, 0, x > 0 ? 0.05 : -0.05] }));
  }
  // Wedge-shaped cabinet: its outline is drawn from the side, x becomes the depth.
  const side = [[-1.2, 0.95], [1.2, 0.8], [1.24, 1.42], [1.1, 1.5], [-1.2, 1.98]];
  for (const s of [-1, 1]) {
    b.add(slab(side, 0.12, 0.035), P.wood, wood({ at: [s * 0.72, 0, 0], rot: [0, -Math.PI / 2, 0] }));
  }
  b.add(slab([[-1.16, 1.0], [1.16, 0.86], [1.16, 1.27], [-1.16, 1.72]], 1.36, 0.02), P.blueDeep, { rot: [0, -Math.PI / 2, 0], rough: 0.5 });
  b.box(1.5, 0.6, 0.12, P.blue, { at: [0, 0.83, 1.17], r: 0.05, seg: 3, rough: 0.5 });
  // Painted stars along the side that faces the room.
  for (const [z, y, size, color] of [[0.72, 1.12, 0.14, MUSTARD], [0.2, 1.32, 0.1, P.cream], [-0.3, 1.32, 0.16, MUSTARD], [-0.82, 1.52, 0.11, P.cream]]) {
    b.add(star(size, 0.03), color, { at: [0.785, y, z], rot: [0, Math.PI / 2, 0], rough: 0.6 });
  }
  // The playfield lies in its own frame: x across, y up from the board, z downhill.
  b.group(PINBALL.field, () => {
    b.box(1.32, 0.05, 2.26, 0x9fd3f2, { at: [0, -0.03, 0], r: 0.015, rough: 0.35, glow: 0.12 });
    b.add(cylinder(0.42, 0.012, { segments: 40, round: 0.004 }), 0xcfeaf9, { at: [-0.08, 0.02, -0.34], glow: 0.12 });
    b.add(star(0.26, 0.012), 0xffe2a0, { at: [-0.08, 0.025, 0.42], rot: [-Math.PI / 2, 0, 0], glow: 0.15 });
    // Arched rail at the top and side rails.
    const arc = [];
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; arc.push([Math.cos(a) * 0.58, 0.09, -0.52 - Math.sin(a) * 0.5]); }
    b.add(tube(arc, 0.032, { segments: 48, sides: 10 }), STEEL, { rough: 0.25 });
    b.box(0.05, 0.13, 1.45, P.cream, { at: [0.45, 0, 0.32], r: 0.02, seg: 2, rough: 0.4 });
    // Bumpers with glowing caps.
    for (const [x, z, color] of PINBALL.bumpers) {
      b.add(cylinder(0.1, 0.12, { segments: 24, round: 0.02 }), P.cream, { at: [x, 0, z], rough: 0.4 });
      b.add(torus(0.115, 0.022, { segments: 28, sides: 8 }), STEEL, { at: [x, 0.07, z], rot: flat, rough: 0.25 });
      b.add(lathe([[0, 0], [0.155, 0], [0.14, 0.05], [0, 0.085]], 32, 0.03), color, { at: [x, 0.12, z], rough: 0.3, glow: 0.55 });
      b.add(ellipsoid(0.05, 0.02, 0.05, 14), 0xfff4d0, { at: [x, 0.2, z], glow: 1 });
    }
    for (const [x, z] of [[-0.55, -0.1], [-0.55, 0.08], [-0.55, 0.26]]) b.box(0.05, 0.13, 0.12, SAGE, { at: [x, 0, z], r: 0.018, seg: 2, rough: 0.4, glow: 0.2 });
    for (const s of [-1, 1]) {
      b.add(slab([[-0.09, 0], [0.09, 0], [0.09, 0.36]].map(([x, y]) => [x * -s, y]), 0.12, 0.02), ROSE, { at: [-0.08 + s * 0.4, 0.06, 0.72], rot: [-Math.PI / 2, 0, 0], rough: 0.4 });
      b.add(cylinder(0.035, 0.12, { segments: 14, round: 0.01 }), RED, { at: [-0.08 + s * 0.3, 0.02, 0.85], rough: 0.3 });
    }
    b.add(ellipsoid(0.065, 0.065, 0.065, 20), 0xeef1fa, { at: [0.56, 0.07, 0.86], rough: 0.12 });
  });
  // Start button and plunger.
  b.add(cylinder(0.07, 0.05, { segments: 20, round: 0.02 }), RED, { at: [-0.45, 1.16, 1.22], rot: flat, rough: 0.3, glow: 0.3 });
  b.add(cylinder(0.025, 0.2, { segments: 12 }), STEEL, { at: [0.5, 1.16, 1.2], rot: flat, rough: 0.25 });
  b.add(ellipsoid(0.075, 0.075, 0.06, 18), RED, { at: [0.5, 1.16, 1.42], rough: 0.3 });
  b.box(0.36, 0.26, 0.03, P.navy, { at: [0, 0.95, 1.22], r: 0.02, seg: 2, rough: 0.4 });
  for (const s of [-1, 1]) b.box(0.035, 0.11, 0.02, P.glow, { at: [s * 0.08, 1.03, 1.235], r: 0.006, glow: 0.8 });
  // Head with the lit picture: hills below a sun, and the score.
  b.group({ at: [0, 1.86, -1.02], rot: [-0.06, 0, 0] }, () => {
    b.box(1.66, 1.42, 0.42, P.wood, wood({ r: 0.12, seg: 4 }));
    b.box(1.42, 1.18, 0.05, P.navy, { at: [0, 0.12, 0.2], r: 0.025, seg: 2 });
    b.box(1.3, 0.76, 0.03, 0x86bdf5, { at: [0, 0.46, 0.225], r: 0.012, glow: 0.55, bottom: 0xffd9b0 });
    b.add(cylinder(0.19, 0.02, { segments: 32, round: 0.006 }), 0xffe08a, { at: [0.26, 0.86, 0.235], rot: flat, glow: 1.1 });
    const hill = (x, w, h, color, z) => {
      const pts = [];
      for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([Math.max(-0.64, Math.min(0.64, x - w / 2 + w * t)), Math.sin(t * Math.PI) * h + 0.02]); }
      b.add(slab([[Math.min(0.64, x + w / 2), 0], [Math.max(-0.64, x - w / 2), 0], ...pts].filter((p, i, all) => i === 0 || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]), 0.02, 0.004), color, { at: [0, 0.47, z], glow: 0.35 });
    };
    hill(-0.24, 0.8, 0.36, 0x7fc08a, 0.245);
    hill(0.26, 0.76, 0.24, 0x5fa873, 0.255);
    b.add(star(0.12, 0.03), 0xfff2c0, { at: [-0.36, 1.03, 0.245], glow: 1 });
    b.add(star(0.07, 0.03), 0xfff2c0, { at: [-0.08, 0.98, 0.245], glow: 1 });
    b.box(0.92, 0.22, 0.03, 0x22263a, { at: [0, 0.18, 0.22], r: 0.012 });
    // 2 5 0 0 in little lamps.
    const digits = { 2: "111001111100111", 5: "111100111001111", 0: "111101101101111" };
    [2, 5, 0, 0].forEach((n, k) => [...digits[n]].forEach((on, i) => {
      if (on === "1") b.box(0.034, 0.028, 0.012, 0xffb45a, { at: [-0.31 + k * 0.19 + (i % 3) * 0.038, 0.345 - Math.floor(i / 3) * 0.032, 0.24], r: 0.003, glow: 1.4 });
    }));
    for (let i = 0; i < 7; i++) b.add(ellipsoid(0.045, 0.045, 0.045, 12), i % 2 ? 0xffb9a8 : P.glow, { at: [-0.6 + i * 0.2, 1.44, 0.06], glow: 1.3 });
  });
}

// ---- Claw machine --------------------------------------------------------------------------

function clawMachine(b) {
  const paint = { rough: 0.5 };
  const [w, d] = [1.62, 1.5];
  b.box(w + 0.06, 0.12, d + 0.06, P.navy, { r: 0.04, seg: 2, rough: 0.6 });
  b.box(w, 1.16, d, P.blue, { at: [0, 0.08, 0], r: 0.11, seg: 4, bottom: P.blueDeep, ...paint });
  b.box(w + 0.08, 0.12, d + 0.08, P.cream, { at: [0, 1.18, 0], r: 0.05, seg: 3, ...paint });
  // Prize hatch and scalloped trim.
  b.box(0.62, 0.52, 0.06, P.cream, { at: [-0.34, 0.3, d / 2], r: 0.05, seg: 3, ...paint });
  b.box(0.48, 0.38, 0.04, 0x2b3357, { at: [-0.34, 0.37, d / 2 + 0.025], r: 0.03, seg: 3 });
  b.add(star(0.17, 0.05), MUSTARD, { at: [0.36, 0.56, d / 2 + 0.01], rough: 0.5 });
  for (const [z, y, size] of [[0.38, 0.75, 0.13], [-0.02, 0.45, 0.17], [-0.42, 0.78, 0.11]]) b.add(star(size, 0.05), size > 0.15 ? MUSTARD : P.cream, { at: [w / 2 + 0.005, y, z], rot: [0, Math.PI / 2, 0], rough: 0.5 });
  // Control panel.
  b.group({ at: [0, 1.12, d / 2 + 0.1], rot: [0.3, 0, 0] }, () => {
    b.box(1.2, 0.14, 0.42, P.cream, { r: 0.06, seg: 3, ...paint });
    b.add(cylinder(0.085, 0.03, { segments: 20, round: 0.01 }), P.navy, { at: [-0.3, 0.13, 0] });
    b.add(cylinder(0.028, 0.2, { segments: 12 }), STEEL, { at: [-0.3, 0.14, 0], rough: 0.25 });
    b.add(ellipsoid(0.09, 0.09, 0.09, 20), RED, { at: [-0.3, 0.4, 0], rough: 0.28 });
    b.add(cylinder(0.1, 0.06, { segments: 24, round: 0.025 }), RED, { at: [0.2, 0.13, 0], rough: 0.3, glow: 0.35 });
    b.add(cylinder(0.06, 0.05, { segments: 20, round: 0.02 }), MUSTARD, { at: [0.43, 0.13, 0], rough: 0.3, glow: 0.3 });
  });
  // Case: back wall, posts and the heap of prizes.
  b.box(w - 0.1, 1.5, 0.06, 0xa9c4f5, { at: [0, 1.26, -d / 2 + 0.08], r: 0.02 });
  b.box(0.06, 1.5, d - 0.1, 0x7f9be0, { at: [-w / 2 + 0.08, 1.26, 0], r: 0.02 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(0.11, 1.56, 0.11, P.cream, { at: [x * (w / 2 - 0.055), 1.24, z * (d / 2 - 0.055)], r: 0.045, seg: 3, ...paint });
  prizes(b, w - 0.26, d - 0.26, 1.27);
  // Roof with a lit sign.
  b.box(w + 0.08, 0.3, d + 0.08, P.blue, { at: [0, 2.74, 0], r: 0.11, seg: 4, ...paint });
  b.box(w - 0.3, 0.03, d - 0.3, 0xffe9b0, { at: [0, 2.72, 0], r: 0.01, glow: 1.5 });
  b.box(1.3, 0.62, 0.24, P.cream, { at: [0, 3.0, 0.42], rot: [-0.06, 0, 0], r: 0.11, seg: 4, ...paint });
  b.box(1.1, 0.44, 0.04, 0xffd98a, { at: [0, 3.09, 0.535], rot: [-0.06, 0, 0], r: 0.02, glow: 0.7 });
  for (const [x, size] of [[-0.33, 0.12], [0, 0.17], [0.33, 0.12]]) b.add(star(size, 0.05), RED, { at: [x, 3.31, 0.55], rot: [-0.06, 0, 0], glow: 0.25, rough: 0.5 });
  for (let i = 0; i < 6; i++) for (const y of [3.05, 3.57]) b.add(ellipsoid(0.028, 0.028, 0.02, 10), 0xfff4d0, { at: [-0.55 + i * 0.22, y, y > 3.3 ? 0.512 : 0.545], glow: 1.6 });
  // The rail; the claw itself is built by clawCarriage and claw.
  for (const x of [-1, 1]) b.box(0.06, 0.07, d - 0.2, STEEL, { at: [x * 0.6, 2.64, 0], r: 0.02, rough: 0.3 });
}

export const CLAW = { home: [0.12, 2.5, 0.14], drop: 0.62, cable: 0.32 };

export function clawCarriage(b) {
  b.box(1.26, 0.06, 0.08, STEEL, { at: [-CLAW.home[0], 0.12, 0], r: 0.02, rough: 0.3 });
  b.box(0.26, 0.14, 0.26, P.navy, { at: [0, 0.03, 0], r: 0.04, seg: 2 });
}

export const clawCable = (b) => b.add(cylinder(0.016, 1, { segments: 10, round: 0 }), STEEL, { at: [0, -1, 0], rough: 0.3 });

export const clawHub = (b) => b.add(lathe([[0, 0], [0.1, 0], [0.12, 0.08], [0.05, 0.18], [0, 0.18]], 24, 0.03), 0xeceef6, { at: [0, -0.06, 0], rough: 0.22 });

// One finger, hinged at the hub.
export const clawFinger = (b) => b.add(tube([[0, 0, 0], [0, -0.08, 0.13], [0, -0.22, 0.15], [0, -0.34, 0.02]], 0.024, { segments: 20, sides: 10 }), 0xeceef6, { rough: 0.22 });

export const clawPrize = (b) => b.add(ellipsoid(0.13, 0.13, 0.13, 18), MUSTARD, { texture: TEXTURE.fur, rough: 1 });

// Plush balls, bears and bunnies, heaped up.
function prizes(b, w, d, y) {
  const rnd = seededRandom(8);
  const plush = { texture: TEXTURE.fur, rough: 1 };
  const colors = [ROSE, MUSTARD, P.blueLight, SAGE, P.cream, 0xc98d55];
  b.box(w, 0.14, d, 0xf3d7c4, { at: [0, y, 0], r: 0.05, ...plush });
  for (let i = 0; i < 26; i++) {
    const [x, z] = [(((i * 0.618) % 1) - 0.5) * (w - 0.24), (((i * 0.381 + rnd() * 0.2) % 1) - 0.5) * (d - 0.24)];
    const r = 0.13 + rnd() * 0.035;
    b.add(ellipsoid(r, r, r, 16), colors[i % 6], { at: [x, y + 0.14 + (0.5 - Math.abs(x) / w) * 0.18, z], ...plush });
  }
  const face = (x, up, z, yaw, color, ears) => b.group({ at: [x, y + up, z], rot: [-0.15, yaw, 0] }, () => {
    b.add(ellipsoid(0.17, 0.155, 0.15, 20), color, plush);
    for (const s of [-1, 1]) {
      if (ears === "long") b.add(ellipsoid(0.045, 0.15, 0.035, 14), color, { at: [s * 0.075, 0.23, 0], rot: [0, 0, s * -0.16], ...plush });
      else b.add(ellipsoid(0.06, 0.06, 0.04, 14), color, { at: [s * 0.125, 0.125, 0], ...plush });
      b.add(ellipsoid(0.017, 0.021, 0.014, 10), INK, { at: [s * 0.06, 0.03, 0.142], rough: 0.2 });
    }
    b.add(ellipsoid(0.06, 0.044, 0.045, 14), P.white, { at: [0, -0.035, 0.125], ...plush });
    b.add(ellipsoid(0.02, 0.015, 0.013, 10), INK, { at: [0, -0.018, 0.168], rough: 0.3 });
  });
  face(0.4, 0.42, 0.34, 0.5, 0xc98d55, "round");
  face(-0.1, 0.46, 0.38, 0.35, P.white, "long");
  face(0.44, 0.43, -0.16, 0.9, ROSE, "long");
  face(-0.4, 0.42, 0.12, 0.6, P.blueLight, "round");
}

// ---- Basketball game ------------------------------------------------------------------------------

export const HOOP = { at: [0, 2.32, -0.62], radius: 0.25, start: [0, 1.0, 1.0], bed: 0.78 };

function basketball(b) {
  // Frame of wooden posts, and a cloth ramp that rolls the balls back.
  for (const s of [-1, 1]) {
    b.box(0.13, 2.95, 0.13, P.wood, wood({ at: [s * 0.74, 0, -1.02], r: 0.045, seg: 3 }));
    b.box(0.13, 0.92, 0.13, P.wood, wood({ at: [s * 0.74, 0, 1.12], r: 0.045, seg: 3 }));
    b.add(slab([[-1.06, 0.98], [1.12, 0.6], [1.12, 0.86], [-1.06, 1.36]], 0.09, 0.03), P.blue, { at: [s * 0.74, 0, 0], rot: [0, -Math.PI / 2, 0], rough: 0.5 });
    b.add(cylinder(0.042, 2.3, { segments: 14 }), P.woodDark, wood({ at: [s * 0.74, 0.1, 1.1], rot: [-Math.PI / 2 + 0.02, 0, 0] }));
  }
  b.box(1.4, 0.05, 2.2, P.bluePale, { at: [0, 0.83, 0.03], rot: [0.172, 0, 0], r: 0.02, texture: FABRIC, rough: 1 });
  b.box(1.52, 0.4, 0.1, P.blue, { at: [0, 0.56, 1.13], r: 0.045, seg: 3, rough: 0.5 });
  for (const [x, size] of [[-0.42, 0.09], [0, 0.13], [0.42, 0.09]]) b.add(star(size, 0.03), MUSTARD, { at: [x, 0.76, 1.185], rough: 0.5 });
  // Backboard with the hoop and its net.
  b.box(1.36, 1.0, 0.09, P.cream, { at: [0, 2.12, -0.98], r: 0.04, seg: 3, rough: 0.5 });
  for (const [w, h, x, y] of [[0.52, 0.045, 0, 2.38], [0.52, 0.045, 0, 2.76], [0.045, 0.42, -0.24, 2.38], [0.045, 0.42, 0.24, 2.38]]) b.box(w, h, 0.02, RED, { at: [x, y, -0.93], r: 0.008, rough: 0.5 });
  const [hx, hy, hz] = HOOP.at;
  b.add(torus(HOOP.radius, 0.032, { segments: 36, sides: 10 }), RED, { at: [hx, hy, hz], rot: flat, rough: 0.35 });
  b.box(0.16, 0.07, 0.12, RED, { at: [hx, hy - 0.05, -0.89], r: 0.02, rough: 0.35 });
  for (let i = 0; i < 10; i++) for (const turn of [-1, 1]) {
    const at = (t) => { const a = (i / 10) * TAU + turn * t * 0.95; const r = HOOP.radius * (1 - t * 0.42); return [hx + Math.sin(a) * r, hy - t * 0.38, hz + Math.cos(a) * r]; };
    b.add(tube([at(0), at(0.35), at(0.7), at(1)], 0.011, { segments: 8, sides: 5 }), P.white, { rough: 1 });
  }
  // Sign with the score.
  b.box(1.66, 0.42, 0.22, P.blue, { at: [0, 3.12, -0.98], r: 0.1, seg: 4, rough: 0.5 });
  b.box(0.76, 0.26, 0.03, 0x22263a, { at: [0, 3.2, -0.86], r: 0.012 });
  const digits = { 2: "111001111100111", 4: "101101111001001" };
  [2, 4].forEach((n, k) => [...digits[n]].forEach((on, i) => {
    if (on === "1") b.box(0.04, 0.034, 0.012, 0xffb45a, { at: [-0.17 + k * 0.23 + (i % 3) * 0.046, 3.39 - Math.floor(i / 3) * 0.038, -0.84], r: 0.003, glow: 1.4 });
  }));
  for (const s of [-1, 1]) b.add(star(0.12, 0.04), MUSTARD, { at: [s * 0.6, 3.33, -0.855], glow: 0.5 });
  b.group({ at: [-0.36, 0.98, 0.86] }, () => basketballBall(b));
  b.group({ at: [0.4, 0.99, 0.8], rot: [0.6, 1.1, 0.3] }, () => basketballBall(b));
}

export function basketballBall(b) {
  b.add(ellipsoid(0.17, 0.17, 0.17, 28), 0xee8a42, { rough: 0.7, texture: FABRIC });
  for (const rot of [[0, 0, 0], [0, Math.PI / 2, 0], [Math.PI / 2, 0, 0]]) b.add(torus(0.1665, 0.009, { segments: 32, sides: 6 }), INK, { rot, rough: 0.8 });
}

// ---- Christmas tree -----------------------------------------------------------------------------

export const TREE_TOP = 4.14;

const TIERS = { bottom: 1.2, top: 3.86 };
const boughs = (t) => 1.12 * Math.pow(1 - t, 0.85) + 0.13;

// Position on the outside of the tree, `out` further than the boughs.
function treeSpot(t, a, out = 0) {
  const r = boughs(t) * (0.79 - 0.17 * t * t) + out * (1 - t * 0.6);
  return [Math.sin(a) * r, TIERS.bottom + (TIERS.top - TIERS.bottom) * t - boughs(t) * 0.28, Math.cos(a) * r];
}

// Every third light, starting with `first`; the others twinkle on their own.
export const christmasLights = (first) => (b) => {
  for (let i = first; i < 40; i += 3) {
    const t = Math.pow((i + 0.5) / 40, 1.2) * 0.93;
    b.add(ellipsoid(0.036, 0.046, 0.036, 9), 0xffe2a0, { at: treeSpot(t, i * 2.39996 + 2.1, 0.05), glow: 2.2 });
  }
};

function christmasTree(b) {
  // Woven basket with a cloth bow, and the trunk.
  b.add(lathe([[0, 0], [0.46, 0], [0.58, 0.5], [0.52, 0.5], [0.44, 0.1], [0, 0.1]], 44, 0.05), 0xe3b27a, { texture: TEXTURE.knit, rough: 1, bottom: 0xc98f57 });
  for (const y of [0.03, 0.48]) b.add(torus(y < 0.1 ? 0.47 : 0.56, 0.045, { segments: 44, sides: 10 }), 0xd39f66, { at: [0, y + 0.02, 0], rot: flat, texture: FABRIC, rough: 1 });
  b.add(cylinder(0.5, 0.06, { segments: 32, round: 0.02 }), P.soil, { at: [0, 0.4, 0], rough: 1 });
  b.add(cylinder(0.12, 1.0, { segments: 20 }), P.woodDeep, wood({ at: [0, 0.38, 0] }));
  // Boughs in tiers: broad and drooping below, short and steep at the top.
  const rnd = seededRandom(12);
  const greens = [0x4d9a55, 0x3f8a4c, 0x5aa85c, 0x45925a];
  const { bottom, top } = TIERS;
  b.swaying((x, y) => Math.max(0, y - 0.8) * 0.02, () => {
    b.add(lathe([[0, 0], [0.7, 0.02], [0.36, 1.35], [0.05, 2.85], [0, 2.9]], 32, 0.1), 0x34764a, { at: [0, 1.0, 0], rough: 1 });
    const tiers = 11;
    for (let k = 0; k < tiers; k++) {
      const t = k / (tiers - 1);
      const r = boughs(t);
      const count = Math.round(17 - t * 10);
      for (let i = 0; i < count; i++) {
        const yaw = ((i + (k % 2) * 0.5 + (rnd() - 0.5) * 0.3) / count) * TAU;
        const length = r * (0.94 + rnd() * 0.12);
        b.add(leaf(length, 0.36 + r * 0.16, { bend: 0.5, fold: -0.32, tip: 0.95 }), greens[Math.floor(rnd() * 4)], {
          at: [0, bottom + (top - bottom) * t + (rnd() - 0.5) * 0.05, 0], rot: [0.24 - t * 0.1 + (rnd() - 0.5) * 0.08, yaw, 0], rough: 0.7,
        });
      }
    }
  });
  // Beaded garland that winds upwards.
  const beads = 120;
  for (let i = 0; i < beads; i++) {
    const t = 1 - Math.pow(1 - i / beads, 0.72) * 0.9;
    b.add(ellipsoid(0.034, 0.034, 0.034, 8), P.cream, { at: treeSpot(t, i * 0.205 * 1.0, 0.03 + 0.02 * Math.sin(i * 1.3)), rough: 0.4 });
  }
  const balls = [RED, P.blue, MUSTARD, ROSE, P.blueLight];
  for (let i = 0; i < 26; i++) {
    const t = 0.03 + Math.pow((i + 0.5) / 26, 1.25) * 0.84;
    const [x, y, z] = treeSpot(t, i * 2.39996 + 0.5, -0.02);
    const r = 0.115 - t * 0.04;
    b.add(ellipsoid(r, r, r, 18), balls[i % 5], { at: [x, y - r, z], rough: 0.2 });
    b.add(cylinder(r * 0.32, r * 0.4, { segments: 10, round: 0.006 }), GOLD, { at: [x, y - r * 0.12, z], rough: 0.3 });
  }
  christmasLights(0)(b);
  b.add(star(0.3, 0.13, 0.48), 0xffd873, { at: [0, TREE_TOP, 0], rot: [0, Math.PI / 4, 0], rough: 0.3, glow: 0.75 });
}

// ---- Registry ------------------------------------------------------------------------------------

export const LOUNGE_BUILDERS = {
  sofa, cardboardbox: cardboardBox, trophy, pinball, basketball, clawmachine: clawMachine, christmastree: christmasTree,
};

// Same form as ITEM_LIGHTS in room-models.js.
export const LOUNGE_LIGHTS = {
  christmastree: { at: [1.0, 1.7, 1.2], color: 0xffb060, power: 3, reach: 5, halo: [0, 4.2, 0, 1.5] },
  clawmachine: { at: [0, 2.2, 0.5], color: 0xffc070, power: 1.6, reach: 3, halo: [0, 3.3, 0.6, 1.5] },
};
