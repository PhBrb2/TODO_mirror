// The cat's body: one seamless furry skin over a set of bones, plus its face.
// Modelled standing, facing +z. room-pet-rig.js bends it.
import * as THREE from "three";
import { ellipsoid, sdf, tube } from "./room-geometry.js";
import { FACE_LIFT, TAIL_BONES, buildFur, buildPart, buildSkin, createJoints, legParts, mixColor, smoothMax, step } from "./room-pet-model.js";

const COLOR = {
  fur: 0xf2a044,
  furLight: 0xf9c27c,
  stripe: 0xd5742a,
  white: 0xfff7ec,
  pink: 0xf6a9a0,
  nose: 0xe9857a,
  ink: 0x3a2320,
  mouth: 0xb8505a,
};

const TAIL = { from: [0, 0.56, -0.44], step: 0.118 };
const JOINTS = createJoints(TAIL);

function ear(s) {
  // A flattened cone with a hollow front.
  const cone = sdf.capsule([s * 0.2, 1.06, 0], [s * 0.285, 1.33, 0], 0.142, 0.028);
  const hollow = sdf.ellipsoid([s * 0.235, 1.15, 0.095], [0.08, 0.135, 0.06]);
  return (x, y, z) => smoothMax(cone(x, y, (z - 0.4) * 1.45) * 0.85, -hollow(x, y, z - 0.4), 0.03);
}

function parts() {
  const p = legParts(JOINTS);
  const add = (bone, group, shape) => p.push({ bone, group, shape });
  add("hips", "torso", sdf.ellipsoid([0, 0.455, -0.28], [0.228, 0.222, 0.235]));
  add("belly", "torso", sdf.ellipsoid([0, 0.445, -0.06], [0.222, 0.212, 0.24]));
  add("chest", "torso", sdf.ellipsoid([0, 0.47, 0.17], [0.208, 0.222, 0.205]));
  add("neck", "torso", sdf.capsule([0, 0.54, 0.2], [0, 0.68, 0.3], 0.185));
  add("head", "head", sdf.ellipsoid([0, 0.91, 0.42], [0.355, 0.295, 0.285]));
  for (const s of [-1, 1]) {
    add("head", "head", sdf.ellipsoid([s * 0.17, 0.82, 0.48], [0.185, 0.145, 0.18]));
    add("head", "head", sdf.ellipsoid([s * 0.052, 0.805, 0.675], [0.078, 0.06, 0.065]));
  }
  // Fluffy cheeks and a ruff on the chest.
  for (const s of [-1, 1]) add("head", "head", sdf.capsule([s * 0.24, 0.84, 0.44], [s * 0.335, 0.785, 0.42], 0.11, 0.05));
  add("chest", "torso", sdf.ellipsoid([0, 0.55, 0.3], [0.15, 0.14, 0.1]));
  add("head", "head", sdf.ellipsoid([0, 0.765, 0.65], [0.07, 0.045, 0.06]));
  for (const [side, s] of [["L", 1], ["R", -1]]) {
    add(`ear${side}`, `ear${side}`, ear(s));
  }
  for (let i = 0; i < TAIL_BONES; i++) {
    const from = JOINTS[`tail${i}`];
    const to = JOINTS[`tail${i + 1}`] || [from[0], from[1] + 0.06, from[2]];
    const r = 0.062 + 0.034 * Math.sin(Math.min(1, (i + 0.6) / TAIL_BONES) * Math.PI * 0.8);
    add(`tail${i}`, "tail", sdf.capsule(from, to, r));
  }
  return p;
}

