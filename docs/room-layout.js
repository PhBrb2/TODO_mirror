// Where things go in the room. Pure data and arithmetic (no three.js), so the
// rules can be reused and tested without rendering anything.
//
// Units: one floor tile. The back corner of the room is (0, 0); "x" and "z"
// run along the two walls towards the viewer.
//  - kind "floor": stands on the floor and blocks its footprint
//  - kind "rug":   lies flat, other items may stand on it
//  - kind "small": stands on the floor or on any item that offers a surface
//  - kind "wall":  hangs on wall "x" (the window wall) or wall "z"
//  - kind "sill":  stands on the window sill, wherever the window is
//  - kind "pet":   has no fixed place, see room-pet.js
//
// size = [width, depth] (wall items: [width, height]). `tops` lists the furniture a
// small item likes to stand on, best first, and where on it.
// Where items go until the player moves them is decided in room-arrange.js.

export const WALL_HEIGHT = 5.7;
export const WINDOW = { width: 3.6, bottom: 1.9, top: 4.75 };
const GRID = 0.5;
const SILL_TOP = 1.98;
// How thick the rugs are.
export const RUG_HEIGHT = { rug: 0.085, roundrug: 0.08, doormat: 0.1 };

export const ITEMS = {
  rug: { kind: "rug", size: [4.8, 3.6] },
  roundrug: { kind: "rug", size: [5, 5], round: true },
  doormat: { kind: "rug", size: [1.7, 1.2] },

  desk: {
    kind: "floor", size: [4.8, 2.1],
    surface: { y: 1.95, size: [4.5, 1.8] },
  },
  bed: {
    kind: "floor", size: [3.2, 4.7],
    surface: { y: 1.47, size: [2.6, 2.4], center: [0, 0.7] },
  },
  bookcase: {
    kind: "floor", size: [2, 1],
    surface: { y: 4.15, size: [1.7, 0.7] },
  },
  nightstand: {
    kind: "floor", size: [1.4, 1.4],
    surface: { y: 1.2, size: [1.1, 1.1] },
  },
  dresser: {
    kind: "floor", size: [1.5, 1.4],
    surface: { y: 1.6, size: [1.2, 1.1] },
  },
  table: {
    kind: "floor", size: [3.4, 1.7],
    surface: { y: 1.12, size: [3, 1.3] },
  },
  chair: { kind: "floor", size: [1.8, 1.8] },
  beanbag: { kind: "floor", size: [2.2, 2.2] },
  plant: { kind: "floor", size: [1.3, 1.3] },
  pedestal: { kind: "floor", size: [1.7, 1.5] },
  bookcrate: { kind: "floor", size: [1.7, 1] },

  fireplace: {
    kind: "floor", size: [3, 1.4],
    surface: { y: 2.32, size: [1.2, 0.9] },
  },
  armchair: {
    kind: "floor", size: [2.4, 2.1],
    surface: { y: 1.05, size: [0.9, 0.7], center: [0, 0.15] },
  },
  floorlamp: { kind: "floor", size: [1.6, 1.2] },
  retrotv: { kind: "floor", size: [2, 1.2] },
  pouf: {
    kind: "floor", size: [1.8, 1.8],
    surface: { y: 0.79, size: [1.1, 1.1] },
  },
  readingtent: { kind: "floor", size: [3, 3] },
  arcade: { kind: "floor", size: [1.6, 1.6] },
  fan: { kind: "floor", size: [1.2, 1.2] },
  coatrack: { kind: "floor", size: [1.4, 1.4] },

  laptop: { kind: "small", size: [1.5, 1.1], tops: [{ on: "desk", x: 0, z: 0.1 }, { on: "table", x: 0, z: 0 }] },
  desklamp: { kind: "small", size: [0.7, 0.7], tops: [{ on: "desk", x: 1.4, z: -0.45 }, { on: "dresser", x: 0, z: 0 }] },
  mug: { kind: "small", size: [0.55, 0.5], tops: [{ on: "desk", x: 1.4, z: 0.45 }, { on: "table", x: -1.1, z: -0.1 }] },
  headphones: { kind: "small", size: [0.8, 0.8], tops: [{ on: "desk", x: -1.5, z: 0.1 }, { on: "table", x: 0, z: 0 }] },
  lamp: { kind: "small", size: [0.9, 0.9], tops: [{ on: "nightstand", x: 0, z: 0 }, { on: "dresser", x: 0, z: 0 }] },
  fern: { kind: "small", size: [0.9, 0.9], tops: [{ on: "dresser", x: 0, z: 0 }] },
  cactus: { kind: "small", size: [0.6, 0.6], tops: [{ on: "bookcase", x: 0.6, z: 0 }, { on: "table", x: 0, z: -0.2 }, { on: "desk", x: -1.9, z: -0.5 }] },
  books: { kind: "small", size: [0.9, 0.7], tops: [{ on: "pouf", x: 0, z: 0 }, { on: "table", x: -1, z: 0.1 }, { on: "desk", x: 0.4, z: -0.6 }] },
  boba: { kind: "small", size: [0.8, 0.8], tops: [{ on: "table", x: 1.3, z: 0 }, { on: "bed", x: 0.8, z: 0.9 }] },
  lantern: { kind: "small", size: [0.8, 0.8] },
  cat: { kind: "pet", size: [1, 1] },

  radio: { kind: "small", size: [1.3, 0.6], tops: [{ on: "bookcase", x: -0.3, z: 0 }, { on: "table", x: 0, z: 0 }] },
  candles: { kind: "small", size: [1.1, 0.9], tops: [{ on: "fireplace", x: 0, z: 0 }, { on: "table", x: 0, z: 0 }] },
  pencilcup: { kind: "small", size: [0.5, 0.5], tops: [{ on: "desk", x: 2.1, z: -0.55 }, { on: "table", x: 0.6, z: -0.3 }] },
  flowervase: { kind: "small", size: [0.7, 0.7], tops: [{ on: "desk", x: -1.75, z: -0.6 }, { on: "table", x: 0, z: 0 }] },
  cake: { kind: "small", size: [1, 1], tops: [{ on: "table", x: 0.45, z: 0 }, { on: "pouf", x: 0, z: 0 }] },
  teddy: { kind: "small", size: [1.1, 1.1], tops: [{ on: "armchair", x: 0, z: 0.1 }] },
  cushions: { kind: "small", size: [1.7, 1.7] },
  teaset: { kind: "small", size: [1.5, 1], tops: [{ on: "table", x: -0.8, z: 0 }] },
  slippers: { kind: "small", size: [1, 1] },
  gift: { kind: "small", size: [1.1, 1.1] },
  toytrain: { kind: "small", size: [2.4, 2.4] },
  mushroomlamp: { kind: "small", size: [0.95, 0.95], tops: [{ on: "dresser", x: 0, z: 0 }] },
  bunny: { kind: "small", size: [1.4, 1.3] },
  hamster: { kind: "small", size: [2.5, 1.5] },
  aquarium: { kind: "small", size: [1.7, 0.9], tops: [{ on: "table", x: 0, z: 0 }] },

  photogarland: { kind: "wall", size: [3.7, 1.4] },
  shelves: { kind: "wall", size: [3.8, 2.6] },
  poster: { kind: "wall", size: [1.3, 1.1] },
  pinboard: { kind: "wall", size: [1.9, 2.1] },
  clock: { kind: "wall", size: [1.4, 1.4] },

  recordplayer: {
    kind: "floor", size: [3, 1.1],
    surface: { y: 1.12, size: [1.4, 0.9], center: [0.75, 0] },
  },
  vacuum: { kind: "floor", size: [1.1, 1.15] },
  telescope: { kind: "floor", size: [1.5, 1.5] },
  fountain: { kind: "floor", size: [2.1, 2.1] },
  popcorn: { kind: "floor", size: [1.6, 1.3] },
  cattree: { kind: "floor", size: [1.9, 1.5] },
  dogbed: { kind: "floor", size: [2.1, 1.7] },
  snowglobe: { kind: "small", size: [1.05, 1.05], tops: [{ on: "dresser", x: 0, z: 0 }, { on: "table", x: 0, z: 0 }] },
  fireflyjar: { kind: "small", size: [0.75, 0.75], tops: [{ on: "nightstand", x: 0, z: 0 }, { on: "table", x: 0, z: 0 }] },
  shipbottle: { kind: "small", size: [1.4, 0.55], tops: [{ on: "recordplayer", x: 0.7, z: 0 }, { on: "bookcase", x: 0, z: 0 }, { on: "table", x: 0, z: 0 }] },

  cuckooclock: { kind: "wall", size: [1.5, 2.3] },
  ivy: { kind: "wall", size: [1.9, 3.85] },
  birdfeeder: { kind: "sill", size: [1.5, 1.3] },

  sofa: {
    kind: "floor", size: [4.4, 2.1],
    surface: { y: 1.16, size: [2.9, 0.8], center: [0, 0.3] },
  },
  pinball: { kind: "floor", size: [1.7, 2.8] },
  clawmachine: { kind: "floor", size: [1.8, 1.9] },
  basketball: { kind: "floor", size: [1.7, 2.5] },
  christmastree: { kind: "floor", size: [2.3, 2.3] },
  cardboardbox: { kind: "small", size: [1.9, 1.7] },
  trophy: { kind: "small", size: [0.85, 0.7], tops: [{ on: "bookcase", x: 0, z: 0 }, { on: "dresser", x: 0, z: 0 }] },
  coffeemachine: { kind: "small", size: [1, 1], tops: [{ on: "dresser", x: 0, z: 0 }] },
  donuts: { kind: "small", size: [0.95, 0.95], tops: [{ on: "table", x: 1, z: 0 }] },
  pancakes: { kind: "small", size: [0.95, 0.95], tops: [{ on: "table", x: 0, z: 0 }] },
  ramen: { kind: "small", size: [1, 0.95], tops: [{ on: "desk", x: 0, z: 0.3 }] },
  fruitbasket: { kind: "small", size: [1, 1], tops: [{ on: "table", x: -1, z: 0 }] },
  flowerbasket: { kind: "small", size: [1, 1] },
  pumpkin: { kind: "small", size: [1.05, 1.05] },
  skateboard: { kind: "small", size: [1.9, 0.65] },
  snowman: { kind: "small", size: [1.6, 1.1] },
  nutcracker: { kind: "small", size: [0.8, 0.65], tops: [{ on: "fireplace", x: 0, z: 0 }] },
  penguin: { kind: "small", size: [1.15, 1], tops: [{ on: "bed", x: -0.7, z: 1.3 }] },
  fox: { kind: "small", size: [1.35, 1.05], tops: [{ on: "sofa", x: 0.9, z: 0.2 }] },
  wreath: { kind: "wall", size: [1.5, 1.6] },
};

