// Treats for the pet: their looks, how they get to it, and how it eats them. The tricks
// that go with them are in room-cat.js and room-dog.js.
import * as THREE from "three";
import { ModelBuilder, cylinder, ellipsoid, lathe, leaf, tube } from "./room-geometry.js";
import { VIEWER, between, envelope } from "./room-pet-mind.js";

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const DROP_SECONDS = 0.32; // until a bowl is on the floor
// Where the pet looks while it eats, from the viewer. The first ones show the most of it.
const SIDES = [1.3, -1.3, 0.7, -0.7, 0, 1.9, -1.9, 2.5, -2.5, Math.PI];
const DROP_HEIGHT = 1.3;
const SNACK_SIZE = 1.4;
const BOWL_SIZE = 1.3;
const BOWL_REACH = 0.88; // from the middle of the pet to what it eats from the floor

// ---- Looks ---------------------------------------------------------------------------

function build(fn) {
  const b = new ModelBuilder();
  fn(b);
  return b.build();
}

function fishCracker(b) {
  const GOLD = 0xf2a03d;
  b.add(ellipsoid(0.085, 0.055, 0.028, 18), GOLD, { rough: 0.8, bottom: 0xdd8427 });
  for (const s of [-1, 1]) b.add(ellipsoid(0.042, 0.02, 0.018, 12), GOLD, { at: [-0.1, s * 0.022, 0], rot: [0, 0, -s * 0.75], rough: 0.8 });
  for (const s of [-1, 1]) b.add(ellipsoid(0.009, 0.009, 0.005, 8), 0x5b3a28, { at: [0.045, 0.014, s * 0.024], rough: 0.5 });
}

function biscuit(b) {
  const BAKED = 0xd9a05f;
  b.add(ellipsoid(0.1, 0.032, 0.03, 18), BAKED, { rough: 0.85 });
  for (const x of [-1, 1]) for (const y of [-1, 1]) {
    b.add(ellipsoid(0.042, 0.04, 0.031, 14), BAKED, { at: [x * 0.09, y * 0.03, 0], rough: 0.85, bottom: 0xc48743 });
  }
}

function sausage(b) {
  const points = [-1, -0.5, 0, 0.5, 1].map((t) => [t * 0.14, t * t * 0.05, 0]);
  b.add(tube(points, 0.042, { segments: 18, sides: 14 }), 0xb9543a, { rough: 0.3 });
  for (const [x, y] of [points[0], points[4]]) {
    b.add(ellipsoid(0.042, 0.042, 0.042, 14), 0xb9543a, { at: [x, y, 0], rough: 0.3 });
    b.add(ellipsoid(0.014, 0.014, 0.014, 8), 0x8f3d2a, { at: [x * 1.32, y * 1.25, 0], rough: 0.5 });
  }
}

// A bundle of stems with small purple flowers, tied together. Lies on the floor.
function catnip(b) {
  for (let i = 0; i < 7; i++) {
    const turn = (i - 3) * 0.2;
    b.group({ rot: [0, turn, 0] }, () => {
      const length = 0.34 - Math.abs(i - 3) * 0.02;
      const height = 0.03 + (i % 3) * 0.025;
      b.add(tube([[0, 0.025, -0.1], [0, 0.03, 0.05], [0, height, length]], 0.009, { segments: 8, sides: 6 }), 0x5d9a48);
      for (const [k, s] of [[0.35, 1], [0.5, -1], [0.65, 1], [0.8, -1]]) {
        b.add(leaf(0.13, 0.075, { bend: 0.4 }), k > 0.6 ? 0x94d062 : 0x74c04c, { at: [0, height * k + 0.02, length * k], rot: [-0.25, s * 1.0, 0], rough: 0.6 });
      }
      for (let k = 0; k < 4; k++) b.add(ellipsoid(0.021 - k * 0.003, 0.02, 0.021 - k * 0.003, 8), k % 2 ? 0xb79be8 : 0x9a78d8, { at: [0, height + 0.012, length + k * 0.024], rough: 0.8 });
    });
  }
  b.add(cylinder(0.032, 0.03, { round: 0.008 }), 0xf08a9a, { at: [0, 0.03, -0.035], rot: [Math.PI / 2, 0, 0] });
}

const RIM = 0.135;

