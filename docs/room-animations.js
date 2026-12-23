// Items with moving parts: fire, candles, fish, the toy train, the screens, the hamster and the fan. The parts are
// meshes of their own that receive light but cast no shadow, so that the shadow
// maps of the room can rest while they move.
import * as THREE from "three";
import { ModelBuilder } from "./room-geometry.js";
import {
  ARCADE_SCREEN, CAKE_FLAMES, CANDLE_FLAMES, FAN_BLADES, FAN_HEAD, FIREPLACE_FLAMES, HAMSTER_FLOOR, TANK, TEA_STEAM, TRACK_RADIUS, TRAIN_CARS, TRAIN_CHIMNEY,
  TV_SCREEN_AT, WHEEL, arcadeHeart, arcadeInvaders, buildFish, buildFishTail, buildFlame, buildWaterPlant, fanBlades, fanHead, hamsterBody, hamsterFeet, hamsterWheel, tvScreen,
} from "./room-models-cozy.js";

const TAU = Math.PI * 2;
const TRAIN_SECONDS_PER_ROUND = 11;
const CAR_DISTANCE = 0.62;

function part(parent, material, build, at = [0, 0, 0]) {
  const b = new ModelBuilder();
  build(b);
  const mesh = new THREE.Mesh(b.build(), material);
  mesh.receiveShadow = true;
  mesh.position.set(...at);
  parent.add(mesh);
  return mesh;
}

// Denser than the halos of lamps, so that white steam shows on a bright floor too.
let cloudTexture = null;
function cloud() {
  if (cloudTexture) return cloudTexture;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,0.95)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.6)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  cloudTexture = new THREE.CanvasTexture(canvas);
  return cloudTexture;
}

// A soft round dot for sparks, bubbles and smoke. Unlike the halos of lamps it is
// hidden by whatever stands in front of it.
function dot(parent, map, color) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity: 0, depthWrite: false }));
  sprite.raycast = () => {};
  parent.add(sprite);
  return sprite;
}

function flames(list, { body }) {
  // Fire is not lit by anything, so it keeps its colours next to its own light.
  const fire = new THREE.MeshBasicMaterial({ vertexColors: true });
  const meshes = list.map((f) => part(body, fire, buildFlame(f.size), f.at));
  return (time, { wind }) => meshes.forEach((mesh, i) => {
    const flare = 0.14 * Math.sin(time * 7.3 + i * 2.1) + 0.09 * Math.sin(time * 12.7 + i * 4.4);
    mesh.scale.set(1 - flare * 0.45, 1 + flare, 1 - flare * 0.45);
    mesh.rotation.z = 0.09 * Math.sin(time * 4.1 + i * 1.7) + 0.05 * Math.sin(time * 9.2 + i) - wind.x * 0.7;
    mesh.rotation.x = wind.z * 0.7;
  });
}

function fireplace(item) {
  const burn = flames(FIREPLACE_FLAMES, item);
  const sparks = [0, 1, 2, 3].map(() => dot(item.body, item.halo, 0xff9a30));
  return (time, air) => {
    burn(time, air);
    sparks.forEach((spark, i) => {
      const t = (time * 0.55 + i * 0.27) % 1;
      spark.scale.setScalar(0.13);
      spark.position.set(Math.sin(i * 2.4 + Math.floor(time * 0.55 + i * 0.27)) * 0.3 + Math.sin(time * 3 + i) * 0.04, 0.75 + t * 0.6, 0.3);
      spark.material.opacity = Math.sin(t * Math.PI);
    });
  };
}

function aquarium({ body, material, halo }) {
  const plants = TANK.plants.map(([x, z, height]) => part(body, material, buildWaterPlant(height), [x, 0.22, z]));
  const fish = [[0xff9a4a, 1.1, 0.68, 0.0, 0.42], [0xffc94f, 0.85, 0.46, 2.6, -0.34]].map(([color, size, y, phase, speed]) => {
    const group = new THREE.Group();
    group.scale.setScalar(size);
    body.add(group);
    part(group, material, buildFish(color));
    const tail = part(group, material, buildFishTail(color), [-0.16, 0, 0]);
    return { group, tail, y, phase, speed };
  });
  const bubbles = [0, 1, 2, 3, 4].map(() => dot(body, halo, 0xf2fbff));
  return (time) => {
    plants.forEach((plant, i) => { plant.rotation.z = 0.12 * Math.sin(time * 1.1 + i * 1.3); });
    for (const { group, tail, y, phase, speed } of fish) {
      // Flat ovals through the tank, nose first.
      const a = time * speed + phase;
      const direction = Math.sign(speed);
      group.position.set(Math.cos(a) * 0.36, y + 0.05 * Math.sin(time * 0.9 + phase), Math.sin(a) * 0.13 + 0.05);
      group.rotation.y = Math.atan2(-Math.cos(a) * 0.13 * direction, -Math.sin(a) * 0.36 * direction);
      tail.rotation.y = 0.5 * Math.sin(time * 7 + phase);
    }
    bubbles.forEach((bubble, i) => {
      const t = (time * 0.3 + i / 5) % 1;
      bubble.scale.setScalar(0.1 + (i % 3) * 0.02);
      bubble.position.set(TANK.bubbles[0] + Math.sin(time * 2 + i * 2) * 0.03, 0.28 + t * 0.7, TANK.bubbles[1]);
      bubble.material.opacity = Math.min(1, Math.sin(t * Math.PI) * 2);
    });
  };
}

