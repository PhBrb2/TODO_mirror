// All furniture and decorations of the room, built from code. Units are floor
// tiles; items stand on y = 0, centred on their footprint, facing +z. Wall items
// are centred on their middle with their back at z = 0.
import {
  blanket, TEXTURE, ModelBuilder, cushion, cylinder, ellipsoid, lathe, leaf, meshField, sdf, seededRandom, torus, tube,
} from "./room-geometry.js";
import { COZY_BUILDERS, COZY_LIGHTS } from "./room-models-cozy.js";
import { PALETTE as P, BOOK_COLORS, FABRIC, TAU, book, bookRow, foliage, mugShape, pot, wood } from "./room-parts.js";

// ---- Furniture --------------------------------------------------------------

function desk(b) {
  b.box(4.8, 0.2, 2.1, P.wood, wood({ at: [0, 1.75, 0], r: 0.07, seg: 2 }));
  for (const [x, z] of [[-2.18, -0.82], [-2.18, 0.82], [2.18, -0.82], [2.18, 0.82]]) {
    b.box(0.26, 1.78, 0.26, P.wood, wood({ at: [x, 0, z], bottom: P.woodDark }));
  }
  b.box(4.2, 0.24, 0.1, P.woodDark, wood({ at: [0, 1.5, -0.82] }));
  b.box(4.2, 0.24, 0.1, P.woodDark, wood({ at: [0, 1.5, 0.8] }));
  // Drawer block under the right-hand side.
  b.box(1.15, 1.2, 1.5, P.woodDark, wood({ at: [1.4, 0.32, -0.05] }));
  for (const y of [0.4, 0.94]) {
    b.box(1.0, 0.48, 0.08, P.wood, wood({ at: [1.4, y, 0.72] }));
    b.box(0.34, 0.07, 0.08, P.brass, { at: [1.4, y + 0.24, 0.79], rough: 0.3 });
  }
}

function chair(b) {
  b.group({ rot: [0, -0.45, 0] }, () => {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.3;
      b.group({ rot: [0, a, 0] }, () => {
        b.box(0.13, 0.11, 0.78, P.charcoal, { at: [0, 0.17, 0.38], rot: [0.1, 0, 0], rough: 0.4 });
        b.add(ellipsoid(0.07, 0.11, 0.11, 12), 0x24252d, { at: [0, 0.11, 0.74], rough: 0.5 });
      });
    }
    b.add(cylinder(0.09, 0.85), 0x565866, { at: [0, 0.2, 0], rough: 0.3 });
    b.box(1.0, 0.1, 0.9, P.charcoal, { at: [0, 0.98, 0], rough: 0.5 });
    b.box(1.45, 0.32, 1.35, P.blue, { at: [0, 1.05, 0.02], r: 0.15, seg: 3, bottom: P.blueDeep, texture: FABRIC });
    b.box(0.2, 1.0, 0.1, P.charcoal, { at: [0, 1.05, -0.72], rough: 0.5 });
    // The back rest wraps slightly around the sitter.
    b.box(1.3, 1.25, 0.28, P.blue, { at: [0, 1.52, -0.66], rot: [-0.12, 0, 0], r: 0.14, seg: 3, bottom: P.blueDeep, texture: FABRIC });
    for (const s of [-1, 1]) {
      b.box(0.09, 0.5, 0.12, P.charcoal, { at: [s * 0.79, 1.15, -0.1], rough: 0.5 });
      b.box(0.17, 0.11, 0.72, P.charcoal, { at: [s * 0.79, 1.62, -0.02], r: 0.05, seg: 2, rough: 0.5 });
    }
  });
}

