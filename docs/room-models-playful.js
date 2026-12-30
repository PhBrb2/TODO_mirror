// Third collection of items: things that do something when they are tapped. The
// moving parts are built here as well and brought to life in
// room-animations-playful.js, room-birds.js, room-ivy.js and room-vacuum.js.
import {
  TEXTURE, ModelBuilder, cushion, cylinder, ellipsoid, lathe, leaf, meshField, sdf, seededRandom, torus, tube,
} from "./room-geometry.js";
import { slab } from "./room-models-cozy.js";
import { FABRIC, PALETTE as P, TAU, foliage, wood } from "./room-parts.js";

const RED = 0xe2705a;
const MUSTARD = 0xf2c263;
const SAGE = 0x9cc49a;
const ROSE = 0xeda9a0;
const INK = 0x4a3029;
const SNOW = 0xf6f8ff;
const WATER = 0x7cc7ee;
const STONE = { texture: TEXTURE.clay, rough: 0.8 };
const flat = [Math.PI / 2, 0, 0];

// ---- Record player -------------------------------------------------------------

export const TURNTABLE = { platter: [-0.62, 1.3, 0.02], arm: [-0.12, 1.36, -0.26], top: 1.28 };

function recordPlayer(b) {
  // Sideboard with records inside.
  for (const x of [-1.3, 1.3]) for (const z of [-0.36, 0.36]) b.add(cylinder(0.05, 0.36, { top: 0.075 }), P.woodDark, wood({ at: [x, 0, z] }));
  b.box(3, 0.12, 1.06, P.wood, wood({ at: [0, 0.32, 0], r: 0.05, seg: 2 }));
  b.box(3, 0.12, 1.06, P.woodLight, wood({ at: [0, 1.0, 0], r: 0.05, seg: 2 }));
  b.box(2.9, 0.66, 0.08, P.woodDark, wood({ at: [0, 0.38, -0.47] }));
  for (const x of [-1.44, 0, 1.44]) b.box(0.12, 0.64, 1.0, P.wood, wood({ at: [x, 0.4, 0], bottom: P.woodDark }));
  const colors = [P.blue, ROSE, MUSTARD, P.navy, SAGE, P.cream, RED, P.blueLight];
  const rnd = seededRandom(14);
  for (let i = 0; i < 17; i++) {
    b.box(0.055, 0.53, 0.72, colors[Math.floor(rnd() * colors.length)], { at: [-1.3 + i * 0.066, 0.44, 0.04 + rnd() * 0.06], rot: [0, 0, i > 14 ? 0.12 : 0], r: 0.012, rough: 0.8 });
  }
  b.box(1.2, 0.5, 0.08, P.woodLight, wood({ at: [0.72, 0.47, 0.44], r: 0.03 }));
  b.add(ellipsoid(0.055, 0.055, 0.055, 12), P.brass, { at: [0.26, 0.72, 0.51], rough: 0.3 });
  // The player itself.
  b.box(1.3, 0.17, 0.94, P.blue, { at: [-0.62, 1.12, 0], r: 0.06, seg: 3, rough: 0.45, bottom: P.blueDeep });
  b.box(1.22, 0.02, 0.86, P.cream, { at: [-0.62, 1.28, 0], r: 0.01, rough: 0.5 });
  b.add(cylinder(0.41, 0.03, { segments: 40, round: 0.01 }), 0xc9ccd8, { at: [-0.62, 1.29, 0.02], rough: 0.3 });
  b.add(cylinder(0.075, 0.07, { segments: 18, round: 0.02 }), P.brass, { at: TURNTABLE.arm.map((v, i) => (i === 1 ? 1.29 : v)), rough: 0.3 });
  for (const z of [0.2, 0.33]) b.add(cylinder(0.045, 0.045, { segments: 14, round: 0.01 }), RED, { at: [-0.1, 1.29, z], rough: 0.3 });
}

// Turns around its middle. The label is lopsided, so that one sees it spin.
export function buildRecord(b) {
  b.add(cylinder(0.385, 0.022, { segments: 48, round: 0.008 }), 0x2a2a38, {
    rough: 0.28,
    paint: (x, y, z) => (Math.abs(Math.atan2(z, x)) < 0.22 || Math.abs(Math.atan2(z, x)) > 2.92 ? 0x565a78 : null),
  });
  for (const r of [0.2, 0.27, 0.33]) b.add(torus(r, 0.004, { segments: 44, sides: 5 }), 0x4a4d66, { at: [0, 0.023, 0], rot: flat, rough: 0.3 });
  b.add(cylinder(0.135, 0.012, { segments: 30, round: 0.004 }), 0xff8f6b, { at: [0, 0.018, 0], rough: 0.6 });
  b.add(ellipsoid(0.045, 0.006, 0.045, 14), P.cream, { at: [0.07, 0.031, 0] });
  b.add(cylinder(0.014, 0.05, { segments: 10, round: 0.004 }), P.brass, { at: [0, 0.02, 0], rough: 0.3 });
}

// Hinged at its origin, reaching towards +z.
export function buildTonearm(b) {
  b.add(tube([[0, 0.02, -0.1], [0, 0.02, 0.3], [-0.03, 0.01, 0.42]], 0.016, { segments: 14 }), 0xd9dbe6, { rough: 0.25 });
  b.add(cylinder(0.035, 0.07, { segments: 12, round: 0.01 }), P.charcoal, { at: [0, 0.02, -0.14], rot: flat, rough: 0.4 });
  b.box(0.05, 0.035, 0.09, P.charcoal, { at: [-0.035, -0.012, 0.44], rot: [0, -0.2, 0], r: 0.01, rough: 0.4 });
}

// ---- Snow globe ----------------------------------------------------------------

export const GLOBE = { center: [0, 0.8, 0], radius: 0.52, ground: 0.56 };

