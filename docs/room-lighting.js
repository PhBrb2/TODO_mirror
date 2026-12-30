// Lighting for the room. The soft, "rendered" look comes from an ambient light
// that really is a dome of light: DOME_SAMPLES tiny shadow maps are drawn from
// directions all around the open side of the room and stored in one atlas. The
// surface shader looks into each of them, which yields contact shadows, dark
// corners and big soft shadows for any arrangement of items. The atlas is only
// redrawn when something in the room moved, so a resting room costs nothing extra.
import * as THREE from "three";
import { createSunbeam } from "./room-sunbeam.js";
import { TEXTURE } from "./room-geometry.js";
import { TEXTURE_GLSL } from "./room-textures.js";

const GRID = 5;
const DOME_SAMPLES = GRID * GRID;
const TILE = 512;
// The way the sunlight travels.
const SUN_DIRECTION = new THREE.Vector3(1, -0.72, -0.72).normalize();
export const OCCLUDER_LAYER = 1;
const COMPANION_SPHERES = 8;

function domeDirections() {
  const list = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < DOME_SAMPLES; i++) {
    // From straight up (y = 1) down to just above the horizon.
    const y = 1 - (i + 0.5) / DOME_SAMPLES * 0.88;
    const ring = Math.sqrt(1 - y * y);
    list.push(new THREE.Vector3(Math.cos(i * golden) * ring, y, Math.sin(i * golden) * ring));
  }
  return list;
}

// The colour of the sky in each direction, and in w how much of it a floor in the open
// gets. The same for every pixel, so the shader does not work it out again and again.
function domeLights(directions) {
  return directions.map((dir) => {
    // A little brighter on the side of the sun.
    const key = Math.max(0, dir.dot(new THREE.Vector3(-0.40, 0.62, 0.67)));
    const weight = 0.55 + 1.1 * key * key;
    const tint = new THREE.Vector3(0.82, 0.88, 1.18).lerp(new THREE.Vector3(1.02, 0.96, 1.0), Math.min(1, key * 1.25)).multiplyScalar(weight);
    return new THREE.Vector4(tint.x, tint.y, tint.z, weight * dir.y);
  });
}

// Turns a direction by the golden angle: a matrix, column by column.
const GOLDEN = Math.PI * 2 * 0.618034;
const GOLDEN_TURN = [Math.cos(GOLDEN), Math.sin(GOLDEN), -Math.sin(GOLDEN), Math.cos(GOLDEN)].map((v) => v.toFixed(7)).join(", ");

const AMBIENT_PARS = /* glsl */ `
uniform highp sampler2DShadow uDomeMap;
uniform vec4 uDomeRows[${DOME_SAMPLES * 3}];
uniform vec3 uDomeDirections[${DOME_SAMPLES}];
uniform vec4 uDomeLights[${DOME_SAMPLES}];
uniform int uDomeStep;
uniform vec3 uGlow;
varying vec3 vRoomPosition;
varying vec3 vRoomNormal;
varying vec3 vSurface;
varying vec3 vGrain;
uniform vec4 uCompanion[${COMPANION_SPHERES}];
uniform float uCompanionShade;
float companionSun = 1.0;

${TEXTURE_GLSL}
// The pet moves all the time, so it is left out of the shadow maps. A few spheres
// stand for it: how much of the sky they cover, and whether they block the sun.
float companionSky(vec3 position, vec3 normal) {
  float open = 1.0;
  float sunny = 1.0;
  vec3 toSun = vec3(${SUN_DIRECTION.toArray().map((v) => (-v).toFixed(5)).join(", ")});
  for (int i = 0; i < ${COMPANION_SPHERES}; i++) {
    vec3 to = uCompanion[i].xyz - position;
    float r = max(uCompanion[i].w, 0.0001);
    float squared = max(dot(to, to), r * r);
    float facing = max(0.0, dot(normal, to) / sqrt(squared));
    open *= 1.0 - 0.85 * facing * r * r / squared;
    float along = dot(to, toSun);
    float beside = sqrt(max(0.0, dot(to, to) - along * along));
    sunny *= 1.0 - step(0.0, along) * (1.0 - smoothstep(r * 0.72, r * 1.12 + along * 0.05, beside));
  }
  companionSun = mix(1.0, sunny, uCompanionShade);
  return mix(1.0, open, uCompanionShade);
}

vec3 roomAmbient(vec3 position, vec3 normal) {
  float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec3 origin = position + normal * 0.07;
  vec3 light = vec3(0.0);
  float total = 0.0;
  // Turned by the golden angle for each direction.
  float angle = 6.2831853 * noise;
  vec2 spin = vec2(cos(angle), sin(angle)) * (3.2 / ${(TILE * GRID).toFixed(1)});
  for (int i = 0; i < ${DOME_SAMPLES}; i++) {
    if (i > 0) spin = mat2(${GOLDEN_TURN}) * spin;
    if (i % uDomeStep != 0) continue;
    total += uDomeLights[i].w;
    float facing = dot(normal, uDomeDirections[i]);
    if (facing <= 0.0) continue;
    vec4 rx = uDomeRows[i * 3];
    vec4 ry = uDomeRows[i * 3 + 1];
    vec4 rz = uDomeRows[i * 3 + 2];
    vec3 uvz = vec3(dot(rx, vec4(origin, 1.0)), dot(ry, vec4(origin, 1.0)), dot(rz, vec4(origin, 1.0)));
    float open = 0.5 * (texture(uDomeMap, uvz + vec3(spin, 0.0)) + texture(uDomeMap, uvz - vec3(spin, 0.0)));
    light += uDomeLights[i].rgb * (facing * open);
  }
  light /= total;
  // Light bounced off the warm floor and walls fills what the dome can't reach.
  vec3 bounce = mix(vec3(0.27, 0.18, 0.17), vec3(0.13, 0.115, 0.15), clamp(normal.y * 0.5 + 0.5, 0.0, 1.0));
  bounce += vec3(0.10, 0.045, 0.01) * exp(-max(position.y, 0.0) * 0.55) * (1.0 - max(normal.y, 0.0));
  return light * 0.56 + bounce;
}
`;