function bed(b) {
  // Head end at -z.
  for (const [x, z] of [[-1.45, -2.2], [1.45, -2.2]]) b.box(0.24, 2.35, 0.24, P.wood, wood({ at: [x, 0, z] }));
  b.box(3.0, 1.35, 0.16, P.woodLight, wood({ at: [0, 0.8, -2.2], r: 0.07 }));
  b.box(3.14, 0.2, 0.28, P.wood, wood({ at: [0, 2.1, -2.2], r: 0.08, seg: 2 }));
  for (const s of [-1, 1]) {
    b.box(0.18, 0.42, 4.4, P.wood, wood({ at: [s * 1.5, 0.4, 0], bottom: P.woodDark }));
    b.box(0.24, 0.62, 0.24, P.wood, wood({ at: [s * 1.46, 0, 2.18], bottom: P.woodDark }));
  }
  b.box(3.1, 0.46, 0.2, P.wood, wood({ at: [0, 0.4, 2.22], bottom: P.woodDark }));
  b.box(2.9, 0.55, 4.25, P.cream, { at: [0, 0.68, 0], r: 0.18, seg: 3, rough: 0.95, texture: FABRIC });
  // Duvet with a softly wavy hem, hanging over the sides.
  // It lies flat below the cat's round throw.
  const calm = (x, z) => Math.min(1, Math.max(0, (Math.hypot(x - 0.1, z + 0.32) - 1.02) / 0.22));
  b.add(blanket(3.2, 0.62, 2.95, 0.2, { calm }), P.blue, { at: [0, 0.84, 0.74], rough: 0.95, texture: FABRIC, bottom: 0x4a76e4 });
  b.add(blanket(3.24, 0.24, 0.62, 0.115, { depth: 0.07, phase: 2 }), P.blueLight, { at: [0, 1.29, -0.62], rough: 0.95, texture: FABRIC });
  b.add(cushion(1.3, 0.44, 0.86), P.white, { at: [-0.68, 1.2, -1.52], rot: [0.28, 0.06, 0.03], rough: 0.95, texture: FABRIC });
  b.add(cushion(1.3, 0.44, 0.86), P.white, { at: [0.7, 1.2, -1.5], rot: [0.3, -0.08, -0.02], rough: 0.95, texture: FABRIC });
  // Round throw blanket for the cat.
  b.add(lathe([[0, 0], [1.08, 0], [1.1, 0.05], [0.98, 0.085], [0, 0.075]], 40, 0.03), 0x4f7fee, { at: [0.1, 1.44, 0.42], scale: [1, 1, 0.92], rough: 1, texture: FABRIC });
  b.add(torus(1.03, 0.055, { segments: 48 }), P.blueLight, { at: [0.1, 1.47, 0.42], rot: [Math.PI / 2, 0, 0], scale: [1, 0.92, 1], rough: 1, texture: FABRIC });
}

function bookcase(b) {
  const w = 2;
  const h = 4.15;
  const d = 0.95;
  for (const s of [-1, 1]) b.box(0.15, h, d, P.wood, wood({ at: [s * (w / 2 - 0.075), 0, 0], bottom: P.woodDark }));
  b.box(w, 0.15, d, P.woodLight, wood({ at: [0, h - 0.15, 0] }));
  b.box(w - 0.1, h - 0.1, 0.08, P.woodDark, wood({ at: [0, 0.05, -d / 2 + 0.05] }));
  const levels = [0.14, 1.1, 2.1, 3.1];
  for (const y of levels) b.box(w - 0.24, 0.12, d - 0.1, P.wood, wood({ at: [0, y - 0.12, 0.02] }));
  bookRow(b, -0.82, 0.3, levels[3], 0.04, 0.62, 0.72, 5, [P.blue, P.blueDeep, P.blueLight, P.blue]);
  b.group({ at: [0.55, levels[3], 0.1] }, () => {
    pot(b, 0.19, 0.27, P.blueLight);
    b.group({ at: [0, 0.24, 0] }, () => foliage(b, { count: 9, length: 0.36, width: 0.14, seed: 8 }));
  });
  bookRow(b, -0.82, 0.8, levels[2], 0.04, 0.62, 0.76, 16, BOOK_COLORS);
  bookRow(b, -0.1, 0.8, levels[1], 0.04, 0.62, 0.74, 29, BOOK_COLORS);
  b.box(0.52, 0.42, 0.5, P.cream, { at: [-0.5, levels[1], 0.08], r: 0.06, seg: 2, texture: FABRIC });
  b.box(0.56, 0.12, 0.54, P.blueLight, { at: [-0.5, levels[1] + 0.4, 0.08], r: 0.05, seg: 2 });
  for (const s of [-1, 1]) {
    b.box(0.78, 0.7, 0.62, 0xe0b27c, { at: [s * 0.42, levels[0], 0.08], r: 0.08, seg: 2, rough: 1, texture: FABRIC });
    b.box(0.26, 0.08, 0.06, P.woodDeep, { at: [s * 0.42, levels[0] + 0.42, 0.39] });
  }
}

function nightstand(b) {
  b.box(1.4, 0.16, 1.4, P.woodLight, wood({ at: [0, 1.04, 0], r: 0.06, seg: 2 }));
  for (const x of [-0.55, 0.55]) for (const z of [-0.55, 0.55]) b.box(0.19, 1.06, 0.19, P.wood, wood({ at: [x, 0, z], bottom: P.woodDark }));
  b.box(1.15, 0.3, 1.15, P.wood, wood({ at: [0, 0.76, 0] }));
  b.box(1.1, 0.1, 1.1, P.wood, wood({ at: [0, 0.28, 0] }));
  b.add(ellipsoid(0.07, 0.07, 0.07, 12), P.brass, { at: [0, 0.9, 0.61], rough: 0.3 });
  book(b, 0.7, 0.13, 0.52, P.blue, [0, 0.38, 0.1], [0, 0.2, 0]);
  book(b, 0.62, 0.11, 0.46, P.cream, [0.03, 0.51, 0.1], [0, -0.1, 0]);
}

