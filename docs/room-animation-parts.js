// Building blocks for items with moving parts, see room-animations.js.
import * as THREE from "three";
import { ModelBuilder } from "./room-geometry.js";

export function part(parent, material, build, at = [0, 0, 0]) {
  const b = new ModelBuilder();
  build(b);
  const mesh = new THREE.Mesh(b.build(), material);
  mesh.receiveShadow = true;
  mesh.position.set(...at);
  parent.add(mesh);
  return mesh;
}

// Denser than the halos of lamps, so that white steam shows on a bright floor too.
let cloudTexture = null;
export function cloud() {
  if (cloudTexture) return cloudTexture;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,0.95)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.6)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  cloudTexture = new THREE.CanvasTexture(canvas);
  return cloudTexture;
}

// A soft round dot for sparks, bubbles and smoke. Unlike the halos of lamps it is
// hidden by whatever stands in front of it.
export function dot(parent, map, color) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity: 0, depthWrite: false }));
  sprite.raycast = () => {};
  parent.add(sprite);
  return sprite;
}

// How the item reacts to the pet: react(what, time, kind), see touch in room-pet-mind.js. kind: cat or dog.
export const reacting = (update, react) => Object.assign(update, { react });

// A picture that is drawn anew several times a second.
export function createScreen(geometry, width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map });
  material.addEventListener("dispose", () => map.dispose());
  const mesh = new THREE.Mesh(geometry, material);
  return { mesh, ctx: canvas.getContext("2d"), width, height, changed: () => { map.needsUpdate = true; } };
}

// Marks what the pet follows with its eyes.
export const watchable = (object, update) => Object.assign(update, { focus: object });

// Seconds since the last call, never more than a tenth.
export function stopwatch() {
  let last = null;
  return (time) => {
    const dt = last === null ? 0 : Math.min(0.1, Math.max(0, time - last));
    last = time;
    return dt;
  };
}

// Many copies of one small thing in a single draw call: snow, drops, popcorn.
// They are not lit, so their shading has to be in their colours.
export function swarm(parent, geometry, count) {
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true }), count);
  mesh.frustumCulled = false;
  mesh.raycast = () => {};
  parent.add(mesh);
  const ghost = new THREE.Object3D();
  const put = (i, x, y, z, size, turn = 0, stretch = 1) => {
    ghost.position.set(x, y, z);
    ghost.rotation.set(turn, turn * 1.7, 0);
    ghost.scale.set(size, size * stretch, size);
    ghost.updateMatrix();
    mesh.setMatrixAt(i, ghost.matrix);
  };
  for (let i = 0; i < count; i++) put(i, 0, 0, 0, 0);
  return { put, hide: (i) => put(i, 0, 0, 0, 0), changed: () => { mesh.instanceMatrix.needsUpdate = true; } };
}

// Clear glass: only its edges and a highlight can be seen.
export function glass(parent, geometry, at = [0, 0, 0]) {
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `
varying vec3 vNormalView;
varying vec3 vToEye;
varying vec3 vNormalRoom;
void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vNormalView = normalMatrix * normal;
  vNormalRoom = mat3(modelMatrix) * normal;
  vToEye = -view.xyz;
  gl_Position = projectionMatrix * view;
}`,
    fragmentShader: `
varying vec3 vNormalView;
varying vec3 vToEye;
varying vec3 vNormalRoom;
void main() {
  vec3 n = normalize(vNormalView);
  float edge = pow(1.0 - clamp(dot(n, normalize(vToEye)), 0.0, 1.0), 2.4);
  vec3 r = normalize(vNormalRoom);
  float shine = smoothstep(0.945, 0.995, dot(r, normalize(vec3(-0.10, 0.80, 0.62)))) * 0.6;
  shine += smoothstep(0.985, 0.996, dot(r, normalize(vec3(0.62, 0.55, 0.60)))) * 0.45;
  gl_FragColor = vec4(mix(vec3(0.72, 0.87, 1.0), vec3(1.0), shine), clamp(0.07 + 0.62 * edge + shine, 0.0, 0.95));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.renderOrder = 1;
  parent.add(mesh);
  return mesh;
}

let notePicture = null;
function note() {
  if (notePicture) return notePicture;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext("2d");
  ctx.lineJoin = ctx.lineCap = "round";
  for (const [grow, color] of [[9, "#ffffff"], [0, "#4f6fe0"]]) {
    ctx.fillStyle = ctx.strokeStyle = color;
    for (const [x, y] of [[30, 70], [64, 62]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 12 + grow / 2, 9 + grow / 2, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineWidth = 6 + grow;
    ctx.beginPath();
    ctx.moveTo(40, 68);
    ctx.lineTo(40, 26);
    ctx.lineTo(74, 18);
    ctx.lineTo(74, 60);
    ctx.stroke();
    ctx.lineWidth = 11 + grow;
    ctx.beginPath();
    ctx.moveTo(41, 30);
    ctx.lineTo(73, 22);
    ctx.stroke();
  }
  notePicture = new THREE.CanvasTexture(canvas);
  notePicture.colorSpace = THREE.SRGBColorSpace;
  return notePicture;
}

// Musical notes that float up one after another. sing(x, y, z) sends one off.
export function notes(parent, count = 5) {
  const sprites = Array.from({ length: count }, () => ({ sprite: dot(parent, note(), 0xffffff), age: Infinity, from: [0, 0, 0], side: 1 }));
  for (const { sprite } of sprites) sprite.material.toneMapped = false;
  let next = 0;
  return {
    sing(...from) {
      Object.assign(sprites[next], { age: 0, from, side: next % 2 ? 1 : -1 });
      next = (next + 1) % count;
    },
    update(dt) {
      for (const n of sprites) {
        n.age += dt;
        const u = n.age / 2.2;
        n.sprite.visible = u < 1;
        if (u >= 1) continue;
        const [x, y, z] = n.from;
        n.sprite.position.set(x + n.side * (0.1 + 0.22 * u) + Math.sin(n.age * 4) * 0.05, y + u * 0.85, z + 0.12 * u);
        n.sprite.scale.setScalar(0.3 * Math.min(1, n.age * 6));
        n.sprite.material.opacity = Math.min(1, (1 - u) * 2.5);
      }
    },
  };
}
