// Paints room items in the looks the player bought (LOOKS in game-constants.js).
// Only the main part of an item changes, such as the shade of a lamp or the wood of
// a table. Its points are recognised by their colour in the model, which stays
// untouched, so any look can be put on and taken off again.
import * as THREE from "three";
import { dot } from "./room-animation-parts.js";
import { LOOKS } from "./game-constants.js";
import { TEXTURE, seededRandom } from "./room-geometry.js";
import { PALETTE as P } from "./room-parts.js";

// color: the usual colour of the main part. Everything of the same hue belongs to it,
// lighter and darker shades too; for white and grey, everything about as bright.
// on: only parts with these surfaces.
// hues, shades, pale: instead of HUE_REACH, any shade and COLOURFUL.
const blue = { color: P.blue };
const wood = { color: P.wood, on: [TEXTURE.wood] };
const clay = [TEXTURE.clay];
const fabric = [TEXTURE.fabric];
const fur = [TEXTURE.fur];
const MAIN_PARTS = {
  plant: { color: P.white, on: clay },
  mug: { color: P.blueLight },
  poster: wood,
  chair: blue,
  pedestal: { color: P.white, on: clay },
  cactus: { color: P.terracotta, on: clay },
  doormat: blue,
  fern: { color: P.white, on: clay },
  table: wood,
  desk: wood,
  books: blue,
  lamp: { color: 0xffe0a0, on: fabric },
  nightstand: wood,
  boba: { color: 0xe9bd91, on: fabric },
  dresser: wood,
  clock: blue,
  bed: blue,
  desklamp: { color: 0x4a73d9 },
  pinboard: wood,
  rug: { color: 0xa3c0f7 },
  beanbag: blue,
  headphones: blue,
  shelves: wood,
  laptop: { color: 0xcfd2dc },
  bookcrate: wood,
  lantern: { color: P.woodDark, on: [TEXTURE.wood] },
  roundrug: { color: P.blueLight, pale: 0.12 },
  bookcase: wood,
  pencilcup: { color: P.blueLight },
  cushions: blue,
  gift: { color: P.blueLight, on: [TEXTURE.none] },
  flowervase: blue,
  slippers: { color: 0xfddcd6, on: [TEXTURE.fur, TEXTURE.fabric] },
  teddy: { color: 0xc98a55, on: fur },
  cake: { color: 0xffd9d2, shades: 0.3 },
  photogarland: { color: P.white },
  mushroomlamp: { color: 0xe07050, hues: 0.03 },
  candles: wood,
  pouf: { color: 0xe8b563, on: fabric },
  teaset: blue,
  coatrack: blue,
  radio: blue,
  floorlamp: { color: 0xffdca0, on: fabric },
  armchair: { color: 0xe0b09a, on: fabric },
  toytrain: { color: 0xd9705a, hues: 0.03 },
  retrotv: wood,
  aquarium: wood,
  bunny: { color: P.white, on: fur },
  readingtent: { color: P.cream, on: fabric },
  arcade: blue,
  fan: { color: P.cream },
  hamster: wood,
  fireplace: { color: 0xe8dccf, on: clay },
  ivy: wood,
  snowglobe: wood,
  dogbed: blue,
  birdfeeder: { color: 0xd9705a, hues: 0.03 },
  fireflyjar: { color: P.blueLight, on: fabric },
  shipbottle: wood,
  cattree: { color: P.blueLight, on: fur },
  recordplayer: wood,
  cuckooclock: wood,
  vacuum: { color: 0xdde0ec },
  popcorn: { color: 0xd9705a, hues: 0.03 },
  telescope: { color: P.wood },
  fountain: { color: 0xe8dccf, on: clay },
  flowerbasket: { color: 0xd8a468, on: fabric },
  cardboardbox: { color: 0xd8a878, on: fabric },
  pancakes: { color: P.cream, on: clay },
  donuts: { color: P.bluePale, on: clay },
  skateboard: blue,
  fruitbasket: { color: 0xd8a468, on: fabric },
  ramen: blue,
  pumpkin: { color: 0xe08a40, on: [TEXTURE.none] },
  penguin: { color: 0x465a96, on: fur },
  fox: { color: 0xe88a48, on: fur },
  wreath: { color: P.leafDark },
  snowman: { color: 0xd9605a, on: [TEXTURE.knit] },
  coffeemachine: blue,
  nutcracker: { color: 0xd9605a, on: [TEXTURE.none], hues: 0.022 },
  sofa: { color: 0xe0b09a, on: fabric },
  trophy: { color: 0xffc860, on: [TEXTURE.none] },
  christmastree: { color: P.leafDark },
  basketball: blue,
  pinball: wood,
  clawmachine: blue,
};

const HUE_REACH = 0.075; // of the colour wheel, to each side
const COLOURFUL = 0.34; // less saturated than that counts as white, grey or black
const NEUTRAL_REACH = 0.35; // how much darker or brighter a white or grey may be
const RAINBOW = [0xe8727e, 0xf2a25c, 0xf2d265, 0x7cc98c, 0x6aa8ec, 0xa98be6];
const GLITTERS = 7;

// Vertex colours are linear, so these work on linear channels.
const brightness = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

function hueOf([r, g, b], colourful) {
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  if (max <= 0 || range / max < colourful) return null;
  const sector = max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return sector / 6;
}

