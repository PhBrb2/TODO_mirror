// Birds that visit the feeder on the window sill. They fly in over the wall, peck at
// the seeds, look around, sing and leave again. An owl comes at night. They keep away
// while the cat or dog is close.
import * as THREE from "three";
import { notes, part, stopwatch, swarm } from "./room-animation-parts.js";
import { WALL_HEIGHT } from "./room-layout.js";
import { FEEDER, buildBird, buildSeed, buildWing, smallGeometry } from "./room-models-playful.js";

const { clamp, smoothstep } = THREE.MathUtils;
const between = (a, b) => a + Math.random() * (b - a);
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

const VISITORS = [
  { name: "robin", back: 0x9a7350, belly: 0xf08a4a, face: 0xf08a4a, wing: 0x86613f, tip: 0x6d4e33 },
  { name: "tit", back: 0x7d9fe0, belly: 0xffdf6e, face: 0xfaf6ee, cap: 0x4f7ae0, wing: 0x5a86e8, tip: 0x3f62c4 },
  { name: "finch", back: 0x8fc46a, belly: 0xf6ef9a, face: 0xc9e07c, wing: 0x6fa650, tip: 0xf2d24e },
  { name: "owl", back: 0xa98463, belly: 0xf1dfc4, face: 0xd9bd98, wing: 0x8d6b4e, tip: 0x755840, owl: true, size: 1.3 },
];
const { tray, floor, depth } = FEEDER;
// [x, y, z], which way to look, and whether there are seeds.
const PERCHES = [
  { at: [-0.37, tray + 0.012, depth + 0.02], look: 0.6, seeds: true },
  { at: [0.37, tray + 0.012, depth + 0.02], look: -0.6, seeds: true },
  { at: [0, tray + 0.745, depth + 0.05], look: 0.3 },
  { at: [0.8, floor, 0.16], look: -0.3, seeds: true },
  { at: [-0.8, floor, 0.16], look: 0.4 },
];
const FLIGHT_SPEED = 3.4;
const SHY = 1.9; // how close a pet may come
const SEEDS = 14;

const isNight = () => new Date().getHours() >= 21 || new Date().getHours() < 6;

// Wings lie along the body on a perch.
function foldedWing(s) {
  const along = new THREE.Vector3(0.2 * s, -0.16, -1).normalize().multiplyScalar(s);
  const out = new THREE.Vector3(s, 0.25, 0.1).addScaledVector(along, -new THREE.Vector3(s, 0.25, 0.1).dot(along)).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(along, out, along.clone().cross(out)));
}

