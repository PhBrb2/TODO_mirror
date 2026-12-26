// Where the pet can go: free floor, furniture it can jump onto, and good places to
// watch something from.
import { createSpace } from "./room-pet-space.js";
import { ITEMS, floorBox, floorHeight, rotateOffset, spotTransform } from "./room-layout.js";

const CELL = 0.25;
const GIRTH = 0.21; // distance the middle of the pet keeps from furniture
const WALL_GAP = 0.34;
const EDGE_GAP = 0.42;
const MAX_CLIMB = 2.45;
const MAX_LEAP = 1.55;
const MAX_NARROW_LEAP = 1.9; // onto seats too small to land at their edge
const MAX_CROSSING = 2.3; // from one piece of furniture to the next

// What it can sit on. y: height of the seat above the item, at: [x, z] on it,
// soft: good for sleeping, back: has a back rest at its back. Everything else about items with a
// surface comes from room-layout.js. item: what the seat belongs to, if that has several.
// rides: it may drive off with the pet, which only gets on for that.
const SEATS = {
  bed: { y: 1.53, at: [0.1, 0.42], soft: true },
  armchair: { y: 1.1, back: true, soft: true },
  pouf: { y: 0.79, soft: true },
  beanbag: { y: 1.2, at: [0, 0], soft: true },
  cushions: { y: 1.13, at: [0, 0], soft: true },
  chair: { y: 1.36, back: true, at: [0.02, 0.06], soft: true },
  laptop: { y: 0.085, at: [0, 0.12] },
  sofa: { y: 1.16, back: true, soft: true },
  cardboardbox: { y: 0.6, at: [0.12, 0.08], soft: true },
  dogbed: { y: 0.3, at: [0, -0.08], soft: true },
  cattree: { y: 1.14, at: [0.5, 0] },
  cattreetop: { item: "cattree", y: 2.34, at: [-0.42, -0.14], soft: true },
  vacuum: { y: 0.28, at: [0, 0.16], rides: true },
  table: {}, nightstand: {}, dresser: {}, desk: {}, fireplace: {},
};

// Round things leave more space at their corners than their footprint says.
const ROUND = {
  beanbag: 1.08, pouf: 0.9, floorlamp: 0.5, coatrack: 0.55, fan: 0.48, plant: 0.62, lantern: 0.38, mushroomlamp: 0.42,
  toytrain: 1.12, cushions: 0.82, fern: 0.35, cactus: 0.25, teddy: 0.45, bunny: 0.6, chair: 0.8, boba: 0.35, flowervase: 0.25,
  fountain: 0.95, telescope: 0.7, snowglobe: 0.5, fireflyjar: 0.38,
  christmastree: 1, trophy: 0.36, flowerbasket: 0.44, fruitbasket: 0.46, pumpkin: 0.52, donuts: 0.46, pancakes: 0.46, ramen: 0.48, snowman: 0.55,
};

// Things worth watching, and from how far. wall: they hang there.
export const SIGHTS = {
  aquarium: { near: 0.9, far: 1.7, y: 0.6, allSides: true },
  hamster: { near: 1.1, far: 2, y: 0.5, allSides: true },
  toytrain: { near: 1.5, far: 2.2, y: 0.25 },
  retrotv: { near: 1.3, far: 2.8, y: 1.3 },
  fireplace: { near: 1.4, far: 2.7, y: 0.9 },
  arcade: { near: 1.4, far: 2.4, y: 1.9 },
  fountain: { near: 1.35, far: 2, y: 0.9, allSides: true },
  popcorn: { near: 1.3, far: 2.2, y: 1.7 },
  recordplayer: { near: 1.3, far: 2.1, y: 1.1 },
  clawmachine: { near: 1.5, far: 2.5, y: 2 },
  pinball: { near: 1.9, far: 2.8, y: 1.6 },
  christmastree: { near: 1.5, far: 2.4, y: 1.6, allSides: true },
  birdfeeder: { near: 2.3, far: 4, y: 0.4, wall: true },
};

