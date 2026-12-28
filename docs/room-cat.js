// The cat: how it looks, holds itself and moves, and what only cats do.
import * as THREE from "three";
import { CAT_MODEL } from "./room-cat-model.js";
import { between, envelope, pick } from "./room-pet-mind.js";
import { PAWS, POSES } from "./room-pet-poses.js";
import { treatActs } from "./room-pet-treats.js";

const { clamp, smoothstep } = THREE.MathUtils;

const CAT_POSES = {
  ...POSES,
  // Front down, bottom up.
  stretch: { lift: 0.06, ahead: -0.1, pitch: -0.52, arch: -0.35, stretch: 0.1, headUp: 0.02, headAhead: 0.05, headPitch: -0.3, tail: 1.35, tailCurl: 0.7, eyes: 0 },
};

const NOSE = new THREE.Vector3(0, 0.1, 0.36); // from the head bone

const RUN = 2.1; // to a treat, or because of one

const CAT_PAWS = {
  ...PAWS,
  stretch: {
    frontL: { x: 0.14, y: 0.075, z: 0.55 }, frontR: { x: -0.14, y: 0.075, z: 0.55 },
    backL: { x: 0.15, y: 0.08, z: -0.33 }, backR: { x: -0.15, y: 0.08, z: -0.33 },
  },
};

