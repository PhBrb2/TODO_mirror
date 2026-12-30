// The room itself: stone floor, block walls, window, and the small garden around it.
import { TEXTURE, ModelBuilder, buildingBlock, ellipsoid, hideUndersides, leaf, seededRandom } from "./room-geometry.js";
import { WALL_HEIGHT, WINDOW, windowCenter } from "./room-layout.js";
import { PALETTE as P } from "./room-parts.js";

const WALL_DEPTH = 0.85;
const BASE_DEPTH = 1.5;
const COURSES = 5;
const WALL_TOP = WALL_HEIGHT + 0.3;
const FLOOR_COLOR = 0xfff4ea;
const FLOOR_LOW = 0xb9aebd;
const FLOOR_JOINT = 0xa87f72;
const WALL_COLOR = 0x9fb8fa;
const WALL_JOINT = 0x6673b4;
const TOP_COLOR = 0xb4cdff;
const PALE = { color: 0xf6f1f6, low: 0xcfc6d2 };
// Joints between the blocks, and the round outer edges of walls and floor.
const JOINT = 0.06;
const ROUND = 0.15;
// Corners between four blocks, and how far single blocks stand back.
const CORNER = 0.12;
const SHIFT = 0.055;
const FAR = 9;

function mix(a, b, t) {
  const channel = (shift) => Math.round(((a >> shift) & 255) + (((b >> shift) & 255) - ((a >> shift) & 255)) * t);
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}

const shade = (color, k) => (k > 0 ? mix(color, 0xffffff, k) : mix(color, 0x000000, -k));

function block(b, from, to, body, color, texture) {
  b.add(buildingBlock(from, to, body, { r: JOINT, round: ROUND, corner: CORNER }), color, { rough: 0.85, texture });
}

// Fills a box with stone blocks: an upper course of light ones on darker ones.
// Only the blocks at its surface are built, around a solid core.
function stone(b, from, to, seed, { color = FLOOR_COLOR, low = FLOOR_LOW, course = 0.6 } = {}) {
  const rnd = seededRandom(seed);
  const cuts = (k) => {
    const count = Math.max(1, Math.round(to[k] - from[k]));
    return Array.from({ length: count + 1 }, (_, i) => from[k] + ((to[k] - from[k]) * i) / count);
  };
  const [xs, zs] = [cuts(0), cuts(2)];
  const ys = [to[1]];
  for (let y = to[1] - course; y > from[1] + 0.3; y -= 0.95) ys.push(y);
  ys.push(from[1]);
  const inset = 0.1;
  b.box(to[0] - from[0] - inset * 2, to[1] - from[1] - inset * 2, to[2] - from[2] - inset * 2, FLOOR_JOINT, {
    at: [(from[0] + to[0]) / 2, from[1] + inset, (from[2] + to[2]) / 2], r: 0.02, rough: 1,
  });
  for (let j = 0; j < ys.length - 1; j++) {
    for (let i = 0; i < xs.length - 1; i++) {
      for (let k = 0; k < zs.length - 1; k++) {
        const edge = i === 0 || k === 0 || i === xs.length - 2 || k === zs.length - 2;
        if (j > 0 && !edge) continue;
        // Most blocks are alike; a few stand out.
        const odd = rnd();
        let tone = shade(j ? low : color, (rnd() - 0.5) * 0.1);
        if (!j && odd > 0.88) tone = mix(tone, 0xf4d0b6, 0.5);
        if (!j && odd < 0.1) tone = mix(tone, 0xfffaf2, 0.6);
        // The lower blocks stand back a little.
        const sunk = j ? 0.03 : 0;
        const body = { from: [from[0] + sunk, from[1], from[2] + sunk], to: [to[0] - sunk, ys[j ? 1 : 0], to[2] - sunk] };
        if (!j) body.from[1] -= FAR;
        // Furniture stands on the floor, so its blocks only sink, and barely.
        const sink = j ? 0 : rnd() * SHIFT * 0.3;
        body.to[1] -= sink;
        block(b,
          [Math.max(body.from[0], xs[i]), ys[j + 1], Math.max(body.from[2], zs[k])],
          [Math.min(body.to[0], xs[i + 1]), ys[j] - sink, Math.min(body.to[2], zs[k + 1])],
          j ? { ...body, to: [body.to[0], to[1] + FAR, body.to[2]] } : body, tone, TEXTURE.floor);
      }
    }
  }
}