function snowGlobe(b) {
  b.add(lathe([[0, 0], [0.5, 0], [0.5, 0.1], [0.42, 0.18], [0.4, 0.34], [0, 0.34]], 44, 0.04), P.wood, wood({}));
  b.add(torus(0.41, 0.03, { segments: 40 }), P.brass, { at: [0, 0.34, 0], rot: flat, rough: 0.3 });
  b.box(0.36, 0.11, 0.03, P.brass, { at: [0, 0.08, 0.485], r: 0.012, rough: 0.35 });
}

// What is inside the glass; everything stands on GLOBE.ground.
export function buildGlobeScene(b) {
  const [cx, cy, cz] = GLOBE.center;
  const ground = GLOBE.ground - cy;
  // A cap of snow that fills the bottom of the ball.
  const r = GLOBE.radius * 0.96;
  const edge = Math.sqrt(r * r - ground * ground);
  b.add(lathe([[0, -r], [r * 0.55, -r * 0.83], [edge, ground], [0, ground + 0.05]], 40, 0.03), SNOW, { at: [cx, cy, cz], rough: 0.95 });
  b.group({ at: [cx, GLOBE.ground, cz] }, () => {
    for (const [x, z, h] of [[-0.26, -0.08, 0.4], [-0.13, -0.25, 0.5], [0.29, -0.13, 0.36], [0.2, 0.22, 0.2]]) {
      b.add(cylinder(0.022, 0.12, { segments: 8 }), P.woodDark, { at: [x, 0, z] });
      for (let k = 0; k < 3; k++) {
        const w = h * (0.3 - k * 0.065);
        b.add(lathe([[0, 0], [w, 0.01], [0, h * 0.42]], 16, 0.012), k % 2 ? 0x4c9a72 : 0x3f8a66, { at: [x, 0.06 + k * h * 0.23, z], rough: 0.8, paint: (px, py) => (py > h * 0.26 ? SNOW : null) });
      }
    }
    b.group({ at: [0.05, 0.02, 0.02], rot: [0, 0.5, 0] }, () => {
      b.box(0.25, 0.17, 0.2, RED, { r: 0.012, rough: 0.7 });
      b.add(slab([[-0.125, 0], [0.125, 0], [0, 0.13]], 0.2, 0.006), RED, { at: [0, 0.165, 0] });
      for (const s of [-1, 1]) b.box(0.205, 0.035, 0.26, SNOW, { at: [s * 0.078, 0.205, 0], rot: [0, 0, s * -0.8], r: 0.015, rough: 0.95 });
      b.box(0.05, 0.1, 0.05, P.woodDeep, { at: [0.075, 0.24, -0.03], r: 0.008 });
      b.box(0.06, 0.1, 0.012, P.woodDeep, { at: [-0.05, 0.005, 0.1], r: 0.005 });
      b.box(0.065, 0.065, 0.012, 0xffd67a, { at: [0.06, 0.06, 0.1], r: 0.005, glow: 1.6 });
      b.box(0.012, 0.065, 0.065, 0xffd67a, { at: [0.125, 0.06, 0], r: 0.005, glow: 1.6 });
    });
    // Snowman.
    for (const [y, s] of [[0.05, 0.06], [0.135, 0.042], [0.195, 0.03]]) b.add(ellipsoid(s, s, s, 14), SNOW, { at: [-0.13, y, 0.22], rough: 0.95 });
    b.add(cylinder(0.008, 0.035, { top: 0.001, segments: 6, round: 0.001 }), 0xff8a3a, { at: [-0.12, 0.195, 0.247], rot: [Math.PI / 2, 0.4, 0] });
    b.add(cylinder(0.024, 0.035, { segments: 12, round: 0.004 }), P.navy, { at: [-0.13, 0.217, 0.22] });
  });
}

export const buildSnowflake = (b) => b.add(ellipsoid(1, 1, 1, 6), 0xffffff);

// ---- Cuckoo clock ----------------------------------------------------------------

export const CUCKOO = { dial: [0, 0.0, 0.4], door: [0, 0.5, 0.36], pendulum: [0, -0.34, 0.2], weights: [[-0.24, -0.82], [0.26, -1.0]] };

function cuckooClock(b) {
  const house = 0xc98a50;
  b.add(slab([[-0.5, -0.42], [0.5, -0.42], [0.5, 0.42], [0, 0.96], [-0.5, 0.42]], 0.36, 0.03), house, wood({ at: [0, 0, 0.19] }));
  for (const s of [-1, 1]) {
    b.box(0.96, 0.09, 0.58, P.blue, { at: [s * 0.33, 0.67, 0.28], rot: [0, 0, s * -0.83], r: 0.03, seg: 2, rough: 0.6 });
    // Shingles along the front edge.
    for (let i = 0; i < 6; i++) b.add(ellipsoid(0.075, 0.06, 0.03, 12), i % 2 ? P.blueLight : P.bluePale, { at: [s * (0.08 + i * 0.115), 0.985 - i * 0.126, 0.575], rough: 0.7 });
  }
  b.box(1.12, 0.09, 0.46, P.woodDark, wood({ at: [0, -0.5, 0.22], r: 0.03, seg: 2 }));
  // Dial.
  b.add(cylinder(0.31, 0.04, { segments: 40, round: 0.015 }), P.woodDark, wood({ at: [0, 0, 0.365], rot: flat }));
  b.add(cylinder(0.265, 0.02, { segments: 40, round: 0.006 }), P.cream, { at: [0, 0, 0.395], rot: flat });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    b.box(0.022, i % 3 ? 0.035 : 0.065, 0.01, P.woodDeep, { at: [Math.sin(a) * 0.215, Math.cos(a) * 0.215 - 0.02, 0.418], r: 0.004 });
  }
  // The dark room behind the little door.
  b.add(cylinder(0.17, 0.02, { segments: 28, round: 0.004 }), 0x4a2a20, { at: [0, 0.5, 0.36], rot: flat });
  b.add(torus(0.18, 0.026, { segments: 32 }), P.woodDark, { at: [0, 0.5, 0.375], rough: 0.6 });
  // Carved leaves and berries.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) b.add(leaf(0.27, 0.15, { bend: 0.3 }), i % 2 ? P.leaf : P.leafDark, { at: [s * (0.36 + (i % 2) * 0.07), -0.33 + i * 0.17, 0.37], rot: [-0.7 - (i % 2) * 0.3, s * (0.4 + i * 0.45), 0] });
    for (let i = 0; i < 2; i++) b.add(ellipsoid(0.035, 0.035, 0.035, 10), RED, { at: [s * (0.4 + i * 0.05), -0.33 + i * 0.06, 0.42], rough: 0.4 });
  }
  // Chains with pine cones.
  for (const [x, y] of CUCKOO.weights) {
    for (let k = 0; k < Math.floor((-0.5 - y) / 0.05); k++) b.add(torus(0.014, 0.005, { segments: 8, sides: 5 }), P.brass, { at: [x, -0.53 - k * 0.05, 0.22], rot: [0, k % 2 ? Math.PI / 2 : 0, 0], rough: 0.3 });
    b.add(ellipsoid(0.065, 0.13, 0.065, 16), P.woodDeep, { at: [x, y - 0.1, 0.22], rough: 0.7 });
    for (let k = 0; k < 3; k++) b.add(torus(0.05 + (k === 1 ? 0.013 : 0), 0.014, { segments: 14, sides: 6 }), P.woodDark, { at: [x, y - 0.16 + k * 0.06, 0.22], rot: flat, rough: 0.7 });
  }
}

