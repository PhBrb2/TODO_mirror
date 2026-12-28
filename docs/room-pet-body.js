// Moves the pet: walking, turning and jumping, with paws that stay where they were
// put down. Movements are generators that are resumed once per frame with the
// seconds that passed, so behaviours can be written as plain sequences.
import * as THREE from "three";
import { FEET, FOOT_HOME, TAIL_BONES } from "./room-pet-model.js";
import { NEUTRAL } from "./room-pet-rig.js";
import { jumpArc } from "./room-pet-space.js";

const TAU = Math.PI * 2;
const SOLE = 0.08; // height of the ankle above the ground
const HEAD_KEYS = new Set(["headYaw", "headPitch", "headRoll", "headUp", "headAhead", "headSide"]);
const FAST_KEYS = new Set(["eyes", "mouth", "tongue", "earBack", "earOut", "earLift", "earLTwitch", "earRTwitch"]);
const ZERO = { ...NEUTRAL, eyes: 0, earLTwitch: 0, earRTwitch: 0 };

const { clamp, lerp, smoothstep } = THREE.MathUtils;
export const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const ease = (t) => t * t * (3 - 2 * t);
const approach = (rate, dt) => 1 - Math.exp(-rate * dt);

// species: see room-cat.js.
export function createPetBody(rig, { poses: POSES, paws: PAWS, walkSpeed: WALK_SPEED, wag: wagTail, floppyEars = false, pants = false }) {
  const pos = new THREE.Vector3();
  const velocity = new THREE.Vector3();
  let heading = 0;
  let turning = 0; // radians per second, smoothed
  let lastHeading = 0;
  let clock = 0;
  let ground = () => 0;

  let poseName = "sit";
  let wanted = { ...NEUTRAL, ...POSES.sit };
  const pose = { ...NEUTRAL, earLTwitch: 0, earRTwitch: 0 };
  const speedOf = {};
  for (const key of Object.keys(ZERO)) speedOf[key] = 0;
  const ears = floppyEars ? createFloppyEars() : null;
  const extra = { ...ZERO };
  const shown = { ...pose };
  const wag = new Array(TAIL_BONES).fill(0);
  let tailPhase = 0;
  let tempo = 1;
  let haste = 1;

  let busy = false; // going somewhere, from the first step to the last
  let gait = null; // { phase, speed }
  let airborne = null; // paws in its own space while jumping
  let lookPoint = null;
  let blink = 1;
  let nextBlink = 2;
  let nextTwitch = 3;
  let twitch = null;

  const feet = {};
  for (const name of FEET) {
    feet[name] = { x: 0, y: 0, z: 0, heading: 0, swing: null, free: 0, flex: 0, out: 0, yaw: 0, roll: 0, pitch: 0, wait: 0 };
  }
  const local = {};
  for (const name of FEET) local[name] = {};

  const toWorld = ([x, y, z], out, at = pos, angle = heading) => {
    const s = Math.sin(angle);
    const c = Math.cos(angle);
    out.x = at.x + (x * c + z * s);
    out.y = at.y + y;
    out.z = at.z + (z * c - x * s);
    return out;
  };
  const soleHeight = (x, z) => ground(x, z) + SOLE;
  const goalOf = (name) => {
    const paw = PAWS[poseName]?.[name];
    return paw ? [paw.x, paw.y, paw.z] : FOOT_HOME[name];
  };

  // quick: how much faster than usual it gets into the pose.
  function setPose(name, more = {}, quick = 1) {
    haste = quick;
    if (name !== poseName) for (const foot of FEET) feet[foot].wait = 0;
    poseName = name;
    wanted = { ...NEUTRAL, ...POSES[name], ...more };
  }

  // Puts the pet somewhere at once, for the start or after its furniture moved.
  function place(x, y, z, angle, floor = () => y) {
    ground = floor;
    pos.set(x, y, z);
    heading = lastHeading = angle;
    turning = 0;
    gait = airborne = null;
    Object.assign(pose, wanted);
    for (const key of Object.keys(speedOf)) speedOf[key] = 0;
    for (const name of FEET) {
      toWorld(goalOf(name), feet[name]);
      feet[name].heading = heading;
      feet[name].swing = null;
    }
  }

  // Moves the pet together with what it sits on.
  function carry(x, y, z, turn) {
    const s = Math.sin(turn);
    const c = Math.cos(turn);
    for (const name of FEET) {
      const foot = feet[name];
      const dx = foot.x - pos.x;
      const dz = foot.z - pos.z;
      foot.x = x + dx * c + dz * s;
      foot.z = z + dz * c - dx * s;
      foot.y += y - pos.y;
      foot.heading += turn;
      foot.swing = null;
    }
    pos.set(x, y, z);
    ground = () => y;
    heading += turn;
    lastHeading = heading;
  }

  // ---- Paws --------------------------------------------------------------------

  const spot = { x: 0, y: 0, z: 0 };

  function lift(foot, seconds, height) {
    foot.swing = { x: foot.x, y: foot.y, z: foot.z, heading: foot.heading, t: 0, seconds, height };
  }

  function swingTo(foot, x, z, share, y = soleHeight(x, z)) {
    const s = foot.swing;
    const t = clamp(share, 0, 1);
    const across = ease(t);
    foot.x = lerp(s.x, x, across);
    foot.z = lerp(s.z, z, across);
    foot.y = lerp(s.y, y, across) + Math.sin(Math.PI * Math.pow(t, 0.8)) * s.height;
    foot.heading = s.heading + wrap(heading - s.heading) * across;
    // Toes drop as the paw leaves the ground and come up before it lands.
    foot.pitch = Math.sin(TAU * t) * 0.45 * Math.min(1, s.height * 9);
  }

  function walkFeet(dt) {
    const { speed } = gait;
    const run = smoothstep(speed, 1.1, 2);
    const stride = 0.26 + 0.31 * speed;
    const period = clamp(stride / Math.max(0.2, speed), 0.3, 0.85);
    const duty = lerp(0.64, 0.5, run);
    gait.phase += dt / period;
    const starts = { backL: 0, frontL: lerp(0.25, 0.5, run), backR: 0.5, frontR: lerp(0.75, 1, run) };
    for (const name of FEET) {
      const foot = feet[name];
      const phase = (((gait.phase + starts[name]) % 1) + 1) % 1;
      const share = (phase - duty) / (1 - duty);
      if (share < 0) {
        // Standing paws do not move at all.
        if (foot.swing?.seconds) {
          // Still finishing a step from before it set off.
          foot.swing.t += dt;
          swingTo(foot, foot.swing.x, foot.swing.z, foot.swing.t / foot.swing.seconds);
          if (foot.swing.t >= foot.swing.seconds) foot.swing = null;
          continue;
        }
        if (foot.swing) {
          foot.y = soleHeight(foot.x, foot.z);
          foot.swing = null;
        }
        foot.pitch *= 1 - approach(20, dt);
        continue;
      }
      if (!foot.swing || foot.swing.seconds) {
        if (share > 0.6) continue;
        lift(foot, 0, (0.085 + 0.05 * run));
        foot.swing.from = share;
      }
      // Lands ahead, so that the body passes over it halfway through the stance.
      const rest = (1 - share) * (1 - duty) * period + (duty * period) / 2;
      const angle = heading + clamp(turning, -2, 2) * rest * 0.6;
      toWorld(FOOT_HOME[name], spot, pos, angle);
      swingTo(foot, spot.x + velocity.x * rest, spot.z + velocity.z * rest, (share - foot.swing.from) / (1 - foot.swing.from));
    }
    const beat = gait.phase * TAU;
    const strength = clamp(speed / WALK_SPEED, 0, 1);
    extra.lift += strength * (Math.cos(beat * 2 + 0.6) * lerp(0.011, 0.03, run) - 0.012);
    extra.roll += strength * Math.sin(beat) * 0.045;
    extra.twist += strength * Math.sin(beat + 0.5) * 0.06;
    extra.bend -= strength * Math.sin(beat + 0.5) * 0.12;
    extra.pitch += strength * Math.sin(beat * 2) * lerp(0.012, 0.05, run);
    extra.headPitch += strength * Math.sin(beat * 2 + 0.9) * 0.035;
    extra.headUp += strength * Math.cos(beat * 2 + 0.2) * 0.008;
    extra.tailWave += strength * 0.35;
  }

  function standFeet(dt) {
    let busy = FEET.filter((name) => feet[name].swing).length;
    for (const name of FEET) {
      const foot = feet[name];
      const paw = PAWS[poseName]?.[name] || {};
      const goal = goalOf(name);
      const inAir = paw.free > 0 || goal[1] > 0.2;
      foot.wait -= dt;
      if (inAir) {
        foot.swing = null;
        toWorld(goal, spot);
        const k = approach(11, dt);
        foot.x += (spot.x - foot.x) * k;
        foot.y += (spot.y - foot.y) * k;
        foot.z += (spot.z - foot.z) * k;
        foot.heading += wrap(heading - foot.heading) * k;
        foot.pitch *= 1 - k;
        continue;
      }
      toWorld(goal, spot);
      const y = soleHeight(spot.x, spot.z) + (goal[1] - SOLE);
      // A step that was begun while walking ends here.
      if (foot.swing && !foot.swing.seconds) lift(foot, 0.16, 0.02);
      if (!foot.swing) {
        const far = Math.hypot(foot.x - spot.x, foot.z - spot.z);
        const off = Math.abs(wrap(heading - foot.heading));
        if ((far > 0.045 || off > 0.35 || Math.abs(foot.y - y) > 0.03) && busy < 2 && foot.wait <= 0) {
          lift(foot, clamp(0.16 + far * 0.35, 0.16, 0.32) / haste, clamp(0.03 + far * 0.25, 0.03, 0.1));
          busy++;
        } else foot.pitch *= 1 - approach(20, dt);
      }
      if (foot.swing) {
        foot.swing.t += dt;
        swingTo(foot, spot.x, spot.z, foot.swing.t / foot.swing.seconds, y);
        if (foot.swing.t >= foot.swing.seconds) {
          foot.swing = null;
          foot.wait = 0.05;
        }
      }
    }
  }

  function flyFeet() {
    for (const name of FEET) {
      const paw = airborne[name];
      const foot = feet[name];
      if (paw) {
        toWorld(paw, spot);
        const k = airborne.follow;
        foot.x += (spot.x - foot.x) * k;
        foot.y += (spot.y - foot.y) * k;
        foot.z += (spot.z - foot.z) * k;
        foot.heading = heading;
        foot.pitch += ((airborne.pitch ?? 0) - foot.pitch) * k;
      }
      foot.swing = null;
    }
  }

  // ---- Movements ---------------------------------------------------------------

  function* hold(seconds) {
    for (let t = 0; t < seconds;) t += yield;
  }

  function* turnTo(angle, rate = 3.2) {
    let speed = 0;
    for (;;) {
      const rest = wrap(angle - heading);
      if (Math.abs(rest) < 0.03) break;
      const dt = yield;
      speed = Math.min(rate, speed + dt * 14, Math.abs(rest) * 6 + 0.25);
      heading += Math.sign(rest) * Math.min(Math.abs(rest), speed * dt);
      extra.bend += clamp(rest, -1, 1) * 0.35;
    }
  }

  // Whirls around on the spot, a whole number of times.
  function* spin(turns, rate = 6.5) {
    const total = Math.abs(turns) * TAU;
    const way = Math.sign(turns);
    const from = heading;
    for (let gone = 0, speed = 0; gone < total;) {
      const dt = yield;
      speed = Math.min(rate, speed + dt * 16, (total - gone) * 6 + 0.3);
      gone = Math.min(total, gone + speed * dt);
      heading = from + way * gone;
      extra.bend += way * 0.35 * Math.min(1, speed / 3);
      extra.lift += Math.abs(Math.sin(gone * 2)) * 0.03;
    }
  }

  // points: [{ x, z }], starting anywhere near the pet.
  // stop(): asked every frame whether it should not go on.
  function* walk(points, { speed: top = WALK_SPEED, look = true, posture = "stand", tail, stop = () => false } = {}) {
    const curve = roundCorners([{ x: pos.x, z: pos.z }, ...points]);
    if (curve.total < 0.06) return;
    busy = true;
    const first = curve.at(Math.min(0.35, curve.total));
    const start = Math.atan2(first.x - pos.x, first.z - pos.z);
    setPose(posture, tail);
    if (Math.abs(wrap(start - heading)) > 0.8) {
      lookPoint = look ? new THREE.Vector3(first.x + Math.sin(start) * 2, pos.y + 0.7, first.z + Math.cos(start) * 2) : lookPoint;
      yield* turnTo(start - Math.sign(wrap(start - heading)) * 0.3);
    }
    let gone = 0;
    let speed = 0;
    gait = { phase: Math.random() < 0.5 ? 0.62 : 0.12, speed: 0 };
    const ahead = new THREE.Vector3();
    while (gone < curve.total - 0.004) {
      const dt = yield;
      if (stop()) break;
      const next = curve.at(Math.min(curve.total, gone + 0.3));
      const angle = gone < curve.total - 0.12 ? Math.atan2(next.x - pos.x, next.z - pos.z) : heading;
      const off = wrap(angle - heading);
      const brake = Math.sqrt(2 * 1.5 * Math.max(0.0008, curve.total - gone));
      const limit = Math.min(top, brake) * clamp(1.15 - Math.abs(off) * 0.8, 0.3, 1);
      speed += clamp(limit - speed, -4 * dt, 1.9 * dt);
      gone = Math.min(curve.total, gone + speed * dt);
      const p = curve.at(gone);
      velocity.set((p.x - pos.x) / Math.max(dt, 0.001), 0, (p.z - pos.z) / Math.max(dt, 0.001)).clampLength(0, top * 1.2);
      pos.x = p.x;
      pos.z = p.z;
      heading += clamp(off * approach(7, dt), -4 * dt, 4 * dt);
      gait.speed = speed;
      if (look) {
        const far = curve.at(Math.min(curve.total, gone + 1.3));
        ahead.set(far.x - pos.x, 0, far.z - pos.z);
        if (ahead.length() < 0.3) ahead.set(Math.sin(heading), 0, Math.cos(heading));
        lookPoint = ahead.normalize().multiplyScalar(2.5).add(pos).setY(pos.y + 0.75).clone();
      }
    }
    velocity.set(0, 0, 0);
    gait = null;
    busy = false;
    if (look) lookPoint = null;
  }

  // to: Vector3. floor: height of the ground over there. arc: extra height, to get
  // over something. ready(): asked when it takes off; if not, it stays and the result
  // is false. landed(): told when its paws touch down. Never stops halfway.
  function* jump(to, floor = () => to.y, { hurry = false, arc: extraHeight = 0, ready = () => true, landed } = {}) {
    busy = true;
    const from = pos.clone();
    const { rise, height, angle, total, yAt, pitchAt } = jumpArc(from, to, extraHeight || 0);
    lookPoint = to.clone().setY(to.y + 0.3);
    setPose("stand");
    yield* turnTo(angle);
    // Crouch, take aim, wiggle.
    setPose("crouch", { tail: 0.3, tailWave: 0.6, headUp: rise > 0.3 ? -0.02 : -0.14 });
    const aim = hurry ? 0.22 : 0.75;
    for (let t = 0; t < aim;) {
      const dt = yield;
      t += dt;
      const env = Math.sin(Math.PI * clamp((t - 0.18) / (aim - 0.18), 0, 1));
      extra.twist += Math.sin(t * 21) * 0.09 * env;
      extra.slide += Math.sin(t * 21) * 0.02 * env;
      if (t > aim - 0.12) extra.lift -= 0.03 * (t - aim + 0.12) / 0.12;
    }
    if (!ready()) {
      busy = false;
      return false;
    }
    ground = floor;
    airborne = { follow: 1 };
    setPose("stand", { tail: 0.5, tailCurl: 0.3, earBack: 0.35 });
    tempo = 2.2;
    let t = 0;
    while (t < total) {
      const dt = yield;
      t = Math.min(total, t + dt);
      const u = t / total;
      pos.x = lerp(from.x, to.x, u);
      pos.z = lerp(from.z, to.z, u);
      pos.y = yAt(t);
      wanted.pitch = pitchAt(t) * (1 - smoothstep(u, 0.86, 1) * 0.6);
      wanted.stretch = 0.13 * (1 - smoothstep(u, 0.15, 0.55)) + 0.05 * smoothstep(u, 0.6, 0.9);
      wanted.lift = -0.02;
      wanted.tail = lerp(0.15, 1.3, smoothstep(u, 0.3, 0.9));
      wanted.arch = 0.35 * Math.sin(Math.PI * clamp((u - 0.2) / 0.6, 0, 1));
      const tuck = smoothstep(u, 0.12, 0.45);
      const land = smoothstep(u, 0.6, 0.95);
      const trail = smoothstep(u, 0, 0.18);
      const steep = Math.sin(wanted.pitch);
      airborne.follow = approach(lerp(16, 34, land), dt);
      airborne.pitch = lerp(0.7, 0.05, land);
      for (const s of [1, -1]) {
        const side = s > 0 ? "L" : "R";
        airborne[`front${side}`] = [s * 0.12, lerp(lerp(0.2, 0.28, tuck), 0.03, land) + steep * 0.35, lerp(lerp(0.3, 0.42, tuck), 0.36, land)];
        // The hind legs push until they are stretched, then trail and swing forward.
        airborne[`back${side}`] = t < 0.09 ? null
          : [s * 0.14, lerp(lerp(-0.06, 0.2, tuck), 0.1, land) - steep * 0.12, lerp(lerp(-0.42, -0.3, tuck), -0.2, land) * lerp(1, 1, trail)];
      }
    }
    pos.copy(to);
    airborne = null;
    busy = false;
    landed?.();
    for (const name of FEET) {
      const foot = feet[name];
      foot.wait = name.startsWith("back") ? 0.04 : 0;
      foot.y = Math.max(foot.y, soleHeight(foot.x, foot.z));
    }
    // The landing: knees give way, then the pet comes up again.
    speedOf.lift = -Math.min(2.6, 1 + (height - rise) * 1.1);
    speedOf.headUp = -1.1;
    speedOf.pitch = -1.2;
    setPose("crouch", { headUp: -0.06, tail: 0.9, tailCurl: 0.5 });
    yield* hold(0.17);
    tempo = 1;
    setPose("stand");
    lookPoint = null;
    yield* hold(0.3);
    return true;
  }

  // ---- Every frame -------------------------------------------------------------

  const head = new THREE.Vector3();

  function lookAngles() {
    rig.bones.head.getWorldPosition(head);
    const dx = lookPoint.x - head.x;
    const dz = lookPoint.z - head.z;
    const yaw = wrap(Math.atan2(dx, dz) - heading);
    // It does not twist its neck for things behind it.
    const willing = 1 - smoothstep(Math.abs(yaw), 2.1, 2.8);
    return {
      yaw: clamp(yaw, -1.25, 1.25) * willing,
      pitch: clamp(-Math.atan2(lookPoint.y - head.y - 0.1, Math.hypot(dx, dz)), -0.4, 0.6) * willing,
    };
  }

  // Runs after the behaviour has set what it wants for this frame.
  function update(dt) {
    clock += dt;
    if (!airborne) {
      const floor = ground(pos.x, pos.z);
      pos.y += (floor - pos.y) * approach(12, dt);
    }
    turning += ((dt > 0 ? wrap(heading - lastHeading) / dt : 0) - turning) * approach(9, dt);
    lastHeading = heading;
    extra.twist += Math.sin(tailPhase) * wagTail.hips * Math.max(0, pose.tailWave - 0.4) * (gait ? 0.4 : 1);
    if (airborne) flyFeet();
    else if (gait) walkFeet(dt);
    else standFeet(dt);

    const goal = { ...wanted, earLTwitch: 0, earRTwitch: 0 };
    if (lookPoint) {
      const { yaw, pitch } = lookAngles();
      goal.headYaw = yaw;
      goal.headPitch = pitch;
      goal.headRoll = wanted.headRoll + yaw * 0.08;
    }
    for (const key of Object.keys(ZERO)) {
      if (key === "happy") {
        pose.happy = goal.happy;
        continue;
      }
      // A damped spring: smooth starts, and a touch of follow-through.
      const rate = (FAST_KEYS.has(key) ? 22 : HEAD_KEYS.has(key) ? 9 : 11.5) * (FAST_KEYS.has(key) ? 1 : Math.max(tempo, haste));
      const damping = FAST_KEYS.has(key) ? 1 : HEAD_KEYS.has(key) ? 0.95 : 0.8;
      for (let left = dt; left > 1e-5; left -= 1 / 120) {
        const h = Math.min(left, 1 / 120);
        speedOf[key] += ((goal[key] - pose[key]) * rate * rate - 2 * damping * rate * speedOf[key]) * h;
        pose[key] += speedOf[key] * h;
      }
    }

    // Blinking and ear twitches come by themselves.
    nextBlink -= dt;
    if (nextBlink < 0) nextBlink = Math.random() < 0.2 ? 0.3 : 2.2 + Math.random() * 4;
    blink = nextBlink < 0.16 ? Math.abs(nextBlink - 0.08) / 0.08 : 1;
    nextTwitch -= dt;
    if (nextTwitch < 0) {
      nextTwitch = 2.5 + Math.random() * 6;
      twitch = { ear: Math.random() < 0.5 ? "earLTwitch" : "earRTwitch", t: 0 };
    }
    if (twitch) {
      twitch.t += dt;
      extra[twitch.ear] += Math.max(0, Math.sin((twitch.t / 0.28) * TAU)) * 0.8;
      if (twitch.t > 0.28) twitch = null;
    }

    for (const key of Object.keys(ZERO)) shown[key] = pose[key] + extra[key];
    shown.happy = pose.happy + extra.happy;
    shown.eyes = clamp(shown.eyes, 0, 1.15) * blink;
    shown.bend += clamp(turning, -2.5, 2.5) * 0.13;
    shown.puff += Math.sin(clock * (poseName === "curl" ? 1.9 : 2.6)) * (poseName === "curl" ? 0.035 : 0.016);

    ears?.update(dt, shown, pos.y + shown.lift + shown.headUp);

    if (pants && shown.tongue > 0.5) {
      const breath = Math.sin(clock * 19);
      shown.puff += breath * 0.012;
      shown.mouth += breath * 0.07;
      shown.tongue += breath * 0.1;
    }

    // The tail swings as a travelling wave and trails behind in turns.
    tailPhase += dt * wagTail.speed(shown.tailWave, gait !== null);
    for (let i = 0; i < TAIL_BONES; i++) {
      wag[i] = wagTail.angle(shown.tailWave, tailPhase, i, i / (TAIL_BONES - 1)) - clamp(turning, -3, 3) * 0.035;
    }

    for (const name of FEET) {
      const foot = feet[name];
      const paw = (airborne || gait ? null : PAWS[poseName]?.[name]) || {};
      const k = approach(12, dt);
      foot.free += ((airborne ? 0.7 : paw.free || 0) - foot.free) * k;
      for (const key of ["flex", "out", "yaw", "roll"]) foot[key] += ((paw[key] || 0) - foot[key]) * k;
      const dx = (foot.x - pos.x);
      const dz = (foot.z - pos.z);
      const s = Math.sin(heading);
      const c = Math.cos(heading);
      const add = extraPaws[name];
      Object.assign(local[name], {
        x: dx * c - dz * s + (add ? add[0] : 0), y: (foot.y - pos.y) + (add ? add[1] : 0), z: dx * s + dz * c + (add ? add[2] : 0),
        pitch: foot.pitch, yaw: wrap(foot.heading - heading) + foot.yaw, roll: foot.roll, free: foot.free, flex: foot.flex, out: foot.out,
      });
    }
    rig.root.position.copy(pos);
    rig.root.rotation.y = heading;
    rig.apply(shown, local, wag);
    Object.assign(extra, ZERO);
    for (const name of FEET) extraPaws[name] = null;
  }

  const extraPaws = {};

  return {
    pos,
    extra, // added to the pose for one frame
    extraPaws, // [x, y, z] added to a paw for one frame
    get heading() { return heading; },
    get poseName() { return poseName; },
    get busy() { return busy; },
    get airborne() { return airborne !== null; },
    get moving() { return airborne !== null || gait !== null; },
    setPose,
    lookAt(point) { lookPoint = point; },
    setGround(floor) { ground = floor; },
    // Ends a walk that is given up halfway.
    halt() {
      busy = false;
      gait = null;
      velocity.set(0, 0, 0);
    },
    place,
    carry,
    hold,
    turnTo,
    spin,
    walk,
    jump,
    update,
  };
}

