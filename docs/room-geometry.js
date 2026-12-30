// Geometry toolkit for the room: every model is assembled from rounded
// primitives and baked into ONE vertex-coloured mesh, so an item costs a single
// draw call and no texture downloads.
//
// Baked vertex attributes:
//   color    linear RGB albedo
//   surface  x = roughness, y = emission strength, z = one of TEXTURE
//   grain    position inside the part, which the texture is drawn from; it moves
//            with the item, and for wood x runs along the plank
import * as THREE from "three";

// Surface textures, drawn by the shader in room-textures.js.
export const TEXTURE = { none: 0, wood: 1, fabric: 2, rug: 3, leaf: 4, clay: 5, fur: 6, knit: 7, floor: 8, wall: 9 };

const scratchColor = new THREE.Color();

function rgb(color) {
  scratchColor.set(color);
  return [scratchColor.r, scratchColor.g, scratchColor.b];
}

// Deterministic random numbers, so models look the same on every load.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Round shapes get no more corners than can be seen: at the closest zoom, 0.002 is
// about half a pixel, and no edge strays further than that from the true circle.
const UNSEEN = 0.002;

function cornersFor(radius) {
  return Math.max(5, Math.ceil(Math.PI / Math.acos(1 - Math.min(0.5, UNSEEN / Math.max(radius, 1e-6)))));
}

// Box with rounded edges and exact face normals, resting on y = 0.
export function roundedBox(w, h, d, radius = 0.06, wanted = 1) {
  const r = Math.min(radius, w / 2, h / 2, d / 2);
  // An edge is a quarter of a circle, made of two halves with `segments` each.
  const segments = Math.min(wanted, Math.ceil(cornersFor(r) / 8));
  const inner = [w / 2 - r, h / 2 - r, d / 2 - r];
  const n = (segments + 1) * 2;
  const stops = [];
  for (let i = 0; i <= segments; i++) stops.push([-1, Math.tan((-Math.PI / 4) * (1 - i / segments))]);
  for (let i = 0; i <= segments; i++) stops.push([1, Math.tan((Math.PI / 4) * (i / segments))]);
  const positions = [];
  const normals = [];
  const index = [];
  for (let axis = 0; axis < 3; axis++) {
    const u = (axis + 1) % 3;
    const v = (axis + 2) % 3;
    for (const side of [-1, 1]) {
      const base = positions.length / 3;
      for (const [sv, tv] of stops) {
        for (const [su, tu] of stops) {
          const dir = [0, 0, 0];
          dir[axis] = side;
          dir[u] = tu;
          dir[v] = tv;
          const len = Math.hypot(1, tu, tv);
          const pos = [0, 0, 0];
          pos[axis] = side * inner[axis] + (dir[axis] / len) * r;
          pos[u] = su * inner[u] + (tu / len) * r;
          pos[v] = sv * inner[v] + (tv / len) * r;
          positions.push(pos[0], pos[1] + h / 2, pos[2]);
          normals.push(dir[0] / len, dir[1] / len, dir[2] / len);
        }
      }
      for (let j = 0; j < n - 1; j++) {
        for (let i = 0; i < n - 1; i++) {
          const a = base + j * n + i;
          const b = a + 1;
          const c = a + n;
          const e = c + 1;
          if (side > 0) index.push(a, b, e, a, e, c);
          else index.push(a, e, b, a, c, e);
        }
      }
    }
  }
  return rawGeometry(positions, normals, index);
}

function rawGeometry(positions, normals, index) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  if (normals) g.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  g.setIndex(index);
  if (!normals) g.computeVertexNormals();
  return g;
}

// Solid of revolution from [radius, y] points; corners are rounded off.
export function lathe(points, wanted = 24, round = 0.03) {
  const segments = Math.min(wanted, cornersFor(Math.max(...points.map(([x]) => x))));
  const pts = [];
  points.forEach(([x, y], i) => {
    const prev = points[i - 1];
    const next = points[i + 1];
    if (!prev || !next) {
      pts.push(new THREE.Vector2(x, y));
      return;
    }
    const p = new THREE.Vector2(x, y);
    const a = new THREE.Vector2(...prev).sub(p);
    const b = new THREE.Vector2(...next).sub(p);
    const ra = Math.min(round, a.length() * 0.45);
    const rb = Math.min(round, b.length() * 0.45);
    const start = p.clone().addScaledVector(a.normalize(), ra);
    const end = p.clone().addScaledVector(b.normalize(), rb);
    for (const t of [0, 0.5, 1]) {
      pts.push(new THREE.Vector2(
        (1 - t) * (1 - t) * start.x + 2 * t * (1 - t) * p.x + t * t * end.x,
        (1 - t) * (1 - t) * start.y + 2 * t * (1 - t) * p.y + t * t * end.y
      ));
    }
  });
  return new THREE.LatheGeometry(pts, segments);
}

