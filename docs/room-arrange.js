// Arranges the room by itself. Every item the player has not placed by hand gets the
// spot with the most points, big furniture first. Points are given for what makes a
// room nice: furniture stands against the walls, things that belong together stand
// together, fronts and paths stay free, and nothing hides behind something taller.
//
// Pure arithmetic like room-layout.js. The same items always give the same room;
// another `seed` gives another one.
import { ITEMS, WALL_HEIGHT, WINDOW, freeSpots, rotateOffset, snapSill, spotIsFree, spotTransform, turned, wallBox, windowCenter } from "./room-layout.js";

const STEP = 0.5;
const VIEW_SLOPE = 0.65; // of the camera, see room.js
const REFINE_ROUNDS = 2;
const PATH_CELL = 0.25;
const PATH_GIRTH = 0.24;
const PATH_TRIES = 12;
const MARGIN = 1;
const ATTEMPTS = 5;
// Points it takes to move something the player is used to, and to start all over.
const WORTH_MOVING = 2;
const WORTH_STARTING_OVER = 15;

// What items like. Everything is optional; an item that is not listed here is
// arranged by its size and kind alone.
//  height: how much of the view it blocks; see: 0..1, how much of that is solid
//  wall:   how much it wants its back against a wall, corner: and its side as well
//  side:   free width it needs on one side, for the nightstand of the bed
//  window: how much it wants to stand below the window
//  airy:   how much it wants space all around, for a rug and seats
//  clear:  free depth it needs in front
//  zone:   things of the same zone gather
//  floor:  points for a small item that stands on the floor instead of on furniture
//  first:  is placed before everything with a higher number
//  above:  (wall items) furniture it likes to hang over, v: height of its middle
//  by:     { other item: [place, points] }, the place seen from the other item:
//          beside, foot (beside its front end), ahead (in front, same direction),
//          behind, facing (in front, turned towards it), flank (at its side, turned
//          inwards), around (any side), under
const TASTE = {
  bed: { first: 2, height: 1.6, wall: 6, side: 1.4, clear: 0.7, zone: "sleep" },
  desk: { first: 1, height: 1.9, wall: 5, window: 4, clear: 1.9, zone: "work" },
  sofa: { first: 3, height: 2.2, wall: 4, clear: 1, zone: "lounge" },
  fireplace: { first: 4, height: 2.9, wall: 6, clear: 1.6, zone: "lounge", by: { sofa: ["beside", 1.5] } },
  chair: { first: 5, height: 2.4, turns: [0, 1, 2, 3], zone: "work", by: { desk: ["facing", 9], table: ["flank", 2] } },
  nightstand: { first: 6, height: 1.9, wall: 3, zone: "sleep", by: { bed: ["beside", 7] } },
  table: { first: 7, height: 1.2, airy: 5, zone: "lounge", by: { sofa: ["ahead", 7] } },
  bookcase: { first: 8, height: 4.3, wall: 6, corner: 0.5, clear: 1, zone: "work" },

  dresser: { height: 2, wall: 4, clear: 0.7, zone: "sleep" },
  armchair: { height: 2.3, clear: 0.7, zone: "lounge", by: { table: ["flank", 5], sofa: ["flank", 2], fireplace: ["flank", 2] } },
  beanbag: { height: 1.3, zone: "lounge", by: { table: ["flank", 4], retrotv: ["ahead", 2] } },
  pouf: { height: 0.9, zone: "lounge", by: { armchair: ["ahead", 3], table: ["around", 3], sofa: ["flank", 1] } },
  floorlamp: { height: 3, see: 0.2, wall: 1, zone: "lounge", by: { armchair: ["beside", 3], sofa: ["beside", 4], beanbag: ["beside", 2], bed: ["foot", 1] } },
  bookcrate: { height: 1, wall: 1, zone: "work", by: { bookcase: ["beside", 2], armchair: ["beside", 2] } },
  retrotv: { first: 9, height: 2.3, wall: 4, clear: 1.6, zone: "lounge" },
  recordplayer: { height: 1.5, wall: 4, clear: 0.8, zone: "lounge" },
  arcade: { first: 8.2, height: 3.4, wall: 5, clear: 1.2, zone: "play" },
  pinball: { first: 8.6, height: 2.8, wall: 5, clear: 1.1, zone: "play", by: { arcade: ["beside", 2.5], clawmachine: ["beside", 2.5] } },
  clawmachine: { first: 8.3, height: 3.7, see: 0.8, wall: 5, clear: 1.1, zone: "play", by: { arcade: ["beside", 2.5] } },
  basketball: { first: 8.4, height: 3.1, see: 0.6, wall: 5, clear: 1.3, zone: "play", by: { arcade: ["beside", 2] } },
  popcorn: { height: 2.7, see: 0.7, wall: 3, clear: 0.8, zone: "play", by: { arcade: ["beside", 2] } },
  readingtent: { first: 8.8, height: 3.2, see: 0.7, wall: 3, corner: 2, clear: 1.2, zone: "play" },
  christmastree: { first: 8.5, height: 4.4, see: 0.8, wall: 3, corner: 3, zone: "lounge", by: { fireplace: ["beside", 2], sofa: ["beside", 1.5] } },
  plant: { height: 2.2, see: 0.7, wall: 2, corner: 3, by: { desk: ["beside", 1], sofa: ["beside", 1.5] } },
  coatrack: { height: 3.4, see: 0.4, wall: 2.5, by: { doormat: ["around", 3] } },
  fan: { height: 1.9, see: 0.4, wall: 1, by: { desk: ["beside", 1.5], bed: ["foot", 1] } },
  telescope: { height: 2.2, see: 0.4, wall: 1, window: 3 },
  vacuum: { height: 0.6, wall: 3, clear: 0.9 },
  pedestal: { height: 1.3, clear: 0.7, zone: "play" },
  fountain: { height: 1.6, clear: 0.5 },
  cattree: { height: 2.4, see: 0.6, wall: 4, corner: 1, clear: 0.6, zone: "pets", by: { bed: ["beside", 0.5] } },
  dogbed: { height: 0.5, zone: "pets", by: { fireplace: ["ahead", 2], cattree: ["beside", 1.5], bed: ["foot", 1.5] } },

  rug: { by: { bed: ["ahead", 3], beanbag: ["under", 2], readingtent: ["ahead", 1.5], bookcase: ["ahead", 1] } },
  roundrug: { first: 7.5, by: { table: ["under", 7], sofa: ["ahead", 2], armchair: ["ahead", 1] } },
  doormat: { place: (size) => ({ x: 3, z: size - 0.7, r: 0 }) },

  laptop: { height: 1 }, headphones: { height: 1 }, desklamp: { height: 1.4, see: 0.4 }, lamp: { height: 1.1 }, candles: { height: 0.9 },
  radio: { height: 1.1 }, cake: { height: 1 }, boba: { height: 1.2 }, flowervase: { height: 1.2, see: 0.6 }, mug: { height: 0.4 }, books: { height: 0.5 },
  fern: { height: 1.3, floor: -2 }, cactus: { height: 0.9 }, pencilcup: { height: 0.8 }, teaset: { height: 0.7 }, shipbottle: { height: 0.7 },
  lantern: { height: 1.4, floor: 0, by: { armchair: ["foot", 1], beanbag: ["beside", 1.5], table: ["around", 1], readingtent: ["foot", 2] } },
  mushroomlamp: { height: 1, floor: 0, by: { readingtent: ["foot", 2], bookcrate: ["beside", 1], beanbag: ["beside", 1] } },
  snowglobe: { height: 1, floor: -2 }, fireflyjar: { height: 0.9, floor: -2 }, trophy: { height: 1.4, floor: -3 },
  teddy: { height: 1.3, floor: -1, zone: "sleep", by: { readingtent: ["foot", 1.5], cushions: ["beside", 1.5], bed: ["foot", 1] } },
  cushions: { height: 1.2, floor: 0, zone: "lounge", by: { rug: ["under", 2], readingtent: ["foot", 2], bookcase: ["ahead", 1.5], table: ["around", 1.5] } },
  slippers: { height: 0.4, floor: 0, by: { bed: ["foot", 6] } },
  gift: { height: 1.2, floor: 0, by: { christmastree: ["foot", 6], bed: ["foot", 1], rug: ["under", 1] } },
  toytrain: { height: 0.5, floor: 0, zone: "play", by: { rug: ["under", 1.5], christmastree: ["ahead", 2], readingtent: ["ahead", 1.5] } },
  bunny: { height: 1.1, floor: 0, zone: "pets", by: { hamster: ["beside", 1] } },
  hamster: { height: 1.4, see: 0.6, floor: 0, wall: 1.5, clear: 0.8, zone: "pets" },
  aquarium: { height: 1.1, floor: 5, wall: 1.5, clear: 0.7, zone: "pets" },
  cardboardbox: { height: 1.5, floor: 0, zone: "pets", by: { cattree: ["beside", 1.5] } },
  skateboard: { height: 0.4, floor: 0, zone: "play" },
  snowman: { height: 1.8, floor: 0, by: { christmastree: ["foot", 3], gift: ["beside", 1.5] } },
  nutcracker: { height: 2, floor: -1, by: { christmastree: ["foot", 3], fireplace: ["beside", 2] } },
  penguin: { height: 1.2, floor: 0, zone: "pets", by: { snowman: ["beside", 1.5] } },
  fox: { height: 1.4, floor: 0, zone: "pets", by: { readingtent: ["foot", 1.5] } },
  pumpkin: { height: 0.9, floor: -1.5, by: { coatrack: ["beside", 1.5], fireplace: ["foot", 1] } },
  flowerbasket: { height: 1.2, floor: -1, by: { doormat: ["around", 1.5], plant: ["beside", 1] } },

  shelves: { first: 1, v: 4.1, above: { desk: 1, dresser: 1, sofa: 1.5 } },
  ivy: { first: 2, v: 2.25, height: 3 },
  photogarland: { first: 3, v: 4.3, above: { bed: 2.5, sofa: 2, recordplayer: 1 } },
  pinboard: { v: 3.7, above: { desk: 2, bookcrate: 1 } },
  clock: { v: 4.3, above: { fireplace: 2, bed: 1 } },
  cuckooclock: { v: 4.2, above: { nightstand: 1.5 } },
  poster: { v: 3.6, above: { nightstand: 1, dresser: 1.5, retrotv: 1 } },
  wreath: { v: 4, above: { fireplace: 4, bed: 1 } },
};

