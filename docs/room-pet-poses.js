// The postures of a pet (see NEUTRAL in room-pet-rig.js) and where its paws go. They are
// those of a cat; room-dog.js changes some. Paws: [x, y, z] in its own space; y is the height above the ground.

export const POSES = {
  stand: { tail: 1.15, tailCurl: 0.9 },

  // Low and ready: before a jump, and while stalking.
  crouch: { lift: -0.13, pitch: -0.05, headUp: -0.13, headAhead: 0.05, tail: 0.1, tailCurl: 0.25, earBack: 0.1, arch: 0.15 },

  // From a bowl on the floor.
  eat: { lift: -0.07, pitch: -0.24, headPitch: 0.72, headUp: -0.27, headAhead: 0.1, eyes: 0.6 },

  sit: { lift: -0.225, ahead: 0.12, pitch: 0.95, arch: 0.45, headUp: -0.05, headAhead: 0.17, tail: -0.14, tailCurl: 0.2, tailSide: 2.9, puff: 0.1 },

  // Paws tucked in, like a loaf of bread.
  loaf: { lift: -0.235, pitch: 0.06, arch: 0.12, headUp: -0.05, headAhead: 0.0, tail: -0.12, tailCurl: 0.1, tailSide: 3.6 },

  // Head on the paws, for a nap with one ear in the room.
  lie: { lift: -0.25, pitch: -0.03, arch: 0.1, headUp: -0.2, headAhead: 0.08, headPitch: 0.1, tail: -0.12, tailCurl: 0.1, tailSide: 3.0 },

  // Curled up into a ball, nose to tail.
  curl: { lift: -0.25, slide: -0.1, bend: 1.9, twist: -0.75, arch: 0.1, headYaw: 1.15, headPitch: 0.25, headRoll: 0.25, headUp: -0.27, headAhead: -0.02, tail: -0.12, tailCurl: 0.15, tailSide: -4.1, eyes: 0, earOut: 0.25 },

  // On its back, belly to the sky.
  belly: { lift: -0.23, roll: 2.6, arch: 0.3, headRoll: 1.2, headUp: 0.2, headAhead: 0.1, headSide: 0.12, headYaw: 0.25, tail: 0.05, tailSide: 1.4, earOut: 0.2 },

  // Sitting, one paw up to be licked, wiped over the face, or the hind leg at the ear.
  lick: { headPitch: 0.42, headRoll: -0.12, headYaw: -0.12, tongue: 1, eyes: 0 },
  wipe: { headPitch: 0.35, headRoll: 0.3, headYaw: 0.1, eyes: 0, earBack: 0.3 },
  scratch: { headRoll: 0.5, headPitch: 0.15, headYaw: 0.15, headSide: 0.05, roll: -0.12, eyes: 0, earBack: 0.4 },
};

// lick, wipe and scratch are added to sitting.
for (const name of ["lick", "wipe", "scratch"]) POSES[name] = { ...POSES.sit, ...POSES[name] };

const pair = (name, [x, y, z], more = {}) => ({
  [`${name}L`]: { x, y, z, ...more },
  [`${name}R`]: { x: -x, y, z, ...more, roll: -(more.roll || 0), yaw: -(more.yaw || 0) },
});

export const PAWS = {
  stand: {},
  crouch: { ...pair("front", [0.13, 0.08, 0.35]), ...pair("back", [0.17, 0.08, -0.24]) },
  sit: { ...pair("front", [0.095, 0.08, 0.2]), ...pair("back", [0.19, 0.08, 0.06], { yaw: 0.35, out: 0.7 }) },
  loaf: { ...pair("front", [0.1, 0.075, 0.24], { yaw: -0.5 }), ...pair("back", [0.17, 0.075, -0.2], { out: 0.5 }) },
  lie: { ...pair("front", [0.12, 0.075, 0.44]), ...pair("back", [0.2, 0.075, -0.16], { yaw: 0.3, out: 0.6 }) },
  lick: { frontR: { x: -0.075, y: 0.6, z: 0.5, free: 1, flex: 0.3 } },
  wipe: { frontR: { x: -0.23, y: 0.82, z: 0.74, free: 1, flex: 0.4, out: 0.6 } },
  scratch: { backL: { x: 0.36, y: 0.6, z: 0.26, free: 1, flex: 0.4, out: 1.2 } },
  curl: {
    frontL: { x: 0.2, y: 0.08, z: 0.22, yaw: 1.2 }, frontR: { x: 0.12, y: 0.075, z: 0.34, yaw: 1.2 },
    backL: { x: 0.2, y: 0.08, z: -0.12, yaw: 0.6, out: 0.5 }, backR: { x: -0.12, y: 0.075, z: -0.25, yaw: 0.2, out: 0.5 },
  },
  belly: {
    frontL: { x: -0.12, y: 0.5, z: 0.28, free: 1, flex: 0.9 }, frontR: { x: 0.2, y: 0.46, z: 0.24, free: 1, flex: 0.9 },
    backL: { x: -0.14, y: 0.5, z: -0.38, free: 1, out: 0.4 }, backR: { x: 0.24, y: 0.44, z: -0.4, free: 1, out: 0.4 },
  },
};
for (const name of ["lick", "wipe", "scratch"]) PAWS[name] = { ...PAWS.sit, ...PAWS[name] };