function bowl(color, band) {
  return (b) => b.add(lathe([[0, 0], [0.225, 0], [0.235, 0.02], [0.2, RIM], [0.175, RIM], [0.165, 0.035], [0, 0.03]], 36, 0.014), color, {
    rough: 0.3, paint: (x, y, z) => (Math.hypot(x, z) > 0.19 && y > 0.045 && y < 0.085 ? band : null),
  });
}

function cream(b) {
  b.add(cylinder(0.172, 0.02, { segments: 32, round: 0.008 }), 0xfffaf0, { rough: 0.25 });
}

function meatball(b) {
  b.add(ellipsoid(0.055, 0.05, 0.055, 14), 0x8a4b2f, { rough: 0.7 });
  b.add(ellipsoid(0.03, 0.012, 0.03, 10), 0xa9603d, { at: [0.008, 0.042, 0.01], rough: 0.4 });
}
const MEATBALLS = [[0.085, 0.07, 0], [-0.04, 0.07, 0.08], [-0.045, 0.07, -0.075], [0.03, 0.12, 0.035], [-0.02, 0.125, -0.03]];

// By species and by the ids of TREATS in game-constants.js.
const LOOKS = {
  cat: { snack: fishCracker, special: catnip, bowl: { dish: bowl(0x7fb2ea, 0xfff6e6), food: cream } },
  dog: { snack: biscuit, special: sausage, bowl: { dish: bowl(0xe8574a, 0xfff0d4), food: meatball, pieces: MEATBALLS } },
};

// ---- Where they are ------------------------------------------------------------------

