// The room itself: stone floor, block walls, window, and the small garden around it.
import { TEXTURE, ModelBuilder, ellipsoid, leaf, seededRandom } from "./room-geometry.js";
import { WALL_HEIGHT, WINDOW, windowCenter } from "./room-layout.js";
import { PALETTE as P } from "./room-parts.js";

const WALL_DEPTH = 0.85;
const BASE_DEPTH = 1.5;
const CAP_HEIGHT = 0.4;
const FLOOR_COLOR = 0xfedcb8;
const FLOOR_LOW = 0xb48a86;
const WALL_COLOR = 0x9cb0f6;
const CAP_COLOR = 0xaccaff;

// Floor and walls are large, softly rounded bodies. Their tiles are only faint
// dents that the surface shader draws (see room-textures.js).
function stone(b, from, to, { r = 0.2, color = FLOOR_COLOR, bottom = FLOOR_LOW } = {}) {
  b.box(to[0] - from[0], to[1] - from[1], to[2] - from[2], color, {
    at: [(from[0] + to[0]) / 2, from[1], (from[2] + to[2]) / 2],
    r, seg: 5, rough: 0.85, texture: TEXTURE.floor, bottom,
  });
}

function wall(b, size, hole) {
  // Built along +x with its inner face at z = 0; `hole` is [from, to] or null.
  const part = (x0, x1, y0, y1, r) => b.box(x1 - x0, y1 - y0, WALL_DEPTH, WALL_COLOR, {
    at: [(x0 + x1) / 2, y0, -WALL_DEPTH / 2], r, seg: r > 0.1 ? 5 : 1, rough: 0.88, texture: TEXTURE.wall,
  });
  const start = -WALL_DEPTH;
  if (hole) {
    part(start, hole[0], -0.3, WALL_HEIGHT + 0.2, 0.2);
    part(hole[1], size, -0.3, WALL_HEIGHT + 0.2, 0.2);
    // These reach into their neighbours, which hides the seams.
    part(hole[0] - 0.4, hole[1] + 0.4, -0.3, WINDOW.bottom, 0.02);
    part(hole[0] - 0.4, hole[1] + 0.4, WINDOW.top, WALL_HEIGHT + 0.1, 0.02);
  } else {
    part(start, size, -0.3, WALL_HEIGHT + 0.2, 0.2);
  }
  b.box(size - start + 0.04, CAP_HEIGHT, WALL_DEPTH + 0.06, CAP_COLOR, {
    at: [(size + start) / 2, WALL_HEIGHT - 0.1, -WALL_DEPTH / 2], r: 0.18, seg: 5, rough: 0.8, texture: TEXTURE.wall,
  });
}

function windowFrame(b, center) {
  const w = WINDOW.width;
  const h = WINDOW.top - WINDOW.bottom;
  const mid = WINDOW.bottom;
  const wood = { texture: TEXTURE.wood, rough: 0.6 };
  const light = 0xf0bf85;
  b.group({ at: [0, 0, center], rot: [0, Math.PI / 2, 0] }, () => {
    for (const s of [-1, 1]) b.box(0.32, h + 0.1, 0.5, light, { ...wood, at: [s * (w / 2 - 0.02), mid - 0.05, -0.1], r: 0.06, seg: 2 });
    b.box(w + 0.62, 0.34, 0.6, light, { ...wood, at: [0, mid + h - 0.12, -0.04], r: 0.07, seg: 2 });
    b.box(w + 0.62, 0.28, 0.78, light, { ...wood, at: [0, mid - 0.2, 0.06], r: 0.07, seg: 2 });
    b.box(0.17, h, 0.2, P.woodLight, { ...wood, at: [0, mid, -0.25] });
    b.box(w - 0.3, 0.16, 0.2, P.woodLight, { ...wood, at: [0, mid + h * 0.52, -0.25] });
  });
}

