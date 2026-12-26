// The third collection of items comes to life: each does something when tapped.
// Works like room-animations.js; `update.tap(time)` is what a tap does.
import * as THREE from "three";
import { cloud, dot, glass, notes, part, reacting, stopwatch, swarm, watchable } from "./room-animation-parts.js";
import { birdFeeder } from "./room-birds.js";
import { cylinder, ellipsoid, lathe, roundedBox, seededRandom } from "./room-geometry.js";
import { ivy } from "./room-ivy.js";
import {
  BOTTLE, BOTTLE_SHAPE, CAT_TREE, CUCKOO, DOG_BED, FOUNTAIN, GLOBE, JAR, POPCORN, TELESCOPE_PIVOT, TURNTABLE,
  buildBird, buildBone, buildCoin, buildCuckooDoor, buildCuckooHand, buildDrop, buildGlobeScene, buildKernel, buildPendulum,
  buildPool, buildRecord, buildShip, buildSnowflake, buildTelescope, buildTonearm, buildToy, buildWing, smallGeometry,
} from "./room-models-playful.js";
import { vacuum } from "./room-vacuum.js";

const TAU = Math.PI * 2;
const { clamp, lerp, smoothstep } = THREE.MathUtils;
const tappable = (update, tap) => Object.assign(update, { tap });
const approach = (rate, dt) => 1 - Math.exp(-rate * dt);

function recordPlayer({ body, material }) {
  const record = part(body, material, buildRecord, TURNTABLE.platter);
  const arm = part(body, material, buildTonearm, TURNTABLE.arm);
  const music = notes(body);
  const lap = stopwatch();
  let playing = false;
  let speed = 0;
  let played = 0;
  let untilNote = 0;
  return tappable((time) => {
    const dt = lap(time);
    played = playing ? played + dt : 0;
    // The arm swings over first; the record turns before it is down.
    const over = playing ? clamp(played / 1.1, 0, 1) : 0;
    speed += ((playing ? 1 : 0) - speed) * approach(playing ? 2.5 : 1.4, dt);
    record.rotation.y -= dt * speed * 3.5;
    const goal = -0.44 * smoothstep(over, 0, 1) - 0.26 * ((played / 150) % 1);
    arm.rotation.y += (goal - arm.rotation.y) * approach(6, dt);
    arm.rotation.x = -0.12 * (1 - smoothstep(played, 1.1, 1.7)) + 0.006 * Math.sin(time * 3.5) * speed;
    if (playing && played > 1.7) {
      untilNote -= dt;
      if (untilNote < 0) {
        untilNote = 0.85;
        music.sing(TURNTABLE.platter[0], TURNTABLE.top + 0.25, 0.1);
      }
    }
    music.update(dt);
  }, () => { playing = !playing; });
}

const FLAKES = 70;

function snowGlobe({ body, material }) {
  const [cx, cy, cz] = GLOBE.center;
  const scenery = part(body, material, buildGlobeScene);
  const ball = glass(body, ellipsoid(GLOBE.radius, GLOBE.radius, GLOBE.radius, 40), GLOBE.center);
  const flakes = swarm(body, smallGeometry(buildSnowflake), FLAKES);
  const rnd = seededRandom(6);
  const floor = GLOBE.ground - cy + 0.03;
  const reach = GLOBE.radius * 0.88;
  const snow = Array.from({ length: FLAKES }, (_, i) => {
    const a = rnd() * TAU;
    const r = Math.sqrt(rnd()) * 0.42;
    return { at: new THREE.Vector3(Math.sin(a) * r, floor, Math.cos(a) * r), speed: new THREE.Vector3(), size: 0.011 + (i % 4) * 0.003, phase: rnd() * TAU };
  });
  const lap = stopwatch();
  let storm = 0;
  let shaken = Infinity;
  // A few flakes are always falling.
  const lift = (f) => {
    const a = rnd() * TAU;
    const r = Math.sqrt(rnd()) * 0.3;
    f.at.set(Math.sin(a) * r, 0.3 * rnd() + 0.06, Math.cos(a) * r);
    f.speed.set(0, 0, 0);
  };
  return tappable((time) => {
    const dt = lap(time);
    storm = Math.max(0, storm - dt / 6);
    shaken += dt;
    body.rotation.z = shaken < 0.8 ? Math.sin(shaken * 26) * 0.11 * (1 - shaken / 0.8) : 0;
    snow.forEach((f, i) => {
      const resting = f.at.y <= floor + 0.002;
      if (resting && storm < 0.25 && dt && Math.random() < dt * (i < 26 ? 0.4 : 0)) lift(f);
      if (!resting || storm > 0.25) {
        const k = approach(2.2, dt);
        const swirl = storm * 1.7;
        f.speed.x += (f.at.z * swirl * 2.4 + Math.sin(time * 1.4 + f.phase) * 0.05 - f.speed.x) * k;
        f.speed.z += (-f.at.x * swirl * 2.4 + Math.cos(time * 1.1 + f.phase) * 0.05 - f.speed.z) * k;
        f.speed.y += (-0.13 + storm * 0.65 * Math.sin(time * 2.3 + f.phase * 3) - f.speed.y) * k;
        f.at.addScaledVector(f.speed, dt);
        if (f.at.length() > reach) f.at.setLength(reach);
        f.at.y = Math.max(floor, f.at.y);
      }
      flakes.put(i, cx + f.at.x, cy + f.at.y, cz + f.at.z, f.size);
    });
    flakes.changed();
    ball.visible = scenery.visible;
  }, () => {
    storm = 1;
    shaken = 0;
    for (const f of snow) f.speed.set((Math.random() - 0.5) * 1.6, 0.7 + Math.random() * 1.2, (Math.random() - 0.5) * 1.6);
  });
}

