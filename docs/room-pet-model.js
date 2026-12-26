// What the bodies of all pets have in common: the bones, a seamless skin that follows
// them, and the layers of fur on it. room-cat-model.js and room-dog-model.js give it
// its shape, colours and face.
import * as THREE from "three";
import { TEXTURE, ModelBuilder, meshField, sdf } from "./room-geometry.js";

export const TAIL_BONES = 8;
const LEG_X = { front: 0.125, back: 0.14 };

// Joint positions while standing, facing +z.
const SKELETON = {
  hips: [0, 0.46, -0.27],
  belly: [0, 0.46, -0.08],
  chest: [0, 0.48, 0.12],
  neck: [0, 0.6, 0.27],
  head: [0, 0.78, 0.36],
};
for (const [side, s] of [["L", 1], ["R", -1]]) {
  SKELETON[`ear${side}`] = [s * 0.21, 1.1, 0.4];
  SKELETON[`front${side}1`] = [s * LEG_X.front, 0.42, 0.2];
  SKELETON[`front${side}2`] = [s * LEG_X.front, 0.24, 0.17];
  SKELETON[`front${side}3`] = [s * LEG_X.front, 0.08, 0.2];
  SKELETON[`back${side}1`] = [s * LEG_X.back, 0.4, -0.28];
  SKELETON[`back${side}2`] = [s * LEG_X.back, 0.24, -0.2];
  SKELETON[`back${side}3`] = [s * LEG_X.back, 0.08, -0.3];
}

// tail: { from, step }. The tail is modelled pointing up, where it is out of the way of
// everything else. more: joints in other places.
export function createJoints(tail, more = {}) {
  const joints = { ...SKELETON, ...more };
  for (let i = 0; i < TAIL_BONES; i++) joints[`tail${i}`] = [0, tail.from[1] + i * tail.step, tail.from[2] - 0.03 * Math.min(i, 2)];
  return joints;
}
export const BONES = Object.keys(createJoints({ from: [0, 0, 0], step: 0 }));
export const FEET = ["frontL", "frontR", "backL", "backR"];

// Where the paws are while standing, on the ground.
export const FOOT_HOME = Object.fromEntries(FEET.map((foot) => [foot, SKELETON[`${foot}3`]]));

export const smoothMax = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
};

// The four legs, as parts of a body (see buildSkin).
export function legParts(joints) {
  const parts = [];
  for (const [side, s] of [["L", 1], ["R", -1]]) {
    const add = (bone, shape) => parts.push({ bone, group: `leg${side}`, shape });
    const j = (name) => joints[name];
    add(`front${side}1`, sdf.capsule(j(`front${side}1`), j(`front${side}2`), 0.1, 0.086));
    add(`front${side}2`, sdf.capsule(j(`front${side}2`), [s * LEG_X.front, 0.09, 0.2], 0.086, 0.08));
    add(`front${side}3`, sdf.ellipsoid([s * LEG_X.front, 0.066, 0.235], [0.093, 0.068, 0.118]));
    add(`back${side}1`, sdf.ellipsoid([s * 0.15, 0.36, -0.27], [0.115, 0.175, 0.165]));
    add(`back${side}2`, sdf.capsule(j(`back${side}2`), [s * LEG_X.back, 0.09, -0.3], 0.088, 0.072));
    add(`back${side}3`, sdf.ellipsoid([s * LEG_X.back, 0.064, -0.25], [0.092, 0.066, 0.135]));
  }
  return parts;
}

const BLEND = { torso: 0.12, head: 0.09, earL: 0.03, earR: 0.03, legL: 0.05, legR: 0.05, tail: 0.02 };

function fieldOf(all, earBlend) {
  const groups = {};
  for (const [name, k] of Object.entries(BLEND)) {
    groups[name] = sdf.union(k, ...all.filter((p) => p.group === name).map((p) => p.shape));
  }
  // The legs stay apart from each other, but flow into the body.
  const legs = sdf.union(0.01, groups.legL, groups.legR);
  const body = sdf.union(0.07, groups.torso, legs, groups.tail);
  const head = sdf.union(earBlend, groups.head, sdf.union(0.01, groups.earL, groups.earR));
  return { field: sdf.union(0.07, body, head), groups };
}

