// The evening sky that the telescope brings out behind the room: night falls,
// stars light up and a few of them fall.
import * as THREE from "three";
import { cloud } from "./room-animation-parts.js";

const SHOW_SECONDS = 9;
const FADE_SECONDS = 1.2;
const STARS = 90;
const FALLING = 9;

function trail() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 16;
  const ctx = canvas.getContext("2d");
  const picture = ctx.createImageData(128, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 128; x++) {
    // Thin at the end, bright and round at the head.
    const u = x / 118;
    const across = Math.abs(y - 7.5) / 7.5;
    const tail = u < 1 ? Math.max(0, 1 - across / (0.12 + 0.5 * u)) * u ** 1.8 : 0;
    const head = Math.max(0, 1 - Math.hypot((x - 117) / 9, (y - 7.5) / 7.5)) * 1.6;
    picture.data.set([255, 255, 255, Math.min(1, tail + head) * 255], (y * 128 + x) * 4);
  }
  ctx.putImageData(picture, 0, 0);
  return new THREE.CanvasTexture(canvas);
}

// Indigo at the top, a last glow at the bottom.
function dusk() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#232a6b");
  g.addColorStop(0.45, "#3f4699");
  g.addColorStop(0.8, "#7a6cc0");
  g.addColorStop(1, "#b08ad0");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSky(scene, camera) {
  // A plane behind the room that faces the camera.
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const map = trail();
  const light = (color) => ({ color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const night = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: dusk(), ...light(0xffffff) }));
  night.position.z = -0.1;
  night.renderOrder = -3;
  night.raycast = () => {};
  group.add(night);
  const stars = Array.from({ length: STARS }, (_, i) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloud(), ...light(i % 5 ? 0xffffff : 0xffe9a8) }));
    sprite.raycast = () => {};
    sprite.renderOrder = -2;
    group.add(sprite);
    return { sprite, size: 0.12 + Math.random() ** 3 * 0.24, phase: Math.random() * 6 };
  });
  const falling = Array.from({ length: FALLING }, (_, i) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.16).translate(-0.5, 0, 0), new THREE.MeshBasicMaterial({ map, ...light(i % 3 ? 0xffffff : 0xfff0b8) }));
    mesh.raycast = () => {};
    mesh.renderOrder = -1;
    group.add(mesh);
    return { mesh, start: 0.7 + i * 0.75, from: new THREE.Vector2(), angle: 0, length: 0 };
  });
  let shown = Infinity;
  let span = 1; // half the height of what the camera sees at that distance
  let last = 0;

  // Where the plane is, and how much of it can be seen.
  function hang(size) {
    const ray = camera.getWorldDirection(new THREE.Vector3());
    const middle = new THREE.Vector3(size / 2, 1.8, size / 2);
    group.position.copy(middle).addScaledVector(ray, size * 1.7);
    group.quaternion.copy(camera.quaternion);
    span = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.distanceTo(group.position);
  }

  return {
    // More stars fall when it is called again.
    shoot() {
      const again = shown < SHOW_SECONDS - FADE_SECONDS;
      const wide = Math.min(1.3, camera.aspect);
      if (!again) for (const { sprite } of stars) sprite.position.set((Math.random() * 2 - 1) * span * Math.max(1, camera.aspect), (Math.random() * 2 - 1) * span, 0);
      for (const f of falling) {
        f.from.set((Math.random() * 1.7 - 1.1) * span * wide, (0.35 + Math.random() * 0.6) * span);
        f.angle = -0.35 - Math.random() * 0.35;
        f.length = (0.6 + Math.random() * 0.45) * span * Math.min(1, camera.aspect * 1.2);
      }
      shown = again ? FADE_SECONDS : 0;
    },
    update(time, size) {
      const dt = Math.min(0.1, Math.max(0, time - last));
      last = time;
      hang(size);
      if (shown > SHOW_SECONDS) return;
      shown += dt;
      const dark = THREE.MathUtils.clamp(Math.min(shown, SHOW_SECONDS - shown) / FADE_SECONDS, 0, 1);
      group.visible = dark > 0;
      night.material.opacity = dark * 0.96;
      night.scale.set(span * Math.max(1, camera.aspect) * 1.7, span * 1.7, 1);
      for (const { sprite, size: s, phase } of stars) {
        sprite.scale.setScalar(s * span * 0.075);
        sprite.material.opacity = dark * (0.55 + 0.45 * Math.sin(time * 2.2 + phase));
      }
      for (const { mesh, start, from, angle, length } of falling) {
        const u = (shown - start) / 0.95;
        mesh.visible = u > 0 && u < 1;
        if (!mesh.visible) continue;
        const way = length * 1.5 * u;
        mesh.position.set(from.x + Math.cos(angle) * way, from.y + Math.sin(angle) * way, 0.1);
        mesh.rotation.z = angle;
        mesh.scale.set(length * Math.min(1, u * 3), span * 0.38 * Math.min(1, u * 4), 1);
        mesh.material.opacity = Math.min(1, (1 - u) * 2.5) * dark;
      }
    },
    dispose() {
      map.dispose();
      night.material.map.dispose();
      group.traverse((o) => {
        if (o.isMesh) o.geometry.dispose();
        o.material?.dispose();
      });
      scene.remove(group);
    },
  };
}
