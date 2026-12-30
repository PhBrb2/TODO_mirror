// Fourth collection, second part: snacks, plush animals and other small things. The
// ideas come from the free models in docs/models, see room-models-lounge.js.
import {
  TEXTURE, cushion, cylinder, ellipsoid, lathe, leaf, meshField, sdf, seededRandom, torus, tube,
} from "./room-geometry.js";
import { slab } from "./room-models-cozy.js";
import { FABRIC, PALETTE as P, TAU, wood } from "./room-parts.js";

const ROSE = 0xeda9a0;
const MUSTARD = 0xf2c263;
const SAGE = 0x9cc49a;
const RED = 0xe2705a;
const INK = 0x4a3029;
const STEEL = 0xd9dbe6;
const WICKER = 0xe3b27a;
const flat = [Math.PI / 2, 0, 0];
const plush = { texture: TEXTURE.fur, rough: 1 };
const china = { texture: TEXTURE.clay, rough: 0.35 };
const ring = (i, n, r, y = 0, turn = 0) => {
  const a = (i / n) * TAU + turn;
  return [Math.sin(a) * r, y, Math.cos(a) * r];
};

function plate(b, r, color, rim) {
  b.add(lathe([[0, 0], [r * 0.6, 0], [r, 0.07], [r * 0.97, 0.1], [r * 0.6, 0.045], [0, 0.045]], 44, 0.02), color, china);
  if (rim) b.add(torus(r * 0.97, 0.014, { segments: 44, sides: 8 }), rim, { at: [0, 0.088, 0], rot: flat, rough: 0.35 });
}

// Woven basket: rows of rope, each a little wider or narrower than the last.
function basket(b, radius, height, belly = 0.06) {
  const rows = Math.round(height / 0.075);
  b.add(lathe([[0, 0], [radius * 0.86, 0], [radius * 0.94, height], [radius * 0.84, height], [radius * 0.78, 0.06], [0, 0.06]], 36, 0.02), 0xc98f57, { rough: 1, texture: FABRIC });
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    b.add(torus(radius * 0.86 + Math.sin(t * Math.PI) * belly + t * radius * 0.08, 0.047, { segments: 36, sides: 8 }), i % 2 ? WICKER : 0xd6a269, { at: [0, 0.045 + i * (height / rows), 0], rot: flat, texture: FABRIC, rough: 1 });
  }
}

// ---- To eat and drink ------------------------------------------------------------

export const COFFEE_STEAM = [[0.0, 0.42, 0.22]];

function coffeeMachine(b) {
  const paint = { rough: 0.35 };
  for (const [x, z] of [[-0.34, -0.26], [0.34, -0.26], [-0.34, 0.3], [0.34, 0.3]]) b.add(cylinder(0.05, 0.06, { segments: 14, round: 0.01 }), INK, { at: [x, 0, z] });
  b.box(0.92, 0.12, 0.84, P.blue, { at: [0, 0.05, 0.02], r: 0.05, seg: 3, ...paint });
  b.box(0.92, 0.72, 0.36, P.blue, { at: [0, 0.12, -0.21], r: 0.07, seg: 3, ...paint, bottom: P.blueDeep });
  b.box(0.96, 0.36, 0.76, P.blue, { at: [0, 0.66, -0.02], r: 0.13, seg: 5, ...paint });
  b.box(0.8, 0.2, 0.03, P.cream, { at: [0, 0.74, 0.355], r: 0.013, seg: 2, ...paint });
  // Drip tray, coffee holder with a wooden handle, and the cup below it.
  b.box(0.66, 0.03, 0.42, 0x565866, { at: [0, 0.165, 0.18], r: 0.012, rough: 0.3 });
  for (let i = 0; i < 6; i++) b.box(0.025, 0.012, 0.36, STEEL, { at: [-0.24 + i * 0.096, 0.19, 0.18], r: 0.005, rough: 0.3 });
  b.add(cylinder(0.115, 0.1, { segments: 26, round: 0.02 }), STEEL, { at: [0, 0.57, 0.16], rough: 0.25 });
  b.add(tube([[0, 0.61, 0.24], [0, 0.6, 0.4], [0, 0.57, 0.56]], 0.036, { segments: 8 }), P.woodDark, wood({}));
  b.add(lathe([[0, 0], [0.07, 0], [0.115, 0.15], [0.095, 0.15], [0.06, 0.03], [0, 0.03]], 28, 0.02), P.cream, { at: [0, 0.2, 0.2], ...china });
  b.add(cylinder(0.096, 0.012, { segments: 24, round: 0.004 }), 0x7a4a2c, { at: [0, 0.315, 0.2], rough: 0.25 });
  // Gauge, buttons, steam pipe.
  b.add(cylinder(0.085, 0.03, { segments: 26, round: 0.01 }), P.brass, { at: [-0.24, 0.84, 0.36], rot: flat, rough: 0.3 });
  b.add(cylinder(0.066, 0.01, { segments: 24, round: 0.003 }), P.white, { at: [-0.24, 0.84, 0.388], rot: flat });
  b.box(0.012, 0.055, 0.008, RED, { at: [-0.24, 0.84, 0.4], rot: [0, 0, -0.7], r: 0.003 });
  [MUSTARD, RED].forEach((c, i) => b.add(cylinder(0.036, 0.03, { segments: 16, round: 0.012 }), c, { at: [0.12 + i * 0.12, 0.84, 0.36], rot: flat, rough: 0.3, glow: 0.35 }));
  b.add(tube([[0.38, 0.7, 0.3], [0.42, 0.62, 0.42], [0.4, 0.36, 0.4]], 0.02, { segments: 14 }), STEEL, { rough: 0.22 });
  // Cups warming on top, behind a rail.
  for (const [x, z, color] of [[-0.25, -0.1, ROSE], [0.03, -0.16, P.cream], [0.27, -0.06, MUSTARD]]) {
    b.add(lathe([[0, 0], [0.115, 0], [0.085, 0.14], [0.05, 0.16], [0, 0.16]], 24, 0.02), color, { at: [x, 1.01, z], ...china });
  }
  b.add(tube([[-0.42, 1.08, 0.28], [0, 1.08, 0.3], [0.42, 1.08, 0.28]], 0.016, { segments: 12 }), P.brass, { rough: 0.3 });
  for (const x of [-0.4, 0, 0.4]) b.add(cylinder(0.014, 0.1, { segments: 10, round: 0 }), P.brass, { at: [x, 0.99, x ? 0.28 : 0.3], rough: 0.3 });
}

