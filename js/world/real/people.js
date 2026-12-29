// Lifelike people: a model on a skeleton (assets/people/<name>), lit by the same probes and sun as the rest of the room.
// Made in Blender from MakeHuman's free (CC0) base; no real person's face. The task view puts them into the room with view.person().
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { COMMON } from './shaders.js';

const BASE = new URL('../../../assets/people/', import.meta.url);
const cache = new Map();

/** Colours of the clothes (linear). */
export const LOOKS = {
  boucle: { sherpa: { light: [0.80, 0.68, 0.50], dark: [0.36, 0.26, 0.16] }, dark: [0.012, 0.012, 0.014], suede: [0.30, 0.150, 0.070], sole: [0.27, 0.145, 0.072] },
};
/** How each piece of the model is shaded: 0 skin, 1 teddy cloth, 2 plain cloth, 3 hair, 4 eye, 5 brows and lashes, 6 suede, 7 tights. */
export const KIND = { head: 0, hands: 0, jacket: 1, pocket: 1, top: 2, shorts: 2, trim: 2, hair: 3, eyes: 4, brows: 5, lashes: 5, boot: 6, sole: 2, tights: 7 };
const PIC = { 0: 'skin', 1: 'sherpa', 3: 'hair', 4: 'eye', 5: 'lash', 6: 'sherpa' };

