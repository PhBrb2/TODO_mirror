// The dog: how it looks, holds itself and moves, and what only dogs do.
import * as THREE from "three";
import { DOG_MODEL } from "./room-dog-model.js";
import { VIEWER, between, envelope, pick } from "./room-pet-mind.js";
import { wrap } from "./room-pet-body.js";
import { PAWS, POSES } from "./room-pet-poses.js";
import { treatActs } from "./room-pet-treats.js";

const { clamp, smoothstep } = THREE.MathUtils;
const RUN = 2.1; // speed, after the ball or just for fun
const PAW_TIP = 0.35; // from the middle of the dog to its toes
const KICK = { back: 0.32, swing: 0.13, down: 0.3 }; // seconds
const BOW_REACH = 1.05; // to a ball it bows to
const ON_NOSE = [0, 0.15, 0.45]; // from the head bone
const MOUTH_REACH = 0.62; // from the middle of the dog to a ball it picks up

// What differs from the postures of a cat, mostly the shorter tail.
const DOG_POSES = {
  ...POSES,
  stand: { tail: 1.0, tailCurl: 0.7, tailWave: 0.5 },
  sit: { ...POSES.sit, tail: -0.02, tailCurl: 0.3, tailSide: 0 },
  loaf: { lift: -0.24, pitch: 0.12, arch: 0.05, headUp: -0.03, headAhead: 0.02, tail: -0.1, tailCurl: 0.1, tailSide: 0.5 },
  lie: { ...POSES.lie, tailSide: 0.5, earLift: 0.12 },
  curl: { ...POSES.curl, tailSide: -2.2 },
  belly: { ...POSES.belly, tail: 0.2, tailSide: 0.4, tailWave: 1 },
  // "Play with me!"
  // Chest on the floor, bottom in the air, head up.
  bow: { lift: 0.05, ahead: -0.16, pitch: -0.66, arch: -0.2, headUp: 0.1, headAhead: 0.02, headPitch: -0.1, tail: 1.75, tailCurl: 0.4, tailWave: 1.5, earLift: 0.12, mouth: 0.35 },
  paw: { ...POSES.sit, tail: -0.02, tailCurl: 0.3, tailSide: 0, tailWave: 1, roll: 0.05 },
  // On its hind legs, paws in front of the chest.
  beg: { ...POSES.sit, lift: -0.16, ahead: -0.02, pitch: 1.32, arch: 0.1, headUp: 0.04, headAhead: 0.06, tail: -0.02, tailCurl: 0.3, tailSide: 0, tailWave: 1.2, mouth: 0.3 },
  // Nose on the floor.
  low: { lift: -0.06, pitch: -0.2, headPitch: 0.55, headUp: -0.2, headAhead: 0.1, tail: 1.1, tailCurl: 0.5, tailWave: 0.9 },
};
// Holds its ear down to the hind leg.
DOG_POSES.scratch = {
  ...DOG_POSES.sit, pitch: 0.85, roll: 0.1, bend: 0.2, headRoll: -0.42, headPitch: 0.05, headYaw: 0.3, headSide: 0.08, headUp: -0.14, headAhead: 0.17, eyes: 0, mouth: 0.3,
};

const DOG_PAWS = {
  ...PAWS,
  loaf: PAWS.lie,
  bow: {
    frontL: { x: 0.17, y: 0.075, z: 0.4 }, frontR: { x: -0.17, y: 0.075, z: 0.4 },
    backL: { x: 0.17, y: 0.08, z: -0.36 }, backR: { x: -0.17, y: 0.08, z: -0.36 },
  },
  beg: {
    ...PAWS.sit,
    frontL: { x: 0.12, y: 0.56, z: 0.3, free: 1, flex: 0.9 }, frontR: { x: -0.12, y: 0.56, z: 0.3, free: 1, flex: 0.9 },
  },
  scratch: { ...PAWS.sit, backL: { x: 0.47, y: 0.68, z: 0.1, free: 1, flex: 0.6, out: 1.6 } },
  paw: { ...PAWS.sit, frontR: { x: -0.13, y: 0.42, z: 0.52, free: 0.6, flex: -0.5 } },
};