function donuts(b) {
  plate(b, 0.46, P.bluePale, P.blue);
  const rnd = seededRandom(5);
  const donut = (at, rot, icing, sprinkles, drizzle) => b.group({ at, rot }, () => {
    const dough = torus(0.145, 0.088, { segments: 32, sides: 16 });
    b.add(dough, 0xe0a35e, { rot: flat, scale: [1, 1, 0.92], rough: 0.8 });
    // The icing: the upper half, a little larger, with a wavy edge.
    const top = torus(0.145, 0.094, { segments: 40, sides: 18, exact: true });
    const p = top.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getY(i), p.getX(i));
      const edge = 0.004 + 0.016 * Math.sin(a * 7 + at[0] * 9);
      if (-p.getZ(i) < edge) p.setXYZ(i, p.getX(i) * 0.985, p.getY(i) * 0.985, -edge + 0.012);
    }
    top.computeVertexNormals();
    b.add(top, icing, { rot: flat, rough: 0.3 });
    if (drizzle) for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      b.add(ellipsoid(0.012, 0.01, 0.075, 8), drizzle, { at: [Math.sin(a) * 0.145, 0.093, Math.cos(a) * 0.145], rot: [0, a + (i % 2 ? 0.5 : -0.5), 0], rough: 0.4 });
    }
    else for (let i = 0; i < 26; i++) {
      const [a, s] = [rnd() * TAU, (rnd() - 0.5) * 0.11];
      const r = 0.145 + s;
      b.add(ellipsoid(0.007, 0.007, 0.02, 6), sprinkles[i % sprinkles.length], { at: [Math.sin(a) * r, Math.sqrt(0.0092 - s * s) + 0.002, Math.cos(a) * r], rot: [0, rnd() * 3, 0], rough: 0.5 });
    }
  });
  donut([-0.2, 0.13, 0.11], [0, 0, 0], 0xf4a9b4, [P.white, P.blue, MUSTARD, SAGE]);
  donut([0.21, 0.13, 0.12], [0, 1, 0], 0x8a5236, [P.cream], P.cream);
  donut([0.0, 0.13, -0.23], [0, 2, 0], P.blueLight, [P.white, ROSE, MUSTARD]);
  donut([0.0, 0.3, 0.0], [0.05, 0.4, -0.04], P.cream, [RED, P.blue, MUSTARD, SAGE]);
}

function pancakes(b) {
  plate(b, 0.46, P.cream, P.blueLight);
  [[0.0, 0.0, 0.34], [0.02, -0.01, 0.33], [-0.02, 0.015, 0.335], [0.01, 0.01, 0.32], [-0.01, 0, 0.32]].forEach(([x, z, r], i) => {
    const y = 0.055 + i * 0.075;
    b.add(cylinder(r, 0.078, { segments: 40, round: 0.036 }), 0xf6d79a, { at: [x, y, z], rough: 0.9 });
    b.add(cylinder(r * 0.94, 0.02, { segments: 40, round: 0.009 }), 0xd9934a, { at: [x, y + 0.064, z], rough: 0.85 });
  });
  // Syrup that runs over the edge.
  const syrup = { rough: 0.14 };
  const top = 0.44;
  b.add(cylinder(0.24, 0.022, { segments: 36, round: 0.01 }), 0xb8672a, { at: [0, top, 0], ...syrup });
  for (const [a, reach, drop] of [[0.35, 0.3, 0.26], [1.25, 0.31, 0.17], [2.3, 0.3, 0.3], [-0.55, 0.3, 0.2], [-1.6, 0.3, 0.25]]) {
    const at = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
    b.add(tube([at(0.16, top + 0.012), at(reach - 0.02, top + 0.008), at(reach + 0.035, top - 0.05), at(reach + 0.04, top - drop)], 0.033, { segments: 18, sides: 10 }), 0xb8672a, syrup);
    b.add(ellipsoid(0.042, 0.052, 0.036, 14), 0xb8672a, { at: at(reach + 0.04, top - drop), ...syrup });
  }
  b.box(0.13, 0.065, 0.13, 0xffe38a, { at: [0.02, top + 0.018, 0.01], rot: [0.05, 0.5, 0], r: 0.022, seg: 3, rough: 0.4 });
  for (const [x, z] of [[-0.14, 0.09], [-0.1, -0.1], [0.15, 0.12]]) b.add(ellipsoid(0.045, 0.042, 0.045, 16), 0x4a63b8, { at: [x, top + 0.05, z], rough: 0.5 });
  b.group({ at: [0.14, top + 0.02, -0.08] }, () => {
    b.add(lathe([[0, 0], [0.05, 0.02], [0.058, 0.06], [0, 0.13]], 18, 0.03), RED, { rough: 0.35 });
    for (let i = 0; i < 5; i++) b.add(leaf(0.06, 0.03, { bend: 0.5 }), P.leaf, { at: [0, 0.12, 0], rot: [0.2, (i / 5) * TAU, 0] });
  });
}