export function birdFeeder({ body, material, world }) {
  const music = notes(body, 4);
  const seeds = swarm(body, smallGeometry(buildSeed), SEEDS);
  const lap = stopwatch();
  const at = new THREE.Vector3();
  const ahead = new THREE.Vector3();
  const pet = new THREE.Vector3();
  const spread = new THREE.Quaternion();
  const axis = new THREE.Vector3(0, 0, 1);
  const taken = new Set();
  let sprinkled = Infinity;

  const birds = VISITORS.map((kind, i) => {
    const group = new THREE.Group();
    const size = 1.15 * (kind.size || 1);
    group.scale.setScalar(size);
    group.visible = false;
    group.rotation.order = "YXZ";
    body.add(group);
    const torso = part(group, material, buildBird(kind));
    const wings = [-1, 1].map((s) => {
      const mesh = part(group, material, buildWing(kind.wing, kind.tip, s), [s * 0.095, 0.215, 0.03]);
      return { mesh, s, folded: foldedWing(s) };
    });
    return { kind, group, torso, wings, state: "away", wait: 1.5 + i * 5, t: 0, open: 1, perch: null, act: "look", left: 0, turn: 0, stay: 0 };
  });

  // Somewhere outside, behind the wall. y counts from the middle of the feeder.
  const top = () => WALL_HEIGHT - body.parent.position.y;
  function outside() {
    const side = Math.random() < 0.5 ? -1 : 1;
    return new THREE.Vector3(side * between(2.5, 5), top() + between(1.4, 2.6), between(-6, -4));
  }

  function fly(bird, from, to, over) {
    bird.path = new THREE.CatmullRomCurve3([from, ...over, to], false, "centripetal");
    bird.seconds = bird.path.getLength() / FLIGHT_SPEED;
    bird.t = 0;
  }

  function arrive(bird) {
    const free = PERCHES.filter((p) => !taken.has(p));
    if (!free.length) return;
    // Seeds first.
    const eager = free.filter((p) => p.seeds);
    bird.perch = bird.kind.owl ? PERCHES[2] : eager.length && Math.random() < 0.75 ? eager[Math.floor(Math.random() * eager.length)] : free[Math.floor(Math.random() * free.length)];
    if (taken.has(bird.perch)) return;
    taken.add(bird.perch);
    const from = outside();
    const to = new THREE.Vector3(...bird.perch.at);
    fly(bird, from, to, [
      new THREE.Vector3(from.x * 0.5, top() + 0.95, -0.4),
      new THREE.Vector3(from.x * 0.32 + to.x * 0.5, top() * 0.62, 1.25),
      new THREE.Vector3(to.x * 1.05, to.y + 0.4, 0.75),
    ]);
    bird.state = "coming";
    bird.group.visible = true;
  }

  function leave(bird) {
    const from = bird.group.position.clone();
    const to = outside();
    fly(bird, from, to, [
      new THREE.Vector3(from.x + Math.sign(to.x) * 0.45, from.y + 0.6, 0.95),
      new THREE.Vector3(to.x * 0.45, top() + 0.75, 0.35),
    ]);
    taken.delete(bird.perch);
    bird.state = "going";
  }

  function nextAct(bird) {
    const roll = Math.random();
    const night = bird.kind.owl;
    bird.act = night ? "look" : bird.perch.seeds && roll < 0.5 ? "peck" : roll < 0.72 ? "look" : roll < 0.88 ? "hop" : "sing";
    bird.left = { peck: between(1.2, 2.6), look: between(1, 2.8), hop: 0.34, sing: 1.7 }[bird.act];
    bird.actTime = 0;
    bird.from = bird.turn;
    bird.goal = bird.perch.look + between(-0.8, 0.8);
    if (bird.act === "sing") bird.goal = bird.perch.look;
  }

  function sit(bird, dt, time) {
    const { torso, group } = bird;
    bird.stay -= dt;
    bird.left -= dt;
    bird.actTime += dt;
    if (bird.left < 0) nextAct(bird);
    const { act, actTime } = bird;
    // Birds turn in jerks.
    if (act === "look" || act === "hop") bird.turn = bird.from + wrap(bird.goal - bird.from) * smoothstep(actTime, 0, bird.kind.owl ? 0.8 : 0.14);
    let pitch = 0.04 * Math.sin(time * 2.2);
    let lift = 0;
    let puff = 1 + 0.02 * Math.sin(time * 4.4);
    if (act === "peck") {
      const nod = Math.max(0, Math.sin(actTime * 9.5));
      pitch = (0.25 + 0.75 * nod) * Math.min(1, actTime * 6, Math.max(0, bird.left) * 6);
    } else if (act === "hop") lift = 0.09 * Math.sin(Math.PI * clamp(actTime / 0.3, 0, 1));
    else if (act === "sing") {
      pitch = -0.32 * Math.min(1, actTime * 5, Math.max(0, bird.left) * 5);
      puff += 0.035 * Math.sin(actTime * 38);
      if (actTime % 0.75 < dt) music.sing(group.position.x, group.position.y + 0.42, group.position.z + 0.1);
    }
    group.position.set(bird.perch.at[0], bird.perch.at[1] + lift, bird.perch.at[2]);
    group.rotation.set(pitch, bird.turn, 0);
    torso.scale.set(puff, 1, puff);
    bird.open += ((act === "hop" ? 0.35 : 0) - bird.open) * (1 - Math.exp(-14 * dt));
  }

  function soar(bird, dt, time) {
    bird.t = Math.min(1, bird.t + dt / bird.seconds);
    const landing = bird.state === "coming";
    const u = landing ? 1 - (1 - bird.t) ** 1.6 : bird.t ** 1.35;
    bird.path.getPointAt(u, at);
    bird.path.getTangentAt(Math.min(0.999, u), ahead);
    bird.group.position.copy(at);
    const flat = Math.hypot(ahead.x, ahead.z);
    const last = landing ? smoothstep(bird.t, 0.78, 1) : 0;
    const heading = Math.atan2(ahead.x, ahead.z);
    bird.turn = heading + wrap(bird.perch.look - heading) * last;
    // Upright to brake before it lands.
    bird.group.rotation.set(-Math.atan2(ahead.y, flat) * 0.7 * (1 - last) - 0.6 * Math.sin(Math.PI * last), bird.turn, 0);
    bird.open += (1 - bird.open) * (1 - Math.exp(-20 * dt));
    if (bird.t < 1) return;
    if (landing) {
      bird.state = "here";
      bird.stay = between(9, 20) * (bird.kind.owl ? 2 : 1);
      nextAct(bird);
    } else {
      bird.state = "away";
      bird.group.visible = false;
      bird.wait = between(8, 26);
    }
  }

  const update = (time) => {
    const dt = lap(time);
    if (!body.parent || world.reducedMotion) return;
    const where = world.pet();
    let danger = false;
    if (where) {
      pet.copy(where);
      body.worldToLocal(pet);
      danger = pet.length() < SHY && pet.y > -1.4;
    }
    const night = isNight();
    birds.forEach((bird, i) => {
      if (bird.state === "away") {
        bird.wait -= dt;
        if (bird.wait < 0 && !danger && Boolean(bird.kind.owl) === night) arrive(bird);
      } else if (bird.state === "here") {
        if (danger || bird.stay < 0 || Boolean(bird.kind.owl) !== night) leave(bird);
        else sit(bird, dt, time);
      }
      if (bird.state === "coming" || bird.state === "going") soar(bird, dt, time);
      const flap = Math.sin(time * (bird.kind.owl ? 15 : 27) + i) * 0.95 + 0.15;
      for (const { mesh, s, folded } of bird.wings) {
        spread.setFromAxisAngle(axis, s * flap);
        mesh.quaternion.slerpQuaternions(folded, spread, clamp(bird.open, 0, 1));
      }
    });
    music.update(dt);
    // Fresh seeds rain onto the tray.
    sprinkled += dt;
    for (let i = 0; i < SEEDS; i++) {
      const t = sprinkled - i * 0.05;
      if (t < 0 || t > 1.6) {
        seeds.hide(i);
        continue;
      }
      const y = Math.max(tray + 0.02, 1.15 - 4 * t * t);
      seeds.put(i, Math.sin(i * 2.4) * (0.14 + 0.02 * i), y, depth + 0.2 * Math.cos(i * 1.9) + 0.02, Math.min(1, (1.6 - t) * 4), i + (y > tray + 0.03 ? t * 9 : 0));
    }
    seeds.changed();
  };
  // Seeds bring everybody back.
  update.tap = () => {
    sprinkled = 0;
    birds.forEach((bird, i) => {
      if (bird.state === "away") bird.wait = Math.min(bird.wait, 0.7 + i * 0.8);
      if (bird.state === "here") Object.assign(bird, { stay: between(12, 20), left: 0 });
    });
  };
  update.birds = birds;
  update.focus = birds[0].group;
  return update;
}
