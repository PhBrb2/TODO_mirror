// The fourth collection of items comes to life: the claw machine, the games, the
// lights of the Christmas tree. Works like room-animations-playful.js.
import * as THREE from "three";
import { dot, glass, part, stopwatch } from "./room-animation-parts.js";
import { roundedBox } from "./room-geometry.js";
import {
  CLAW, HOOP, PINBALL, basketballBall, christmasLights, clawCable, clawCarriage, clawFinger, clawHub, clawPrize, pinballBall, pinballFlipper,
} from "./room-models-lounge.js";

const TAU = Math.PI * 2;
const { clamp, lerp, smoothstep } = THREE.MathUtils;
const tappable = (update, tap) => Object.assign(update, { tap });

// Wanders about above the prizes. A tap sends the claw down for one, which it
// carries to the hatch.
function clawMachine({ body, material }) {
  glass(body, roundedBox(1.5, 1.42, 1.38, 0.04), [0, 1.3, 0]);
  const carriage = part(body, material, clawCarriage, CLAW.home);
  const swing = new THREE.Group();
  carriage.add(swing);
  const cable = part(swing, material, clawCable);
  const hub = part(swing, material, clawHub);
  const fingers = [0, 1, 2].map((i) => {
    const hinge = new THREE.Group();
    hinge.rotation.y = (i / 3) * TAU + 0.5;
    hub.add(hinge);
    const finger = part(hinge, material, clawFinger, [0, 0, 0.06]);
    return finger;
  });
  const prize = part(hub, material, clawPrize, [0, -0.3, 0]);
  const lap = stopwatch();
  let age = Infinity;
  let from = [0, 0];
  const [x0, y0, z0] = CLAW.home;
  return tappable((time) => {
    age += lap(time);
    // Down, grab, up, over to the hatch, let go, and back.
    const down = smoothstep(age, 0.3, 1.5) - smoothstep(age, 2.0, 3.2);
    const closed = smoothstep(age, 1.5, 1.9) - smoothstep(age, 4.5, 4.75);
    const over = smoothstep(age, 3.2, 4.3) - smoothstep(age, 5.4, 6.6);
    const busy = age < 6.6;
    const roam = [Math.sin(time * 0.37) * 0.24, Math.sin(time * 0.53 + 1) * 0.2];
    if (!busy) from = roam;
    // It meets its old path again when it is done.
    const back = smoothstep(age, 5.4, 6.6);
    const x = lerp(lerp(from[0], roam[0], back), -0.42, over);
    const z = lerp(lerp(from[1], roam[1], back), 0.3, over);
    carriage.position.set(0, y0, z0 + z - 0.1);
    swing.position.x = x0 + x - 0.1;
    swing.rotation.z = 0.05 * Math.sin(time * 2.1) * (1 - down);
    const length = CLAW.cable + down * CLAW.drop * 0.62;
    cable.scale.y = length;
    hub.position.y = -length;
    for (const finger of fingers) finger.rotation.x = -0.28 + closed * 0.4;
    const fall = clamp((age - 4.6) / 0.5, 0, 1);
    prize.visible = age > 1.7 && age < 5.1;
    prize.position.y = -0.3 - fall * fall * 0.85;
  }, () => { if (age > 6.6) age = 0; });
}

// The way of the ball: shot up the lane, around the arch, off the bumpers and down to
// a flipper. [seconds, x, z]
const BALL_PATH = [
  [0, 0.56, 0.86], [0.35, 0.56, -0.4], [0.5, 0.38, -0.86], [0.62, 0, -0.94], [0.8, -0.44, -0.72], [1.0, -0.34, -0.3], [1.2, 0.02, -0.38], [1.4, -0.02, -0.7],
  [1.6, 0.32, -0.62], [1.85, 0.34, -0.2], [2.1, 0.08, -0.18], [2.4, 0.3, 0.2], [2.8, 0.1, 0.8],
  [3.15, -0.3, 0.12], [3.4, -0.24, -0.12], [3.65, -0.44, 0.2], [4.0, -0.26, 0.78],
  [4.3, 0.12, 0.05], [4.5, 0.08, -0.12], [4.8, 0.3, 0.3], [5.3, -0.02, 0.82], [5.7, -0.08, 1.06],
];
const HITS = [[1.1, 0], [1.3, 2], [1.5, 1], [2.1, 2], [3.4, 2], [4.5, 2]];
const FLIPS = [[2.8, 1], [4.0, -1]];