export const RAMEN_STEAM = [[-0.08, 0.48, 0.05], [0.12, 0.46, -0.04]];

function ramen(b) {
  b.add(lathe([[0, 0], [0.19, 0], [0.2, 0.07], [0.36, 0.2], [0.46, 0.42], [0.42, 0.42], [0.36, 0.3], [0, 0.3]], 48, 0.03), P.blue, { rough: 0.3, texture: TEXTURE.clay });
  b.add(torus(0.443, 0.022, { segments: 48, sides: 10 }), P.cream, { at: [0, 0.42, 0], rot: flat, rough: 0.3 });
  for (let i = 0; i < 12; i++) b.add(ellipsoid(0.028, 0.028, 0.012, 10), P.cream, { at: ring(i, 12, 0.408, 0.3), rot: [-0.45, (i / 12) * TAU, 0], rough: 0.4 });
  b.add(cylinder(0.405, 0.03, { segments: 40, round: 0.008 }), 0xe2934a, { at: [0, 0.345, 0], rough: 0.18 });
  // Noodles in loops.
  const rnd = seededRandom(3);
  for (let i = 0; i < 13; i++) {
    const [x, z, r] = [(rnd() - 0.5) * 0.42, (rnd() - 0.5) * 0.36, 0.08 + rnd() * 0.07];
    b.add(torus(r, 0.014, { segments: 26, sides: 7 }), i % 2 ? 0xffe1a0 : 0xf8d288, { at: [x, 0.385 + rnd() * 0.015, z], rot: [Math.PI / 2 + (rnd() - 0.5) * 0.35, 0, 0], rough: 0.5 });
  }
  // Egg halves, fish cake, meat, nori, spring onions.
  for (const [x, z, yaw] of [[-0.2, 0.13, 0.5], [-0.05, 0.25, 0.1]]) b.group({ at: [x, 0.4, z], rot: [0.22, yaw, 0] }, () => {
    b.add(ellipsoid(0.085, 0.045, 0.108, 20), P.white, { rough: 0.5 });
    b.add(ellipsoid(0.048, 0.026, 0.05, 16), 0xffa62e, { at: [0, 0.029, 0.012], rough: 0.35 });
  });
  b.group({ at: [0.17, 0.41, 0.2], rot: [0.25, 0, -0.1] }, () => {
    b.add(cylinder(0.092, 0.03, { segments: 28, round: 0.01 }), P.white, {});
    b.add(torus(0.043, 0.012, { arc: 4.6, segments: 22, sides: 8 }), 0xf08a94, { at: [0, 0.03, 0], rot: flat });
  });
  for (const [x, z, a] of [[0.22, 0.0, 0.3], [0.18, -0.13, 0.6]]) {
    b.add(cylinder(0.105, 0.032, { segments: 26, round: 0.012 }), 0xb06a48, { at: [x, 0.395, z], rot: [0.1, a, 0.2], rough: 0.6 });
    b.add(cylinder(0.062, 0.036, { segments: 20, round: 0.012 }), 0xdb9a78, { at: [x, 0.396, z], rot: [0.1, a, 0.2], rough: 0.6 });
  }
  for (const [x, yaw] of [[-0.21, 0.42], [-0.1, 0.2]]) b.box(0.19, 0.26, 0.014, 0x2f4a3c, { at: [x, 0.34, -0.25], rot: [-0.2, yaw, 0.06], r: 0.005, rough: 0.7 });
  for (let i = 0; i < 12; i++) b.add(torus(0.017, 0.007, { segments: 10, sides: 6 }), P.leafLight, { at: [-0.02 + (rnd() - 0.5) * 0.22, 0.412, 0.02 + (rnd() - 0.5) * 0.2], rot: [1.4 + rnd() * 0.4, rnd() * 3, 0] });
  for (const o of [0, 0.055]) b.add(tube([[-0.5, 0.455, 0.02 + o], [0.52, 0.47, 0.3 + o * 0.5]], 0.014, { segments: 2 }), RED, { rough: 0.4 });
}