// What the dog does on its own account. pet: the tools that room-pet-mind.js gives it.
function manners(pet) {
  const { body, effects, extra, extraPaws, pos, focus, viewer, touch, towards, point, walkTo, climbUp, faceViewer, lookAround, sit, ball, rollOver, treats } = pet;
  const { hand, come, munch, savor, approach, snap, dine, sitAndCatch } = treatActs(pet, { hurry: RUN });

  function* bark(times = 2, onBark = () => {}) {
    for (let i = 0; i < times; i++) {
      onBark();
      for (let t = 0; t < 0.24;) {
        t += yield;
        const burst = Math.sin(Math.PI * clamp(t / 0.24, 0, 1));
        extra.mouth += burst;
        extra.headPitch -= burst * 0.24;
        extra.headUp += burst * 0.05;
        extra.lift += burst * 0.03;
        extra.pitch += burst * 0.06;
      }
      yield* body.hold(0.14);
    }
  }

  // Water, dust or sleep: everything goes, from the nose to the tail.
  function* shake() {
    body.lookAt(null);
    body.setPose("stand", { lift: -0.03, eyes: 0, tailWave: 0.4 });
    yield* body.hold(0.25);
    for (let t = 0, total = 1.15; t < total;) {
      t += yield;
      const wave = (delay) => Math.sin((t - delay) * 27) * envelope(t - delay, total - 0.15, 0.25);
      extra.headRoll += wave(0) * 0.42;
      extra.roll += wave(0.08) * 0.16;
      extra.twist += wave(0.12) * 0.1;
      extra.earLift += 0.35 * envelope(t, total, 0.2);
    }
    body.setPose("stand", { tailWave: 0.8 });
    yield* body.hold(0.4);
  }

  function* pant(seconds) {
    body.setPose("sit", { mouth: 0.5, tongue: 1, tailWave: 0.9 });
    yield* lookAround(seconds);
  }

  // What was that?
  function* tilt() {
    for (const side of pick([[1, -1], [-1, 1], [1]])) {
      body.setPose("sit", { headRoll: 0.42 * side, earLift: 0.15, tailWave: 0.5 });
      yield* body.hold(between(0.9, 1.4));
    }
    body.setPose("sit", { tailWave: 0.6 });
  }

  function* givePaw() {
    body.lookAt(viewer());
    body.setPose("sit", { tailWave: 0.9 });
    yield* body.hold(0.6);
    body.setPose("paw", { mouth: 0.4, tongue: 0.8 });
    for (let t = 0, total = 2.6; t < total;) {
      t += yield;
      extraPaws.frontR = [0, Math.sin(t * 8) * 0.045 * envelope(t - 0.4, total - 0.4), 0];
    }
    body.setPose("sit", { tailWave: 0.7 });
    yield* body.hold(0.5);
  }

  // "Play with me!" Drops down all at once, then its bottom wiggles.
  function* playBow(seconds = 1.6) {
    body.setPose("bow", {}, 2);
    for (let t = 0; t < seconds;) {
      t += yield;
      // A small hop before it goes down.
      extra.lift += 0.07 * Math.sin(Math.PI * clamp(t / 0.2, 0, 1));
      wag(t - 0.35, seconds - 0.35);
    }
  }

  // Its bottom wags along with the tail.
  function wag(t, seconds) {
    const env = envelope(t, seconds);
    extra.slide += Math.sin(t * 11) * 0.03 * env;
    extra.twist += Math.sin(t * 11) * 0.05 * env;
  }

  function* wiggle(seconds) {
    for (let t = 0; t < seconds;) {
      t += yield;
      wag(t, seconds);
    }
  }

  // A hind leg behind the ear, in bouts, with a blissful face. Shows that side.
  function* scratch() {
    body.lookAt(null);
    yield* body.turnTo(VIEWER - 1.55);
    body.setPose("sit");
    yield* body.hold(0.35);
    body.setPose("scratch");
    yield* body.hold(0.4);
    for (const total of [1.3, 0.9]) {
      for (let t = 0; t < total;) {
        t += yield;
        const env = envelope(t, total, 0.15);
        const kick = Math.sin(t * 38);
        extraPaws.backL = [kick * 0.03 * env, kick * 0.1 * env, kick * 0.05 * env];
        extra.earLTwitch += (0.6 + kick) * 0.9 * env;
        extra.headRoll += Math.sin(t * 38 + 1) * 0.045 * env;
        extra.roll += Math.sin(t * 38 + 2) * 0.012 * env;
      }
      yield* body.hold(0.2);
    }
    body.setPose("sit", { tailWave: 0.8 });
    yield* body.hold(0.5);
  }

  // Strolls up to the ball as if nothing was going on, and suddenly: play!
  function* askToPlay() {
    if (!pet.nav.visible(ball.at)) {
      if (!(yield* grab(1.3))) return;
      yield* bring();
    }
    ball.wanted = true;
    const place = besideBall(BOW_REACH, true);
    if (!place || !(yield* walkTo(place))) return;
    yield* body.turnTo(towards(ball.at), 4);
    // Freezes, ears up, eyes on the ball.
    body.setPose("stand", { earLift: 0.25, headUp: 0.05, tailWave: 0 });
    body.lookAt(ball.at);
    yield* body.hold(0.7);
    // Down, with a look at whoever could throw it.
    body.lookAt(viewer());
    yield* playBow(2.2);
    yield* bark(2);
    // Up, a glance at the ball, and down again.
    body.setPose("stand", { tailWave: 1.4 }, 1.6);
    body.lookAt(ball.at);
    yield* body.hold(0.4);
    // Stays down and looks back and forth between the two: come on, throw it!
    body.lookAt(viewer());
    yield* playBow(2);
    for (let i = 0; i < 2; i++) {
      body.lookAt(ball.at);
      yield* body.hold(0.7);
      body.lookAt(viewer());
      yield* wiggle(1.3);
      if (i === 0) yield* bark(1);
    }
    yield* fetch(false, true);
  }

  function* dig() {
    body.lookAt(null);
    body.setPose("low");
    yield* body.hold(0.35);
    for (let t = 0, total = between(1.6, 2.4); t < total;) {
      t += yield;
      const env = envelope(t, total);
      const beat = t * 15;
      extraPaws.frontL = [0, Math.max(0, Math.sin(beat)) * 0.08 * env, Math.cos(beat) * 0.08 * env];
      extraPaws.frontR = [0, Math.max(0, -Math.sin(beat)) * 0.08 * env, -Math.cos(beat) * 0.08 * env];
      extra.roll += Math.sin(beat) * 0.03 * env;
      extra.headYaw += Math.sin(t * 5) * 0.12 * env;
    }
    body.setPose("stand");
    yield* body.hold(0.3);
  }

  // Lies in its bed with the bone between its paws.
  function* chew() {
    const bone = point(0, 0, 0);
    focus("dogbed", bone);
    yield* body.turnTo(towards(bone), 3);
    body.setPose("lie", { headPitch: 0.35, tailWave: 0.7 });
    yield* body.hold(0.6);
    for (let bout = 0; bout < 3; bout++) {
      const side = bout % 2 ? -1 : 1;
      for (let t = 0, total = between(2.2, 3.6); t < total;) {
        t += yield;
        const env = envelope(t, total);
        extra.mouth += (0.3 + 0.3 * Math.sin(t * 13)) * env;
        extra.headRoll += side * (0.3 + 0.06 * Math.sin(t * 6.5)) * env;
        extra.headPitch += (0.12 + 0.05 * Math.sin(t * 13)) * env;
        touch("dogbed", "chew");
      }
      body.setPose("lie", { headUp: -0.08, headPitch: 0, tailWave: 0.9 });
      body.lookAt(viewer());
      yield* body.hold(between(0.7, 1.4));
      body.lookAt(null);
      body.setPose("lie", { headPitch: 0.35, tailWave: 0.7 });
    }
  }

  // The front of the room, where it can be seen best.
  const front = () => {
    const edge = Math.max(...pet.nav.stage.map((c) => c.x + c.z));
    return pick(pet.nav.stage.filter((c) => c.x + c.z > edge * 0.7));
  };

  // One of the places with the most free floor around them, for playing.
  const roomiest = () => {
    const space = ({ x, z }) => {
      let free = 0;
      for (let i = 0; i < 16; i++) {
        const [angle, far] = [(i * Math.PI) / 4, i < 8 ? 0.8 : 1.6];
        if (pet.nav.isFree(x + Math.sin(angle) * far, z + Math.cos(angle) * far)) free++;
      }
      return free;
    };
    const places = pet.nav.stage.map((c) => ({ c, free: space(c) })).sort((a, b) => b.free - a.free);
    return pick(places.filter(({ free }) => free === places[0].free)).c;
  };

  // ---- Fetch -----------------------------------------------------------------------

  // Where the dog stands so that the ball is this far away. facing: rather behind the
  // ball and a bit to the side, so that its face and its whole body can be seen.
  function besideBall(distance = MOUTH_REACH, facing = false) {
    const at = ball.flying ? ball.goal : ball.at;
    const reach = (c) => Math.abs(Math.hypot(c.x - at.x, c.z - at.z) - distance);
    return pet.nav.cells.filter((c) => reach(c) < 0.16 && pet.nav.open([c, { x: at.x, z: at.z }]))
      .map((c) => ({ c, cost: Math.hypot(c.x - pos.x, c.z - pos.z) * (facing ? 0.15 : 1) + (facing ? 2 * Math.abs(Math.abs(wrap(Math.atan2(at.x - c.x, at.z - c.z) - VIEWER)) - 0.75) : 0) }))
      .sort((a, b) => a.cost - b.cost)[0]?.c;
  }

  // Takes the ball into its mouth. Returns whether it has it.
  function* grab(speed) {
    ball.wanted = true;
    for (let tries = 0; tries < 3; tries++) {
      // Runs to where it is going to land.
      const place = besideBall();
      if (!place || !(yield* walkTo(place, { speed }))) return false;
      body.lookAt(ball.at);
      while (ball.flying) yield;
      yield* body.turnTo(towards(ball.at), 5);
      if (ball.flying || Math.hypot(ball.at.x - pos.x, ball.at.z - pos.z) > MOUTH_REACH + 0.25) continue;
      body.lookAt(null);
      body.setPose("low", { mouth: 0.6 });
      yield* body.hold(0.32);
      ball.take();
      yield* body.hold(0.22);
      body.setPose("stand", { mouth: 0.45, tail: 1.3, tailWave: 1.1 });
      yield* body.hold(0.3);
      return true;
    }
    return false;
  }

  // Where to stand for a kick, and where the ball goes then: straight on, away from the dog.
  function planKick() {
    const { at } = ball;
    const places = pet.nav.cells
      .map((c) => ({ c, d: Math.hypot(at.x - c.x, at.z - c.z), way: Math.hypot(c.x - pos.x, c.z - pos.z) }))
      .filter(({ c, d }) => d > 0.5 && d < 0.8 && pet.nav.open([c, { x: at.x, z: at.z }]))
      .sort((a, b) => a.way - b.way);
    for (const { c, d } of places) {
      const ahead = { x: (at.x - c.x) / d, z: (at.z - c.z) / d };
      const ends = ball.lanes(pet.nav, 1.6, 5, ahead, 0.93);
      if (ends.length) return { place: c, goal: pick(ends) };
    }
    return null;
  }

  // Hits the ball with a front paw. Returns whether it did.
  function* kick() {
    const plan = planKick();
    if (!plan || !(yield* walkTo(plan.place))) return false;
    yield* body.turnTo(towards(ball.at), 5);
    body.lookAt(ball.at);
    body.setPose("stand", { lift: -0.03, slide: 0.03, tailWave: 1.3 });
    yield* body.hold(0.35);
    const distance = Math.hypot(ball.at.x - pos.x, ball.at.z - pos.z);
    if (ball.flying || distance > 0.9) return false;
    // How far the paw has to go until its toes touch the ball.
    const reach = distance - ball.radius - PAW_TIP;
    let hit = false;
    for (let t = 0; t < KICK.back + KICK.swing + KICK.down;) {
      t += yield;
      const back = smoothstep(t, 0, KICK.back);
      const swing = clamp((t - KICK.back) / KICK.swing, 0, 1);
      const down = smoothstep(t, KICK.back + KICK.swing, KICK.back + KICK.swing + KICK.down);
      const out = (reach + 0.14 + 0.12) * swing * swing - 0.12 * back;
      const up = 0.13 * back - 0.05 * swing;
      extraPaws.frontR = [0.12 * back * (1 - down), up * (1 - down), out * (1 - down)];
      extra.pitch += 0.1 * back * (1 - down);
      extra.twist += (0.14 * swing - 0.1 * back) * (1 - down);
      if (!hit && out >= reach) {
        hit = true;
        ball.kick(plan.goal, 0.4);
      }
    }
    return true;
  }

  // thrown: someone else threw it. Otherwise it starts the game itself. asked: it has
  // the ball in front of it and has bowed already.
  function* fetch(thrown = false, asked = false) {
    if (!thrown && !asked) {
      if (!(yield* grab(1.3))) return;
      yield* bring();
    }
    for (let round = 0; round < 3; round++) {
      if (!thrown) {
        // Asks for a throw, and helps itself if nobody does it.
        if (!asked) {
          yield* playBow();
          yield* bark(2);
        }
        asked = false;
        body.setPose("stand", { tailWave: 1.2 });
        body.lookAt(viewer());
        yield* body.hold(between(1.2, 2.2));
        if (!(yield* kick())) {
          // It lies in a corner: out into the open with it.
          if (!(yield* grab(1.3))) break;
          yield* bring(roomiest());
          if (!(yield* kick())) break;
        }
      } else {
        if (body.poseName !== "stand") body.setPose("stand", { tailWave: 1.2 });
        yield* body.turnTo(towards(ball.goal), 6);
      }
      thrown = false;
      body.lookAt(ball.at);
      yield* body.hold(0.3);
      if (!(yield* grab(RUN))) return;
      yield* bring();
      if (Math.random() < 0.35) break;
    }
    yield* pant(between(3, 5));
  }

  function* bring(place = front()) {
    yield* walkTo(place, { speed: 1.5, tail: { mouth: 0.45, tail: 1.3, tailWave: 1.1 } });
    if (!ball.held) return;
    yield* faceViewer(0.3);
    body.setPose("low", { mouth: 0.45 });
    yield* body.hold(0.35);
    ball.drop(pet.nav, body.heading);
    body.setPose("stand", { mouth: 0.4, tongue: 1, tailWave: 1.2 });
    body.lookAt(viewer());
    yield* body.hold(1);
    body.lookAt(null);
  }

  // ---- Treats ------------------------------------------------------------------------

  // Balances the biscuit on its nose, waits, and catches it.
  function* balanceBiscuit() {
    yield* come();
    yield* faceViewer(0.5);
    body.setPose("sit", { tailWave: 1.2 });
    body.lookAt(viewer());
    yield* body.hold(0.4);
    body.lookAt(null);
    body.setPose("sit", { headPitch: -0.12, tailWave: 0.3 });
    treats.toss("snack", hand(), { goal: ON_NOSE, seconds: 1, height: 0.5, turns: 1 });
    while (!treats.landed) yield;
    // Holds its breath. Only the tail can't wait.
    for (let t = 0, total = 2.6; t < total;) {
      t += yield;
      extra.headRoll += Math.sin(t * 3.2) * 0.05;
      extra.headUp -= Math.exp(-t * 9) * 0.03;
      extra.tailWave += smoothstep(t, 0.8, total) * 1.2;
      extra.lift += Math.sin(t * 40) * 0.002 * smoothstep(t, 1, total);
    }
    treats.flip(0.75, 0.75, 2);
    for (let t = 0; !treats.landed;) {
      t += yield;
      const jerk = Math.exp(-t * 9) * Math.min(1, t * 20);
      extra.headPitch -= jerk * 0.45 + smoothstep(t, 0.15, 0.4) * 0.3;
      extra.headUp += jerk * 0.05;
      extra.mouth += smoothstep(t, 0.25, 0.6) * 0.9;
    }
    yield* munch(1.4);
    yield* savor();
  }

  // Wolfs it down so fast that the bowl slides over the floor, and it has to follow.
  function* wolfDown() {
    const done = yield* dine(4.2, (t, dt, env) => {
      const gulp = Math.sin(t * 17);
      extra.mouth += (0.45 + gulp * 0.4) * env;
      extra.headPitch += gulp * 0.09 * env;
      extra.headUp += gulp * 0.02 * env;
      extra.headYaw += Math.sin(t * 4.3) * 0.16 * env;
      wag(t, 4.2);
      const push = Math.max(0, gulp) * 0.045 * dt * env;
      treats.slide(Math.sin(body.heading) * push, Math.cos(body.heading) * push);
    });
    if (!done) yield* sitAndCatch("snack");
  }

  function* whirl() {
    body.lookAt(null);
    body.setPose("stand", { tailWave: 1.3 });
    yield* body.hold(0.2);
    yield* body.spin(Math.random() < 0.5 ? 2 : -2);
    yield* body.hold(0.3);
  }

  // Shows what it can do and gets a sausage for it.
  function* showTricks() {
    yield* come();
    yield* faceViewer(0.3);
    body.setPose("sit", { tailWave: 1.2 });
    body.lookAt(viewer());
    yield* body.hold(0.4);
    yield* bark(1);
    yield* whirl();
    yield* faceViewer(0.3);
    body.lookAt(viewer());
    if (pet.seat || Math.random() < 0.5) yield* givePaw();
    else {
      yield* rollOver();
      yield* faceViewer(0.3);
    }
    body.setPose("sit", { tailWave: 1 });
    yield* body.hold(0.4);
    // The best one comes last.
    body.lookAt(viewer());
    body.setPose("beg");
    for (let t = 0, total = 2; t < total;) {
      t += yield;
      const beat = Math.sin(t * 12) * 0.035 * envelope(t - 0.5, total - 0.5);
      extraPaws.frontL = [0, beat, 0];
      extraPaws.frontR = [0, beat, 0];
      extra.roll += Math.sin(t * 3) * 0.03;
    }
    treats.toss("special", hand(), { seconds: 0.9, height: 0.6 });
    yield* snap(0.9);
    yield* body.hold(0.25);
    yield* munch(2);
    yield* savor();
  }

  // Jumps up at somebody, licks their hands, and wants its belly rubbed.
  function* affection() {
    yield* approach();
    body.setPose("beg", { happy: 1, headPitch: -0.15, headAhead: 0.12, tailWave: 1.6 }, 1.5);
    effects.hearts(3, 0.6); // once it is up
    for (let t = 0, total = 2.8; t < total;) {
      t += yield;
      const env = envelope(t, total, 0.4);
      const lick = Math.max(0, Math.sin(t * 11));
      extra.mouth += (0.2 + lick * 0.25) * env;
      extra.tongue += lick * env;
      extra.headPitch -= lick * 0.16 * env;
      extra.headRoll += Math.sin(t * 2.4) * 0.22 * env;
      extra.roll += Math.sin(t * 2.4) * 0.05 * env;
      // Its paws reach for them.
      const paddle = Math.sin(t * 8) * 0.05;
      extraPaws.frontL = [0, (0.12 + paddle) * env, 0.16 * env];
      extraPaws.frontR = [0, (0.12 - paddle) * env, 0.16 * env];
      wag(t, total);
    }
    body.setPose("stand", { happy: 1, tailWave: 1.6 });
    yield* wiggle(1.2);
    if (!pet.seat && Math.random() < 0.5) {
      effects.hearts(2);
      yield* rollOver();
    }
    yield* pant(between(1.5, 2.5));
  }

  return {
    affection,
    treats: { snack: balanceBiscuit, bowl: wolfDown, special: showTricks },
    speak: () => bark(2),
    * idle() { yield* pick([givePaw, () => pant(5), tilt])(); },
    beforeSleep: dig,
    getUp: shake,
    // It dreams: paws and tail twitch now and then.
    dream(t) {
      const running = Math.max(0, Math.sin(t * 0.55) - 0.55) * 2;
      if (!running) return;
      extraPaws.frontL = [Math.sin(t * 19) * 0.022 * running, 0, Math.cos(t * 19) * 0.022 * running];
      extraPaws.backL = [Math.sin(t * 19 + 2) * 0.02 * running, 0, 0];
      extra.tailWave += running * 0.3;
      extra.mouth += Math.max(0, Math.sin(t * 9)) * 0.12 * running;
    },
    // How it sits around: often panting.
    sitting: () => (Math.random() < 0.55 ? { mouth: 0.45, tongue: 1, tailWave: 0.8 } : { tailWave: 0.5 }),
    pleased: { mouth: 0.45, tongue: 1, tailWave: 1.3 },
    stalks: false,
    // Dogs belong on soft things, take no detours over tables and leave the tree to cats.
    climbs: (seat) => Boolean(seat.soft && !seat.via && seat.id !== "chair" && seat.item !== "cattree"),
    * onSeat() {},
    acts: {
      aquarium: { chance: 0.6, close: true, run: barkAt },
      hamster: { chance: 0.6, close: true, run: barkAt },
      toytrain: { chance: 0.75, close: false, run: barkAt },
      retrotv: { chance: 0.4, close: false, run: barkAt },
    },
    fetch,
    // What it does when somebody taps these.
    toys: { dogbed: "chew" },
    plans: {
      chew: {
        weight: () => (pet.nav.seats.has("dogbed") ? 1.3 : 0),
        * run() {
          if (!(yield* climbUp({ id: "dogbed" }))) return;
          yield* chew();
          yield* sit(between(2, 4));
        },
      },
      fetch: {
        weight: () => (ball.shown ? 0.9 : 0),
        run: () => fetch(),
      },
      askToPlay: {
        weight: () => (ball.shown ? 1.1 : 0),
        run: askToPlay,
      },
      sniffAround: {
        weight: () => 1,
        * run() {
          // Follows a trail that only a nose can see.
          for (let i = 0; i < 2; i++) {
            yield* walkTo(pet.strollGoal(), { speed: 0.6, look: false, tail: { headPitch: 0.62, headUp: -0.24, headAhead: 0.06, lift: -0.03, tailWave: 0.8 } });
            yield* pet.sniff();
          }
          if (Math.random() < 0.4) yield* dig();
          yield* faceViewer(0.7);
          yield* tilt();
          yield* sit(between(1, 3));
        },
      },
      zoomies: {
        weight: () => (pet.seat ? 0 : 0.35),
        * run() {
          yield* playBow();
          for (let i = 0; i < 4; i++) yield* walkTo(pet.strollGoal(), { speed: RUN });
          yield* faceViewer(0.6);
          yield* pant(between(4, 6));
        },
      },
      scratch: {
        weight: () => 0.8,
        * run() {
          if (!pet.seat && !pet.nav.visible(pos)) yield* walkTo(pet.strollGoal());
          yield* faceViewer(0.45);
          yield* shake();
          yield* scratch();
          yield* sit(between(1, 3));
        },
      },
      greet: {
        weight: () => 1.1,
        * run() {
          yield* walkTo(front(), { speed: 1.5 });
          yield* faceViewer(0.2);
          body.setPose("sit", { tailWave: 1 });
          body.lookAt(viewer());
          yield* body.hold(0.7);
          yield* bark(2);
          yield* body.hold(0.5);
          if (Math.random() < 0.5) yield* givePaw();
          else yield* tilt();
          yield* pant(between(2, 4));
        },
      },
    },
  };

  function* barkAt(id, sight) {
    yield* tilt();
    for (let i = 0; i < 2; i++) {
      focus(id, sight);
      body.setPose("sit", { tailWave: 1.1 });
      yield* bark(2, () => touch(id, "bark"));
      yield* body.hold(between(0.5, 1));
    }
  }
}

// See room-cat.js.
export const DOG = {
  model: DOG_MODEL,
  poses: DOG_POSES,
  paws: DOG_PAWS,
  mouth: [0, -0.06, 0.4], // see room-cat.js
  walkSpeed: 1.1,
  wag: {
    hips: 0.07,
    speed: (wave, walking) => (walking ? 11 : 3 + wave * 11),
    // A short tail swings as a whole.
    angle: (wave, phase, i) => (0.03 + wave * (i < 3 ? 0.17 : 0.07)) * Math.sin(phase - i * 0.22),
  },
  floppyEars: true,
  pants: true,
  playsBall: true,
  manners,
};