// Roughly how high things are, for telling what they hide from the viewer.
const HEIGHT = {
  bookcase: 4.2, readingtent: 3.3, arcade: 3.3, fireplace: 2.8, armchair: 2.3, chair: 2.4, plant: 2.2, dresser: 2.5, retrotv: 2.1, desk: 2,
  bed: 1.5, coatrack: 3.2, floorlamp: 0, fan: 0, hamster: 0.6, toytrain: 0.2, slippers: 0.3,
  vacuum: 0.4, dogbed: 0.5, cattree: 2.5, popcorn: 2.9, telescope: 2.2, recordplayer: 1.3,
  sofa: 2.2, clawmachine: 3.7, pinball: 2.4, basketball: 2.4, christmastree: 4, snowman: 1.7, nutcracker: 1.9, skateboard: 0.3,
};
const OTHER_HEIGHT = 1.2;
const TOPPED = 0.8; // added by the things that stand on it
const VIEW_SLOPE = 0.65; // of the camera, see room.js

// Whether (x, z) is closer than `gap` to the solid part of an item.
const touches = ({ id, box }, x, z, gap) => (ROUND[id]
  ? Math.hypot(x - (box[0] + box[2]) / 2, z - (box[1] + box[3]) / 2) < ROUND[id] + gap
  : inBox(box, x, z, gap));
const inBox = (box, x, z, gap) => x > box[0] - gap && x < box[2] + gap && z > box[1] - gap && z < box[3] + gap;