function dresser(b) {
  b.box(1.4, 1.42, 1.25, P.wood, wood({ at: [0, 0.1, 0], bottom: P.woodDark }));
  b.box(1.5, 0.14, 1.36, P.woodLight, wood({ at: [0, 1.46, 0], r: 0.05, seg: 2 }));
  for (const x of [-0.55, 0.55]) for (const z of [-0.48, 0.48]) b.box(0.18, 0.16, 0.18, P.woodDeep, wood({ at: [x, 0, z] }));
  for (const y of [0.2, 0.82]) {
    b.box(1.2, 0.54, 0.08, P.woodLight, wood({ at: [0, y, 0.63] }));
    b.add(ellipsoid(0.075, 0.075, 0.075, 12), P.woodDeep, { at: [0, y + 0.28, 0.71], rough: 0.4 });
  }
}

function coffeeTable(b) {
  b.box(3.4, 0.2, 1.7, P.wood, wood({ at: [0, 0.92, 0], r: 0.08, seg: 2 }));
  for (const x of [-1.42, 1.42]) for (const z of [-0.6, 0.6]) b.box(0.23, 0.94, 0.23, P.wood, wood({ at: [x, 0, z], bottom: P.woodDark }));
  b.box(2.75, 0.17, 0.1, P.woodDark, wood({ at: [0, 0.75, 0.6] }));
  b.box(2.75, 0.17, 0.1, P.woodDark, wood({ at: [0, 0.75, -0.6] }));
  for (const s of [-1, 1]) b.box(0.1, 0.17, 1.1, P.woodDark, wood({ at: [s * 1.42, 0.75, 0] }));
}

function beanbag(b) {
  const lobes = 8;
  const g = ellipsoid(1, 1, 1, 64);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const a = Math.atan2(z, x);
    const seam = Math.pow(Math.abs(Math.cos((a * lobes) / 2)), 0.45);
    const ring = Math.hypot(x, z);
    const dimple = Math.exp(-((1 - y) * (1 - y)) * 14) * 0.16;
    const swell = 0.9 + 0.12 * seam * Math.min(1, ring * 1.4);
    const flat = y < -0.55 ? -0.55 + (y + 0.55) * 0.25 : y;
    p.setXYZ(i, x * swell * 1.1, (flat + 0.66) * 0.86 - dimple, z * swell * 1.1);
  }
  g.computeVertexNormals();
  b.add(g, P.blue, { rough: 0.9, texture: TEXTURE.knit, bottom: P.blueDeep });
  b.add(ellipsoid(0.1, 0.05, 0.1, 14), P.blueDeep, { at: [0, 1.29, 0] });
}

function rug(b) {
  const w = 4.8;
  const d = 3.6;
  b.box(w, 0.07, d, P.bluePale, { r: 0.03, rough: 1, texture: TEXTURE.rug });
  // Chequered weave of soft squares.
  const nx = 8;
  const nz = 6;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const edge = i === 0 || j === 0 || i === nx - 1 || j === nz - 1;
      const color = edge ? 0x8fb2f4 : (i + j) % 2 ? 0xc9dbfb : 0xa3c0f7;
      b.box(w / nx - 0.015, 0.03, d / nz - 0.015, color, { at: [(i + 0.5) * w / nx - w / 2, 0.055, (j + 0.5) * d / nz - d / 2], r: 0.015, rough: 1, texture: TEXTURE.rug });
    }
}

function roundRug(b) {
  b.add(cylinder(2.5, 0.06, { segments: 64, round: 0.03 }), P.blueLight, { rough: 1, texture: TEXTURE.rug });
  const rings = [[2.3, 0xc9dbfb], [1.85, 0x7ea2f2], [1.4, 0xdbe7fd], [0.95, 0x8fb0f5], [0.5, 0xe6eefe]];
  rings.forEach(([r, color], i) => b.add(cylinder(r, 0.012, { segments: 64, round: 0.006 }), color, { at: [0, 0.058 + i * 0.008, 0], rough: 1, texture: TEXTURE.rug }));
}

function doormat(b) {
  b.box(1.7, 0.09, 1.2, P.blue, { r: 0.05, seg: 2, rough: 1, texture: TEXTURE.rug });
  b.box(1.5, 0.02, 1.0, 0x4d7aea, { at: [0, 0.082, 0], r: 0.01, rough: 1, texture: TEXTURE.rug });
  const paw = { rough: 1, texture: TEXTURE.rug };
  b.add(ellipsoid(0.2, 0.02, 0.16, 18), P.bluePale, { at: [0, 0.102, 0.1], ...paw });
  for (const [x, z, s] of [[-0.26, -0.06, 0.9], [-0.1, -0.2, 1], [0.1, -0.2, 1], [0.26, -0.06, 0.9]]) {
    b.add(ellipsoid(0.075 * s, 0.02, 0.1 * s, 14), P.bluePale, { at: [x, 0.102, z], ...paw });
  }
}

function cornerPlant(b) {
  pot(b, 0.62, 0.95, P.white);
  b.group({ at: [0, 0.8, 0] }, () => foliage(b, { count: 16, length: 1.5, width: 0.8, seed: 21, height: 0.7, spread: 0.92 }));
}