const DEFAULTS = {
  floor: { height: 2, see: 1, wall: 2, corner: 0, clear: 0.6, floor: 0 },
  small: { height: 0.9, see: 1, wall: 0, corner: 0, clear: 0 },
  wall: { height: 0, see: 0, v: 4 },
  rug: { height: 0, see: 0 },
};

// Soft seats only carry things that ask for them.
const SEATS = new Set(["bed", "sofa", "armchair", "pouf"]);
const GAPS = { beside: 0.1, foot: 0.15, ahead: 0.6, behind: 0.6, facing: 0, flank: 0.45, around: 0.3 };

function tasteOf(id) {
  const def = ITEMS[id];
  const taste = { by: {}, above: {}, ...DEFAULTS[def.kind], ...TASTE[id] };
  if (def.kind === "small") taste.floor ??= def.tops?.length || def.size[0] * def.size[1] < 0.9 ? -8 : 0;
  // Without furniture for it, a lamp or a plant at least stands by the wall, at the back.
  if (taste.floor < -1) taste.wall = 2.5;
  taste.turns ??= def.size[0] === def.size[1] && !taste.wall && !taste.clear ? [0] : [0, 1];
  return taste;
}

// A number from -1 to 1 that depends on nothing but its arguments.
function chance(seed, text) {
  let h = 2166136261 ^ Math.imul(seed, 0x9e3779b1);
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  return (((h ^ (h >>> 13)) >>> 0) / 4294967296) * 2 - 1;
}