export function cylinder(radius, height, { top = radius, segments = 20, round = 0.03 } = {}) {
  return lathe([[0, 0], [radius, 0], [top, height], [0, height]], segments, round);
}

// exact: with all the points asked for, because it is bent or painted afterwards.
export function ellipsoid(rx, ry, rz, wanted = 20, { exact = false } = {}) {
  const corners = exact ? Infinity : cornersFor(Math.max(rx, ry, rz));
  const segments = Math.min(wanted, corners);
  const rings = Math.min(Math.max(8, Math.round(wanted * 0.7)), Math.max(4, Math.ceil(corners / 2)));
  const g = new THREE.SphereGeometry(1, segments, rings);
  g.scale(rx, ry, rz);
  g.computeVertexNormals();
  // SphereGeometry duplicates its seam; restore analytic normals there.
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i) / (rx * rx), p.getY(i) / (ry * ry), p.getZ(i) / (rz * rz)).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

export function tube(points, radius, { segments = 16, sides = 8 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, segments, radius, Math.min(sides, cornersFor(radius)));
}

export function torus(radius, thickness, { arc = Math.PI * 2, segments = 28, sides = 10, exact = false } = {}) {
  if (exact) return new THREE.TorusGeometry(radius, thickness, sides, segments, arc);
  const around = Math.ceil((cornersFor(radius + thickness) * arc) / (Math.PI * 2));
  return new THREE.TorusGeometry(radius, thickness, Math.min(sides, cornersFor(thickness)), Math.min(segments, around), arc);
}

// Soft pillow: a box whose edges are pinched and whose middle is puffed up.
export function cushion(w, h, d, segments = 12, power = 3) {
  const g = new THREE.SphereGeometry(1, segments * 2, segments);
  const p = g.attributes.position;
  const squash = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / power);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const ring = Math.sqrt(Math.max(0, 1 - y * y)) || 1e-6;
    const cx = p.getX(i) / ring;
    const cz = p.getZ(i) / ring;
    const edge = Math.pow(ring, 0.6);
    p.setXYZ(i, squash(cx) * edge * w / 2, y * h / 2 + h / 2, squash(cz) * edge * d / 2);
  }
  g.computeVertexNormals();
  smoothSeams(g);
  return g;
}

// A blanket spread over a box: rounded edges, creases on top and folds that open
// towards the hem on the sides. `calm(x, z)` flattens the creases where it is 0.
export function blanket(w, h, d, r, { depth = 0.12, phase = 0, calm = () => 1 } = {}) {
  const g = new THREE.BoxGeometry(w, h, d, Math.ceil(w * 18), 7, Math.ceil(d * 18));
  const p = g.attributes.position;
  const half = [w / 2 - r, h / 2 - r, d / 2 - r];
  const v = new THREE.Vector3();
  const inner = new THREE.Vector3();
  const crest = (t) => Math.pow(0.5 + 0.5 * Math.sin(t), 2.5);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    inner.set(...v.toArray().map((c, k) => Math.min(half[k], Math.max(-half[k], c))));
    const out = v.clone().sub(inner).normalize();
    v.copy(inner).addScaledVector(out, r);
    const { x, z } = v;
    // Long creases that wander, meet and fade out again.
    const fade = 0.5 + 0.5 * Math.sin(x * 1.7 - z * 1.1 + phase);
    const top = 0.9 * crest(x * 3.4 + z * 6.2 + 1.3 * Math.sin(x * 1.9 + phase) + phase) * fade
      + 0.8 * crest(x * 6.4 - z * 3.6 + 1.5 * Math.sin(z * 1.6 - phase)) * (1 - fade);
    v.y += depth * top * Math.max(0, out.y) * calm(x, z);
    // Hanging sides: only outwards, so that nothing pokes through the cloth.
    const along = Math.abs(out.x) > Math.abs(out.z) ? z : x;
    const drop = Math.min(1, Math.max(0, 0.5 - v.y / h));
    const side = Math.hypot(out.x, out.z);
    const fold = crest(along * 6.3 + 1.4 * Math.sin(along * 2.1 + phase) + phase);
    v.x += out.x * side * depth * 0.75 * fold * drop;
    v.z += out.z * side * depth * 0.75 * fold * drop;
    p.setXYZ(i, v.x, v.y + h / 2, v.z);
  }
  g.computeVertexNormals();
  smoothSeams(g);
  return g;
}

