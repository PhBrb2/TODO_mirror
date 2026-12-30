// The dog's body: a puppy with hanging ears, a brown saddle and a blue collar.
// Modelled standing, facing +z. room-pet-rig.js bends it.
import * as THREE from "three";
import { ellipsoid, sdf, torus, tube } from "./room-geometry.js";
import { FACE_LIFT, TAIL_BONES, buildFur, buildPart, buildSkin, createJoints, legParts, mixColor, step } from "./room-pet-model.js";

const COLOR = {
  cream: 0xfff1dd,
  brown: 0x8a5a3c,
  ear: 0x6b4029,
  tan: 0xd39a5e,
  nose: 0x33211f,
  ink: 0x33211f,
  mouth: 0xa8434d,
  tongue: 0xf58f94,
  blush: 0xf7a994,
  collar: 0x3f8fd6,
  tag: 0xffc94a,
};

const TAIL = { from: [0, 0.57, -0.44], step: 0.066 };
const EAR_TOP = { x: 0.275, y: 1.08, z: 0.37 };
const JOINTS = createJoints(TAIL, {
  earL: [EAR_TOP.x, EAR_TOP.y, EAR_TOP.z],
  earR: [-EAR_TOP.x, EAR_TOP.y, EAR_TOP.z],
});

const COLLAR = { at: [0, 0.615, 0.26], tilt: 0.5 };

// A flat lobe that hangs down and leans outwards, away from the cheek.
function ear(s) {
  const FLAT = 2.3;
  const lobe = sdf.capsule([0, EAR_TOP.y - 0.05, 0], [0, 0.79, 0.03], 0.075, 0.128);
  return (x, y, z) => lobe((x * s - EAR_TOP.x + 0.02 - Math.max(0, EAR_TOP.y - y) * 0.58) * FLAT, y, z - EAR_TOP.z) / (FLAT * 0.72);
}

function parts() {
  const p = legParts(JOINTS);
  const add = (bone, group, shape) => p.push({ bone, group, shape });
  add("hips", "torso", sdf.ellipsoid([0, 0.46, -0.27], [0.215, 0.212, 0.225]));
  add("belly", "torso", sdf.ellipsoid([0, 0.45, -0.06], [0.212, 0.205, 0.24]));
  add("chest", "torso", sdf.ellipsoid([0, 0.475, 0.17], [0.215, 0.23, 0.21]));
  add("neck", "torso", sdf.capsule([0, 0.54, 0.2], [0, 0.68, 0.3], 0.18));
  add("chest", "torso", sdf.ellipsoid([0, 0.52, 0.31], [0.14, 0.14, 0.09]));
  // A high, round forehead, full cheeks and a short, blunt muzzle.
  add("head", "head", sdf.ellipsoid([0, 0.935, 0.4], [0.315, 0.285, 0.28]));
  for (const s of [-1, 1]) {
    add("head", "head", sdf.ellipsoid([s * 0.14, 0.82, 0.47], [0.175, 0.14, 0.17]));
    // The lips hang a little at the sides.
    add("head", "head", sdf.ellipsoid([s * 0.062, 0.795, 0.7], [0.078, 0.07, 0.085]));
  }
  add("head", "head", sdf.capsule([0, 0.84, 0.56], [0, 0.835, 0.725], 0.098, 0.078));
  add("head", "head", sdf.ellipsoid([0, 0.745, 0.655], [0.075, 0.045, 0.085]));
  for (const [side, s] of [["L", 1], ["R", -1]]) add(`ear${side}`, `ear${side}`, ear(s));
  for (let i = 0; i < TAIL_BONES; i++) {
    const from = JOINTS[`tail${i}`];
    const to = JOINTS[`tail${i + 1}`] || [from[0], from[1] + 0.05, from[2]];
    add(`tail${i}`, "tail", sdf.capsule(from, to, 0.054 + 0.022 * Math.sin(Math.min(1, (i + 0.4) / TAIL_BONES) * Math.PI)));
  }
  return p;
}