function pinball({ body, material, halo }) {
  const field = new THREE.Group();
  field.position.set(...PINBALL.field.at);
  field.rotation.set(...PINBALL.field.rot);
  body.add(field);
  const ball = part(field, material, pinballBall, [0.56, 0.07, 0.86]);
  const flippers = PINBALL.flippers.map(([x, y, z, side]) => ({ side, mesh: part(field, material, pinballFlipper(side), [x, y, z]) }));
  const lamps = PINBALL.bumpers.map(([x, z]) => {
    const lamp = dot(field, halo, 0xffc46a);
    lamp.position.set(x, 0.26, z);
    return lamp;
  });
  const lap = stopwatch();
  const end = BALL_PATH[BALL_PATH.length - 1][0];
  let age = Infinity;
  return tappable((time) => {
    age += lap(time);
    const playing = age < end;
    // Waits in the lane; during a game it follows its path.
    let [x, z] = [0.56, 0.86];
    if (playing) {
      const i = BALL_PATH.findIndex(([t]) => t > age);
      const [a, b] = [BALL_PATH[i - 1], BALL_PATH[i]];
      const t = (age - a[0]) / (b[0] - a[0]);
      x = lerp(a[1], b[1], t);
      z = lerp(a[2], b[2], t);
    }
    ball.visible = !playing || z < 0.98;
    ball.position.set(x, 0.07, z);
    lamps.forEach((lamp, i) => {
      // The lamps take turns until somebody plays, then they flash when they are hit.
      const idle = 0.12 + 0.4 * Math.max(0, Math.sin(time * 2.2 - i * 2.1)) ** 3;
      const flash = Math.max(0, ...HITS.filter(([, n]) => n === i).map(([t]) => (age >= t ? 1 - (age - t) * 4 : 0)));
      lamp.material.opacity = playing ? 0.1 + flash * 0.9 : idle;
      lamp.scale.setScalar(0.42 + (playing ? flash * 0.4 : 0));
    });
    for (const { side, mesh } of flippers) {
      const kick = Math.max(0, ...FLIPS.filter(([, s]) => s === side).map(([t]) => 1 - Math.abs(age - t) * 7));
      mesh.rotation.y = side * (0.42 - kick * 0.95);
    }
  }, () => { if (age > end) age = 0; });
}

// A tap throws a ball, which rolls back to its place.
function basketball({ body, material }) {
  const ball = part(body, material, basketballBall, HOOP.start);
  const lap = stopwatch();
  const [x1, y1, z1] = HOOP.at;
  const [x0, y0, z0] = HOOP.start;
  const flight = 0.95;
  const bed = (z) => 1.03 - (z - 0.03) * 0.174;
  let age = Infinity;
  return tappable((time) => {
    age += lap(time);
    if (age < flight) {
      const t = age / flight;
      ball.position.set(lerp(x0, x1, t), lerp(y0, y1 + 0.1, t) + Math.sin(t * Math.PI) * 0.85, lerp(z0, z1, t));
    } else if (age < 4) {
      // Through the net, one bounce, and down the ramp.
      const t = age - flight;
      const drop = y1 + 0.1 - 1.4 * t - 3.4 * t * t;
      const z = lerp(z1, z0, smoothstep(t, 0.5, 2.6));
      const hop = t > 0.52 ? Math.abs(Math.sin((t - 0.52) * 6)) * 0.28 * Math.exp(-(t - 0.52) * 3) : 0;
      ball.position.set(x1, Math.max(drop, bed(z) + hop), z);
    } else ball.position.set(x0, bed(z0), z0);
    ball.rotation.x = age < 4 ? -age * 4 : -16;
  }, () => { if (age > 4) age = 0; });
}

// Two thirds of the lights go on and off slowly, in turns.
function christmasTree({ body, material }) {
  const sets = [1, 2].map((first) => part(body, material, christmasLights(first)));
  let shimmer = 0;
  const lap = stopwatch();
  return tappable((time) => {
    shimmer = Math.max(0, shimmer - lap(time));
    const pace = shimmer > 0 ? 7 : 1.1;
    sets.forEach((set, i) => { set.visible = Math.sin(time * pace + i * Math.PI) > -0.35; });
  }, () => { shimmer = 4; });
}

export const LOUNGE_ANIMATIONS = { clawmachine: clawMachine, pinball, basketball, christmastree: christmasTree };