export const mixColor = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t))).getHex();
// Smooth step from 0 at a to 1 at b; a may be the larger one.
export const step = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Each point follows the parts it is closest to.
function skin(geometry, all) {
  const p = geometry.attributes.position;
  const indices = new Uint16Array(p.count * 4);
  const weights = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const nearest = new Map();
    for (const { bone, shape } of all) {
      const d = shape(p.getX(i), p.getY(i), p.getZ(i));
      if (d < (nearest.get(bone) ?? Infinity)) nearest.set(bone, d);
    }
    const best = [...nearest].sort((a, b) => a[1] - b[1]).slice(0, 4);
    const pull = best.map(([, d]) => Math.exp(-(d - best[0][1]) / 0.032));
    const total = pull.reduce((a, b) => a + b, 0);
    best.forEach(([bone], k) => {
      indices[i * 4 + k] = BONES.indexOf(bone);
      weights[i * 4 + k] = pull[k] / total;
    });
  }
  geometry.setAttribute("skinIndex", new THREE.BufferAttribute(indices, 4));
  geometry.setAttribute("skinWeight", new THREE.BufferAttribute(weights, 4));
}

// parts: [{ bone, group, shape }], coat(groups): colour of each point, furLength(groups,
// x, y, z), box: corners of the space it takes. Returns its skin and face(x, y): where
// the surface of the head is. earBlend: how far the ears melt into the head.
export function buildSkin({ parts, coat, furLength, color, box, earBlend = 0.05 }) {
  const { field, groups } = fieldOf(parts, earBlend);
  const cell = 0.026;
  const mesh = meshField(field, [[-box[0] * cell, -0.04, box[1]], [box[0] * cell, box[2], box[3]]], cell);
  const b = new ModelBuilder();
  b.add(mesh, color, { rough: 0.95, texture: TEXTURE.fur, paint: coat(groups) });
  const geometry = b.build();
  skin(geometry, parts);
  const p = geometry.attributes.position;
  const fur = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) fur[i] = furLength(groups, p.getX(i), p.getY(i), p.getZ(i));
  geometry.setAttribute("fur", new THREE.BufferAttribute(fur, 1));
  return { geometry, face: faceOf(groups.head) };
}

// Finds the surface of the head in front of (x, y), and which way it faces.
function faceOf(head) {
  return (x, y) => {
    let near = 0.4;
    let far = 1.1;
    for (let i = 0; i < 24; i++) {
      const mid = (near + far) / 2;
      if (head(x, y, mid) < 0) near = mid;
      else far = mid;
    }
    const e = 0.01;
    const slope = [head(x + e, y, near) - head(x - e, y, near), head(x, y + e, near) - head(x, y - e, near), head(x, y, near + e) - head(x, y, near - e)];
    return { z: near, yaw: Math.atan2(slope[0], slope[2]), pitch: -Math.atan2(slope[1], Math.hypot(slope[0], slope[2])) };
  };
}

export const FACE_LIFT = 0.006; // above the short fur of the face

// Runs fn(builder) and returns the finished geometry.
export function buildPart(fn) {
  const b = new ModelBuilder();
  fn(b);
  return b.build();
}

// The coat: the skin again and again, each layer a little further out. The shader
// leaves only strands of hair of each layer (see createFurMaterial).
export const FUR_LAYERS = 14;

export function buildFur(skinGeometry) {
  const g = new THREE.InstancedBufferGeometry();
  for (const [name, attribute] of Object.entries(skinGeometry.attributes)) g.setAttribute(name, attribute);
  g.setIndex(skinGeometry.index);
  g.setAttribute("layer", new THREE.InstancedBufferAttribute(Float32Array.from({ length: FUR_LAYERS }, (_, i) => (i + 1) / FUR_LAYERS), 1));
  g.instanceCount = FUR_LAYERS;
  return g;
}