const CALL_SECONDS = 1.05;
const DOOR_SECONDS = 0.4;
const CUCKOO_COLORS = { back: 0x5a8af2, belly: 0xfbeedd, face: 0x94b6fa };

function cuckooClock({ body, material }) {
  const minute = part(body, material, buildCuckooHand(0.21), [0, CUCKOO.dial[1], 0.43]);
  const hour = part(body, material, buildCuckooHand(0.14), [0, CUCKOO.dial[1], 0.42]);
  const pendulum = part(body, material, buildPendulum, CUCKOO.pendulum);
  const [dx, dy, dz] = CUCKOO.door;
  const door = part(body, material, buildCuckooDoor, [dx - 0.155, dy, dz + 0.025]);
  const bird = new THREE.Group();
  bird.scale.setScalar(0.62);
  body.add(bird);
  part(bird, material, buildBird(CUCKOO_COLORS));
  for (const s of [-1, 1]) {
    const wing = part(bird, material, buildWing(0x3f66d0, 0x3f66d0, s), [s * 0.1, 0.2, 0.02]);
    wing.rotation.set(0, s * 1.2, s * -0.9);
  }
  const music = notes(body, 3);
  const lap = stopwatch();
  let calls = 0; // still to come
  let shown = 0; // seconds since the door began to open
  let sung = 0;
  let struck = null;
  return tappable((time) => {
    const dt = lap(time);
    const now = new Date();
    const minutes = now.getMinutes() + now.getSeconds() / 60;
    minute.rotation.z = -(minutes / 60) * TAU;
    hour.rotation.z = -(((now.getHours() % 12) + minutes / 60) / 12) * TAU;
    pendulum.rotation.z = 0.24 * Math.sin(time * 3.4);
    // Calls the hour, and once at half past.
    const half = now.getHours() * 2 + (minutes >= 30 ? 1 : 0);
    if (struck !== null && half !== struck) calls = half % 2 ? 1 : now.getHours() % 12 || 12;
    struck = half;
    if (calls > 0) {
      shown += dt;
      if (shown > DOOR_SECONDS + CALL_SECONDS * (sung + 1)) {
        sung++;
        calls--;
      }
    } else {
      shown = Math.max(0, Math.min(shown, DOOR_SECONDS) - dt);
      sung = 0;
    }
    const open = smoothstep(shown, 0, DOOR_SECONDS);
    door.rotation.y = -open * 2.1;
    const beat = calls > 0 ? ((shown - DOOR_SECONDS) / CALL_SECONDS) % 1 : -1;
    const out = beat < 0 ? 0 : smoothstep(beat, 0, 0.2) * (1 - 0.55 * smoothstep(beat, 0.82, 1));
    const past = dz - 0.32 + 0.12 * open + 0.42 * out;
    bird.position.set(dx, dy - 0.15, past);
    bird.visible = open > 0.05;
    // Two bows: cu-ckoo.
    const bow = (at) => Math.exp(-(((beat - at) / 0.075) ** 2));
    bird.rotation.x = beat < 0 ? 0 : -0.35 * bow(0.33) - 0.2 * bow(0.58);
    if (beat >= 0.3 && beat < 0.3 + dt / CALL_SECONDS + 1e-6) music.sing(dx, dy + 0.12, dz + 0.4);
    music.update(dt);
  }, () => { if (calls === 0) [calls, shown] = [3, 0]; });
}