function bush(b, at, radius, seed) {
  const rnd = seededRandom(seed);
  b.group({ at }, () => {
    b.add(ellipsoid(radius * 0.8, radius * 0.6, radius * 0.8, 14), P.leafDark, { at: [0, radius * 0.4, 0] });
    for (let i = 0; i < 46; i++) {
      const yaw = i * 2.4;
      const up = 1 - (i / 46) * 1.1;
      const ring = Math.sqrt(Math.max(0, 1 - up * up));
      b.add(leaf(radius * 0.6, radius * 0.34, { bend: 0.7 }), [P.leaf, P.leafDark, 0x4b9a38][i % 3], {
        at: [Math.sin(yaw) * ring * radius * 0.65, radius * (0.4 + up * 0.42), Math.cos(yaw) * ring * radius * 0.65],
        rot: [-up * 1.2 + rnd() * 0.4, yaw, 0], rough: 0.6,
      });
    }
  });
}

function planter(b, at, scale) {
  b.group({ at, scale }, () => {
    b.box(0.9, 0.75, 0.9, P.white, { r: 0.14, seg: 3, bottom: 0xd9cdd0, rough: 0.5, texture: TEXTURE.clay });
    b.box(0.72, 0.04, 0.72, P.soil, { at: [0, 0.73, 0], r: 0.02 });
    const rnd = seededRandom(90);
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      b.add(leaf(1.15 - t * 0.3, 0.6, { bend: 0.35 + t * 0.6 }), [P.leaf, P.leafLight, P.leafDark][i % 3], {
        at: [0, 0.74 + (1 - t) * 0.2, 0], rot: [-1.2 + t * 0.75, i * 2.4 + rnd() * 0.3, 0], rough: 0.5,
      });
    }
  });
}

export function shellGeometry(size) {
  const b = new ModelBuilder();
  const center = windowCenter(size);
  const outer = -WALL_DEPTH - 0.02;

  stone(b, [outer, -BASE_DEPTH, outer], [size, 0, size], { r: 0.24 });
  wall(b, size, null);
  // The window wall runs along z; mirror it so that its inner face looks to +x.
  b.group({ rot: [0, Math.PI / 2, 0], scale: [-1, 1, 1] }, () => wall(b, size, [center - WINDOW.width / 2, center + WINDOW.width / 2]));
  // Skirting boards.
  b.box(size, 0.24, 0.1, P.woodLight, { texture: TEXTURE.wood, rough: 0.6, at: [size / 2, 0, 0.04], r: 0.03 });
  b.box(0.1, 0.24, size, P.woodLight, { texture: TEXTURE.wood, rough: 0.6, at: [0.04, 0, size / 2], r: 0.03 });
  windowFrame(b, center);

  // Outer stone columns behind the right-hand wall, one with a plant on top.
  const far = size - 2.6;
  stone(b, [far, -BASE_DEPTH, outer - 1.25], [far + 2.6, 5.1, outer + 0.05]);
  stone(b, [far - 1.2, -BASE_DEPTH, outer - 1.1], [far + 0.2, 4.5, outer + 0.05]);
  planter(b, [far + 1.35, 5.1, outer - 0.65], 1.05);

  // Ledge to the right, lower entrance step in front, planting bed by the railing.
  stone(b, [size - 0.3, -BASE_DEPTH, 0.05], [size + 0.9, -0.42, 3]);
  stone(b, [2, -1.35, size - 0.3], [4, -0.8, size + 2], { color: 0xfff4ec, bottom: 0xd8c3c2 });
  stone(b, [outer, -BASE_DEPTH, size - 0.3], [1.9, -0.3, size + 1]);
  bush(b, [1.25, -0.3, size + 0.5], 0.5, 3);
  b.group({ at: [-0.2, -0.3, size + 0.5] }, () => planter(b, [0, 0, 0], 0.85));
  const rail = { texture: TEXTURE.wood, rough: 0.65, bottom: 0xd9a272 };
  for (const x of [0.25, 1.05, 1.85]) b.box(0.26, 0.95, 0.26, 0xefc093, { ...rail, at: [x, 0, size - 0.22] });
  b.box(2.05, 0.26, 0.36, 0xf3c79c, { ...rail, at: [1.05, 0.88, size - 0.22], r: 0.07, seg: 2 });
  return b.build();
}

export const SHELL_WALL_DEPTH = WALL_DEPTH;