// Door leaf, hinged at its left edge.
export function buildCuckooDoor(b) {
  b.add(cylinder(0.155, 0.025, { segments: 26, round: 0.008 }), P.woodLight, { at: [0.155, 0, 0], rot: flat, rough: 0.6 });
  b.add(ellipsoid(0.02, 0.02, 0.02, 10), P.brass, { at: [0.26, 0, 0.03], rough: 0.3 });
  // A heart in the middle.
  for (const s of [-1, 1]) b.add(ellipsoid(0.034, 0.045, 0.01, 12), RED, { at: [0.155 + s * 0.02, 0.005, 0.026], rot: [0, 0, s * 0.6] });
}

export function buildPendulum(b) {
  b.box(0.022, 0.62, 0.015, P.woodDark, { at: [0, -0.62, 0], r: 0.005 });
  b.add(cylinder(0.1, 0.025, { segments: 26, round: 0.01 }), P.brass, { at: [0, -0.64, -0.012], rot: flat, rough: 0.25 });
  b.add(ellipsoid(0.03, 0.03, 0.012, 12), RED, { at: [0, -0.64, 0.02], rough: 0.4 });
}

export const buildCuckooHand = (length) => (b) => b.box(0.028, length, 0.012, P.navy, { at: [0, -0.03, 0], r: 0.005 });

// ---- Robot vacuum ------------------------------------------------------------------

export const VACUUM = { home: [0, 0, 0.16], radius: 0.47, top: 0.245 };

function vacuumDock(b) {
  b.box(0.98, 0.035, 0.86, P.bluePale, { at: [0, 0, 0.1], r: 0.015, rough: 0.5 });
  b.box(0.86, 0.72, 0.24, P.white, { at: [0, 0, -0.44], r: 0.1, seg: 3, rough: 0.4, bottom: 0xd6dcf0 });
  b.box(0.6, 0.2, 0.05, P.navy, { at: [0, 0.04, -0.33], r: 0.02, rough: 0.4 });
  for (const s of [-1, 1]) b.box(0.1, 0.05, 0.03, P.brass, { at: [s * 0.12, 0.1, -0.3], r: 0.01, rough: 0.3 });
  b.add(ellipsoid(0.03, 0.03, 0.015, 12), 0x7df0a5, { at: [0, 0.55, -0.32], glow: 1.6 });
}

// Drives towards +z.
export function buildVacuum(b) {
  const r = VACUUM.radius;
  b.add(cylinder(r - 0.02, 0.05, { segments: 48, round: 0.01 }), P.charcoal, { at: [0, 0.02, 0], rough: 0.6 });
  b.add(cylinder(r, 0.15, { segments: 52, round: 0.035 }), P.white, { at: [0, 0.055, 0], rough: 0.35, bottom: 0xdfe5f6 });
  b.add(cylinder(r + 0.005, 0.045, { segments: 52, round: 0.015 }), P.blue, { at: [0, 0.085, 0], rough: 0.4 });
  b.add(cylinder(0.36, 0.02, { segments: 44, round: 0.008 }), P.blueLight, { at: [0, 0.198, -0.02], rough: 0.5 });
  b.add(cylinder(0.13, 0.035, { segments: 28, round: 0.012 }), P.white, { at: [0, 0.21, -0.12], rough: 0.35 });
  // Its face.
  b.box(0.42, 0.13, 0.05, P.navy, { at: [0, 0.075, r - 0.045], r: 0.025, seg: 2, rough: 0.25 });
}

export const buildVacuumEye = (b) => b.add(ellipsoid(0.028, 0.034, 0.012, 14), 0x9df2ff, { glow: 1.8 });

export function buildSideBrush(b) {
  b.add(ellipsoid(0.03, 0.015, 0.03, 10), P.blueDeep, {});
  for (let i = 0; i < 3; i++) b.box(0.018, 0.012, 0.2, P.blueLight, { at: [Math.sin((i / 3) * TAU) * 0.1, 0, Math.cos((i / 3) * TAU) * 0.1], rot: [0, (i / 3) * TAU, 0], r: 0.005 });
}

// ---- Telescope ----------------------------------------------------------------------

export const TELESCOPE_PIVOT = [0, 1.72, 0];