// The room gets bigger with the player's level.
export function roomSizeForLevel(level) {
  if (level >= 11) return 16;
  if (level >= 9) return 14;
  if (level >= 8) return 13;
  if (level >= 7) return 12;
  if (level >= 5) return 11;
  if (level >= 4) return 10;
  return 6 + Math.max(1, level);
}

export function windowCenter(size) {
  return Math.min(7, size - 2.6);
}

const hangs = (def) => def.kind === "wall" || def.kind === "sill";

export const turned = (size, r) => (r % 2 ? [size[1], size[0]] : size);

// Local (x, z) of an item turned r quarter turns, in room axes.
export function rotateOffset(x, z, r) {
  switch (((r % 4) + 4) % 4) {
    case 1: return [z, -x];
    case 2: return [-x, -z];
    case 3: return [-z, x];
    default: return [x, z];
  }
}

export function floorBox(id, spot) {
  const [w, d] = turned(ITEMS[id].size, spot.r);
  return [spot.x - w / 2, spot.z - d / 2, spot.x + w / 2, spot.z + d / 2];
}

const overlaps = (a, b, slack = 0.02) =>
  a[0] < b[2] - slack && b[0] < a[2] - slack && a[1] < b[3] - slack && b[1] < a[3] - slack;

export function wallBox(id, spot) {
  const [w, h] = ITEMS[id].size;
  return [spot.u - w / 2, spot.v - h / 2, spot.u + w / 2, spot.v + h / 2];
}