// material: of the pet, for what it holds. dishMaterial: for what stands on the floor.
// solid(parent, geometry, material): adds a mesh that casts a shadow. changed(): the
// shadows are outdated. head: the bone. mouth: where it holds things, in head space.
export function createTreats({ kind, group, material, dishMaterial, head, mouth, solid, changed }) {
  const looks = LOOKS[kind];
  const small = {}; // snack and special, built when they are needed
  const at = new THREE.Vector3();
  const spot = new THREE.Vector3();
  const from = new THREE.Vector3();
  let bowlParts = null;
  let shown = null; // the mesh of the snack or special
  let flight = null; // { t, seconds, height, goal, turns }
  let held = null; // [x, y, z] in head space
  let drop = null; // seconds since the bowl began to fall

  const untouchable = (mesh) => {
    mesh.raycast = () => {};
    return mesh;
  };

  function piece(id) {
    if (!small[id]) {
      small[id] = untouchable(new THREE.Mesh(build(looks[id]), material));
      small[id].receiveShadow = true;
      group.add(small[id]);
    }
    return small[id];
  }

  function dish() {
    if (bowlParts) return bowlParts;
    const { dish: outside, food, pieces = [[0, 0, 0]] } = looks.bowl;
    const root = new THREE.Group();
    group.add(root);
    untouchable(solid(root, build(outside), dishMaterial));
    const geometry = build(food);
    const portions = pieces.map((place) => {
      const mesh = untouchable(new THREE.Mesh(geometry, dishMaterial));
      mesh.receiveShadow = true;
      mesh.position.set(...place);
      root.add(mesh);
      return mesh;
    });
    bowlParts = { root, portions, geometry };
    return bowlParts;
  }

  const inHead = (place) => head.localToWorld(spot.set(...place));

  function show(id) {
    if (shown) shown.visible = false;
    shown = piece(id);
    shown.visible = true;
    treats.shrink(1);
    shown.rotation.set(0, 0, 0);
    flight = held = null;
  }

  // Throws what is shown to a place on the head.
  function throwTo(goal, seconds, height, turns) {
    from.copy(shown.position);
    held = null;
    flight = { t: 0, seconds, height, goal, turns };
  }

  const treats = {
    at, // where the snack or special is
    mouth,
    get landed() { return !flight; },

    // Flies in from somewhere. turns: how often it turns over on the way.
    toss(id, start, { goal = mouth, seconds = 1, height = 0.7, turns = 2 } = {}) {
      show(id);
      shown.position.copy(start);
      at.copy(start);
      throwTo(goal, seconds, height, turns);
    },
    // From its nose into its mouth, for example.
    flip(seconds, height, turns = 1) {
      if (shown) throwTo(mouth, seconds, height, turns);
    },
    lay(id, place, heading) {
      show(id);
      shown.position.copy(place);
      shown.rotation.y = heading;
      at.copy(place);
    },
    // How much is left of it, from 1 to 0. flat: rolled on.
    shrink(left, flat = 1) {
      const size = Math.max(left, 0.001) * SNACK_SIZE;
      shown?.scale.set(size, size * flat, size);
    },

    serve(place) {
      const { root } = dish();
      root.position.copy(place);
      root.userData.floor = place.y;
      root.visible = true;
      treats.fill(1);
      drop = 0;
    },
    // Pushed over the floor.
    slide(x, z) {
      bowlParts.root.position.x += x;
      bowlParts.root.position.z += z;
    },
    settled: () => changed(),
    fill(left) {
      const { portions } = dish();
      if (portions.length > 1) {
        portions.forEach((mesh, i) => { mesh.scale.setScalar(Math.max(0.001, clamp(left * portions.length - (portions.length - 1 - i), 0, 1))); });
        // The ones on top go first.
      } else {
        portions[0].visible = left > 0.02;
        portions[0].position.y = lerp(0.032, RIM - 0.045, left);
        portions[0].scale.set(lerp(0.93, 1, left), 1, lerp(0.93, 1, left));
      }
    },

    clear() {
      if (shown) shown.visible = false;
      shown = flight = held = drop = null;
      if (bowlParts?.root.visible) {
        bowlParts.root.visible = false;
        changed();
      }
    },

    update(dt) {
      if (drop !== null) {
        const { root } = bowlParts;
        const before = drop;
        drop += dt;
        const fall = Math.min(1, drop / DROP_SECONDS);
        root.position.y = root.userData.floor + (1 - fall * fall) * DROP_HEIGHT;
        const t = drop - DROP_SECONDS;
        const wobble = t > 0 ? Math.sin(t * 24) * Math.exp(-t * 9) * 0.18 : 0;
        root.scale.set(1 + wobble, 1 - wobble, 1 + wobble).multiplyScalar(BOWL_SIZE);
        if (before < DROP_SECONDS && t >= 0) changed();
        if (t > 0.6) {
          root.scale.setScalar(BOWL_SIZE);
          drop = null;
        }
      }
      if (!shown) return;
      if (flight) {
        flight.t += dt;
        const u = Math.min(1, flight.t / flight.seconds);
        shown.position.lerpVectors(from, inHead(flight.goal), u);
        shown.position.y += 4 * u * (1 - u) * flight.height;
        const rest = head.getWorldQuaternion(shown.quaternion);
        shown.quaternion.copy(rest).multiply(TURN.setFromAxisAngle(AXIS, (1 - u) * flight.turns * Math.PI * 2));
        if (u >= 1) {
          held = flight.goal;
          flight = null;
        }
      } else if (held) {
        shown.position.copy(inHead(held));
        head.getWorldQuaternion(shown.quaternion);
      }
      at.copy(shown.position);
    },

    dispose() {
      for (const mesh of Object.values(small)) mesh.geometry.dispose();
      if (bowlParts) {
        bowlParts.geometry.dispose();
        bowlParts.root.children[0].geometry.dispose();
      }
      dishMaterial.dispose();
    },
  };
  return treats;
}
const TURN = new THREE.Quaternion();
const AXIS = new THREE.Vector3(1, 0, 0);

// ---- Eating --------------------------------------------------------------------------