function fruitBasket(b) {
  basket(b, 0.44, 0.26, 0.05);
  b.add(torus(0.45, 0.03, { arc: Math.PI, segments: 34, sides: 10 }), 0xd6a269, { at: [0, 0.24, 0], scale: [1, 1.28, 1], rot: [0, Math.PI / 4, 0], texture: FABRIC, rough: 1 });
  const apple = (at, color) => b.group({ at, rot: [0.2, at[0] * 8, 0.12] }, () => {
    b.add(lathe([[0, 0.02], [0.075, 0], [0.14, 0.12], [0.1, 0.23], [0.02, 0.2]], 28, 0.06), color, { rough: 0.3, bottom: 0xf0a04a });
    b.add(tube([[0, 0.19, 0], [0.012, 0.28, 0]], 0.01, { segments: 3, sides: 6 }), P.woodDeep);
    b.add(leaf(0.1, 0.055, { bend: 0.4 }), P.leaf, { at: [0.01, 0.25, 0], rot: [-0.2, 1, 0] });
  });
  apple([0.2, 0.24, 0.17], RED);
  apple([-0.06, 0.27, 0.25], 0xd9594a);
  apple([0.03, 0.4, -0.02], RED);
  for (const [x, y, z] of [[0.28, 0.32, -0.1], [-0.22, 0.32, -0.16]]) {
    b.add(ellipsoid(0.13, 0.122, 0.13, 24), 0xf7a23c, { at: [x, y, z], rough: 0.6 });
    b.add(ellipsoid(0.017, 0.01, 0.017, 8), P.leafDark, { at: [x + 0.02, y + 0.12, z + 0.02] });
  }
  b.add(lathe([[0, 0], [0.09, 0.01], [0.13, 0.1], [0.06, 0.24], [0.03, 0.3], [0, 0.3]], 26, 0.05), 0xc9cf62, { at: [0.09, 0.3, -0.24], rot: [-0.2, 0, -0.15], rough: 0.5 });
  // Bananas and grapes over the rim.
  for (let i = 0; i < 3; i++) {
    const o = i * 0.075;
    b.add(tube([[-0.44 + o, 0.5, -0.02], [-0.37 + o, 0.36, 0.08], [-0.27 + o * 0.9, 0.32, 0.22], [-0.17 + o * 0.8, 0.38, 0.34]], 0.052, { segments: 20, sides: 12 }), 0xffd65c, { rough: 0.5 });
    for (const at of [[-0.44 + o, 0.5, -0.02], [-0.17 + o * 0.8, 0.38, 0.34]]) b.add(ellipsoid(0.044, 0.044, 0.044, 12), 0xa9803a, { at, rough: 0.7 });
  }
  const rnd = seededRandom(9);
  for (let i = 0; i < 20; i++) {
    const t = i / 19;
    b.add(ellipsoid(0.048, 0.05, 0.048, 12), i % 3 ? 0x7d64b8 : 0x9179c8, { at: [0.36 + t * 0.07 + (rnd() - 0.5) * 0.12 * (1 - t), 0.37 - t * 0.24, 0.24 + (rnd() - 0.5) * 0.15 * (1 - t * 0.7)], rough: 0.35 });
  }
}

// ---- Decoration ------------------------------------------------------------------------

function flowerBasket(b) {
  basket(b, 0.42, 0.42, 0.07);
  b.add(torus(0.42, 0.034, { arc: Math.PI, segments: 36, sides: 10 }), 0xd6a269, { at: [0, 0.4, 0], rot: [0, Math.PI / 4, 0], scale: [1, 1.5, 1], texture: FABRIC, rough: 1 });
  b.add(cylinder(0.36, 0.04, { segments: 28, round: 0.01 }), P.soil, { at: [0, 0.38, 0], rough: 1 });
  const rnd = seededRandom(41);
  const colors = [0xff9fb0, 0xfff4ea, 0xffb48a, 0xf58ba0, 0xffc4d4, 0xffd062];
  b.swaying((x, y) => Math.max(0, y - 0.45) * 0.14, () => {
    for (let i = 0; i < 20; i++) {
      const a = i * 2.39996;
      b.add(leaf(0.3 + rnd() * 0.1, 0.16, { bend: 0.9 }), [P.leaf, P.leafDark, P.leafLight][i % 3], { at: [Math.sin(a) * 0.2, 0.44, Math.cos(a) * 0.2], rot: [-0.5 + rnd() * 0.3, a, 0] });
    }
    // Full blossoms: petals in three layers.
    for (let i = 0; i < 12; i++) {
      const t = Math.sqrt((i + 0.3) / 12);
      const a = i * 2.39996 + 0.4;
      const size = 0.92 + rnd() * 0.25;
      b.group({ at: [Math.sin(a) * t * 0.36, 0.78 - t * t * 0.24, Math.cos(a) * t * 0.36], rot: [t * 0.85, a, 0], scale: size }, () => {
        const color = colors[i % colors.length];
        for (const [n, r, y, tilt, w] of [[7, 0.092, 0, -0.35, 0.062], [6, 0.058, 0.028, -0.75, 0.052], [4, 0.026, 0.045, -1.1, 0.04]]) {
          for (let k = 0; k < n; k++) b.add(ellipsoid(w, 0.02, w * 1.15, 10), color, { at: ring(k, n, r, y, y * 9), rot: [tilt, (k / n) * TAU + y * 9, 0], rough: 0.8, glow: 0.12 });
        }
        b.add(ellipsoid(0.03, 0.028, 0.03, 10), 0xf4b73f, { at: [0, 0.062, 0], rough: 1 });
      });
    }
  });
  b.group({ at: [0.31, 0.32, 0.31], rot: [0, Math.PI / 4, 0] }, () => {
    for (const s of [-1, 1]) {
      b.add(torus(0.08, 0.026, { segments: 20, sides: 8 }), P.blue, { at: [s * 0.09, 0.02, 0.02], rot: [0, 0, s * 0.3], scale: [1.15, 0.75, 1.6], texture: FABRIC, rough: 0.8 });
      b.box(0.065, 0.22, 0.025, P.blue, { at: [s * 0.06, -0.22, 0.02], rot: [0, 0, s * 0.28], r: 0.01, texture: FABRIC, rough: 0.8 });
    }
    b.add(ellipsoid(0.04, 0.04, 0.04, 12), P.blueLight, { at: [0, 0.01, 0.04], texture: FABRIC });
  });
}