function telescope({ body, material, world }) {
  const tube = part(body, material, buildTelescope, TELESCOPE_PIVOT);
  tube.rotation.order = "YXZ";
  const glint = dot(tube, world.halo, 0xfff3c0);
  glint.position.set(0, 0, 1.0);
  const lap = stopwatch();
  let aim = [0.35, 0.62];
  const at = [...aim];
  let seen = 0;
  return tappable((time) => {
    const dt = lap(time);
    seen = Math.max(0, seen - dt);
    const k = approach(2.4, dt);
    at[0] += (aim[0] + 0.05 * Math.sin(time * 0.4) - at[0]) * k;
    at[1] += (aim[1] + 0.03 * Math.sin(time * 0.31 + 1) - at[1]) * k;
    tube.rotation.set(-at[1], at[0], 0);
    glint.material.opacity = Math.min(1, seen) * (0.6 + 0.4 * Math.sin(time * 9));
    glint.scale.setScalar(0.7);
  }, () => {
    aim = [(Math.random() - 0.5) * 1.5, 0.45 + Math.random() * 0.4];
    seen = 5;
    world.sky.shoot();
  });
}

const FIREFLIES = 9;
const isEvening = () => new Date().getHours() >= 18 || new Date().getHours() < 6;

function fireflyJar({ body, world }) {
  const height = JAR.height + 0.06;
  glass(body, lathe([[0, 0.02], [0.29, 0.02], [JAR.radius + 0.02, 0.1], [JAR.radius + 0.02, height - 0.17], [0.255, height - 0.05], [0.255, height]], 40, 0.05));
  const glow = dot(body, world.halo, 0xffd65c);
  glow.position.set(0, 0.4, 0);
  glow.material.blending = THREE.AdditiveBlending;
  const flies = Array.from({ length: FIREFLIES }, (_, i) => {
    const light = dot(body, world.halo, 0xffe05a);
    const core = dot(body, cloud(), 0xfff6b0);
    return { light, core, phase: i * 2.4, pace: 0.7 + (i % 4) * 0.13 };
  });
  const lap = stopwatch();
  const home = new THREE.Vector3();
  const away = new THREE.Vector3();
  let freed = 0; // seconds that they may still fly around
  let out = 0;
  let bright = isEvening() ? 1 : 0;
  return tappable((time) => {
    const dt = lap(time);
    freed = Math.max(0, freed - dt);
    const evening = isEvening();
    // In the evening one or two of them are always out.
    out += ((freed > 0 ? 1 : 0) - out) * approach(freed > 0 ? 1.6 : 0.9, dt);
    bright += ((evening || freed > 0 ? 1 : 0.35) - bright) * approach(1.5, dt);
    glow.scale.setScalar(1.5 + 0.12 * Math.sin(time * 1.7));
    glow.material.opacity = (evening ? 0.75 : 0.3) * (1 - out * 0.6) * bright;
    flies.forEach((fly, i) => {
      const t = time * fly.pace + fly.phase;
      home.set(Math.sin(t * 1.3) * 0.19, 0.4 + 0.2 * Math.sin(t * 0.9 + fly.phase), Math.cos(t * 1.1 + 1) * 0.19);
      const r = 0.7 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.37));
      away.set(Math.sin(t * 0.8 + i) * r, 1.15 + 0.75 * Math.sin(t * 0.55 + i * 2), Math.cos(t * 0.7 + i) * r);
      const roaming = Math.max(out, evening && i < 2 ? 0.8 : 0);
      // One after the other through the neck of the jar.
      const u = clamp(roaming * 1.6 - (i / FIREFLIES) * 0.6, 0, 1);
      const at = fly.core.position.copy(home).lerp(away, smoothstep(u, 0, 1));
      if (u > 0 && u < 1) {
        const neck = Math.sin(Math.PI * u);
        at.x *= 1 - 0.7 * neck * (1 - u);
        at.z *= 1 - 0.7 * neck * (1 - u);
        at.y += 0.35 * neck;
      }
      fly.light.position.copy(at);
      const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(time * 1.9 + fly.phase * 1.7)) ** 0.6;
      fly.core.scale.setScalar(0.085);
      fly.core.material.opacity = (0.45 + 0.55 * pulse) * lerp(0.6, 1, bright);
      fly.light.scale.setScalar(0.5 * (0.6 + 0.4 * pulse));
      fly.light.material.opacity = pulse * bright;
    });
  }, () => { freed = freed > 0 ? 0 : 16; });
}