function bookCrate(b) {
  b.box(1.7, 0.12, 1, P.woodDark, wood({}));
  for (const s of [-1, 1]) {
    b.box(1.7, 0.42, 0.1, P.wood, wood({ at: [0, 0, s * 0.45] }));
    b.box(0.1, 0.42, 0.9, P.wood, wood({ at: [s * 0.8, 0, 0] }));
  }
  const colors = [0x5fa3a0, 0x6fb6c9, 0xe8c56f, P.blueLight, 0x4f86b8];
  for (let i = 0; i < 5; i++) {
    b.box(0.15, 0.95 - (i % 2) * 0.1, 0.68, colors[i], { at: [-0.12 + i * 0.17, 0.1, 0], rot: [0, 0, 0.14], r: 0.03 });
  }
  b.group({ at: [-0.52, 0.1, 0] }, () => cactusBody(b, 0.2, 0.75));
}

function cactusBody(b, r, h) {
  const ribs = (geometry) => {
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i));
      const k = 0.92 + 0.1 * Math.abs(Math.cos(a * 5));
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k);
    }
    geometry.computeVertexNormals();
    return geometry;
  };
  b.add(ribs(ellipsoid(r, h / 2, r, 40)), 0x5fae4e, { at: [0, h * 0.46, 0], bottom: P.leafDark, rough: 0.6 });
  b.add(ribs(ellipsoid(r * 0.5, h * 0.22, r * 0.5, 30)), 0x6dbb58, { at: [r * 1.15, h * 0.52, 0], rot: [0, 0, -0.35], rough: 0.6 });
  b.add(ribs(ellipsoid(r * 0.42, h * 0.17, r * 0.42, 30)), 0x6dbb58, { at: [-r * 1.05, h * 0.66, 0.02], rot: [0, 0, 0.45], rough: 0.6 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    b.add(ellipsoid(0.055, 0.03, 0.035, 10), 0xf490a8, { at: [Math.cos(a) * 0.055, h * 0.96, Math.sin(a) * 0.055], rot: [0, -a, 0.5] });
  }
  b.add(ellipsoid(0.03, 0.03, 0.03, 10), 0xffd66b, { at: [0, h * 0.98, 0] });
}

// ---- Small things -------------------------------------------------------------

function laptop(b) {
  const silver = 0xcfd2dc;
  b.box(1.5, 0.07, 1.0, silver, { r: 0.03, seg: 2, rough: 0.35 });
  b.box(1.32, 0.012, 0.46, 0x4a4c58, { at: [0, 0.067, -0.14], r: 0.006, rough: 0.6 });
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 12; i++) {
      b.box(0.09, 0.016, 0.09, 0x2f313b, { at: [-0.58 + i * 0.105, 0.072, -0.3 + row * 0.108], r: 0.01 });
    }
  b.box(0.44, 0.01, 0.26, 0xb9bdc9, { at: [0, 0.067, 0.29], r: 0.005, rough: 0.3 });
  b.group({ at: [0, 0.05, -0.49], rot: [-0.3, 0, 0] }, () => {
    b.box(1.5, 0.98, 0.05, silver, { r: 0.03, seg: 2, rough: 0.35 });
    b.box(1.4, 0.86, 0.015, 0x20222c, { at: [0, 0.07, 0.024], r: 0.006, rough: 0.15 });
    // A tiny to-do list on the screen.
    b.box(1.3, 0.76, 0.008, 0x31437f, { at: [0, 0.12, 0.031], r: 0.003, rough: 0.2, glow: 0.7 });
    [0.68, 0.5, 0.32].forEach((y, i) => {
      b.box(0.1, 0.1, 0.008, i ? 0x9db5ff : 0x7fe0a5, { at: [-0.48, y, 0.036], r: 0.003, glow: 0.9 });
      b.box(0.62 - i * 0.12, 0.05, 0.008, 0xdfe7ff, { at: [-0.05 - i * 0.06, y + 0.025, 0.036], r: 0.003, glow: 0.7 });
    });
  });
}

function deskLamp(b) {
  const c = 0x4a73d9;
  b.add(cylinder(0.27, 0.08, { segments: 28 }), c, { rough: 0.4 });
  b.add(tube([[0, 0.06, 0], [-0.04, 0.5, -0.02], [-0.1, 0.92, 0]], 0.035), c, { rough: 0.4 });
  b.add(ellipsoid(0.065, 0.065, 0.065, 14), P.blueDeep, { at: [-0.1, 0.93, 0] });
  b.add(tube([[-0.1, 0.93, 0], [0.08, 1.2, 0.08], [0.25, 1.28, 0.16]], 0.032), c, { rough: 0.4 });
  b.group({ at: [0.27, 1.27, 0.17], rot: [0.4, 0.9, 0.35] }, () => {
    b.add(lathe([[0.05, 0.12], [0.1, 0.1], [0.27, -0.2], [0.245, -0.2], [0.08, 0.06], [0, 0.06]], 28, 0.02), c, { rough: 0.4 });
    b.add(ellipsoid(0.12, 0.09, 0.12, 14), P.glow, { at: [0, -0.12, 0], glow: 3 });
  });
}