// Building block between the corners `from` and `to`, part of a larger body
// ({ from, to }). Its own edges are only broken by `r`, which leaves thin joints,
// while the edges of the whole body are rounded by `round`. On every open side
// the corners are rounded by `corner`, which leaves a tiny hole where four
// blocks meet. The view never turns, so the three sides that face away from it
// are left out.
export function buildingBlock(from, to, body, { r, round, corner }) {
  const isOuter = (k, end) => Math.abs(end ? body.to[k] - to[k] : from[k] - body.from[k]) < 0.001;
  const stops = [0, 1, 2].map((k) => {
    const list = (outer) => outer ? [0, r] : [0, r, corner];
    const ends = [[], []];
    for (const end of [0, 1]) {
      const outer = isOuter(k, end);
      const bow = outer ? [0.3, 0.6, 1].map((t) => t * round).filter((d) => d > r * 1.2) : [];
      ends[end] = [...list(outer), ...bow];
    }
    return [...ends[0].map((d) => from[k] + d), ...ends[1].reverse().map((d) => to[k] - d)].sort((x, y) => x - y);
  });
  const clampTo = (p, lo, hi, d) => p.map((v, k) => Math.min(hi[k] - d, Math.max(lo[k] + d, v)));
  // Moves a point of a sharp box onto the box with rounded edges.
  const rounded = (p, lo, hi, d) => {
    const q = clampTo(p, lo, hi, d);
    const away = p.map((v, k) => v - q[k]);
    const length = Math.hypot(...away);
    return length > d ? q.map((v, k) => v + (away[k] / length) * d) : p;
  };
  const open = [0, 1, 2].filter((k) => isOuter(k, 0) || isOuter(k, 1));
  const cornered = (p, front) => {
    const [cu, cv] = [(front + 1) % 3, (front + 2) % 3];
    const ends = [cu, cv].map((k) => (p[k] > (from[k] + to[k]) / 2 ? 1 : 0));
    if (isOuter(cu, ends[0]) || isOuter(cv, ends[1])) return p;
    const q = clampTo(p, from, to, corner);
    const [du, dv] = [p[cu] - q[cu], p[cv] - q[cv]];
    // Near the front the edge already leans back by the rounding `r`.
    const lean = Math.max(0, r - Math.min(isOuter(front, 1) ? to[front] - p[front] : r, isOuter(front, 0) ? p[front] - from[front] : r));
    const most = corner - r + Math.sqrt(r * r - lean * lean);
    const length = Math.hypot(du, dv);
    if (length <= most) return p;
    const out = [...p];
    out[cu] = q[cu] + (du / length) * most;
    out[cv] = q[cv] + (dv / length) * most;
    return out;
  };
  const positions = [];
  const normals = [];
  const shade = [];
  const depths = [];
  const index = [];
  for (let axis = 0; axis < 3; axis++) {
    const u = (axis + 1) % 3;
    const v = (axis + 2) % 3;
    {
      const base = positions.length / 3;
      for (const sv of stops[v]) for (const su of stops[u]) {
        const sharp = [0, 0, 0];
        sharp[axis] = to[axis];
        sharp[u] = su;
        sharp[v] = sv;
        const p = open.reduce(cornered, rounded(sharp, from, to, r));
        const place = rounded(p, body.from, body.to, round);
        positions.push(...place);
        // Joints are lit like the surface around them. With their own slopes the
        // sun would turn half of them black and the other half invisible.
        const inner = clampTo(place, body.from, body.to, round);
        const out = place.map((c, k) => c - inner[k]);
        const length = Math.hypot(...out);
        // How deep the point lies in a joint; the outside of the body has depth 0.
        const depth = Math.max(0, round - length);
        depths.push(depth);
        const beside = Math.min(...[u, v].map((k) => Math.min(
          from[k] - body.from[k] > 0.001 ? sharp[k] - from[k] : 1,
          body.to[k] - to[k] > 0.001 ? to[k] - sharp[k] : 1)));
        shade.push(depth > r * 0.95 ? 0.5 : depth > r * 0.2 ? 0.74 : beside < r * 1.1 ? 1.05 : 1);
        const flat = [0, 0, 0];
        flat[axis] = 1;
        normals.push(...(length > 1e-6 ? out.map((c) => c / length) : flat));
      }
      const [n, m] = [stops[u].length, stops[v].length];
      for (let j = 0; j < m - 1; j++) for (let i = 0; i < n - 1; i++) {
        const a = base + j * n + i;
        // Nobody sees the sides of a block deep inside its joints.
        if (Math.min(depths[a], depths[a + 1], depths[a + n], depths[a + n + 1]) > r * 1.2) continue;
        index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
      }
    }
  }
  const used = [...new Set(index)];
  const slot = new Map(used.map((i, k) => [i, k]));
  const pick = (list) => used.flatMap((i) => list.slice(i * 3, i * 3 + 3));
  const g = rawGeometry(pick(positions), pick(normals), index.map((i) => slot.get(i)));
  g.userData.shade = used.map((i) => shade[i]);
  return g;
}

