// Colours and small building blocks shared by all item models.
import { TEXTURE, cylinder, lathe, leaf, seededRandom, torus } from "./room-geometry.js";

export const PALETTE = {
  wood: 0xdb9a5a,
  woodLight: 0xeab87a,
  woodDark: 0xbb7c44,
  woodDeep: 0x9a6038,
  blue: 0x5a8af2,
  blueLight: 0x94b6fa,
  bluePale: 0xcadbfd,
  blueDeep: 0x3f66d0,
  navy: 0x2c3a73,
  cream: 0xfbeedd,
  white: 0xf7f3f0,
  leaf: 0x74c04c,
  leafDark: 0x4f9c40,
  leafLight: 0x94d062,
  soil: 0x5b3a28,
  terracotta: 0xc9713f,
  charcoal: 0x3a3b46,
  brass: 0xe0a64a,
  glow: 0xffd68a,
};
const P = PALETTE;
export const TAU = Math.PI * 2;
const WOOD = { texture: TEXTURE.wood, rough: 0.6 };
export const FABRIC = TEXTURE.fabric;

export const wood = (extra) => ({ ...WOOD, ...extra });

// ---- Shared building blocks -------------------------------------------------

export function pot(b, radius, height, color, extra = {}) {
  b.add(lathe([
    [0, 0], [radius * 0.68, 0], [radius * 0.98, height * 0.9], [radius * 1.02, height],
    [radius * 0.86, height], [radius * 0.82, height * 0.86], [0, height * 0.86],
  ], 28, radius * 0.12), color, { rough: 0.45, texture: TEXTURE.clay, ...extra });
  b.add(cylinder(radius * 0.83, 0.03, { round: 0.01 }), P.soil, { at: [0, height * 0.85, 0], rough: 1 });
}

// Rosette of arching leaves, tallest in the middle.
export function foliage(b, { count, length, width, seed, height = 0.3, colors = [P.leaf, P.leafDark, P.leafLight], spread = 1 }) {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const yaw = i * 2.39996 + rnd() * 0.3;
    const pitch = -1.35 + spread * (0.16 + t * 0.66) + (rnd() - 0.5) * 0.15;
    const size = (1.05 - t * 0.3) * (0.92 + rnd() * 0.16);
    const lift = height * (1 - t) * 0.6;
    b.add(leaf(length * size, width * size, { bend: 0.35 + t * 0.6, fold: 0.35 }), colors[Math.floor(rnd() * colors.length)], {
      at: [Math.sin(yaw) * 0.03, lift, Math.cos(yaw) * 0.03],
      rot: [pitch, yaw, 0],
      rough: 0.5,
    });
  }
}

export function book(b, w, h, d, cover, at, rot = [0, 0, 0]) {
  // Lies flat, spine towards +z.
  b.group({ at, rot }, () => {
    b.box(w, h * 0.16, d, cover, { r: 0.02, texture: FABRIC });
    b.box(w, h * 0.16, d, cover, { at: [0, h * 0.84, 0], r: 0.02, texture: FABRIC });
    b.box(w * 0.94, h * 0.72, d * 0.94, P.cream, { at: [0, h * 0.14, -d * 0.02], r: 0.01, rough: 0.9 });
    b.box(w, h, d * 0.08, cover, { at: [0, 0, d * 0.47], r: 0.03, texture: FABRIC });
  });
}

// Row of upright books along x, spines facing +z.
export function bookRow(b, x0, x1, y, z, depth, height, seed, colors) {
  const rnd = seededRandom(seed);
  let x = x0;
  while (x < x1 - 0.08) {
    const w = 0.1 + rnd() * 0.09;
    if (x + w > x1) break;
    const h = height * (0.78 + rnd() * 0.22);
    const color = colors[Math.floor(rnd() * colors.length)];
    b.box(w - 0.012, h, depth, color, { at: [x + w / 2, y, z], r: 0.025, rough: 0.7, texture: FABRIC });
    b.box(w - 0.008, h * 0.06, depth, P.cream, { at: [x + w / 2, y + h * 0.74, z + 0.006], r: 0.01 });
    x += w;
  }
}

export const BOOK_COLORS = [P.blue, P.blueDeep, P.blueLight, 0x4f86b8, 0xe9c99b, 0xd98a56, 0x5f9f8a, P.cream];

export function mugShape(b, r, h, color) {
  b.add(lathe([[0, 0], [r * 0.88, 0], [r, h * 0.2], [r, h], [r * 0.84, h], [r * 0.82, h * 0.2], [0, h * 0.16]], 24, 0.02), color, { rough: 0.35, texture: TEXTURE.clay });
  b.add(cylinder(r * 0.83, 0.02, { round: 0.005 }), 0x7a4a2c, { at: [0, h * 0.82, 0], rough: 0.25 });
  b.add(torus(h * 0.28, r * 0.15, { arc: Math.PI, segments: 14 }), color, { at: [r * 0.95, h * 0.5, 0], rot: [0, 0, -Math.PI / 2], rough: 0.35 });
}