const between = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function overlapArea(a, b) {
  const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
  const d = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  return w > 0 && d > 0 ? w * d : 0;
}

const areaOf = (box) => (box[2] - box[0]) * (box[3] - box[1]);

// The places around an item b that `place` stands for, as [x, z, turns] seen from b.
function placesBy(place, a, b) {
  const gap = GAPS[place];
  const [wa, da] = ITEMS[a].size;
  const [wb, db] = ITEMS[b].size;
  const side = (wa + wb) / 2 + gap;
  const front = (da + db) / 2 + gap;
  switch (place) {
    case "beside": return [[-side, (da - db) / 2, 0], [side, (da - db) / 2, 0]];
    case "foot": return [[-side, (db - da) / 2, 0], [side, (db - da) / 2, 0]];
    case "ahead": return [[0, front, 0]];
    case "behind": return [[0, -front, 0]];
    case "facing": return [[-wb / 4, front, 2], [wb / 4, front, 2]];
    case "flank": return [[-(da + wb) / 2 - gap, 0, 1], [(da + wb) / 2 + gap, 0, 3]];
    case "around": return [[0, front, 0], [side, 0, 0], [-side, 0, 0], [0, -front, 0]];
    default: return [[0, 0, 0], [0, 0, 1]];
  }
}

function createArranger(size, seed) {
  const layout = {};
  const placed = new Map(); // id -> piece, see pieceAt()
  const tastes = new Map();
  const center = windowCenter(size);
  const windowSpan = [center - WINDOW.width / 2, center + WINDOW.width / 2];
  const entrance = [2, size - 1.5, 4, size];

  const taste = (id) => {
    if (!tastes.has(id)) tastes.set(id, tasteOf(id));
    return tastes.get(id);
  };

  // An item at a spot, with everything the rules want to know about it.
  // box: its footprint in the room, base and top: from which height to which.
  function pieceAt(id, spot) {
    const t = taste(id);
    const def = ITEMS[id];
    const piece = { id, spot, taste: t, def, kind: def.kind, wall: spot.wall || null };
    if (spot.wall) {
      const [u0, v0, u1, v1] = wallBox(id, spot);
      piece.face = [u0, v0, u1, v1];
      const depth = t.height ? 0.7 : 0.2;
      piece.box = spot.wall === "x" ? [0, u0, depth, u1] : [u0, 0, u1, depth];
      piece.base = v0;
      piece.top = t.height ? v0 + t.height : v0;
      return piece;
    }
    const at = spotTransform(spot, layout);
    const r = at.r % 4;
    const [w, d] = turned(def.size, r);
    Object.assign(piece, { x: at.x, z: at.z, r, box: [at.x - w / 2, at.z - d / 2, at.x + w / 2, at.z + d / 2], base: at.y, top: at.y + t.height });
    if (t.clear && !spot.on) {
      const [x0, z0, x1, z1] = piece.box;
      piece.front = [[x0, z1, x1, z1 + t.clear], [x1, z0, x1 + t.clear, z1], [x0, z0 - t.clear, x1, z0], [x0 - t.clear, z0, x0, z1]][r];
    }
    return piece;
  }

  // Points in the view of the player that show whether an item is hidden.
  function lookouts(piece) {
    if (piece.lookouts) return piece.lookouts;
    if (piece.wall) {
      const [u0, v0, u1, v1] = piece.face;
      piece.lookouts = [[0.5, 0.5], [0.15, 0.2], [0.85, 0.2], [0.15, 0.8], [0.85, 0.8]].map(([a, b]) => {
        const u = u0 + (u1 - u0) * a;
        return piece.wall === "x" ? [0, v0 + (v1 - v0) * b, u] : [u, v0 + (v1 - v0) * b, 0];
      });
      return piece.lookouts;
    }
    const [x0, z0, x1, z1] = piece.box;
    const y = piece.base + (piece.top - piece.base) * 0.55;
    const [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2];
    piece.lookouts = [[mx, y, mz], [x0 + (x1 - x0) * 0.2, y, z1 - (z1 - z0) * 0.2], [x1 - (x1 - x0) * 0.2, y, z0 + (z1 - z0) * 0.2]];
    return piece.lookouts;
  }

  // How much of `back` disappears behind `front`, 0 to 1.
  function hidden(back, front) {
    if (!front.taste.see || front.top <= back.base) return 0;
    const [x0, z0, x1, z1] = front.box;
    const own = back.box;
    // The view goes along both walls equally: most things are not in one line.
    if (own[2] <= x0 && own[1] >= z1 || own[0] >= x1 && own[3] <= z0) return 0;
    if (own[2] - own[1] < x0 - z1 || own[0] - own[3] > x1 - z0 || x1 <= own[0] || z1 <= own[1]) return 0;
    let count = 0;
    const points = lookouts(back);
    for (const [x, y, z] of points) {
      const enter = Math.max(x0 - x, z0 - z);
      const leave = Math.min(x1 - x, z1 - z);
      if (leave <= Math.max(0, enter)) continue;
      const slope = Math.SQRT2 * VIEW_SLOPE;
      if (front.top > y + Math.max(0, enter) * slope && front.base < y + leave * slope) count++;
    }
    return (count / points.length) * front.taste.see;
  }

  // Hiding a big item is worse than hiding a small one.
  const worth = ({ def }) => 0.7 + def.size[0] * def.size[1] * 0.12;

  const partners = (a, b) => a.taste.by[b.id] || b.taste.by[a.id];

  // Points for `a` standing where it likes to be next to `b`.
  function company(a, b) {
    const wish = a.taste.by[b.id];
    if (!wish || a.wall || b.wall || a.spot.on) return 0;
    const [place, points] = wish;
    let best = 0;
    for (const [x, z, turn] of placesBy(place, a.id, b.id)) {
      const [ox, oz] = rotateOffset(x, z, b.r);
      const far = Math.hypot(b.x + ox - a.x, b.z + oz - a.z);
      const fits = (b.r + turn) % 4 === a.r || !a.taste.clear && !a.taste.wall && a.id !== "chair" ? 1 : 0.35;
      best = Math.max(best, fits * (0.6 * Math.exp(-far * far * 2.5) + 0.4 * Math.exp(-far / 2.5)));
    }
    return best * points;
  }

  function rugWith(rug, other) {
    const area = overlapArea(rug.box, other.box);
    if (other.kind === "rug") return -8 * (area / Math.min(areaOf(rug.box), areaOf(other.box)));
    if (!area || other.spot.on || other.wall) return 0;
    if (partners(rug, other) && rug.id !== "doormat") return 0;
    const share = area / areaOf(other.box);
    // Loose things may lie on a rug, but nothing should stand on its edge.
    const edge = share < 0.95 ? 0.5 : 0;
    if (other.taste.wall >= 2 || rug.id === "doormat") return -4 * share - edge;
    // The rug of the lounge is for the lounge.
    return rug.taste.by.table && other.taste.zone !== "lounge" ? -1.5 - 1.5 * share : -0.6 * share - edge;
  }

  function wallWith(a, b) {
    const du = Math.max(a.face[0] - b.face[2], b.face[0] - a.face[2], 0);
    const dv = Math.max(a.face[1] - b.face[3], b.face[1] - a.face[3], 0);
    const gap = Math.hypot(du, dv);
    return -1.2 * Math.exp(-gap / 0.8) - (gap < 0.3 ? 1.5 : 0);
  }

  // Points for two items together. Both orders give the same result.
  function together(a, b) {
    if (a.kind === "rug" || b.kind === "rug") {
      return (a.kind === "rug" ? rugWith(a, b) : rugWith(b, a)) + company(a, b) + company(b, a);
    }
    let points = -3.2 * (hidden(a, b) * worth(a) + hidden(b, a) * worth(b));
    if (a.wall && b.wall) return points + (a.wall === b.wall ? wallWith(a, b) : 0);
    if (a.wall || b.wall) {
      const [hanging, below] = a.wall ? [a, b] : [b, a];
      const wish = hanging.taste.above?.[below.id];
      if (wish && below.r === (hanging.wall === "x" ? 1 : 0)) {
        const u = (hanging.face[0] + hanging.face[2]) / 2;
        const away = hanging.wall === "x" ? Math.hypot(below.z - u, below.box[0]) : Math.hypot(below.x - u, below.box[1]);
        points += wish * Math.exp(-away / 1.2);
      }
      if (hanging.taste.height && !below.spot.on) points -= 3 * overlapArea(hanging.box, below.box);
      return points;
    }
    const gapX = Math.max(a.box[0] - b.box[2], b.box[0] - a.box[2], 0);
    const gapZ = Math.max(a.box[1] - b.box[3], b.box[1] - a.box[3], 0);
    const gap = Math.hypot(gapX, gapZ);
    if (a.spot.on || b.spot.on) {
      if (a.spot.on !== b.spot.on) return points;
      return points - (gap < 0.08 ? 1 : 0) - 0.6 * Math.exp(-gap / 0.4);
    }
    points += company(a, b) + company(b, a);
    const close = partners(a, b);
    if (!close || close[0] === "beside" || close[0] === "foot") {
      for (const [one, other] of [[a, b], [b, a]]) {
        if (one.front) points -= Math.min(6, (other.taste.height < 0.7 ? 0.8 : 1.8) * overlapArea(one.front, other.box));
      }
    }
    if (!close) {
      points -= 0.7 * Math.exp(-gap / 0.7);
      // Too narrow to walk through, too wide to look intended.
      if (gap > 0.2 && gap < 0.75 && (gapX === 0 || gapZ === 0)) points -= 0.7;
    }
    if (a.taste.zone && a.taste.zone === b.taste.zone) points += 0.9 * Math.exp(-gap / 2.5);
    return points;
  }

  // Whether something as wide as taste.side still fits next to the back of a piece.
  function roomBeside(piece) {
    const { side } = piece.taste;
    const [w, d] = ITEMS[piece.id].size;
    const solid = [...placed.values()].filter((p) => p.id !== piece.id && !p.wall && !p.spot.on && p.kind !== "rug" && !partners(p, piece));
    return [-1, 1].some((s) => {
      const [ox, oz] = rotateOffset((s * (w + side + 0.1)) / 2, (side - d) / 2, piece.r);
      const [x, z] = [piece.x + ox, piece.z + oz];
      const box = [x - side / 2, z - side / 2, x + side / 2, z + side / 2];
      return Math.min(...box) > -0.05 && Math.max(...box) < size && !solid.some((p) => overlapArea(box, p.box) > 0.05);
    });
  }

  // Points for the spot itself.
  function alone(piece) {
    const { taste: t, box, spot, id } = piece;
    let points = 0;
    if (seed) {
      const [x, z] = piece.wall ? [spot.u, 0] : [piece.x, piece.z];
      points += (chance(seed, `${id}x`) * x + chance(seed, `${id}z`) * z) * (2.4 / size);
      points += chance(seed, `${id}${piece.wall || piece.r}`) * 1.4;
    }
    if (piece.wall) {
      const [u0, , u1] = piece.face;
      const margin = Math.min(u0, size - u1);
      return points - Math.abs(spot.v - t.v) * 1.5 - (margin < 0.5 ? 1 : 0) - 0.05 * Math.abs((u0 + u1) / 2 - size / 2);
    }
    if (spot.on) {
      const { size: [w, d], center: [cx, cz] = [0, 0] } = ITEMS[spot.on].surface;
      const tops = ITEMS[id].tops || [];
      const wish = tops.findIndex((s) => s.on === spot.on);
      const [iw, id2] = turned(ITEMS[id].size, spot.r);
      const inside = overlapArea(
        [spot.x - iw / 2, spot.z - id2 / 2, spot.x + iw / 2, spot.z + id2 / 2],
        [cx - w / 2 - 0.1, cz - d / 2 - 0.1, cx + w / 2 + 0.1, cz + d / 2 + 0.1]) / (iw * id2);
      points -= 5 * (1 - inside);
      if (wish >= 0) points += 6 - wish * 1.6 + 2 * Math.exp(-2 * Math.hypot(tops[wish].x - spot.x, tops[wish].z - spot.z));
      else points += t.floor < -1 ? 1.5 : -10; // on a shelf only if there is no other way
      return points;
    }
    if (t.place) {
      const goal = t.place(size);
      points += 8 * Math.exp(-Math.hypot(goal.x - piece.x, goal.z - piece.z)) + (goal.r === piece.r ? 1 : 0);
    }
    if (piece.kind === "rug") {
      return points - 0.4 * Math.hypot(piece.x - size * 0.55, piece.z - size * 0.55) / size - (id === "doormat" ? 0 : 6 * overlapArea(box, entrance) / 3);
    }
    if (piece.kind === "small") points += t.floor < -1 ? t.floor - (2 * (piece.x + piece.z)) / size : t.floor;
    // Back against a wall: turned by 0 it faces away from wall z, by 1 from wall x.
    const back = piece.r === 0 ? box[1] : piece.r === 1 ? box[0] : size;
    const sideways = piece.r === 0 ? box[0] : box[1];
    const open = size - (piece.r === 0 ? box[2] : box[3]);
    points += t.wall * (0.8 * Math.exp(-back * 3) + 0.2 * Math.exp(-back / 2));
    if (back < 0.3) points += t.corner * Math.exp(-Math.min(sideways, open + 0.3) * 2);
    if (box[0] < 1.5) {
      const share = Math.max(0, Math.min(box[3], windowSpan[1]) - Math.max(box[1], windowSpan[0])) / (box[3] - box[1]);
      if (t.window) points += t.window * Math.exp(-Math.abs(piece.z - center) / 1.5);
      else if (t.height > WINDOW.bottom) points -= share * 3.5 * t.see * Math.min(1.5, t.height - WINDOW.bottom + 0.3);
    }
    // Tall things to the back, loose ones into the middle.
    const depth = (piece.x + piece.z) / (2 * size);
    points += t.height > 1.6 ? -4 * depth * depth * (t.height - 1) * t.see : t.wall ? 0 : -1.2 * Math.hypot(piece.x / size - 0.55, piece.z / size - 0.55);
    if (t.side && !roomBeside(piece)) points -= 5;
    if (t.airy) points += t.airy * Math.min(1, Math.min(piece.x, piece.z, size - piece.x, size - piece.z) / 3.2);
    points -= 1.6 * overlapArea(box, entrance);
    // Not on the very edge of the floor.
    if (size - Math.max(box[2], box[3]) < 0.3) points -= 0.5;
    return points;
  }

  function pointsOf(piece) {
    let points = alone(piece);
    for (const other of placed.values()) if (other.id !== piece.id) points += together(piece, other);
    return points;
  }

  // The most points an item can get for standing next to another one.
  function mostTogether(id, other) {
    const [a, b] = [taste(id), other.taste];
    return (a.by[other.id]?.[1] || 0) + (b.by[id]?.[1] || 0) + (a.above[other.id] || 0) + (b.above[id] || 0) + (a.zone && a.zone === b.zone ? 0.9 : 0);
  }

  // The best free ones of these spots as pieces, best first. Spots that can't get
  // within MARGIN of the best one any more are dropped halfway: that saves most of
  // the time. Only those that beat `least` count.
  function search(id, spots, least) {
    const others = [...placed.values()]
      .filter((p) => p.id !== id)
      .map((other) => ({ other, most: mostTogether(id, other) }))
      .sort((a, b) => b.most - a.most);
    // What the others from this one on can still add.
    const rest = new Array(others.length + 1).fill(0);
    for (let i = others.length - 1; i >= 0; i--) rest[i] = rest[i + 1] + others[i].most;
    const isFree = freeSpots(id, layout, size);
    const pieces = spots.map((spot) => {
      const piece = pieceAt(id, spot);
      piece.points = alone(piece);
      return piece;
    }).sort((a, b) => b.points - a.points);
    const found = [];
    let best = least;
    for (const piece of pieces) {
      if (piece.points + rest[0] < best - MARGIN) break;
      if (!isFree(piece.spot)) continue;
      let i = 0;
      for (; i < others.length && piece.points + rest[i] >= best - MARGIN; i++) piece.points += together(piece, others[i].other);
      if (i < others.length || piece.points <= least) continue;
      best = Math.max(best, piece.points);
      found.push(piece);
    }
    return found.sort((a, b) => b.points - a.points);
  }

  // ---- Spots worth a look --------------------------------------------------------

  function floorCandidates(id, step) {
    const t = taste(id);
    const spots = [];
    for (const r of t.turns) {
      const [w, d] = turned(ITEMS[id].size, r);
      const [x1, z1] = [size - w / 2, size - d / 2];
      const wallOnly = t.wall >= 5 && step === STEP;
      for (let x = w / 2; x < x1 + step; x += step) {
        if (wallOnly && r === 1 && x > w / 2) break;
        for (let z = d / 2; z < z1 + step; z += step) {
          if (wallOnly && r === 0 && z > d / 2) break;
          spots.push({ x: Math.min(x, x1), z: Math.min(z, z1), r });
        }
      }
    }
    for (const [other, [place]] of Object.entries(t.by)) {
      const b = placed.get(other);
      if (!b || b.wall || b.spot.on) continue;
      for (const [x, z, turn] of placesBy(place, id, other)) {
        const [ox, oz] = rotateOffset(x, z, b.r);
        const r = (b.r + turn) % 4;
        for (const turnTo of t.turns.includes(r) ? [r] : t.turns) {
          const [w, d] = turned(ITEMS[id].size, turnTo);
          spots.push({ x: between(b.x + ox, w / 2, size - w / 2), z: between(b.z + oz, d / 2, size - d / 2), r: turnTo });
        }
      }
    }
    if (t.place) spots.push(t.place(size));
    return spots;
  }

  function surfaceCandidates(id) {
    const spots = [];
    const tops = ITEMS[id].tops || [];
    for (const host of placed.keys()) {
      const { surface } = ITEMS[host];
      if (!surface) continue;
      const wish = tops.find((s) => s.on === host);
      if (!wish && SEATS.has(host)) continue;
      if (wish) spots.push({ on: host, x: wish.x, z: wish.z, r: 0 });
      const { size: [w, d], center: [cx, cz] = [0, 0] } = surface;
      const [nx, nz] = [Math.max(1, Math.floor(w / 0.3)), Math.max(1, Math.floor(d / 0.3))];
      for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) spots.push({ on: host, x: cx - w / 2 + (w * i) / nx, z: cz - d / 2 + (d * j) / nz, r: 0 });
    }
    return spots;
  }

  function wallCandidates(id) {
    const { v: goal } = taste(id);
    const [w, h] = ITEMS[id].size;
    const spots = [];
    for (const wall of ["x", "z"]) {
      for (let u = w / 2 + 0.25; u < size - w / 2; u += 0.25) {
        for (const shift of taste(id).height ? [0] : [0, 0.4, -0.4, 0.8, -0.8, -1.4, -2]) {
          spots.push({ wall, u, v: between(goal + shift, h / 2 + 0.3, WALL_HEIGHT - 0.2 - h / 2) });
        }
      }
    }
    return spots;
  }

  // Returns a function that counts the free floor cells that can not be reached from
  // the largest free area, once one more piece stands there.
  function pathCheck() {
    const n = Math.floor(size / PATH_CELL);
    const block = (cells, box) => {
      const first = (v) => Math.max(0, Math.ceil((v - PATH_GIRTH) / PATH_CELL - 0.5));
      const last = (v) => Math.min(n - 1, Math.floor((v + PATH_GIRTH) / PATH_CELL - 0.5));
      for (let i = first(box[0]); i <= last(box[2]); i++) for (let j = first(box[1]); j <= last(box[3]); j++) cells[i + j * n] = 0;
    };
    const now = new Uint8Array(n * n).fill(1);
    for (const p of placed.values()) if (!p.wall && !p.spot.on && p.kind !== "rug") block(now, p.box);
    const queue = new Int32Array(n * n);
    return (extra) => {
      const free = now.slice();
      if (extra) block(free, extra.box);
      let total = 0;
      let largest = 0;
      for (let start = 0; start < free.length; start++) {
        if (!free[start]) continue;
        let count = 0;
        const add = (c) => {
          if (!free[c]) return;
          free[c] = 0;
          queue[count++] = c;
        };
        add(start);
        for (let k = 0; k < count; k++) {
          const c = queue[k];
          if (c % n > 0) add(c - 1);
          if (c % n < n - 1) add(c + 1);
          if (c >= n) add(c - n);
          if (c < n * (n - 1)) add(c + n);
        }
        total += count;
        largest = Math.max(largest, count);
      }
      return total - largest;
    };
  }

  function bestPiece(id, least = -Infinity) {
    const { kind } = ITEMS[id];
    if (kind === "sill") {
      const spot = snapSill(id, center - 0.1, size);
      return spotIsFree(id, spot, layout, size) ? pieceAt(id, spot) : null;
    }
    let found;
    if (kind === "wall") found = search(id, wallCandidates(id), least);
    else {
      found = search(id, [...(kind === "small" ? surfaceCandidates(id) : []), ...floorCandidates(id, STEP)], least);
      if (!found.length && least === -Infinity) found = search(id, floorCandidates(id, STEP / 4), least);
    }
    if (!found.length || kind === "wall" || kind === "rug" || found[0].spot.on) return found[0] || null;
    const locked = pathCheck();
    const before = locked();
    return found.slice(0, PATH_TRIES).find((piece) => piece.spot.on || locked(piece) <= before) || found[0];
  }

  function put(piece) {
    layout[piece.id] = piece.spot;
    placed.set(piece.id, piece);
  }

  function take(id) {
    delete layout[id];
    placed.delete(id);
  }

  // `settled` have a spot already and only leave it for a much better one.
  function arrange(ids, settled = []) {
    const first = (id) => taste(id).first ?? 50 - ITEMS[id].size[0] * ITEMS[id].size[1];
    let order = [...ids].sort((a, b) => first(a) - first(b) || (a < b ? -1 : 1));
    // When the room is too full for something, it gets the first choice next time.
    let fewest = null;
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      for (const id of order) {
        const piece = bestPiece(id);
        if (piece) put(piece);
      }
      const missing = order.filter((id) => !placed.has(id));
      if (!fewest || missing.length < fewest.missing.length) fewest = { missing, pieces: order.map((id) => placed.get(id)).filter(Boolean) };
      if (!missing.length || settled.length) break;
      order.forEach(take);
      order = [...missing, ...order.filter((id) => !missing.includes(id))];
    }
    if (fewest?.missing.length) fewest.pieces.forEach(put);
    if (settled.length) order = [...order, ...settled].sort((a, b) => first(a) - first(b) || (a < b ? -1 : 1));
    // Now that everything has a place, some items know a better one.
    for (let round = 0; round < REFINE_ROUNDS; round++) {
      let changed = false;
      for (const id of order) {
        const now = placed.get(id);
        // What stands on it would have to move along.
        if (now && Object.values(layout).some((s) => s.on === id)) continue;
        const points = now ? pointsOf(now) : -Infinity;
        if (now) take(id);
        const piece = bestPiece(id, points + (settled.includes(id) ? WORTH_MOVING : 0.05));
        if (piece || now) put(piece || now);
        changed ||= Boolean(piece);
      }
      if (!changed) break;
    }
  }

  return {
    layout,
    arrange,
    has: (id) => placed.has(id),
    total() {
      const pieces = Object.keys(layout).map((id) => pieceAt(id, layout[id]));
      return pieces.reduce((sum, a, i) => sum + alone(a) + pieces.slice(i + 1).reduce((more, b) => more + together(a, b), 0), 0);
    },
    // Puts an item where the player wants it. Returns whether it fits there.
    fix(id, spot) {
      if (!spotIsFree(id, spot, layout, size)) return false;
      put(pieceAt(id, spot));
      return true;
    },
  };
}