function mug(b) {
  mugShape(b, 0.19, 0.36, P.blueLight);
  b.add(ellipsoid(0.05, 0.05, 0.012, 12), P.white, { at: [0, 0.2, 0.186] });
}

function headphones(b) {
  // Resting on a little wooden stand.
  b.add(cylinder(0.3, 0.07, { segments: 28 }), P.woodDark, wood({}));
  b.box(0.1, 0.86, 0.1, P.wood, wood({ at: [0, 0.05, 0] }));
  b.box(0.3, 0.08, 0.14, P.wood, wood({ at: [0, 0.86, 0], r: 0.04, seg: 2 }));
  b.add(torus(0.33, 0.05, { arc: Math.PI, sides: 12 }), P.white, { at: [0, 0.64, 0], rough: 0.4 });
  for (const s of [-1, 1]) {
    b.add(cylinder(0.17, 0.12, { segments: 24, round: 0.04 }), P.blue, { at: [s * 0.29, 0.55, 0], rot: [0, 0, (-s * Math.PI) / 2], rough: 0.4 });
    b.add(cylinder(0.15, 0.08, { segments: 24, round: 0.035 }), P.navy, { at: [s * 0.29, 0.55, 0], rot: [0, 0, (s * Math.PI) / 2], rough: 0.9 });
  }
}

function tableLamp(b) {
  b.add(lathe([[0, 0], [0.24, 0], [0.26, 0.07], [0.12, 0.13], [0.2, 0.3], [0.17, 0.46], [0.06, 0.54], [0.05, 0.66], [0, 0.66]], 28, 0.05), P.brass, { rough: 0.35 });
  b.add(lathe([[0.42, 0.52], [0.3, 1.14], [0.27, 1.14], [0.39, 0.52]], 36, 0.02), 0xffe0a0, { glow: 0.95, rough: 0.9, texture: FABRIC });
  b.add(cylinder(0.27, 0.02, { segments: 30, round: 0.01 }), 0xfff0c4, { at: [0, 1.1, 0], glow: 1.2 });
}

function fern(b) {
  pot(b, 0.36, 0.5, P.white);
  b.group({ at: [0, 0.42, 0] }, () => foliage(b, { count: 14, length: 0.9, width: 0.48, seed: 4, height: 0.35 }));
}

function cactus(b) {
  pot(b, 0.26, 0.34, P.terracotta);
  b.group({ at: [0, 0.26, 0] }, () => cactusBody(b, 0.17, 0.62));
}

function books(b) {
  book(b, 0.86, 0.17, 0.64, P.blueDeep, [0, 0, 0], [0, 0.08, 0]);
  book(b, 0.8, 0.15, 0.58, 0xe6b877, [0.02, 0.17, 0], [0, -0.14, 0]);
  book(b, 0.74, 0.15, 0.54, P.blueLight, [-0.02, 0.32, 0.01], [0, 0.22, 0]);
}

function boba(b) {
  b.group({ rot: [0, 0.7, 0] }, () => bobaCup(b));
}

function bobaCup(b) {
  b.add(lathe([[0, 0], [0.27, 0], [0.37, 0.66], [0, 0.66]], 32, 0.09), 0xe9bd91, {
    rough: 0.9, texture: FABRIC,
    paint: (x, y) => (y > 0.5 ? P.cream : null),
  });
  const rnd = seededRandom(3);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4;
    const y = 0.07 + rnd() * 0.15;
    b.add(ellipsoid(0.05, 0.05, 0.035, 10), 0x4a2c22, { at: [Math.sin(a) * (0.28 + y * 0.14), y, Math.cos(a) * (0.28 + y * 0.14)], rot: [0, a, 0] });
  }
  b.add(lathe([[0, 0.62], [0.4, 0.62], [0.4, 0.7], [0.3, 0.84], [0, 0.88]], 32, 0.05), P.bluePale, { rough: 0.7, texture: FABRIC });
  b.add(cylinder(0.05, 0.42, { segments: 14, round: 0.015 }), P.blue, { at: [0.08, 0.78, 0], rot: [0, 0, -0.2] });
  for (const s of [-1, 1]) {
    b.add(ellipsoid(0.034, 0.042, 0.02, 12), 0x33232a, { at: [s * 0.12, 0.42, 0.335], rough: 0.2 });
    b.add(ellipsoid(0.045, 0.026, 0.014, 12), 0xf39a94, { at: [s * 0.2, 0.35, 0.3], rot: [0, s * 0.6, 0] });
  }
  b.add(tube([[-0.05, 0.375, 0.337], [-0.025, 0.352, 0.34], [0, 0.37, 0.342], [0.025, 0.352, 0.34], [0.05, 0.375, 0.337]], 0.009, { segments: 12, sides: 6 }), 0x33232a);
}