// shapeOf(id): points on the surface of an item, see surfacePoints().
export function createNav(layout, size, shapeOf) {
  const spots = Object.entries(layout).filter(([id, s]) => s && ITEMS[id].kind !== "pet");
  const boxes = spots
    .filter(([id, s]) => !s.on && !s.wall && ITEMS[id].kind !== "rug")
    .map(([id, s]) => ({
      id,
      box: floorBox(id, s),
      height: (HEIGHT[id] ?? OTHER_HEIGHT) + (spots.some(([, other]) => other.on === id) ? TOPPED : 0),
    }));
  const rugs = spots.filter(([id]) => ITEMS[id].kind === "rug").map(([id, s]) => ({ id, x: s.x, z: s.z, box: floorBox(id, s) }));
  const space = createSpace(
    spots.filter(([id]) => ITEMS[id].kind !== "rug").map(([id, s]) => ({ points: shapeOf(id), ...spotTransform(s, layout) })), size);
  const n = Math.ceil(size / CELL) + 1;
  const free = new Uint8Array(n * n);
  const open = (x, z) =>
    x > WALL_GAP && z > WALL_GAP && x < size - EDGE_GAP && z < size - EDGE_GAP &&
    !boxes.some((solid) => touches(solid, x, z, GIRTH)) &&
    ![0.3, 0.6].some((y) => space.hits(x, y, z, 0.2));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) free[i + j * n] = open(i * CELL, j * CELL) ? 1 : 0;

  const walkable = (a, b) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.08));
    for (let i = 0; i <= steps; i++) if (!open(a.x + ((b.x - a.x) * i) / steps, a.z + ((b.z - a.z) * i) / steps)) return false;
    return true;
  };

  // Only the largest connected area counts, so the pet never gets locked in.
  const area = new Int32Array(n * n).fill(-1);
  const sizes = [];
  for (let start = 0; start < area.length; start++) {
    if (!free[start] || area[start] >= 0) continue;
    const queue = [start];
    area[start] = sizes.length;
    for (let k = 0; k < queue.length; k++) {
      for (const d of [1, -1, n, -n]) {
        const c = queue[k] + d;
        if (!free[c] || area[c] >= 0) continue;
        area[c] = sizes.length;
        queue.push(c);
      }
    }
    sizes.push(queue.length);
  }
  const main = sizes.indexOf(Math.max(...sizes));
  const cells = [];
  for (let c = 0; c < area.length; c++) if (area[c] === main) cells.push({ x: (c % n) * CELL, z: Math.floor(c / n) * CELL });

  const cellAt = (x, z) => Math.round(x / CELL) + Math.round(z / CELL) * n;
  const isFree = (x, z) => area[cellAt(x, z)] === main && main >= 0;

  function nearest(x, z, accept = () => true) {
    let best = null;
    let distance = Infinity;
    for (const cell of cells) {
      const d = Math.hypot(cell.x - x, cell.z - z);
      if (d < distance && accept(cell)) {
        best = cell;
        distance = d;
      }
    }
    return best;
  }

  function clear(a, b, gap = GIRTH - 0.03, except = []) {
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.08);
    for (let i = 0; i <= steps; i++) {
      const x = a.x + ((b.x - a.x) * i) / Math.max(1, steps);
      const z = a.z + ((b.z - a.z) * i) / Math.max(1, steps);
      if (boxes.some((solid) => !except.includes(solid.id) && touches(solid, x, z, gap))) return false;
    }
    return true;
  }

  // Shortest way over the floor as a few corner points, or null.
  function path(from, to) {
    const start = isFree(from.x, from.z) ? from : nearest(from.x, from.z);
    const goal = isFree(to.x, to.z) ? to : nearest(to.x, to.z);
    if (!start || !goal) return null;
    const first = cellAt(start.x, start.z);
    const last = cellAt(goal.x, goal.z);
    const gx = last % n;
    const gz = Math.floor(last / n);
    const guess = (c) => Math.hypot((c % n) - gx, Math.floor(c / n) - gz);
    const cost = new Float32Array(n * n).fill(Infinity);
    const came = new Int32Array(n * n).fill(-1);
    const todo = new Set([first]);
    cost[first] = 0;
    while (todo.size) {
      let c = -1;
      let best = Infinity;
      for (const k of todo) {
        const f = cost[k] + guess(k);
        if (f < best) [best, c] = [f, k];
      }
      if (c === last) break;
      todo.delete(c);
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const next = c + dx + dz * n;
        if (area[next] !== main || (dx && dz && (area[c + dx] !== main || area[c + dz * n] !== main))) continue;
        const g = cost[c] + Math.hypot(dx, dz);
        if (g >= cost[next]) continue;
        cost[next] = g;
        came[next] = c;
        todo.add(next);
      }
    }
    if (last !== first && came[last] < 0) return null;
    const line = [goal];
    for (let c = came[last]; c >= 0 && c !== first; c = came[c]) line.push({ x: (c % n) * CELL, z: Math.floor(c / n) * CELL });
    line.push(start);
    line.reverse();
    // Straight lines wherever nothing is in the way.
    const corners = [];
    let at = 0;
    while (at < line.length - 1) {
      let to2 = line.length - 1;
      while (to2 > at + 1 && !walkable(line[at], line[to2])) to2--;
      corners.push(line[to2]);
      at = to2;
    }
    return start === from ? corners : [start, ...corners];
  }

  // Whether it can turn around there without touching anything with its head.
  function roomy({ x, z }) {
    for (let a = 0; a < 6.2; a += Math.PI / 4) {
      if (space.hits(x + Math.sin(a) * 0.42, 0.65, z + Math.cos(a) * 0.42, 0.17)) return false;
    }
    return true;
  }

  // Height of the floor, with the rugs on it.
  const floorAt = (x, z) => floorHeight(layout, x, z);

  // ---- Furniture ---------------------------------------------------------------

  function seatOn(id) {
    const seat = SEATS[id];
    const item = seat.item || id;
    const spot = layout[item];
    if (!spot) return null;
    const { surface } = ITEMS[item];
    const place = spotTransform(spot, layout);
    const half = surface ? [surface.size[0] / 2, surface.size[1] / 2] : [0, 0];
    const middle = surface?.center || [0, 0];
    const guests = spots.filter(([, s]) => s.on === item);
    const fits = (x, z) => guests.every(([other, s]) => !inBox(floorBox(other, s), x, z, 0.3));
    let at = seat.at && fits(...seat.at) ? seat.at : null;
    if (!at && surface) {
      let best = Infinity;
      for (let x = -half[0] + 0.3; x <= half[0] - 0.3 + 1e-6; x += 0.1) {
        for (let z = -half[1] + 0.3; z <= half[1] - 0.3 + 1e-6; z += 0.1) {
          const p = [middle[0] + x, middle[1] + z];
          const d = Math.hypot(x, z);
          if (d < best && fits(...p)) [at, best] = [p, d];
        }
      }
      // Too narrow for a border on both sides: the middle has to do.
      if (!at && fits(...middle) && Math.min(...half) <= 0.45) at = middle;
    }
    if (!at) return null;
    const [ox, oz] = rotateOffset(at[0], at[1], place.r);
    const y = place.y + (seat.y ?? surface.y);
    return { id, item, base: spot.on || item, rides: Boolean(seat.rides), x: place.x + ox, y, z: place.z + oz, r: place.r, soft: Boolean(seat.soft), local: at, half, middle, place };
  }

  // Floor cells next to a seat: up and down say with how much extra height it can jump
  // onto it from there and back (null: not at all), land is the point on the seat.
  // Every other cell is enough where there is plenty of room.
  function launches(seat, among = cells.filter(({ x, z }) => (x / CELL) % 2 === 0 && (z / CELL) % 2 === 0)) {
    if (seat.y > MAX_CLIMB) return [];
    const found = [];
    for (const cell of among) {
      const reach = Math.hypot(cell.x - seat.x, cell.z - seat.z);
      if (reach < 0.85 || reach > 3.1) continue;
      let land = { x: seat.x, y: seat.y, z: seat.z };
      if (reach > (seat.half[0] ? MAX_LEAP : MAX_NARROW_LEAP)) {
        // Lands near the edge and walks the rest, if the surface is big enough.
        if (!seat.half[0]) continue;
        const t = MAX_LEAP / reach;
        land = { x: cell.x + (seat.x - cell.x) * t, y: seat.y, z: cell.z + (seat.z - cell.z) * t };
        const [lx, lz] = rotateOffset(land.x - seat.place.x, land.z - seat.place.z, -seat.place.r);
        if (Math.abs(lx - seat.middle[0]) > seat.half[0] - 0.15 || Math.abs(lz - seat.middle[1]) > seat.half[1] - 0.15) continue;
      }
      const ground = { x: cell.x, y: floorAt(cell.x, cell.z), z: cell.z };
      const up = space.leap(ground, land);
      const down = space.leap(land, ground);
      if (up === null && down === null) continue;
      found.push({ x: cell.x, z: cell.z, land, reach, up, down, effort: (up || 0) + (down || 0) + (roomy(cell) ? 0 : 1.5) });
    }
    if (among !== cells && found.filter((l) => l.up !== null && l.down !== null).length < 6) return launches(seat, cells);
    return found.some((l) => l.up !== null) && found.some((l) => l.down !== null) ? found : [];
  }

  // Places on a seat from which it can jump somewhere else: its middle and, on larger
  // furniture, all others that it can walk to from there.
  function standsOn(seat) {
    const stands = [{ x: seat.x, y: seat.y, z: seat.z }];
    for (let lx = -seat.half[0] + 0.2; lx <= seat.half[0] - 0.2 + 1e-6; lx += 0.3) {
      for (let lz = -seat.half[1] + 0.2; lz <= seat.half[1] - 0.2 + 1e-6; lz += 0.3) {
        const [ox, oz] = rotateOffset(seat.middle[0] + lx, seat.middle[1] + lz, seat.place.r);
        const stand = { x: seat.place.x + ox, y: seat.y, z: seat.place.z + oz };
        const way = Math.hypot(stand.x - seat.x, stand.z - seat.z);
        const heading = Math.atan2(stand.x - seat.x, stand.z - seat.z);
        let open = way > 0.12;
        for (let d = 0; open && d <= way; d += 0.15) {
          open = space.fits(seat.x + Math.sin(heading) * d, seat.y, seat.z + Math.cos(heading) * d, heading);
        }
        if (open) stands.push(stand);
      }
    }
    return stands;
  }

  // Seats that can't be reached from the floor are reached from another seat.
  // via: that seat, step: the place on it, up and down: extra height of the jumps.
  const seats = new Map();
  let remote = [];
  for (const id of Object.keys(SEATS)) {
    const seat = seatOn(id);
    if (!seat) continue;
    seat.launches = launches(seat);
    if (seat.launches.length) seats.set(id, seat);
    else remote.push(seat);
  }
  for (let known = -1; remote.length && known !== seats.size;) {
    known = seats.size;
    const steps = [...seats.values()].filter((via) => !via.rides).flatMap((via) => standsOn(via).map((step) => ({ via, step })));
    for (const seat of remote) {
      const way = steps
        .filter(({ step }) => Math.abs(seat.y - step.y) < 1.4)
        .map((s) => ({ ...s, far: Math.hypot(s.step.x - seat.x, s.step.z - seat.z) }))
        .filter(({ far }) => far > 0.7 && far < MAX_CROSSING)
        .sort((a, b) => a.far - b.far)
        .find((s) => (s.up = space.leap(s.step, seat)) !== null && (s.down = space.leap(seat, s.step)) !== null);
      if (!way) continue;
      const { via, step, up, down } = way;
      Object.assign(seat, { via, step, up, down });
      seats.set(seat.id, seat);
    }
    remote = remote.filter((seat) => !seats.has(seat.id));
  }

  // Whether something of that height above the floor can be seen from the camera, which
  // looks along both walls equally.
  function visible({ x, z }, height = 0.35, own = []) {
    for (let d = 0.3; d < 6; d += 0.15) {
      const [px, pz] = [x + d * Math.SQRT1_2, z + d * Math.SQRT1_2];
      if (boxes.some(({ id, box, height: top }) => !own.includes(id) && top > height + d * VIEW_SLOPE && inBox(box, px, pz, 0.05))) return false;
    }
    return true;
  }
  const inView = cells.filter((cell) => visible(cell));
  const inViewAndRoomy = inView.filter(roomy);
  const stage = inViewAndRoomy.length > 12 ? inViewAndRoomy : inView;

  // Seats where the pet would sit hidden, such as a chair with its back to the camera,
  // only serve as a step on the way to another seat.
  for (const seat of seats.values()) {
    const [fx, fz] = rotateOffset(0, 1, seat.r);
    seat.shown = !(SEATS[seat.id].back && fx + fz < -0.2) && visible(seat, seat.y + 0.5, [seat.item, seat.base]);
  }

  // Free places near an item: [{ x, z }], in front of it if it has a front.
  function placesNear(id, { near, far }, front = true) {
    const spot = layout[id];
    if (!spot || (spot.wall && !SIGHTS[id]?.wall)) return [];
    const t = spotTransform(spot, layout);
    const own = [id, spot.on].filter(Boolean);
    const around = cells.filter((cell) => {
      const d = Math.hypot(cell.x - t.x, cell.z - t.z);
      if (d < near || d > far || !clear(cell, t, 0, own)) return false;
      if (spot.wall) return true;
      // Its head has to fit there too when it looks at it.
      const [x, z] = [cell.x + ((t.x - cell.x) / d) * 0.42, cell.z + ((t.z - cell.z) / d) * 0.42];
      return !space.hits(x, 0.7, z, 0.18) && !space.hits(x, 0.98, z, 0.18);
    });
    const before = around.filter((cell) => {
      const [lx, lz] = rotateOffset(cell.x - t.x, cell.z - t.z, -t.r);
      return lz > Math.abs(lx) * 0.45;
    });
    return front && (before.length || !SIGHTS[id]?.allSides) ? before : around;
  }

  // Seats from which it can watch something in front of it.
  function seatsNear(id, { near, far }) {
    const t = spotTransform(layout[id], layout);
    return [...seats.values()].filter((seat) => {
      const d = Math.hypot(seat.x - t.x, seat.z - t.z);
      const [lx, lz] = rotateOffset(seat.x - t.x, seat.z - t.z, -t.r);
      return seat.shown && !seat.rides && d > near && d < far + 1 && lz > Math.abs(lx) * 0.6 && clear(seat, t, 0, [id, seat.item, seat.base]);
    });
  }

  return {
    cells,
    // The part of the floor that nothing hides.
    stage: stage.length ? stage : cells,
    visible,
    seats,
    path,
    nearest,
    isFree,
    placesNear,
    seatsNear,
    rugs,
    center: (id) => spotTransform(layout[id], layout),
    has: (id) => Boolean(layout[id]),
    floorAt,
    leap: space.leap,
    // Whether the pet touches nothing, neither standing nor sitting.
    fits: ({ x, y, z }, heading) => space.fits(x, y, z, heading) && !space.hits(x + Math.sin(heading) * 0.36, y + 0.96, z + Math.cos(heading) * 0.36, 0.17),
    // Whether the pet can walk along these points.
    open: (points) => points.every((p, i) => isFree(p.x, p.z) && (i === 0 || walkable(points[i - 1], p))),
  };
}