// What cats and dogs do the same way. pet: the tools of room-pet-mind.js.
export function treatActs(pet, { hurry }) {
  const { body, effects, extra, pos, treats, viewer, towards, point, floor, walkTo, faceViewer } = pet;

  // Where somebody in front of the room would throw from.
  const hand = () => point(pos.x + 3, pos.y + 1.1, pos.z + 1.6);

  // A place in the front where it is seen from the side, and the free floor before it.
  function table() {
    let best = null;
    for (const c of pet.nav.stage) {
      for (const side of SIDES) {
        const dish = { x: c.x + Math.sin(VIEWER + side) * BOWL_REACH, z: c.z + Math.cos(VIEWER + side) * BOWL_REACH };
        const cost = Math.hypot(c.x - pos.x, c.z - pos.z) * 0.35 - (c.x + c.z) * 0.25 + Math.random()
          + Math.abs(Math.abs(side) - SIDES[0]) * 2;
        if (best && cost >= best.cost) continue;
        if (pet.ball && Math.hypot(pet.ball.at.x - dish.x, pet.ball.at.z - dish.z) < 0.5) continue;
        if (!pet.nav.open([c, dish]) || !pet.nav.visible(dish, 0.15)) continue;
        best = { place: c, dish: point(dish.x, floor(dish.x, dish.z), dish.z), cost };
      }
    }
    return best;
  }

  // Comes to the front, where everybody can see it.
  function* come() {
    const goal = table()?.place;
    if (goal) yield* walkTo(goal, { speed: hurry });
  }

  function* lickLips(times = 3) {
    for (let t = 0, total = times * 0.42; t < total;) {
      t += yield;
      const lick = Math.max(0, Math.sin((t / 0.42) * Math.PI * 2 - 0.6));
      extra.mouth += lick * 0.3;
      extra.tongue += lick;
      extra.headPitch -= lick * 0.08;
    }
  }

  // Eats what it has in its mouth, with its eyes closed.
  function* munch(seconds, pose = "sit") {
    body.lookAt(null);
    body.setPose(pose, { happy: 1, tailWave: 1 });
    for (let t = 0; t < seconds;) {
      t += yield;
      const bite = Math.sin(t * 15);
      extra.mouth += (0.22 + bite * 0.22) * envelope(t, seconds, 0.15);
      extra.headPitch += bite * 0.03;
      extra.headRoll += Math.sin(t * 5) * 0.07;
      treats.shrink(1 - smoothstep(t, seconds * 0.1, seconds * 0.8));
    }
    treats.clear();
  }

  // Licks its lips. How it says thank you comes afterwards, see `affection` in
  // room-cat.js and room-dog.js.
  function* savor() {
    yield* faceViewer(0.45);
    body.setPose("sit", { tailWave: 1 });
    body.lookAt(viewer());
    yield* lickLips();
  }

  // Comes closer to whoever gave it the treat.
  function* approach() {
    const cost = (c) => Math.hypot(c.x - pos.x, c.z - pos.z) * 0.35 - (c.x + c.z) * 0.5;
    const goal = pet.nav.stage.reduce((best, c) => (cost(c) < cost(best) ? c : best));
    yield* walkTo(goal, { speed: hurry });
    yield* faceViewer(0.15);
    body.lookAt(viewer());
  }

  // Opens its mouth for something that flies towards it. Returns when it has it.
  function* snap(seconds) {
    for (let t = 0; !treats.landed;) {
      t += yield;
      body.lookAt(treats.at);
      extra.mouth += smoothstep(t, seconds - 0.4, seconds - 0.12) * 0.9;
      extra.headUp += smoothstep(t, seconds - 0.2, seconds) * 0.05;
    }
  }

  // eating(t, dt, dish): its movements while it eats.
  function* dine(seconds, eating) {
    const { place, dish } = table() || {};
    if (!place) return false;
    treats.serve(dish);
    body.lookAt(dish);
    yield* body.hold(0.7);
    if (!(yield* walkTo(place, { speed: hurry }))) {
      treats.clear();
      return false;
    }
    yield* body.turnTo(towards(dish), 5);
    body.lookAt(null);
    body.setPose("eat", { tailWave: 0.8 });
    yield* body.hold(0.45);
    for (let t = 0; t < seconds;) {
      const dt = yield;
      t += dt;
      eating(t, dt, envelope(t, seconds, 0.25));
      treats.fill(1 - clamp(t / (seconds * 0.94), 0, 1));
    }
    treats.settled();
    body.setPose("stand", { tailWave: 1 });
    yield* body.hold(0.3);
    yield* savor();
    return true;
  }

  // Sits down and catches it. For places without room for anything else.
  function* sitAndCatch(id) {
    body.setPose("sit", { tailWave: 0.9 });
    body.lookAt(viewer());
    yield* body.hold(between(0.5, 0.8));
    treats.toss(id, hand(), { seconds: 1 });
    yield* snap(1);
    yield* munch(1.6);
    yield* savor();
  }

  return { hand, table, come, lickLips, munch, savor, approach, snap, dine, sitAndCatch };
}