// Averages normals of vertices that share a position (sphere seams and poles).
export function smoothSeams(g) {
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const groups = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(i);
  }
  const v = new THREE.Vector3();
  for (const ids of groups.values()) {
    if (ids.length < 2) continue;
    v.set(0, 0, 0);
    for (const i of ids) v.add(new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i)));
    v.normalize();
    for (const i of ids) n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

// Curved two-sided leaf that grows from the origin along +z and bends down.
// `along` (0..1) and `across` (-1..1) are kept so the baker can tint the midrib.
export function leaf(length, width, { bend = 0.5, fold = 0.25, tip = 0.8 } = {}) {
  const rows = length > 0.3 ? 7 : 5;
  const cols = 4;
  const positions = [];
  const index = [];
  const shade = [];
  for (let j = 0; j <= rows; j++) {
    const t = j / rows;
    const half = (width / 2) * Math.pow(Math.sin(Math.PI * Math.pow(t * 0.94 + 0.05, 1 / tip)), 0.7);
    const angle = bend * t * t;
    const y = -Math.sin(angle) * length * t * 0.7;
    const z = Math.cos(angle * 0.8) * length * t;
    for (let i = 0; i <= cols; i++) {
      const s = (i / cols) * 2 - 1;
      positions.push(s * half, y + Math.abs(s) * half * fold, z);
      shade.push(0.8 + 0.3 * t + (i === cols / 2 ? 0.16 : 0));
    }
  }
  const stride = cols + 1;
  const count = positions.length / 3;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * stride + i;
      index.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
    }
  }
  const front = rawGeometry(positions, null, index);
  const n = front.attributes.normal.array;
  const allPos = positions.concat(positions.map((v, i) => (i % 3 === 1 ? v - 0.006 : v)));
  const allNor = Array.from(n).concat(Array.from(n, (v) => -v));
  const back = [];
  for (let i = 0; i < index.length; i += 3) back.push(index[i] + count, index[i + 2] + count, index[i + 1] + count);
  const g = rawGeometry(allPos, allNor, index.concat(back));
  g.userData.shade = shade.concat(shade.map((s) => s * 0.72));
  return g;
}

// ---- Signed distance modelling (organic shapes such as the cat) -----------

const smoothMin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

export const sdf = {
  ellipsoid: (c, r) => (x, y, z) => {
    const px = (x - c[0]) / r[0];
    const py = (y - c[1]) / r[1];
    const pz = (z - c[2]) / r[2];
    const k0 = Math.hypot(px, py, pz);
    const k1 = Math.hypot(px / r[0], py / r[1], pz / r[2]);
    return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
  },
  capsule: (a, b, ra, rb = ra) => (x, y, z) => {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const ap = [x - a[0], y - a[1], z - a[2]];
    const t = Math.min(1, Math.max(0,
      (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2)));
    return Math.hypot(ap[0] - ab[0] * t, ap[1] - ab[1] * t, ap[2] - ab[2] * t) - (ra + (rb - ra) * t);
  },
  union: (k, ...shapes) => (x, y, z) => {
    let d = shapes[0](x, y, z);
    for (let i = 1; i < shapes.length; i++) d = smoothMin(d, shapes[i](x, y, z), k);
    return d;
  },
};