function lantern(b) {
  const frame = P.woodDark;
  b.box(0.78, 0.1, 0.78, frame, wood({ r: 0.04 }));
  b.box(0.78, 0.09, 0.78, frame, wood({ at: [0, 0.94, 0], r: 0.04 }));
  for (const x of [-0.31, 0.31]) for (const z of [-0.31, 0.31]) b.box(0.08, 0.88, 0.08, frame, wood({ at: [x, 0.08, z], r: 0.02 }));
  b.add(lathe([[0, 0], [0.36, 0], [0.1, 0.22], [0, 0.22]], 4, 0.02), P.woodDeep, { at: [0, 1.02, 0], rot: [0, Math.PI / 4, 0] });
  b.add(torus(0.1, 0.022, { segments: 18, sides: 8 }), P.brass, { at: [0, 1.32, 0], rough: 0.3 });
  b.box(0.52, 0.78, 0.52, 0xffcf7d, { at: [0, 0.12, 0], r: 0.05, seg: 2, glow: 0.85, rough: 0.3 });
  b.add(ellipsoid(0.1, 0.17, 0.1, 14), 0xfff2c8, { at: [0, 0.5, 0], glow: 2 });
}

// The cat sleeps curled up, facing the viewer.
function cat(b) {
  b.group({ rot: [0, 0.6, 0] }, () => sleepingCat(b));
}

function sleepingCat(b) {
  const orange = 0xf0a03c;
  const stripe = 0xd97a2b;
  const white = 0xfff6ea;
  const body = sdf.union(0.16,
    sdf.ellipsoid([0.12, 0.3, -0.1], [0.62, 0.33, 0.44]),
    sdf.ellipsoid([0.42, 0.27, 0.06], [0.36, 0.29, 0.37]),
    sdf.ellipsoid([-0.24, 0.24, 0.05], [0.34, 0.26, 0.34]),
  );
  const head = sdf.union(0.1,
    sdf.ellipsoid([-0.5, 0.3, 0.26], [0.31, 0.26, 0.27]),
    sdf.ellipsoid([-0.6, 0.22, 0.42], [0.14, 0.1, 0.11]),
    sdf.ellipsoid([-0.45, 0.22, 0.44], [0.14, 0.1, 0.11]),
  );
  const earA = sdf.capsule([-0.68, 0.46, 0.18], [-0.75, 0.62, 0.17], 0.09, 0.022);
  const earB = sdf.capsule([-0.36, 0.48, 0.24], [-0.32, 0.65, 0.23], 0.09, 0.022);
  const tail = sdf.union(0.05,
    sdf.capsule([0.72, 0.14, 0.02], [0.66, 0.12, 0.36], 0.115, 0.11),
    sdf.capsule([0.66, 0.12, 0.36], [0.36, 0.11, 0.52], 0.11, 0.105),
    sdf.capsule([0.36, 0.11, 0.52], [0.02, 0.1, 0.55], 0.105, 0.085),
  );
  const paws = sdf.union(0.04,
    sdf.capsule([-0.2, 0.09, 0.3], [-0.24, 0.08, 0.55], 0.085),
    sdf.capsule([-0.02, 0.09, 0.28], [-0.02, 0.08, 0.5], 0.085),
  );
  const field = sdf.union(0.05, body, sdf.union(0.04, head, earA, earB), tail, paws);
  const mesh = meshField(field, [[-1, -0.05, -0.65], [0.95, 0.75, 0.75]], 0.032);
  b.add(mesh, orange, {
    rough: 0.95, texture: TEXTURE.fur,
    paint: (x, y, z) => {
      if (paws(x, y, z) < 0.02) return white;
      if (tail(x, y, z) < 0.015) return x < 0.16 ? white : Math.sin(x * 17 + z * 6) > 0.62 ? stripe : null;
      if (head(x, y, z) < 0.03) {
        const fromNose = Math.abs(x + 0.525);
        if (z > 0.3 && (y < 0.27 || fromNose < 0.06 + (0.4 - y) * 0.3)) return white;
        if (y > 0.44 && Math.sin((x + 0.52) * 38) > 0.5) return stripe;
        return null;
      }
      if (y < 0.16 && z > 0.05) return white;
      return y > 0.3 && Math.sin(x * 15 + z * 3) > 0.68 ? stripe : null;
    },
  });
  const ink = 0x5a3626;
  for (const s of [-1, 1]) {
    const x = -0.525 + s * 0.125;
    b.add(tube([[x - 0.055, 0.335, 0.5], [x, 0.31, 0.525], [x + 0.055, 0.335, 0.5]], 0.012, { segments: 8, sides: 6 }), ink);
    b.add(ellipsoid(0.04, 0.022, 0.014, 10), 0xf7a99a, { at: [-0.525 + s * 0.2, 0.25, 0.49], rot: [0, s * 0.5, 0] });
  }
  b.add(ellipsoid(0.03, 0.02, 0.018, 10), 0xe8806f, { at: [-0.525, 0.265, 0.54] });
}

// ---- Things on the wall ---------------------------------------------------------

