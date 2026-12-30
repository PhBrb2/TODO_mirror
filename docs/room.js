// 3D view of the reward room: renderer, camera and frame loop.
//   room-layout.js       where items may stand
//   room-arrange.js      finds a nice place for everything the player has not placed
//   room-geometry.js     modelling toolkit
//   room-models.js       furniture and decorations, room-models-cozy.js and room-models-playful.js
//                        the second and third collection, room-models-lounge.js and
//                        room-models-treats.js the fourth
//   room-looks.js        colours and materials the player bought for items
//   room-parts.js        colours and building blocks of the models
//   room-animations.js   items with moving parts
//   room-animations-playful.js  items that do something when tapped, with room-birds.js,
//                        room-ivy.js, room-vacuum.js and room-sky.js
//   room-animations-lounge.js  claw machine, pinball, basketball and Christmas tree
//   room-wind.js         the fan and its wind
//   room-pet.js          the cat or dog and everything it does (room-pet-*.js, room-cat*.js, room-dog*.js)
//   room-shell.js        floor, walls, window
//   room-lighting.js     soft light and shadows
//   room-textures.js     wood, fabric, stone and other surfaces
//   room-sunbeam.js      sun rays and dust in the window light
//   room-scene.js        keeps the scene in sync with the game state
//   room-recovery.js     repairs a page mixed from two versions
//   room-glide.js        the view follows the finger and glides on
//   room-interaction.js  selecting, moving and turning items
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createGlide } from "./room-glide.js";
import { createInteraction } from "./room-interaction.js";
import { roomSizeForLevel, WALL_HEIGHT } from "./room-layout.js";
import { createLighting } from "./room-lighting.js";
import { reloadFresh } from "./room-recovery.js";
import { createRoomScene } from "./room-scene.js";
import { GROWTH, SHOP_ITEMS } from "./game-constants.js";
import { ICONS } from "./game-icons.js";
import { Game } from "./game.js";

const CAMERA_FOV = 20;
const CAMERA_AZIMUTH = Math.PI / 4;
const CAMERA_POLAR = THREE.MathUtils.degToRad(57);
// A resting room only breathes; the full frame rate is kept for touches and for a
// pet on its way.
const IDLE_FRAME_MS = 1000 / 30;
const ACTIVE_MS = 400;
const SLOW_FRAME_MS = 55;
const SLOW_FRAMES_LIMIT = 8;
const MAX_PIXEL_RATIO = 2;
const MIN_PIXEL_RATIO = 0.5;
const DOME_MAPS_PER_FRAME = 5;
const MARGIN_PX = 10;
const CHEST_RING_START_GAP = 5 / 360;

// By default everything is sorted by its material first. All items have their own one,
// so they would be drawn in the order they were made, and the light worked out for many
// points that something nearer covers later. Together they still share one shader.
function nearestFirst(a, b) {
  return a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || a.z - b.z || a.id - b.id;
}