// What the cat does on its own account. pet: the tools that room-pet-mind.js gives it.
function manners(pet) {
  const { body, extra, extraPaws, pos, focus, viewer, touch, prey, head, towards, point, floor, walkTo, climbUp, faceViewer, sit, loaf, slowBlink, yawn, sniff, rollOver, strollGoal, effects, treats } = pet;
  const { hand, table, come, munch, savor, approach, dine, sitAndCatch } = treatActs(pet, { hurry: RUN });

  function* meow() {
    for (let t = 0; t < 0.65;) {
      t += yield;
      const wide = Math.sin(Math.PI * clamp(t / 0.65, 0, 1));
      extra.mouth += wide * 0.65;
      extra.headPitch -= wide * 0.14;
    }
  }

  function* stretchOut() {
    body.lookAt(null);
    body.setPose("stand");
    yield* body.hold(0.3);
    body.setPose("stretch", { tailWave: 0.4 });
    yield* body.hold(0.5);
    yield* yawn();
    yield* body.hold(0.3);
    // Then the other way: a high back.
    body.setPose("stand", { arch: 0.75, lift: 0.05, headPitch: 0.35, headUp: -0.06, eyes: 0.1, tail: 0.9 });
    yield* body.hold(0.9);
    body.setPose("stand");
    yield* body.hold(0.4);
  }

  function* scratch() {
    body.lookAt(null);
    body.setPose("sit");
    yield* body.hold(0.5);
    body.setPose("scratch");
    yield* body.hold(0.4);
    for (let t = 0, total = 1.7; t < total;) {
      t += yield;
      const env = envelope(t, total, 0.2);
      const kick = Math.sin(t * 34);
      extraPaws.backL = [kick * 0.02 * env, kick * 0.055 * env, kick * 0.03 * env];
      extra.headRoll += Math.sin(t * 34 + 1) * 0.035 * env;
    }
    body.setPose("sit");
    yield* body.hold(0.4);
    // Shakes its head.
    for (let t = 0; t < 0.6;) {
      t += yield;
      extra.headRoll += Math.sin(t * 30) * 0.22 * envelope(t, 0.6, 0.2);
      extra.earOut += 0.6 * envelope(t, 0.6, 0.1);
    }
    yield* body.hold(0.5);
  }

  function* groom() {
    body.lookAt(null);
    body.setPose("sit");
    yield* body.hold(0.6);
    for (let round = 0; round < 2; round++) {
      body.setPose("lick");
      yield* body.hold(0.45);
      for (let t = 0, total = between(1.8, 2.8); t < total;) {
        t += yield;
        const lick = Math.sin(t * 9.5);
        const env = envelope(t, total);
        extra.headPitch += (0.07 + lick * 0.09) * env;
        extra.headUp += lick * 0.012 * env;
        extra.tongue += lick * 0.35;
        extraPaws.frontR = [0, -lick * 0.012, 0];
      }
      body.setPose("wipe");
      yield* body.hold(0.35);
      for (let t = 0, total = 2.1; t < total;) {
        t += yield;
        const env = envelope(t, total);
        const rub = Math.sin(t * 6.2);
        extraPaws.frontR = [rub * 0.035 * env, (rub * 0.13 + 0.04) * env, 0.02 * env];
        extra.headRoll += rub * 0.09 * env;
        extra.headPitch += Math.cos(t * 6.2) * 0.07 * env;
      }
    }
    body.setPose("sit", { tailWave: 0.3 });
    yield* body.hold(0.8);
  }

  // Paws on the keyboard, eyes on the screen.
  function* type() {
    const { x, y, z, r } = pet.nav.center("laptop");
    const back = (r * Math.PI) / 2;
    const screen = point(x - Math.sin(back) * 0.6, y + 0.5, z - Math.cos(back) * 0.6);
    yield* body.turnTo(towards(screen) + between(-0.2, 0.2));
    body.lookAt(screen);
    for (let bout = 0; bout < 3; bout++) {
      body.setPose("stand", { lift: -0.06, headUp: -0.06, tail: 0.8, tailWave: 0.6 });
      let down = 0;
      for (let t = 0, total = between(1.6, 2.6); t < total;) {
        t += yield;
        const env = envelope(t, total);
        const push = Math.sin(t * 8.5);
        extraPaws.frontL = [0, Math.max(0, push) * 0.1 * env, 0.05 * env];
        extraPaws.frontR = [0, Math.max(0, -push) * 0.1 * env, 0.05 * env];
        extra.roll += push * 0.03 * env;
        if (Math.sign(push) !== down) {
          down = Math.sign(push);
          touch("laptop", "key");
        }
      }
      // What did that do?
      body.setPose("stand", { headRoll: bout % 2 ? -0.3 : 0.3, earBack: -0.1, tailWave: 0.5 });
      yield* body.hold(between(0.7, 1.2));
    }
    body.lookAt(null);
  }

  // A paw against the glass.
  function* tapGlass(id, sight) {
    for (let i = 0; i < 3; i++) {
      let done = false;
      for (let t = 0; t < 0.6;) {
        t += yield;
        focus(id, sight);
        const reach = Math.sin(Math.PI * clamp(t / 0.6, 0, 1));
        extraPaws.frontR = [0.02 * reach, 0.3 * reach, 0.22 * reach];
        extra.headAhead += 0.04 * reach;
        if (!done && t > 0.3) {
          done = true;
          touch(id, "tap");
        }
      }
      yield* body.hold(between(0.15, 0.5));
    }
  }

  function* knead() {
    body.lookAt(null);
    body.setPose("stand", { lift: -0.05, headPitch: 0.45, headUp: -0.08, eyes: 0.25, tail: 0.9, tailWave: 0.4 });
    yield* body.hold(0.4);
    for (let t = 0, total = between(3, 5); t < total;) {
      t += yield;
      const env = envelope(t, total);
      const push = Math.sin(t * 5.2);
      extraPaws.frontL = [0, Math.max(0, push) * 0.075 * env, 0.04 * env];
      extraPaws.frontR = [0, Math.max(0, -push) * 0.075 * env, 0.04 * env];
      extra.roll += push * 0.05 * env;
      extra.slide += push * 0.014 * env;
      extra.headRoll -= push * 0.05 * env;
    }
  }

  // Paws at the mouse that hangs from the cat tree.
  function* swat() {
    const mouse = point(0, 0, 0);
    focus("cattree", mouse);
    yield* body.turnTo(towards(mouse), 4);
    body.lookAt(mouse);
    for (let i = 0, times = 4 + Math.floor(Math.random() * 4); i < times; i++) {
      const paw = i % 3 === 2 ? "frontL" : "frontR";
      const out = paw === "frontL" ? 0.03 : -0.03;
      body.setPose("sit", { tailWave: 0.9, earBack: -0.1 });
      let done = false;
      for (let t = 0; t < 0.42;) {
        t += yield;
        focus("cattree", mouse);
        const reach = Math.sin(Math.PI * clamp(t / 0.42, 0, 1));
        extraPaws[paw] = [out * reach, 0.34 * reach, 0.34 * reach];
        extra.headAhead += 0.03 * reach;
        if (!done && t > 0.21) {
          done = true;
          touch("cattree", "bat");
        }
      }
      // Watches it swing.
      for (let t = 0, total = between(0.3, 1.3); t < total;) {
        t += yield;
        focus("cattree", mouse);
      }
    }
    body.lookAt(null);
  }

  // Jumps at the butterfly, both front paws first. It gets away just in time.
  function* snatch(fly, land, arc, escape) {
    body.lookAt(fly.at);
    const leap = body.jump(land, floor, { arc });
    let air = 0;
    let fled = false;
    for (let step = leap.next(); !step.done;) {
      const dt = yield;
      step = leap.next(dt);
      if (!body.airborne) continue;
      air += dt;
      body.lookAt(fly.at);
      const reach = Math.sin(Math.PI * clamp((air - 0.08) / 0.5, 0, 1));
      extraPaws.frontL = [-0.03 * reach, 0.24 * reach, 0.08 * reach];
      extraPaws.frontR = [0.03 * reach, 0.24 * reach, 0.08 * reach];
      if (!fled && air > 0.2) {
        fled = true;
        fly.visit(escape, 3.4);
      }
    }
  }

  // The butterfly sits down on its nose, until it has to sneeze.
  function* noseLanding(fly) {
    yield* faceViewer(0.3);
    body.setPose("sit", { tailWave: 0.2 });
    body.lookAt(fly.at);
    const front = (far, up) => point(pos.x + Math.sin(body.heading) * far, pos.y + up, pos.z + Math.cos(body.heading) * far);
    fly.visit(front(0.95, 1.35), 1.5);
    yield* body.hold(1.6);
    body.lookAt(null);
    body.setPose("sit", { headPitch: 0.05, eyes: 1.1, tailWave: 0 });
    yield* body.hold(0.4);
    fly.land(head, NOSE);
    yield* body.hold(3.2);
    // Aah...
    for (let t = 0; t < 0.9;) {
      t += yield;
      const more = clamp(t / 0.9, 0, 1) ** 2;
      extra.headPitch -= more * 0.3;
      extra.mouth += more * 0.4;
      extra.eyes -= more * 0.8;
    }
    // ...choo!
    fly.leave();
    for (let t = 0; t < 0.5;) {
      t += yield;
      const jolt = Math.exp(-t * 7);
      extra.headPitch += jolt * 0.45;
      extra.headAhead += jolt * 0.05;
      extra.eyes -= jolt * 1.1;
      extra.earBack += jolt * 0.8;
    }
    body.lookAt(fly.at);
    body.setPose("sit", { tailWave: 0.5 });
    yield* body.hold(2);
  }

  // ---- Treats ------------------------------------------------------------------------

  // Leaps up and snaps the cracker out of the air.
  function* catchCracker() {
    yield* come();
    yield* faceViewer(0.4);
    body.setPose("sit", { tailWave: 0.8 });
    body.lookAt(viewer());
    yield* body.hold(0.5);
    yield* meow();
    // Somewhere ahead, so that its face can be seen.
    const lands = pet.nav.stage
      .map((c) => ({ c: point(c.x, floor(c.x, c.z), c.z), far: Math.hypot(c.x - pos.x, c.z - pos.z) }))
      .filter(({ c, far }) => far > 0.6 && far < 1.15 && Math.cos(towards(c) - body.heading) > 0.6 && pet.nav.path(pos, c)?.length === 1)
      .map(({ c }) => ({ c, arc: pet.nav.leap(pos, c, 0.5) }))
      .filter(({ arc }) => arc !== null);
    if (pet.seat || !lands.length) {
      yield* sitAndCatch("snack");
      return;
    }
    const { c, arc } = pick(lands);
    yield* body.turnTo(towards(c));
    const SECONDS = 1.08; // it takes aim for most of that time
    treats.toss("snack", hand(), { seconds: SECONDS, height: 1.1, turns: 3 });
    const leap = body.jump(c, floor, { arc });
    for (let step = leap.next(), t = 0; !step.done;) {
      const dt = yield;
      t += dt;
      step = leap.next(dt);
      body.lookAt(treats.landed ? null : treats.at);
      if (!treats.landed) extra.mouth += smoothstep(t, SECONDS - 0.3, SECONDS - 0.08) * 0.9;
      if (!body.airborne) continue;
      const reach = Math.sin(Math.PI * clamp((t - 0.75) / 0.55, 0, 1));
      extraPaws.frontL = [-0.03 * reach, 0.2 * reach, 0.08 * reach];
      extraPaws.frontR = [0.03 * reach, 0.2 * reach, 0.08 * reach];
    }
    yield* faceViewer(0.4);
    yield* munch(1.5);
    yield* savor();
  }

  function* lapCream() {
    const done = yield* dine(5.5, (t, dt, env) => {
      const lap = Math.sin(t * 13);
      extra.tongue += (0.6 + lap * 0.6) * env;
      extra.mouth += (0.2 + lap * 0.12) * env;
      extra.headUp += lap * 0.012 * env;
      extra.headPitch += lap * 0.04 * env;
      extra.earLTwitch += Math.max(0, Math.sin(t * 1.7) - 0.93) * 8;
    });
    if (!done) {
      yield* sitAndCatch("snack");
      return null;
    }
    return groom;
  }

  // Sniffs at it, rubs its cheeks on it, rolls in it, and then it goes wild.
  function* goWild() {
    const spot = table();
    if (!spot) {
      yield* sitAndCatch("snack");
      return;
    }
    const { place, dish } = spot;
    treats.lay("special", dish, Math.PI * between(0.1, 0.5));
    body.lookAt(dish);
    yield* body.hold(0.5);
    if (!(yield* walkTo(place))) {
      yield* sitAndCatch("snack");
      return;
    }
    yield* body.turnTo(towards(dish));
    yield* sniff(dish);
    body.setPose("eat", { eyes: 0, tail: 1.3, tailWave: 0.8 });
    yield* body.hold(0.3);
    for (let t = 0, total = 2.4; t < total;) {
      t += yield;
      const env = envelope(t, total);
      const rub = Math.sin(t * 5);
      extra.headRoll += rub * 0.55 * env;
      extra.headYaw += rub * 0.25 * env;
      extra.slide += rub * 0.03 * env;
      extra.headUp -= Math.abs(rub) * 0.03 * env;
      treats.shrink(1, 1 - 0.5 * smoothstep(t, 0, total));
    }
    yield* walkTo(dish, { speed: 0.6 });
    treats.shrink(1, 0.35);
    effects.hearts(2);
    yield* faceViewer(0.35);
    yield* rollOver();
    treats.clear();
    // A moment of silence with huge eyes...
    body.setPose("crouch", { eyes: 1.15, tailWave: 1.4, earBack: 0.3 });
    body.lookAt(viewer());
    yield* body.hold(0.8);
    body.lookAt(null);
    // ...and off it goes.
    for (let i = 0; i < 2; i++) yield* walkTo(strollGoal(), { speed: RUN + 0.2, look: false, tail: { eyes: 1.15, tail: 1.5, tailCurl: 0.2, earBack: 0.4 } });
    yield* come();
    yield* faceViewer(0.4);
    body.setPose("sit", { eyes: 0.7, tongue: 0.5, mouth: 0.15 });
    for (let t = 0; t < 2.2;) {
      t += yield;
      extra.headRoll += Math.sin(t * 5) * 0.18 * (1 - t / 2.2);
      extra.roll += Math.sin(t * 5 + 0.8) * 0.06 * (1 - t / 2.2);
    }
    yield* savor();
  }

  // Hums from nose to tail, in the rhythm of its breath, and kneads the floor.
  function* purr(seconds) {
    const BREATH = 1.5;
    body.lookAt(null);
    body.setPose("sit", { happy: 1, headPitch: 0.02, headUp: -0.03, tailWave: 0.15 });
    for (let t = 0, next = 0.5; t < seconds;) {
      t += yield;
      const env = envelope(t, seconds, 0.5);
      const breath = Math.sin((t / BREATH) * Math.PI * 2);
      const hum = Math.sin(t * 75) * (0.75 - 0.25 * breath) * env;
      extra.puff += (breath * 0.05 + hum * 0.012) * env;
      extra.lift += hum * 0.004;
      extra.headUp += hum * 0.004 + breath * 0.012 * env;
      extra.headPitch -= breath * 0.05 * env;
      // Leans its head into it, once and slowly.
      extra.headRoll += 0.2 * smoothstep(t, 0.6, 2.2) * env;
      const step = Math.sin(t * 4.2);
      extraPaws.frontL = [0, Math.max(0, step) * 0.075 * env, Math.max(0, step) * 0.05 * env];
      extraPaws.frontR = [0, Math.max(0, -step) * 0.075 * env, Math.max(0, -step) * 0.05 * env];
      if (t > next && t < seconds - 0.8) {
        next += BREATH / 2;
        effects.purr();
      }
    }
  }

  // Blinks slowly, which is how cats say it, and purrs.
  function* affection() {
    yield* approach();
    body.setPose("sit", { tailWave: 0.4 });
    yield* body.hold(0.4);
    effects.hearts(1);
    yield* slowBlink();
    effects.hearts(2, 1.2);
    yield* purr(5.5);
    body.setPose("sit", { happy: 1, headRoll: 0.2, tailWave: 0.5 });
    body.lookAt(viewer());
    yield* body.hold(0.5);
    yield* meow();
    yield* body.hold(0.8);
  }

  return {
    affection,
    treats: { snack: catchCracker, bowl: lapCream, special: goWild },
    speak: meow,
    idle: groom,
    beforeSleep: knead,
    getUp: stretchOut,
    dream() {},
    sitting: () => ({ tailWave: 0.35 }),
    pleased: { tailWave: 0.5 },
    stalks: true,
    climbs: () => true,
    * onSeat({ id }) {
      if (id === "laptop") yield* type();
    },
    // What it does when it watches something.
    acts: { aquarium: { chance: 0.7, close: true, run: tapGlass } },
    // What it does when somebody taps these.
    toys: { cattree: "swat", dogbed: "cuddle", ivy: "butterfly" },
    plans: {
      stretch: {
        weight: () => 0.6,
        * run() {
          yield* faceViewer(0.9);
          yield* stretchOut();
          yield* sit(between(1.5, 3));
        },
      },
      scratch: {
        weight: () => 0.4,
        * run() {
          yield* faceViewer(0.45);
          yield* scratch();
          yield* sit(between(1, 3));
        },
      },
      swat: {
        weight: () => (pet.nav.seats.has("cattree") ? 1.2 : 0),
        * run() {
          if (!(yield* climbUp({ id: "cattree" }))) return;
          yield* swat();
          // Then up to the top, to look down on everybody.
          if (Math.random() < 0.6 && pet.nav.seats.has("cattreetop")) yield* climbUp({ id: "cattreetop" });
          yield* faceViewer(0.5);
          yield* loaf(between(5, 10));
        },
      },
      cuddle: {
        weight: () => (pet.nav.seats.has("dogbed") ? 0.5 : 0),
        * run() {
          if (!(yield* climbUp({ id: "dogbed" }))) return;
          yield* knead();
          yield* faceViewer(0.5);
          yield* loaf(between(6, 12));
        },
      },
      groom: {
        weight: () => 1.1,
        * run() {
          yield* faceViewer(0.45);
          yield* groom();
          yield* sit(between(1, 3));
        },
      },
      pounce: {
        weight: () => (pet.seat ? 0 : 0.7),
        * run() {
          // Something only cats can see.
          const goal = pet.nav.stage.filter((c) => {
            const d = Math.hypot(c.x - pos.x, c.z - pos.z);
            return d > 1.1 && d < 1.6 && pet.nav.path(pos, c)?.length === 1 && pet.nav.leap(pos, point(c.x, floor(c.x, c.z), c.z)) !== null;
          });
          if (!goal.length) return;
          const { x, z } = pick(goal);
          const prey = point(x, floor(x, z), z);
          body.lookAt(prey);
          yield* body.turnTo(towards(prey));
          body.setPose("crouch", { tailWave: 1 });
          for (let t = 0; t < 1.6;) {
            t += yield;
            extra.twist += Math.sin(t * 17) * 0.08 * envelope(t, 1.6);
          }
          yield* body.jump(prey, floor, { hurry: true, arc: pet.nav.leap(pos, prey) });
          body.lookAt(null);
          body.setPose("stand", { headPitch: 0.5, headUp: -0.12 });
          for (let t = 0; t < 1.5;) {
            t += yield;
            extraPaws.frontR = [0.02, Math.max(0, Math.sin(t * 9)) * 0.1, 0.06];
          }
          yield* sit(between(2, 4));
        },
      },
      butterfly: {
        weight: () => (prey() ? 1.5 : 0),
        * run() {
          const fly = prey();
          if (!fly) return;
          // Straight across the open floor, with room for a run and a leap.
          const next = (from) => pet.nav.stage.filter((c) => {
            const d = Math.hypot(c.x - from.x, c.z - from.z);
            return d > 1.3 && d < 3 && pet.nav.path(from, c)?.length === 1;
          });
          const above = ({ x, z }, up) => point(x, floor(x, z) + up, z);
          const starts = pet.nav.stage.filter((c) => next(c).length);
          if (!starts.length) return;
          if (!(yield* walkTo(pick(starts)))) return;
          let ahead = next(pos);
          if (!ahead.length || prey() !== fly) return;
          let spot = pick(ahead);
          // It comes over from the plant, above everything that stands in between.
          body.lookAt(fly.at);
          fly.visit(above(spot, 3.2), 2.4);
          yield* body.turnTo(towards(spot));
          body.setPose("sit", { tailWave: 0.7 });
          for (let t = 0; t < 6 && Math.hypot(fly.at.x - spot.x, fly.at.z - spot.z) > 0.4;) t += yield;
          fly.visit(above(spot, 1.15));
          yield* body.hold(1.5);
          for (let round = 0, rounds = 2 + Math.floor(Math.random() * 3); round < rounds; round++) {
            // After it, and close enough for a leap.
            body.lookAt(fly.at);
            const far = Math.hypot(spot.x - pos.x, spot.z - pos.z);
            const run = far - between(0.95, 1.15);
            if (run > 0.2) {
              const k = run / far;
              const there = yield* walkTo({ x: pos.x + (spot.x - pos.x) * k, z: pos.z + (spot.z - pos.z) * k }, { speed: 1.7, look: false });
              if (!there) return;
            }
            if (prey() !== fly) return;
            const land = above(spot, 0);
            const arc = pet.nav.leap(pos, land, 0.35);
            ahead = next(spot);
            const goal = ahead.length ? pick(ahead) : spot;
            if (arc === null) {
              // No room to jump here, so it only watches.
              body.setPose("crouch", { tailWave: 1 });
              yield* body.hold(1.2);
              break;
            }
            yield* snatch(fly, land, arc, above(goal, 2));
            body.lookAt(fly.at);
            body.setPose("stand", { tailWave: 0.8 });
            yield* body.turnTo(towards(fly.at), 5);
            yield* body.hold(between(0.3, 0.9));
            if (!ahead.length) break;
            spot = goal;
            fly.visit(above(spot, 1.15));
          }
          if (Math.random() < 0.55) {
            yield* noseLanding(fly);
            return;
          }
          // Gone. It looks after it for a while.
          fly.leave();
          body.lookAt(fly.at);
          body.setPose("sit", { tailWave: 0.8 });
          yield* body.hold(2.5);
          yield* meow();
          yield* sit(between(1, 2.5));
        },
      },
      greet: {
        weight: () => 0.9,
        * run() {
          // Comes to the front and says hello.
          const front = pet.nav.stage.filter((c) => c.x + c.z > Math.max(...pet.nav.stage.map((k) => k.x + k.z)) * 0.72);
          yield* walkTo(pick(front));
          yield* faceViewer(0.2);
          body.setPose("sit", { tailWave: 0.5 });
          body.lookAt(viewer());
          yield* body.hold(1);
          yield* meow();
          yield* body.hold(0.8);
          yield* slowBlink();
          yield* body.hold(0.5);
          body.setPose("sit", { headRoll: 0.3, tailWave: 0.5 });
          yield* body.hold(1.6);
          body.setPose("sit", { tailWave: 0.4 });
          yield* sit(between(1.5, 3));
        },
      },
    },
  };
}

// A species: its body and postures, the way it moves its tail (speed of the wave,
// angle of each bone), and its manners.
export const CAT = {
  model: CAT_MODEL,
  poses: CAT_POSES,
  paws: CAT_PAWS,
  mouth: [0, 0.005, 0.37], // where it holds things, from the head bone
  walkSpeed: 0.95,
  wag: {
    hips: 0, // how much the hips swing along
    speed: (wave, walking) => (walking ? 4.2 : 2.1 + wave),
    angle: (wave, phase, i, share) => (0.05 + wave * 0.22) * Math.sin(phase - i * 0.55) * (0.3 + share),
  },
  manners,
};
