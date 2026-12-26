// Turns a pose (a handful of plain numbers) into bone positions: spine, head, ears
// and tail bend forwards, the legs are solved backwards from where the paws stand.
import * as THREE from "three";
import { BONES, FEET, TAIL_BONES } from "./room-pet-model.js";

// All angles in radians, lengths in the pet's own units; everything is 0 while standing.
//   lift, slide, ahead   the hips: up, to the side, forwards
//   pitch, roll, twist   the whole trunk: chest up, onto the side, turned
//   bend, arch           the spine: to the side, into a hump
//   headYaw/Pitch/Roll   the head, relative to the way the pet stands (pitch > 0: down)
//   headUp, headAhead    moves the head
//   tail                 0 = hangs straight back, 1.5 = up
//   tailCurl, tailSide   bend of the whole tail: upwards, sideways
//   tailWave             how far the tail swings
//   earBack, earOut      ears laid back, turned out
//   earLift              hanging ears raised
//   eyes                 1 open, 0 closed;  happy: closed upwards, like a smile
//   mouth, tongue        0 to 1
//   puff                 chest and belly, breathing
//   stretch              longer and thinner (> 0) or squashed (< 0)
export const NEUTRAL = {
  lift: 0, slide: 0, ahead: 0, pitch: 0, roll: 0, twist: 0, bend: 0, arch: 0,
  headYaw: 0, headPitch: 0, headRoll: 0, headUp: 0, headAhead: 0, headSide: 0,
  tail: 0, tailCurl: 0, tailSide: 0, tailWave: 0, earBack: 0, earOut: 0, earLift: 0,
  eyes: 1, happy: 0, mouth: 0, tongue: 0, puff: 0, stretch: 0,
};

const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);