function wall(b, size, hole, seed) {
  // Built along +x with its inner face at z = 0; `hole` is [from, to] or null.
  const rnd = seededRandom(seed);
  const spread = (x0, x1) => {
    const count = Math.max(1, Math.round((x1 - x0) / 1.2));
    return Array.from({ length: count }, (_, i) => [x0 + ((x1 - x0) * i) / count, x0 + ((x1 - x0) * (i + 1)) / count]);
  };
  const beside = hole ? [...spread(0, hole[0]), ...spread(hole[1], size)] : spread(0, size);
  const height = WALL_TOP / COURSES;
  const put = (x0, x1, y0, y1) => {
    const top = y1 > WALL_TOP - 0.01;
    const odd = rnd();
    let tone = shade(top ? mix(WALL_COLOR, TOP_COLOR, 0.6) : WALL_COLOR, (rnd() - 0.5) * 0.07);
    tone = mix(tone, rnd() > 0.5 ? 0xacb4f2 : 0x98bcfc, rnd() * 0.3);
    if (odd > 0.9) tone = mix(tone, 0x8ba6ee, 0.45);
    // Only the top and the free end are outer edges. The corner block joins the
    // other wall, so its inner side is none.
    const corner = x1 <= 0;
    const back = rnd() * SHIFT;
    const body = { from: [hole ? -FAR : -WALL_DEPTH, -FAR, -WALL_DEPTH], to: [size, WALL_TOP, corner ? FAR : -back] };
    block(b, [x0, y0, -WALL_DEPTH], [x1, y1, corner ? 0 : -back], body, tone, TEXTURE.wall);
  };
  const core = (x0, x1, y0, y1) => b.box(x1 - x0, y1 - y0, WALL_DEPTH - 0.24, WALL_JOINT, { at: [(x0 + x1) / 2, y0, -WALL_DEPTH / 2], r: 0.02, rough: 1 });
  for (const [x0, x1] of beside) for (let j = 0; j < COURSES; j++) put(x0, x1, j * height, (j + 1) * height);
  if (!hole) {
    // This wall also has the corner.
    for (let j = 0; j < COURSES; j++) put(-WALL_DEPTH, 0, j * height, (j + 1) * height);
    core(-WALL_DEPTH + 0.1, size - 0.1, 0, WALL_TOP - 0.1);
    return;
  }
  // The cores reach the edge of the window, because they shape its sunlight.
  core(0, hole[0], 0, WALL_TOP - 0.1);
  core(hole[1], size - 0.1, 0, WALL_TOP - 0.1);
  core(hole[0] - 0.1, hole[1] + 0.1, 0, WINDOW.bottom);
  core(hole[0] - 0.1, hole[1] + 0.1, WINDOW.top, WALL_TOP - 0.1);
  for (const [x0, x1] of spread(hole[0], hole[1])) {
    put(x0, x1, 0, height);
    put(x0, x1, height, WINDOW.bottom);
    put(x0, x1, WINDOW.top, WALL_TOP);
  }
}

function windowFrame(b, center) {
  const w = WINDOW.width;
  const h = WINDOW.top - WINDOW.bottom;
  const mid = WINDOW.bottom;
  const wood = { texture: TEXTURE.wood, rough: 0.6 };
  const light = 0xf0bf85;
  b.group({ at: [0, 0, center], rot: [0, Math.PI / 2, 0] }, () => {
    for (const s of [-1, 1]) b.box(0.32, h + 0.1, 0.5, light, { ...wood, at: [s * (w / 2 - 0.02), mid - 0.05, -0.1], r: 0.06, seg: 2 });
    b.box(w + 0.62, 0.34, 0.6, light, { ...wood, at: [0, mid + h - 0.1, -0.04], r: 0.07, seg: 2 });
    b.box(w + 0.62, 0.28, 0.78, light, { ...wood, at: [0, mid - 0.2, 0.06], r: 0.07, seg: 2 });
    b.box(0.17, h, 0.2, P.woodLight, { ...wood, at: [0, mid, -0.25] });
    b.box(w - 0.3, 0.1, 0.2, P.woodLight, { ...wood, at: [0, mid + h * 0.52, -0.25] });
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

  stone(b, [outer, -BASE_DEPTH, outer], [size, 0, size], 21);
  wall(b, size, null, 4);
  // The window wall runs along z; mirror it so that its inner face looks to +x.
  b.group({ rot: [0, Math.PI / 2, 0], scale: [-1, 1, 1] }, () => wall(b, size, [center - WINDOW.width / 2, center + WINDOW.width / 2], 8));
  windowFrame(b, center);

  // Outer stone columns behind the right-hand wall, one with a plant on top.
  const far = size - 2.6;
  stone(b, [far, -BASE_DEPTH, outer - 1.25], [far + 2.6, 5.1, outer + 0.05], 31);
  stone(b, [far - 1.2, -BASE_DEPTH, outer - 1.1], [far + 0.2, 4.5, outer + 0.05], 32, PALE);
  planter(b, [far + 1.35, 5.1, outer - 0.65], 1.05);

  // Ledge to the right, lower entrance step in front, planting bed by the railing.
  stone(b, [size - 0.3, -BASE_DEPTH, 0.05], [size + 0.9, -0.42, 3], 33);
  stone(b, [2, -1.35, size - 0.3], [4, -0.8, size + 2], 34, PALE);
  stone(b, [outer, -BASE_DEPTH, size - 0.3], [1.9, -0.3, size + 1], 35);
  bush(b, [1.25, -0.3, size + 0.5], 0.5, 3);
  b.group({ at: [-0.2, -0.3, size + 0.5] }, () => planter(b, [0, 0, 0], 0.85));
  const rail = { texture: TEXTURE.wood, rough: 0.65, bottom: 0xd9a272 };
  for (const x of [0.25, 1.05, 1.85]) b.box(0.26, 0.95, 0.26, 0xefc093, { ...rail, at: [x, 0, size - 0.22] });
  b.box(2.05, 0.26, 0.36, 0xf3c79c, { ...rail, at: [1.05, 0.88, size - 0.22], r: 0.07, seg: 2 });
  return hideUndersides(b.build());
}

export const SHELL_WALL_DEPTH = WALL_DEPTH;