function telescopeStand(b) {
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + Math.PI;
    const foot = [Math.sin(a) * 0.72, 0, Math.cos(a) * 0.72];
    const knee = [Math.sin(a) * 0.4, 0.75, Math.cos(a) * 0.4];
    b.add(tube([[Math.sin(a) * 0.08, 1.5, Math.cos(a) * 0.08], foot], 0.05, { segments: 2 }), P.wood, { rough: 0.6 });
    b.add(ellipsoid(0.07, 0.05, 0.07, 12), P.brass, { at: [foot[0], 0.04, foot[2]], rough: 0.3 });
    b.add(ellipsoid(0.065, 0.06, 0.065, 12), P.brass, { at: knee, rough: 0.3 });
    b.add(tube([knee.map((v, k) => (k === 1 ? 0.76 : v)), [0, 0.7, 0]], 0.018, { segments: 2, sides: 6 }), P.brass, { rough: 0.3 });
  }
  b.add(cylinder(0.12, 0.16, { segments: 22 }), P.brass, { at: [0, 1.42, 0], rough: 0.3 });
  b.add(cylinder(0.05, 0.18, { segments: 14 }), P.brass, { at: [0, 1.54, 0], rough: 0.3 });
}

// Looks towards +z.
export function buildTelescope(b) {
  const ring = (z, r, w = 0.07) => b.add(cylinder(r, w, { segments: 32, round: 0.015 }), P.brass, { at: [0, 0, z], rot: flat, rough: 0.28 });
  const barrel = (z, r, length, color) => b.add(cylinder(r, length, { segments: 32, round: 0.01 }), color, { at: [0, 0, z], rot: flat, rough: 0.4 });
  barrel(-0.35, 0.17, 1.25, P.blue);
  barrel(-0.72, 0.125, 0.45, P.cream);
  barrel(-0.98, 0.08, 0.3, P.woodDark);
  ring(0.84, 0.205, 0.12);
  ring(-0.38, 0.185);
  ring(-0.75, 0.14);
  ring(-1.0, 0.1, 0.05);
  b.add(cylinder(0.165, 0.01, { segments: 30, round: 0.003 }), 0xa7dcff, { at: [0, 0, 0.955], rot: flat, rough: 0.05, glow: 0.35 });
  // Finder on top, and the yoke below.
  b.add(cylinder(0.045, 0.42, { segments: 16, round: 0.01 }), P.brass, { at: [0, 0.24, -0.3], rot: flat, rough: 0.3 });
  for (const z of [-0.2, 0.02]) b.box(0.03, 0.09, 0.03, P.brass, { at: [0, 0.15, z], r: 0.006, rough: 0.3 });
  b.box(0.16, 0.12, 0.2, P.brass, { at: [0, -0.24, 0], r: 0.03, rough: 0.3 });
  for (const s of [-1, 1]) b.add(ellipsoid(0.045, 0.045, 0.045, 12), P.woodDark, { at: [s * 0.2, 0, 0] });
}

// ---- Jar of fireflies -----------------------------------------------------------------

export const JAR = { radius: 0.31, height: 0.72 };

function fireflyJar(b) {
  b.add(cylinder(0.3, 0.05, { segments: 34, round: 0.02 }), 0xbfe0ea, { rough: 0.2 });
  b.add(ellipsoid(0.27, 0.1, 0.27, 24), 0x7dbb55, { at: [0, 0.07, 0], rough: 1, texture: TEXTURE.rug });
  b.group({ at: [0, 0.12, 0] }, () => foliage(b, { count: 9, length: 0.3, width: 0.09, seed: 17, height: 0.2 }));
  b.add(tube([[0.12, 0.1, -0.05], [0.05, 0.35, 0], [-0.1, 0.56, 0.06]], 0.018, { sides: 6 }), P.woodDark);
  b.add(tube([[0.05, 0.35, 0], [0.14, 0.5, 0.06]], 0.012, { sides: 6 }), P.woodDark);
  for (const [x, z] of [[-0.12, 0.13], [0.14, 0.12]]) {
    b.add(cylinder(0.018, 0.07, { segments: 8, round: 0.004 }), P.cream, { at: [x, 0.13, z] });
    b.add(ellipsoid(0.05, 0.035, 0.05, 12), RED, { at: [x, 0.2, z], rough: 0.5 });
  }
  // Cloth lid tied with a cord.
  b.add(cylinder(0.27, 0.07, { segments: 34, round: 0.03 }), P.blueLight, { at: [0, JAR.height + 0.05, 0], rough: 0.9, texture: FABRIC });
  b.add(lathe([[0.25, 0.04], [0.36, -0.07], [0.35, -0.08], [0.23, 0.02]], 34, 0.01), P.blueLight, { at: [0, JAR.height + 0.05, 0], rough: 0.9, texture: FABRIC });
  b.add(torus(0.262, 0.018, { segments: 34, sides: 7 }), P.brass, { at: [0, JAR.height + 0.05, 0], rot: flat });
}

// ---- Ivy ----------------------------------------------------------------------------------

export const IVY = { height: 3.7, soil: -1.4 };

// A box on the wall with a trellis; the plant itself is in room-ivy.js.
function ivyPlanter(b) {
  const bottom = -IVY.height / 2;
  const slat = 0xe9c08c;
  for (const x of [-0.63, -0.21, 0.21, 0.63]) b.box(0.05, 3.2, 0.035, slat, wood({ at: [x, bottom + 0.45, 0.06], r: 0.012 }));
  for (let i = 0; i < 5; i++) b.box(1.52, 0.05, 0.035, slat, wood({ at: [0, bottom + 0.8 + i * 0.65, 0.09], r: 0.012 }));
  b.box(1.66, 0.44, 0.52, P.wood, wood({ at: [0, bottom, 0.28], r: 0.05, seg: 2, bottom: P.woodDark }));
  b.box(1.76, 0.09, 0.6, P.woodLight, wood({ at: [0, bottom + 0.38, 0.29], r: 0.03, seg: 2 }));
  b.box(1.52, 0.03, 0.42, P.soil, { at: [0, bottom + 0.455, 0.28], r: 0.012, rough: 1 });
  for (const s of [-1, 1]) b.box(0.1, 0.16, 0.42, P.woodDark, wood({ at: [s * 0.6, bottom - 0.1, 0.22], r: 0.03 }));
}