// Turns saved placements into final spots: { itemId: spot | null }.
// Items the player placed keep their spot. `auto` marks spots the room chose itself:
// the number is the room size they were chosen for. In a room of that size they stay
// as well, unless something new makes another spot much better.
export function resolveLayout(placements, size, seed = 0) {
  const known = placements.filter((p) => ITEMS[p.itemId] && ITEMS[p.itemId].kind !== "pet");
  const byHand = known.filter((p) => p.spot && !p.auto);
  const chosen = known.filter((p) => p.spot && p.auto === size);

  function furnish(keep) {
    const room = createArranger(size, seed);
    const kept = keep ? chosen : [];
    const fix = (list, on) => list.filter((p) => Boolean(p.spot.on) === on).forEach((p) => room.fix(p.itemId, p.spot));
    const stage = (test) => {
      const ids = known.map((p) => p.itemId).filter((id) => test(ITEMS[id].kind) && !byHand.some((p) => p.itemId === id && room.has(id)));
      const fresh = ids.filter((id) => !room.has(id));
      if (fresh.length) room.arrange(fresh, ids.filter((id) => room.has(id)));
    };
    // What the player placed goes first, so nothing takes its spot.
    fix(byHand, false);
    fix(kept, false);
    stage((kind) => kind === "floor" || kind === "rug");
    fix(byHand, true);
    fix(kept, true);
    stage((kind) => kind === "wall" || kind === "sill");
    stage(() => true);
    return room;
  }

  let room = furnish(true);
  const fresh = known.map((p) => p.itemId).filter((id) => !byHand.concat(chosen).some((p) => p.itemId === id));
  const missing = (r) => known.filter((p) => !r.has(p.itemId)).length;
  if (chosen.length && (missing(room) || fresh.some((id) => TASTE[id]?.first))) {
    const other = furnish(false);
    const gain = other.total() - room.total();
    if (missing(other) < missing(room) || (missing(other) === missing(room) && gain > WORTH_STARTING_OVER)) room = other;
  }
  return Object.fromEntries(known.map((p) => [p.itemId, room.layout[p.itemId] || null]));
}