function toyTrain({ body, material, halo }) {
  const cars = TRAIN_CARS.map((build) => {
    const car = part(body, material, build);
    const shade = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.6),
      new THREE.MeshBasicMaterial({ map: halo, color: 0x4a2f3c, transparent: true, opacity: 0.75, depthWrite: false })
    );
    shade.rotation.x = -Math.PI / 2;
    shade.position.y = 0.04;
    shade.raycast = () => {};
    car.add(shade);
    return car;
  });
  const smoke = [0, 1, 2].map(() => dot(body, cloud(), 0xffffff));
  const chimney = new THREE.Vector3();
  const place = (object, angle) => {
    object.position.set(Math.sin(angle) * TRACK_RADIUS, 0.08, Math.cos(angle) * TRACK_RADIUS);
    object.rotation.y = angle + Math.PI;
  };
  const ghost = new THREE.Object3D();
  return (time, { wind }) => {
    const angle = (time / TRAIN_SECONDS_PER_ROUND) * TAU;
    cars.forEach((car, i) => place(car, angle - (i * CAR_DISTANCE) / TRACK_RADIUS));
    smoke.forEach((puff, i) => {
      // A puff stays where the engine was when it left the chimney.
      const t = (time * 0.6 + i / 3) % 1;
      place(ghost, angle - ((t / 0.6) / TRAIN_SECONDS_PER_ROUND) * TAU);
      ghost.updateMatrix();
      chimney.set(...TRAIN_CHIMNEY).applyMatrix4(ghost.matrix);
      puff.position.set(chimney.x + wind.x * t, chimney.y + t * 0.4, chimney.z + wind.z * t);
      puff.scale.setScalar(0.16 + t * 0.34);
      puff.material.opacity = Math.min(1, Math.sin(t * Math.PI) * 1.6);
    });
  };
}

// Steam over hot drinks. at: list of [x, y, z] where it rises.
function steam(at, { body }) {
  const puffs = at.flatMap((from, k) => [0, 1, 2, 3].map((i) => ({ from, phase: i / 4 + k * 0.21, sprite: dot(body, cloud(), 0xffffff) })));
  return (time, { wind }) => {
    for (const { from: [x, y, z], phase, sprite } of puffs) {
      const t = (time * 0.32 + phase) % 1;
      const curl = Math.sin(time * 1.3 + phase * 9 + t * 4) * 0.07 * t;
      sprite.position.set(x + curl + wind.x * t * 0.8, y + t * 0.6, z + wind.z * t * 0.8);
      sprite.scale.setScalar(0.12 + t * 0.32);
      sprite.material.opacity = Math.sin(t * Math.PI) * 0.8;
    }
  };
}

const TV_FRAMES_PER_SECOND = 10;
const TV_SCENE_SECONDS = 9;