const STREAMS = [
  // [streams, drops in each, from height, from radius, to height, to radius]
  [9, 9, FOUNTAIN.spout, 0.03, FOUNTAIN.high + 0.02, 0.3],
  [14, 14, FOUNTAIN.high + 0.02, 0.5, FOUNTAIN.low, 0.66],
];
const JETS = 96;
const RIPPLES = 7;

function fountain({ body, material }) {
  const pool = part(body, material, buildPool(FOUNTAIN.lowRadius + 0.02), [0, FOUNTAIN.low - 0.02, 0]);
  part(body, material, buildPool(FOUNTAIN.highRadius + 0.02), [0, FOUNTAIN.high - 0.02, 0]);
  const falling = STREAMS.reduce((sum, [n, m]) => sum + n * m, 0);
  const drops = swarm(body, smallGeometry(buildDrop), falling + JETS);
  const ring = new THREE.RingGeometry(0.86, 1, 30);
  const ripples = Array.from({ length: RIPPLES }, (_, i) => {
    const mesh = new THREE.Mesh(ring.clone(), new THREE.MeshBasicMaterial({ color: 0xf2fbff, transparent: true, depthWrite: false }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.raycast = () => {};
    const a = i * 2.1;
    mesh.position.set(Math.sin(a) * 0.42, FOUNTAIN.low + 0.006, Math.cos(a) * 0.42);
    body.add(mesh);
    return mesh;
  });
  ring.dispose();
  const coin = part(body, material, buildCoin);
  coin.visible = false;
  const splash = dot(body, cloud(), 0xffffff);
  const lap = stopwatch();
  let party = 0; // seconds of high jets left
  let toss = Infinity;
  return watchable(pool, tappable((time) => {
    const dt = lap(time);
    party = Math.max(0, party - dt);
    toss += dt;
    let i = 0;
    for (const [streams, count, y0, r0, y1, r1] of STREAMS) {
      for (let s = 0; s < streams; s++) {
        const a = (s / streams) * TAU + y0;
        for (let k = 0; k < count; k++) {
          const u = (time * 1.35 + k / count + s * 0.37) % 1;
          const r = lerp(r0, r1, u);
          const rise = y0 > 1.3 ? 0.55 * u * (1 - u) : 0.12 * u * (1 - u);
          const y = lerp(y0, y1, u * u) + rise;
          drops.put(i++, Math.sin(a) * r, y, Math.cos(a) * r, 0.015 + 0.004 * Math.sin(k * 5 + s), 0, 1.3 + 2 * u);
        }
      }
    }
    // High jets from the rim, falling back into the pool.
    const power = Math.min(1, party * 0.7);
    for (let k = 0; k < JETS; k++) {
      if (power <= 0) {
        drops.hide(i++);
        continue;
      }
      const s = k % 8;
      const u = (time * 0.95 + Math.floor(k / 8) / (JETS / 8) + s * 0.125) % 1;
      const a = (s / 8) * TAU + 0.3;
      const r = lerp(0.72, 0.28, u);
      drops.put(i++, Math.sin(a) * r, FOUNTAIN.low + 4 * 1.55 * power * u * (1 - u), Math.cos(a) * r, 0.022 * Math.min(1, power * 3), 0, 1.3 + 1.5 * Math.abs(u - 0.5));
    }
    drops.changed();
    ripples.forEach((mesh, k) => {
      const u = (time * 0.55 + k / RIPPLES) % 1;
      mesh.scale.setScalar(0.04 + u * 0.17);
      mesh.material.opacity = 0.75 * (1 - u);
    });
    // A lucky coin.
    const u = toss / 0.95;
    coin.visible = u < 1;
    if (coin.visible) {
      coin.position.set(lerp(0.95, 0.42, u), lerp(1.1, FOUNTAIN.low, u) + 3.4 * u * (1 - u), lerp(0.95, 0.42, u));
      coin.rotation.set(toss * 17, 0.8, 0);
    }
    const after = toss - 0.95;
    splash.position.set(0.42, FOUNTAIN.low + 0.08 + after * 0.4, 0.42);
    splash.scale.setScalar(0.15 + after * 0.9);
    splash.material.opacity = after > 0 && after < 0.5 ? 0.9 * (1 - after * 2) : 0;
  }, () => {
    party = 7;
    toss = 0;
  }));
}

function shipBottle({ body, material }) {
  const [, cy] = BOTTLE.center;
  // The glass lies along x; lathe() turns around y.
  const lying = (g) => g.rotateZ(-Math.PI / 2);
  glass(body, lying(lathe(BOTTLE_SHAPE, 40, 0.05)), BOTTLE.center);
  // The sea fills the lower part: whatever sticks out of it is pressed down to the waves.
  const inside = [[0, -0.445]];
  for (let i = 0; i <= 22; i++) {
    const at = -0.44 + (i / 22) * 0.82;
    const r = at < -0.38 ? lerp(0.23, 0.29, (at + 0.44) / 0.06) : at < 0.2 ? 0.29 : lerp(0.29, 0.17, ((at - 0.2) / 0.18) ** 1.3);
    inside.push([r * 0.97, at]);
  }
  inside.push([0, 0.385]);
  const level = BOTTLE.sea - cy;
  const sea = part(body, material, (b) => b.add(lying(lathe(inside, 44, 0.004)), 0x3f86e0, { rough: 0.2, glow: 0.12, bottom: 0x2b5fc0 }), BOTTLE.center);
  const { position, normal, color } = sea.geometry.attributes;
  const surface = [];
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) <= level) continue;
    surface.push(i);
    normal.setXYZ(i, 0, 1, 0);
    color.setXYZ(i, 0.16, 0.42, 0.9);
  }
  const ship = part(body, material, buildShip);
  const lap = stopwatch();
  let storm = 0;
  let sailed = 0;
  const wave = (x, z) => (0.012 + 0.034 * storm) * (Math.sin(x * 13 + sailed * 2.4) + 0.45 * Math.sin(x * 21 - z * 9 + sailed * 3.1));
  return tappable((time) => {
    const dt = lap(time);
    storm = Math.max(0, storm - dt / 7);
    sailed += dt * (1 + storm * 1.4);
    for (const i of surface) position.setY(i, level + wave(position.getX(i), position.getZ(i)));
    position.needsUpdate = true;
    const x = 0.03 * Math.sin(sailed * 0.5) - 0.03;
    ship.position.set(x, cy + level + wave(x, 0) - 0.018, 0);
    ship.rotation.z = Math.atan2(wave(x + 0.1, 0) - wave(x - 0.1, 0), 0.2) * 0.9;
    ship.rotation.x = (0.05 + 0.13 * storm) * Math.sin(sailed * 1.7);
  }, () => { storm = 1; });
}

