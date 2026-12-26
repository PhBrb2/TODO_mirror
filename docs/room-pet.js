// The pet that lives in the room: a cat or a dog. Joins its parts:
//   room-cat.js, room-dog.js   the species: looks, postures, manners
//   room-pet-model.js          skin and fur (shapes: room-cat-model.js, room-dog-model.js)
//   room-pet-rig.js            bones, bent by a pose
//   room-pet-poses.js          the postures
//   room-pet-body.js           walking, turning, jumping
//   room-pet-nav.js            where it can go
//   room-pet-space.js          what is solid
//   room-pet-mind.js           what it does and when
//   room-pet-ball.js           the ball it plays with
import * as THREE from "three";
import { CAT } from "./room-cat.js";
import { DOG } from "./room-dog.js";
import { createBall } from "./room-pet-ball.js";
import { createPetBody } from "./room-pet-body.js";
import { createPetMind } from "./room-pet-mind.js";
import { SIGHTS, createNav } from "./room-pet-nav.js";
import { FEET } from "./room-pet-model.js";
import { createPetRig } from "./room-pet-rig.js";

const SPECIES = { cat: CAT, dog: DOG };

const HEART_SECONDS = 1.7;
const SNORE_SECONDS = 3;

function symbol(draw) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext("2d");
  ctx.translate(48, 48);
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function drawHeart(ctx) {
  const shape = (k) => {
    ctx.beginPath();
    ctx.moveTo(0, 30 * k);
    ctx.bezierCurveTo(-52 * k, -4 * k, -28 * k, -42 * k, 0, -17 * k);
    ctx.bezierCurveTo(28 * k, -42 * k, 52 * k, -4 * k, 0, 30 * k);
    ctx.closePath();
  };
  shape(1.28);
  ctx.fillStyle = "#fff6f2";
  ctx.fill();
  shape(1);
  ctx.fillStyle = "#ff6f86";
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath();
  ctx.ellipse(-15, -13, 7, 4.5, -0.7, 0, Math.PI * 2);
  ctx.fill();
}

function drawZ(ctx) {
  ctx.lineCap = ctx.lineJoin = "round";
  for (const [width, color] of [[24, "#ffffff"], [12, "#6f86e8"]]) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(-19, -22);
    ctx.lineTo(19, -22);
    ctx.lineTo(-19, 22);
    ctx.lineTo(19, 22);
    ctx.stroke();
  }
}

// Hearts and Zs that rise from its head.
function createEffects(parent, head) {
  const maps = { heart: symbol(drawHeart), snore: symbol(drawZ) };
  const flying = [];
  const at = new THREE.Vector3();

  function rise(kind, delay = 0, side = 0) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps[kind], transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    sprite.raycast = () => {};
    parent.add(sprite);
    flying.push({ kind, sprite, t: -delay, from: null, drift: Math.random() * Math.PI * 2, side });
  }

  return {
    hearts(count) {
      for (let i = 0; i < count; i++) rise("heart", i * 0.3, (i % 2 ? 1 : -1) * (0.5 + 0.5 * Math.random()));
    },
    snore() { rise("snore"); },
    update(dt) {
      for (const f of [...flying]) {
        f.t += dt;
        if (f.t < 0) continue;
        if (!f.from) {
          head.getWorldPosition(at);
          f.from = at.clone();
          f.from.y += 0.42;
        }
        const heart = f.kind === "heart";
        const u = f.t / (heart ? HEART_SECONDS : SNORE_SECONDS);
        if (u >= 1) {
          parent.remove(f.sprite);
          f.sprite.material.dispose();
          flying.splice(flying.indexOf(f), 1);
          continue;
        }
        const sway = heart ? f.side * (0.12 + u * 0.3) + Math.sin(f.drift + f.t * 3) * 0.06 : 0.1 + u * 0.4 + Math.sin(f.t * 2.4) * 0.06;
        // Along the screen: x and -z together point to the right.
        f.sprite.position.set(f.from.x + sway * 0.7, f.from.y + u * (heart ? 0.95 : 0.9), f.from.z - sway * 0.7);
        const pop = heart ? Math.min(1, f.t * 6) * (1 + 0.25 * Math.exp(-f.t * 7) * Math.sin(f.t * 22)) : 0.45 + u * 0.7;
        f.sprite.scale.setScalar((heart ? 0.34 : 0.3) * pop);
        f.sprite.material.opacity = Math.min(1, u * 8) * Math.min(1, (1 - u) * 3);
      }
    },
    dispose() {
      for (const f of flying) {
        parent.remove(f.sprite);
        f.sprite.material.dispose();
      }
      Object.values(maps).forEach((map) => map.dispose());
    },
  };
}

const REMAP_SECONDS = 0.3; // while furniture is dragged around

// Round shapes that stand for the pet where it darkens the room around it.
// [bone, radius, offset in the bone's axes]
const BALL_SPHERE = 3; // the ball of a dog matters more than its short tail
const SHADOW_SHAPES = [
  ["hips", 0.23, [0, 0, 0]], ["chest", 0.215, [0, 0, 0.03]], ["head", 0.3, [0, 0.12, 0.07]], ["tail4", 0.09, [0, 0, 0]],
  ["frontL3", 0.095, [0, -0.01, 0.02]], ["frontR3", 0.095, [0, -0.01, 0.02]], ["backL3", 0.1, [0, -0.01, 0.03]], ["backR3", 0.1, [0, -0.01, 0.03]],
];

