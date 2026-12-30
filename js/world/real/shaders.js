// GLSL for the realistic workshop. Light comes from four places:
//   lightmap / probes (baked bounces) + live sun with a soft shadow + live reflections + glow.

export const COMMON = /* glsl */`
uniform vec3 uSunDir, uSunE, uMix, uRoom, uGlow, uSkyH, uSkyZ; uniform float uClean; uniform float uDay, uLamp, uEnvOn, uTime; uniform vec3 uEye;
uniform mat4 uShadowM; uniform sampler2D uShadow; uniform vec2 uShadowPx; uniform float uShadowRange;
uniform sampler2D uNoise, uAtlas; uniform samplerCube uEnv, uGlass; uniform vec3 uGlassPos; uniform float uGlassOn; uniform float uEnvLod; uniform vec3 uEnvPos;
uniform sampler3D uPR, uPG, uPB;
uniform mat4 uDynTopM, uDynSunM; uniform sampler2D uDynTop, uDynSun; uniform vec4 uDyn; // on, 1 / width in metres, depth range from above, depth range from the sun
const float PI = 3.14159265;
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
vec2 vogel(int i, int n, float a) { float r = sqrt((float(i) + 0.5) / float(n)); float t = float(i) * 2.3999632 + a; return r * vec2(cos(t), sin(t)); }

// Sun disc visibility: blocker search, then a filter as wide as the real penumbra.
float sunVis(vec3 p, vec3 n) {
  vec3 s = (uShadowM * vec4(p + n * 0.008, 1.0)).xyz; if (any(lessThan(s.xy, vec2(0.001))) || any(greaterThan(s.xy, vec2(0.999)))) return 0.0;
  float z = s.z - 0.006 / uShadowRange; float a = ign(gl_FragCoord.xy) * 6.2831; float b = 0.0, c = 0.0;
  for (int i = 0; i < TAPS / 2; i++) { float d = textureLod(uShadow, s.xy + vogel(i, TAPS / 2, a) * 0.05 * uShadowPx, 0.0).r; if (d < z) { b += d; c += 1.0; } }
  if (c < 0.5) return 1.0;
  float w = clamp((z - b / c) * uShadowRange * 0.0062, 2.0 / (float(textureSize(uShadow, 0).x) * uShadowPx.x), 0.06); float v = 0.0;
  for (int i = 0; i < TAPS; i++) v += step(z, textureLod(uShadow, s.xy + vogel(i, TAPS, a) * w * uShadowPx, 0.0).r);
  return v / float(TAPS);
}
// Shadows of the things the student moves about: a soft one from the light overhead and a sharp one from the sun.
float dynSunVis(vec3 p, vec3 n) {
  vec3 s = (uDynSunM * vec4(p + n * 0.004, 1.0)).xyz; if (any(lessThan(s, vec3(0.002))) || any(greaterThan(s, vec3(0.998)))) return 1.0;
  float z = s.z - 0.004 / uDyn.w; float a = ign(gl_FragCoord.xy) * 6.2831; float b = 0.0, c = 0.0;
  for (int i = 0; i < 8; i++) { float d = textureLod(uDynSun, s.xy + vogel(i, 8, a) * 0.02 * uDyn.y, 0.0).r; if (d < z) { b += d; c += 1.0; } } if (c < 0.5) return 1.0;
  float w = clamp((z - b / c) * uDyn.w * 0.0062, 0.0022, 0.03); float v = 0.0; for (int i = 0; i < 12; i++) v += step(z, textureLod(uDynSun, s.xy + vogel(i, 12, a) * w * uDyn.y, 0.0).r); return v / 12.0;
}
float dynSky(vec3 p, vec3 n) {
  vec3 s = (uDynTopM * vec4(p + n * 0.012, 1.0)).xyz; if (any(lessThan(s, vec3(0.002))) || any(greaterThan(s, vec3(0.998)))) return 1.0;
  float z = s.z - 0.004 / uDyn.z; float a = ign(gl_FragCoord.xy + 17.0) * 6.2831; float o = 0.0, w = 0.0;
  for (int i = 0; i < 20; i++) { vec2 k = vogel(i, 20, a); float r = length(k) * 0.15; float d = textureLod(uDynTop, s.xy + k * 0.15 * uDyn.y, 0.0).r; float h = (z - d) * uDyn.z; float f = 1.0 - r / 0.16; w += f; // a thing h above shades a spot about as wide as h
    if (h > 0.0) o += f * smoothstep(r * 0.45, r * 0.45 + 0.012, h + 0.012) / (1.0 + h * 3.2); }
  float c = 0.0, e = 0.0; for (int i = 0; i < 10; i++) { vec2 k = vogel(i, 10, a + 1.0) * 0.03; float r = length(k); float h = (z - textureLod(uDynTop, s.xy + k * uDyn.y, 0.0).r) * uDyn.z; float f = 1.0 - r / 0.034; e += f; if (h > 0.0) c += f / (1.0 + h * 22.0); } // the dark line right where things touch
  return (1.0 - 0.80 * smoothstep(0.0, 0.85, o / w)) * (1.0 - 0.55 * smoothstep(0.0, 0.8, c / e));
}
vec3 probeE(vec3 p, vec3 n) {
  vec3 g = (p - vec3(-uRoom.x * 0.5 + 0.06, 0.06, -uRoom.z * 0.5 + 0.06)) / vec3(uRoom.x - 0.12, uRoom.y - 0.18, uRoom.z - 0.12);
  vec3 sz = vec3(textureSize(uPR, 0)); g = (clamp(g, 0.0, 1.0) * (sz - 1.0) + 0.5) / sz; vec4 b = vec4(1.0, n);
  return max(vec3(dot(texture(uPR, g), b), dot(texture(uPG, g), b), dot(texture(uPB, g), b)), vec3(0.0));
}
vec3 glassSample(vec3 p, vec3 r) { // what the looking glass shows: the room captured from where it hangs
  vec3 hi = vec3(uRoom.x * 0.5, uRoom.y, uRoom.z * 0.5), lo = vec3(-uRoom.x * 0.5, 0.0, -uRoom.z * 0.5); vec3 q = max((hi - p) / r, (lo - p) / r); float t = min(min(abs(q.x), abs(q.y)), abs(q.z)); return textureLod(uGlass, p + r * t - uGlassPos, 0.0).rgb;
}
vec3 envSample(vec3 p, vec3 r, float rough) { // the room captured once from the middle, corrected for where we stand
  vec3 hi = vec3(uRoom.x * 0.5, uRoom.y, uRoom.z * 0.5), lo = vec3(-uRoom.x * 0.5, 0.0, -uRoom.z * 0.5); vec3 q = max((hi - p) / r, (lo - p) / r); float t = min(min(abs(q.x), abs(q.y)), abs(q.z));
  return textureLod(uEnv, p + r * t - uEnvPos, clamp(sqrt(rough) * 1.1, 0.0, 1.0) * uEnvLod).rgb * uEnvOn;
}
vec2 envBRDF(float r, float nv) { vec4 q = r * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04); float a = min(q.x * q.x, exp2(-9.28 * nv)) * q.x + q.y; return vec2(-1.04, 1.04) * a + q.zw; }
vec3 ggx(vec3 n, vec3 v, vec3 l, float rough, vec3 f0) {
  vec3 h = normalize(v + l); float a = max(rough * rough, 0.004); float nl = max(dot(n, l), 0.0), nv = max(dot(n, v), 0.001), nh = max(dot(n, h), 0.0), vh = max(dot(v, h), 0.0);
  float d = nh * nh * (a * a - 1.0) + 1.0; d = a * a / (PI * d * d); float k = a * 0.5; float g = 0.25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k)); return (f0 + (1.0 - f0) * pow(1.0 - vh, 5.0)) * min(d, 400.0) * g * nl;
}
vec3 bump(vec3 n, vec3 p, float h, float k) { // normal from any height value, via screen derivatives
  vec3 sx = dFdx(p), sy = dFdy(p); vec3 r1 = cross(sy, n), r2 = cross(n, sx); float d = dot(sx, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2);
  float fade = 1.0 / (1.0 + 60.0 * length(sx + sy)); return normalize(abs(d) * n - g * k * fade + n * 1e-9);
}
// ---- the car that is being washed: a picture of dirt (r), water (g) and wax (b) is wrapped round it; see car-skin.js
uniform sampler2D uCarTex; uniform vec4 uCarAt, uCarHi; // where it stands (x, z, cos, sin); a band of heights to be done next (from, to, strength)
vec3 carTurn(vec3 d) { return vec3(d.x * uCarAt.z - d.z * uCarAt.w, d.y, d.x * uCarAt.w + d.z * uCarAt.z); }
vec4 carSkin(vec3 p, vec3 n) {
  vec3 l = carTurn(p - vec3(uCarAt.x, 0.0, uCarAt.y)), m = carTurn(n); if (dot(uCarAt.zw, uCarAt.zw) < 0.5 || abs(l.x) > 1.13 || abs(l.z) > 2.2 || l.y > 1.62) return vec4(0.0);
  vec2 a = vec2(l.z / 4.5 + 0.5, (clamp(l.x / 2.3 + 0.5, 0.01, 0.99)) * 0.25); float y = clamp(l.y / 1.6, 0.01, 0.99); vec2 b = abs(m.x) > abs(m.z) * 0.9 ? vec2(l.z / 4.5 + 0.5, (y + (m.x > 0.0 ? 1.0 : 2.0)) * 0.25) : vec2((l.x / 2.3 + 0.5) * 0.5 + (m.z > 0.0 ? 0.0 : 0.5), (y + 3.0) * 0.25);
  vec4 k = mix(textureLod(uCarTex, b, 0.0), textureLod(uCarTex, a, 0.0), smoothstep(0.50, 0.72, m.y)); k.a = l.y; return k;
}
float carDirt(float d, float pat) { return d * smoothstep(0.0, 1.0, 0.30 + d * 1.15 - (1.0 - pat) * 0.95); }
vec3 dirtCol(float a) { return mix(vec3(0.200, 0.170, 0.128), vec3(0.340, 0.305, 0.245), a); }
/** Height of beads of water: round drops of two sizes, amt = how many. */
float beads(vec2 q, float amt) { float h = 0.0; float px = length(fwidth(q)); for (int i = 0; i < 2; i++) { float s = i == 0 ? 0.0165 : 0.0072; float near1 = 1.0 - smoothstep(s * 0.10, s * 0.34, px); if (near1 <= 0.0) continue; /* too small to see one by one */ vec2 c = q / s + float(i) * 17.3; vec2 id = floor(c); vec3 r = fract(sin(vec3(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)), dot(id, vec2(419.2, 371.9)))) * 43758.5453); float R = 0.14 + 0.27 * r.z; float d = length(fract(c) - 0.5 - (r.xy - 0.5) * 0.34); if (r.z * 0.55 + r.x * 0.45 < amt * 0.82) h = max(h, sqrt(max(0.0, R * R - d * d)) * s * 0.75 * near1); } return h; }
vec3 skyCol(vec3 d) {
  float s = max(dot(d, uSunDir), 0.0); float t = pow(min(1.0, max(d.y, 0.0) * 1.7), 0.6); vec3 c = mix(uSkyH, uSkyZ, t) + (pow(s, 6.0) * 1.5 + pow(s, 64.0) * 5.0) * vec3(1.0, 0.72, 0.4);
  return c;
}
`;