function wreath(b) {
  const rnd = seededRandom(77);
  b.add(torus(0.5, 0.1, { segments: 40, sides: 10 }), 0x3a7a48, { at: [0, 0, 0.12], rough: 1 });
  const greens = [0x4d9a55, 0x3f8a4c, 0x5aa85c, 0x7bb56a];
  for (let i = 0; i < 84; i++) {
    const a = i * 0.2244 + rnd() * 0.1;
    const side = (i % 3) - 1;
    b.group({ at: [Math.sin(a) * (0.5 + side * 0.06), Math.cos(a) * (0.5 + side * 0.06), 0.17 + (side ? 0 : 0.05)], rot: [0, 0, -a + Math.PI / 2 + side * 0.75 + (rnd() - 0.5) * 0.3] }, () => {
      b.add(leaf(0.25, 0.12, { bend: 0.5 }), greens[Math.floor(rnd() * 4)], { rot: [-0.35, Math.PI / 2, 0], rough: 0.6 });
    });
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.35;
    if (Math.cos(a) < -0.82) continue;
    for (const [dx, dy] of [[0, 0], [0.065, 0.02], [0.02, 0.066]]) b.add(ellipsoid(0.04, 0.04, 0.04, 14), RED, { at: [Math.sin(a) * 0.5 + dx, Math.cos(a) * 0.5 + dy, 0.31], rough: 0.25 });
  }
  for (let i = 0; i < 12; i++) b.add(ellipsoid(0.024, 0.024, 0.024, 8), 0xffe2a0, { at: [Math.sin(i * 0.5236 + 0.1) * (0.5 + (i % 2 ? 0.1 : -0.1)), Math.cos(i * 0.5236 + 0.1) * (0.5 + (i % 2 ? 0.1 : -0.1)), 0.3], glow: 2 });
  b.group({ at: [0, -0.48, 0.34] }, () => {
    for (const s of [-1, 1]) {
      b.add(torus(0.12, 0.042, { segments: 24, sides: 10 }), P.blue, { at: [s * 0.14, 0.03, 0], rot: [0, 0, s * 0.35], scale: [1.15, 0.72, 1.5], texture: FABRIC, rough: 0.8 });
      b.box(0.11, 0.34, 0.035, P.blue, { at: [s * 0.1, -0.34, 0], rot: [0, 0, s * 0.3], r: 0.014, texture: FABRIC, rough: 0.8 });
    }
    b.add(ellipsoid(0.062, 0.062, 0.06, 14), P.blueLight, { at: [0, 0.02, 0.03], texture: FABRIC });
  });
}

function pumpkin(b) {
  // Ribs all around, with a carved face that glows.
  const g = ellipsoid(1, 1, 1, 80, { exact: true });
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const rib = Math.pow(Math.abs(Math.cos(Math.atan2(x, z) * 5)), 0.55);
    const level = Math.hypot(x, z);
    const k = 0.9 + 0.1 * rib * Math.min(1, level * 1.6);
    p.setXYZ(i, x * k * 0.52, 0.38 + y * 0.38 * (0.9 + 0.1 * rib) - 0.11 * Math.max(0, 1 - level * 2.6) * Math.sign(y), z * k * 0.52);
  }
  g.computeVertexNormals();
  b.add(g, 0xf39a45, { rough: 0.5, bottom: 0xdb7431 });
  b.add(tube([[0, 0.6, 0], [0.015, 0.76, 0], [0.07, 0.86, 0.02], [0.13, 0.88, 0.03]], 0.05, { segments: 14, sides: 9 }), 0x7f9a4e, { rough: 0.8 });
  b.add(leaf(0.3, 0.24, { bend: 0.7 }), P.leaf, { at: [-0.03, 0.72, 0.02], rot: [0.1, -1.1, 0] });
  b.add(tube([[0.03, 0.7, 0.03], [0.17, 0.78, 0.1], [0.24, 0.69, 0.18], [0.32, 0.74, 0.16]], 0.013, { segments: 24, sides: 6 }), P.leafDark);
  const glow = { glow: 0.9 };
  const carve = (points, x, y, yaw) => b.group({ at: [Math.sin(yaw) * 0.494, y, Math.cos(yaw) * 0.494], rot: [x, yaw, 0] }, () => {
    b.add(slab(points.map(([u, v]) => [u * 1.24, v * 1.24]), 0.03, 0.01), 0xb8551f);
    b.add(slab(points, 0.045, 0.01), 0xffb83c, glow);
  });
  for (const s of [-1, 1]) carve([[-0.075, -0.055], [0.075, -0.055], [0.02 * s, 0.085]], -0.16, 0.48, s * 0.36);
  carve([[-0.035, -0.02], [0.035, -0.02], [0, 0.04]], 0, 0.385, 0);
  for (let i = -2; i <= 2; i++) {
    const y = 0.225 + Math.abs(i) * 0.02;
    carve(i % 2 ? [[-0.05, -0.02], [0.05, -0.02], [0.05, 0.028], [-0.05, 0.028]] : [[-0.05, -0.045], [0.05, -0.045], [0.05, 0.028], [-0.05, 0.028]], 0.2, y, i * 0.2);
  }
}