// model: { joints, geometry(), earTurn(pose, ear, side) }, see room-cat-model.js.
export function createPetRig(model, material, furMaterial) {
  const { skin, fur, face, worn = [] } = model.geometry();
  const root = new THREE.Group();
  const bones = {};
  const rest = {};
  for (const name of BONES) {
    bones[name] = new THREE.Bone();
    rest[name] = new THREE.Vector3(...model.joints[name]);
    bones[name].position.copy(rest[name]);
    root.add(bones[name]);
  }
  const mesh = new THREE.SkinnedMesh(skin, material);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  root.add(mesh);
  root.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(BONES.map((name) => bones[name])));
  const coat = new THREE.SkinnedMesh(fur, furMaterial);
  coat.receiveShadow = true;
  coat.frustumCulled = false;
  root.add(coat);
  coat.bind(mesh.skeleton, mesh.bindMatrix);

  const addTo = (parent, geometry, at = [0, 0, 0], rot = [0, 0, 0]) => {
    const part = new THREE.Mesh(geometry, material);
    part.receiveShadow = true;
    part.position.set(...at);
    part.rotation.set(...rot, "YXZ");
    parent.add(part);
    return part;
  };
  addTo(bones.head, face.still);
  for (const { bone, geometry, at, rot } of worn) addTo(bones[bone], geometry, at, rot);
  const eyes = face.eyes.map((eye) => ({
    open: addTo(bones.head, eye.open, eye.at, eye.rot),
    closed: addTo(bones.head, eye.closed),
    happy: addTo(bones.head, eye.happy),
  }));
  const mouth = addTo(bones.head, face.mouth, face.mouthAt);
  const tongue = addTo(bones.head, face.tongue, face.mouthAt);
  // Fingers feel for two plain balls instead of thousands of bent triangles.
  root.traverse((part) => { part.raycast = () => {}; });
  const ball = new THREE.SphereGeometry(0.42, 12, 8);
  const unseen = new THREE.MeshBasicMaterial({ visible: false });
  for (const [bone, y] of [["head", 0.13], ["belly", 0]]) {
    const touch = new THREE.Mesh(ball, unseen);
    touch.position.y = y;
    bones[bone].add(touch);
  }

  const q = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const v = new THREE.Vector3();
  const offset = (from, to) => rest[to].clone().sub(rest[from]);
  const OFFSETS = {
    belly: offset("hips", "belly"), chest: offset("belly", "chest"), neck: offset("chest", "neck"), head: offset("neck", "head"),
    tail: offset("hips", "tail0"),
  };

  // Places `name` where its parent bone carries it.
  function follow(name, parent, by) {
    const bone = bones[name];
    v.copy(by).multiply(parent.scale).applyQuaternion(parent.quaternion);
    bone.position.copy(parent.position).add(v);
    return bone;
  }

  const legs = {};
  for (const foot of FEET) {
    const [a, b, c] = [1, 2, 3].map((i) => rest[`${foot}${i}`]);
    const upper = b.clone().sub(a);
    const lower = c.clone().sub(b);
    legs[foot] = {
      parent: foot.startsWith("front") ? "chest" : "hips",
      offset: a.clone().sub(rest[foot.startsWith("front") ? "chest" : "hips"]),
      upper, lower, l1: upper.length(), l2: lower.length(),
      // Elbows point back, knees point forward.
      pole: foot.startsWith("front") ? -1 : 1,
    };
  }
  const basis = new THREE.Matrix4();
  const target = new THREE.Vector3();
  const along = new THREE.Vector3();
  const knee = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3();
  const frame = (direction, normal, out) => {
    along.copy(direction).normalize();
    side.copy(normal).addScaledVector(along, -normal.dot(along)).normalize();
    up.crossVectors(side, along);
    return out.setFromRotationMatrix(basis.makeBasis(side, along, up));
  };
  for (const leg of Object.values(legs)) {
    leg.q1 = frame(leg.upper, X, new THREE.Quaternion()).invert();
    leg.q2 = frame(leg.lower, X, new THREE.Quaternion()).invert();
  }
  const pole = new THREE.Vector3();
  const reach = new THREE.Vector3();

  function solveLeg(foot, to) {
    const leg = legs[foot];
    const parent = bones[leg.parent];
    const hip = follow(`${foot}1`, parent, leg.offset);
    target.set(to.x, to.y, to.z);
    reach.subVectors(target, hip.position);
    const distance = Math.max(0.05, reach.length());
    // A leg that is too short gets longer, as cartoon legs do.
    const longer = Math.max(1, distance / ((leg.l1 + leg.l2) * 0.995));
    const l1 = leg.l1 * longer;
    const l2 = leg.l2 * longer;
    reach.divideScalar(distance);
    const cos = THREE.MathUtils.clamp((l1 * l1 + distance * distance - l2 * l2) / (2 * l1 * distance), -1, 1);
    pole.copy(Z).multiplyScalar(leg.pole).applyQuaternion(parent.quaternion);
    if (to.out) pole.addScaledVector(v.copy(X).applyQuaternion(parent.quaternion), to.out * Math.sign(rest[`${foot}1`].x));
    pole.addScaledVector(reach, -pole.dot(reach)).normalize();
    knee.copy(hip.position).addScaledVector(reach, l1 * cos).addScaledVector(pole, l1 * Math.sqrt(1 - cos * cos));
    // The hinge of the joint.
    const normal = v.crossVectors(pole, reach).multiplyScalar(-leg.pole).normalize();
    if (normal.dot(side.copy(X).applyQuaternion(parent.quaternion)) < 0) normal.negate();
    const hinge = normal.clone();
    frame(up.subVectors(knee, hip.position).clone(), hinge, q);
    hip.quaternion.copy(q).multiply(leg.q1);
    const shin = bones[`${foot}2`];
    shin.position.copy(knee);
    frame(up.subVectors(target, knee).clone(), hinge, q);
    shin.quaternion.copy(q).multiply(leg.q2);
    const paw = bones[`${foot}3`];
    paw.position.copy(target);
    paw.quaternion.setFromEuler(euler.set(to.pitch || 0, to.yaw || 0, to.roll || 0, "YXZ"));
    // A paw in the air hangs from its leg, a standing one is flat on the ground.
    if (to.free) paw.quaternion.slerp(q2.copy(shin.quaternion).multiply(q.setFromAxisAngle(X, to.flex || 0)), to.free);
  }

  return {
    root,
    mesh,
    bones,
    coat,

    // feet: { frontL: { x, y, z, pitch, yaw, roll, out, free, flex } } in the pet's own space.
    // wag: angle per tail bone, added to the pose.
    apply(pose, feet, wag) {
      const hips = bones.hips;
      const thin = 1 - pose.stretch * 0.5;
      hips.position.copy(rest.hips);
      hips.position.x += pose.slide;
      hips.position.y += pose.lift;
      hips.position.z += pose.ahead;
      hips.quaternion.setFromEuler(euler.set(-pose.pitch, pose.twist, pose.roll, "YXZ"));
      hips.scale.set(thin, thin, 1 + pose.stretch);
      q.setFromEuler(euler.set(pose.arch / 2, pose.bend / 2, 0, "YXZ"));
      const belly = follow("belly", hips, OFFSETS.belly);
      belly.quaternion.copy(hips.quaternion).multiply(q);
      belly.scale.set(thin * (1 + pose.puff * 0.7), thin * (1 + pose.puff), 1 + pose.stretch);
      const chest = follow("chest", belly, OFFSETS.chest);
      chest.quaternion.copy(belly.quaternion).multiply(q);
      chest.scale.set(thin * (1 + pose.puff * 0.5), thin * (1 + pose.puff * 0.6), 1 + pose.stretch);

      const head = bones.head;
      head.quaternion.setFromEuler(euler.set(pose.headPitch, pose.headYaw, pose.headRoll, "YXZ"));
      const neck = follow("neck", chest, OFFSETS.neck);
      neck.quaternion.copy(chest.quaternion).slerp(head.quaternion, 0.5);
      neck.position.x += pose.headSide * 0.4;
      neck.position.y += pose.headUp * 0.4;
      neck.position.z += pose.headAhead * 0.4;
      follow("head", neck, OFFSETS.head);
      head.position.x += pose.headSide * 0.6;
      head.position.y += pose.headUp * 0.6;
      head.position.z += pose.headAhead * 0.6;
      for (const [name, s] of [["earL", 1], ["earR", -1]]) {
        const bone = follow(name, head, offset("head", name));
        q2.setFromEuler(euler.set(...model.earTurn(pose, name, s), "YXZ"));
        bone.quaternion.copy(head.quaternion).multiply(q2);
      }

      // Tail: modelled upright, so "straight back" is a quarter turn.
      let parent = hips;
      let by = OFFSETS.tail;
      q.setFromAxisAngle(X, pose.tail - Math.PI / 2);
      const curl = new THREE.Quaternion().copy(hips.quaternion);
      // The tail of a sitting pet follows the floor, not its steep back.
      q2.setFromAxisAngle(X, pose.pitch * 0.85);
      curl.multiply(q2).multiply(q);
      for (let i = 0; i < TAIL_BONES; i++) {
        const name = `tail${i}`;
        const bone = follow(name, parent, by);
        const share = i / (TAIL_BONES - 1);
        if (i > 0) {
          q.setFromAxisAngle(X, (pose.tailCurl / TAIL_BONES) * (0.5 + share));
          curl.multiply(q);
        }
        q.setFromAxisAngle(Z, pose.tailSide / TAIL_BONES + (wag ? wag[i] : 0));
        curl.multiply(q);
        bone.quaternion.copy(curl);
        parent = bone;
        by = i + 1 < TAIL_BONES ? rest[`tail${i + 1}`].clone().sub(rest[name]) : by;
      }

      for (const foot of FEET) solveLeg(foot, feet[foot]);

      const smile = pose.happy > 0.5;
      const open = smile ? 0 : pose.eyes;
      for (const eye of eyes) {
        eye.open.visible = open > 0.12;
        eye.open.scale.y = Math.max(0.12, open);
        eye.closed.visible = !smile && !eye.open.visible;
        eye.happy.visible = smile;
      }
      mouth.visible = pose.mouth > 0.03;
      mouth.scale.set(0.7 + 0.5 * pose.mouth, 0.2 + pose.mouth * 1.15, 1);
      mouth.position.y = face.mouthAt[1] - pose.mouth * 0.03;
      tongue.visible = pose.tongue > 0.03;
      tongue.scale.set(1, Math.max(0.05, pose.tongue), 1);
    },

    dispose() {
      ball.dispose();
      unseen.dispose();
      mesh.skeleton.dispose();
    },
  };
}