// ---- Fountain --------------------------------------------------------------------------------

export const FOUNTAIN = { low: 0.4, high: 1.1, spout: 1.42, lowRadius: 0.78, highRadius: 0.4 };

function fountain(b) {
  const stone = 0xf3e4d6;
  b.add(lathe([[0, 0], [0.72, 0], [0.78, 0.1], [0.94, 0.42], [0.94, 0.5], [0.8, 0.5], [0.72, 0.2], [0, 0.18]], 60, 0.05), stone, { ...STONE, bottom: 0xd9b9a2 });
  b.add(torus(0.875, 0.045, { segments: 60 }), P.bluePale, { at: [0, 0.5, 0], rot: flat, ...STONE });
  b.add(lathe([[0, 0], [0.2, 0], [0.13, 0.15], [0.1, 0.45], [0.16, 0.66], [0, 0.66]], 30, 0.05), stone, { at: [0, 0.18, 0], ...STONE });
  b.add(lathe([[0, 0], [0.16, 0], [0.42, 0.24], [0.5, 0.36], [0.5, 0.4], [0.42, 0.4], [0.3, 0.24], [0, 0.2]], 48, 0.04), stone, { at: [0, 0.78, 0], ...STONE });
  b.add(lathe([[0, 0], [0.07, 0], [0.05, 0.2], [0.09, 0.3], [0.03, 0.42], [0, 0.42]], 22, 0.02), P.blueLight, { at: [0, 0.98, 0], ...STONE });
  // Pebbles, water lilies.
  const rnd = seededRandom(4);
  for (let i = 0; i < 11; i++) {
    const a = rnd() * TAU;
    b.add(ellipsoid(0.07 + rnd() * 0.05, 0.05, 0.07, 10), [P.bluePale, P.white, 0xd9b9a2][i % 3], { at: [Math.sin(a) * 1.0, 0.03, Math.cos(a) * 1.0], rot: [0, a, 0], ...STONE });
  }
  for (const [a, r] of [[0.75, 0.58], [2.0, 0.55], [-0.6, 0.6]]) {
    b.add(cylinder(0.13, 0.012, { segments: 22, round: 0.004 }), P.leaf, { at: [Math.sin(a) * r, 0.405, Math.cos(a) * r], rough: 0.5 });
    if (a > 1.5) continue;
    b.group({ at: [Math.sin(a) * r, 0.42, Math.cos(a) * r] }, () => {
      for (let k = 0; k < 7; k++) b.add(ellipsoid(0.026, 0.014, 0.06, 8), k % 2 ? ROSE : 0xffd9d2, { at: [Math.sin(k * 0.9) * 0.045, 0.025, Math.cos(k * 0.9) * 0.045], rot: [-0.6, k * 0.9, 0] });
      b.add(ellipsoid(0.022, 0.02, 0.022, 8), MUSTARD, { at: [0, 0.035, 0] });
    });
  }
}

export const buildPool = (radius) => (b) => b.add(cylinder(radius, 0.02, { segments: 44, round: 0.005 }), WATER, { rough: 0.08, glow: 0.22 });
export const buildDrop = (b) => b.add(ellipsoid(1, 1.35, 1, 7), 0xf4fcff, { bottom: 0xb9e4fb });
export function buildCoin(b) {
  b.add(cylinder(0.07, 0.02, { segments: 22, round: 0.006 }), 0xffc94a, { rough: 0.25, glow: 0.4 });
}

// ---- Bird feeder --------------------------------------------------------------------------------

// Stands on the window sill. Origin: its middle, back at z = 0.
export const FEEDER = { floor: -0.65, tray: -0.28, roof: 0.6, depth: 0.2 };

function birdFeeder(b) {
  const { floor, tray, depth: z } = FEEDER;
  b.add(cylinder(0.17, 0.05, { segments: 26, round: 0.015 }), P.woodDark, wood({ at: [0, floor, z] }));
  b.add(cylinder(0.045, 0.34, { segments: 14 }), P.wood, wood({ at: [0, floor + 0.03, z] }));
  b.box(0.98, 0.05, 0.5, P.wood, wood({ at: [0, tray - 0.05, z], r: 0.02 }));
  for (const s of [-1, 1]) {
    b.box(0.98, 0.09, 0.04, P.woodLight, wood({ at: [0, tray - 0.03, z + s * 0.24], r: 0.015 }));
    b.box(0.04, 0.09, 0.5, P.woodLight, wood({ at: [s * 0.48, tray - 0.03, z], r: 0.015 }));
    b.box(0.045, 0.5, 0.045, P.wood, wood({ at: [s * 0.27, tray, z], r: 0.012 }));
    b.box(0.6, 0.055, 0.6, RED, { at: [s * 0.23, tray + 0.53, z], rot: [0, 0, s * -0.62], r: 0.02, seg: 2, rough: 0.6 });
  }
  b.add(tube([[0, tray + 0.71, z - 0.3], [0, tray + 0.71, z + 0.3]], 0.035, { segments: 2 }), P.cream);
  // A net of seeds in the middle.
  b.add(cylinder(0.12, 0.34, { segments: 20, round: 0.03 }), 0xe8c07a, { at: [0, tray + 0.01, z], rough: 1, paint: (x, y, w) => (Math.sin(x * 70) * Math.sin(y * 60) * Math.sin(w * 70) > 0.12 ? P.woodDeep : null) });
  const rnd = seededRandom(8);
  for (let i = 0; i < 34; i++) b.add(ellipsoid(0.02, 0.013, 0.014, 6), [MUSTARD, P.woodDeep, P.cream][i % 3], { at: [(rnd() - 0.5) * 0.86, tray + 0.008, z + (rnd() - 0.5) * 0.4], rot: [0, rnd() * 3, 0] });
}

