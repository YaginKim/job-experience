// Lifelike people: a model on a skeleton (assets/people/<name>), lit by the same probes and sun as the rest of the room.
// Made in Blender from MakeHuman's free (CC0) base; no real person's face. The task view puts them into the room with view.person().
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { COMMON } from './shaders.js';
import { LOOKS, faceFile } from './people-looks.js';

const BASE = new URL('../../../assets/people/', import.meta.url);
const cache = new Map();

export { LOOKS };
/** How a piece of the model is shaded: 0 skin, 1 cloth with a pattern, 2 plain cloth, leather or metal, 3 hair, 4 eye, 5 brows and lashes, 6 suede, 7 tights, 8 printed cloth, 9 cloth whose pattern goes round the body and the sleeves (second number of the uv). */
export const KIND = { head: 0, hands: 0, legs: 0, hair: 3, eyes: 4, brows: 5, lashes: 5 };
const PIC = { 0: 'skin', 3: 'hair', 4: 'eye', 5: 'lash' };
/** What the look says about one piece; a word instead of a description means "like that piece". */
export function pieceOf(look, id) { if (id in KIND) return { ...look[id], kind: KIND[id] }; let p = look[id]; for (let n = 0; typeof p === 'string' && n < 4; n++) p = look[p]; return p || null; }