function shelves(b) {
  const board = (y, x, w) => {
    b.box(w, 0.16, 0.85, P.wood, wood({ at: [x, y, 0.425], r: 0.05, seg: 2 }));
    for (const s of [-1, 1]) b.box(0.12, 0.24, 0.5, P.woodDark, wood({ at: [x + s * (w / 2 - 0.45), y - 0.22, 0.26], r: 0.04 }));
  };
  board(0.25, 0.25, 3.3);
  board(-1.15, -0.2, 3.4);
  const top = 0.41;
  const low = -0.99;
  // Hanging ivy.
  b.group({ at: [-0.75, top, 0.45] }, () => {
    pot(b, 0.32, 0.42, 0xb27a52);
    b.group({ at: [0, 0.38, 0] }, () => foliage(b, { count: 15, length: 0.55, width: 0.3, seed: 44, height: 0.3 }));
    const rnd = seededRandom(12);
    for (let v = 0; v < 6; v++) {
      const x = -0.32 + v * 0.13;
      const drop = 0.75 + rnd() * 0.75;
      b.add(tube([[x * 0.6, 0.4, 0.2], [x, 0.36, 0.42], [x * 1.15, -0.1, 0.5], [x * 1.25, 0.3 - drop, 0.47]], 0.015, { sides: 5 }), P.leafDark);
      for (let i = 0; i < 8; i++) {
        const t = i / 7;
        b.add(leaf(0.23, 0.18, { bend: 0.7 }), [P.leaf, P.leafDark, P.leafLight][i % 3], {
          at: [x * (1 + t * 0.25), 0.36 - t * drop, 0.43 + Math.sin(t * 3) * 0.06], rot: [0.5 + rnd() * 0.6, (rnd() - 0.5) * 2.4, 0], rough: 0.5,
        });
      }
    }
  });
  b.group({ at: [0.15, top, 0.42] }, () => pot(b, 0.2, 0.34, P.blue));
  book(b, 0.72, 0.13, 0.55, P.cream, [0.95, top, 0.42], [0, 0.1, 0]);
  book(b, 0.66, 0.12, 0.5, 0xe4a99c, [0.95, top + 0.13, 0.42], [0, -0.08, 0]);
  b.box(0.4, 0.3, 0.36, P.white, { at: [0.95, top + 0.25, 0.42], r: 0.08, seg: 2 });
  bookRow(b, -1.75, -0.75, low, 0.42, 0.55, 0.82, 77, [P.blue, P.blueDeep, 0x4f86b8, 0xe9c99b, P.blueLight]);
  b.group({ at: [0.45, low, 0.42] }, () => b.add(lathe([[0, 0], [0.17, 0], [0.19, 0.3], [0.12, 0.36], [0.12, 0.44], [0, 0.44]], 24, 0.03), P.cream, { rough: 0.4 }));
  bookRow(b, 0.75, 1.4, low, 0.42, 0.5, 0.5, 31, [P.navy, P.blue, P.blueLight]);
}

export function framed(b, w, h, face) {
  b.box(w, h, 0.12, P.wood, wood({ at: [0, -h / 2, 0.06], r: 0.05, seg: 2 }));
  b.box(w - 0.2, h - 0.2, 0.03, face, { at: [0, -h / 2 + 0.1, 0.115], r: 0.012, rough: 0.95, texture: FABRIC });
}

// Tick with its lowest point at `at`.
function checkMark(b, at, size, color) {
  const width = size * 0.2;
  b.group({ at, rot: [0, 0, -Math.PI / 4] }, () => {
    b.box(width, size, 0.025, color, { at: [0, -width / 2, 0], r: 0.01 });
    b.box(size * 0.52, width, 0.025, color, { at: [-size * 0.26 + width / 2, -width / 2, 0], r: 0.01 });
  });
}

function poster(b) {
  framed(b, 1.3, 1.1, P.cream);
  checkMark(b, [-0.09, -0.24, 0.145], 0.66, P.blue);
}

function pinboard(b) {
  framed(b, 1.9, 2.1, 0xdca36b);
  // Papers hang from their pin and flap in the wind.
  const below = (pin) => (x, y) => (pin - y) * 0.4;
  const note = (x, y, w, h, color, tilt, pin) => b.group({ at: [x, y, 0.15], rot: [0, 0, tilt] }, () => {
    b.swaying(below(y + h / 2 - 0.09), () => b.box(w, h, 0.02, color, { at: [0, -h / 2, 0], r: 0.008, rough: 0.95 }));
    b.add(ellipsoid(0.045, 0.045, 0.04, 12), pin, { at: [0, h / 2 - 0.09, 0.03], rough: 0.3 });
  });
  note(-0.2, 0.5, 0.75, 0.66, 0x3fae67, 0.05, P.white);
  b.swaying(below(0.74), () => checkMark(b, [-0.24, 0.32, 0.165], 0.36, P.white));
  note(-0.42, -0.36, 0.6, 0.5, P.blueLight, -0.06, P.blueDeep);
  note(0.34, -0.42, 0.62, 0.68, P.white, 0.08, 0xe0685a);
  b.swaying(below(-0.17), () => {
    for (let i = 0; i < 3; i++) b.box(0.38, 0.03, 0.015, P.blueLight, { at: [0.34, -0.34 - i * 0.13, 0.165], rot: [0, 0, 0.08], r: 0.005 });
  });
  note(0.56, 0.44, 0.42, 0.44, 0xffd98a, -0.09, P.blue);
}