function createRoom(container, getSceneDesc) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
  let pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.setOpaqueSort(nearestFirst);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 1, 200);
  const lighting = createLighting(renderer, scene);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const room = createRoomScene({ scene, camera, lighting, reducedMotion });
  let shaderFailed = false;
  renderer.debug.onShaderError = (gl, program, vertexShader, fragmentShader) => {
    console.error("Room shader failed", gl.getProgramInfoLog(program), gl.getShaderInfoLog(vertexShader), gl.getShaderInfoLog(fragmentShader));
    if (shaderFailed) return;
    shaderFailed = true;
    if (!reloadFresh()) setTimeout(() => lighting.simplify());
  };

  let controls = null;
  let fitDistance = 0;

  // Registered before the camera controls, so that grabbing an item can switch
  // them off for the very same touch.
  const interaction = createInteraction({
    camera,
    domElement: renderer.domElement,
    room,
    setCameraEnabled: (enabled) => { controls.enabled = enabled; },
    onMove(id, spot) {
      // Everything else stays where it is, instead of making way for the moved item.
      const layout = { ...room.layout, [id]: spot };
      if (examplePlacements) examplePlacements = examplePlacements.map((p) => ({ ...p, spot: layout[p.itemId] || p.spot }));
      else Game.moveRoomItem(id, layout, room.size);
      refresh();
    },
    onSelect: () => window.dispatchEvent(new CustomEvent("room-item-selected")),
    // Returns true if the tap did something else than selecting or turning the
    // item, "select" if it did something and the item should be selected as well.
    onItemTap(id, part) {
      if (id === "fan") {
        room.toggleFan();
        return "select";
      }
      if (id === "cat") {
        room.pet.tap(part);
        window.dispatchEvent(new CustomEvent("pet-tapped"));
        return true;
      }
      if (room.tap(id)) {
        if (GROWTH[id] && !examplePlacements) tellGrowth(id);
        return "select";
      }
      if (id !== "pedestal" || examplePlacements) return false;
      const chest = nextChest();
      if (!chest || !Game.chestReady(chest)) return false;
      Game.openChest(chest);
      return true;
    },
    onBackgroundDoubleTap: () => resetView(),
  });

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableRotate = false;
  controls.mouseButtons.LEFT = THREE.MOUSE.PAN;
  controls.touches.ONE = THREE.TOUCH.PAN;
  controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;
  const glide = createGlide(camera, controls);
  renderer.domElement.addEventListener("pointerdown", glide.stop);

  const viewDirection = new THREE.Vector3().setFromSphericalCoords(1, CAMERA_POLAR, CAMERA_AZIMUTH);
  const center = new THREE.Vector3();
  const corner = new THREE.Vector3();

  function topInset() {
    const bar = document.querySelector(".daily-progress");
    return bar ? bar.getBoundingClientRect().bottom : 0;
  }

  // Screen rectangle (in NDC) covered by the room from the default direction.
  function extentAt(distance) {
    camera.clearViewOffset();
    camera.position.copy(center).addScaledVector(viewDirection, distance);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    const s = room.size;
    const e = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    const points = [
      [-0.85, WALL_HEIGHT + 0.3, -0.85], [-0.85, WALL_HEIGHT + 0.3, s], [s, WALL_HEIGHT + 0.3, -0.85],
      [-0.85, -1, s + 1], [s + 0.9, -1, 0], [s, -1.5, s], [3, -1.3, s + 2.1], [s + 0.2, 6.2, -1.8],
    ];
    for (const p of points) {
      corner.set(...p).project(camera);
      e.x0 = Math.min(e.x0, corner.x);
      e.x1 = Math.max(e.x1, corner.x);
      e.y0 = Math.min(e.y0, corner.y);
      e.y1 = Math.max(e.y1, corner.y);
    }
    return e;
  }

  // Finds the camera distance at which the room fills the free part of the view.
  function fitView(keepUserView) {
    if (!keepUserView) glide.stop();
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const inset = Math.min(topInset(), height * 0.4);
    const relative = keepUserView && fitDistance
      ? camera.position.clone().sub(controls.target).multiplyScalar(1 / fitDistance)
      : null;
    const pan = relative ? controls.target.clone().sub(center) : null;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    center.set(room.size / 2, WALL_HEIGHT * 0.32, room.size / 2);
    const roomX = Math.max(40, width - MARGIN_PX * 2) / width * 2;
    const roomY = Math.max(40, height - inset - MARGIN_PX * 2) / height * 2;
    let near = 10;
    let far = 400;
    for (let i = 0; i < 24; i++) {
      const mid = (near + far) / 2;
      const e = extentAt(mid);
      if (e.x1 - e.x0 > roomX || e.y1 - e.y0 > roomY) near = mid;
      else far = mid;
    }
    const e = extentAt(far);
    fitDistance = far;
    camera.near = Math.max(1, far * 0.08);
    camera.far = far * 1.6 + 40;
    // Slide the picture so that the room sits in the middle of the free area.
    const offsetX = ((e.x0 + e.x1) / 4) * width;
    const offsetY = (-(e.y0 + e.y1) / 4) * height - inset / 2;
    camera.setViewOffset(width, height, offsetX, offsetY, width, height);

    controls.minDistance = far * 0.22;
    controls.maxDistance = far * 1.15;
    if (relative) {
      controls.target.copy(center).add(pan);
      camera.position.copy(controls.target).addScaledVector(relative, far);
    } else {
      controls.target.copy(center);
    }
    controls.update();
  }

  function resetView() {
    fitView(false);
  }

  // Brings an item close, or shows the whole room again (null).
  function focusOn(id) {
    fitView(false);
    const item = room.items.get(id);
    if (!item) return;
    // The glow of the selection would tint the colours.
    interaction.clearSelection();
    const ball = new THREE.Box3().setFromObject(item.body.children[0]).getBoundingSphere(new THREE.Sphere());
    const distance = (ball.radius * 1.5 + 0.8) / Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));
    controls.target.copy(ball.center);
    camera.position.copy(ball.center).addScaledVector(viewDirection, Math.max(controls.minDistance, Math.min(fitDistance, distance)));
    controls.update();
  }

  // Panning must not lose the room.
  function clampPan() {
    const reach = room.size * 0.6;
    corner.copy(controls.target).sub(center);
    const length = corner.length();
    if (length <= reach) return;
    corner.multiplyScalar(reach / length - 1);
    controls.target.add(corner);
    camera.position.add(corner);
  }

  function resize() {
    renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
    fitView(true);
    lighting.update();
    draw();
  }

  function refresh() {
    if (interaction.isDragging()) return;
    const grew = room.apply(getSceneDesc());
    if (!examplePlacements) Game.keepAutoSpots(room.layout, room.size);
    interaction.sync();
    if (!grew) return;
    fitView(false);
    // All shadow maps cover another space now, so none of the old ones may stay.
    lighting.update();
  }

  function draw() {
    lighting.animateBeam(reducedMotion ? 0 : performance.now() / 1000, renderer.domElement, camera);
    renderer.render(scene, camera);
  }

  function reduceQuality() {
    if (pixelRatio <= 1 && !economical) {
      economical = true;
      lighting.economize();
      room.pet?.economize();
      return;
    }
    const lowest = pixelRatio > 1 ? 1 : MIN_PIXEL_RATIO;
    if (pixelRatio <= lowest) return;
    pixelRatio = Math.max(lowest, pixelRatio * 0.75);
    renderer.setPixelRatio(pixelRatio);
  }

  let economical = false;
  let animating = true;
  let lastFrame = 0;
  let lastActive = 0;
  controls.addEventListener("change", () => { lastActive = performance.now(); });
  let lastChestTick = 0;
  let slowFrames = 0;

  function covered() {
    return Boolean(document.querySelector(".shop-overlay:not(.hidden)"));
  }

  function renderFrame(now) {
    if (glide.update(now / 1000)) lastActive = now;
    controls.update();
    clampPan();
    room.animate(now / 1000, !covered());
    lighting.update(DOME_MAPS_PER_FRAME);
    draw();
  }

  function animate(now) {
    if (!animating) return;
    requestAnimationFrame(animate);
    const active = interaction.isDragging() || room.pet?.moving || now - lastActive < ACTIVE_MS;
    if (!active && now - lastFrame < IDLE_FRAME_MS - 4) return;
    const elapsed = now - lastFrame;
    lastFrame = now;
    if (container.clientHeight < 40) return;
    // Slow devices get fewer pixels rather than a stuttering room.
    slowFrames = elapsed > SLOW_FRAME_MS && elapsed < 3000 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > SLOW_FRAMES_LIMIT) {
      slowFrames = 0;
      reduceQuality();
    }
    if (now - lastChestTick >= 1000) {
      lastChestTick = now;
      refresh();
    }
    renderFrame(now);
  }

  refresh();
  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(animate);

  return {
    refresh,
    focusOn,
    get selectedItem() { return interaction.getSelected(); },
    renderFrame,
    camera,
    get pet() { return room.pet; },
    reduceQuality,
    setVisibleHeightRatio(ratio) {
      container.style.height = Math.min(100, Math.max(0, ratio * 100)) + "%";
      resize();
    },
    stop() { animating = false; },
    room,
    // Page coordinates of an item, for tests.
    screenPosition(id) {
      const item = room.items.get(id);
      if (!item) return null;
      new THREE.Box3().setFromObject(item.body.children[0]).getCenter(corner).project(camera);
      const rect = renderer.domElement.getBoundingClientRect();
      return { x: rect.left + (corner.x * 0.5 + 0.5) * rect.width, y: rect.top + (0.5 - corner.y * 0.5) * rect.height };
    },
    dispose() {
      animating = false;
      window.removeEventListener("resize", resize);
      interaction.dispose();
      controls.dispose();
      room.dispose();
      lighting.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

// While the example room is shown: every item of the shop, with the spots the
// player gave them. Kept in memory only, so the player's own room, items and coins
// stay untouched and a reload always leads back to them.
let examplePlacements = null;

function setExample(shown) {
  examplePlacements = shown ? SHOP_ITEMS.map((item) => ({ itemId: item.id, spot: null })) : null;
  window.Room.lastInstance.refresh();
}

// A look that is shown on an item without being bought: { itemId, lookId }.
let triedLook = null;

function tryLook(itemId, lookId) {
  triedLook = lookId === null ? null : { itemId, lookId };
  window.Room.lastInstance.refresh();
}

function wornLooks() {
  const looks = Object.fromEntries(Object.entries(Game.state.looks).map(([id, { used }]) => [id, used]));
  if (triedLook) looks[triedLook.itemId] = triedLook.lookId;
  return looks;
}

function describeRoom() {
  const level = Game.levelFromXp(Game.state.xp);
  if (!examplePlacements) {
    return {
      size: roomSizeForLevel(level), placements: Game.state.placedItems, seed: Game.state.roomSeed, companion: Game.state.companion, chest: describeChest(),
      growth: Object.fromEntries(Object.keys(GROWTH).map((id) => [id, Game.plantGrowth(id)])),
      looks: wornLooks(),
    };
  }
  return {
    size: roomSizeForLevel(Math.max(level, ...SHOP_ITEMS.map((item) => item.minLevel))),
    placements: examplePlacements,
    seed: 0,
    companion: Game.state.companion,
    chest: { state: "ready", fraction: 0 },
    growth: {}, // everything fully grown
    looks: wornLooks(),
  };
}

function tellGrowth(id) {
  const percent = Math.floor(Game.plantGrowth(id) * 100);
  Game.emitToast(percent < 100
    ? `${ICONS.herb} ${percent}% grown ${ICONS.emDash} every completed task helps it grow`
    : `${ICONS.herb} Fully grown and in bloom`);
}

window.Room = { create: createRoom, setExample, tryLook, isExample: () => examplePlacements !== null };

function nextChest() {
  const unopened = Game.state.chests.filter((c) => !c.opened);
  if (unopened.length === 0) return null;
  const readyAt = (c) => c.earnedAt + (c.openDelayMs ?? Game.CHEST_OPEN_MS);
  return unopened.find((c) => Game.chestReady(c)) ||
    unopened.reduce((a, b) => (readyAt(a) <= readyAt(b) ? a : b));
}

// Part of the circle covered by the countdown ring. Even a brand-new chest starts
// with a small gap, so that the ring reads as a countdown.
function chestRingFraction(chest) {
  const delay = chest.openDelayMs ?? Game.CHEST_OPEN_MS;
  const remaining = Math.min(delay, Math.max(0, delay - (Date.now() - chest.earnedAt)));
  return (remaining / delay) * (1 - CHEST_RING_START_GAP);
}

function describeChest() {
  const chest = nextChest();
  if (!chest) return { state: "none", fraction: 0 };
  return { state: Game.chestReady(chest) ? "ready" : "locked", fraction: chestRingFraction(chest) };
}

const container = document.getElementById("room-view");
if (container) {
  const instance = createRoom(container, describeRoom);
  window.addEventListener("game-state-changed", () => instance.refresh());
  window.Room.lastInstance = instance;
  window.dispatchEvent(new CustomEvent("room-ready"));
}