function insideWall(box, spot, size) {
  if (box[0] < 0.05 || box[2] > size - 0.05 || box[1] < 0.2 || box[3] > WALL_HEIGHT - 0.1) return false;
  if (spot.wall !== "x") return true;
  const c = windowCenter(size);
  const half = WINDOW.width / 2 + 0.25;
  return !overlaps(box, [c - half, WINDOW.bottom - 0.3, c + half, WINDOW.top + 0.3]);
}

// Tall furniture hides whatever hangs behind it only partly, so walls and floor
// are checked independently.
export function spotIsFree(id, spot, layout, size) {
  return Boolean(ITEMS[id] && spot) && freeSpots(id, layout, size)(spot);
}

// Returns a function that tells whether a spot is free for `id`, for testing many.
export function freeSpots(id, layout, size) {
  const def = ITEMS[id];
  const others = Object.entries(layout).filter(([other, s]) => other !== id && s);
  if (def.kind === "pet") return () => false;
  if (def.kind === "sill") return (spot) => spot.wall === "x" && Math.abs(spot.u - windowCenter(size)) <= (WINDOW.width - def.size[0]) / 2 + 0.01;
  if (def.kind === "wall") {
    const hanging = others.filter(([o]) => ITEMS[o].kind === "wall").map(([o, s]) => ({ wall: s.wall, box: wallBox(o, s) }));
    return (spot) => {
      if (!spot.wall) return false;
      const box = wallBox(id, spot);
      return insideWall(box, spot, size) && !hanging.some((o) => o.wall === spot.wall && overlaps(box, o.box));
    };
  }
  const standing = others.filter(([o, s]) => !s.on && !s.wall && ITEMS[o].kind !== "rug").map(([o, s]) => floorBox(o, s));
  const onTop = others.filter(([, s]) => s.on).map(([o, s]) => ({ on: s.on, box: floorBox(o, s) }));
  return (spot) => {
    if (spot.wall) return false;
    const box = floorBox(id, spot);
    if (spot.on) {
      const host = ITEMS[spot.on];
      if (def.kind !== "small" || !host || !host.surface || !layout[spot.on]) return false;
      const [w, d] = host.surface.size;
      const [cx, cz] = host.surface.center || [0, 0];
      // Half of an item may hang over the edge, its middle must not.
      if (Math.abs(spot.x - cx) > w / 2 + 1e-6 || Math.abs(spot.z - cz) > d / 2 + 1e-6) return false;
      return !onTop.some((o) => o.on === spot.on && overlaps(box, o.box, 0.12));
    }
    if (box[0] < -1e-6 || box[1] < -1e-6 || box[2] > size + 1e-6 || box[3] > size + 1e-6) return false;
    return def.kind === "rug" || !standing.some((other) => overlaps(box, other, 0.12));
  };
}

