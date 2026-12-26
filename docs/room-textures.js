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

// Brushed stone: soft clouds, fine strokes and a few pores. p is the position inside
// the block, so the pattern starts anew on each one. The blocks themselves, with
// their colours and joints, are real geometry (see room-shell.js).
vec3 blockSurface(vec3 position, vec3 p, vec3 normal, bool isWall, inout vec3 color) {
  float mottle = roomNoise(position * 2.3) * 0.6 + roomNoise(position * 7.0) * 0.4;
  float clouds = roomNoise(p * 3.1) * 0.65 + roomNoise(p * 8.3) * 0.35;
  float across = roomNoise(p * (isWall ? vec3(5.0, 26.0, 5.0) : vec3(4.0, 9.0, 26.0)));
  float along = roomNoise(p * (isWall ? vec3(4.0, 19.0, 4.0) : vec3(26.0, 9.0, 4.0)));
  float brush = mix(across, along, smoothstep(0.4, 0.6, roomNoise(p * 0.45)));
  float pores = smoothstep(0.80, 0.92, roomNoise(p * 19.0));
  color *= 0.95 + 0.10 * mottle;
  color *= 1.0 + (isWall ? 0.24 : 0.40) * (clouds - 0.5) + (isWall ? 0.15 : 0.22) * (brush - 0.5) - 0.11 * pores;
  // The clouds also shift the colour a little, warmer here and cooler there.
  color *= mix(vec3(1.03, 0.98, 0.96), vec3(0.97, 1.01, 1.04), smoothstep(0.3, 0.7, roomNoise(p * 1.7 + 5.0)));
  return normalize(normal + (vec3(brush, clouds, pores) - 0.5) * 0.05);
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