// Ears that hang down: they swing back and forth when the head moves, and fly up when
// it drops. Sets earLSwing, earRSwing (outwards) and earSway (forwards) of the pose.
function createFloppyEars() {
  const parts = { earLSwing: [0, 0], earRSwing: [0, 0], earSway: [0, 0] }; // [angle, speed]
  let last = null;
  return {
    update(dt, pose, height) {
      const now = { height, roll: pose.headRoll, pitch: pose.headPitch };
      last ??= now;
      const rate = (key) => clamp((now[key] - last[key]) / Math.max(dt, 0.001), -8, 8);
      const flying = clamp(-rate("height") * 0.38, -0.12, 1.2);
      const goals = {
        earLSwing: clamp(-pose.headRoll * 0.7 - rate("roll") * 0.09 + flying, -0.1, 1.5),
        earRSwing: clamp(pose.headRoll * 0.7 + rate("roll") * 0.09 + flying, -0.1, 1.5),
        earSway: clamp(-pose.headPitch * 0.7 - rate("pitch") * 0.08, -0.7, 0.7),
      };
      last = now;
      for (const [key, part] of Object.entries(parts)) {
        for (let left = dt; left > 1e-5; left -= 1 / 120) {
          const h = Math.min(left, 1 / 120);
          part[1] += ((goals[key] - part[0]) * 260 - part[1] * 11) * h;
          part[0] += part[1] * h;
        }
        pose[key] = part[0];
      }
    },
  };
}