export const VERT = /* glsl */`
attribute vec3 aCol, aMat; attribute float aAo;
#ifdef LIGHTMAP
attribute vec2 aLm; varying vec2 vLm; varying vec3 vFlat;
#endif
varying vec3 vP, vN, vCol, vMat; varying vec2 vUv; varying float vAo;
#ifdef MOVING
varying vec3 vLP, vLN;
#endif
void main() { vP = position; vN = normal; vCol = aCol; vMat = aMat; vUv = uv; vAo = aAo;
#ifdef MOVING
  vLP = position; vLN = normal; vP = (modelMatrix * vec4(position, 1.0)).xyz; vN = mat3(modelMatrix) * normal;
#endif
#ifdef LIGHTMAP
  vLm = aLm;
#endif
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }
`;

export const FRAG = /* glsl */`
varying vec3 vP, vN, vCol, vMat; varying vec2 vUv; varying float vAo;
#ifdef MOVING
varying vec3 vLP, vLN; uniform float uAlpha;
#endif
#ifdef LIGHTMAP
varying vec2 vLm; uniform highp sampler2DArray uLM; uniform vec3 uFlatN;
uniform sampler2D uRefl; uniform mat4 uReflM; uniform float uReflOn, uReflLod;
#endif
uniform vec4 uLines[4]; uniform vec4 uMural[3];
${COMMON}
void main() {
  vec3 p = vP, n = normalize(vN), v = normalize(uEye - p); float nvd = dot(n, v);
  vec3 alb = vCol; float rough = vMat.y, metal = vMat.z, ao = vAo; int t = int(vMat.x + 0.5); bool rug = false; vec3 glow = vec3(0.0); float f0 = 0.04; float flake = 0.0, coat = 0.0;
#ifdef MOVING
  vec3 lp = vLP, ln = normalize(vLN); // grain and wear stay on a thing when it moves
#else
  vec3 lp = p, ln = n;
#endif
  vec2 q = abs(ln.y) > 0.6 ? lp.xz : (abs(ln.x) > abs(ln.z) ? lp.zy : lp.xy); float dist = length(uEye - p);
  vec4 n1 = texture2D(uNoise, q * 0.37 + 0.13), n2 = texture2D(uNoise, q * 1.9), n3 = texture2D(uNoise, q * 7.3);
  if (t == 0) { // powder coat: faint orange peel, grime low down, chips on edges
    n = bump(n, p, n3.r * 0.00025 * (1.0 - uClean * (0.8 + 0.2 * metal)), 1.0); float calm = 1.0 - uClean * (0.4 + 0.5 * metal); rough = clamp(rough + (n2.g - 0.5) * 0.14 * calm, 0.06, 1.0); alb *= 1.0 + (0.12 * n1.g - 0.07) * calm; 
#ifndef MOVING
    float low = smoothstep(0.35, 0.0, p.y) * smoothstep(0.35, 0.75, n2.b); alb = mix(alb, vec3(0.10, 0.09, 0.075), low * 0.35 * (1.0 - uClean));
    float chip = smoothstep(0.86, 0.95, n2.g * 0.55 + (1.0 - ao) * 0.1 + n3.g * 0.45); alb = mix(alb, vec3(0.20, 0.15, 0.11), chip * 0.5 * (1.0 - uClean));
#endif
  } else if (t == 1) { // cardboard: flutes, fibres, scuffs
    float fl = sin((abs(ln.y) > 0.6 ? lp.x : (abs(ln.x) > abs(ln.z) ? lp.z : lp.x)) * 1250.0) * exp(-dist * 1.3); alb *= 0.90 + 0.10 * n1.b + 0.12 * n3.r + fl * 0.02; n = bump(n, p, n2.g * 0.0012 + n3.r * 0.0002, 1.0); alb = mix(alb, alb * 1.18, n2.a * 0.5); rough = 0.9;
  } else if (t == 2) { // wood: grain runs along the longer side
    float w = texture2D(uNoise, vUv * vec2(0.55, 9.0) + n1.bg * 0.06 + floor(lp.xz * 3.0) * 0.17).g; float f = texture2D(uNoise, vUv * vec2(2.5, 42.0)).r; alb *= 0.62 + 0.55 * w + 0.16 * f; n = bump(n, p, f * 0.0006 + w * 0.0006, 1.0); rough = clamp(0.62 + 0.3 * w, 0.0, 1.0);
  } else if (t == 3) { rough = clamp(rough + ((n2.g - 0.5) * 0.22 + n2.a * 0.15) * (1.0 - 0.75 * uClean), 0.08, 1.0); alb *= 0.86 + 0.2 * n1.g; n = bump(n, p, (n3.r * 0.00015 + n2.a * 0.0001) * (1.0 - uClean), 1.0); }
  else if (t == 4) { alb *= 0.8 + 0.5 * n2.g; alb = mix(alb, vec3(0.16, 0.15, 0.13), smoothstep(0.5, 0.9, n1.b) * 0.22); n = bump(n, p, n3.r * 0.0006, 1.0); rough = clamp(rough + n2.g * 0.2, 0.0, 1.0); }
  else if (t == 5) { glow = uGlow * uLamp * (metal > 0.0 ? metal : 1.0); if (metal > 0.0) glow *= 0.82 + 0.3 * texture2D(uNoise, q * 11.0).r; metal = 0.0; alb = metal > 0.0 ? alb : vec3(0.78); }
  else if (t == 6) { vec3 a = texture2D(uAtlas, vUv).rgb; alb = a * a * (a * 0.305 + 0.695) * (0.94 + 0.1 * n2.g); if (metal > 0.1 && metal < 0.5) { alb = pow(a, vec3(1.7)) * 1.2; metal = 0.0; } if (metal > 0.5) { glow = alb * 0.75; metal = 0.0; } }
  else if (t == 7) { float w = sin(lp.x * 2100.0) * sin((lp.y + lp.z) * 2100.0) * exp(-dist * 2.0); alb *= 0.85 + 0.3 * n3.r + 0.25 * w; f0 = 0.02; n = bump(n, p, n2.g * 0.002, 1.0); }
  else if (t == 8) { glow = alb * (1.3 + 9.0 * metal); metal = 0.0; }
  else if (t == 14) { // hand-glazed tiles, 5 x 15 cm, stacked upright
    vec2 c = q / vec2(0.05, 0.15); vec2 id = floor(c), g = abs(fract(c) - 0.5) * vec2(0.05, 0.15); float d = min(0.025 - g.x, 0.075 - g.y); float fw = fwidth(d) + 1e-5; float gr = 1.0 - smoothstep(0.0011, 0.0011 + fw, d); vec3 k = texture2D(uNoise, id * vec2(0.137, 0.271)).rgb; alb *= 0.90 + 0.14 * k.g; alb = mix(alb, vec3(0.50, 0.46, 0.39), gr * clamp(0.0022 / fw, 0.0, 1.0)); rough = mix(0.10 + 0.12 * k.r, 0.9, gr); n = bump(n, p, smoothstep(0.0, 0.005, d) * 0.0012 + n2.g * 0.0009 + k.b * 0.0, 1.0);
  } else if (t == 15) { float w = sin(vUv.x * 900.0) * exp(-dist * 1.1); alb *= 0.80 + 0.22 * n3.r + 0.18 * n2.g + 0.16 * w; f0 = 0.02; n = bump(n, p, w * 0.0006 + n2.g * 0.002, 1.0); rough = 0.95; }
  else if (t == 16) { float w = sin(vUv.x * 2600.0) * sin(vUv.y * 2600.0) * exp(-dist * 2.0); alb *= 0.92 + 0.1 * w; f0 = 0.02; float th = abs(dot(normalize(vN), uSunDir)); glow = alb * uSunE / PI * (0.10 + 0.34 * th) * vec3(1.0, 0.94, 0.84); }
  else if (t == 24) { // the outside of a car
    vec4 k = carSkin(p, n); float pat = n1.g * 0.30 + n2.g * 0.38 + n3.r * 0.32; float m = carDirt(k.r, pat); coat = rough < 0.14 ? 1.0 : 0.0;
    if (coat > 0.5 && metal > 0.05 && metal < 0.5) { flake = metal * 2.0; metal = 0.0; alb *= 0.86 + 0.14 * n3.r * exp(-dist); } else if (rough > 0.5) { alb *= 0.86 + 0.28 * n3.r; n = bump(n, p, n3.r * 0.00035, 1.0); rough = mix(rough, 0.26, k.b); alb *= 1.0 - 0.45 * k.b; } /* polish on rubber: darker and glossy */
    if (coat > 0.5) n = bump(n, p, n2.r * 0.00004 + n1.g * 0.0002, 1.0); float wx = k.b * (0.45 + 0.55 * n2.g) * coat; alb = mix(alb, vec3(0.62), wx * 0.10); rough = max(rough, wx * 0.34);
    float w = k.g * (1.0 - 0.6 * m); if (w > 0.02) { float h = beads(q, w) * exp(-dist * 0.12); n = bump(n, p, h * (coat > 0.5 ? 1.0 : 0.5) + texture2D(uNoise, q * vec2(3.0, 0.8)).g * 0.0007 * w, 1.0); alb *= 1.0 - 0.10 * w; if (coat > 0.5) rough = mix(rough, 0.24, w * smoothstep(0.0012, 0.005, length(fwidth(q)))); if (coat < 0.5) { rough = mix(rough, 0.25, w * 0.7); alb *= 1.0 - 0.25 * w; } }
    alb = mix(alb, dirtCol(n2.b), m * 0.94); rough = mix(rough, 0.92, m); coat *= 1.0 - m; flake *= 1.0 - m; metal *= 1.0 - m; f0 = mix(0.045, 0.02, m);
    if (uCarHi.z > 0.0) { float in1 = smoothstep(uCarHi.x - 0.03, uCarHi.x + 0.03, k.a) * smoothstep(uCarHi.y + 0.03, uCarHi.y - 0.03, k.a); glow += vec3(0.02, 0.34, 0.52) * in1 * m * uCarHi.z * (0.35 + 0.35 * sin(uTime * 3.4)); }
  }
  else if (t == 27) { float a = texture2D(uNoise, q * 0.23 + 0.3).b, b = n1.g; alb *= 0.95 + 0.06 * a + 0.02 * b + 0.05 * (n3.r - 0.5); float pit = smoothstep(0.82, 0.92, n2.r * 0.6 + n3.g * 0.4); alb *= 1.0 - 0.10 * pit; rough = 0.86; n = bump(n, p, n3.r * 0.0003 - pit * 0.0006, 1.0); }
  else if (t == 17) { float b = n3.r * 0.6 + n2.r * 0.4; alb *= 0.62 + 0.75 * b; n = bump(n, p, n3.r * 0.0018 + texture2D(uNoise, q * 19.0).r * 0.0009, 1.0); rough = clamp(rough + 0.1 * b, 0.0, 1.0); }
  else if (t == 18) { // oiled wood: long grain, faint pores, an even sheen
    vec2 g = vUv + lp.zx * 0.31; float a = texture2D(uNoise, vec2(g.x * 0.5, g.y * 7.0) + n1.gb * 0.10).g, b = texture2D(uNoise, vec2(g.x * 1.6, g.y * 38.0) + n1.g * 0.05).r, c = texture2D(uNoise, vec2(g.x * 0.21, g.y * 1.7)).b; alb *= 0.60 + 0.42 * a + 0.22 * b + 0.22 * c; alb = mix(alb, alb * 0.55, smoothstep(0.62, 0.85, b) * 0.22); rough = clamp(rough + (b - 0.5) * 0.16 + (n2.g - 0.5) * 0.10 + n2.a * 0.12, 0.08, 1.0); n = bump(n, p, b * 0.00022 + n1.g * 0.0006, 1.0);
  } else if (t == 19) { // brushed stainless: fine lines along the longer way, soft smears, never a hard mirror
    float fd = exp(-dist * 0.75); float ln1 = texture2D(uNoise, vUv * vec2(1.3, 47.0)).r, ln2 = texture2D(uNoise, vUv * vec2(3.1, 190.0) + 0.3).g; float sm = texture2D(uNoise, q * 0.9 + 0.2).g * 0.6 + n2.b * 0.4; alb *= 0.93 + 0.07 * n1.g + ((ln1 - 0.5) * 0.24 + (ln2 - 0.5) * 0.20) * fd; rough = clamp(rough + (ln1 - 0.5) * 0.14 * fd + (sm - 0.5) * 0.14 + n2.a * 0.05, 0.22, 0.75); n = bump(n, p, ln1 * 0.00003 + n1.g * 0.0005, 1.0);
  } else if (t == 21) { // white wall: glazed tiles up to a height, smooth paint above
    vec2 w = abs(ln.x) > abs(ln.z) ? p.zy : p.xy; bool hall = p.z > uLines[1].z; float top = hall ? uLines[1].x : uLines[1].y;
    if (p.y < top) { vec2 c = w / vec2(0.3, 0.2); vec2 id = floor(c), g = (0.5 - abs(fract(c) - 0.5)) * vec2(0.3, 0.2); float d = min(g.x, g.y); float fw = fwidth(w.x) + fwidth(w.y) + 1e-5; float gr = (1.0 - smoothstep(0.0013, 0.0013 + fw, d)) * clamp(0.0030 / fw, 0.0, 1.0); vec3 k = texture2D(uNoise, id * vec2(0.137, 0.271)).rgb; alb = vec3(0.86, 0.88, 0.88) * (0.965 + 0.05 * k.g); alb = mix(alb, vec3(0.50, 0.52, 0.52), gr); float low = smoothstep(0.5, 0.0, p.y); alb *= 1.0 - low * 0.08 * n1.g; rough = mix(0.13 + 0.07 * k.r + 0.08 * n2.g, 0.85, gr); n = bump(n, p, smoothstep(0.0, 0.004, d) * 0.0007 + n1.g * 0.0011, 1.0);
      if (hall) { float f1 = fwidth(p.y) + 1e-5; float cap = smoothstep(top - 0.032, top - 0.032 + f1, p.y); alb = mix(alb, vec3(0.30, 0.43, 0.52), cap); } }
    else { float a = texture2D(uNoise, w * 0.16 + 0.3).b, b = texture2D(uNoise, w * vec2(1.1, 0.8) + a * 0.2).g; alb *= 0.97 + 0.04 * a + 0.02 * b; rough = 0.72 + 0.15 * b; n = bump(n, p, b * 0.0010 + n2.r * 0.0003 + n3.r * 0.00008, 1.0); }
  }
#ifdef LIGHTMAP
  else if (t == 20) { // polished 60 cm tiles in the hall, grey non-slip ones in the kitchen
    vec4 L = uLines[0]; bool kit = q.y < L.w && q.x > L.x && q.x < L.z; float S = kit ? 0.2 : 0.6; vec2 c = q / S; vec2 id = floor(c), g = (0.5 - abs(fract(c) - 0.5)) * S; vec2 fw = fwidth(q) + 1e-5; vec2 e = (1.0 - smoothstep(vec2(0.0013), vec2(0.0013) + fw, g)) * clamp(0.0034 / fw, 0.0, 1.0); float gr = max(e.x, e.y); vec4 k = texture2D(uNoise, id * vec2(0.137, 0.271) + 0.05);
    if (kit) { alb = vec3(0.335, 0.365, 0.355) * (0.86 + 0.16 * k.g + 0.16 * n2.g + 0.10 * n3.r); float dots = texture2D(uNoise, q * 14.0).g; alb *= 0.94 + 0.12 * dots; alb = mix(alb, vec3(0.16, 0.17, 0.17), gr * 0.75); rough = clamp(0.40 + 0.2 * n2.g + 0.1 * k.r + gr * 0.3, 0.1, 0.9); n = bump(n, p, dots * 0.00035 + smoothstep(0.0, 0.004, min(g.x, g.y)) * 0.0006, 1.0); }
    else { vec2 m = q + (k.rg - 0.5) * 7.0; float v1 = texture2D(uNoise, m * 0.55 + texture2D(uNoise, m * 0.3).gb * 0.35).b, v2 = texture2D(uNoise, m * 1.7 + v1 * 0.3).g; alb *= 0.90 + 0.10 * k.g + 0.10 * v1 - 0.05 * v2; alb = mix(alb, alb * vec3(0.90, 0.85, 0.78), smoothstep(0.50, 0.72, v2) * 0.35); alb *= 0.985 + 0.03 * n3.r; alb = mix(alb, vec3(0.40, 0.38, 0.35), gr * 0.8); rough = clamp(0.13 + 0.07 * v2 + 0.09 * n2.g + 0.06 * n1.b + gr * 0.5, 0.08, 0.9); n = bump(n, p, smoothstep(0.0, 0.003, min(g.x, g.y)) * 0.0004 + n1.b * 0.0022 + (k.b - 0.5) * 0.0, 1.0); n = normalize(n + vec3(k.r - 0.5, 0.0, k.a - 0.5) * 0.006); }
    float bd = abs(q.y - L.w); if (L.z > L.x) { float f1 = fwidth(q.y) + 1e-5; float s1 = 1.0 - smoothstep(0.02, 0.02 + f1, bd); alb = mix(alb, vec3(0.42, 0.44, 0.45), s1); }
  } else if (t == 22) { // ceiling: 60 cm tiles, fine holes, a slim white grid between them
    vec2 c = p.xz / 0.6; vec2 id = floor(c), g = (0.5 - abs(fract(c) - 0.5)) * 0.6; vec2 fw = fwidth(p.xz) + 1e-5; float bar = max((1.0 - smoothstep(0.010, 0.010 + fw.x, g.x)), (1.0 - smoothstep(0.010, 0.010 + fw.y, g.y))); float ed = max((1.0 - smoothstep(0.0125, 0.0125 + fw.x, g.x)) * min(1.0, 0.004 / fw.x), (1.0 - smoothstep(0.0125, 0.0125 + fw.y, g.y)) * min(1.0, 0.004 / fw.y)); vec4 k = texture2D(uNoise, id * vec2(0.137, 0.271)); vec2 h = fract(p.xz / 0.02) - 0.5; float f2 = max(fw.x, fw.y); float ho = (1.0 - smoothstep(0.0030, 0.0030 + f2, length(h) * 0.02)) * clamp(0.0055 / f2, 0.0, 1.0); alb *= 0.93 + 0.06 * k.g + 0.03 * n2.g; alb *= 1.0 - 0.55 * ho * (1.0 - bar); alb = mix(alb, alb * 0.62, ed * (1.0 - bar)); rough = 0.9; n = bump(n, p, bar * 0.0012 + n3.r * 0.00008, 1.0);
  }
  else if (t == 25) { // garage floor, freshly painted: even green epoxy, smooth grey in the lane, white lines, a wet shine where the work is done
    vec4 G = uLines[0]; vec2 gc = (G.xy + G.zw) * 0.5, gh = (G.zw - G.xy) * 0.5; vec2 gd = abs(q - gc) - gh; float fw = fwidth(q.x) + fwidth(q.y); float grn = 1.0 - smoothstep(-0.002, 0.002 + fw, max(gd.x, gd.y));
    vec3 con = vec3(0.330, 0.335, 0.325) * (0.985 + 0.03 * n3.r); vec3 pnt = alb * (0.985 + 0.03 * n3.r); float on = 0.0;
    for (int i = 1; i < 3; i++) { vec4 L = uLines[i]; if (L.z <= L.x) continue; vec2 c = (L.xy + L.zw) * 0.5, h = (L.zw - L.xy) * 0.5; vec2 d2 = abs(q - c) - h; float d = abs(length(max(d2, 0.0)) + min(max(d2.x, d2.y), 0.0)); on = max(on, 1.0 - smoothstep(0.05, 0.05 + fw * 0.6, d)); }
    alb = mix(mix(con, pnt, grn), vec3(0.66, 0.67, 0.64), on); vec4 P = uLines[3]; float wet = smoothstep(1.15, 0.55, length((q - P.xy) / max(P.zw, vec2(0.01)))) * grn;
    rough = mix(0.34, 0.20, grn) + 0.03 * (n2.g - 0.5); rough = mix(rough, 0.085, wet); alb *= 1.0 - 0.10 * wet; n = bump(n, p, n1.b * 0.0003 + n3.r * 0.00004 + on * 0.0004, 1.0);
  } else if (t == 26) { // painted concrete with a green band at hip height; overhead the bare slab
    if (uFlatN.y < -0.5) { alb *= 0.96 + 0.05 * texture2D(uNoise, p.xz * 0.05 + 0.2).b + 0.05 * (n3.r - 0.5); rough = 0.93; n = bump(n, p, n3.r * 0.0004, 1.0); }
    else { vec2 w = abs(uFlatN.x) > 0.5 ? p.zy : p.xy; float f1 = fwidth(w.x) + fwidth(w.y) + 1e-5; vec3 up = alb, lo = vec3(0.420, 0.460, 0.435), bn = vec3(0.050, 0.225, 0.150); float e1 = smoothstep(1.13 - f1, 1.13 + f1, p.y), e2 = smoothstep(1.27 - f1, 1.27 + f1, p.y); alb = mix(mix(lo, bn, e1), up, e2); alb *= 0.985 + 0.03 * texture2D(uNoise, w * 0.09 + 0.3).b;
      vec2 c = vec2(w.x / 1.2, (p.y - 1.27) / 0.92); vec2 g = (0.5 - abs(fract(c) - 0.5)) * vec2(1.2, 0.92); float jx = (1.0 - smoothstep(0.0022, 0.0022 + f1, g.x)) * min(1.0, 0.006 / f1) * step(1.28, p.y), jy = (1.0 - smoothstep(0.0022, 0.0022 + f1, g.y)) * min(1.0, 0.006 / f1) * step(1.29, p.y); float jn = max(jx, jy); alb *= 1.0 - 0.22 * jn; vec2 tq = abs(fract(c) - 0.5) * vec2(1.2, 0.92) - vec2(0.38, 0.26); float ti = 1.0 - smoothstep(0.012, 0.012 + f1, length(tq)); alb *= 1.0 - 0.18 * ti * step(1.29, p.y);
      alb *= 1.0 - 0.14 * smoothstep(0.16, 0.0, p.y); rough = mix(0.45, 0.72, e2); n = bump(n, p, n2.r * 0.0003 + n3.r * 0.00010 - jn * 0.0016, 1.0); }
  }
  else if (t == 9) { // ivory panel: joints with screws, scuffs where trolleys pass
    float u = abs(uFlatN.x) > 0.5 ? p.z + uRoom.z * 0.5 : p.x + uRoom.x * 0.5; float j = abs(fract(u) - 0.5) - 0.5; float fw = fwidth(u); float seam = 1.0 - smoothstep(0.0025, 0.0025 + max(fw, 0.0008), abs(j)); alb *= 1.0 - 0.55 * seam * clamp(0.004 / max(fw, 0.0005), 0.0, 1.0);
    vec2 sc = vec2((abs(j) - 0.03) , abs(fract(p.y / 0.6) - 0.5) * 0.6); float d = length(sc); if (dist < 5.0) { float s = 1.0 - smoothstep(0.005, 0.0068, d); alb = mix(alb, vec3(0.45, 0.43, 0.38), s * 0.8); ao *= 1.0 - 0.5 * (smoothstep(0.013, 0.006, d) - s); }
    alb *= 0.975 + 0.035 * n1.b + 0.015 * n2.g; float low = smoothstep(1.0, 0.05, p.y); alb *= 1.0 - low * 0.10 * smoothstep(0.4, 0.8, n1.g * 0.6 + n2.b * 0.4); alb = mix(alb, vec3(0.20, 0.18, 0.15), n2.a * low * 0.30 + smoothstep(0.3, 0.12, p.y) * 0.10 * n2.b);
    rough = clamp(0.34 + 0.2 * n2.g + low * 0.12, 0.05, 1.0); n = bump(n, p, n2.r * 0.0003 + n1.g * 0.0015, 1.0);
  } else if (t == 10) { alb *= 0.92 + 0.12 * n1.b; float u = p.x; float fw = fwidth(u); float j = abs(fract(u) - 0.5) - 0.5; alb *= 1.0 - 0.4 * (1.0 - smoothstep(0.003, 0.003 + fw, abs(j))) * clamp(0.005 / max(fw, 0.0005), 0.0, 1.0); rough = 0.5; }
  else if (t == 11) { // sealed concrete, walked on for years
    float cl = texture2D(uNoise, q * 0.083 + 0.4).b * 0.6 + n1.b * 0.4; alb *= 0.84 + 0.28 * cl + 0.08 * (n2.g - 0.5) + 0.12 * (n3.r - 0.5);
    float tr = texture2D(uNoise, vec2(q.x * 0.21 + n1.g * 0.1, q.y * 0.9)).a; alb = mix(alb, alb * 0.72, tr * 0.5 + n2.a * 0.35); rough = clamp(0.17 + 0.30 * smoothstep(0.35, 0.8, cl) + 0.16 * n2.g + n2.a * 0.2 + 0.1 * n3.r, 0.08, 0.9);
    vec2 g = abs(fract((q + vec2(uRoom.x * 0.5, uRoom.z * 0.5)) / 3.5 + 0.5) - 0.5) * 3.5; vec2 fw = fwidth(q); vec2 e = 1.0 - smoothstep(vec2(0.0025), vec2(0.0025) + fw, g); float jt = max(e.x * min(1.0, 0.005 / fw.x), e.y * min(1.0, 0.005 / fw.y)); alb *= 1.0 - 0.6 * jt;
    for (int i = 0; i < 4; i++) { vec4 L = uLines[i]; if (L.z <= L.x) continue; vec2 c = (L.xy + L.zw) * 0.5, h = (L.zw - L.xy) * 0.5; vec2 d2 = abs(q - c) - h; float d = abs(length(max(d2, 0.0)) + min(max(d2.x, d2.y), 0.0)); float on = 1.0 - smoothstep(0.029, 0.029 + fwidth(d), d); float worn = smoothstep(0.92, 0.62, n2.g * 0.5 + n3.g * 0.3 + tr * 0.6); vec3 y = vec3(0.80, 0.50, 0.03); alb = mix(alb, y * (0.8 + 0.3 * n1.g), on * worn * 0.92); rough = mix(rough, 0.42, on * worn); }
    n = bump(n, p, n1.b * 0.004 + n2.g * 0.0005 + n3.r * 0.00008, 1.0);
  } else if (t == 12) { // trowelled plaster, painted: almost flat, never quite
    vec2 w = uFlatN.y < -0.5 ? p.xz : abs(uFlatN.x) > 0.5 ? p.zy : p.xy; float a = texture2D(uNoise, w * 0.16 + 0.3).b, b = texture2D(uNoise, w * vec2(1.1, 0.8) + a * 0.2).g; alb *= 0.965 + 0.045 * a + 0.03 * b; if (uFlatN.y > -0.5) { float low = smoothstep(0.9, 0.05, p.y); alb *= 1.0 - low * 0.07 * smoothstep(0.35, 0.8, n1.g * 0.6 + n2.b * 0.4); } rough = 0.78 + 0.15 * b; float bh = 0.0; if (uMural[0].z > 0.0 && abs(uFlatN.z) > 0.5 && abs(p.z - uMural[0].w) < 0.05) { vec2 f = vec2((uMural[0].x - p.x) * sign(-uFlatN.z), p.y - uMural[0].y) / (2.0 * uMural[0].z) + 0.5; if (f.x > 0.0 && f.x < 1.0 && f.y > 0.0 && f.y < 1.0) { vec3 a = texture2D(uAtlas, mix(uMural[1].xy, uMural[1].zw, f)).rgb; alb *= a * a * (a * 0.305 + 0.695) / max(uMural[2].rgb, vec3(0.02)); } } if (uFlatN.y > -0.5) { float f1 = fwidth(p.y) + 1e-5; float in1 = 1.0 - smoothstep(0.079, 0.079 + f1, p.y); alb = mix(alb, vec3(0.80, 0.75, 0.66), in1); alb *= 1.0 - 0.5 * (1.0 - smoothstep(0.0015, 0.0015 + f1, abs(p.y - 0.080))) * min(1.0, 0.003 / f1); rough = mix(rough, 0.35, in1); bh = in1 * 0.002; } n = bump(n, p, b * 0.0016 + n2.r * 0.00035 + n3.r * 0.00010 + bh, 1.0);
  } else if (t == 13) { // pale oak boards running towards the glass, with a rust carpet laid on them
    vec4 L = uLines[0]; vec2 h = (L.zw - L.xy) * 0.5; vec2 d2 = abs(q - (L.xy + L.zw) * 0.5) - h; float rd = length(max(d2, 0.0)) + min(max(d2.x, d2.y), 0.0);
    if (rd < 0.0 && h.x > 0.0) { rug = true; vec2 k = q / 0.045; vec2 c = fract(k) - 0.5; float dotp = (1.0 - smoothstep(0.10, 0.22, length(c))) * exp(-dist * 0.35); float lo = sin(q.x * 1500.0) * sin(q.y * 1500.0) * exp(-dist * 1.6); vec3 rc = uLines[1].w < -0.5 ? uLines[1].xyz : vec3(0.340, 0.092, 0.040); alb = rc * (0.72 + 0.34 * n3.r + 0.24 * n2.g + 0.16 * n1.b); alb = mix(alb, min(rc * vec3(1.5, 1.9, 1.9) + 0.03, vec3(1.0)), dotp * 0.34); alb *= 1.0 + 0.2 * lo; alb *= mix(0.62, 1.0, smoothstep(-0.004, -0.028, rd)); rough = 1.0; f0 = 0.012; n = bump(n, p, n3.r * 0.0022 + n2.g * 0.003 + dotp * 0.0012, 1.0); }
    else { const float BW = 0.145; float r0 = floor(q.y / BW); float off = fract(sin(r0 * 12.9898) * 43758.5453) * 1.9; float LEN = 1.9; float cx = (q.x + off) / LEN; float id = floor(cx) * 7.3 + r0 * 3.1; vec2 e = vec2((0.5 - abs(fract(cx) - 0.5)) * LEN, (0.5 - abs(fract(q.y / BW) - 0.5)) * BW); vec2 fw = fwidth(q); vec4 k = texture2D(uNoise, vec2(id * 0.0371, id * 0.0913));
      vec2 g = vec2(q.x + k.r * 3.0, q.y + k.g * 2.0); float a = texture2D(uNoise, vec2(g.x * 0.45, g.y * 6.0) + n1.gb * 0.10).g, b = texture2D(uNoise, vec2(g.x * 1.5, g.y * 34.0)).r; alb *= (0.80 + 0.30 * k.g) * (0.80 + 0.26 * a + 0.16 * b); alb = mix(alb, alb * vec3(1.05, 0.97, 0.86), k.b); float sm = max((1.0 - smoothstep(0.0010, 0.0010 + fw.y, e.y)) * min(1.0, 0.0024 / fw.y), (1.0 - smoothstep(0.0010, 0.0010 + fw.x, e.x)) * min(1.0, 0.0024 / fw.x)); alb *= 1.0 - 0.62 * sm; alb = mix(alb, alb * 0.8, n2.a * 0.25); if (rd < 0.05 && h.x > 0.0) alb *= mix(0.6, 1.0, smoothstep(0.0, 0.05, rd));
      rough = clamp(0.27 + 0.16 * b + 0.14 * n2.g + 0.10 * k.r + n2.a * 0.15, 0.1, 0.9); n = bump(n, p, b * 0.00022 + a * 0.0004 + n1.b * 0.0022 - sm * 0.0010 + (k.r - 0.5) * 0.0, 1.0); }
  }
#endif
  if (dot(n, v) < 0.02) n = normalize(n + v * (0.02 - dot(n, v)));
  vec3 sunL = vec3(0.0); float nl = dot(normalize(vN), uSunDir); float vis = 0.0; if (nl > 0.0 && uDay > 0.003) { vis = sunVis(p, normalize(vN)); if (uDyn.x > 0.5 && vis > 0.0) vis *= dynSunVis(p, normalize(vN)); } float snl = max(dot(n, uSunDir), 0.0);
  vec3 E;
#ifdef LIGHTMAP
  E = texture(uLM, vec3(vLm, 0.0)).rgb * uMix.x + texture(uLM, vec3(vLm, 1.0)).rgb * uMix.y + texture(uLM, vec3(vLm, 2.0)).rgb * uMix.z;
  vec3 c0 = p + uFlatN * 0.3; vec3 r0 = probeE(c0, n), r1 = probeE(c0, uFlatN); E *= clamp(r0 / max(r1, vec3(1e-4)), 0.55, 1.5) * (t == 9 ? ao : 1.0);
#else
  E = probeE(p + n * 0.12, n) * ao;
#endif
  if (uDyn.x > 0.5) { float k = dynSky(p, normalize(vN)); E *= k; ao *= k; }
  if (t == 19) metal *= 0.64; // brushed steel scatters part of the light like a pale matt surface
  vec3 sun = uSunE / PI * vis; vec3 F0 = mix(vec3(f0), alb, metal); vec3 dif = alb * (1.0 - metal);
  vec3 col = dif * (E + sun * snl) + ggx(n, v, uSunDir, rough, F0) * uSunE * vis * (t == 5 ? 0.0 : 1.0);
  float nv = clamp(dot(n, v), 0.0, 1.0); vec2 br = envBRDF(rough, nv); vec3 r = reflect(-v, n); vec3 spec; if (dot(uCarAt.zw, uCarAt.zw) > 0.5 && coat < 0.5 && t != 23) r = reflect(-v, normalize(normalize(vN) * 14.0 + n)); /* bright tubes glitter in every tiny bump: keep the shine calm */
  float lum = dot(E, vec3(0.333));
#ifdef LIGHTMAP
  if ((t == 11 || t == 20 || t == 25 || (t == 13 && !rug)) && uReflOn > 0.5) { // what the floor mirrors, blurred by its roughness
    vec4 c = uReflM * vec4(p.x, 0.0, p.z, 1.0); vec2 uv = c.xy / c.w; vec2 o = (n.xz) * vec2(0.10, 0.22) / (0.35 + dist * 0.12); float bl = rough * rough * 0.30 / (0.6 + 0.10 * dist); float a = ign(gl_FragCoord.xy) * 6.2831; vec3 s = vec3(0.0); float lod = clamp(log2(1.0 + bl * 420.0), 0.0, uReflLod);
    for (int i = 0; i < REFL; i++) { vec2 k = vogel(i, REFL, a) * bl * vec2(0.45, 1.5); s += textureLod(uRefl, clamp(uv + o + k, 0.002, 0.998), lod).rgb; } spec = s / float(REFL);
  } else
#endif
  { spec = envSample(p, r, coat > 0.5 ? rough * rough * 1.5 : rough); float el = dot(textureLod(uEnv, n, uEnvLod).rgb, vec3(0.333)); spec *= clamp(lum * 1.3 / max(el, 1e-3), 0.25, 1.6) * mix(1.0, ao * ao, 0.8); if (t == 19) spec = mix(spec, probeE(p + r * 0.4, r) * ao, 0.3); if (t == 23 && uGlassOn > 0.5) spec = glassSample(p, r); }
  col += spec * (F0 * br.x + br.y) + glow; if (flake > 0.0) { vec3 fl = envSample(p, r, 0.34); float fe = dot(textureLod(uEnv, n, uEnvLod).rgb, vec3(0.333)); fl *= clamp(lum * 1.3 / max(fe, 1e-3), 0.25, 1.6) * mix(1.0, ao * ao, 0.8); col += fl * alb * flake * (0.75 + 0.6 * n3.g * exp(-dist * 0.9)) * (0.55 + 0.45 * nv); }
#ifdef MOVING
  gl_FragColor = vec4(min(col, vec3(40.0)), uAlpha);
#else
  gl_FragColor = vec4(min(col, vec3(40.0)), 1.0);
#endif
}
`;