export const buildSeed = (b) => b.add(ellipsoid(0.024, 0.016, 0.016, 7), MUSTARD);

// A small round bird that looks towards +z and stands on y = 0.
export const buildBird = ({ back, belly, face = belly, cap = back, owl = false }) => (b) => {
  const field = sdf.union(0.07,
    sdf.ellipsoid([0, 0.17, 0], [0.125, 0.125, 0.165]),
    sdf.ellipsoid([0, 0.295, 0.075], [0.105, 0.1, 0.1]),
    sdf.capsule([0, 0.17, -0.12], [0, 0.19, -0.29], 0.045, 0.03),
  );
  b.add(meshField(field, [[-0.18, 0, -0.36], [0.18, 0.44, 0.22]], 0.018), back, {
    rough: 0.95, texture: TEXTURE.fur,
    paint: (x, y, z) => {
      if (y > 0.345 && z < 0.13) return cap;
      if (y > 0.25 && z > 0.08) return face;
      return y < 0.25 && z > -0.1 && y - z * 0.55 < 0.13 ? belly : null;
    },
  });
  const eye = owl ? 0.036 : 0.02;
  for (const s of [-1, 1]) {
    if (owl) {
      b.add(ellipsoid(0.046, 0.046, 0.016, 16), P.cream, { at: [s * 0.045, 0.31, 0.163], rot: [0, s * 0.35, 0] });
      b.add(cylinder(0.026, 0.07, { top: 0.004, segments: 8, round: 0.003 }), back, { at: [s * 0.065, 0.365, 0.07], rot: [0, 0, s * -0.35] });
    }
    b.add(ellipsoid(eye * 0.8, eye, eye * 0.6, 12), 0x241a1c, { at: owl ? [s * 0.047, 0.31, 0.172] : [s * 0.066, 0.315, 0.147], rough: 0.15 });
    b.add(ellipsoid(0.006, 0.007, 0.004, 6), P.white, { at: owl ? [s * 0.047 + 0.01, 0.324, 0.195] : [s * 0.07, 0.324, 0.158], glow: 0.7 });
    for (const t of [-0.02, 0.02]) b.box(0.012, 0.075, 0.012, 0xe08a4a, { at: [s * 0.045, 0, t + 0.01], r: 0.004 });
    b.box(0.045, 0.012, 0.07, 0xe08a4a, { at: [s * 0.045, 0, 0.02], r: 0.005 });
  }
  b.add(cylinder(0.024, owl ? 0.045 : 0.075, { top: 0.003, segments: 10, round: 0.003 }), 0xf0a040, { at: [0, owl ? 0.29 : 0.285, 0.165], rot: [owl ? 2.2 : Math.PI / 2, 0, 0], rough: 0.5 });
};

// From the shoulder outwards along +x; s: 1 or -1.
export const buildWing = (color, tip, s) => (b) => {
  b.add(ellipsoid(0.15, 0.018, 0.085, 18, { exact: true }), color, { at: [s * 0.13, 0, -0.01], rough: 0.9, texture: TEXTURE.fur, paint: (x) => (x * s > 0.07 ? tip : null) });
};

// ---- Ship in a bottle ----------------------------------------------------------------------------

export const BOTTLE = { center: [0, 0.42, 0], length: 0.84, radius: 0.3, sea: 0.34 };

function shipBottle(b) {
  b.box(1.0, 0.07, 0.46, P.woodDark, wood({ r: 0.03, seg: 2 }));
  for (const s of [-1, 1]) {
    b.add(slab([[-0.2, 0], [0.2, 0], [0.24, 0.17], [0.13, 0.13], [0, 0.1], [-0.13, 0.13], [-0.24, 0.17]], 0.08, 0.02), P.wood, wood({ at: [s * 0.27, 0.05, 0], rot: [0, Math.PI / 2, 0] }));
  }
  b.add(cylinder(0.075, 0.16, { segments: 18, top: 0.085, round: 0.02 }), 0xd9a46a, { at: [0.6, 0.42, 0], rot: [0, 0, -Math.PI / 2], rough: 1, texture: TEXTURE.clay });
  b.box(0.3, 0.06, 0.02, P.brass, { at: [0, 0.01, 0.23], r: 0.008, rough: 0.3 });
}

// Outline of the glass along its axis, [radius, position].
export const BOTTLE_SHAPE = [[0, -0.46], [0.24, -0.45], [0.3, -0.38], [0.3, 0.2], [0.24, 0.33], [0.1, 0.45], [0.09, 0.62], [0.115, 0.64], [0.115, 0.68], [0.085, 0.69]];

export function buildShip(b) {
  b.add(slab([[-0.17, 0.08], [-0.13, 0], [0.12, 0], [0.2, 0.09], [0.1, 0.07], [-0.09, 0.07]], 0.11, 0.02), P.woodDeep, wood({}));
  b.add(slab([[-0.165, 0.085], [-0.15, 0.055], [0.165, 0.055], [0.195, 0.09], [0.1, 0.075], [-0.09, 0.075]], 0.118, 0.01), P.cream);
  for (const [x, h] of [[-0.07, 0.28], [0.055, 0.32]]) {
    b.add(cylinder(0.008, h, { segments: 8, round: 0.002 }), P.woodDark, { at: [x, 0.05, 0] });
    for (const [y, w, t] of [[0.11, 0.15, 0.1], [0.22, 0.11, 0.075]]) {
      const g = ellipsoid(0.022, t / 2, w / 2, 14);
      b.add(g, P.white, { at: [x + 0.018, y + t / 2, 0], rough: 0.9 });
    }
    b.box(0.05, 0.028, 0.006, RED, { at: [x - 0.025, 0.05 + h - 0.03, 0], r: 0.002 });
  }
  b.add(tube([[0.17, 0.08, 0], [0.26, 0.13, 0]], 0.007, { segments: 2, sides: 5 }), P.woodDark);
}