function clock(b) {
  b.group({ rot: [Math.PI / 2, 0, 0] }, () => {
    b.add(cylinder(0.7, 0.2, { segments: 44, round: 0.06 }), P.blue, { rough: 0.4 });
    b.add(cylinder(0.56, 0.03, { segments: 44, round: 0.01 }), P.white, { at: [0, 0.185, 0] });
  });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    b.box(0.035, i % 3 ? 0.06 : 0.11, 0.02, P.navy, { at: [Math.sin(a) * 0.46, Math.cos(a) * 0.46 - 0.03, 0.225], r: 0.008 });
  }
  b.add(ellipsoid(0.05, 0.05, 0.04, 14), P.navy, { at: [0, 0, 0.235] });
}

// Clock hands are separate so they can show the real time.
export function buildClockHand(length, width) {
  const b = new ModelBuilder();
  b.box(width, length, 0.025, P.navy, { at: [0, -0.05, 0], r: 0.01 });
  return b.build();
}

// ---- Reward chest -----------------------------------------------------------------

function pedestal(b) {
  b.box(1.7, 0.14, 1.5, 0xe9d2bd, { r: 0.06, seg: 2, texture: TEXTURE.clay });
  b.box(1.48, 0.12, 1.28, P.white, { at: [0, 0.13, 0], r: 0.05, seg: 2, texture: TEXTURE.clay });
}

const CHEST = { w: 1.2, h: 0.55, d: 0.85, y: 0.25 };

export function buildChestBody() {
  const b = new ModelBuilder();
  const { w, h, d, y } = CHEST;
  b.box(w, h, d, P.wood, wood({ at: [0, y, 0], bottom: P.woodDark }));
  b.box(w - 0.16, 0.05, d - 0.16, 0xffc860, { at: [0, y + h - 0.03, 0], glow: 0.7 });
  for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) b.box(0.13, h + 0.02, d + 0.05, P.blue, { at: [x, y - 0.01, 0], r: 0.03, rough: 0.4 });
  b.box(w + 0.03, 0.1, d + 0.03, P.woodDeep, wood({ at: [0, y, 0], r: 0.03 }));
  return b.build();
}

// Hinged at its back edge, which is the origin.
export function buildChestLid() {
  const b = new ModelBuilder();
  const { w, d } = CHEST;
  const profile = (width, grow, color, extra) => {
    const g = cylinder(d / 2 + grow, width, { segments: 32, round: 0.04 });
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setZ(i, 0);
    g.computeVertexNormals();
    // Lay the half cylinder on its side, flat face down.
    b.add(g, color, { at: [width / 2, 0, d / 2], rot: [Math.PI / 2, 0, Math.PI / 2], ...extra });
  };
  profile(w, 0, P.woodLight, wood({}));
  b.group({ at: [-w / 2 + 0.1, 0, 0] }, () => profile(0.13, 0.035, P.blue, { rough: 0.4 }));
  b.group({ at: [w / 2 - 0.1, 0, 0] }, () => profile(0.13, 0.035, P.blue, { rough: 0.4 }));
  b.box(0.26, 0.3, 0.1, P.brass, { at: [0, -0.17, d + 0.02], r: 0.04, seg: 2, rough: 0.3 });
  b.box(0.06, 0.1, 0.03, P.woodDeep, { at: [0, -0.08, d + 0.065], r: 0.01 });
  return b.build();
}

export const CHEST_HINGE = [0, CHEST.y + CHEST.h, -CHEST.d / 2];

// ---- Registry ------------------------------------------------------------------------

const BUILDERS = {
  desk, chair, bed, bookcase, nightstand, dresser, beanbag, rug, roundrug: roundRug, doormat,
  table: coffeeTable, plant: cornerPlant, bookcrate: bookCrate, pedestal,
  laptop, desklamp: deskLamp, mug, headphones, lamp: tableLamp, fern, cactus, books, boba, lantern, cat,
  shelves, poster, pinboard, clock,
  ...COZY_BUILDERS,
};

// Light sources that belong to an item: position in item space, and strength.
export const ITEM_LIGHTS = {
  lamp: { at: [0, 1.25, 0.25], color: 0xff9d45, power: 18, reach: 7, halo: [0, 0.85, 0, 2.6] },
  lantern: { at: [0, 1.0, 0.75], color: 0xffa24a, power: 13, reach: 6, halo: [0, 0.55, 0, 2.1] },
  desklamp: { at: [0.42, 0.95, 0.3], color: 0xffb060, power: 3.5, reach: 4, halo: [0.33, 1.12, 0.24, 0.9] },
  ...COZY_LIGHTS,
};

const cache = new Map();

export function itemGeometry(id) {
  if (!cache.has(id)) {
    const b = new ModelBuilder();
    BUILDERS[id](b);
    cache.set(id, b.build());
  }
  return cache.get(id);
}