/** Fetches a person once; later calls get the same one. */
export function loadPerson(name) {
  if (!cache.has(name)) {
    const at = f => new URL(`${name}/${f}`, BASE).href; const pics = new THREE.TextureLoader();
    const pic = async (f, wrap) => { const t = await pics.loadAsync(at(f)); t.flipY = false; t.anisotropy = 8; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    cache.set(name, Promise.all([new GLTFLoader().loadAsync(at('person.glb')), pic('skin.jpg'), pic('hair.webp'), pic('eye.jpg'), pic('lash.webp'), pic('sherpa.jpg', true)])
      .then(([gltf, skin, hair, eye, lash, sherpa]) => ({ name, scene: gltf.scene, pics: { skin, hair, eye, lash, sherpa } })).catch((e) => { cache.delete(name); throw e; }));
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
varying vec3 vP, vN, vLP, vLN; varying vec2 vUv; varying float vAo; uniform sampler2D uPic; uniform vec3 uA, uB; uniform float uCover;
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
#elif KIND == 1 || KIND == 6
  vec3 w = pow(abs(ln), vec3(4.0)); w /= w.x + w.y + w.z; float s = KIND == 1 ? 7.5 : 24.0; float h = dot(w, vec3(texture2D(uPic, vLP.zy * s).r, texture2D(uPic, vLP.xz * s).r, texture2D(uPic, vLP.xy * s).r));
#if KIND == 1
  alb = mix(uB, uA, smoothstep(0.0, 0.85, h)); n = bump(n, p, h * 0.0050, 1.0); ao *= 0.62 + 0.38 * h; sheen = 0.30; rough = 0.98; f0 = 0.02; if (!gl_FrontFacing) alb *= 0.16;
#else
  alb = uA * (0.80 + 0.30 * h) * (0.90 + 0.2 * n2.g); n = bump(n, p, h * 0.0006, 1.0); sheen = 0.16; rough = 0.95; f0 = 0.02;
#endif
#elif KIND == 2
  float w2 = sin(vLP.x * 2100.0) * sin((vLP.y + vLP.z) * 2100.0) * exp(-dist * 2.0); alb = uA * (0.95 + 0.10 * n3.r + 0.25 * w2); n = bump(n, p, n2.g * 0.0005, 1.0); sheen = 0.04; f0 = 0.010; rough = 0.96;
#elif KIND == 3
  vec4 t = texture2D(uPic, vUv); a = t.a; alb = pow(t.rgb, vec3(2.2)) * 0.9 + 0.0012; strand = t.g; rough = 0.55; f0 = 0.02; T = normalize(vec3(0.0, -1.0, 0.0) + n * n.y + vec3(0.02, 0.0, 0.01)); T = normalize(T + n * (t.g - 0.10) * 1.1);
#elif KIND == 4
  alb = pow(texture2D(uPic, vUv).rgb, vec3(2.2)) * 0.86; rough = 0.10; f0 = 0.035; ao = mix(ao, 1.0, 0.25);
#elif KIND == 5
  vec4 t = texture2D(uPic, vUv); a = t.a; alb = vec3(0.010, 0.008, 0.008); f0 = 0.015;
#elif KIND == 7
  float f = max(dot(n, v), 0.0); alb = mix(vec3(0.012, 0.010, 0.011), vec3(0.085, 0.050, 0.040), pow(f, 1.7) * 0.55) * (0.94 + 0.12 * n3.r); rough = 0.52; f0 = 0.03;
#endif
#if KIND == 3 || KIND == 5
  a = clamp((a - 0.42) / max(fwidth(a), 0.08) + 0.5, 0.0, 1.0); if (a < (uCover > 0.5 ? 0.03 : 0.5)) discard;
#endif
  if (dot(n, v) < 0.02) n = normalize(n + v * (0.02 - dot(n, v)));
  float nl = dot(n0, uSunDir), vis = 0.0; if (nl > -wrap.r && uDay > 0.003) { vis = sunVis(p, n0); if (uDyn.x > 0.5 && vis > 0.0) vis *= dynSunVis(p, normalize(n0 + uSunDir * 0.6)); }
  vec3 E = probeE(p + n * 0.12, n); if (wrap.r > 0.0) E = mix(E, 0.5 * (E + probeE(p + n * 0.12, -n)), wrap);
  float k = uDyn.x > 0.5 ? mix(1.0, dynSky(p, n0), 0.75) : 1.0; vec3 occ = mix(vec3(ao * k), vec3(sqrt(ao * k)), wrap * 1.6); E *= occ;
  vec3 sun = uSunE / PI * vis; vec3 F0 = vec3(f0); vec3 snl = max((vec3(dot(n, uSunDir)) + wrap) / (1.0 + wrap), vec3(0.0)); float nv = clamp(dot(n, v), 0.0, 1.0), lum = dot(E, vec3(0.333));
  vec3 col = alb * (E + sun * snl) + ggx(n, v, uSunDir, rough, F0) * uSunE * vis;
#if KIND == 3
  vec3 h1 = normalize(normalize(vec3(0.15, 1.0, 0.25)) + v), h2 = normalize(uSunDir + v); float s1 = sqrt(max(0.0, 1.0 - pow(dot(T, h1), 2.0))), s2 = sqrt(max(0.0, 1.0 - pow(dot(T, h2), 2.0))); // hair shines across its strands
  col += (lum * 0.055 * pow(s1, 26.0) * ao * ao + dot(sun, vec3(0.333)) * 0.05 * pow(s2, 40.0) * max(0.0, nl + 0.2)) * (0.20 + 5.0 * strand) * vec3(0.93, 0.96, 1.0);
#else
  vec2 br = envBRDF(rough, nv); vec3 spec = envSample(p, reflect(-v, n), rough); float el = dot(textureLod(uEnv, n, uEnvLod).rgb, vec3(0.333)); spec *= clamp(lum * 1.3 / max(el, 1e-3), 0.25, 1.6) * mix(1.0, ao * ao, 0.8); col += spec * (F0 * br.x + br.y); col += sheen * pow(1.0 - nv, 3.0) * (E + sun * 0.4) * mix(alb, vec3(0.5), 0.35);
#endif
#if KIND == 4
  col += vec3(1.0) * lum * 2.2 * smoothstep(0.9965, 0.9990, dot(n, normalize(v + vec3(0.10, 0.34, 0.0)))); // the light in the eyes
#endif
  gl_FragColor = vec4(clamp(col, vec3(0.0), vec3(KIND == 4 ? 6.0 : 2.5)), a); // thin edges must not flash
}
`;

const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
/** Clothes and skins the model for one room: solid / thin = the layers of things that throw shadows and of hair. */
export function dress(data, { U, defs, own, solid, thin }) {
  const look = LOOKS[data.name]; const root = clone(data.scene); const faces = []; const bones = new Map(); const mats = new Map(); const cover = { value: 0 }; const q = new THREE.Quaternion(); const step = new THREE.Vector3();
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (o.isBone) { const pq = o.parent.getWorldQuaternion(new THREE.Quaternion()); bones.set(o.name, { o, q0: o.quaternion.clone(), p0: o.position.clone(), pq, inv: pq.clone().invert() }); }
    if (!o.isMesh) return;
    const id = o.name.replace(/^p_/, ''); const kind = KIND[id]; const key = id === 'sole' ? id : kind;
    if (!mats.has(key)) {
      const c = kind === 1 ? look.sherpa.light : kind === 6 ? look.suede : id === 'sole' ? look.sole : look.dark; const hairy = kind === 3 || kind === 5;
      const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: { ...defs, KIND: kind }, uniforms: { ...U, uPic: { value: data.pics[PIC[kind]] || null }, uA: { value: new THREE.Vector3(...c) }, uB: { value: new THREE.Vector3(...look.sherpa.dark) }, uCover: cover }, side: kind === 0 || kind === 4 ? THREE.FrontSide : THREE.DoubleSide, alphaToCoverage: hairy }); own.add(m); mats.set(key, m);
    }
    o.material = mats.get(key); o.frustumCulled = false; o.layers.set(kind === 3 || kind === 5 ? thin : solid); if (o.morphTargetDictionary) faces.push(o);
  });
  return {
    node: root, bones, faces, cover,
    /** Turns a joint away from its rest, in degrees round the axes of the standing body: x to her left, y up, z the way she faces. */
    turn(name, ...deg) { const b = bones.get(name); if (!b) return; b.o.quaternion.copy(b.q0).premultiply(b.pq); deg.forEach((d, i) => { if (d) b.o.quaternion.premultiply(q.setFromAxisAngle(AXES[i], d * Math.PI / 180)); }); b.o.quaternion.premultiply(b.inv); },
    /** Raises or lowers the whole body. */
    lift(dy) { const b = bones.get('pelvis'); b.o.position.copy(b.p0).add(step.set(0, dy, 0).applyQuaternion(b.inv)); },
    /** blink, smile, open, sad: 0 to 1. */
    face(name, k) { for (const m of faces) { const i = m.morphTargetDictionary[name]; if (i != null) m.morphTargetInfluences[i] = k; } },
  };
}
