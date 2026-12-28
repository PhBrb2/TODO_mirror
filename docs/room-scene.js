// Contents of the room: shell, items, reward chest, lamps and small animations.
import * as THREE from "three";
import { createAnimation } from "./room-animations.js";
import { createPet } from "./room-pet.js";
import { surfacePoints } from "./room-pet-space.js";
import { applyLook } from "./room-looks.js";
import { createSky } from "./room-sky.js";
import { createWind } from "./room-wind.js";
import { buildChestBody, buildChestLid, buildClockHand, CHEST_HINGE, ITEM_LIGHTS, itemGeometry } from "./room-models.js";
import { resolveLayout } from "./room-arrange.js";
import { ITEMS, spotTransform, WALL_HEIGHT, WINDOW, windowCenter } from "./room-layout.js";
import { SHELL_WALL_DEPTH, shellGeometry } from "./room-shell.js";
import { OCCLUDER_LAYER } from "./room-lighting.js";

const QUARTER = Math.PI / 2;
const DROP_SECONDS = 0.75;
const RING_COLOR = 0xffc04d;

function canvasTexture(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function haloTexture() {
  return canvasTexture(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,0.75)");
    g.addColorStop(0.25, "rgba(255,255,255,0.32)");
    g.addColorStop(0.6, "rgba(255,255,255,0.08)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });
}

function backgroundTexture() {
  return canvasTexture(256, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#d3dcfb");
    g.addColorStop(0.55, "#c3cdf6");
    g.addColorStop(1, "#b2bcef");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const r = ctx.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, h * 0.5);
    r.addColorStop(0, "rgba(255,255,255,0.35)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = r;
    ctx.fillRect(0, 0, w, h);
  });
}

// Bright summer garden seen through the window.
function gardenTexture() {
  return canvasTexture(256, 220, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#a9dcff");
    sky.addColorStop(0.5, "#e2f5ff");
    sky.addColorStop(1, "#fff6d8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const blob = (x, y, r, color, alpha = 1) => {
      const g = ctx.createRadialGradient(x, y - r * 0.25, r * 0.2, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(0.86, color);
      g.addColorStop(1, color + "00");
      ctx.globalAlpha = alpha;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };
    for (const [x, y, r] of [[60, 48, 20], [84, 42, 26], [110, 50, 19], [196, 72, 16], [214, 68, 20]]) blob(x, y, r, "#ffffff", 0.9);
    for (const [x, y, r] of [[10, 170, 46], [70, 178, 42], [128, 168, 50], [190, 176, 44], [246, 164, 50]]) blob(x, y, r, "#cdeb9a");
    for (const [x, y, r] of [[-4, 208, 48], [46, 216, 44], [104, 210, 42], [160, 218, 46], [222, 206, 52]]) blob(x, y, r, "#a5d873");
    ctx.globalAlpha = 1;
    const sun = ctx.createRadialGradient(w * 0.8, h * 0.2, 0, w * 0.8, h * 0.2, w * 0.7);
    sun.addColorStop(0, "rgba(255,246,205,0.95)");
    sun.addColorStop(1, "rgba(255,240,190,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
  });
}

// Furniture that gives way when the pet lands on it, and how high it sits there.
const SOFT = new Set(["beanbag", "pouf", "cushions"]);
const SEAT_HEIGHT = 1.1;

const SPOT_FIELDS = ["on", "wall", "x", "z", "r", "u", "v"];
const sameLayout = (a, b) =>
  Object.keys(b).every((id) => id in a && SPOT_FIELDS.every((k) => a[id]?.[k] === b[id]?.[k]));

export function createRoomScene({ scene, camera, lighting, reducedMotion }) {
  const root = new THREE.Group();
  const items = new Map(); // itemId -> { group, body, material, animate }
  const halo = haloTexture();
  const bounds = new THREE.Box3();
  let shell = null;
  let layout = {};
  let size = 0;
  let layoutKey = "";
  let firstBuild = true;
  let chest = null;
  let chestInfo = { state: "none", fraction: 0 };
  let clockHands = null;
  let pet = null;
  let petKind = "cat";
  let lastTime = 0;
  const wind = createWind();
  const sky = createSky(scene, camera);
  let growth = {};
  const shapeOf = (id) => (items.get(id).points ??= surfacePoints(items.get(id).body));
  // What items with moving parts get to know about the room, see createAnimation().
  const world = {
    halo, sky, reducedMotion,
    size: () => size,
    layout: () => layout,
    growth: (id) => growth[id] ?? 1,
    // Points on the surface of an item, see surfacePoints().
    shapeOf,
    // Where the cat or dog is, or null.
    pet: () => pet?.body.pos ?? null,
    addSolid: (parent, geometry, material) => addMesh(parent, geometry, material),
    changed: () => lighting.invalidate(bounds),
  };
  const drops = new Map(); // itemId -> start time, null while waiting
  scene.add(root);
  scene.background = backgroundTexture();

  function addMesh(parent, geometry, material = lighting.createMaterial()) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.layers.enable(OCCLUDER_LAYER);
    parent.add(mesh);
    return mesh;
  }

  function addHalo(parent, [x, y, z, scale], color, opacity) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: halo, color, opacity, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    }));
    sprite.position.set(x, y, z);
    sprite.scale.setScalar(scale);
    sprite.raycast = () => {};
    sprite.userData.opacity = opacity;
    parent.add(sprite);
    return sprite;
  }

  // ---- Shell -----------------------------------------------------------------

  function buildShell() {
    if (shell) {
      root.remove(shell);
      shell.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (o.material.map && o.material.map !== halo) o.material.map.dispose();
          o.material.dispose();
        }
      });
    }
    shell = new THREE.Group();
    root.add(shell);
    addMesh(shell, shellGeometry(size));
    const center = windowCenter(size);
    const height = WINDOW.top - WINDOW.bottom;

    const garden = new THREE.Mesh(
      new THREE.PlaneGeometry(WINDOW.width, height),
      new THREE.MeshBasicMaterial({ map: gardenTexture(), toneMapped: false })
    );
    garden.rotation.y = QUARTER;
    garden.position.set(-SHELL_WALL_DEPTH * 0.55, WINDOW.bottom + height / 2, center);
    shell.add(garden);
    addHalo(shell, [0.3, WINDOW.bottom + height * 0.5, center, 8], 0xffd9a0, 0.4);

    // Soft shadow of the whole island on the backdrop.
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(size * 2.1, size * 2.1),
      new THREE.MeshBasicMaterial({ map: halo, color: 0x5a63b8, transparent: true, opacity: 0.55, depthWrite: false })
    );
    shadow.rotation.x = -QUARTER;
    shadow.position.set(size / 2 + 0.4, -1.9, size / 2 + 0.4);
    shadow.raycast = () => {};
    shell.add(shadow);

    bounds.set(new THREE.Vector3(-SHELL_WALL_DEPTH, -1.5, -SHELL_WALL_DEPTH), new THREE.Vector3(size + 0.5, WALL_HEIGHT + 0.3, size + 1));
    lighting.aimSun(size, center);
  }

  // ---- Items -------------------------------------------------------------------

  function createItem(id) {
    if (ITEMS[id].kind === "pet") return addPet(id);
    const group = new THREE.Group();
    const body = new THREE.Group();
    const material = lighting.createMaterial();
    group.userData.itemId = id;
    group.add(body);
    addMesh(body, itemGeometry(id), material);
    const light = ITEM_LIGHTS[id];
    if (light) addHalo(body, light.halo, 0xffb765, 0.6);
    if (id === "pedestal") chest = createChest(body, material);
    if (id === "clock") clockHands = createClockHands(body, material);
    const animate = createAnimation(id, { body, material, halo, world });
    root.add(group);
    return { group, body, material, animate, wind: material.userData.wind, onWall: Boolean(layout[id]?.wall) };
  }

  // The pet does something to an item: the item may react, and soft ones give way.
  function touch(id, what) {
    const item = items.get(id);
    item?.animate?.react?.(what, lastTime, petKind);
    if (what === "land" && SOFT.has(id)) (item.squash ??= { by: 0, speed: 0 }).speed += 0.9;
  }

  function squashSoftItems(dt) {
    for (const [id, item] of items) {
      const { squash } = item;
      if (!squash || drops.has(id)) continue;
      const goal = pet?.mind.seat?.item === id ? 0.035 : 0;
      for (let left = dt; left > 1e-5; left -= 1 / 120) {
        const h = Math.min(left, 1 / 120);
        squash.speed += ((goal - squash.by) * 190 - squash.speed * 11) * h;
        squash.by += squash.speed * h;
      }
      if (Math.abs(squash.by - goal) + Math.abs(squash.speed) < 0.001) squash.by = goal;
      if (Math.abs(1 - squash.by - item.body.scale.y) < 0.0004) continue;
      item.body.scale.set(1 + squash.by * 0.5, 1 - squash.by, 1 + squash.by * 0.5);
      lighting.invalidate(bounds);
    }
  }

  // Walks around by itself instead of being placed.
  function addPet(id) {
    const group = new THREE.Group();
    const material = lighting.createMaterial({ companion: true });
    group.userData.itemId = id;
    root.add(group);
    pet = createPet({
      kind: petKind, parent: root, group, material, lighting, reducedMotion,
      viewer: () => camera.position.clone().multiplyScalar(0.4),
      touch,
      solid: addMesh,
      changed: () => lighting.invalidate(bounds),
      sag: (item) => (items.get(item)?.squash?.by || 0) * SEAT_HEIGHT,
      shapeOf,
      vehicle: () => items.get("vacuum")?.animate?.vehicle ?? null,
      prey: () => (layout.ivy && items.get("ivy")?.animate?.prey) || null,
      focusOf: (item) => items.get(item)?.animate?.focus ?? null,
    });
    return { group, body: group, material, animate: null, wind: material.userData.wind, onWall: false, pet: true };
  }

  function createChest(parent, material) {
    const group = new THREE.Group();
    addMesh(group, buildChestBody(), material);
    const lid = addMesh(group, buildChestLid(), material);
    lid.position.set(...CHEST_HINGE);
    const glow = addHalo(group, [0, 1.0, 0.1, 3], 0xffcf6b, 0);
    const ring = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ color: RING_COLOR, side: THREE.DoubleSide, transparent: true, opacity: 0.9, toneMapped: false })
    );
    ring.rotation.x = -QUARTER;
    ring.position.y = 0.05;
    ring.raycast = () => {};
    parent.add(group, ring);
    return { group, lid, glow, ring, shownState: null, shownFraction: -1 };
  }

  // looks: { itemId: id of the look it wears }
  function applyLooks(looks) {
    for (const [id, item] of items) {
      const look = looks[id] ?? null;
      if (item.look === look) continue;
      item.look = look;
      applyLook(id, item, look, reducedMotion ? null : halo);
    }
  }

  function createClockHands(parent, material) {
    const hour = addMesh(parent, buildClockHand(0.3, 0.055), material);
    const minute = addMesh(parent, buildClockHand(0.44, 0.04), material);
    hour.position.z = 0.235;
    minute.position.z = 0.255;
    return { hour, minute };
  }

  function placeAll(shownLayout) {
    for (const [id, item] of items) {
      if (item.pet) continue;
      const spot = shownLayout[id];
      item.group.visible = Boolean(spot) && drops.get(id) !== null;
      if (!spot) continue;
      const t = spotTransform(spot, shownLayout);
      item.group.position.set(t.x, t.y + rugLift(id, spot), t.z);
      item.group.rotation.y = t.r * QUARTER;
    }
    updateLamps();
  }

  // Overlapping rugs would flicker if they were at the same height.
  function rugLift(id, spot) {
    if (ITEMS[id].kind === "rug") return { roundrug: 0, rug: 0.012, doormat: 0.024 }[id] || 0;
    return spot.on || spot.wall ? 0 : 0.002;
  }

  function updateLamps() {
    root.updateMatrixWorld(true);
    const sources = [];
    for (const [id, light] of Object.entries(ITEM_LIGHTS)) {
      const item = items.get(id);
      if (!item || !item.group.visible) continue;
      sources.push({ ...light, position: item.body.localToWorld(new THREE.Vector3(...light.at)) });
    }
    // The brightest ones come first, as only a few can shine at once.
    lighting.setLamps(sources.sort((a, b) => b.power - a.power));
  }

  function updateChest() {
    if (!chest) return;
    const { state, fraction } = chestInfo;
    if (chest.shownState !== state) {
      chest.shownState = state;
      chest.group.visible = state !== "none";
      chest.ring.visible = state === "locked";
      chest.lid.rotation.x = state === "ready" ? -0.42 : 0;
      chest.glow.material.opacity = state === "ready" ? 0.55 : 0;
      chest.glow.userData.opacity = chest.glow.material.opacity;
      lighting.invalidate(bounds);
    }
    if (state === "locked" && Math.abs(chest.shownFraction - fraction) > 0.002) {
      chest.shownFraction = fraction;
      chest.ring.geometry.dispose();
      chest.ring.geometry = new THREE.RingGeometry(1.14, 1.26, 64, 1, Math.PI / 2, Math.PI * 2 * fraction);
    }
  }

  return {
    root,
    items,
    bounds,
    get layout() { return layout; },
    get size() { return size; },
    itemGroups: () => [...items.values()].filter((i) => i.group.visible).map((i) => i.group),
    toggleFan: () => wind.toggle(),
    // Returns whether the item does something when it is tapped.
    tap(id) {
      const act = !reducedMotion && items.get(id)?.animate?.tap;
      if (!act) return false;
      act(lastTime);
      // The pet may join in. It doesn't ride every time.
      if (id !== "vacuum" || Math.random() < 0.6) pet?.invite(id);
      return true;
    },
    get pet() { return pet; },
    invalidate: () => lighting.invalidate(bounds),

    // desc: { size, placements, seed, companion, chest: { state, fraction }, growth: { itemId: 0..1 },
    // looks: { itemId: lookId } }. Returns true if the room changed its size.
    apply(desc) {
      const resized = this.arrange(desc);
      applyLooks(desc.looks);
      return resized;
    },

    arrange(desc) {
      chestInfo = desc.chest;
      growth = desc.growth;
      const key = JSON.stringify([desc.size, desc.placements, desc.seed, desc.companion]);
      if (key === layoutKey) {
        updateChest();
        return false;
      }
      layoutKey = key;
      const resized = desc.size !== size;
      if (resized) {
        size = desc.size;
        buildShell();
      }
      const before = layout;
      layout = resolveLayout(desc.placements, size, desc.seed);
      if (!resized && items.size === desc.placements.length && petKind === desc.companion && sameLayout(before, layout)) {
        updateChest();
        return false;
      }
      const known = items.size;
      const swapped = pet !== null && petKind !== desc.companion;
      petKind = desc.companion;
      const arrivals = [];
      const owned = new Set(desc.placements.map((p) => p.itemId).filter((id) => ITEMS[id]));
      for (const [id, item] of items) {
        if (owned.has(id) && !(item.pet && swapped)) continue;
        root.remove(item.group);
        item.group.traverse((o) => {
          o.geometry?.dispose();
          o.material?.dispose();
        });
        items.delete(id);
        drops.delete(id);
        if (id === "pedestal") chest = null;
        if (id === "clock") clockHands = null;
        if (id === "fan") wind.stop();
        if (item.pet) {
          pet.dispose();
          pet = null;
        }
      }
      for (const id of owned) {
        if (items.has(id)) continue;
        items.set(id, createItem(id));
        if (firstBuild || reducedMotion || ITEMS[id].kind === "pet") continue;
        drops.set(id, null);
        arrivals.push(id);
      }
      placeAll(layout);
      pet?.setLayout(layout, size, { bought: swapped || (!firstBuild && owned.size - known === 1) });
      // The pet has a look at new things, unless the whole room is new to it.
      if (arrivals.length <= 2) arrivals.forEach((id) => pet?.notice(id));
      firstBuild = false;
      updateChest();
      lighting.invalidate(bounds);
      return resized;
    },

    // Shows items at other spots without saving them (while dragging).
    preview(shownLayout) {
      placeAll(shownLayout);
      pet?.setLayout(shownLayout, size, { dragging: true });
      lighting.invalidate(bounds);
    },

    // time in seconds; mayDrop = the room can be seen, so new items may arrive.
    // Returns true while a new item is still falling.
    animate(time, mayDrop) {
      let falling = false;
      for (const [id, start] of drops) {
        const item = items.get(id);
        if (start === null) {
          if (!mayDrop) continue;
          drops.set(id, time);
          item.group.visible = Boolean(layout[id]);
          updateLamps();
        }
        const t = (time - (drops.get(id) ?? time)) / DROP_SECONDS;
        if (t >= 1) {
          item.body.position.y = 0;
          item.body.scale.setScalar(1);
          drops.delete(id);
          updateLamps();
          lighting.invalidate(bounds);
          continue;
        }
        falling = true;
        // Fall, then a soft squash and stretch on landing.
        const land = 0.45;
        const fall = Math.min(1, t / land);
        item.body.position.y = (1 - fall * fall) * 3.2;
        const wobble = t > land ? Math.sin((t - land) * 22) * Math.exp(-(t - land) * 8) * 0.16 : 0;
        item.body.scale.set(1 + wobble, 1 - wobble, 1 + wobble);
        lighting.invalidate(bounds);
      }
      if (clockHands) {
        const now = new Date();
        const minutes = now.getMinutes() + now.getSeconds() / 60;
        clockHands.minute.rotation.z = -(minutes / 60) * Math.PI * 2;
        clockHands.hour.rotation.z = -(((now.getHours() % 12) + minutes / 60) / 12) * Math.PI * 2;
      }
      if (reducedMotion) return falling;
      lighting.flicker(time);
      squashSoftItems(Math.min(0.1, Math.max(0, time - lastTime)));
      lastTime = time;
      wind.update(time, items, size, pet?.moving ? pet.body.pos : null);
      lighting.setWindTime(time);
      for (const item of items.values()) item.glitter?.update(time);
      for (const item of items.values()) item.animate?.(time, { wind: item.wind, fan: wind.state, turned: item.group.rotation.y });
      if (mayDrop) pet?.enter(size);
      pet?.update(time);
      sky.update(time, size);
      if (chest && chestInfo.state === "ready") {
        const beat = Math.sin(time * 3);
        chest.lid.rotation.x = -0.42 - beat * 0.07;
        chest.glow.material.opacity = 0.5 + beat * 0.15;
      }
      return falling;
    },

    dispose() {
      sky.dispose();
      halo.dispose();
      if (scene.background) scene.background.dispose();
    },
  };
}