const KERNELS = 60;

function popcorn({ body, material }) {
  const [kx, ky, kz] = POPCORN.kettle;
  const [wx, wz] = POPCORN.inner;
  glass(body, roundedBox(1.22, 1.14, 0.92, 0.03), [0, 1.19, 0]);
  const kernels = swarm(body, smallGeometry(buildKernel), KERNELS);
  const steam = [0, 1, 2].map(() => dot(body, cloud(), 0xffffff));
  const flying = Array.from({ length: KERNELS }, () => ({ age: Infinity, life: 0, at: new THREE.Vector3(), speed: new THREE.Vector3(), out: false, turn: 0 }));
  const lap = stopwatch();
  let popping = 0;
  let due = 0;
  let next = 0;
  function pop() {
    const k = flying[next];
    next = (next + 1) % KERNELS;
    k.out = next % 4 === 0;
    k.age = 0;
    k.life = k.out ? 7 : 3.2;
    k.turn = Math.random() * 6;
    const a = Math.random() * TAU;
    if (k.out) {
      // Some jump right over the counter.
      k.at.set((Math.random() - 0.5) * 0.7, 2.05, 0.62);
      k.speed.set((Math.random() - 0.5) * 1.6, 1.6 + Math.random(), 0.7 + Math.random() * 0.8);
    } else {
      k.at.set(kx, ky + 0.12, kz);
      k.speed.set(Math.sin(a) * 1.1, 0.9 + Math.random() * 0.9, Math.cos(a) * 0.8);
    }
  }
  return tappable((time) => {
    const dt = lap(time);
    popping = Math.max(0, popping - dt);
    // Slowly at first, then all at once, then the last few.
    due -= dt * (popping > 0 ? 3 + 11 * Math.sin((popping / 8) * Math.PI) : 0);
    while (popping > 0 && due < 0) {
      due += 1;
      pop();
    }
    flying.forEach((k, i) => {
      k.age += dt;
      if (k.age > k.life) return kernels.hide(i);
      k.speed.y -= 7 * dt;
      k.at.addScaledVector(k.speed, dt);
      const ground = k.out ? 0.045 : POPCORN.floor + 0.22;
      if (k.at.y < ground) {
        k.at.y = ground;
        const hop = Math.abs(k.speed.y) * 0.38;
        k.speed.set(k.speed.x * 0.5, hop > 0.35 ? hop : 0, k.speed.z * 0.5);
      } else k.turn += dt * 7;
      if (!k.out) {
        k.at.x = clamp(k.at.x, -wx, wx);
        k.at.z = clamp(k.at.z, -wz, wz);
        k.at.y = Math.min(k.at.y, 2.24);
      }
      kernels.put(i, k.at.x, k.at.y, k.at.z, 0.055 * Math.min(1, k.age * 9, (k.life - k.age) * 2), k.turn);
    });
    kernels.changed();
    steam.forEach((puff, i) => {
      const t = (time * 0.5 + i / 3) % 1;
      puff.position.set(kx + 0.12 * Math.sin(i * 2 + time), ky + 0.12 + t * 0.22, kz);
      puff.scale.setScalar(0.15 + t * 0.25);
      puff.material.opacity = 0.6 * Math.sin(t * Math.PI) * Math.min(1, popping);
    });
    // The whole cart trembles a little.
    body.rotation.z = popping > 0 ? 0.006 * Math.sin(time * 41) * Math.min(1, popping) : 0;
  }, () => { popping = 8; });
}

