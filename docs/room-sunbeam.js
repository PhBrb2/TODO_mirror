// Visible sun rays behind the window. The beam is a slanted box that starts at
// the window and follows the sunlight. Its shader walks through the box and looks
// into the sun's shadow map at every step, so window bars and furniture cut real
// gaps into the light. Dust motes drift in the same beam.
import * as THREE from "three";
import { WINDOW } from "./room-layout.js";

const MOTES = 70;
const MARGIN = 0.25;

const beamVertex = /* glsl */ `
varying vec3 vPosition;
varying vec4 vClip;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosition = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
  vClip = gl_Position;
}`;

const beamFragment = /* glsl */ `
precision highp float;
uniform highp sampler2DShadow uSunMap;
uniform mat4 uSunMatrix;
uniform mat4 uToBeam;
uniform highp sampler2D uDepth;
uniform mat4 uFromClip;
uniform float uTime;
uniform float uStrength;
uniform vec3 uColor;
varying vec3 vPosition;
varying vec4 vClip;
const int STEPS = 30;

float streak(vec2 p) {
  return 0.5 + 0.25 * sin(p.x * 7.0 + uTime * 0.13) + 0.25 * sin(p.x * 13.0 + p.y * 5.0 - uTime * 0.21);
}

void main() {
  // The far side of the box is drawn; the walk goes from its near side to the
  // first solid thing behind it.
  vec3 ray = normalize(vPosition - cameraPosition);
  // In beam space the slanted box is the unit cube; z runs along the light.
  vec3 dir = mat3(uToBeam) * ray;
  vec3 eye = (uToBeam * vec4(cameraPosition, 1.0)).xyz;
  vec3 entries = (1.0 - step(0.0, dir) - eye) / dir;
  float near = max(entries.x, max(entries.y, entries.z));
  vec2 screen = vClip.xy / vClip.w;
  vec4 solid = uFromClip * vec4(screen, texture2D(uDepth, screen * 0.5 + 0.5).r * 2.0 - 1.0, 1.0);
  float far = min(distance(vPosition, cameraPosition), distance(solid.xyz / solid.w, cameraPosition));
  float span = far - near;
  if (span <= 0.0) discard;
  vec3 start = cameraPosition + ray * near;
  vec3 origin = eye + dir * near;
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float light = 0.0;
  for (int i = 0; i < STEPS; i++) {
    float t = span * (float(i) + jitter) / float(STEPS);
    vec3 p = start + ray * t;
    vec3 b = origin + dir * t;
    vec4 s = uSunMatrix * vec4(p, 1.0);
    float lit = texture(uSunMap, s.xyz / s.w - vec3(0.0, 0.0, 0.0015));
    float fade = (0.12 + 0.88 * smoothstep(0.0, 0.4, b.z)) * smoothstep(1.0, 0.55, b.z);
    light += lit * fade * (0.05 + 1.4 * streak(b.xy * vec2(3.6, 2.8)));
  }
  float amount = 1.0 - exp(-light * span / float(STEPS) * uStrength);
  gl_FragColor = vec4(uColor * amount, 1.0);
  #include <colorspace_fragment>
}`;

const moteVertex = /* glsl */ `
attribute vec4 seed;
uniform mat4 uFromBeam;
uniform float uTime;
uniform float uScale;
varying float vAlpha;
void main() {
  vec3 b = fract(seed.xyz + vec3(0.011, -0.006, 0.008) * uTime * (0.5 + seed.w));
  b.xy += 0.02 * sin(uTime * 0.5 + seed.wx * 40.0);
  vec4 view = viewMatrix * uFromBeam * vec4(b, 1.0);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uScale * (0.03 + 0.045 * seed.w) / -view.z;
  float edge = b.x * (1.0 - b.x) * b.y * (1.0 - b.y) * 16.0 * b.z * (1.0 - b.z) * 4.0;
  vAlpha = edge * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (0.6 + seed.w) + seed.x * 60.0), 2.0));
}`;

const moteFragment = /* glsl */ `
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(vec3(1.0, 0.86, 0.6) * vAlpha * smoothstep(1.0, 0.1, d), 1.0);
}`;

export function createSunbeam(scene, sun, renderSolids) {
  const uniforms = {
    uSunMap: { value: null },
    uSunMatrix: { value: sun.shadow.matrix },
    uToBeam: { value: new THREE.Matrix4() },
    uFromBeam: { value: new THREE.Matrix4() },
    uDepth: { value: null },
    uFromClip: { value: new THREE.Matrix4() },
    uTime: { value: 0 },
    uScale: { value: 1000 },
    uStrength: { value: 0.36 },
    uColor: { value: new THREE.Color(1.0, 0.72, 0.42) },
  };
  const shared = { uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const beam = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0.5, 0.5),
    new THREE.ShaderMaterial({ ...shared, vertexShader: beamVertex, fragmentShader: beamFragment, side: THREE.BackSide, depthTest: false })
  );
  beam.matrixAutoUpdate = false;
  beam.frustumCulled = false;
  beam.visible = false;
  beam.renderOrder = 2;

  // Depth of the room at half resolution, redrawn only when something moved.
  const depth = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
  const solids = new THREE.WebGLRenderTarget(1, 1, { depthTexture: depth, format: THREE.RedFormat });
  uniforms.uDepth.value = depth;
  const clip = new THREE.Matrix4();
  const lastClip = new THREE.Matrix4();
  let stale = true;

  const seeds = new Float32Array(MOTES * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MOTES * 3), 3));
  geometry.setAttribute("seed", new THREE.BufferAttribute(seeds, 4));
  const motes = new THREE.Points(geometry, new THREE.ShaderMaterial({ ...shared, vertexShader: moteVertex, fragmentShader: moteFragment }));
  motes.frustumCulled = false;
  motes.renderOrder = 3;
  scene.add(beam, motes);

  return {
    // direction: the way the sunlight travels.
    aim(windowZ, direction) {
      const width = WINDOW.width + MARGIN * 2;
      const height = WINDOW.top - WINDOW.bottom + MARGIN * 2;
      const reach = (WINDOW.top + MARGIN) / -direction.y;
      const from = uniforms.uFromBeam.value.makeBasis(
        new THREE.Vector3(0, 0, -width),
        new THREE.Vector3(0, height, 0),
        direction.clone().multiplyScalar(reach)
      );
      from.setPosition(0.02, WINDOW.bottom - MARGIN, windowZ + width / 2);
      uniforms.uToBeam.value.copy(from).invert();
      beam.matrix.copy(from);
      beam.matrixWorldNeedsUpdate = true;
    },
    invalidate() { stale = true; },
    update(time, { width, height: pixelHeight }, camera) {
      camera.updateMatrixWorld();
      clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      const w = Math.ceil(width / 2);
      const h = Math.ceil(pixelHeight / 2);
      if (stale || w !== solids.width || h !== solids.height || !clip.equals(lastClip)) {
        stale = false;
        lastClip.copy(clip);
        uniforms.uFromClip.value.copy(clip).invert();
        solids.setSize(w, h);
        renderSolids(solids, camera);
      }
      uniforms.uTime.value = time;
      uniforms.uScale.value = pixelHeight * camera.projectionMatrix.elements[5] * 0.5;
      const map = sun.shadow.map;
      uniforms.uSunMap.value = map ? map.depthTexture : null;
      beam.visible = Boolean(map && map.depthTexture);
    },
    dispose() {
      solids.dispose();
      depth.dispose();
      beam.geometry.dispose();
      beam.material.dispose();
      motes.geometry.dispose();
      motes.material.dispose();
    },
  };
}