// Surface nets: meshes the zero level set of `field` inside `bounds`.
export function meshField(field, bounds, step) {
  const [min, max] = bounds;
  const nx = Math.ceil((max[0] - min[0]) / step) + 1;
  const ny = Math.ceil((max[1] - min[1]) / step) + 1;
  const nz = Math.ceil((max[2] - min[2]) / step) + 1;
  const at = (i, j, k) => i + nx * (j + ny * k);
  const values = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++)
        values[at(i, j, k)] = field(min[0] + i * step, min[1] + j * step, min[2] + k * step);

  const vertexOf = new Int32Array(values.length).fill(-1);
  const positions = [];
  const normals = [];
  const index = [];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const corner = [];
        for (let c = 0; c < 8; c++) corner.push(values[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]);
        let hits = 0;
        const sum = [0, 0, 0];
        for (const [a, b] of edges) {
          if (corner[a] < 0 === corner[b] < 0) continue;
          const t = corner[a] / (corner[a] - corner[b]);
          for (let axis = 0; axis < 3; axis++) {
            const pa = (a >> axis) & 1;
            sum[axis] += pa + (((b >> axis) & 1) - pa) * t;
          }
          hits++;
        }
        if (!hits) continue;
        const p = [0, 1, 2].map((axis) => min[axis] + ([i, j, k][axis] + sum[axis] / hits) * step);
        vertexOf[at(i, j, k)] = positions.length / 3;
        positions.push(...p);
        const e = step * 0.5;
        const n = [
          field(p[0] + e, p[1], p[2]) - field(p[0] - e, p[1], p[2]),
          field(p[0], p[1] + e, p[2]) - field(p[0], p[1] - e, p[2]),
          field(p[0], p[1], p[2] + e) - field(p[0], p[1], p[2] - e),
        ];
        const len = Math.hypot(...n) || 1;
        normals.push(n[0] / len, n[1] / len, n[2] / len);
      }
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) index.push(a, c, b, a, d, c);
    else index.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const inside = values[at(i, j, k)] < 0;
        if (inside !== values[at(i + 1, j, k)] < 0)
          quad(vertexOf[at(i, j - 1, k - 1)], vertexOf[at(i, j, k - 1)], vertexOf[at(i, j, k)], vertexOf[at(i, j - 1, k)], !inside);
        if (inside !== values[at(i, j + 1, k)] < 0)
          quad(vertexOf[at(i - 1, j, k - 1)], vertexOf[at(i - 1, j, k)], vertexOf[at(i, j, k)], vertexOf[at(i, j, k - 1)], !inside);
        if (inside !== values[at(i, j, k + 1)] < 0)
          quad(vertexOf[at(i - 1, j - 1, k)], vertexOf[at(i, j - 1, k)], vertexOf[at(i, j, k)], vertexOf[at(i - 1, j, k)], !inside);
      }
  return rawGeometry(positions, normals, index);
}

// ---- Baker ----------------------------------------------------------------

// Collects coloured parts and merges them into one geometry.
export class ModelBuilder {
  constructor() {
    this.position = [];
    this.normal = [];
    this.color = [];
    this.surface = [];
    this.grain = [];
    this.parts = 0;
    // How far the wind moves a point: sway(x, y, z) in the item's own space. Leaves
    // bend by themselves.
    this.sway = null;
    this.index = [];
    this.stack = [new THREE.Matrix4()];
  }