function coat(groups) {
  return (x, y, z) => {
    const side = Math.abs(x);
    const { cream, brown, tan } = COLOR;
    if (groups.tail(x, y, z) < 0.012 && z < -0.4 && y > 0.64) {
      return mixColor(brown, cream, step(0.62, 0.7, (y - TAIL.from[1]) / (TAIL.step * TAIL_BONES)));
    }
    if (Math.min(groups.earL(x, y, z), groups.earR(x, y, z)) < 0.012) return mixColor(COLOR.ear, brown, step(0.98, 1.1, y));
    if (groups.head(x, y, z) < 0.02) {
      // Cream muzzle and a blaze that runs up between the eyes, brown everywhere else.
      const blaze = y < 0.87 ? 0.215 - Math.max(0, y - 0.8) * 1.5 : 0.05 + Math.max(0, y - 1.05) * 0.16;
      const front = Math.max(step(blaze + 0.022, blaze - 0.018, side) * step(0.3, 0.42, z), step(0.765, 0.73, y));
      const brow = step(0.043, 0.03, Math.hypot(side - 0.135, (y - 1.045) * 1.25)) * step(0.4, 0.5, z);
      const cheek = step(0.86, 0.8, y) * step(0.3, 0.4, z) * 0.75;
      return mixColor(mixColor(brown, tan, Math.max(brow, cheek)), cream, front);
    }
    // A saddle with a wavy edge, and one spot on the thigh.
    const edge = 0.45 + 0.035 * Math.sin(z * 17 + x * 4) + 0.03 * Math.sin(z * 31 + 1);
    const saddle = step(edge - 0.02, edge + 0.02, y) * step(0.2, 0.13, z) * step(-0.56, -0.5, z);
    const spot = step(0.1, 0.075, Math.hypot(z + 0.27, (y - 0.33) * 0.9)) * step(0.05, 0.1, x);
    const nape = step(0.6, 0.66, y) * step(0.27, 0.19, z);
    return mixColor(cream, brown, Math.max(saddle, spot, nape));
  };
}

// Short in the face and on the paws, long on ears, chest and tail, none under the collar.
function furLength(groups, x, y, z) {
  const side = Math.abs(x);
  const { at: [, cy, cz], tilt } = COLLAR;
  const above = (y - cy) * Math.cos(tilt) + (z - cz) * Math.sin(tilt);
  if (Math.abs(above) < 0.045 && Math.hypot(side, z - cz) < 0.26 && groups.torso(x, y, z) < 0.03) return 0.004;
  if (groups.tail(x, y, z) < 0.02 && y > 0.6 && z < -0.4) return 0.046 + 0.014 * step(0.65, 0.85, y);
  if (Math.min(groups.earL(x, y, z), groups.earR(x, y, z)) < 0.012) return 0.022 + 0.026 * step(1.0, 0.8, y);
  if (groups.head(x, y, z) < 0.03) {
    const face = Math.max(step(0.5, 0.6, z) * step(0.3, 0.22, side) * step(1.06, 0.98, y), step(0.6, 0.66, z));
    return THREE.MathUtils.lerp(0.03, 0.005, face);
  }
  const legs = step(0.3, 0.16, y);
  const ruff = step(0.18, 0.3, z) * step(0.36, 0.46, y) * step(0.62, 0.56, y);
  return THREE.MathUtils.lerp(0.032 + 0.022 * ruff, 0.011, legs);
}

const EYE = { x: 0.142, y: 0.955 };