function coat(groups) {
  return (x, y, z, n) => {
    const side = Math.abs(x);
    const { stripe, fur, white, furLight, pink } = COLOR;
    const ears = Math.min(groups.earL(x, y, z), groups.earR(x, y, z));
    if (groups.tail(x, y, z) < 0.012 && z < -0.4 && y > 0.64) {
      const t = (y - TAIL.from[1]) / (TAIL.step * TAIL_BONES);
      return mixColor(mixColor(fur, stripe, step(0.35, 0.6, Math.sin(t * 27))), white, step(0.8, 0.84, t));
    }
    if (groups.head(x, y, z) < 0.02 || ears < 0.01) {
      if (ears < 0.012 && y > 1.13) {
        const inside = step(0.35, 0.65, n.z) * step(0.115, 0.085, Math.abs(side - 0.235 - (y - 1.15) * 0.2));
        return mixColor(fur, pink, inside * step(1.32, 1.26, y));
      }
      // White muzzle that narrows to a blaze between the eyes.
      const blaze = y < 0.86 ? 0.2 - Math.max(0, y - 0.79) * 1.9 : Math.max(0.012, 0.067 - (y - 0.86) * 0.33);
      const mask = z > 0.42 ? step(blaze + 0.018, blaze - 0.018, side) * step(1.05, 1.0, y) : 0;
      const chin = step(0.76, 0.72, y) * step(0.3, 0.45, z);
      // Three stripes on the forehead and two on each cheek.
      const middle = step(0.03, 0.018, side) * step(1.03, 1.07, y) * step(-0.05, 0.1, z);
      const next = step(0.026, 0.014, Math.abs(side - 0.1)) * step(1.06, 1.1, y) * step(0.1, 0.2, z);
      const cheeks = step(0.27, 0.3, side) * step(0.45, 0.75, Math.sin((y - 0.05 * side) * 58)) * step(0.72, 0.76, y) * step(0.98, 0.95, y);
      const base = mixColor(fur, stripe, Math.max(middle, next, cheeks));
      return mixColor(base, white, Math.max(mask, chin));
    }
    const paw = y < 0.3 ? step(0.15, 0.125, y) : 0;
    const bib = step(0.12, 0.24, z) * step(0.6, 0.5, y + side * 0.9 - (z - 0.2) * 0.5);
    const belly = step(0.31, 0.26, y) * step(0.16, 0.12, side);
    const bands = step(0.3, 0.62, Math.sin(z * 31 + side * 3 + 0.6)) * step(0.36, 0.48, y) * step(0.3, 0.2, z);
    const legs = y < 0.36 && side > 0.05 ? step(0.55, 0.8, Math.sin(y * 62)) * step(0.17, 0.2, y) * 0.8 : 0;
    const spine = step(0.05, 0.03, side) * step(0.6, 0.64, y) * step(0.2, 0.1, z);
    const base = mixColor(mixColor(fur, furLight, step(0.42, 0.28, y) * 0.5), stripe, Math.max(bands, legs, spine));
    return mixColor(base, white, Math.max(paw, bib, belly));
  };
}

// How long the fur is: short in the face and on the paws, long on cheeks, chest and tail.
function furLength(groups, x, y, z) {
  const side = Math.abs(x);
  if (groups.tail(x, y, z) < 0.02 && y > 0.6 && z < -0.4) return 0.042 + 0.016 * step(0.6, 0.9, y);
  if (Math.min(groups.earL(x, y, z), groups.earR(x, y, z)) < 0.012 && y > 1.13) return 0.012;
  if (groups.head(x, y, z) < 0.03) {
    const face = step(0.52, 0.62, z) * step(0.3, 0.22, side) * step(1.02, 0.94, y);
    const cheek = step(0.24, 0.33, side) * step(0.92, 0.82, y);
    return THREE.MathUtils.lerp(0.026 + 0.018 * cheek, 0.005, face);
  }
  const legs = step(0.3, 0.16, y);
  const ruff = step(0.18, 0.3, z) * step(0.4, 0.48, y);
  return THREE.MathUtils.lerp(0.036 + 0.018 * ruff, 0.011, legs);
}

const EYE = { x: 0.158, y: 0.905 };