// Tells for each point of a model whether it belongs to the main part.
function mainPoints({ color, on, hues = HUE_REACH, shades = Infinity, pale = COLOURFUL }, colors, surfaces) {
  const key = new THREE.Color(color);
  const keyHue = hueOf(key.toArray(), pale);
  const keyLight = brightness(key.r, key.g, key.b);
  const found = new Uint8Array(colors.length / 3);
  for (let i = 0; i < found.length; i++) {
    if (on && !on.includes(surfaces[i * 4 + 2])) continue;
    const rgb = colors.subarray(i * 3, i * 3 + 3);
    const hue = hueOf(rgb, pale);
    const other = Math.abs(brightness(...rgb) / keyLight - 1);
    if (keyHue === null || hue === null) {
      found[i] = keyHue === hue && other < NEUTRAL_REACH;
      continue;
    }
    const apart = Math.abs(hue - keyHue);
    found[i] = Math.min(apart, 1 - apart) < hues && other < shades;
  }
  return found;
}

// From one corner of the item to the opposite one.
function rainbowAt(position, i, box, out) {
  const along = (axis) => (position.getComponent(i, axis) - box.min.getComponent(axis)) / Math.max(1e-6, box.max.getComponent(axis) - box.min.getComponent(axis));
  // Hardly anything reaches into the corners themselves, so the colours start further in.
  const inner = ((along(0) + along(1) + along(2)) / 3 - 0.5) * 1.5 + 0.5;
  const t = Math.min(0.999, Math.max(0, inner)) * (RAINBOW.length - 1);
  const step = Math.floor(t);
  return out.set(RAINBOW[step]).lerp(new THREE.Color(RAINBOW[step + 1]), t - step);
}

function paintMesh(mesh, part, look) {
  const { geometry } = mesh;
  const { color, surface, position } = geometry.attributes;
  if (!geometry.userData.plain) {
    if (!look) return null;
    geometry.userData.plain = { color: color.array.slice(), surface: surface.array.slice() };
  }
  const { plain } = geometry.userData;
  color.array.set(plain.color);
  surface.array.set(plain.surface);
  color.needsUpdate = surface.needsUpdate = true;
  if (!look) return null;

  const main = mainPoints(part, plain.color, plain.surface);
  const key = new THREE.Color(part.color);
  const keyLight = brightness(key.r, key.g, key.b);
  const paint = new THREE.Color(look.color);
  geometry.computeBoundingBox();
  for (let i = 0; i < main.length; i++) {
    if (!main[i]) continue;
    if (look.rainbow) rainbowAt(position, i, geometry.boundingBox, paint);
    // Shades stay shades: darker ones scale down, lighter ones move towards white.
    const shade = brightness(...plain.color.subarray(i * 3, i * 3 + 3)) / keyLight;
    const pale = shade > 1 ? Math.min(1, (shade - 1) / Math.max(1e-6, 1 / keyLight - 1)) : 0;
    ["r", "g", "b"].forEach((channel, k) => {
      const c = paint[channel] * Math.min(1, shade);
      color.array[i * 3 + k] = c + (1 - c) * pale;
    });
    if (look.rough !== undefined) surface.array[i * 4] = look.rough;
    if (look.glow !== undefined) surface.array[i * 4 + 1] = Math.max(look.glow, surface.array[i * 4 + 1]);
    if (look.texture !== undefined) surface.array[i * 4 + 2] = TEXTURE[look.texture];
  }
  return main;
}

// Small sparks that light up here and there on the painted points of a mesh.
function createGlitter(mesh, main, map) {
  const points = [];
  main.forEach((isMain, i) => { if (isMain) points.push(i); });
  const { position, normal } = mesh.geometry.attributes;
  const rnd = seededRandom(points.length);
  const at = new THREE.Vector3();
  const out = new THREE.Vector3();
  const sparks = Array.from({ length: points.length ? GLITTERS : 0 }, (_, i) => {
    const sprite = dot(mesh, map, 0xfff3c4);
    sprite.material.blending = THREE.AdditiveBlending;
    return { sprite, offset: i / GLITTERS + rnd() * 0.1, round: null };
  });
  return {
    update(time) {
      for (const spark of sparks) {
        const t = time / 3.2 + spark.offset;
        // Every time it lights up somewhere else.
        if (spark.round !== Math.floor(t)) {
          spark.round = Math.floor(t);
          const i = points[Math.floor(rnd() * points.length)];
          at.fromBufferAttribute(position, i);
          out.fromBufferAttribute(normal, i);
          spark.sprite.position.copy(at).addScaledVector(out, 0.05);
        }
        const u = (t % 1) * 3;
        const shine = u < 1 ? Math.sin(u * Math.PI) : 0;
        spark.sprite.material.opacity = shine;
        spark.sprite.scale.setScalar(0.08 + 0.3 * shine);
      }
    },
    dispose() {
      for (const { sprite } of sparks) {
        sprite.removeFromParent();
        sprite.material.dispose();
      }
    },
  };
}

// Puts a look on an item of the room, or takes it off (null). glitterMap: the picture
// of a spark, or null if nothing should move.
export function applyLook(id, item, lookId, glitterMap) {
  const part = MAIN_PARTS[id];
  if (!part) return;
  item.glitter?.dispose();
  item.glitter = null;
  const look = LOOKS.find((l) => l.id === lookId) || null;
  let largest = null;
  item.body.traverse((mesh) => {
    if (mesh.material !== item.material || !mesh.geometry.attributes.surface) return;
    const main = paintMesh(mesh, part, look);
    if (!main) return;
    const count = main.reduce((sum, isMain) => sum + isMain, 0);
    if (count > (largest?.count ?? 0)) largest = { mesh, main, count };
  });
  if (look?.glitter && glitterMap && largest) item.glitter = createGlitter(largest.mesh, largest.main, glitterMap);
}
