// Where things go in the room. Pure data and arithmetic (no three.js), so the
// rules can be reused and tested without rendering anything.
//
// Units: one floor tile. The back corner of the room is (0, 0); "x" and "z"
// run along the two walls towards the viewer.
//  - kind "floor": stands on the floor and blocks its footprint
//  - kind "rug":   lies flat, other items may stand on it
//  - kind "small": stands on the floor or on any item that offers a surface
//  - kind "wall":  hangs on wall "x" (the window wall) or wall "z"
//
// `spots` lists the places an item picks for itself until the player moves it,
// best first (`min` = only in rooms of at least that size). size = [width, depth] (wall items: [width, height]).

export const WALL_HEIGHT = 5.7;
export const WINDOW = { width: 3.6, bottom: 1.9, top: 4.75 };
const GRID = 0.5;

export const ITEMS = {
  rug: { kind: "rug", size: [4.8, 3.6], spots: [{ x: 3.9, z: 9, r: 1, min: 14 }, { x: 5.6, z: 7.8, r: 0, min: 10 }, { x: 5.5, z: 7.1, r: 0 }] },
  roundrug: { kind: "rug", size: [5, 5], round: true, spots: [{ x: 10.9, z: 4.9, r: 0, min: 14 }, { x: 5.9, z: 4.9, r: 0, min: 10 }, { x: 5.6, z: 4.5, r: 0 }] },
  doormat: { kind: "rug", size: [1.7, 1.2], spots: [{ x: 3, z: 13.2, r: 0, min: 14 }, { x: 2.8, z: 9.3, r: 0, min: 10 }, { x: 2.8, z: 8.3, r: 0 }] },

  desk: {
    kind: "floor", size: [4.8, 2.1], spots: [{ x: 1.15, z: 4.4, r: 1 }],
    surface: { y: 1.95, size: [4.5, 1.8] },
  },
  bed: {
    kind: "floor", size: [3.2, 4.7], spots: [{ x: 4.6, z: 2.4, r: 0 }],
    surface: { y: 1.47, size: [2.6, 2.4], center: [0, 0.7] },
  },
  bookcase: {
    kind: "floor", size: [2, 1], spots: [{ x: 0.6, z: 10.05, r: 1, min: 14 }, { x: 7.95, z: 0.6, r: 0 }],
    surface: { y: 4.15, size: [1.7, 0.7] },
  },
  nightstand: {
    kind: "floor", size: [1.4, 1.4], spots: [{ x: 7, z: 0.85, r: 0, min: 14 }, { x: 6.95, z: 2.5, r: 0 }],
    surface: { y: 1.2, size: [1.1, 1.1] },
  },
  dresser: {
    kind: "floor", size: [1.5, 1.4], spots: [{ x: 13.1, z: 9.6, r: 0, min: 14 }, { x: 0.8, z: 7.6, r: 1 }],
    surface: { y: 1.6, size: [1.2, 1.1] },
  },
  table: {
    kind: "floor", size: [3.4, 1.7], spots: [{ x: 11, z: 4.4, r: 0, min: 14 }, { x: 5.7, z: 7.6, r: 0, min: 10 }, { x: 5.6, z: 6.95, r: 0 }],
    surface: { y: 1.12, size: [3, 1.3] },
  },
  chair: { kind: "floor", size: [1.8, 1.8], spots: [{ x: 3.1, z: 5.6, r: 3 }] },
  beanbag: { kind: "floor", size: [2.2, 2.2], spots: [{ x: 4, z: 8.1, r: 0, min: 14 }, { x: 8.5, z: 5.4, r: 0, min: 10 }, { x: 7.8, z: 5, r: 0 }] },
  plant: { kind: "floor", size: [1.3, 1.3], spots: [{ x: 1.4, z: 1.1, r: 0 }] },
  pedestal: { kind: "floor", size: [1.7, 1.5], spots: [{ x: 8.8, z: 10.3, r: 0, min: 14 }, { x: 8.9, z: 8.9, r: 0, min: 10 }, { x: 8.1, z: 8.2, r: 0 }] },
  bookcrate: { kind: "floor", size: [1.7, 1], spots: [{ x: 8.8, z: 5.9, r: 0, min: 14 }, { x: 5.9, z: 9.4, r: 0, min: 10 }, { x: 5.4, z: 8.45, r: 0 }] },

  fireplace: {
    kind: "floor", size: [3, 1.4], spots: [{ x: 11.3, z: 0.72, r: 0, min: 14 }, { x: 10.9, z: 0.72, r: 0, min: 13 }, { x: 10.47, z: 0.72, r: 0, min: 12 }, { x: 9.5, z: 0.72, r: 0 }],
    surface: { y: 2.32, size: [1.2, 0.9] },
  },
  armchair: {
    kind: "floor", size: [2.4, 2.1], spots: [{ x: 7, z: 6.5, r: 1, min: 14 }, { x: 9.7, z: 3.2, r: 0 }],
    surface: { y: 1.05, size: [0.9, 0.7], center: [0, 0.15] },
  },
  floorlamp: { kind: "floor", size: [1.6, 1.2], spots: [{ x: 7.2, z: 4.4, r: 0, min: 14 }, { x: 12, z: 2.5, r: 2, min: 13 }, { x: 11, z: 5.6, r: 0 }] },
  retrotv: { kind: "floor", size: [2, 1.2], spots: [{ x: 0.75, z: 7.9, r: 1, min: 14 }, { x: 11.6, z: 6, r: 0, min: 13 }, { x: 10.8, z: 6, r: 0 }] },
  pouf: {
    kind: "floor", size: [1.8, 1.8], spots: [{ x: 10.5, z: 7.1, r: 0, min: 14 }, { x: 11.5, z: 8.6, r: 0, min: 13 }, { x: 10.8, z: 8.6, r: 0 }],
    surface: { y: 0.79, size: [1.1, 1.1] },
  },
  readingtent: { kind: "floor", size: [3, 3], spots: [{ x: 1.7, z: 12.45, r: 1, min: 14 }, { x: 3.9, z: 11.4, r: 0, min: 13 }, { x: 3.7, z: 10.4, r: 0 }] },
  arcade: { kind: "floor", size: [1.6, 1.6], spots: [{ x: 8.65, z: 0.85, r: 0, min: 14 }, { x: 0.85, z: 9.5, r: 1 }] },
  fan: { kind: "floor", size: [1.2, 1.2], spots: [{ x: 13.3, z: 0.9, r: 0, min: 14 }, { x: 9.6, z: 4.6, r: 0 }] },
  coatrack: { kind: "floor", size: [1.4, 1.4], spots: [{ x: 4.2, z: 13.2, r: 0, min: 14 }, { x: 0.9, z: 11.3, r: 0, min: 12 }, { x: 0.8, z: 9.3, r: 0 }] },

  laptop: { kind: "small", size: [1.5, 1.1], spots: [{ on: "desk", x: 0, z: 0.1, r: 0 }, { on: "table", x: 0, z: 0, r: 0 }] },
  desklamp: { kind: "small", size: [0.7, 0.7], spots: [{ on: "desk", x: 1.4, z: -0.45, r: 0 }, { on: "dresser", x: 0, z: 0, r: 0 }] },
  mug: { kind: "small", size: [0.55, 0.5], spots: [{ on: "desk", x: 1.4, z: 0.45, r: 0 }, { on: "table", x: -1.1, z: -0.1, r: 0 }] },
  headphones: { kind: "small", size: [0.8, 0.8], spots: [{ on: "desk", x: -1.5, z: 0.1, r: 0 }, { on: "table", x: 0, z: 0, r: 0 }] },
  lamp: { kind: "small", size: [0.9, 0.9], spots: [{ on: "nightstand", x: 0, z: 0, r: 0 }, { on: "dresser", x: 0, z: 0, r: 0 }] },
  fern: { kind: "small", size: [0.9, 0.9], spots: [{ on: "dresser", x: 0, z: 0, r: 0 }, { x: 0.8, z: 7.4, r: 0 }] },
  cactus: { kind: "small", size: [0.6, 0.6], spots: [{ on: "bookcase", x: 0.6, z: 0, r: 0, min: 14 }, { on: "table", x: 0, z: -0.2, r: 0 }, { on: "desk", x: -1.9, z: -0.5, r: 0 }] },
  books: { kind: "small", size: [0.9, 0.7], spots: [{ on: "pouf", x: 0, z: 0, r: 0, min: 14 }, { on: "table", x: -1, z: 0.1, r: 0 }, { on: "desk", x: 0.4, z: -0.6, r: 0 }] },
  boba: { kind: "small", size: [0.8, 0.8], spots: [{ on: "table", x: 1.3, z: 0, r: 0, min: 14 }, { on: "table", x: 1.1, z: 0, r: 0 }, { on: "bed", x: 0.8, z: 0.9, r: 0 }] },
  lantern: { kind: "small", size: [0.8, 0.8], spots: [{ x: 13.2, z: 5.2, r: 0, min: 14 }, { x: 9.3, z: 7.2, r: 0, min: 10 }, { x: 8.5, z: 6.7, r: 0 }] },
  cat: { kind: "small", size: [1.7, 1.3], spots: [{ on: "bed", x: 0.1, z: 0.4, r: 0 }, { x: 5.5, z: 5, r: 0 }] },

  radio: { kind: "small", size: [1.3, 0.6], spots: [{ on: "bookcase", x: -0.3, z: 0, r: 0, min: 14 }, { on: "bookcase", x: 0, z: 0, r: 0 }, { on: "table", x: 0, z: 0, r: 0 }] },
  candles: { kind: "small", size: [1.1, 0.9], spots: [{ on: "fireplace", x: 0, z: 0, r: 0 }, { on: "table", x: 0, z: 0, r: 0 }] },
  pencilcup: { kind: "small", size: [0.5, 0.5], spots: [{ on: "desk", x: 2.1, z: -0.55, r: 0 }, { on: "table", x: 0.6, z: -0.3, r: 0 }] },
  flowervase: { kind: "small", size: [0.7, 0.7], spots: [{ on: "desk", x: -1.75, z: -0.6, r: 0 }, { on: "table", x: 0, z: 0, r: 0 }] },
  cake: { kind: "small", size: [1, 1], spots: [{ on: "table", x: 0.45, z: 0, r: 0, min: 14 }, { on: "pouf", x: 0, z: 0, r: 0 }, { on: "table", x: 0, z: 0, r: 0 }] },
  teddy: { kind: "small", size: [1.1, 1.1], spots: [{ on: "armchair", x: 0, z: 0.1, r: 0, min: 14 }, { x: 6.2, z: 11.9, r: 0, min: 13 }, { x: 3.6, z: 7.4, r: 0 }] },
  cushions: { kind: "small", size: [1.7, 1.7], spots: [{ x: 3.5, z: 10, r: 0, min: 14 }, { x: 11.8, z: 11.6, r: 0, min: 13 }, { x: 3.6, z: 7.4, r: 0 }] },
  teaset: { kind: "small", size: [1.5, 1], spots: [{ on: "table", x: -0.8, z: 0, r: 0, min: 14 }, { x: 9.9, z: 11.9, r: 0, min: 13 }, { on: "table", x: 0, z: 0, r: 0 }] },
  slippers: { kind: "small", size: [1, 1], spots: [{ x: 6.9, z: 2.6, r: 0, min: 14 }, { x: 6.85, z: 4, r: 0 }] },
  gift: { kind: "small", size: [1.1, 1.1], spots: [{ x: 5.3, z: 10.6, r: 0, min: 14 }, { x: 6.1, z: 10.5, r: 0, min: 13 }, { x: 9.4, z: 9.2, r: 0 }] },
  toytrain: { kind: "small", size: [2.4, 2.4], spots: [{ x: 6.6, z: 12.4, r: 0, min: 14 }, { x: 8, z: 11.4, r: 0, min: 13 }, { x: 4, z: 7.6, r: 0 }] },
  mushroomlamp: { kind: "small", size: [0.95, 0.95], spots: [{ x: 4, z: 11.9, r: 0, min: 14 }, { x: 2, z: 12, r: 0, min: 13 }, { on: "dresser", x: 0, z: 0, r: 0 }] },
  bunny: { kind: "small", size: [1.4, 1.3], spots: [{ x: 10.4, z: 12.6, r: 0, min: 14 }, { x: 10.3, z: 10.2, r: 0, min: 13 }, { x: 4, z: 7.4, r: 0 }] },
  hamster: { kind: "small", size: [2.5, 1.5], spots: [{ x: 12.6, z: 11.4, r: 0, min: 14 }, { x: 9.6, z: 10.4, r: 0 }] },
  aquarium: { kind: "small", size: [1.7, 0.9], spots: [{ x: 12.9, z: 13.2, r: 0, min: 14 }, { x: 3.4, z: 8.4, r: 1, min: 12 }, { on: "table", x: 0, z: 0, r: 0 }] },

  photogarland: { kind: "wall", size: [3.7, 1.4], spots: [{ wall: "z", u: 11.3, v: 4.3, min: 14 }, { wall: "z", u: 10.9, v: 4.3, min: 13 }, { wall: "z", u: 7.8, v: 4.9 }] },
  shelves: { kind: "wall", size: [3.8, 2.6], spots: [{ wall: "x", u: 2.25, v: 4.1 }] },
  poster: { kind: "wall", size: [1.3, 1.1], spots: [{ wall: "x", u: 1.2, v: 2.2 }] },
  pinboard: { kind: "wall", size: [1.9, 2.1], spots: [{ wall: "z", u: 2.1, v: 3.7 }] },
  clock: { kind: "wall", size: [1.4, 1.4], spots: [{ wall: "z", u: 4.9, v: 4.3 }] },
};