/** The glass of the magnifier: shows the close-up picture taken just before. */
export const LENS_VERT = /* glsl */`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
export const LENS_FRAG = /* glsl */`varying vec2 vUv; uniform sampler2D uPic; uniform float uOn; void main() { vec2 c = vUv * 2.0 - 1.0; float r = dot(c, c); if (r > 1.0) discard; vec2 u = 0.5 + c * 0.5 * (0.9 + 0.1 * r); vec3 k = texture2D(uPic, u).rgb * (1.0 - 0.45 * smoothstep(0.72, 1.0, r)); k += vec3(0.10) * smoothstep(0.34, 0.30, length(c - vec2(-0.42, 0.5)) ) * 0.5; gl_FragColor = vec4(k, uOn); }`;

export const SKY_VERT = /* glsl */`varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position * 50.0, 1.0); gl_Position = p.xyww; }`;
export const SKY_FRAG = /* glsl */`varying vec3 vD;
${COMMON}
float fb(float x, float s) { return texture2D(uNoise, vec2(x * s, s * 0.31)).b * 0.6 + texture2D(uNoise, vec2(x * s * 3.1, s * 0.77)).g * 0.28 + texture2D(uNoise, vec2(x * s * 11.0, s * 0.2)).g * 0.12; }
void main() {
  vec3 d = normalize(vD); vec3 c = skyCol(d); float s = max(dot(d, uSunDir), 0.0);
  if (d.y > 0.0) { vec2 u = d.xz / (d.y + 0.16); float cl = texture2D(uNoise, u * 0.055 + uTime * 0.0004).b * 0.65 + texture2D(uNoise, u * 0.21).g * 0.35; cl = smoothstep(0.54, 0.86, cl) * smoothstep(0.02, 0.2, d.y); c = mix(c, uSkyH * vec3(1.314, 1.338, 1.429) + pow(s, 8.0) * vec3(4.0, 2.6, 1.4), cl * 0.62); }
  c += smoothstep(0.99985, 0.99996, s) * vec3(900.0, 640.0, 360.0) + pow(s, 900.0) * vec3(22.0, 15.0, 8.0);
  float az = atan(d.z, d.x); float el = d.y; vec3 haze = skyCol(normalize(vec3(d.x, 0.02, d.z)));
  float h1 = 0.052 + 0.085 * fb(az, 0.16); float h2 = 0.030 + 0.062 * fb(az + 2.0, 0.29); float tr = 0.012 + 0.030 * fb(az + 5.0, 0.9) + 0.012 * texture2D(uNoise, vec2(az * 9.0, 0.3)).r;
  float aa = fwidth(el) + 0.0004;
  c = mix(c, mix(vec3(0.20, 0.23, 0.26), haze, 0.62), smoothstep(h1 + aa, h1 - aa, el)); c = mix(c, mix(vec3(0.15, 0.17, 0.14), haze, 0.36), smoothstep(h2 + aa, h2 - aa, el));
  vec3 tc = mix(vec3(0.10, 0.11, 0.05), haze, 0.13) * (0.6 + 0.8 * texture2D(uNoise, vec2(az * 7.0, el * 9.0)).g); c = mix(c, tc, smoothstep(tr + aa, tr - aa, el));
  gl_FragColor = vec4(c * uDay * 0.6, 1.0);
}`;
export const OUT_FRAG = /* glsl */`varying vec3 vP, vN, vCol, vMat; varying vec2 vUv; varying float vAo; uniform vec3 uOutA; // uOutA: how much of the daylight is left outside
${COMMON}
void main() { vec3 n = normalize(vN); bool leaf = abs(vMat.x - 2.0) < 0.5; if (leaf) { float h = texture2D(uNoise, vP.zy * 0.83 + vP.x * 0.31).r * 0.55 + texture2D(uNoise, vP.xy * 1.9 + vP.z * 0.7).g * 0.45; float e = abs(dot(n, normalize(uEye - vP))); if (h > 0.36 + 0.36 * e) discard; } float nl = max(dot(n, uSunDir), 0.0); if (leaf) nl = nl * 0.28 + 0.14 + 0.35 * pow(max(dot(normalize(vP - uEye), uSunDir), 0.0), 3.0) + 0.06; vec4 a = texture2D(uNoise, vP.xz * 0.11), b = texture2D(uNoise, vP.xz * 0.9 + vP.y); vec3 alb = vCol; if (n.y > 0.9 && vMat.x < 0.5) { alb *= 0.75 + 0.3 * a.b + 0.25 * b.g; }
  else alb *= 0.9 + 0.2 * b.g; if (abs(vMat.x - 2.0) < 0.5) alb *= 0.55 + 0.9 * texture2D(uNoise, vP.zy * 1.7 + vP.x).g;
  vec3 c = alb * (uSunE / max(uDay, 1e-3) / PI * nl * 0.92 + vec3(0.62, 0.72, 0.92) * uOutA * (0.6 + 0.4 * n.y)); if (abs(vMat.x - 8.0) < 0.5) c += vCol * vMat.z * 9.0; vec3 v = normalize(uEye - vP); c += ggx(n, v, uSunDir, 0.5, vec3(0.04)) * uSunE / max(uDay, 1e-3) * 0.6; float d = length(uEye - vP); c = mix(c, skyCol(normalize(vec3(-v.x, 0.03, -v.z))), 1.0 - exp(-d * 0.0042)); gl_FragColor = vec4(c * uDay * 0.6, 1.0); }`;
export const SKIRT_FRAG = /* glsl */`varying vec3 vP, vN, vCol, vMat; varying vec2 vUv; varying float vAo;
${COMMON}
void main() { vec3 p = vec3(clamp(vP.x, -uRoom.x * 0.5, uRoom.x * 0.5), 0.3, clamp(vP.z, -uRoom.z * 0.5, uRoom.z * 0.5)); gl_FragColor = vec4(vec3(0.62, 0.58, 0.48) * probeE(p, normalize(-p * vec3(1.0, 0.0, 1.0))), 1.0); }`;
export const GLASS_FRAG = /* glsl */`varying vec3 vP, vN, vCol, vMat; varying vec2 vUv; varying float vAo;
${COMMON}
void main() { vec3 n = normalize(vN), v = normalize(uEye - vP); if (dot(n, v) < 0.0) n = -n; float f = 0.04 + 0.96 * pow(1.0 - abs(dot(n, v)), 5.0); vec2 q = vP.zy + vP.xy; float dirt = smoothstep(0.45, 0.95, texture2D(uNoise, q * 0.8).g * 0.5 + texture2D(uNoise, q * 3.0).b * 0.5) * 0.6 + texture2D(uNoise, q * vec2(4.0, 0.6)).a * 0.4; dirt *= step(min(uRoom.x * 0.5 - abs(vP.x), uRoom.z * 0.5 - abs(vP.z)), 0.35); float fw = pow(max(dot(-v, uSunDir), 0.0), 6.0);
  vec3 c = envSample(vP, reflect(-v, n), 0.02) * f * 1.6 + uSunE * dirt * (0.005 + 0.025 * fw); if (vCol.x > 0.0) { // car windows: tinted, with whatever lies on them
    vec3 m0 = normalize(vN); vec4 k = carSkin(vP, m0); vec2 s = abs(m0.y) > 0.6 ? vP.xz : (abs(m0.x) > abs(m0.z) ? vP.zy : vP.xy); float pat = texture2D(uNoise, s * 0.37 + 0.13).g * 0.30 + texture2D(uNoise, s * 1.9).g * 0.38 + texture2D(uNoise, s * 7.3).r * 0.32; float m = carDirt(k.r, pat); float ds = length(uEye - vP); if (k.g > 0.02) n = bump(n, vP, beads(s, k.g * (1.0 - m)) * exp(-ds * 0.12), 1.0); f = 0.045 + 0.955 * pow(1.0 - abs(dot(n, v)), 5.0); vec3 E = probeE(vP + n * 0.12, n); vec3 rf = envSample(vP, reflect(-v, n), 0.0009) * f; c = rf * 1.15 * (1.0 - m) + dirtCol(texture2D(uNoise, s * 1.9).b) * E * m * 0.9 + vec3(0.62) * E * k.b * 0.05;
    if (uCarHi.z > 0.0) { float in1 = smoothstep(uCarHi.x - 0.03, uCarHi.x + 0.03, k.a) * smoothstep(uCarHi.y + 0.03, uCarHi.y - 0.03, k.a); c += vec3(0.02, 0.34, 0.52) * in1 * m * uCarHi.z * (0.35 + 0.35 * sin(uTime * 3.4)); }
    gl_FragColor = vec4(c, clamp(max(f + vCol.x, m * 0.94), 0.0, 1.0)); return; }
  gl_FragColor = vec4(c, clamp(f + dirt * 0.10 + 0.05, 0.0, 1.0)); }`;
/** Clouds of steam: soft patches that face the viewer, torn by noise and lit by the light of the room around them. */
export const STEAM_VERT = /* glsl */`attribute vec4 aAt, aHow; varying vec2 vQ; varying vec4 vHow; varying vec3 vW; void main() { vec4 m = viewMatrix * vec4(aAt.xyz, 1.0); float c = cos(aHow.y), s = sin(aHow.y); vQ = position.xy; vHow = aHow; vW = aAt.xyz; m.xy += mat2(c, s, -s, c) * position.xy * aAt.w; vHow.x *= smoothstep(0.10, 0.55, -m.z - aAt.w * 0.25); gl_Position = projectionMatrix * m; }`;
export const STEAM_FRAG = /* glsl */`varying vec2 vQ; varying vec4 vHow; varying vec3 vW;
${COMMON}
void main() { float d = dot(vQ, vQ) * 4.0; if (d > 1.0) discard; float a = texture2D(uNoise, vQ * 0.32 + vHow.zw).g, b = texture2D(uNoise, vQ * 0.85 + vHow.wz * 1.7).r; float k = pow(1.0 - d, 1.4) * smoothstep(0.22, 0.85, a * 0.68 + b * 0.32 + (1.0 - d) * 0.25) * vHow.x; vec3 up = vec3(0.0, 1.0, 0.0); vec3 E = probeE(vW, up) * 0.62 + probeE(vW, -up) * 0.38; gl_FragColor = vec4(E * vec3(0.96, 0.98, 1.0) * k, k); }`;
export const DUST_VERT = /* glsl */`attribute float aSeed; varying float vA; uniform float uPx;
${COMMON.replace(/gl_FragCoord\.xy/g, 'vec2(0.0)').replace(/vec3 bump[\s\S]*?\n}\n/, '').replace(/float beads[^\n]*\n/, '')}
void main() { vec3 p = position; float t = uTime * 0.05; p += vec3(sin(t * 1.3 + aSeed * 40.0), sin(t + aSeed * 71.0) * 0.6, cos(t * 0.9 + aSeed * 23.0)) * 0.35; vec3 s = (uShadowM * vec4(p, 1.0)).xyz; float lit = step(s.z - 0.004, textureLod(uShadow, s.xy, 0.0).r); vec4 m = viewMatrix * vec4(p, 1.0); vec3 d = normalize(p - uEye); float ph = 0.12 + pow(max(dot(d, uSunDir), 0.0), 5.0) * 1.8; float z = -m.z; vA = lit * ph * smoothstep(0.25, 0.8, z) * (0.4 + aSeed) * min(1.0, 2.2 / z); gl_Position = projectionMatrix * m; gl_PointSize = clamp(uPx * (0.0016 + 0.002 * aSeed) / z, 1.0, 7.0); }`;
export const DUST_FRAG = /* glsl */`varying float vA; uniform vec3 uSunE; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(uSunE * vA * smoothstep(1.0, 0.2, d) * 0.22, 1.0); }`;

// ---------------------------------------------------------------- screen passes
export const QUAD_VERT = /* glsl */`varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/** Sunbeams: walks each view ray and asks the shadow map whether the sun reaches that bit of air. */
export const BEAM_FRAG = /* glsl */`varying vec2 vUv; uniform sampler2D uDepth; uniform mat4 uInvVP;
${COMMON}
void main() { float z = texture2D(uDepth, vUv).r; vec4 w = uInvVP * vec4(vec3(vUv, z) * 2.0 - 1.0, 1.0); vec3 e = w.xyz / w.w; vec3 d = e - uEye; float L = length(d); d /= L; vec3 hi = vec3(uRoom.x * 0.5, uRoom.y, uRoom.z * 0.5), lo = vec3(-uRoom.x * 0.5, 0.0, -uRoom.z * 0.5); vec3 q = max((hi - uEye) / d, (lo - uEye) / d); L = min(L, min(min(q.x, q.y), q.z)); float st = L / float(STEPS); float a = ign(gl_FragCoord.xy); float s = 0.0;
  for (int i = 0; i < STEPS; i++) { vec3 p = uEye + d * st * (float(i) + a); vec3 c = (uShadowM * vec4(p, 1.0)).xyz; float den = 0.75 + 0.5 * texture2D(uNoise, p.xz * 0.12 + vec2(p.y * 0.2 + uTime * 0.003, uTime * 0.002)).b; s += step(c.z - 0.002, textureLod(uShadow, c.xy, 0.0).r) * den; }
  float mu = dot(d, uSunDir); float g = 0.62; float ph = (1.0 - g * g) / (4.0 * PI * pow(1.0 + g * g - 2.0 * g * mu, 1.5)); gl_FragColor = vec4(uSunE * s * st * ph * 0.016, 1.0); }`;