// A cartoon cat strolls over green hills; then it is night and a rocket passes.
function drawTv(ctx, w, h, time) {
  const inScene = time % TV_SCENE_SECONDS;
  const night = Math.floor(time / TV_SCENE_SECONDS) % 2 === 1;
  const circle = (x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  };
  if (inScene < 0.4) {
    // Snow while the channel changes.
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
      const v = 120 + Math.floor(Math.random() * 120);
      ctx.fillStyle = `rgb(${v},${v},${v + 12})`;
      ctx.fillRect(x, y, 4, 4);
    }
    return;
  }
  ctx.fillStyle = night ? "#2c3676" : "#8fd3f5";
  ctx.fillRect(0, 0, w, h);
  if (night) {
    for (let i = 0; i < 22; i++) circle((i * 47) % w, (i * 29) % (h * 0.75), 1 + ((i + Math.floor(time * 3)) % 3) * 0.6, "#fff3c4");
    circle(w * 0.78, h * 0.28, 12, "#ffeeb0");
    circle(w * 0.73, h * 0.25, 10, "#2c3676");
  } else {
    circle(w * 0.76, h * 0.26, 11, "#fff0a0");
    for (let i = 0; i < 3; i++) {
      const x = ((i * 60 - time * 7) % (w + 50) + w + 50) % (w + 50) - 25;
      for (const [dx, r] of [[-9, 6], [0, 9], [9, 6]]) circle(x + dx, h * (0.2 + i * 0.09), r, "#ffffff");
    }
  }
  for (const [level, wave, speed, day, dark] of [[0.62, 9, 9, "#b4e294", "#3f5796"], [0.76, 6, 20, "#86cf72", "#33467f"]]) {
    ctx.fillStyle = night ? dark : day;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) ctx.lineTo(x, h * level + wave * Math.sin((x + time * speed) * 0.055));
    ctx.lineTo(w, h);
    ctx.fill();
  }
  if (night) {
    const x = -20 + (inScene / TV_SCENE_SECONDS) * (w + 50);
    ctx.save();
    ctx.translate(x, h * 0.55 - x * 0.25);
    ctx.rotate(-0.25);
    ctx.fillStyle = Math.floor(time * 8) % 2 ? "#ffb347" : "#ff7a4d";
    ctx.fillRect(-20, -3, 9, 6);
    ctx.fillStyle = "#fbeedd";
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 6, 0, 0, TAU);
    ctx.fill();
    circle(3, 0, 2.6, "#5a8af2");
    ctx.restore();
    return;
  }
  const hop = Math.abs(Math.sin(time * 6)) * 3;
  const y = h * 0.74 - hop;
  ctx.fillStyle = "#f0924a";
  ctx.strokeStyle = "#f0924a";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.ellipse(w * 0.42, y, 13, 8, 0, 0, TAU);
  ctx.fill();
  for (const [dx, k] of [[-8, 0], [-4, 2], [5, 1], [9, 3]]) {
    ctx.beginPath();
    ctx.moveTo(w * 0.42 + dx, y + 4);
    ctx.lineTo(w * 0.42 + dx + Math.sin(time * 12 + k * 1.6) * 4, y + 13);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(w * 0.42 - 12, y - 2);
  ctx.quadraticCurveTo(w * 0.42 - 22, y - 6, w * 0.42 - 20 + Math.sin(time * 5) * 3, y - 16);
  ctx.stroke();
  circle(w * 0.42 + 14, y - 8, 8, "#f0924a");
  ctx.beginPath();
  for (const s of [9, 16]) {
    ctx.moveTo(w * 0.42 + s, y - 13);
    ctx.lineTo(w * 0.42 + s + 2, y - 21);
    ctx.lineTo(w * 0.42 + s + 6, y - 12);
  }
  ctx.fill();
  circle(w * 0.42 + 17, y - 9, 1.6, "#3a2620");
}

function retroTv({ body }) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 100;
  const ctx = canvas.getContext("2d");
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map });
  material.addEventListener("dispose", () => map.dispose());
  const screen = new THREE.Mesh(tvScreen(), material);
  screen.position.set(...TV_SCREEN_AT);
  body.add(screen);
  let shown = -1;
  return (time) => {
    const frame = Math.floor(time * TV_FRAMES_PER_SECOND);
    if (frame === shown) return;
    shown = frame;
    drawTv(ctx, canvas.width, canvas.height, frame / TV_FRAMES_PER_SECOND + 1);
    map.needsUpdate = true;
  };
}

function arcade({ body, material }) {
  const screen = new THREE.Group();
  screen.position.set(...ARCADE_SCREEN.at);
  screen.rotation.set(...ARCADE_SCREEN.rot);
  body.add(screen);
  const heart = part(screen, material, arcadeHeart, ARCADE_SCREEN.heart);
  const invaders = part(screen, material, arcadeInvaders, ARCADE_SCREEN.invaders);
  const thump = (t, at) => Math.exp(-(((t - at) / 0.07) ** 2));
  return (time) => {
    // Two quick beats, then a pause.
    const t = time % 1.15;
    const beat = 0.92 + 0.38 * thump(t, 0.15) + 0.24 * thump(t, 0.42);
    heart.scale.set(beat, beat, 1);
    // The invaders march in steps, as in the old games.
    invaders.position.x = [-1, 0, 1, 0][Math.floor(time * 1.8) % 4] * 0.055;
    invaders.position.y = ARCADE_SCREEN.invaders[1] - (Math.floor(time * 1.8) % 2) * 0.025;
  };
}