// The room gets bigger with the player's level.
export function roomSizeForLevel(level) {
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

const turned = (size, r) => (r % 2 ? [size[1], size[0]] : size);

// Local (x, z) of an item turned r quarter turns, in room axes.
export function rotateOffset(x, z, r) {
  switch (((r % 4) + 4) % 4) {
    case 1: return [z, -x];
    case 2: return [-x, -z];
    case 3: return [-z, x];
    default: return [x, z];
  }
}

function floorBox(id, spot) {
  const [w, d] = turned(ITEMS[id].size, spot.r);
  return [spot.x - w / 2, spot.z - d / 2, spot.x + w / 2, spot.z + d / 2];
}

const overlaps = (a, b, slack = 0.02) =>
  a[0] < b[2] - slack && b[0] < a[2] - slack && a[1] < b[3] - slack && b[1] < a[3] - slack;

function wallBox(id, spot) {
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
  const def = ITEMS[id];
  if (!def || !spot) return false;
  const others = Object.entries(layout).filter(([other, s]) => other !== id && s);
  if (def.kind === "wall") {
    if (!spot.wall) return false;
    const box = wallBox(id, spot);
    return insideWall(box, spot, size) &&
      !others.some(([o, s]) => ITEMS[o].kind === "wall" && s.wall === spot.wall && overlaps(box, wallBox(o, s)));
  }
  if (spot.wall) return false;
  const box = floorBox(id, spot);
  if (spot.on) {
    const host = ITEMS[spot.on];
    if (def.kind !== "small" || !host || !host.surface || !layout[spot.on]) return false;
    const [w, d] = host.surface.size;
    const [cx, cz] = host.surface.center || [0, 0];
    // Half of an item may hang over the edge, its middle must not.
    if (Math.abs(spot.x - cx) > w / 2 || Math.abs(spot.z - cz) > d / 2) return false;
    return !others.some(([o, s]) => s.on === spot.on && overlaps(box, floorBox(o, s), 0.12));
  }
  if (box[0] < 0 || box[1] < 0 || box[2] > size || box[3] > size) return false;
  if (def.kind === "rug") return true;
  return !others.some(([o, s]) =>
    !s.on && !s.wall && ITEMS[o].kind !== "rug" && overlaps(box, floorBox(o, s), 0.12));
}

// The places an item likes in a room of this size, best first.
export function favouriteSpots(id, size) {
  return ITEMS[id].spots.filter((s) => !s.min || size >= s.min);
}

const snap = (v) => Math.round(v / GRID) * GRID;

function searchFloor(id, layout, size, from, rotation) {
  let best = null;
  let bestDistance = Infinity;
  for (let x = GRID; x < size; x += GRID) {
    for (let z = GRID; z < size; z += GRID) {
      const distance = Math.hypot(x - from.x, z - from.z);
      if (distance >= bestDistance) continue;
      const spot = { x, z, r: rotation };
      if (!spotIsFree(id, spot, layout, size)) continue;
      best = spot;
      bestDistance = distance;
    }
  }
  return best;
}

function searchWall(id, layout, size, from) {
  let best = null;
  let bestDistance = Infinity;
  for (const wall of ["x", "z"]) {
    for (let u = GRID; u < size; u += GRID / 2) {
      for (let v = 1.5; v < WALL_HEIGHT; v += GRID / 2) {
        const distance = Math.hypot(u - from.u, v - from.v) + (wall === from.wall ? 0 : 20);
        if (distance >= bestDistance) continue;
        const spot = { wall, u, v };
        if (!spotIsFree(id, spot, layout, size)) continue;
        best = spot;
        bestDistance = distance;
      }
    }
  }
  return best;
}

// Turns saved placements into final spots: { itemId: spot | null }.
// Items the player placed keep their spot; the others take their favourite one,
// or the closest free place if that is taken or the room is still too small.
export function resolveLayout(placements, size) {
  const layout = {};
  const known = placements.filter((p) => ITEMS[p.itemId]);
  const hostsFirst = (a, b) => Number(Boolean(a.spot && a.spot.on)) - Number(Boolean(b.spot && b.spot.on));
  for (const p of known.filter((q) => q.spot).sort(hostsFirst)) {
    if (spotIsFree(p.itemId, p.spot, layout, size)) layout[p.itemId] = p.spot;
  }
  const order = Object.keys(ITEMS);
  const open = known
    .map((p) => p.itemId)
    .filter((id) => !layout[id])
    .sort((a, b) => order.indexOf(a) - order.indexOf(b));
  for (const id of open.slice()) {
    // Only the favourite spot counts in this round, so nobody takes it by accident.
    const [favourite] = favouriteSpots(id, size);
    if (!spotIsFree(id, favourite, layout, size)) continue;
    layout[id] = favourite;
    open.splice(open.indexOf(id), 1);
  }
  for (const id of open) {
    const def = ITEMS[id];
    const spots = favouriteSpots(id, size);
    layout[id] = spots.find((s) => spotIsFree(id, s, layout, size)) ||
      (def.kind === "wall"
        ? searchWall(id, layout, size, spots[0])
        : searchFloor(id, layout, size, spots.find((s) => !s.on) || { x: size / 2, z: size / 2 }, spots[0].r));
  }
  return layout;
}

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
  if (!def || raw === null || typeof raw !== "object") return null;
  const ok = (...values) => values.every((v) => Number.isFinite(v) && Math.abs(v) < 100);
  if (def.kind === "wall") {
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