const tiles = new Map(); // patterns that several people wear
/** The points come in 16 bits (they take half the room): back to metres. */
function unpack(scene) { scene.traverse((o) => { const a = o.geometry?.attributes.position; if (!a?.normalized) return; const f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { f[i * 3] = a.getX(i) * 1.2; f[i * 3 + 1] = a.getY(i) * 1.2 + 0.95; f[i * 3 + 2] = a.getZ(i) * 1.2; } o.geometry.setAttribute('position', new THREE.BufferAttribute(f, 3)); o.geometry.boundingBox = o.geometry.boundingSphere = null; }); return scene; }
/** Fetches a person once; later calls get the same one. */
export function loadPerson(name) {
  if (!cache.has(name)) {
    const at = f => new URL(f.includes('/') ? f : `${name}/${f}`, BASE).href; const look = Object.values(LOOKS[name]); const pats = [...new Set(look.map(p => p.pic).filter(Boolean))]; const pics = new THREE.TextureLoader();
    const pic = async (f, wrap) => { const t = await pics.loadAsync(at(f)); t.flipY = false; t.anisotropy = 8; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    cache.set(name, Promise.all([new GLTFLoader().loadAsync(at('person.glb')), pic('skin.jpg'), pic(faceFile(name, 'hair')), pic(faceFile(name, 'eye')), pic(faceFile(name, 'lash')), ...pats.map((p) => { if (p === 'print') return pic('print.jpg'); if (!tiles.has(p)) tiles.set(p, pic(`cloth/${p}.jpg`, true).catch((e) => { tiles.delete(p); throw e; })); return tiles.get(p); })])
      .then(([gltf, skin, hair, eye, lash, ...own]) => ({ name, scene: unpack(gltf.scene), pics: { skin, hair, eye, lash, ...Object.fromEntries(pats.map((p, i) => [p, own[i]])) } })).catch((e) => { cache.delete(name); throw e; }));
  }
  return cache.get(name);
}

const VERT = /* glsl */`
#include <skinning_pars_vertex>
#include <morphtarget_pars_vertex>
varying vec3 vP, vN, vLP, vLN; varying vec2 vUv; varying float vAo; attribute vec4 color;
void main() { vUv = uv; vAo = color.r; vLP = position; vLN = normal;
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  vP = (modelMatrix * vec4(transformed, 1.0)).xyz; vN = mat3(modelMatrix) * objectNormal; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }
`;

const FRAG = /* glsl */`
varying vec3 vP, vN, vLP, vLN; varying vec2 vUv; varying float vAo; uniform sampler2D uPic; uniform vec3 uA, uB; uniform float uGain, uCover, uS, uBump, uR, uF, uSheen, uFold;
${COMMON}
void main() {
  vec3 p = vP, n = normalize(vN + 1e-5), v = normalize(uEye - p), ln = normalize(vLN + 1e-5); float ao = clamp(vAo, 0.02, 1.0), rough = 0.9, f0 = 0.03, sheen = 0.0; vec3 alb = uA, wrap = vec3(0.0); float a = 1.0, strand = 0.0; vec3 T = vec3(0.0);
#if KIND == 3
  if (dot(n, v) < 0.0) n = normalize(n - 1.4 * dot(n, v) * v);
#else
  if (!gl_FrontFacing) n = -n;
#endif
  vec3 n0 = n; float dist = length(uEye - p); vec2 q = abs(ln.y) > 0.6 ? vLP.xz : (abs(ln.x) > abs(ln.z) ? vLP.zy : vLP.xy); vec4 n3 = texture2D(uNoise, q * 7.3), n2 = texture2D(uNoise, q * 1.9);
#if KIND == 0
  vec3 t = texture2D(uPic, vUv).rgb; alb = pow(t, vec3(2.2)) * vec3(0.66, 0.635, 0.63); rough = 0.47 + 0.10 * (n3.g - 0.5); f0 = 0.028; wrap = vec3(0.34, 0.12, 0.07); n = bump(n, p, texture2D(uNoise, q * 23.0).r * 0.00010, 1.0);
#elif KIND == 1 || KIND == 6 || KIND == 9
#if KIND == 9
  float h = texture2D(uPic, vec2(0.5, vUv.y * uS)).r;
#else
  vec3 w = pow(abs(ln), vec3(4.0)); w /= w.x + w.y + w.z; float h = dot(w, vec3(texture2D(uPic, vLP.zy * uS).r, texture2D(uPic, vLP.xz * uS).r, texture2D(uPic, vLP.xy * uS).r));
#endif
#if KIND != 6
  alb = mix(uB, uA, smoothstep(0.0, 0.85, h)) * (0.95 + 0.10 * n3.r); n = bump(n, p, h * uBump + n2.g * uFold, 1.0); ao *= mix(1.0, 0.62 + 0.38 * h, min(1.0, uBump * 200.0)); if (!gl_FrontFacing) alb *= KIND == 9 ? 0.5 : 0.16;
#else
  alb = uA * (0.80 + 0.30 * h) * (0.90 + 0.2 * n2.g); n = bump(n, p, h * uBump, 1.0);
#endif
  sheen = uSheen; rough = uR; f0 = uF;
#elif KIND == 2
  float w2 = sin(vLP.x * 2100.0) * sin((vLP.y + vLP.z) * 2100.0) * exp(-dist * 2.0); alb = uA * (0.95 + 0.10 * n3.r + 0.25 * w2 * smoothstep(0.5, 0.8, uR)); n = bump(n, p, n2.g * uFold + n3.g * uFold * 0.35, 1.0); sheen = uSheen; f0 = uF; rough = uR;
#elif KIND == 8
  alb = pow(texture2D(uPic, vUv * uS).rgb, vec3(2.2)) * uA; n = bump(n, p, n2.g * uFold + n3.g * uFold * 0.4, 1.0); sheen = uSheen; f0 = uF; rough = uR; if (!gl_FrontFacing) alb = vec3(0.03, 0.031, 0.036);
#elif KIND == 3
  vec4 t = texture2D(uPic, vUv); a = t.a; alb = pow(t.rgb, vec3(2.2)) * 0.9 + 0.0012; strand = t.g; rough = 0.55; f0 = 0.02; T = normalize(vec3(0.0, -1.0, 0.0) + n * n.y + vec3(0.02, 0.0, 0.01)); T = normalize(T + n * (t.g - 0.10) * 1.1);
#ifdef FINE
  alb *= uA; T = normalize(vec3(0.0, -1.0, 0.0) + n * n.y + vec3(0.02, 0.0, 0.01)); T = normalize(T + n * (t.g - 0.12) * 0.5);
#endif
#elif KIND == 4
  alb = pow(texture2D(uPic, vUv).rgb, vec3(2.2)) * 0.86; rough = 0.10; f0 = 0.035; ao = mix(ao, 1.0, 0.25);
#elif KIND == 5
  vec4 t = texture2D(uPic, vUv); a = t.a; alb = vec3(0.010, 0.008, 0.008); f0 = 0.015;
#ifdef FINE
  alb = uA; a *= uS;
#endif
#elif KIND == 7
  float f = max(dot(n, v), 0.0); alb = mix(vec3(0.012, 0.010, 0.011), vec3(0.085, 0.050, 0.040), pow(f, 1.7) * 0.55) * (0.94 + 0.12 * n3.r); rough = 0.52; f0 = 0.03;
#endif
#if KIND == 3 || KIND == 5
  a = clamp((a - 0.42) / max(fwidth(a), 0.08) + 0.5, 0.0, 1.0); if (a < (uCover > 0.5 ? 0.03 : 0.5)) discard;
#endif
  if (dot(n, v) < 0.02) n = normalize(n + v * (0.02 - dot(n, v)));
  float nl = dot(n0, uSunDir), vis = 0.0; if (nl > -wrap.r && uDay > 0.003) { vis = sunVis(p, n0); if (uDyn.x > 0.5 && vis > 0.0) vis *= dynSunVis(p, normalize(n0 + uSunDir * 0.6)); }
  vec3 E = probeE(p + n * 0.12, n); if (wrap.r > 0.0) E = mix(E, 0.5 * (E + probeE(p + n * 0.12, -n)), wrap);
  E *= uGain;
  float k = uDyn.x > 0.5 ? mix(1.0, dynSky(p, n0), 0.75) : 1.0; vec3 occ = mix(vec3(ao * k), vec3(sqrt(ao * k)), wrap * 1.6); E *= occ;
  vec3 sun = uSunE / PI * vis; vec3 F0 = vec3(f0); vec3 snl = max((vec3(dot(n, uSunDir)) + wrap) / (1.0 + wrap), vec3(0.0)); float nv = clamp(dot(n, v), 0.0, 1.0), lum = dot(E, vec3(0.333));
  vec3 col = alb * (E + sun * snl) + ggx(n, v, uSunDir, rough, F0) * uSunE * vis;
#if KIND == 3
  vec3 h1 = normalize(normalize(vec3(0.15, 1.0, 0.25)) + v), h2 = normalize(uSunDir + v); float s1 = sqrt(max(0.0, 1.0 - pow(dot(T, h1), 2.0))), s2 = sqrt(max(0.0, 1.0 - pow(dot(T, h2), 2.0))); // hair shines across its strands
#ifdef FINE
  col += (lum * (0.030 * pow(s1, 14.0) + 0.035 * pow(s1, 60.0)) * ao + dot(sun, vec3(0.333)) * 0.035 * pow(s2, 30.0) * max(0.0, nl + 0.2)) * uSheen * (0.7 + 0.6 * strand) * mix(vec3(0.93, 0.96, 1.0), normalize(alb + 0.02) * 1.6, 0.45);
#else
  col += (lum * 0.055 * pow(s1, 26.0) * ao * ao + dot(sun, vec3(0.333)) * 0.05 * pow(s2, 40.0) * max(0.0, nl + 0.2)) * (0.20 + 5.0 * strand) * vec3(0.93, 0.96, 1.0);
#endif
#else
  vec2 br = envBRDF(rough, nv); vec3 spec = envSample(p, reflect(-v, n), rough); float el = dot(textureLod(uEnv, n, uEnvLod).rgb, vec3(0.333)); spec *= clamp(lum * 1.3 / max(el, 1e-3), 0.25, 1.6) * mix(1.0, ao * ao, 0.8);
#if KIND == 4 && defined(FINE)
  spec *= uS; // dark eyes stay dark in a bright room
#endif
  col += spec * (F0 * br.x + br.y); col += sheen * pow(1.0 - nv, 3.0) * (E + sun * 0.4) * mix(alb, vec3(0.5), 0.35);
#endif
#if KIND == 4
  col += vec3(1.0) * lum * 2.2 * smoothstep(0.9965, 0.9990, dot(n, normalize(v + vec3(0.10, 0.34, 0.0)))); // the light in the eyes
#endif
  gl_FragColor = vec4(clamp(col, vec3(0.0), vec3(KIND == 4 ? 6.0 : 2.5)), a); // thin edges must not flash
}
`;

/** Things on the legs and the head: they never hang like a skirt. */
const LIMB = ['head', 'hands', 'legs', 'hair', 'eyes', 'brows', 'lashes', 'pants', 'tights', 'shoe', 'sole', 'lace', 'sock', 'boot'];
/** A skirt or a long coat of somebody who sits: from the hips down it goes with the thighs, below the knee with the calves, so the legs stay inside. */
function drape(root, bones, own, soften) {
  const list = []; root.traverse((o) => { if (o.isSkinnedMesh && o.visible && !LIMB.includes(o.name.replace(/^p_/, ''))) list.push(o); }); if (!list.length) return;
  const at = n => root.worldToLocal(bones.get(n).o.getWorldPosition(new THREE.Vector3())); const hip = at('thigh_l').y; const knee = at('calf_l').y; const soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const free = list.map((o) => { const { position: p, skinIndex: i, skinWeight: w } = o.geometry.attributes; const arm = o.skeleton.bones.map(b => /arm|hand|clavicle|thumb|index|middle|ring|pinky/.test(b.name)); const ok = new Uint8Array(p.count); let low = 9; for (let v = 0; v < p.count; v++) { let a = 0; for (let k = 0; k < 4; k++) if (arm[i.getComponent(v, k)]) a += w.getComponent(v, k); if (a > 0.2) continue; ok[v] = 1; low = Math.min(low, p.getY(v)); } return { o, ok, low }; });
  if (Math.min(...free.map(f => f.low)) > knee + 0.24) return; // nothing longer than a jacket
  // how far the legs reach at every height, so that the cloth can lie down on them; what the cloth covers is left out
  const H = 0.04; const reach = new Map(); const bare = []; root.traverse((o) => { if (o.isSkinnedMesh && ['legs', 'tights'].includes(o.name.slice(2))) bare.push(o); }); for (const o of bare) { const p = o.geometry.attributes.position; for (let v = 0; v < p.count; v++) { const b = Math.round(p.getY(v) / H); const r = reach.get(b) || [9, -9, 0]; r[0] = Math.min(r[0], p.getZ(v)); r[1] = Math.max(r[1], p.getZ(v)); r[2] = Math.max(r[2], Math.abs(p.getX(v))); reach.set(b, r); } }
  const bins = [...reach.keys()].sort((a, b) => a - b); const legAt = (y) => { if (!bins.length) return null; const q = Math.min(bins.at(-1), Math.max(bins[0], y / H)); const a = Math.floor(q); const A = reach.get(a) || reach.get(bins[0]); const B = reach.get(a + 1) || A; return A.map((s, k) => s + (B[k] - s) * (q - a)); };
  const low = (free.find(f => f.o.name === 'p_skirt') || free.reduce((a, b) => (b.low < a.low ? b : a))).low; const hem = low + (low < knee - 0.05 ? 0.05 : 0.12); for (const o of bare) { const g = o.geometry.clone(); own.add(g); const p = g.attributes.position; const t = []; const ix = g.index.array; for (let k = 0; k < ix.length; k += 3) if (Math.min(p.getY(ix[k]), p.getY(ix[k + 1]), p.getY(ix[k + 2])) < hem) t.push(ix[k], ix[k + 1], ix[k + 2]); g.setIndex(t); o.geometry = g; }
  for (const { o, ok } of free) {
    const g = o.geometry.clone(); own.add(g); const p = g.attributes.position; const i = g.attributes.skinIndex; const w = g.attributes.skinWeight; const n = p.count; const I = new Uint16Array(n * 4); const S = new Float32Array(n * 4); const id = nm => o.skeleton.bones.findIndex(b => b.name === nm); const [tl, tr, cl, cr] = ['thigh_l', 'thigh_r', 'calf_l', 'calf_r'].map(id);
    for (let v = 0; v < n; v++) {
      for (let k = 0; k < 4; k++) { I[v * 4 + k] = i.getComponent(v, k); S[v * 4 + k] = w.getComponent(v, k); } const y = p.getY(v); if (!ok[v] || y > hip + 0.07) continue;
      const f = soften * (1 - soft(hip - 0.22, hip - 0.02, y)); const r = f > 0 && legAt(y); if (r) { const z = p.getZ(v); const x = p.getX(v); const m = 0.014; const lay = (q, to, k) => (q > to ? to + (q - to) * (1 - k * f) : q); p.setZ(v, z > 0.5 * (r[0] + r[1]) ? lay(z, r[1] + m, 0.8) : -lay(-z, -r[0] + m, 0.8)); p.setX(v, Math.sign(x) * lay(Math.abs(x), r[2] + m, 0.6)); }
      const d = 1 - soft(hip - 0.07, hip + 0.07, y); const l = soft(-0.07, 0.07, p.getX(v)); const c = 1 - soft(knee - 0.07, knee + 0.05, y);
      if (d < 1) { let m = 0; for (let k = 1; k < 4; k++) if (S[v * 4 + k] > S[v * 4 + m]) m = k; I[v * 4] = I[v * 4 + m]; I[v * 4 + 1] = tl; I[v * 4 + 2] = tr; I[v * 4 + 3] = 0; S[v * 4] = 1 - d; S[v * 4 + 1] = d * l; S[v * 4 + 2] = d * (1 - l); S[v * 4 + 3] = 0; } else { I.set([tl, tr, cl, cr], v * 4); S.set([(1 - c) * l, (1 - c) * (1 - l), c * l, c * (1 - l)], v * 4); }
    }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(S, 4)); o.geometry = g;
  }
}
/** Somebody under a quilt: what lies below the hips is left out, but for the arms; the waist goes down into the bed, below the quilt's edge. */
function tuck(root, bones, own) {
  const low = root.worldToLocal(bones.get('thigh_l').o.getWorldPosition(new THREE.Vector3())).y - 0.07;
  root.traverse((o) => { if (!o.isSkinnedMesh || !o.visible || o.name === 'p_hair') return; const { position: p, skinIndex: i, skinWeight: w } = o.geometry.attributes; const arm = o.skeleton.bones.map(b => /arm|hand|clavicle|thumb|index|middle|ring|pinky/.test(b.name)); const free = v => ![0, 1, 2, 3].some(k => arm[i.getComponent(v, k)] && w.getComponent(v, k) > 0.2); const gone = v => p.getY(v) < low && free(v); const ix = o.geometry.index.array; const t = []; for (let k = 0; k < ix.length; k += 3) if (!gone(ix[k]) || !gone(ix[k + 1]) || !gone(ix[k + 2])) t.push(ix[k], ix[k + 1], ix[k + 2]); if (!t.length) { o.visible = false; return; } const g = o.geometry.clone(); own.add(g); g.setIndex(t); o.geometry = g; const q = g.attributes.position; for (let v = 0; v < q.count; v++) { const y = q.getY(v); if (y > low + 0.24 || !free(v)) continue; const s = Math.min(1, (low + 0.24 - y) / 0.24); const d = s * s * (3 - 2 * s); q.setZ(v, Math.max(-0.2, q.getZ(v) - 0.2 * d)); q.setX(v, q.getX(v) * (1 - 0.28 * d)); } });
}
const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
/** Clothes and skins the model for one room: solid / thin = the layers of things that throw shadows and of hair. */
export function dress(data, { U, defs, own, solid, thin }) {
  const look = LOOKS[data.name]; const root = clone(data.scene); const faces = []; const bones = new Map(); const mats = new Map(); const cover = { value: 0 }; const lamp = { value: 1 }; const q = new THREE.Quaternion(); const step = new THREE.Vector3();
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (o.isBone) { const pq = o.parent.getWorldQuaternion(new THREE.Quaternion()); bones.set(o.name, { o, q0: o.quaternion.clone(), p0: o.position.clone(), pq, inv: pq.clone().invert() }); }
    if (!o.isMesh) return;
    const id = o.name.replace(/^p_/, ''); const look1 = pieceOf(look, id); if (!look1) { o.visible = false; return; } const { kind } = look1; const own1 = id in KIND && look[id]; const key = own1 || (id in KIND ? kind : look1);
    if (!mats.has(key)) {
      const { a = [1, 1, 1], b = [0, 0, 0], pic, scale = 7.5, bump = 0, rough = 0.96, f0 = 0.010, sheen = 0.04, fold = 0.0005 } = look1; const v = (value) => ({ value }); const hairy = kind === 3 || kind === 5;
      const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: { ...defs, KIND: kind, ...(own1 ? { FINE: 1 } : {}) }, uniforms: { ...U, uPic: v(data.pics[pic || PIC[kind]] || null), uA: v(new THREE.Vector3(...a)), uB: v(new THREE.Vector3(...b)), uS: v(scale), uBump: v(bump), uR: v(rough), uF: v(f0), uSheen: v(sheen), uFold: v(fold), uCover: cover, uGain: lamp }, side: kind === 0 || kind === 4 ? THREE.FrontSide : THREE.DoubleSide, alphaToCoverage: hairy }); own.add(m); mats.set(key, m);
    }
    o.material = mats.get(key); o.frustumCulled = false; o.layers.set(kind === 3 || kind === 5 ? thin : solid); if (o.morphTargetDictionary) faces.push(o);
  });
  return {
    node: root, bones, faces, cover,
    /** Turns a joint away from its rest, in degrees round the axes of the standing body: x to her left, y up, z the way she faces. */
    turn(name, ...deg) { const b = bones.get(name); if (!b) return; b.o.quaternion.copy(b.q0).premultiply(b.pq); deg.forEach((d, i) => { if (d) b.o.quaternion.premultiply(q.setFromAxisAngle(AXES[i], d * Math.PI / 180)); }); b.o.quaternion.premultiply(b.inv); },
    /** To be called once for somebody who sits: skirts and coats go with the legs. */
    drape(soften = 1) { drape(root, bones, own, soften); },
    /** To be called once for somebody who lies under a quilt. */
    tuck() { tuck(root, bones, own); },
    /** More light on this person alone, for rooms where faces would be too dark to read. */
    lamp(k) { lamp.value = k; },
    /** Raises or lowers the whole body. */
    lift(dy) { const b = bones.get('pelvis'); b.o.position.copy(b.p0).add(step.set(0, dy, 0).applyQuaternion(b.inv)); },
    /** blink, smile, open, sad: 0 to 1. */
    face(name, k) { for (const m of faces) { const i = m.morphTargetDictionary[name]; if (i != null) m.morphTargetInfluences[i] = k; } },
  };
}