export const DOWN_FRAG = /* glsl */`varying vec2 vUv; uniform sampler2D uSrc; uniform vec2 uPx; uniform float uFirst; vec3 g(vec2 o) { vec3 c = texture2D(uSrc, vUv + o * uPx).rgb; if (uFirst > 0.5) c = min(c, vec3(60.0)) / (1.0 + 0.02 * max(c.r, max(c.g, c.b))); return c; }
void main() { vec3 c = g(vec2(0.0)) * 0.25; c += (g(vec2(-1.0, -1.0)) + g(vec2(1.0, -1.0)) + g(vec2(-1.0, 1.0)) + g(vec2(1.0, 1.0))) * 0.125; c += (g(vec2(-2.0, 0.0)) + g(vec2(2.0, 0.0)) + g(vec2(0.0, 2.0)) + g(vec2(0.0, -2.0))) * 0.0625; gl_FragColor = vec4(c, 1.0); }`;
export const UP_FRAG = /* glsl */`varying vec2 vUv; uniform sampler2D uSrc, uBase; uniform vec2 uPx; uniform float uK; void main() { vec3 c = vec3(0.0); for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) c += texture2D(uSrc, vUv + vec2(float(x), float(y)) * uPx).rgb * (x == 0 ? 2.0 : 1.0) * (y == 0 ? 2.0 : 1.0); gl_FragColor = vec4(mix(texture2D(uBase, vUv).rgb, c / 16.0, uK), 1.0); }`;
/** Scene brightness (log average, centre-weighted) → slowly adapting exposure, like a camera. */
export const ADAPT_FRAG = /* glsl */`uniform sampler2D uSrc, uOld; uniform float uDt, uFresh; void main() { float s = 0.0, w = 0.0; for (int y = 0; y < 12; y++) for (int x = 0; x < 16; x++) { vec2 u = (vec2(float(x), float(y)) + 0.5) / vec2(16.0, 12.0); float k = 0.35 + exp(-dot(u - 0.5, u - 0.5) * 7.0); vec3 c = texture2D(uSrc, u).rgb; s += log(clamp(dot(c, vec3(0.2126, 0.7152, 0.0722)), 0.004, 9.0)) * k; w += k; } float l = s / w; float o = texture2D(uOld, vec2(0.5)).r; float sp = l > o ? 2.6 : 1.3; gl_FragColor = vec4(uFresh > 0.5 ? l : mix(o, l, 1.0 - exp(-uDt * sp))); }`;
export const FINAL_FRAG = /* glsl */`varying vec2 vUv; uniform vec3 uWB; uniform sampler2D uSrc, uBloom, uBeam, uAdapt; uniform float uTime, uLens, uAspect, uBeamOn, uKey; uniform vec2 uPx; uniform sampler2D uDepth, uSoft; uniform vec2 uFocus; // uFocus: distance in metres, strength
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
vec3 aces(vec3 c) { c = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777) * c; vec3 a = c * (c + 0.0245786) - 0.000090537, b = c * (0.983729 * c + 0.4329510) + 0.238081; c = a / b; return clamp(mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602) * c, 0.0, 1.0); }
vec2 lens(vec2 u, float k) { vec2 c = (u - 0.5) * vec2(uAspect, 1.0); float r = dot(c, c) / (0.25 * (uAspect * uAspect + 1.0)); return (c * (1.0 + k * r) / (1.0 + k)) / vec2(uAspect, 1.0) + 0.5; }
void main() { float k = 0.085 * uLens; vec2 u = lens(vUv, k); vec2 ur = lens(vUv, k * 1.018), ub = lens(vUv, k * 0.982);
  vec3 c = vec3(texture2D(uSrc, ur).r, texture2D(uSrc, u).g, texture2D(uSrc, ub).b); vec3 s0 = texture2D(uSrc, u + vec2(uPx.x, 0.0) * 1.5).rgb, s1 = texture2D(uSrc, u - vec2(uPx.x, 0.0) * 1.5).rgb, s2 = texture2D(uSrc, u + vec2(0.0, uPx.y) * 1.5).rgb, s3 = texture2D(uSrc, u - vec2(0.0, uPx.y) * 1.5).rgb; vec3 bl = (s0 + s1 + s2 + s3) * 0.25; c = min(c, max(max(s0, s1), max(s2, s3)) * 1.35 + 0.02); // no lone sparkling pixels
  vec3 sh = c - bl; c += clamp(sh, -0.25 * bl, 0.25 * bl) * 0.35;
  if (uFocus.y > 0.0) { float z = texture2D(uDepth, u).r * 2.0 - 1.0; float d = 2.0 * 0.04 * 260.0 / (260.04 - z * 259.96); float k = clamp((d / uFocus.x - 1.25) * uFocus.y, 0.0, 1.0); c = mix(c, texture2D(uSoft, u).rgb, k * k * (3.0 - 2.0 * k) * 0.85); } // the far wall goes a little out of focus
  if (uBeamOn > 0.5) { vec3 b = vec3(0.0); for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) b += texture2D(uBeam, u + vec2(float(x), float(y)) * uPx * 2.2).rgb; c += b / 9.0; }
  c = mix(c, texture2D(uBloom, u).rgb, 0.055); float l = texture2D(uAdapt, vec2(0.5)).r; float ex = uKey * exp(-l * 0.72); c *= ex * uWB;
  vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0); c *= mix(1.0, 1.0 / pow(1.0 + dot(q, q) * 0.55, 2.0), 0.35 + 0.45 * uLens); c = aces(c * 1.25);
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); float g = ign(gl_FragCoord.xy + fract(uTime * 7.13) * vec2(173.0, 91.0)) + ign(gl_FragCoord.yx + fract(uTime * 5.7) * 211.0) - 1.0; c += g * (0.012 + 0.018 * uLens * (1.0 - dot(c, vec3(0.333)))); gl_FragColor = vec4(c, 1.0); }`;
/** Task markers and the floor ring are drawn at a steady brightness whatever the exposure. */
export const MARK_VERT = /* glsl */`varying vec2 vUv; uniform float uBill; uniform sampler2D uAdapt; uniform float uKey; varying float vK; void main() { vUv = uv; vK = exp(textureLod(uAdapt, vec2(0.5), 0.0).r * 0.72) / uKey; vec4 m = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec2 s = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); if (uBill > 0.5) m.xy += position.xy * s * clamp(-m.z / 3.0, 1.0, 5.0); /* from 3 m on it no longer gets smaller on the screen */ else m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; }`;
export const MARK_FRAG = /* glsl */`varying vec2 vUv; varying float vK; uniform sampler2D uMap; uniform float uUseMap; uniform vec4 uTint; void main() { vec4 c = uUseMap > 0.5 ? texture2D(uMap, vUv) : uTint; c.rgb = pow(c.rgb, vec3(2.2)); gl_FragColor = vec4(c.rgb * vK * (uUseMap > 0.5 ? 1.7 : 0.85), c.a); }`;