// Meshes of the face, in head space. Eyes and mouth are apart, so they can move.
function buildFace(face) {
  const [hx, hy, hz] = JOINTS.head;
  // Curve that lies on the face.
  const line = (points, radius, lift = 0.004) =>
    tube(points.map(([x, y]) => [x - hx, y - hy, face(x, y).z + lift + FACE_LIFT - hz]), radius, { segments: 14, sides: 6 });

  const eyes = [1, -1].map((s) => {
    const spot = face(s * EYE.x, EYE.y);
    const arc = (bend) => buildPart((b) => {
      const w = 0.062;
      b.add(line([[-w, 0], [-w * 0.5, bend * 0.75], [0, bend], [w * 0.5, bend * 0.75], [w, 0]].map(([x, y]) => [s * EYE.x + x, EYE.y - 0.01 + y]), 0.0125), COLOR.ink, { rough: 0.6 });
    });
    return {
      at: [s * EYE.x - hx, EYE.y - hy, spot.z + FACE_LIFT - hz],
      rot: [spot.pitch * 0.6, spot.yaw * 0.75, 0],
      open: buildPart((b) => {
        b.add(ellipsoid(0.066, 0.083, 0.03, 26, { exact: true }), COLOR.ink, {
          rough: 0.18,
          // A warm shimmer in the lower half.
          paint: (x, y) => mixColor(COLOR.ink, 0x9a5a2c, step(0.0, -0.075, y) * 0.75),
        });
        b.add(ellipsoid(0.021, 0.025, 0.008, 12, { exact: true }), 0xffffff, { at: [0.021, 0.032, 0.026], glow: 0.9, rough: 0.3 });
        b.add(ellipsoid(0.0105, 0.012, 0.006, 10, { exact: true }), 0xffffff, { at: [-0.024, -0.03, 0.0265], glow: 0.7, rough: 0.3 });
      }),
      closed: arc(-0.028),
      happy: arc(0.036),
    };
  });

  const still = buildPart((b) => {
    const noseAt = face(0, 0.838);
    b.add(ellipsoid(0.034, 0.023, 0.022, 14, { exact: true }), COLOR.nose, {
      at: [0, 0.842 - hy, noseAt.z - hz + 0.004 + FACE_LIFT], rough: 0.35,
      paint: (x, y) => (y > 0.008 ? 0xf2a097 : null),
    });
    for (const s of [-1, 1]) {
      b.add(line([[0, 0.815], [s * 0.012, 0.793], [s * 0.038, 0.783], [s * 0.064, 0.795]], 0.0072), COLOR.ink, { rough: 0.7 });
      const cheek = face(s * 0.245, 0.815);
      b.add(ellipsoid(0.05, 0.029, 0.01, 14, { exact: true }), 0xf9a58c, { at: [s * 0.245, 0.815 - hy, cheek.z - hz + FACE_LIFT], rot: [cheek.pitch, cheek.yaw, 0], rough: 1 });
      for (const [y, rise] of [[0.822, 0.035], [0.795, -0.015]]) {
        const from = face(s * 0.115, y);
        b.add(tube([[s * 0.115, y - hy, from.z - hz], [s * 0.26, y + rise * 0.7 - hy, from.z - hz + 0.025], [s * 0.41, y + rise - hy, from.z - hz - 0.04]], 0.0042, { segments: 8, sides: 5 }), COLOR.white, { rough: 0.6 });
      }
    }
  });

  const lip = face(0, 0.775);
  const mouth = buildPart((b) => {
    b.add(ellipsoid(0.045, 0.045, 0.02, 18, { exact: true }), COLOR.mouth, { rough: 0.7 });
    b.add(ellipsoid(0.03, 0.024, 0.018, 14, { exact: true }), 0xf58f94, { at: [0, -0.018, 0.008], rough: 0.5 });
  });
  // Shown while the cat licks itself.
  const tongue = buildPart((b) => b.add(ellipsoid(0.026, 0.034, 0.014, 14, { exact: true }), 0xf58f94, { at: [0, -0.02, 0], rough: 0.45 }));
  const mouthAt = [0, 0.782 - hy, lip.z - hz + 0.004 + FACE_LIFT];
  return { eyes, still, mouth, tongue, mouthAt };
}

let cached = null;

function geometry() {
  if (!cached) {
    const { geometry: skin, face } = buildSkin({ parts: parts(), coat, furLength, color: COLOR.fur, box: [17, -0.68, 1.62, 0.8] });
    cached = { skin, fur: buildFur(skin), face: buildFace(face) };
  }
  return cached;
}

// Which way an ear points; side: 1 for the left one, -1 for the right one.
function earTurn(pose, ear, side) {
  const { earBack, earOut } = pose;
  const twitch = pose[`${ear}Twitch`];
  return [-earBack * 0.5 - twitch * 0.3, side * (earOut * 0.7 + earBack * 0.7 + twitch * 0.5), -side * (earBack * 0.45 + earOut * 0.3)];
}

export const CAT_MODEL = { joints: JOINTS, geometry, earTurn };
