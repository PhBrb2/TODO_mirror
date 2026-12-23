// Surface textures of the room, computed in the shader instead of loaded as images.
// Textures change the colour; a few also give a height, from which bendNormal()
// derives a relief that catches the light.
import { TEXTURE } from "./room-geometry.js";

// How strongly the textures of furniture and items show, from 0 to 1.
const PART_STRENGTH = 0.55;

export const TEXTURE_GLSL = /* glsl */ `
float roomHash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}

float roomNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(roomHash(i), roomHash(i + vec3(1, 0, 0)), f.x),
        mix(roomHash(i + vec3(0, 1, 0)), roomHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(roomHash(i + vec3(0, 0, 1)), roomHash(i + vec3(1, 0, 1)), f.x),
        mix(roomHash(i + vec3(0, 1, 1)), roomHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}

// Look of one stone tile: every tile has its own shade, tint, brushed texture and
// a barely noticeable tilt. Changes the colour and returns the bent normal.
vec3 tileSurface(vec3 position, vec3 normal, bool isWall, inout vec3 color) {
  float mottle = roomNoise(position * 2.3) * 0.6 + roomNoise(position * 7.0) * 0.4;
  color *= 0.95 + 0.10 * mottle;
  vec3 size = isWall ? vec3(1.0, 0.95, 1.0) : vec3(1.0, 0.8, 1.0);
  vec3 cell = floor((position - normal * 0.05) / size);
  float shade = roomHash(cell + 7.31);
  float tint = roomHash(cell * 1.7 + 31.7);
  float rare = roomHash(cell * 2.3 + 57.9);
  if (isWall) {
    // Walls vary mostly from column to column.
    float column = roomHash(vec3(cell.x, 4.0, cell.z) * 1.3 + 11.1);
    color *= 1.0 + 0.16 * (column - 0.5) + 0.12 * (shade - 0.5);
    color *= mix(vec3(1.03, 0.98, 1.0), vec3(0.87, 0.98, 1.08), tint);
    color *= 1.0 - vec3(0.13, 0.08, 0.02) * step(0.86, rare);
  } else {
    color *= 1.0 + 0.24 * (shade - 0.42);
    color *= mix(vec3(1.01, 0.96, 0.98), vec3(1.0, 1.04, 1.0), tint);
    color *= 1.0 - vec3(0.17, 0.23, 0.25) * step(0.86, rare);
  }

  // Brushed stone: soft clouds and fine strokes that start anew on each tile.
  vec3 local = position + cell * 3.17;
  bool turned = tint > 0.5;
  vec3 strokes = isWall ? vec3(5.0, 26.0, 5.0) : (turned ? vec3(26.0, 9.0, 4.0) : vec3(4.0, 9.0, 26.0));
  float clouds = roomNoise(local * 3.1) * 0.65 + roomNoise(local * 8.3) * 0.35;
  float brush = roomNoise(local * strokes);
  float pores = smoothstep(0.80, 0.92, roomNoise(local * 19.0));
  color *= 1.0 + (isWall ? 0.14 : 0.20) * (clouds - 0.5) + 0.10 * (brush - 0.5) - 0.07 * pores;

  // Shallow joints, a little deeper where four tiles meet, with worn light edges.
  vec3 offset = (fract(position / size - 0.5) - 0.5) * size;
  vec3 across = smoothstep(0.75, 0.35, abs(normal));
  // No joint along the top and bottom edges of the floor.
  if (!isWall) across.y *= step(0.4, abs(position.y)) * step(-1.3, position.y);
  vec3 dent = across * exp(-offset * offset / 0.0011);
  vec3 wide = across * exp(-offset * offset / 0.0035);
  float joint = max(dent.x, max(dent.y, dent.z));
  float crossing = wide.x * wide.y + wide.y * wide.z + wide.x * wide.z;
  vec3 rim = abs(offset) - 0.075;
  vec3 worn = across * exp(-rim * rim / 0.0008);
  color *= 1.0 + 0.07 * max(worn.x, max(worn.y, worn.z)) * (1.0 - joint);
  color *= 1.0 - (isWall ? vec3(0.20, 0.18, 0.10) : vec3(0.16, 0.24, 0.29)) * joint;
  color *= 1.0 - (isWall ? vec3(0.16, 0.15, 0.09) : vec3(0.16, 0.26, 0.32)) * min(1.0, crossing);

  vec3 tilt = (vec3(shade, tint, rare) - 0.5) * 0.09 * across;
  vec3 grit = (vec3(brush, clouds, pores) - 0.5) * 0.05 * across;
  return normalize(normal + tilt + grit - sign(offset) * smoothstep(0.0, 0.012, abs(offset)) * dent * 0.24);
}

// Changes the colour and returns the relief. Only the knit has one: on everything
// else the bumps looked wrong.
// p is the position inside the part (see "grain" in room-geometry.js).
// It has a single exit on purpose: Direct3D's shader compiler, which Firefox on
// Windows uses, rejects the whole material when a function like this returns early.
float partSurface(int kind, vec3 p, inout vec3 color) {
  vec3 plain = color;
  float height = 0.0;
  // Patterns finer than the pixels fade out instead of flickering.
  float pixel = max(length(dFdx(p)), length(dFdy(p)));
  float clouds = roomNoise(p * 2.6) * 0.6 + roomNoise(p * 7.0) * 0.4;

  if (kind == ${TEXTURE.wood}) {
    // Growth rings around a trunk whose middle lies outside the plank.
    vec3 wavy = p + vec3(0.0, 0.16, 0.13) * (roomNoise(p * vec3(0.9, 2.2, 2.2)) - 0.5);
    float rings = length(wavy.yz - vec2(floor(p.y) - 0.6, -0.9)) * 11.0 + 1.5 * roomNoise(p * vec3(0.7, 3.0, 3.0));
    float saw = fract(rings);
    float late = smoothstep(0.35, 0.92, saw) * smoothstep(1.0, 0.94, saw);
    float fibre = roomNoise(p * vec3(3.5, 42.0, 42.0));
    float detail = smoothstep(0.045, 0.015, pixel);
    late = mix(0.4, late, detail);
    color *= 1.0 + 0.16 * (clouds - 0.5) + 0.16 * (fibre - 0.5) * detail;
    color *= mix(vec3(1.07, 1.06, 1.04), vec3(0.74, 0.66, 0.60), late);
  } else if (kind == ${TEXTURE.fabric}) {
    // Smooth cloth with fine threads.
    float thread = roomNoise(p * vec3(9.0, 30.0, 40.0)) * 0.5 + roomNoise(p * vec3(40.0, 30.0, 9.0)) * 0.5;
    color *= 1.0 + 0.16 * (clouds - 0.5) + 0.12 * (thread - 0.5);
  } else if (kind == ${TEXTURE.knit}) {
    // Coarse knit with loose threads and soft creases.
    vec3 w = sin(p * 56.0);
    float weave = w.x * w.z + w.x * w.y + w.y * w.z;
    float thread = roomNoise(p * vec3(9.0, 30.0, 40.0)) * 0.5 + roomNoise(p * vec3(40.0, 30.0, 9.0)) * 0.5;
    float crease = roomNoise(p * vec3(1.5, 1.2, 2.6) + 3.0);
    float detail = smoothstep(0.035, 0.012, pixel);
    color *= 1.0 + 0.16 * (clouds - 0.5) + 0.11 * weave * detail + 0.20 * (thread - 0.5);
    height = (0.0045 * weave + 0.003 * thread) * detail + 0.09 * crease;
  } else if (kind == ${TEXTURE.rug}) {
    // Short, soft pile.
    float tufts = roomNoise(p * vec3(21.0, 21.0, 21.0));
    float detail = smoothstep(0.05, 0.018, pixel);
    color *= 1.0 + 0.18 * (clouds - 0.5) + 0.16 * (tufts - 0.5) * detail;
  } else if (kind == ${TEXTURE.leaf}) {
    // Midrib with side veins that point towards the tip.
    float side = abs(p.x);
    float vein = abs(fract((p.z - side * 0.9) * 8.0) - 0.5) * 2.0;
    vein = smoothstep(0.24, 0.0, vein) * smoothstep(0.0, 0.03, side) * smoothstep(0.03, 0.012, pixel);
    float rib = smoothstep(0.022, 0.004, side);
    color *= 1.0 + 0.30 * (clouds - 0.5) + 0.20 * vein + 0.30 * rib;
  } else if (kind == ${TEXTURE.clay}) {
    // Hand-thrown pottery: turning marks and iron speckles.
    float marks = sin(p.y * 58.0 + 2.0 * clouds);
    float speckle = smoothstep(0.80, 0.90, roomNoise(p * 26.0));
    color *= 1.0 + 0.13 * (clouds - 0.5) + 0.025 * marks;
    color = mix(color, color * vec3(0.55, 0.44, 0.38), speckle * 0.75);
  } else if (kind == ${TEXTURE.fur}) {
    float hair = roomNoise(p * vec3(16.0, 44.0, 44.0)) * 0.6 + roomNoise(p * vec3(30.0, 80.0, 80.0)) * 0.4;
    color *= 1.0 + 0.34 * (hair - 0.5) + 0.12 * (clouds - 0.5);
  } else {
    color *= 1.0 + 0.09 * (clouds - 0.5);
  }
  color = mix(plain, color, ${PART_STRENGTH.toFixed(2)});
  return height * ${PART_STRENGTH.toFixed(2)};
}

vec3 bendNormal(vec3 position, vec3 normal, float height) {
  vec3 dx = dFdx(position);
  vec3 dy = dFdy(position);
  vec3 r1 = cross(dy, normal);
  vec3 r2 = cross(normal, dx);
  float det = dot(dx, r1);
  vec3 gradient = sign(det) * (dFdx(height) * r1 + dFdy(height) * r2);
  return normalize(abs(det) * normal - gradient);
}
`;