function skateboard(b) {
  // Deck with raised ends, drawn from the side.
  const deck = (thickness, width, lift, color, extra) => {
    const g = cushion(1.84, thickness, width, 26, 7);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      p.setY(i, p.getY(i) * 1.0 + Math.pow(Math.max(0, (Math.abs(x) - 0.56) / 0.36), 1.6) * 0.15);
      if (Math.abs(x) > 0.62) p.setZ(i, p.getZ(i) * Math.sqrt(Math.max(0.02, 1 - ((Math.abs(x) - 0.62) / 0.34) ** 2)));
    }
    g.computeVertexNormals();
    b.add(g, color, { at: [0, lift, 0], ...extra });
  };
  deck(0.075, 0.54, 0.21, P.woodLight, wood({}));
  deck(0.05, 0.5, 0.25, P.blue, { rough: 0.95, texture: FABRIC });
  b.add(ellipsoid(0.13, 0.012, 0.11, 22), P.cream, { at: [0, 0.3, 0.02], rough: 0.9 });
  for (const [x, z] of [[-0.14, -0.1], [-0.05, -0.16], [0.05, -0.16], [0.14, -0.1]]) b.add(ellipsoid(0.04, 0.012, 0.05, 14), P.cream, { at: [x, 0.3, z], rough: 0.9 });
  for (const s of [-1, 1]) {
    b.box(0.2, 0.05, 0.24, STEEL, { at: [s * 0.5, 0.175, 0], r: 0.018, seg: 2, rough: 0.3 });
    b.add(cylinder(0.028, 0.5, { segments: 14 }), STEEL, { at: [s * 0.5, 0.115, -0.25], rot: flat, rough: 0.3 });
    for (const z of [-0.23, 0.23]) {
      b.add(cylinder(0.105, 0.12, { segments: 28, round: 0.035 }), MUSTARD, { at: [s * 0.5, 0.105, z - 0.06], rot: flat, rough: 0.5 });
      b.add(cylinder(0.045, 0.13, { segments: 18, round: 0.01 }), P.white, { at: [s * 0.5, 0.105, z - 0.065], rot: flat, rough: 0.35 });
    }
    for (const [dx, dz] of [[-0.06, -0.07], [0.06, -0.07], [-0.06, 0.07], [0.06, 0.07]]) b.add(ellipsoid(0.013, 0.006, 0.013, 8), STEEL, { at: [s * 0.5 + dx, 0.303, dz], rough: 0.3 });
  }
}

// ---- Plush toys and figures ---------------------------------------------------------------

const eyes = (b, x, y, z, size = 1) => {
  for (const s of [-1, 1]) {
    b.add(ellipsoid(0.034 * size, 0.042 * size, 0.025 * size, 14), INK, { at: [s * x, y, z], rough: 0.18 });
    b.add(ellipsoid(0.01 * size, 0.011 * size, 0.008 * size, 8), P.white, { at: [s * x + 0.011 * size, y + 0.015 * size, z + 0.022 * size], glow: 0.5 });
  }
};
const blush = (b, x, y, z, yaw) => {
  for (const s of [-1, 1]) b.add(ellipsoid(0.045, 0.028, 0.012, 12), 0xf5b3a8, { at: [s * x, y, z], rot: [0, s * yaw, 0], rough: 1 });
};

function scarf(b, y, radius, colors) {
  b.add(torus(radius, 0.075, { segments: 34, sides: 12 }), colors[0], { at: [0, y, 0], rot: flat, scale: [1, 1, 0.85], texture: TEXTURE.knit, rough: 1 });
  b.group({ at: [radius * 0.62, y - 0.02, radius * 0.82], rot: [-0.12, 0.5, 0.1] }, () => {
    for (let i = 0; i < 5; i++) b.box(0.17, 0.075, 0.06, colors[i % 2], { at: [0, -0.07 - i * 0.07, 0], r: 0.022, seg: 2, texture: FABRIC, rough: 1 });
    for (let i = 0; i < 4; i++) b.box(0.024, 0.07, 0.024, colors[0], { at: [-0.06 + i * 0.04, -0.41, 0], r: 0.01 });
  });
}

function snowman(b) {
  const snow = { ...plush, bottom: 0xe3e8f8 };
  const field = sdf.union(0.06, sdf.ellipsoid([0, 0.4, 0], [0.5, 0.42, 0.48]), sdf.ellipsoid([0, 1.06, 0], [0.37, 0.35, 0.36]));
  b.add(meshField(field, [[-0.58, -0.08, -0.56], [0.58, 1.48, 0.56]], 0.04), P.white, snow);
  scarf(b, 0.79, 0.29, [RED, P.cream]);
  eyes(b, 0.125, 1.13, 0.325);
  blush(b, 0.215, 1.02, 0.292, 0.6);
  b.add(lathe([[0, 0], [0.052, 0], [0.012, 0.23], [0, 0.24]], 18, 0.02), 0xf39a45, { at: [0, 1.05, 0.34], rot: [Math.PI / 2, 0, 0], rough: 0.7, texture: FABRIC });
  for (let i = 0; i < 5; i++) b.add(ellipsoid(0.013, 0.013, 0.01, 8), INK, { at: [(i - 2) * 0.044, 0.945 + Math.abs(i - 2) ** 2 * 0.008, 0.342 - Math.abs(i - 2) * 0.004] });
  for (const y of [0.6, 0.42]) b.add(cylinder(0.045, 0.03, { segments: 18, round: 0.012 }), P.blue, { at: [0, y, y > 0.5 ? 0.415 : 0.475], rot: flat, rough: 0.5 });
  for (const s of [-1, 1]) {
    const hand = [s * 0.76, 0.86, 0.12];
    b.add(tube([[s * 0.42, 0.56, 0.05], [s * 0.6, 0.72, 0.1], hand], 0.03, { segments: 10, sides: 8 }), P.woodDeep, { rough: 0.9 });
    for (const [dx, dy] of [[0.07, 0.09], [0.12, 0.01]]) b.add(tube([hand, [hand[0] + s * dx, hand[1] + dy, 0.14]], 0.02, { segments: 2, sides: 7 }), P.woodDeep, { rough: 0.9 });
  }
  b.group({ at: [0.05, 1.33, -0.02], rot: [-0.08, 0, -0.14] }, () => {
    const felt = { texture: FABRIC, rough: 1 };
    b.add(cylinder(0.37, 0.05, { segments: 40, round: 0.022 }), P.navy, felt);
    b.add(lathe([[0, 0], [0.235, 0], [0.25, 0.36], [0, 0.37]], 40, 0.05), P.navy, { at: [0, 0.03, 0], ...felt });
    b.add(cylinder(0.248, 0.085, { segments: 40, round: 0.015 }), P.blueLight, { at: [0, 0.05, 0], ...felt });
  });
}