// Polyline with its corners cut off, by length. at(distance) => { x, z }
function roundCorners(points) {
  let line = points.filter((p, i) => i === 0 || Math.hypot(p.x - points[i - 1].x, p.z - points[i - 1].z) > 0.02);
  for (let round = 0; round < 3 && line.length > 2; round++) {
    const next = [line[0]];
    for (let i = 0; i < line.length - 1; i++) {
      const [a, b] = [line[i], line[i + 1]];
      if (i > 0) next.push({ x: a.x * 0.75 + b.x * 0.25, z: a.z * 0.75 + b.z * 0.25 });
      if (i < line.length - 2) next.push({ x: a.x * 0.25 + b.x * 0.75, z: a.z * 0.25 + b.z * 0.75 });
    }
    next.push(line[line.length - 1]);
    line = next;
  }
  const reach = [0];
  for (let i = 1; i < line.length; i++) reach.push(reach[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].z - line[i - 1].z));
  return {
    total: reach[reach.length - 1],
    at(distance) {
      let i = 1;
      while (i < reach.length - 1 && reach[i] < distance) i++;
      if (line.length < 2) return line[0];
      const t = clamp((distance - reach[i - 1]) / Math.max(1e-6, reach[i] - reach[i - 1]), 0, 1);
      return { x: lerp(line[i - 1].x, line[i].x, t), z: lerp(line[i - 1].z, line[i].z, t) };
    },
  };
}