// The sun is the only directional light.
const SUN_CHUNK = THREE.ShaderChunk.lights_pars_begin.replace("light.color = directionalLight.color;", "light.color = directionalLight.color * companionSun;");

// Turns the material into one for layers of fur: moves each layer outwards and
// keeps only the hairs, which get thinner towards their tips.
function addFur(shader) {
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", `#include <common>
attribute float fur;
attribute float layer;
varying float vLayer;`)
    .replace("#include <begin_vertex>", `#include <begin_vertex>
vLayer = layer;
// Combed backwards and down, more so at the tips.
transformed += fur * layer * normalize(normal + vec3(0.0, -0.45, -0.35) * layer);`);
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", `#include <common>
varying float vLayer;`)
    .replace("#include <color_fragment>", `// Hairs finer than the pixels blend into soft tufts.
float furPixel = max(length(dFdx(vGrain)), length(dFdy(vGrain)));
float tufts = roomNoise(vGrain * 27.0);
float hairs = roomNoise(vGrain * 74.0);
float strand = mix(tufts, tufts * 0.45 + hairs * 0.55, smoothstep(0.013, 0.005, furPixel));
float hairEdge = 0.10 + 6.0 * min(furPixel, 0.03);
float hair = smoothstep(-hairEdge, hairEdge, strand - (0.20 + 0.52 * vLayer));
if (hair < 0.06) discard;
#include <color_fragment>
diffuseColor.rgb *= 0.86 + 0.20 * vLayer;
diffuseColor.a = hair;`);
}

export function createLighting(renderer, scene) {
  const depth = new THREE.DepthTexture(TILE * GRID, TILE * GRID, THREE.UnsignedShortType);
  depth.compareFunction = THREE.LessEqualCompare;
  depth.minFilter = depth.magFilter = THREE.LinearFilter;
  const atlas = new THREE.WebGLRenderTarget(TILE * GRID, TILE * GRID, {
    depthTexture: depth,
    format: THREE.RedFormat,
    generateMipmaps: false,
  });
  atlas.scissorTest = true;

  const directions = domeDirections();
  const rows = [];
  for (let i = 0; i < DOME_SAMPLES * 3; i++) rows.push(new THREE.Vector4());
  const uniforms = { uDomeMap: { value: depth }, uDomeRows: { value: rows },
    uDomeDirections: { value: directions }, uDomeLights: { value: domeLights(directions) }, uWindTime: { value: 0 },
    uDomeStep: { value: 1 },
    uCompanion: { value: Array.from({ length: COMPANION_SPHERES }, () => new THREE.Vector4(0, -100, 0, 0)) } };
  const occluder = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const camera = new THREE.OrthographicCamera();
  camera.layers.set(OCCLUDER_LAYER);

  // Low sun from the left: it shines through the window and over the wall.
  const sun = new THREE.DirectionalLight(0xffc078, 7.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0012;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const beam = createSunbeam(scene, sun, renderSolids);

  // A fixed pool keeps the shader from being recompiled when lamps come and go.
  const lamps = [];
  for (let i = 0; i < 4; i++) {
    const lamp = new THREE.PointLight(0xffa04a, 0, 6, 1.6);
    scene.add(lamp);
    lamps.push(lamp);
  }

  // Warm glow the window spreads through the middle of the room.
  const warmth = new THREE.PointLight(0xffb870, 6, 11, 1.5);
  scene.add(warmth);

  const plainLight = new THREE.AmbientLight(0xcfd0ff, 1.6);

  const box = new THREE.Box3();
  const corner = new THREE.Vector3();
  const view = new THREE.Matrix4();
  let pending = 0;
  let cursor = 0;

  // Draws everything solid with a plain material, for its depth alone.
  function withOccluders(draw) {
    const background = scene.background;
    const sunDue = renderer.shadowMap.needsUpdate;
    renderer.shadowMap.needsUpdate = false;
    scene.background = null;
    scene.overrideMaterial = occluder;
    draw();
    scene.overrideMaterial = null;
    scene.background = background;
    renderer.setRenderTarget(null);
    renderer.shadowMap.needsUpdate = sunDue;
  }

  function renderSolids(target, viewCamera) {
    const mask = viewCamera.layers.mask;
    viewCamera.layers.set(OCCLUDER_LAYER);
    withOccluders(() => {
      renderer.setRenderTarget(target);
      renderer.render(scene, viewCamera);
    });
    viewCamera.layers.mask = mask;
  }

  function fitCamera(direction) {
    camera.position.copy(direction).multiplyScalar(30).add(box.getCenter(corner));
    camera.up.set(0, 1, 0);
    if (Math.abs(direction.y) > 0.98) camera.up.set(0, 0, 1);
    camera.lookAt(box.getCenter(corner));
    camera.updateMatrixWorld();
    view.copy(camera.matrixWorld).invert();
    const min = new THREE.Vector3(Infinity, Infinity, Infinity);
    const max = min.clone().negate();
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
      corner.applyMatrix4(view);
      min.min(corner);
      max.max(corner);
    }
    camera.left = min.x - 0.1;
    camera.right = max.x + 0.1;
    camera.bottom = min.y - 0.1;
    camera.top = max.y + 0.1;
    camera.near = -max.z - 0.5;
    camera.far = -min.z + 0.5;
    camera.updateProjectionMatrix();
  }

  function drawTile(i) {
    fitCamera(directions[i]);
    const tx = i % GRID;
    const ty = Math.floor(i / GRID);
    atlas.viewport.set(tx * TILE, ty * TILE, TILE, TILE);
    atlas.scissor.copy(atlas.viewport);
    renderer.setRenderTarget(atlas);
    renderer.render(scene, camera);
    // clip space -> tile inside the atlas
    const toTile = new THREE.Matrix4().set(
      0.5 / GRID, 0, 0, (tx + 0.5) / GRID,
      0, 0.5 / GRID, 0, (ty + 0.5) / GRID,
      0, 0, 0.5, 0.5,
      0, 0, 0, 1
    );
    const e = toTile.multiply(camera.projectionMatrix).multiply(view).elements;
    for (let row = 0; row < 3; row++) rows[i * 3 + row].set(e[row], e[row + 4], e[row + 8], e[row + 12]);
  }

  return {
    // Spheres (x, y, z, radius) that stand for the pet.
    companion: uniforms.uCompanion.value,
    // Marks the lighting as outdated; it is redrawn by update().
    invalidate(bounds) {
      if (bounds) box.copy(bounds);
      pending = DOME_SAMPLES;
      beam.invalidate();
      renderer.shadowMap.needsUpdate = true;
    },
    // Redraws up to `budget` dome shadow maps. True while work was done.
    update(budget = DOME_SAMPLES) {
      if (!pending) return false;
      withOccluders(() => {
        for (let n = 0; n < budget && pending; n++, pending--) {
          drawTile(cursor);
          cursor = (cursor + 1) % DOME_SAMPLES;
        }
      });
      return true;
    },
    aimSun(size, windowZ) {
      warmth.position.set(3.4, 3.4, windowZ - 0.4);
      sun.target.position.set(size / 2, 1, size / 2);
      sun.position.copy(sun.target.position).addScaledVector(SUN_DIRECTION, -18);
      beam.aim(windowZ, SUN_DIRECTION);
      const c = sun.shadow.camera;
      const reach = size * 0.85 + 1;
      c.left = c.bottom = -reach;
      c.right = c.top = reach;
      c.near = 0.5;
      c.far = 38;
      c.updateProjectionMatrix();
    },
    // sources: [{ position: Vector3, color, power, reach, flicker }]
    setLamps(sources) {
      lamps.forEach((lamp, i) => {
        const s = sources[i];
        lamp.intensity = s ? s.power : 0;
        lamp.userData.power = lamp.intensity;
        lamp.userData.restless = s && s.flicker ? 4 : 1;
        if (!s) return;
        lamp.position.copy(s.position);
        lamp.color.set(s.color);
        lamp.distance = s.reach;
      });
    },
    setWindTime(time) { uniforms.uWindTime.value = time; },
    animateBeam(time, canvas, viewCamera) {
      beam.update(time, canvas, viewCamera);
    },
    flicker(time) {
      lamps.forEach((lamp, i) => {
        lamp.intensity = (lamp.userData.power || 0) *
          (1 + (lamp.userData.restless || 1) * (0.035 * Math.sin(time * 2.1 + i * 2) + 0.02 * Math.sin(time * 5.3 + i)));
      });
    },
    // Material for baked models. Each call has its own highlight colour but
    // they all share one compiled program. companion: for the pet itself, which must
    // not lie in its own shadow.
    createMaterial({ companion = false, fur = false } = {}) {
      const glow = { value: new THREE.Color(0, 0, 0) };
      const wind = { value: new THREE.Vector3() };
      const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, shadowSide: THREE.FrontSide });
      material.userData.glow = glow.value;
      material.userData.wind = wind.value;
      material.customProgramCacheKey = () => (fur ? "room-fur" : "room-surface");
      if (fur) {
        // Soft edges for the hairs. The picture itself must stay opaque, so the alpha
        // is used for the coverage only and not written.
        Object.assign(material, {
          alphaToCoverage: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor,
          blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
        });
      }
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms, { uGlow: glow, uWind: wind, uCompanionShade: { value: companion ? 0 : 1 } });
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", `#include <common>
attribute vec4 surface;
uniform vec3 uWind;
uniform float uWindTime;
attribute vec3 grain;
varying vec3 vRoomPosition;
varying vec3 vRoomNormal;
varying vec3 vSurface;
varying vec3 vGrain;`)
          // Light and shadow are looked up at the resting place, as the shadow maps do
          // not follow the wind.
          .replace("#include <project_vertex>", `vRoomPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;
{
  // Leaves flutter one by one; papers and fabrics move as a whole.
  float phase = surface.z == ${TEXTURE.leaf}.0 ? dot(position, vec3(2.3, 1.1, 2.9)) : position.x * 0.6;
  float gust = 0.62 + 0.38 * sin(uWindTime * 5.2 + phase);
  float flutter = 0.35 * sin(uWindTime * 8.7 + phase * 1.7);
  transformed += surface.w * (uWind * gust + vec3(uWind.z, 0.0, -uWind.x) * flutter);
}
#include <project_vertex>
vRoomNormal = mat3(modelMatrix) * objectNormal;
vSurface = surface.xyz;
vGrain = grain;`);
        shader.fragmentShader = shader.fragmentShader
          .replace("#include <common>", "#include <common>\n" + AMBIENT_PARS)
          .replace("#include <color_fragment>", `#include <color_fragment>
vec3 roomNormal = normalize(vRoomNormal);
int kind = int(vSurface.z + 0.5);
float relief = 0.0;
if (kind >= ${TEXTURE.floor}) roomNormal = blockSurface(vRoomPosition, vGrain, roomNormal, kind == ${TEXTURE.wall}, diffuseColor.rgb);
else relief = partSurface(kind, vGrain, diffuseColor.rgb);
roomNormal = bendNormal(vRoomPosition, roomNormal, relief);`)
          .replace("#include <normal_fragment_maps>", "normal = normalize((viewMatrix * vec4(roomNormal, 0.0)).xyz);")
          .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vSurface.x;")
          .replace("#include <emissivemap_fragment>", `totalEmissiveRadiance += diffuseColor.rgb * vSurface.y;
{
  float rim = pow(1.0 - clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0.0, 1.0), 2.5);
  totalEmissiveRadiance += uGlow * (0.18 + rim);
}`)
          .replace("#include <lights_pars_begin>", SUN_CHUNK)
          .replace("#include <lights_fragment_begin>", `float companionOpen = companionSky(vRoomPosition, normalize(vRoomNormal));
#include <lights_fragment_begin>`)
          .replace("#include <lights_fragment_end>", `irradiance += PI * roomAmbient(vRoomPosition, roomNormal) * companionOpen;
#include <lights_fragment_end>`);
        if (fur) {
          addFur(shader);
          // Its many layers are too soft anyway to show every direction of the light.
          shader.uniforms.uDomeStep = { get value() { return Math.max(3, uniforms.uDomeStep.value); } };
        }
      };
      return material;
    },
    // Fewer light directions: a bit less soft, but clearly cheaper.
    economize() { uniforms.uDomeStep.value = 3; },
    // Last resort for graphics drivers that reject the room's own shader: standard
    // materials without surface textures and soft shadows.
    simplify() {
      scene.traverse(({ material }) => {
        if (!material || !material.userData.glow) return;
        material.onBeforeCompile = () => {};
        material.customProgramCacheKey = () => "room-plain";
        material.needsUpdate = true;
      });
      if (!plainLight.parent) scene.add(plainLight);
    },
    dispose() {
      beam.dispose();
      atlas.dispose();
      depth.dispose();
      occluder.dispose();
      sun.dispose();
    },
  };
}