function nutcracker(b) {
  const paint = { rough: 0.45 };
  b.box(0.66, 0.12, 0.56, P.woodDark, wood({ r: 0.045, seg: 3 }));
  for (const s of [-1, 1]) {
    b.box(0.17, 0.2, 0.26, INK, { at: [s * 0.11, 0.11, 0.035], r: 0.055, seg: 3, rough: 0.3 });
    b.add(cylinder(0.088, 0.42, { segments: 22, round: 0.02 }), P.white, { at: [s * 0.11, 0.26, 0], ...paint });
    // Arms with a golden epaulette and a mitten.
    b.add(cylinder(0.074, 0.44, { segments: 20, round: 0.03 }), RED, { at: [s * 0.295, 0.67, 0.01], rot: [0, 0, s * 0.08], ...paint });
    b.add(cylinder(0.08, 0.06, { segments: 20, round: 0.015 }), MUSTARD, { at: [s * 0.292, 0.7, 0.01], rot: [0, 0, s * 0.08], ...paint });
    b.add(ellipsoid(0.076, 0.08, 0.076, 16), 0xf6cfae, { at: [s * 0.302, 0.64, 0.015], ...paint });
    b.add(ellipsoid(0.115, 0.06, 0.12, 20), MUSTARD, { at: [s * 0.262, 1.12, 0.01], rough: 0.3 });
  }
  b.add(lathe([[0, 0], [0.235, 0], [0.2, 0.2], [0.225, 0.48], [0.1, 0.55], [0, 0.55]], 34, 0.05), RED, { at: [0, 0.62, 0], ...paint, bottom: 0xc9553f });
  b.add(cylinder(0.215, 0.07, { segments: 34, round: 0.015 }), INK, { at: [0, 0.78, 0], rough: 0.35 });
  b.box(0.1, 0.09, 0.03, MUSTARD, { at: [0, 0.77, 0.215], r: 0.014, seg: 2, rough: 0.25 });
  for (const y of [0.91, 1.0, 1.09]) for (const s of [-1, 1]) b.add(ellipsoid(0.02, 0.02, 0.015, 10), MUSTARD, { at: [s * 0.075, y, 0.2], rough: 0.25 });
  // Head: fluffy hair and beard, a big moustache and the tall hat.
  b.add(lathe([[0, 0], [0.17, 0], [0.185, 0.16], [0.17, 0.34], [0, 0.34]], 32, 0.05), 0xf6cfae, { at: [0, 1.16, 0], ...paint });
  for (const s of [-1, 1]) {
    for (const [y, r] of [[1.4, 0.075], [1.3, 0.085], [1.2, 0.07]]) b.add(ellipsoid(r, r, r * 1.1, 14), P.white, { at: [s * 0.185, y, -0.02], ...plush });
    b.add(ellipsoid(0.075, 0.03, 0.03, 14), P.white, { at: [s * 0.058, 1.292, 0.185], rot: [0, 0, s * 0.3], ...plush });
    b.box(0.06, 0.018, 0.016, P.white, { at: [s * 0.075, 1.435, 0.172], rot: [0, 0, s * -0.22], r: 0.007 });
  }
  b.add(ellipsoid(0.075, 0.1, 0.05, 16), P.white, { at: [0, 1.185, 0.165], ...plush });
  eyes(b, 0.075, 1.385, 0.168, 0.62);
  blush(b, 0.12, 1.33, 0.15, 0.6);
  b.add(ellipsoid(0.03, 0.03, 0.034, 12), 0xeeab88, { at: [0, 1.335, 0.195], ...paint });
  b.add(lathe([[0, 0], [0.195, 0], [0.215, 0.36], [0.19, 0.42], [0, 0.42]], 36, 0.05), P.navy, { at: [0, 1.48, 0], ...paint });
  b.add(cylinder(0.2, 0.06, { segments: 36, round: 0.02 }), MUSTARD, { at: [0, 1.47, 0], rough: 0.3 });
  b.box(0.2, 0.03, 0.1, INK, { at: [0, 1.475, 0.2], rot: [0.25, 0, 0], r: 0.013, seg: 2, rough: 0.3 });
  b.add(ellipsoid(0.055, 0.055, 0.025, 16), MUSTARD, { at: [0, 1.68, 0.205], rough: 0.25 });
  b.add(ellipsoid(0.035, 0.11, 0.035, 14), RED, { at: [0, 1.96, 0.1], ...plush });
}