// What the hamster does, over and over: [seconds, activity].
const HAMSTER_DAY = [[11, "run"], [1, "rest"], [2.6, "toBowl"], [6, "eat"], [1.4, "look"], [2.6, "toWheel"], [1, "rest"]];
const HAMSTER_DAY_SECONDS = HAMSTER_DAY.reduce((sum, [seconds]) => sum + seconds, 0);
// From the wheel, out at its open side and over to the bowl.
const HAMSTER_PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3(WHEEL.at[0], WHEEL.at[1] - WHEEL.radius + 0.03, WHEEL.at[2]),
  new THREE.Vector3(WHEEL.at[0] + 0.06, HAMSTER_FLOOR + 0.06, WHEEL.at[2] + 0.3),
  new THREE.Vector3(-0.2, HAMSTER_FLOOR, 0.38),
  new THREE.Vector3(0.24, HAMSTER_FLOOR, 0.34),
]);

function hamster({ body, material }) {
  const wheel = part(body, material, hamsterWheel, WHEEL.at);
  const pet = new THREE.Group();
  body.add(pet);
  const torso = part(pet, material, hamsterBody);
  const front = part(pet, material, hamsterFeet, [0.15, 0, 0]);
  const back = part(pet, material, hamsterFeet, [-0.15, 0, 0]);
  const ahead = new THREE.Vector3();
  let heading = 0;
  let turn = 0;
  let speed = 0;
  let last = 0;
  return (time) => {
    const dt = Math.min(0.1, Math.max(0, time - last));
    last = time;
    let t = time % HAMSTER_DAY_SECONDS;
    let index = 0;
    while (t >= HAMSTER_DAY[index][0]) t -= HAMSTER_DAY[index++][0];
    const [seconds, activity] = HAMSTER_DAY[index];
    const walking = activity === "toBowl" || activity === "toWheel";
    const running = activity === "run";
    const eased = THREE.MathUtils.smoothstep(t / seconds, 0, 1);
    const along = activity === "toBowl" ? eased : activity === "toWheel" ? 1 - eased : activity === "eat" || activity === "look" ? 1 : 0;
    HAMSTER_PATH.getPoint(along, pet.position);
    let wanted = 0;
    if (walking) {
      HAMSTER_PATH.getTangent(along, ahead);
      const direction = activity === "toBowl" ? 1 : -1;
      wanted = Math.atan2(-ahead.z * direction, ahead.x * direction);
    } else if (activity === "look") wanted = -1.1 * Math.sin((t / seconds) * Math.PI);
    // Turns the short way round, never on the spot.
    heading += Math.atan2(Math.sin(wanted - heading), Math.cos(wanted - heading)) * Math.min(1, dt * 7);
    pet.rotation.y = heading;
    speed += ((running ? 1 : 0) - speed) * Math.min(1, dt * 2.5);
    turn += dt * speed * 6;
    wheel.rotation.z = -turn;
    const pace = running ? speed : walking ? 0.7 : 0;
    const beat = time * 17;
    front.position.x = 0.15 + Math.sin(beat) * 0.06 * pace;
    back.position.x = -0.15 - Math.sin(beat) * 0.06 * pace;
    front.position.y = Math.max(0, Math.cos(beat)) * 0.035 * pace;
    back.position.y = Math.max(0, -Math.cos(beat)) * 0.035 * pace;
    const nibble = activity === "eat" ? Math.min(1, t * 2, (seconds - t) * 2) : 0;
    torso.position.y = Math.abs(Math.sin(beat)) * 0.022 * pace;
    torso.rotation.z = Math.sin(beat) * 0.05 * pace - nibble * (0.16 + 0.05 * Math.sin(time * 13));
    // Breathing.
    torso.scale.set(1, 1 + 0.02 * Math.sin(time * 5), 1 + 0.02 * Math.sin(time * 5));
  };
}

function fan({ body, material }) {
  const head = new THREE.Group();
  head.position.set(...FAN_HEAD);
  body.add(head);
  part(head, material, fanHead);
  const blades = part(head, material, fanBlades, FAN_BLADES);
  return (time, { fan: { yaw, spin }, turned }) => {
    head.rotation.y = yaw - turned;
    blades.rotation.z = -spin;
  };
}

const ANIMATIONS = {
  fireplace,
  candles: (item) => flames(CANDLE_FLAMES, item),
  cake: (item) => flames(CAKE_FLAMES, item),
  aquarium,
  arcade,
  fan,
  hamster,
  mug: (item) => steam([[0, 0.38, 0]], item),
  retrotv: retroTv,
  teaset: (item) => steam(TEA_STEAM, item),
  toytrain: toyTrain,
};

const STILL = { wind: new THREE.Vector3(), fan: { yaw: 0, spin: 0 }, turned: 0 };

// item: { body, material, halo }. Returns update(seconds, air), or null for items
// that keep still. air: { wind (in the item's axes), fan (see room-wind.js),
// turned (rotation of the item) }.
export function createAnimation(id, item) {
  const update = ANIMATIONS[id]?.(item) ?? null;
  update?.(0, STILL);
  return update;
}