// viewer(): position of the camera. focusOf(id): moving part of an item, or null.
// shapeOf(id): points on the surface of an item. touch, sag, vehicle and prey: see room-pet-mind.js.
export function createPet({ kind, parent, group, material, lighting, viewer, focusOf, shapeOf, touch, sag, vehicle, prey, reducedMotion }) {
  const furMaterial = lighting.createMaterial({ companion: true, fur: true });
  const species = SPECIES[kind];
  const rig = createPetRig(species.model, material, furMaterial);
  group.add(rig.root);
  const body = createPetBody(rig, species);
  const paws = FEET.map((foot) => rig.bones[`${foot}3`]);
  const ball = species.playsBall ? createBall(group, material, rig.bones.head) : null;
  const effects = createEffects(parent, rig.bones.head);
  const mind = createPetMind({
    species, ball, body, effects, viewer, touch, sag, vehicle, prey, head: rig.bones.head,
    focus(id, target) {
      const part = focusOf(id);
      if (part) part.getWorldPosition(target);
      else {
        const { x, y, z } = nav.center(id);
        target.set(x, y + SIGHTS[id].y, z);
      }
    },
  });
  const spheres = lighting.companion;
  const at = new THREE.Vector3();
  let nav = null;
  let last = null;
  let mapped = -Infinity; // when the map of the room was made
  let shown = null; // the layout that is on it
  let waiting = null; // a newer layout that is not on it yet
  let state = "new"; // new, waiting (just bought), living

  function castShadow() {
    rig.root.updateMatrixWorld(true);
    const scale = rig.root.scale.x;
    SHADOW_SHAPES.forEach(([bone, radius, offset], i) => {
      at.set(...offset).applyMatrix4(rig.bones[bone].matrixWorld);
      spheres[i].set(at.x, at.y, at.z, radius * scale);
    });
    if (ball) spheres[BALL_SPHERE].set(ball.at.x, ball.at.y, ball.at.z, ball.shown ? ball.radius : 0);
  }

  function step(dt) {
    body.update(dt);
    ball?.update(dt, body.moving && !body.airborne ? { pos: body.pos, paws } : null);
    effects.update(dt);
    castShadow();
  }

  return {
    rig,
    mind,
    body,
    get moving() { return body.moving || Boolean(ball?.flying); },

    // bought: it was not there before, and comes in once the room can be seen.
    // dragging: more layouts will follow soon, so not every one of them counts.
    setLayout(layout, size, { bought = false, dragging = false } = {}) {
      const base = mind.seat?.base;
      const carried = base && JSON.stringify(shown?.[base]) !== JSON.stringify(layout[base]);
      if (dragging && !carried && last - mapped < REMAP_SECONDS) {
        waiting = [layout, size];
        return;
      }
      waiting = null;
      shown = layout;
      mapped = last ?? -Infinity;
      nav = createNav(layout, size, shapeOf);
      const seat = mind.seat;
      mind.setNav(nav);
      ball?.setNav(nav);
      if (state === "new") {
        if (bought && !reducedMotion) {
          state = "waiting";
          group.visible = false;
          for (const s of spheres) s.w = 0;
          return;
        }
        state = "living";
        mind.settle({ awake: reducedMotion });
        step(1 / 60);
        return;
      }
      this.ride(seat);
    },
    enter(size) {
      if (state !== "waiting") return;
      state = "living";
      group.visible = true;
      mind.arrive(size);
      step(1 / 60);
    },
    // Its bed was moved while it was on it.
    ride(before) {
      const now = nav.seats.get(before?.id);
      if (!now || now.rides || body.airborne) return;
      const turn = ((now.r - before.r) * Math.PI) / 2;
      const moved = Math.hypot(now.x - before.x, now.z - before.z, now.y - before.y);
      if (moved < 0.01 && !turn) return;
      // Same place on the furniture as before.
      const c = Math.cos(turn);
      const s = Math.sin(turn);
      const dx = body.pos.x - before.place.x;
      const dz = body.pos.z - before.place.z;
      body.carry(now.place.x + dx * c + dz * s, now.y, now.place.z + dz * c - dx * s, turn);
      if (body.busy) mind.startOver();
      step(0);
    },
    // part: what was touched, the pet itself or its ball.
    tap(part) {
      if (ball?.owns(part) && !ball.held) mind.throwBall();
      else mind.pet();
    },
    // Fewer layers of fur for slow devices: only every other one.
    economize() {
      const { layer } = rig.coat.geometry.attributes;
      const count = Math.floor(layer.count / 2);
      for (let i = 0; i < count; i++) layer.setX(i, (i + 1) / count);
      layer.needsUpdate = true;
      rig.coat.geometry.instanceCount = count;
    },
    notice(id) { mind.notice(id); },
    invite: (id) => state === "living" && mind.invite(id),
    update(time) {
      const dt = last === null ? 0 : Math.min(0.1, Math.max(0, time - last));
      last = time;
      if (state !== "living" || dt === 0) return;
      if (waiting && time - mapped >= REMAP_SECONDS) this.setLayout(...waiting);
      mind.update(dt);
      step(dt);
    },
    dispose() {
      for (const s of spheres) s.w = 0;
      effects.dispose();
      ball?.dispose();
      rig.dispose();
      furMaterial.dispose();
    },
  };
}
