// What a pet does with its day. Every behaviour is a generator that is resumed
// once per frame; when one is over, the pet thinks of the next. What only cats or dogs
// do comes from room-cat.js and room-dog.js.
import * as THREE from "three";
import { SIGHTS } from "./room-pet-nav.js";
import { wrap } from "./room-pet-body.js";

const { clamp, smoothstep } = THREE.MathUtils;
export const VIEWER = Math.PI / 4; // the camera looks at the room from this direction
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const between = (a, b) => a + Math.random() * (b - a);
// Grows and fades again: 0 at both ends of a movement that takes `total` seconds.
export const envelope = (t, total, edge = 0.35) => clamp(Math.min(t, total - t) / edge, 0, 1);

// focus(id, target): where the moving part of an item is right now.
// species: see room-cat.js. touch(id, what): the pet does something to an item. sag(id): how far its seat gives way.
// vehicle(): the robot vacuum that it can ride, see room-vacuum.js, or null.
// treats: see room-pet-treats.js.
// prey(): the butterfly that comes over from the ivy, see room-ivy.js, or null. head: the bone.
export function createPetMind({ species, body, effects, focus, viewer, touch, sag, vehicle, prey, head, ball, treats }) {
  let nav = null;
  let seat = null; // the furniture it is on, or null on the floor
  let current = null;
  let last = "";
  let restless = false; // has to get off its place
  let pets = 0;
  let thrown = false; // somebody threw the ball
  let petted = 0;
  let treat = null; // the one that somebody gave it, until it has eaten it
  let called = false; // it has not noticed the treat yet
  let invited = null; // what somebody wants it to do
  let driven = null; // where the vehicle that it sits on was a moment ago
  let asleep = false;
  const news = [];

  const { extra, extraPaws, pos } = body;
  const towards = (p) => Math.atan2(p.x - pos.x, p.z - pos.z);
  const point = (x, y, z) => new THREE.Vector3(x, y, z);
  const floor = (x, z) => nav.floorAt(x, z);

  // ---- Getting around ------------------------------------------------------------

  // Walks around whatever is put in its way while it is walking.
  function* walkTo(goal, options) {
    if (seat) yield* climbDown(goal);
    if (seat) return false;
    for (let tries = 0; tries < 5; tries++) {
      const way = nav.path({ x: pos.x, z: pos.z }, goal);
      if (!way) return false;
      let map = nav;
      let blocked = false;
      const stop = () => {
        if (nav === map) return false;
        map = nav;
        blocked = !nav.open(way);
        return blocked;
      };
      yield* body.walk(way, { ...options, stop });
      if (!blocked) return true;
    }
    return false;
  }

  // Everything may be moved around while it is on its way, so it plans again whenever
  // the room has changed.
  function* climbUp({ id }) {
    for (let tries = 0; tries < 4; tries++) {
      const map = nav;
      const next = nav.seats.get(id);
      if (!next) return false;
      if (seat?.id === id) return true;
      if (next.via) {
        if (seat?.id !== next.via.id) {
          if (!(yield* climbUp(next.via))) return false;
          yield* body.hold(between(0.6, 1.4));
        }
        if (nav !== map) continue;
        yield* moveOver(next.step);
        if (nav !== map) continue;
        if (yield* hopTo(next, next.up)) return true;
        continue;
      }
      if (seat) {
        yield* climbDown(next);
        if (nav !== map) continue;
      }
      // The start that costs the least walking.
      const start = next.launches
        .filter((l) => l.up !== null)
        .map((l) => ({ l, cost: Math.hypot(l.x - pos.x, l.z - pos.z) + Math.abs(l.reach - 1.3) * 1.5 + l.effort + Math.random() * 0.6 }))
        .sort((a, b) => a.cost - b.cost)[0].l;
      if (!(yield* walkTo(start))) return false;
      if (nav !== map) continue;
      body.lookAt(point(start.land.x, next.y, start.land.z));
      yield* body.hold(between(0.2, 0.5));
      if (nav !== map) continue;
      if (!(yield* hopTo(next, start.up, start.land))) continue;
      yield* moveOver(next);
      return true;
    }
    return false;
  }

  // A few steps on the furniture it is on.
  function* moveOver({ x, z }) {
    if (Math.hypot(pos.x - x, pos.z - z) > 0.12) yield* body.walk([{ x, z }], { speed: 0.55 });
  }

  // Leaves its seat, unless the room has changed since the jump was planned.
  const takeOff = (map) => () => {
    if (nav !== map) return false;
    seat = null;
    return true;
  };

  // Jumps onto a seat, from the floor or from another one. at: where it lands there.
  // Returns whether it did.
  function* hopTo(next, arc, at = next) {
    const map = nav;
    const landed = () => {
      seat = next;
      touch(next.item, "land");
      if (nav === map) return;
      // Moved away while it was in the air?
      seat = nav.seats.get(next.id) || next;
      restless = Math.hypot(seat.x - next.x, seat.y - next.y, seat.z - next.z) > 0.05 || !nav.seats.has(next.id);
    };
    return yield* body.jump(point(at.x, next.y, at.z), () => next.y - sag(next.item), { arc, ready: takeOff(map), landed });
  }

  function* climbDown(goal) {
    while (seat && !restless) {
      const map = nav;
      // No need to wait until it is back at its place.
      if (seat.rides && !vehicle()?.home) {
        yield* hopOff();
        return;
      }
      if (seat.rides) vehicle().expect(3);
      if (seat.via) {
        yield* moveOver(seat);
        if (nav === map) yield* hopTo(seat.via, seat.down, seat.step);
        continue;
      }
      // Prefers the side it wants to go to.
      const exit = seat.launches
        .filter((l) => l.down !== null)
        .map((l) => ({ l, cost: Math.hypot(l.x - goal.x, l.z - goal.z) * 0.6 + l.reach + l.effort }))
        .sort((a, b) => a.cost - b.cost)[0].l;
      yield* moveOver(exit.land);
      if (nav !== map) continue;
      yield* body.jump(point(exit.x, floor(exit.x, exit.z), exit.z), floor, { arc: exit.down, ready: takeOff(map) });
    }
  }

  function* faceViewer(spread = 0.5) {
    const angle = VIEWER + between(-spread, spread);
    if (Math.abs(wrap(angle - body.heading)) > spread) {
      if (body.poseName !== "stand") body.setPose("stand");
      yield* body.turnTo(angle, 2.6);
    }
  }

  // Looks here and there for a while.
  function* lookAround(seconds) {
    for (let t = 0; t < seconds;) {
      const roll = Math.random();
      if (roll < 0.3) body.lookAt(viewer());
      else if (roll < 0.8) {
        const angle = body.heading + between(-1, 1);
        body.lookAt(point(pos.x + Math.sin(angle) * 3, pos.y + between(0.2, 1.8), pos.z + Math.cos(angle) * 3));
      } else body.lookAt(null);
      const wait = Math.min(between(0.9, 2.6), seconds - t + 0.1);
      yield* body.hold(wait);
      t += wait;
    }
    body.lookAt(null);
  }

  // ---- Small acts, done wherever it is ---------------------------------------------

  function* sit(seconds) {
    body.setPose("sit", manners.sitting());
    yield* lookAround(seconds);
  }

  function* loaf(seconds) {
    body.setPose("loaf", { tailWave: 0.12 });
    yield* lookAround(seconds * 0.6);
    // Dozes off a little.
    body.setPose("loaf", { eyes: 0.3, headPitch: 0.12 });
    yield* body.hold(seconds * 0.4);
  }

  function* yawn() {
    for (let t = 0; t < 1.6;) {
      t += yield;
      const wide = Math.sin(Math.PI * clamp(t / 1.6, 0, 1)) ** 0.7 || 0;
      extra.mouth += wide;
      extra.headPitch -= wide * 0.38;
      extra.eyes -= wide * 1.2;
      extra.earBack += wide * 0.7;
    }
  }

  function* sleep(seconds) {
    // Once around itself.
    const from = body.heading;
    body.setPose("stand", { lift: -0.04, headPitch: 0.4, headUp: -0.08 });
    for (let i = 1; i <= 3; i++) yield* body.turnTo(from + (i * Math.PI * 2) / 3, 3);
    yield* body.turnTo(VIEWER - 0.75 + between(-0.3, 0.3), 2.4);
    body.setPose("loaf", { eyes: 0.35 });
    yield* body.hold(1.2);
    body.setPose("curl");
    asleep = true;
    yield* body.hold(1.2);
    for (let t = 0, puff = 0.6; t < seconds;) {
      const dt = yield;
      t += dt;
      puff -= dt;
      manners.dream(t);
      if (puff < 0) {
        puff = 1.9;
        effects.snore();
      }
    }
    yield* wakeUp();
  }

  function* wakeUp() {
    asleep = false;
    body.setPose("curl", { eyes: 0.45, headUp: -0.18 });
    yield* body.hold(0.9);
    body.setPose("loaf", { eyes: 0.6 });
    yield* body.hold(0.7);
    yield* manners.getUp();
  }

  function* rollOver() {
    body.lookAt(null);
    body.setPose("lie", { eyes: 0.6 });
    yield* body.hold(0.7);
    body.setPose("belly", { happy: 1 });
    yield* body.hold(0.6);
    for (let t = 0, total = between(3.5, 5.5); t < total;) {
      t += yield;
      const env = envelope(t, total);
      const sway = Math.sin(t * 2.9);
      extra.roll += sway * 0.28 * env;
      extra.headRoll += sway * 0.12 * env;
      extra.bend += sway * 0.25 * env;
      FEET_IN_AIR.forEach((name, i) => { extraPaws[name] = [sway * 0.05 * env, Math.sin(t * 5.8 + i * 1.7) * 0.04 * env, 0]; });
    }
    body.setPose("lie");
    yield* body.hold(0.7);
    body.setPose("stand");
    yield* body.hold(0.4);
  }
  const FEET_IN_AIR = ["frontL", "frontR", "backL", "backR"];

  function* sniff(target) {
    if (target) body.lookAt(null);
    body.setPose("stand", { lift: -0.03, headPitch: 0.4, headUp: -0.13, headAhead: 0.07, tailWave: 0.4 });
    for (let t = 0, total = between(1.4, 2.4); t < total;) {
      t += yield;
      extra.headPitch += Math.sin(t * 13) * 0.025;
      extra.headYaw += Math.sin(t * 2.4) * 0.2;
    }
    body.setPose("stand");
    yield* body.hold(0.3);
  }

  function* slowBlink() {
    for (let t = 0; t < 1.7;) {
      t += yield;
      extra.eyes -= smoothstep(t, 0, 0.5) * (1 - smoothstep(t, 1.1, 1.7)) * 1.1;
    }
  }

  // ---- What to do next -----------------------------------------------------------

  // Not too close, so that there is something to see.
  function strollGoal() {
    const goals = nav.stage.filter((c) => Math.hypot(c.x - pos.x, c.z - pos.z) > 2);
    return pick(goals.length ? goals : nav.stage);
  }

  // A place on one of the rugs, or null.
  function rugSpot() {
    const spots = nav.stage.filter((c) => nav.floorAt(c.x, c.z) > 0);
    return spots.length ? pick(spots) : null;
  }

  const seen = (places) => {
    const open = places.filter((p) => nav.visible(p));
    return open.length ? open : places;
  };

  const softSeats = () => [...nav.seats.values()].filter((s) => s.soft && s.shown && manners.climbs(s));

  // Things that all pets do. Those of the species are added below.
  const PLANS = {
    stroll: {
      weight: () => 1.2,
      * run() {
        yield* walkTo(strollGoal());
        if (Math.random() < 0.6) yield* sniff();
        if (Math.random() < 0.6) yield* walkTo(strollGoal());
        yield* faceViewer(0.9);
        yield* sit(between(2, 5));
      },
    },
    climb: {
      weight: () => (nav.seats.size ? 1.6 : 0),
      * run() {
        const next = pick([...nav.seats.values()].filter((s) => s.shown && !s.rides && s !== seat && manners.climbs(s)));
        if (!next || !(yield* climbUp(next)) || restless) return;
        yield* manners.onSeat(seat);
        yield* faceViewer(0.6);
        yield* sit(between(2, 4));
        if (Math.random() < 0.5) yield* manners.idle();
        else yield* loaf(between(6, 12));
      },
    },
    nap: {
      weight: () => (new Date().getHours() >= 22 || new Date().getHours() < 6 ? 2.6 : 0.9),
      * run() {
        const beds = softSeats();
        if (beds.length) {
          if (!(yield* climbUp(pick(beds))) || restless) return;
          yield* manners.beforeSleep();
        } else {
          yield* walkTo(rugSpot() || strollGoal());
        }
        yield* sleep(between(22, 40));
      },
    },
    watch: {
      weight: () => (Object.keys(SIGHTS).some(nav.has) ? 1.7 : 0),
      * run() {
        const id = pick(Object.keys(SIGHTS).filter(nav.has));
        const places = nav.placesNear(id, SIGHTS[id]);
        const chairs = nav.seatsNear(id, SIGHTS[id]).filter(manners.climbs);
        if (!places.length && !chairs.length) return;
        // Some things it does more with than looking.
        const act = manners.acts[id];
        const acts = act && Math.random() < act.chance;
        const { x, z } = nav.center(id);
        const near = (p) => Math.hypot(p.x - x, p.z - z);
        const cozy = chairs.length && (!places.length || Math.random() < 0.6);
        const goal = cozy ? pick(chairs) : acts && act.close ? seen(places).sort((a, b) => near(a) - near(b))[0] : pick(seen(places));
        if (!(yield* cozy ? climbUp(goal) : walkTo(goal)) || restless) return;
        const sight = point(0, 0, 0);
        focus(id, sight);
        yield* body.turnTo(towards(sight));
        const hunting = id === "toytrain" || id === "hamster" || id === "aquarium" || id === "birdfeeder";
        const stalk = manners.stalks && hunting && !acts && Math.random() < 0.45;
        body.setPose(stalk ? "crouch" : acts || Math.random() < 0.6 ? "sit" : "loaf", { tailWave: hunting ? 0.9 : 0.3 });
        body.lookAt(sight);
        if (acts && !cozy) {
          yield* body.hold(1);
          yield* act.run(id, sight);
        }
        for (let t = 0, total = between(7, 12); t < total;) {
          const dt = yield;
          t += dt;
          focus(id, sight);
          touch(id, "watch");
          if (stalk) extra.twist += Math.sin(t * 19) * 0.07 * clamp(Math.sin(t * 1.3) * 2 - 1, 0, 1);
          if (!stalk && Math.abs(wrap(towards(sight) - body.heading)) > 1.2) break;
        }
        body.lookAt(null);
      },
    },
    roll: {
      weight: () => (seat ? 0 : 0.8),
      * run() {
        yield* walkTo(rugSpot() || strollGoal());
        yield* faceViewer(0.35);
        yield* rollOver();
        yield* sit(between(1.5, 3));
      },
    },
    ride: {
      weight: () => (nav.seats.has("vacuum") && vehicle()?.docked ? 1 : 0),
      run: ride,
    },
    chaseTail: {
      weight: () => (seat ? 0 : 0.4),
      * run() {
        // Around a small circle, nose after the tail.
        const reach = 0.42;
        const start = nav.stage.filter((c) => [0, 1, 2, 3, 4, 5].every((k) => nav.isFree(c.x + Math.cos(k * 1.05) * 0.6, c.z + Math.sin(k * 1.05) * 0.6)));
        if (!start.length) return;
        const at = start.sort((a, b) => Math.hypot(a.x - pos.x, a.z - pos.z) - Math.hypot(b.x - pos.x, b.z - pos.z))[0];
        yield* walkTo(at);
        body.setPose("stand");
        yield* body.hold(0.3);
        const a0 = body.heading - Math.PI / 2;
        const center = { x: pos.x - Math.sin(a0) * reach, z: pos.z - Math.cos(a0) * reach };
        const round = [];
        for (let i = 1; i <= 34; i++) {
          const a = a0 + i * 0.5;
          round.push({ x: center.x + Math.sin(a) * reach, z: center.z + Math.cos(a) * reach });
        }
        yield* body.walk(round, { speed: 1.35, look: false, tail: { tailSide: 2.4, tail: 0.5, headYaw: 1.0, bend: 0.8 } });
        yield* faceViewer(0.5);
        body.setPose("sit");
        // A bit dizzy.
        for (let t = 0; t < 2;) {
          t += yield;
          extra.headRoll += Math.sin(t * 5) * 0.16 * (1 - t / 2);
          extra.roll += Math.sin(t * 5 + 0.8) * 0.05 * (1 - t / 2);
        }
        yield* sit(between(1, 2.5));
      },
    },
  };

  // Someone strokes it.
  function* enjoy() {
    if (asleep) {
      // Smiles without waking up.
      body.setPose("curl", { happy: 1, headUp: -0.23 });
      effects.hearts(2);
      yield* body.hold(2.4);
      body.setPose("curl");
      for (let t = 0, puff = 1; t < 14;) {
        const dt = yield;
        t += dt;
        puff -= dt;
        if (puff < 0) {
          puff = 1.9;
          effects.snore();
        }
      }
      yield* wakeUp();
      return;
    }
    const lying = body.poseName === "loaf" || body.poseName === "lie";
    if (!lying) {
      if (body.poseName !== "sit") body.setPose("stand");
      yield* faceViewer(0.7);
      body.setPose("sit", { tailWave: 0.6 });
    }
    const pose = lying ? "loaf" : "sit";
    body.lookAt(viewer());
    yield* body.hold(0.35);
    effects.hearts(2);
    body.setPose(pose, { happy: 1, headRoll: 0.28, tailWave: 0.7 });
    for (let t = 0; t < 2.6;) {
      t += yield;
      const env = envelope(t, 2.6);
      extra.headRoll += Math.sin(t * 3.4) * 0.12 * env;
      extra.headPitch += Math.cos(t * 3.4) * 0.05 * env;
      extra.slide += Math.sin(t * 3.4) * 0.012 * env;
      extra.puff += Math.sin(t * 40) * 0.004;
    }
    body.setPose(pose, manners.pleased);
    yield* manners.speak();
    if (petted > 2 && !seat && Math.random() < 0.6) {
      petted = 0;
      yield* faceViewer(0.35);
      effects.hearts(2);
      yield* rollOver();
    }
    yield* lookAround(1.5);
  }

  function* inspect(id) {
    const places = nav.placesNear(id, { near: 0.6, far: 2.4 }, false);
    if (!places.length) return;
    const t = nav.center(id);
    const best = seen(places);
    best.sort((a, b) => Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(b.x - t.x, b.z - t.z));
    if (!(yield* walkTo(best[0]))) return;
    const thing = point(t.x, t.y + 0.4, t.z);
    body.lookAt(thing);
    yield* body.turnTo(towards(thing));
    yield* sniff(thing);
    yield* faceViewer(0.8);
    body.setPose("sit", { happy: 1, tailWave: 0.6 });
    effects.hearts(1);
    yield* body.hold(1.4);
    yield* sit(2);
  }

  // Down to the floor, wherever there is room.
  function* hopOff() {
    restless = false;
    seat = null;
    const spot = (c) => point(c.x, floor(c.x, c.z), c.z);
    const free = nav.nearest(pos.x, pos.z, (c) => {
      const d = Math.hypot(c.x - pos.x, c.z - pos.z);
      return d > 0.3 && d < 2 && nav.fits(spot(c), towards(c)) && nav.leap(pos, spot(c)) !== null;
    });
    const cell = free || nav.nearest(pos.x, pos.z);
    if (cell) yield* body.jump(point(cell.x, floor(cell.x, cell.z), cell.z), floor, { hurry: true, arc: free ? nav.leap(pos, spot(free)) : 0 });
  }

  function* getAway() {
    yield* hopOff();
    yield* sit(2);
  }

  // Gets on the robot vacuum and lets it drive.
  function* ride() {
    if (!seat?.rides) {
      const goal = nav.seats.get("vacuum");
      if (!goal || !vehicle()?.home) return;
      // The robot waits for it.
      const boarding = climbUp(goal);
      let step = boarding.next();
      while (!step.done) {
        vehicle()?.expect(1);
        step = boarding.next(yield);
      }
      if (!seat?.rides || restless) return;
      if (!vehicle()?.home) {
        restless = true;
        return;
      }
      body.setPose("sit", { tailWave: 0.5 });
      vehicle()?.expect(1);
      yield* body.hold(0.7);
      vehicle()?.expect(0);
      vehicle()?.start();
    }
    body.lookAt(null);
    yield* body.turnTo(vehicle()?.place.heading ?? body.heading, 3);
    const relaxed = Math.random() < 0.3;
    body.setPose(relaxed ? "loaf" : "sit", relaxed ? { tailWave: 0.3 } : manners.sitting());
    effects.hearts(1);
    while (seat?.rides && vehicle() && !vehicle().docked) yield* lookAround(1.5);
    yield* body.hold(0.6);
  }

  // Goes wherever the robot goes.
  function keepSeat() {
    const robot = vehicle();
    const aboard = Boolean(seat?.rides) && !body.airborne;
    robot?.ride(aboard);
    if (!aboard || !robot) {
      driven = null;
      return;
    }
    const now = robot.place;
    if (driven) {
      const turn = wrap(now.heading - driven.heading);
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      const [dx, dz] = [pos.x - driven.x, pos.z - driven.z];
      const still = !turn && now.x === driven.x && now.z === driven.z && now.y === driven.y;
      if (!still) body.carry(now.x + dx * c + dz * s, now.y, now.z + dz * c - dx * s, turn);
    }
    driven = now;
  }

  // Has its treat. If the room is changed meanwhile, it starts over.
  function* enjoyTreat() {
    if (asleep) {
      // That smell! Up at once.
      asleep = false;
      body.setPose("loaf", { eyes: 1.1 });
      yield* body.hold(0.6);
    }
    const afterwards = yield* manners.treats[treat]();
    treat = null;
    treats.clear();
    yield* manners.affection();
    if (afterwards) yield* afterwards();
    yield* sit(between(1.5, 3));
  }

  function think() {
    if (restless) return getAway();
    if (treat) return enjoyTreat();
    if (seat?.rides && vehicle() && !vehicle().docked) return ride();
    if (news.length) {
      const id = news.shift();
      if (nav.has(id)) return inspect(id);
    }
    const options = Object.entries(PLANS).filter(([name]) => name !== last).map(([name, plan]) => [name, plan.weight()]);
    let roll = Math.random() * options.reduce((sum, [, w]) => sum + w, 0);
    const [name] = options.find(([, w]) => (roll -= w) < 0) || options[0];
    last = name;
    return PLANS[name].run();
  }

  // What the species can build its own behaviour from.
  const manners = species.manners({
    body, effects, extra, extraPaws, pos, focus, viewer, touch, prey, head, ball, treats,
    get nav() { return nav; },
    get seat() { return seat; },
    towards, point, floor, walkTo, climbUp, faceViewer, lookAround, sit, loaf, yawn, sniff, slowBlink, rollOver, strollGoal, rugSpot, seen,
  });
  Object.assign(PLANS, manners.plans);

  function start(behaviour) {
    // Whatever it had in its mouth or was after.
    if (ball) {
      ball.drop(nav);
      ball.wanted = false;
    }
    treats.clear();
    prey()?.leave();
    current = behaviour;
    current.next();
  }

  return {
    get seat() { return seat; },
    get asleep() { return asleep; },
    get doing() { return last; },

    // The room was set up or rearranged.
    setNav(next) {
      nav = next;
      if (!seat) {
        if (!body.airborne) body.setGround(floor);
        if (!nav.isFree(pos.x, pos.z) || (!body.moving && !nav.fits(pos, body.heading))) restless = true;
        return;
      }
      const now = nav.seats.get(seat.id);
      if (!now) restless = true;
      else seat = now;
    },

    // First appearance: asleep somewhere cozy, about to wake up.
    settle({ awake = false } = {}) {
      restless = false;
      const beds = softSeats();
      seat = beds.find((s) => s.id === "bed") || beds[0] || null;
      const cell = seat || nav.nearest(nav.cells.length ? 5.5 : 0, 5) || { x: 1, z: 1 };
      const y = seat ? seat.y : floor(cell.x, cell.z);
      body.setPose("curl");
      asleep = true;
      body.place(cell.x, y, cell.z, VIEWER - 0.75, seat ? () => y : floor);
      if (awake) return;
      start((function* () {
        for (let i = 0; i < 2; i++) {
          yield* body.hold(1.6);
          effects.snore();
        }
        yield* body.hold(1.4);
        yield* wakeUp();
        yield* faceViewer(0.4);
        body.setPose("sit", { tailWave: 0.5 });
        body.lookAt(viewer());
        yield* body.hold(0.9);
        yield* manners.speak();
        yield* sit(2);
      })());
    },

    // A newly bought pet hops in over the front step.
    arrive(size) {
      restless = false;
      seat = null;
      asleep = false;
      const inside = nav.nearest(3, size - 0.8) || pick(nav.cells);
      body.setPose("sit");
      body.place(3, -0.8, size + 0.9, Math.PI, () => -0.8);
      start((function* () {
        body.lookAt(point(3, 0.8, size - 3));
        yield* body.hold(1.4);
        yield* body.jump(point(inside.x, floor(inside.x, inside.z), inside.z), floor);
        yield* faceViewer(0.3);
        body.setPose("sit", { happy: 1, tailWave: 0.7 });
        effects.hearts(2);
        yield* body.hold(1.8);
        body.setPose("sit");
        yield* manners.speak();
        yield* sit(2);
      })());
    },

    // Its seat was moved while it was about to walk or jump off.
    startOver() {
      body.halt();
      start(sit(2));
    },
    pet() { pets++; },
    throwBall() { thrown = !treat; },
    get treated() { return treat !== null; },
    give(id) {
      treat = id;
      called = true;
    },
    // Somebody tapped an item that it may like. Returns whether it comes.
    invite(id) {
      const name = id === "vacuum" ? "ride" : manners.toys[id];
      if (!name || !nav || asleep || restless || treat || body.airborne || seat?.rides || last === name || !(id === "ivy" ? prey() : nav.seats.has(id))) return false;
      invited = name;
      return true;
    },
    notice(id) { news.push(id); },
    // For tests and pictures.
    perform(name) {
      last = name;
      start(PLANS[name].run());
    },

    update(dt) {
      keepSeat();
      if (pets && treat) {
        // Nothing gets between a pet and its treat.
        pets = 0;
        effects.hearts(1);
      }
      if (called && !body.airborne && !restless) {
        called = false;
        thrown = false;
        invited = null;
        body.halt();
        start(enjoyTreat());
      } else if (pets && !body.airborne) {
        petted++;
        pets = 0;
        body.halt();
        start(enjoy());
      } else if (thrown && !body.airborne) {
        thrown = false;
        body.halt();
        asleep = false;
        last = "fetch";
        start(ball.toss(nav) ? manners.fetch(true) : sit(2));
      } else if (invited && !body.airborne) {
        body.halt();
        this.perform(invited);
        invited = null;
      } else if (restless && !body.airborne) {
        body.halt();
        asleep = false;
        start(getAway());
      }
      // Whatever it does there, it leans on the keys.
      if (seat?.id === "laptop") touch("laptop", "lean");
      if (!current || current.next(dt).done) {
        asleep = false;
        body.lookAt(null);
        start(think());
      }
    },
  };
}