// ---- Popcorn machine ----------------------------------------------------------------------------------

export const POPCORN = { floor: 1.24, kettle: [0, 1.98, 0], inner: [0.5, 0.36] };

function popcornMachine(b) {
  const paint = { rough: 0.45 };
  const [w, d] = [1.3, 1.0];
  // Cart with wheels.
  b.box(w, 0.72, d, RED, { at: [0, 0.4, 0], r: 0.05, seg: 2, ...paint, bottom: 0xc4543f });
  for (const s of [-1, 1]) {
    b.add(torus(0.3, 0.04, { segments: 36 }), P.woodDark, { at: [s * 0.7, 0.34, -0.12], rot: [0, Math.PI / 2, 0], rough: 0.5 });
    for (let i = 0; i < 4; i++) b.box(0.03, 0.58, 0.03, P.brass, { at: [s * 0.7, 0.34, -0.12], rot: [(i / 4) * Math.PI, 0, 0], r: 0.008, rough: 0.3 });
    b.add(ellipsoid(0.05, 0.07, 0.07, 14), P.brass, { at: [s * 0.72, 0.34, -0.12], rough: 0.3 });
    b.add(cylinder(0.045, 0.42, { segments: 12 }), P.woodDark, { at: [s * 0.5, 0, 0.36] });
  }
  for (let i = 0; i < 5; i++) if (i % 2 === 0) b.box(0.2, 0.6, 0.02, P.cream, { at: [-0.44 + i * 0.22, 0.46, d / 2], r: 0.008, ...paint });
  b.box(w + 0.1, 0.1, d + 0.1, P.brass, { at: [0, 1.1, 0], r: 0.035, seg: 2, rough: 0.35 });
  // The popcorn that is always there.
  const rnd = seededRandom(23);
  b.box(1.06, 0.18, 0.78, 0xffeebb, { at: [0, 1.18, 0], r: 0.08, seg: 2, rough: 1 });
  for (let i = 0; i < 90; i++) {
    const [x, z] = [(rnd() - 0.5) * 1.0, (rnd() - 0.5) * 0.74];
    b.add(ellipsoid(0.05, 0.042, 0.05, 7), i % 5 ? 0xfff6dc : 0xffd980, { at: [x, 1.36 + 0.1 * (1 - Math.abs(x) * 1.6) + rnd() * 0.03, z], rot: [rnd() * 3, rnd() * 3, 0], rough: 1, glow: 0.22 });
  }
  // Glass case: posts, warm light, striped roof.
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(0.07, 1.2, 0.07, RED, { at: [x * (w / 2 - 0.04), 1.18, z * (d / 2 - 0.04)], r: 0.02, ...paint });
  b.box(w, 0.1, d, RED, { at: [0, 2.34, 0], r: 0.03, seg: 2, ...paint });
  b.box(0.9, 0.03, 0.6, 0xffe6a0, { at: [0, 2.31, 0], r: 0.01, glow: 1.6 });
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const x = -0.72 + (i + 0.5) * (1.44 / stripes);
    const color = i % 2 ? P.cream : RED;
    b.add(slab([[-0.6, 0], [0.6, 0], [0.34, 0.34], [-0.34, 0.34]], 1.44 / stripes + 0.012, 0.012), color, { at: [x, 2.42, 0], rot: [0, -Math.PI / 2, 0], rough: 0.8, texture: FABRIC });
    for (const s of [-1, 1]) b.add(ellipsoid(1.44 / stripes / 2, 0.11, 0.025, 14), color, { at: [x, 2.42, s * 0.59], rough: 0.8, texture: FABRIC });
  }
  // Kettle on its hanger.
  b.add(cylinder(0.02, 0.32, { segments: 8 }), 0xc9ccd8, { at: [0, 2.04, 0], rough: 0.3 });
  b.add(lathe([[0, 0], [0.16, 0], [0.2, 0.1], [0.17, 0.2], [0, 0.22]], 28, 0.03), 0xd9dbe6, { at: [0, 1.88, 0], rough: 0.25 });
}

export function buildKernel(b) {
  for (const [x, y, z, r] of [[0, 0, 0, 0.6], [0.5, 0.25, 0.1, 0.5], [-0.4, 0.3, 0.25, 0.52], [0.05, 0.5, -0.35, 0.5]]) {
    b.add(ellipsoid(r, r, r, 7), 0xfffbea, { at: [x, y, z], bottom: 0xf3d58c });
  }
}

// ---- For the pets ------------------------------------------------------------------------------------------

export const CAT_TREE = { low: 1.12, high: 2.32, lowAt: [0.42, 0.12], highAt: [-0.42, -0.14], toy: [0.12, 2.2, 0.44], string: 0.72 };