function penguin(b) {
  const dark = 0x4a5c94;
  const belly = sdf.ellipsoid([0, 0.4, 0.13], [0.31, 0.36, 0.31]);
  const cheeks = sdf.union(0.02, sdf.ellipsoid([-0.11, 0.89, 0.2], [0.15, 0.17, 0.14]), sdf.ellipsoid([0.11, 0.89, 0.2], [0.15, 0.17, 0.14]));
  const field = sdf.union(0.08,
    sdf.ellipsoid([0, 0.42, 0], [0.42, 0.44, 0.37]), sdf.ellipsoid([0, 0.88, 0], [0.34, 0.31, 0.31]),
    sdf.capsule([-0.36, 0.62, 0], [-0.52, 0.28, 0.08], 0.075, 0.06), sdf.capsule([0.36, 0.62, 0], [0.52, 0.28, 0.08], 0.075, 0.06), belly, cheeks);
  b.add(meshField(field, [[-0.66, -0.08, -0.46], [0.66, 1.28, 0.54]], 0.032), dark, {
    ...plush, paint: (x, y, z) => (belly(x, y, z) < 0.022 || cheeks(x, y, z) < 0.02 ? 0xfdf6ea : null),
  });
  for (const s of [-1, 1]) b.add(ellipsoid(0.15, 0.055, 0.19, 18), 0xf7a94a, { at: [s * 0.18, 0.05, 0.3], rot: [0, s * 0.25, 0], ...plush });
  b.add(ellipsoid(0.075, 0.045, 0.085, 16), 0xf7a94a, { at: [0, 0.845, 0.345], texture: FABRIC, rough: 0.8 });
  eyes(b, 0.125, 0.93, 0.325, 0.95);
  blush(b, 0.205, 0.83, 0.3, 0.6);
  scarf(b, 0.64, 0.27, [RED, P.cream]);
  for (const [x, a] of [[-0.03, 0.4], [0.03, -0.35]]) b.add(ellipsoid(0.022, 0.07, 0.022, 10), dark, { at: [x, 1.2, 0], rot: [0, 0, a], ...plush });
}

function fox(b) {
  const orange = 0xee8c48;
  const cream = 0xfdeeda;
  const chest = sdf.ellipsoid([0, 0.4, 0.2], [0.2, 0.26, 0.19]);
  const muzzle = sdf.union(0.03, sdf.ellipsoid([0, 0.84, 0.31], [0.13, 0.09, 0.15]), sdf.ellipsoid([-0.17, 0.83, 0.17], [0.15, 0.11, 0.13]), sdf.ellipsoid([0.17, 0.83, 0.17], [0.15, 0.11, 0.13]));
  const tip = sdf.ellipsoid([0.62, 0.66, -0.13], [0.13, 0.17, 0.13]);
  const field = sdf.union(0.07,
    sdf.ellipsoid([0, 0.36, 0], [0.31, 0.36, 0.29]), sdf.ellipsoid([0, 0.92, 0.04], [0.35, 0.29, 0.29]),
    sdf.capsule([-0.23, 1.08, 0.0], [-0.27, 1.32, -0.02], 0.115, 0.035), sdf.capsule([0.23, 1.08, 0.0], [0.27, 1.32, -0.02], 0.115, 0.035),
    sdf.capsule([-0.13, 0.42, 0.18], [-0.14, 0.09, 0.27], 0.09), sdf.capsule([0.13, 0.42, 0.18], [0.14, 0.09, 0.27], 0.09),
    sdf.ellipsoid([-0.25, 0.14, 0.08], [0.15, 0.15, 0.22]), sdf.ellipsoid([0.25, 0.14, 0.08], [0.15, 0.15, 0.22]),
    sdf.capsule([0.18, 0.14, -0.2], [0.5, 0.25, -0.2], 0.09, 0.16), sdf.capsule([0.5, 0.25, -0.2], [0.61, 0.58, -0.14], 0.16, 0.14),
    chest, muzzle, tip);
  b.add(meshField(field, [[-0.56, -0.08, -0.5], [0.86, 1.44, 0.56]], 0.032), orange, {
    ...plush,
    paint: (x, y, z) => {
      if (muzzle(x, y, z) < 0.018 || chest(x, y, z) < 0.014 || tip(x, y, z) < 0.02) return cream;
      if (z > 0.06 && y > 1.12 && Math.abs(Math.abs(x) - 0.25) < 0.05) return 0xf7c9a8;
      return (y < 0.13 && z > 0.17 && Math.abs(x) < 0.25) || (y > 1.3 && x < 0.5) ? 0x7a4636 : null;
    },
  });
  eyes(b, 0.145, 0.965, 0.312, 0.95);
  b.add(ellipsoid(0.045, 0.034, 0.034, 14), INK, { at: [0, 0.875, 0.455], rough: 0.25 });
  blush(b, 0.225, 0.85, 0.292, 0.6);
  b.add(torus(0.235, 0.04, { segments: 30, sides: 10 }), P.blue, { at: [0, 0.655, 0.04], rot: flat, texture: FABRIC, rough: 0.8 });
  b.add(ellipsoid(0.05, 0.05, 0.05, 16), 0xffcf62, { at: [0, 0.6, 0.29], rough: 0.25 });
}

export const TREATS_BUILDERS = {
  coffeemachine: coffeeMachine, donuts, pancakes, ramen, fruitbasket: fruitBasket, flowerbasket: flowerBasket, wreath, pumpkin,
  skateboard, snowman, nutcracker, penguin, fox,
};

export const TREATS_LIGHTS = {
  pumpkin: { at: [0, 0.5, 1.15], color: 0xff9440, power: 2.4, reach: 4, halo: [0, 0.4, 0.3, 1.4], flicker: true },
};