  // Runs `fn` with a local transform applied to everything it adds.
  group(transform, fn) {
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(matrixOf(transform)));
    fn(this);
    this.stack.pop();
    return this;
  }

  // options: at, rot (Euler), scale, rough, glow, texture (see TEXTURE),
  //          bottom (colour blended in towards the part's lowest point),
  //          paint(x, y, z, normal) => colour | null, in the part's own space
  add(geometry, color, options = {}) {
    const m = this.stack[this.stack.length - 1].clone().multiply(matrixOf(options));
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    const p = geometry.attributes.position;
    const n = geometry.attributes.normal;
    const base = this.position.length / 3;
    const main = rgb(color);
    const low = options.bottom !== undefined ? rgb(options.bottom) : null;
    const shade = geometry.userData.shade;
    const rough = options.rough ?? 0.75;
    const glow = options.glow ?? 0;
    const texture = options.texture ?? (shade ? TEXTURE.leaf : TEXTURE.none);
    geometry.computeBoundingBox();
    const axes = grainAxes(geometry.boundingBox, texture);
    const stretch = Array.isArray(options.scale) ? options.scale : [1, 1, 1].map(() => options.scale ?? 1);
    // Every part starts somewhere else in the texture, so no two look alike.
    const shift = texture === TEXTURE.leaf || texture === TEXTURE.clay ? 0 : (this.parts++ * 3.71) % 40;
    const minY = geometry.boundingBox.min.y;
    const spanY = Math.max(1e-6, geometry.boundingBox.max.y - minY);
    const v = new THREE.Vector3();
    const nv = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      nv.fromBufferAttribute(n, i);
      let c = main;
      if (options.paint) {
        const painted = options.paint(v.x, v.y, v.z, nv);
        if (painted !== null && painted !== undefined) c = rgb(painted);
      }
      if (low) {
        const t = (v.y - minY) / spanY;
        c = c.map((channel, k) => low[k] + (channel - low[k]) * t);
      }
      let sway = texture === TEXTURE.leaf ? v.length() * 0.21 : 0;
      const local = [v.x * stretch[0], v.y * stretch[1], v.z * stretch[2]];
      this.grain.push(local[axes[0]] + shift, local[axes[1]] + shift * 0.37, local[axes[2]]);
      const s = shade ? shade[i] : 1;
      v.applyMatrix4(m);
      if (this.sway) sway = Math.max(0, this.sway(v.x, v.y, v.z));
      nv.applyMatrix3(nm).normalize();
      this.position.push(v.x, v.y, v.z);
      this.normal.push(nv.x, nv.y, nv.z);
      this.color.push(c[0] * s, c[1] * s, c[2] * s);
      this.surface.push(rough, glow, texture, sway);
    }
    const flip = m.determinant() < 0;
    const idx = geometry.index;
    const count = idx ? idx.count : p.count;
    for (let i = 0; i < count; i += 3) {
      const a = base + (idx ? idx.getX(i) : i);
      const b = base + (idx ? idx.getX(i + 1) : i + 1);
      const c = base + (idx ? idx.getX(i + 2) : i + 2);
      if (flip) this.index.push(a, c, b);
      else this.index.push(a, b, c);
    }
    geometry.dispose();
    return this;
  }

  box(w, h, d, color, options = {}) {
    return this.add(roundedBox(w, h, d, options.r ?? 0.075, options.seg ?? 2), color, options);
  }

  // Runs `fn` with everything it adds swaying in the wind.
  swaying(sway, fn) {
    const before = this.sway;
    this.sway = sway;
    fn(this);
    this.sway = before;
    return this;
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.position, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.normal, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.color, 3));
    g.setAttribute("surface", new THREE.Float32BufferAttribute(this.surface, 4));
    g.setAttribute("grain", new THREE.Float32BufferAttribute(this.grain, 3));
    g.setIndex(this.index);
    return g;
  }
}

// Leaves the undersides out of the picture, for geometry that only ever turns around
// the vertical axis: the camera always looks down on the room. They stay in the index
// after the drawn part, because the pet needs to know the whole shape.
export function hideUndersides(geometry) {
  const { index, attributes: { position } } = geometry;
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const seen = [];
  const under = [];
  for (let i = 0; i < index.count; i += 3) {
    const corners = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    a.fromBufferAttribute(position, corners[0]);
    b.fromBufferAttribute(position, corners[1]).sub(a);
    c.fromBufferAttribute(position, corners[2]).sub(a);
    b.cross(c);
    (b.y < -0.966 * b.length() ? under : seen).push(...corners);
  }
  geometry.setIndex([...seen, ...under]);
  geometry.setDrawRange(0, seen.length);
  return geometry;
}

// Wood grain runs along the longest side of a plank; the rest keeps its axes.
function grainAxes(bounds, texture) {
  if (texture !== TEXTURE.wood) return [0, 1, 2];
  const size = bounds.max.clone().sub(bounds.min).toArray();
  return [0, 1, 2].sort((a, b) => size[b] - size[a]);
}

function matrixOf({ at = [0, 0, 0], rot = [0, 0, 0], scale = 1 }) {
  const s = Array.isArray(scale) ? scale : [scale, scale, scale];
  return new THREE.Matrix4().compose(
    new THREE.Vector3(...at),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot, "YXZ")),
    new THREE.Vector3(...s)
  );
}