// Meshes of the face, in head space. Eyes and mouth are apart, so they can move.
function buildFace(face) {
  const [hx, hy, hz] = JOINTS.head;
  // Curve that lies on the face.
  const line = (points, radius) =>
    tube(points.map(([x, y]) => [x - hx, y - hy, face(x, y).z + 0.004 + FACE_LIFT - hz]), radius, { segments: 14, sides: 6 });

  const eyes = [1, -1].map((s) => {
    const spot = face(s * EYE.x, EYE.y);
    const arc = (bend) => buildPart((b) => {
      const w = 0.058;
      b.add(line([[-w, 0], [-w * 0.5, bend * 0.75], [0, bend], [w * 0.5, bend * 0.75], [w, 0]].map(([x, y]) => [s * EYE.x + x, EYE.y - 0.01 + y]), 0.0125), COLOR.ink, { rough: 0.6 });
    });
    return {
      at: [s * EYE.x - hx, EYE.y - hy, spot.z + FACE_LIFT - hz],
      rot: [spot.pitch * 0.6, spot.yaw * 0.75, 0],
      open: buildPart((b) => {
        b.add(ellipsoid(0.061, 0.072, 0.03, 26, { exact: true }), COLOR.ink, {
          rough: 0.18,
          paint: (x, y) => mixColor(COLOR.ink, 0x7d4a2a, step(0.0, -0.065, y) * 0.75),
        });
        b.add(ellipsoid(0.02, 0.023, 0.008, 12, { exact: true }), 0xffffff, { at: [0.019, 0.028, 0.026], glow: 0.9, rough: 0.3 });
        b.add(ellipsoid(0.01, 0.0115, 0.006, 10, { exact: true }), 0xffffff, { at: [-0.022, -0.026, 0.0265], glow: 0.7, rough: 0.3 });
      }),
      closed: arc(-0.028),
      happy: arc(0.036),
    };
  });

  const still = buildPart((b) => {
    const noseAt = face(0, 0.862);
    b.add(ellipsoid(0.056, 0.039, 0.038, 18, { exact: true }), COLOR.nose, {
      at: [0, 0.868 - hy, noseAt.z - hz - 0.004], rough: 0.25,
      paint: (x, y, z) => (y > 0.016 && z > 0 ? 0x5c4140 : null),
    });
    b.add(line([[0, 0.835], [0, 0.815], [0, 0.795]], 0.006), COLOR.ink, { rough: 0.7 });
    for (const s of [-1, 1]) {
      b.add(line([[0, 0.795], [s * 0.025, 0.777], [s * 0.06, 0.772], [s * 0.098, 0.79]], 0.0075), COLOR.ink, { rough: 0.7 });
      const cheek = face(s * 0.22, 0.85);
      b.add(ellipsoid(0.044, 0.026, 0.01, 14, { exact: true }), COLOR.blush, { at: [s * 0.22, 0.85 - hy, cheek.z - hz + FACE_LIFT], rot: [cheek.pitch, cheek.yaw, 0], rough: 1 });
    }
  });

  const lip = face(0, 0.765);
  const mouth = buildPart((b) => {
    b.add(ellipsoid(0.055, 0.05, 0.022, 18, { exact: true }), COLOR.mouth, { rough: 0.7 });
    b.add(ellipsoid(0.036, 0.026, 0.02, 14, { exact: true }), COLOR.tongue, { at: [0, -0.02, 0.008], rough: 0.5 });
  });
  // Hangs out of its mouth while it pants.
  const tongue = buildPart((b) => {
    b.add(ellipsoid(0.036, 0.062, 0.014, 16, { exact: true }), COLOR.tongue, {
      at: [0, -0.05, 0.016], rough: 0.4, paint: (x, y) => (Math.abs(x) < 0.006 && y < 0.03 ? 0xe0757c : null),
    });
  });
  const mouthAt = [0, 0.772 - hy, lip.z - hz + 0.002 + FACE_LIFT];
  return { eyes, still, mouth, tongue, mouthAt };
}

// A band around the neck with a golden tag at the front.
function buildCollar() {
  return buildPart((b) => {
    b.add(torus(0.213, 0.031, { segments: 40 }), COLOR.collar, { at: [0, 0, 0], rot: [Math.PI / 2, 0, 0], rough: 0.55 });
    b.add(ellipsoid(0.042, 0.046, 0.013, 18, { exact: true }), COLOR.tag, { at: [0, -0.066, 0.235], rot: [0.15, 0, 0], rough: 0.3 });
  });
}

let cached = null;

function geometry() {
  if (!cached) {
    const { geometry: skin, face } = buildSkin({ parts: parts(), coat, furLength, color: COLOR.cream, box: [25, -0.68, 1.42, 0.92], earBlend: 0.035 });
    cached = {
      skin, fur: buildFur(skin), face: buildFace(face),
      worn: [{ bone: "neck", geometry: buildCollar(), at: COLLAR.at.map((v, i) => v - JOINTS.neck[i]), rot: [COLLAR.tilt, 0, 0] }],
    };
  }
  return cached;
}

// Which way an ear hangs; side: 1 for the left one, -1 for the right one.
function earTurn(pose, ear, side) {
  const out = pose.earLift + (pose[`${ear}Swing`] || 0) + pose[`${ear}Twitch`] * 0.25 + pose.earOut * 0.3;
  return [(pose.earSway || 0) + pose.earBack * 0.5, 0, side * out];
}

export const DOG_MODEL = { joints: JOINTS, geometry, earTurn };