function catTree(b) {
  const plush = { texture: TEXTURE.fur, rough: 1 };
  const cream = 0xf6e3cb;
  b.box(1.9, 0.14, 1.5, P.blueLight, { r: 0.06, seg: 2, ...plush });
  const post = (x, z, y, h) => {
    b.add(cylinder(0.12, h, { segments: 20, round: 0.01 }), 0xe5c08c, { at: [x, y, z], rough: 1, texture: FABRIC });
    // Sisal rope.
    for (let k = 0; k < h / 0.075; k++) b.add(torus(0.12, 0.026, { segments: 18, sides: 6 }), k % 2 ? 0xdcb27a : 0xe9c793, { at: [x, y + 0.04 + k * 0.075, z], rot: [Math.PI / 2 + 0.05, 0, 0], rough: 1 });
  };
  const { low, high, lowAt, highAt } = CAT_TREE;
  post(highAt[0] - 0.1, highAt[1] - 0.18, 0.1, high - 0.2);
  post(lowAt[0] + 0.05, lowAt[1] - 0.1, 0.1, low - 0.2);
  // Platforms with raised rims.
  const platform = ([x, z], y, r, color) => {
    b.add(cylinder(r, 0.12, { segments: 40, round: 0.04 }), color, { at: [x, y - 0.13, z], ...plush });
    b.add(torus(r - 0.05, 0.055, { segments: 40, sides: 10 }), cream, { at: [x, y, z], rot: flat, ...plush });
  };
  platform(lowAt, low, 0.58, P.blueLight);
  platform(highAt, high, 0.6, P.blueLight);
  // A little cave below.
  b.group({ at: [-0.42, 0.13, 0.12] }, () => {
    b.add(lathe([[0, 0], [0.46, 0], [0.48, 0.4], [0.34, 0.68], [0, 0.76]], 36, 0.14), cream, plush);
    b.add(ellipsoid(0.24, 0.27, 0.08, 26), 0x6a4a44, { at: [0.09, 0.3, 0.43], rot: [-0.05, 0.2, 0], rough: 1 });
    b.add(torus(0.25, 0.035, { segments: 30, sides: 8 }), P.blue, { at: [0.095, 0.3, 0.465], rot: [-0.05, 0.2, 0], scale: [1, 1.1, 1], ...plush });
  });
  // The arm that holds the toy.
  const [tx, ty, tz] = CAT_TREE.toy;
  b.add(tube([[highAt[0] + 0.3, high - 0.08, 0.05], [tx - 0.2, high - 0.03, tz - 0.12], [tx, ty, tz]], 0.028, { segments: 12 }), P.wood, { rough: 0.6 });
}

// Hangs from its origin.
export function buildToy(b) {
  const l = CAT_TREE.string;
  b.add(cylinder(0.009, l, { segments: 6, round: 0.002 }), P.cream, { at: [0, -l, 0] });
  // A plush mouse.
  b.group({ at: [0, -l - 0.1, 0] }, () => {
    b.add(ellipsoid(0.085, 0.12, 0.08, 18), ROSE, { texture: TEXTURE.fur, rough: 1 });
    for (const s of [-1, 1]) {
      b.add(ellipsoid(0.045, 0.045, 0.014, 12), P.cream, { at: [s * 0.07, 0.07, 0.03] });
      b.add(ellipsoid(0.012, 0.014, 0.01, 8), INK, { at: [s * 0.03, 0.02, 0.076] });
    }
    b.add(tube([[0, -0.1, 0], [0.04, -0.2, 0], [0, -0.28, 0.02]], 0.012, { sides: 6 }), P.blue);
  });
}

export const DOG_BED = { cushion: 0.3, bone: [0, 0.33, 0.5] };

function dogBed(b) {
  const soft = { texture: FABRIC, rough: 0.95 };
  const [a, c] = [0.98, 0.78];
  b.add(cylinder(0.92, 0.16, { segments: 48, round: 0.06 }), P.blueDeep, { scale: [1.04, 1, 0.84], ...soft });
  // Fat rim, lower at the front.
  const rim = [];
  for (let i = 0; i <= 30; i++) {
    const t = 0.62 + (i / 30) * (TAU - 1.24);
    rim.push([Math.sin(t) * a * 0.86, 0.28 + 0.13 * Math.min(1, Math.max(0, 0.6 - Math.cos(t))), Math.cos(t) * c * 0.84]);
  }
  b.add(tube(rim, 0.2, { segments: 90, sides: 16 }), P.blue, { ...soft, bottom: P.blueDeep });
  for (const end of [rim[0], rim[rim.length - 1]]) b.add(ellipsoid(0.2, 0.2, 0.2, 20), P.blue, { at: end, ...soft });
  b.add(tube([[-0.5, 0.17, 0.62], [0, 0.17, 0.72], [0.5, 0.17, 0.62]], 0.12, { segments: 24, sides: 12 }), P.blue, { ...soft, bottom: P.blueDeep });
  b.add(cushion(1.5, 0.26, 1.18, 16), P.cream, { at: [0, 0.09, 0], ...soft, bottom: 0xe6cdb2 });
  // Paw print on the cushion.
  b.add(ellipsoid(0.15, 0.012, 0.12, 18), P.blueLight, { at: [0, 0.345, -0.06], ...soft });
  for (const [x, z] of [[-0.18, -0.19], [-0.065, -0.27], [0.065, -0.27], [0.18, -0.19]]) b.add(ellipsoid(0.055, 0.012, 0.07, 14), P.blueLight, { at: [x, 0.335, z], ...soft });
}

export function buildBone(b) {
  const field = sdf.union(0.05,
    sdf.capsule([-0.16, 0, 0], [0.16, 0, 0], 0.045),
    sdf.ellipsoid([-0.19, 0, 0.05], [0.07, 0.06, 0.065]), sdf.ellipsoid([-0.19, 0, -0.05], [0.07, 0.06, 0.065]),
    sdf.ellipsoid([0.19, 0, 0.05], [0.07, 0.06, 0.065]), sdf.ellipsoid([0.19, 0, -0.05], [0.07, 0.06, 0.065]),
  );
  b.add(meshField(field, [[-0.3, -0.1, -0.16], [0.3, 0.1, 0.16]], 0.02), 0xfff1d6, { rough: 0.6 });
}

// ---- Registry -----------------------------------------------------------------------------------------------

export const PLAYFUL_BUILDERS = {
  recordplayer: recordPlayer, snowglobe: snowGlobe, cuckooclock: cuckooClock, vacuum: vacuumDock, telescope: telescopeStand,
  fireflyjar: fireflyJar, ivy: ivyPlanter, fountain, birdfeeder: birdFeeder, shipbottle: shipBottle, popcorn: popcornMachine,
  cattree: catTree, dogbed: dogBed,
};

// Geometry for parts that are drawn many times, without the room's own material.
export function smallGeometry(build) {
  const b = new ModelBuilder();
  build(b);
  return b.build();
}