// The toy mouse of the cat tree swings on its string.
function catTree({ body, material }) {
  const toy = part(body, material, buildToy, CAT_TREE.toy);
  const mouse = new THREE.Object3D();
  mouse.position.set(0, -CAT_TREE.string - 0.1, 0);
  toy.add(mouse);
  // The cat may touch it.
  toy.userData.roams = true;
  const lap = stopwatch();
  const swing = [0, 0];
  const speed = [0.3, 0];
  const push = (strength) => {
    const a = Math.random() * TAU;
    speed[0] += Math.sin(a) * strength;
    speed[1] += Math.cos(a) * strength;
  };
  return watchable(mouse, tappable(reacting((time, { wind }) => {
    const dt = lap(time);
    const lean = [wind.x * 0.35, -wind.z * 0.35];
    for (let left = dt; left > 1e-5; left -= 1 / 60) {
      const h = Math.min(left, 1 / 60);
      for (const i of [0, 1]) {
        speed[i] += ((lean[i] - swing[i]) * 15 - speed[i] * 0.55) * h;
        swing[i] = clamp(swing[i] + speed[i] * h, -0.85, 0.85);
      }
    }
    // Never quite still.
    toy.rotation.set(swing[1] + 0.02 * Math.sin(time * 1.3), Math.sin(time * 0.7) * 0.6, swing[0] + 0.02 * Math.sin(time * 1.7));
  }, (what) => { if (what === "bat") push(2.6); }), () => push(3.4)));
}

function dogBed({ body, material }) {
  const bone = part(body, material, buildBone);
  const lap = stopwatch();
  let hop = Infinity;
  let chewed = -Infinity;
  return watchable(bone, tappable(reacting((time) => {
    hop += lap(time);
    const u = hop / 0.95;
    const high = u < 1 ? Math.abs(Math.sin(u * Math.PI * 2)) * (1 - u) * 0.85 : 0;
    const chew = time - chewed < 0.25 ? 1 : 0;
    bone.position.set(DOG_BED.bone[0], DOG_BED.bone[1] + 0.05 + high + chew * 0.02 * Math.sin(time * 21), DOG_BED.bone[2]);
    bone.rotation.set(u < 1 ? u * TAU : 0, 0.35 + chew * 0.16 * Math.sin(time * 9), u < 1 ? Math.sin(u * 19) * 0.3 * (1 - u) : 0);
  }, (what, time) => { if (what === "chew") chewed = time; }), () => { if (hop > 0.95) hop = 0; }));
}

export const PLAYFUL_ANIMATIONS = {
  recordplayer: recordPlayer, snowglobe: snowGlobe, cuckooclock: cuckooClock, vacuum, telescope, fireflyjar: fireflyJar, ivy, fountain,
  birdfeeder: birdFeeder, shipbottle: shipBottle, popcorn, cattree: catTree, dogbed: dogBed,
};