const snap = (v) => Math.round(v / GRID) * GRID;

// Room-space position and quarter turns of a resolved spot.
export function spotTransform(spot, layout) {
  if (spot.wall === "x") return { x: 0, y: spot.v, z: spot.u, r: 1 };
  if (spot.wall === "z") return { x: spot.u, y: spot.v, z: 0, r: 0 };
  if (!spot.on) return { x: spot.x, y: 0, z: spot.z, r: spot.r };
  const host = layout[spot.on];
  const [ox, oz] = rotateOffset(spot.x, spot.z, host.r);
  return { x: host.x + ox, y: ITEMS[spot.on].surface.y, z: host.z + oz, r: spot.r + host.r };
}

export function snapFloor(id, x, z, r, size) {
  const [w, d] = turned(ITEMS[id].size, r);
  const clamp = (v, half) => Math.min(size - half, Math.max(half, snap(v)));
  return { x: clamp(x, w / 2), z: clamp(z, d / 2), r };
}

export function snapSill(id, u, size) {
  const [w, h] = ITEMS[id].size;
  const reach = (WINDOW.width - w) / 2;
  const c = windowCenter(size);
  return { wall: "x", u: Math.min(c + reach, Math.max(c - reach, u)), v: SILL_TOP + h / 2 };
}

// Height of the floor, with the rugs on it.
export function floorHeight(layout, x, z) {
  let y = 0;
  for (const id of Object.keys(RUG_HEIGHT)) {
    const spot = layout[id];
    if (!spot) continue;
    const box = floorBox(id, spot);
    const inside = ITEMS[id].round
      ? Math.hypot(x - spot.x, z - spot.z) < ITEMS[id].size[0] / 2
      : x > box[0] && x < box[2] && z > box[1] && z < box[3];
    if (inside) y = Math.max(y, RUG_HEIGHT[id]);
  }
  return y;
}

export function snapWall(id, wall, u, v, size) {
  const [w, h] = ITEMS[id].size;
  const fine = (value) => Math.round(value / 0.25) * 0.25;
  return {
    wall,
    u: Math.min(size - 0.1 - w / 2, Math.max(0.1 + w / 2, fine(u))),
    v: Math.min(WALL_HEIGHT - 0.2 - h / 2, Math.max(0.3 + h / 2, fine(v))),
  };
}

// Spot on top of `host` for a room-space point.
export function snapSurface(host, x, z, roomRotation, layout) {
  const h = layout[host];
  const [lx, lz] = rotateOffset(x - h.x, z - h.z, -h.r);
  const fine = (v) => Math.round(v / 0.1) * 0.1;
  return { on: host, x: fine(lx), z: fine(lz), r: (((roomRotation - h.r) % 4) + 4) % 4 };
}

// Validates a spot from a save file; null means "let the item choose".
export function sanitizeSpot(id, raw) {
  const def = ITEMS[id];
  if (!def || def.kind === "pet" || raw === null || typeof raw !== "object") return null;
  const ok = (...values) => values.every((v) => Number.isFinite(v) && Math.abs(v) < 100);
  if (hangs(def)) {
    return (raw.wall === "x" || raw.wall === "z") && ok(raw.u, raw.v)
      ? { wall: raw.wall, u: raw.u, v: raw.v }
      : null;
  }
  if (!ok(raw.x, raw.z) || !Number.isInteger(raw.r) || raw.r < 0 || raw.r > 3) return null;
  const spot = { x: raw.x, z: raw.z, r: raw.r };
  if (raw.on !== undefined) {
    if (def.kind !== "small" || !ITEMS[raw.on] || !ITEMS[raw.on].surface) return null;
    spot.on = raw.on;
  }
  return spot;
}
