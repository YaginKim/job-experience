// The realistic view of a workplace. Same interface as ../world.js, so the game does not care which one runs.
// three.js supplies the WebGL context, cameras and buffers; the light, materials and camera look are ours.
import * as THREE from 'three';
import { createControls, isTouch } from '../controls.js';
import { PROP_SIZES } from '../prop-sizes.js';
import { footprint, collide, pickTarget } from '../walk.js';
import { describe, packCharts, chartUV } from './rooms.js';
import { unhalf, half, rgb9e5 } from './baker.js';
import { drawAtlas, noiseData } from './atlas.js';
import { buildOutside } from './outside.js';
import { drawCafeAtlas, loadArt } from './cafe-atlas.js';
import { buildCampus } from './cafe-outside.js';
import { drawMealAtlas } from './meal-atlas.js';
import { buildYard } from './meal-outside.js';
import { drawLibAtlas, loadLibArt } from './lib-atlas.js';
import { drawWashAtlas } from './wash-atlas.js';
import { buildRamp } from './wash-outside.js';
import { drawBakeryAtlas } from './bakery-atlas.js';
import { drawShopAtlas } from './shop-atlas.js';
import { buildStreet } from './street-outside.js';
import { drawStoreAtlas } from './store-atlas.js';
import { drawWardAtlas } from './ward-atlas.js';
import { drawCorpAtlas } from './corp-atlas.js';
import { drawCareAtlas } from './care-atlas.js';
import { buildCorpOutside } from './corp.js';
import { drawFarmAtlas } from './farm-atlas.js';
import { buildField } from './farm-outside.js';
import { CarSkin } from './car-skin.js';
import { createSteam } from './steam.js';
import { loadLight } from './light-store.js';
import { createSound } from './sound.js';
import * as SH from './shaders.js';
import { createTaskView } from './task-view.js';
import { dress, loadPerson } from './people.js';
import { BED_ARMS, PILLOW, bedPose, bedSpot } from './people-bed.js';

const EYE = 1.6; const JUMP_V = 4.2; const GRAVITY = 12;
const LEVELS = {
  high: { name: '높음', px: 3.7e6, dpr: 2, min: 1.4, msaa: 4, refl: 0.5, reflN: 10, taps: 20, beam: 28, shadow: 6144, dust: 900 },
  mid: { name: '보통', px: 1.5e6, dpr: 1.25, min: 1, msaa: 4, refl: 0.4, reflN: 6, taps: 12, beam: 14, shadow: 2048, dust: 500 },
  low: { name: '가벼움', px: 0.75e6, dpr: 1, min: 0.5, msaa: 2, refl: 0, reflN: 1, taps: 8, beam: 0, shadow: 2048, dust: 0 },
};
const PREF = 'jobx.view';
const prefs = () => { try { return { quality: 'auto', sway: !matchMedia('(prefers-reduced-motion: reduce)').matches, ...JSON.parse(localStorage.getItem(PREF) || '{}') }; } catch { return { quality: 'auto', sway: true }; } };

/** What only the browser needs for each room: its printed sheet and the view outside. */
const LOOKS = { real: { print: drawAtlas, outside: buildOutside }, cafe: { print: drawCafeAtlas, outside: buildCampus, art: loadArt }, meal: { print: drawMealAtlas, outside: buildYard }, lib: { print: drawLibAtlas, outside: buildYard, art: loadLibArt }, wash: { print: drawWashAtlas, outside: buildRamp }, bakery: { print: drawBakeryAtlas, outside: buildCampus }, shop: { print: drawShopAtlas, outside: buildStreet }, store: { print: drawStoreAtlas, outside: (W, D) => buildStreet(W, D, true) }, ward: { print: drawWardAtlas, outside: buildYard }, corp: { print: drawCorpAtlas, outside: buildCorpOutside }, care: { print: drawCareAtlas, outside: buildCorpOutside }, farm: { print: drawFarmAtlas, outside: buildField } };

export function canRunReal() {
  try { const g = document.createElement('canvas').getContext('webgl2'); const ok = !!g && !!g.getExtension('EXT_color_buffer_float'); g?.getExtension('WEBGL_lose_context')?.loseContext(); return ok; } catch { return false; }
}

export function toGeometry(list, { lm = null, page = null, ao = null, hide = null, aoMin = 0 } = {}) {
  let nv = 0; let ni = 0; for (const e of list) { nv += e.geo.count; ni += e.geo.idx.length; }
  const p = new Float32Array(nv * 3); const n = new Float32Array(nv * 3); const c = new Float32Array(nv * 3); const m = new Float32Array(nv * 3); const uv = new Float32Array(nv * 2); const a = new Float32Array(nv).fill(1); const l = lm ? new Float32Array(nv * 2) : null; const idx = new Uint32Array(ni); let v = 0; let q = 0;
  for (const { geo, x = 0, z = 0, ry = 0, occ } of list) {
    const co = Math.cos(ry); const si = Math.sin(ry);
    for (let i = 0; i < geo.count; i++) { const k = i * 3; const o = (v + i) * 3; p[o] = geo.p[k] * co + geo.p[k + 2] * si + x; p[o + 1] = geo.p[k + 1]; p[o + 2] = -geo.p[k] * si + geo.p[k + 2] * co + z; n[o] = geo.n[k] * co + geo.n[k + 2] * si; n[o + 1] = geo.n[k + 1]; n[o + 2] = -geo.n[k] * si + geo.n[k + 2] * co; if (l) { const t = chartUV(lm, page, p[o], p[o + 1], p[o + 2]); l[(v + i) * 2] = t[0]; l[(v + i) * 2 + 1] = t[1]; } }
    c.set(geo.c, v * 3); m.set(geo.m, v * 3); uv.set(geo.uv, v * 2); const oc = (hide?.includes('work') && ao?.[occ + '~']) || ao?.[occ]; if (oc) for (let i = 0; i < geo.count; i++) a[v + i] = aoMin + (1 - aoMin) * oc[i] / 255;
    for (let i = 0; i < geo.idx.length; i++) idx[q + i] = geo.idx[i] + v; if (hide) for (const s of geo.parts || []) { if (hide.includes(s.name)) idx.fill(v, q + s.from, q + s.to); else if (s.name === 'cover' && hide.includes('folk')) for (let i = s.from; i < s.to; i++) { const k = geo.idx[i] + v; a[k] = Math.max(a[k], 0.8); } /* no shade of the figure that is gone */ } v += geo.count; q += geo.idx.length;
  }
  const g = new THREE.BufferGeometry(); const set = (k, arr, s) => g.setAttribute(k, new THREE.BufferAttribute(arr, s));
  set('position', p, 3); set('normal', n, 3); set('aCol', c, 3); set('aMat', m, 3); set('uv', uv, 2); set('aAo', a, 1); if (l) set('aLm', l, 2); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g;
}

function markerTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill(); /* a white rim, so that it stands out from anything behind it */ x.fillStyle = '#ffc400'; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = '#5e4200'; x.stroke(); x.fillStyle = '#3d2b00'; x.font = 'bold 84px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', 64, 70); return new THREE.CanvasTexture(c);
}

export function createRealWorld(container, job) {
  const pref = prefs(); const room = describe(job.place, t => PROP_SIZES[t] || PROP_SIZES.box); const page = packCharts(room.charts); const { W, D, H } = room; const { sunDir: SUN_DIR, sunE: SUN_E, glow: GLOW } = room.light; const look = LOOKS[job.place.look] || LOOKS.real; let art = {};
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); renderer.setPixelRatio(1); renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false; renderer.info.autoReset = false;
  container.appendChild(renderer.domElement); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'; renderer.domElement.style.display = 'block';

  // ---------------------------------------------------------------- shared uniforms
  const atlas = new THREE.CanvasTexture(look.print(art)); atlas.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); atlas.generateMipmaps = true; atlas.minFilter = THREE.LinearMipmapLinearFilter;
  const noise = new THREE.DataTexture(noiseData(256), 256, 256, THREE.RGBAFormat); noise.wrapS = noise.wrapT = THREE.RepeatWrapping; noise.magFilter = THREE.LinearFilter; noise.minFilter = THREE.LinearMipmapLinearFilter; noise.generateMipmaps = true; noise.anisotropy = 4; noise.needsUpdate = true;
  const reprint = () => { if (!dead) { atlas.image = look.print(art); atlas.needsUpdate = true; envDirty = Math.max(envDirty, 1); } }; document.fonts?.ready?.then(reprint); look.art?.().then((a) => { art = a; reprint(); });
  const tiny3 = () => { const t = new THREE.Data3DTexture(new Uint16Array([half(0.25), 0, 0, 0]), 1, 1, 1); t.type = THREE.HalfFloatType; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  const U = {
    uSunDir: { value: new THREE.Vector3(...SUN_DIR) }, uSunE: { value: new THREE.Vector3() }, uMix: { value: new THREE.Vector3(1, 1, 0) }, uRoom: { value: new THREE.Vector3(W, H, D) }, uGlow: { value: new THREE.Vector3(...GLOW) }, uClean: { value: room.warm ? 1 : 0 }, uDay: { value: 1 }, uLamp: { value: 0 }, uSkyH: { value: new THREE.Vector3(...(room.light.sky?.h || [1.75, 1.42, 1.05])) }, uOutA: { value: new THREE.Vector3(...(room.light.out || [1, 1, 1])) }, uSkyZ: { value: new THREE.Vector3(...(room.light.sky?.z || [0.42, 0.68, 1.15])) }, uEnvOn: { value: 0 }, uTime: { value: 0 }, uEye: { value: new THREE.Vector3() },
    uShadowM: { value: new THREE.Matrix4() }, uShadow: { value: null }, uShadowPx: { value: new THREE.Vector2() }, uShadowRange: { value: 1 }, uNoise: { value: noise }, uAtlas: { value: atlas }, uEnv: { value: null }, uEnvLod: { value: 7 }, uGlass: { value: null }, uGlassOn: { value: 0 }, uGlassPos: { value: new THREE.Vector3(...(room.mirror || [0, 0, 0])) }, uEnvPos: { value: new THREE.Vector3(...(room.env || [0.2, 1.7, 1.2])) },
    uPR: { value: tiny3() }, uPG: { value: tiny3() }, uPB: { value: tiny3() }, uLM: { value: null }, uRefl: { value: null }, uReflM: { value: new THREE.Matrix4() }, uReflOn: { value: 0 }, uReflLod: { value: 5 },
    uDyn: { value: new THREE.Vector4() }, uDynTopM: { value: new THREE.Matrix4() }, uDynSunM: { value: new THREE.Matrix4() }, uDynTop: { value: null }, uDynSun: { value: null },
    uLines: { value: [0, 1, 2, 3].map(i => new THREE.Vector4(...(room.lines[i] || [0, 0, 0, 0]))) }, uMural: { value: [0, 1, 2].map(i => new THREE.Vector4(...(room.mural?.[i] || [0, 0, 0, 0]))) }, uAdapt: { value: null }, uKey: { value: 0.98 }, uPx: { value: 720 },
    uCarTex: { value: null }, uCarAt: { value: new THREE.Vector4() }, uCarHi: { value: new THREE.Vector4() },
  };
  // the car to be washed carries its own picture of dirt and water
  let skin = null; if (room.car) { skin = new CarSkin(); const t = new THREE.DataTexture(skin.data, 512, 512, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uCarTex.value = t; U.uCarAt.value.set(room.car.x, room.car.z, Math.cos(room.car.ry), Math.sin(room.car.ry)); } else { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat); t.needsUpdate = true; U.uCarTex.value = t; }
  const flatLight = () => { const v = new Uint32Array(3).fill(rgb9e5(0.16, 0.15, 0.13)); const t = new THREE.DataArrayTexture(v, 1, 1, 3); t.format = THREE.RGBFormat; t.type = THREE.UnsignedInt5999Type; t.needsUpdate = true; return t; };
  U.uLM.value = flatLight();

  // ---------------------------------------------------------------- scene
  const scene = new THREE.Scene(); scene.matrixWorldAutoUpdate = true; const defs = { TAPS: 12, REFL: 8, STEPS: 16 }; const lit = [];
  const mk = (o) => { const m = new THREE.ShaderMaterial({ vertexShader: SH.VERT, fragmentShader: SH.FRAG, defines: { ...defs, ...(o.defines || {}) }, uniforms: { ...U, ...(o.uniforms || {}) }, ...(o.extra || {}) }); if (o.extra?.fragmentShader) m.fragmentShader = o.extra.fragmentShader; lit.push(m); return m; };
  const add = (g, m, layer) => { const k = new THREE.Mesh(g, m); k.frustumCulled = false; if (layer) k.layers.set(layer); scene.add(k); return k; };
  const FLOOR = 1; const MARKS = 2; // layers: the mirror pass leaves both out
  const shellMeshes = room.shell.map(s => { const c = room.charts[s.chart]; return add(toGeometry([{ geo: s.geo }], { lm: c, page }), mk({ defines: { LIGHTMAP: 1 }, uniforms: { uFlatN: { value: new THREE.Vector3(...c.n) } } }), c.id === 'floor' ? FLOOR : 0); });
  const propMat = mk({}); const propList = [{ geo: room.statics, occ: '$statics' }, ...room.props.map(p => ({ geo: p.geo, x: p.x, z: p.z, ry: p.ry, occ: p.type }))];
  let aoNow = null; const hidden = new Map(); const bare = new Set(); /* places whose simple figures gave way to lifelike people */ const propMeshes = propList.map(e => add(toGeometry([e]), propMat)); // one mesh a prop, so a close-up can clear its table
  const remesh = (i) => { const old = propMeshes[i].geometry; propMeshes[i].geometry = toGeometry([propList[i]], { ao: aoNow, hide: bare.has(i) ? [...(hidden.get(i) || []), 'folk'] : hidden.get(i), aoMin: room.aoMin }); old.dispose(); };
  const sky = add(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ vertexShader: SH.SKY_VERT, fragmentShader: SH.SKY_FRAG, defines: defs, uniforms: U, side: THREE.BackSide, depthWrite: false })); sky.renderOrder = 5;
  const outside = add(toGeometry([{ geo: look.outside(W, D) }]), new THREE.ShaderMaterial({ vertexShader: SH.VERT, fragmentShader: SH.OUT_FRAG, defines: defs, uniforms: U, side: THREE.DoubleSide }));
  // Seen only by the mirror: below the floor there is nothing, so rays that miss the room get the light at the foot of the wall.
  const skirt = new THREE.Group(); skirt.visible = false; scene.add(skirt); const skirtM = new THREE.ShaderMaterial({ vertexShader: SH.VERT, fragmentShader: SH.SKIRT_FRAG, defines: defs, uniforms: U, side: THREE.DoubleSide });
  for (const [x0, z0, x1, z1] of [[-60, -60, -W / 2, 60], [W / 2, -60, 60, 60], [-W / 2, -60, W / 2, -D / 2], [-W / 2, D / 2, W / 2, 60]]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, 0, z0, x1, 0, z0, x1, 0, z1, x0, 0, z1], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(g, skirtM); m.frustumCulled = false; skirt.add(m); }
  const gl = { p: [], n: [], i: [] }; for (const w of room.windows) { if (w.open) continue; const b = gl.p.length / 3; for (const [a, c] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { gl.p.push(w.o[0] + w.e1[0] * a + w.e2[0] * c, w.o[1] + w.e1[1] * a + w.e2[1] * c, w.o[2] + w.e1[2] * a + w.e2[2] * c); gl.n.push(...w.n); } gl.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const pane = (s, gl) => { const b = gl.p.length / 3; const c = Math.cos(s.ry); const i = Math.sin(s.ry); const g = s.geo; for (let k = 0; k < g.p.length; k += 3) { gl.p.push(g.p[k] * c + g.p[k + 2] * i + s.x, g.p[k + 1], -g.p[k] * i + g.p[k + 2] * c + s.z); gl.n.push(g.n[k] * c + g.n[k + 2] * i, g.n[k + 1], -g.n[k] * i + g.n[k + 2] * c); } for (const k of g.idx) gl.i.push(k + b); };
  for (const s of room.panes || []) if (!s.tint) pane(s, gl);
  const toGlass = (gl, tint = 0) => { const gg = new THREE.BufferGeometry(); const n = gl.p.length / 3; gg.setAttribute('position', new THREE.Float32BufferAttribute(gl.p, 3)); gg.setAttribute('normal', new THREE.Float32BufferAttribute(gl.n, 3)); const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c[i * 3] = tint; gg.setAttribute('aCol', new THREE.BufferAttribute(c, 3)); gg.setIndex(gl.i); return gg; };
  const glassMat = new THREE.ShaderMaterial({ vertexShader: SH.VERT, fragmentShader: SH.GLASS_FRAG, defines: defs, uniforms: U, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); const glass = add(toGlass(gl), glassMat); glass.renderOrder = 10;
  const tinted = new THREE.Group(); scene.add(tinted); const carMat = glassMat.clone(); carMat.uniforms = U; carMat.side = THREE.FrontSide; const workGlass = new Map(); // car windows, each on its own so that the far ones are drawn first
  for (const s of (room.panes || []).filter(p => p.tint)) { const q = { p: [], n: [], i: [] }; pane(s, q); const m = new THREE.Mesh(toGlass(q, s.tint), carMat); m.frustumCulled = false; m.renderOrder = 9; tinted.add(m); if (s.prop) workGlass.set(s.prop, m); m.userData.mid = q.p.reduce((a, v, i) => { a[i % 3] += v / (q.p.length / 3); return a; }, [0, 0, 0]); }
  const steam = createSteam({ THREE, SH, U, defs, layer: MARKS }); scene.add(steam.mesh);
  let dust = null;
  function setDust(n) { if (dust) { scene.remove(dust); dust.geometry.dispose(); dust.material.dispose(); dust = null; } if (!n) return; const p = new Float32Array(n * 3); const s = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * (W - 0.6); p[i * 3 + 1] = 0.1 + Math.random() * (H - 0.6); p[i * 3 + 2] = (Math.random() - 0.5) * (D - 0.6); s[i] = Math.random(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(s, 1)); dust = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: SH.DUST_VERT, fragmentShader: SH.DUST_FRAG, defines: defs, uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); dust.frustumCulled = false; dust.renderOrder = 11; dust.layers.set(MARKS); scene.add(dust); }

  // ---------------------------------------------------------------- sun shadow: the room does not move, so it is drawn once
  const sunCam = new THREE.OrthographicCamera(); let shadowRT = null;
  const cap = new THREE.Group(); cap.visible = false; scene.add(cap); // solid roof and eaves, seen by the sun only: the thin ribbed sheets leave gaps
  const TOP = room.top || H; // a glass roof rises above the eaves and lets the sun in
  if (!room.top) for (const [w, h, d, x, y, z] of [[W + 1, 0.1, D + 1, 0, H + 0.1, 0], [0.3, 0.24, D + 1, -W / 2 - 0.2, H + 0.02, 0], [0.3, 0.24, D + 1, W / 2 + 0.2, H + 0.02, 0], [W + 1, 0.24, 0.3, 0, H + 0.02, -D / 2 - 0.2], [W + 1, 0.24, 0.3, 0, H + 0.02, D / 2 + 0.2]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); m.position.set(x, y, z); m.frustumCulled = false; cap.add(m); }
  for (const [i, s] of room.shell.entries()) { const c = room.charts[s.chart]; if (c.n[1]) continue; for (const d of [0.03, 0.07]) { const m = new THREE.Mesh(shellMeshes[i].geometry); m.position.set(-c.n[0] * d, 0, -c.n[2] * d); m.frustumCulled = false; cap.add(m); } } // walls have thickness, so light cannot creep in where things touch them
  function drawShadow(size) {
    const d = new THREE.Vector3(...SUN_DIR); const c = new THREE.Vector3(0, H / 2, 0); sunCam.position.copy(c).addScaledVector(d, 30); sunCam.up.set(0, 1, 0); sunCam.lookAt(c); sunCam.updateMatrixWorld(); const inv = sunCam.matrixWorldInverse; const b = new THREE.Box3();
    for (const x of [-W / 2 - 0.2, W / 2 + 0.1]) for (const y of [-0.05, TOP + 0.1]) for (const z of [-D / 2 - 0.2, D / 2 + 0.1]) b.expandByPoint(new THREE.Vector3(x, y, z).applyMatrix4(inv));
    sunCam.left = b.min.x; sunCam.right = b.max.x; sunCam.bottom = b.min.y; sunCam.top = b.max.y; sunCam.near = -b.max.z - 0.5; sunCam.far = -b.min.z + 0.5; sunCam.updateProjectionMatrix();
    const ew = b.max.x - b.min.x; const eh = b.max.y - b.min.y; const h = Math.min(size, Math.ceil(size * eh / ew / 16) * 16); shadowRT?.dispose(); shadowRT?.depthTexture?.dispose();
    shadowRT = new THREE.WebGLRenderTarget(size, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); shadowRT.depthTexture = new THREE.DepthTexture(size, h, THREE.UnsignedIntType);
    const keep = scene.overrideMaterial; scene.overrideMaterial = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); const vis = [sky, outside, glass, tinted, steam.mesh].map(o => [o, o.visible]); vis.forEach(([o]) => { o.visible = false; }); sunCam.layers.set(0); cap.visible = true;
    renderer.setRenderTarget(shadowRT); renderer.clear(); renderer.render(scene, sunCam); scene.overrideMaterial.dispose(); scene.overrideMaterial = keep; cap.visible = false; vis.forEach(([o, v]) => { o.visible = v; });
    U.uShadow.value = shadowRT.depthTexture; U.uShadowPx.value.set(1 / ew, 1 / eh); U.uShadowRange.value = sunCam.far - sunCam.near;
    U.uShadowM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(sunCam.projectionMatrix).multiply(sunCam.matrixWorldInverse);
  }

  // ---------------------------------------------------------------- light switch state and baked light
  let lampOn = !!room.lampsOn; let lampK = lampOn ? 1 : 0; let dayK = 1; let flicker = lampOn ? 2 : 0; let sets = null; let grid = null; let mixed = -1; let soft = 0; // soft: how much the direct sun is dimmed for a close-up, so colours and print stay readable
  function applyMix() { // sunlight sets × daylight + lamp set × lamps
    const s = dayK; U.uSunE.value.set(...SUN_E).multiplyScalar(s * 0.86 * (1 - soft)); U.uDay.value = s; U.uMix.value.set(s, s, lampK); U.uLamp.value = lampK * 0.62 + 0.0;
    const tag = Math.round(s * 400) * 1000 + Math.round(lampK * 400); if (!sets || tag === mixed) return; mixed = tag; const n = grid[0] * grid[1] * grid[2]; const tex = [U.uPR.value, U.uPG.value, U.uPB.value];
    for (let k = 0; k < 3; k++) { const d = tex[k].image.data; for (let i = 0; i < n; i++) for (let q = 0; q < 4; q++) { const o = i * 36 + k * 4 + q; d[i * 4 + q] = half((sets[o] + sets[o + 12]) * s + sets[o + 24] * lampK); } tex[k].needsUpdate = true; }
  }
  function useLight(b) {
    const t = new THREE.DataArrayTexture(b.lm.slice(), b.w, b.h, 3); t.format = THREE.RGBFormat; t.type = THREE.UnsignedInt5999Type; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; U.uLM.value.dispose(); U.uLM.value = t;
    grid = b.grid; sets = new Float32Array(b.probes.length); for (let i = 0; i < sets.length; i++) sets[i] = unhalf(b.probes[i]);
    for (const k of ['uPR', 'uPG', 'uPB']) { U[k].value.dispose(); const v = new THREE.Data3DTexture(new Uint16Array(grid[0] * grid[1] * grid[2] * 4), ...grid); v.format = THREE.RGBAFormat; v.type = THREE.HalfFloatType; v.magFilter = v.minFilter = THREE.LinearFilter; U[k].value = v; }
    aoNow = b.ao; propMeshes.forEach((_, i) => remesh(i)); mixed = -1; applyMix(); envDirty = 3; fresh = 2; api.lightStage = b.stage;
  }

  // the room seen from its middle, for reflections on everything but the floor
  const cubeRT = new THREE.WebGLCubeRenderTarget(room.envRes || 256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); const cubeCam = new THREE.CubeCamera(0.05, 200, cubeRT); cubeCam.position.copy(U.uEnvPos.value); cubeCam.children.forEach(c => c.layers.enable(FLOOR)); U.uEnv.value = null; let envDirty = 1;
  const blank = new THREE.WebGLCubeRenderTarget(4, { type: THREE.HalfFloatType }); U.uEnv.value = U.uGlass.value = blank.texture;
  const glassRT = room.mirror ? new THREE.WebGLCubeRenderTarget(768, { type: THREE.HalfFloatType }) : null; const glassCam = glassRT && new THREE.CubeCamera(0.1, 200, glassRT); if (glassCam) { glassCam.position.copy(U.uGlassPos.value); glassCam.children.forEach(c => c.layers.enable(FLOOR)); }
  function drawGlass() { const e = U.uEye.value.clone(); const r = U.uReflOn.value; U.uGlass.value = blank.texture; U.uGlassOn.value = 0; U.uReflOn.value = 0; U.uEye.value.copy(glassCam.position); glassCam.update(renderer, scene); U.uGlass.value = glassRT.texture; U.uGlassOn.value = 1; U.uEye.value.copy(e); U.uReflOn.value = r; }
  function drawEnv() { const e = U.uEye.value.clone(); const r = U.uReflOn.value; U.uEnv.value = blank.texture; U.uEnvOn.value = 0; U.uReflOn.value = 0; U.uEye.value.copy(cubeCam.position); glass.visible = false; cubeCam.update(renderer, scene); glass.visible = true; U.uEnv.value = cubeRT.texture; U.uEnvOn.value = 1; U.uEye.value.copy(e); U.uReflOn.value = r; envDirty--; }

  // ---------------------------------------------------------------- screen buffers and passes
  const quadCam = new THREE.Camera(); const quadG = new THREE.BufferGeometry(); quadG.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const quad = new THREE.Mesh(quadG); quad.frustumCulled = false; const quadS = new THREE.Scene(); quadS.add(quad);
  const pass = (frag, uniforms, defines = {}) => new THREE.ShaderMaterial({ vertexShader: SH.QUAD_VERT, fragmentShader: frag, uniforms, defines, depthTest: false, depthWrite: false });
  const run = (m, rt) => { quad.material = m; renderer.setRenderTarget(rt); renderer.render(quadS, quadCam); };
  const hf = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const adapt = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, { type: THREE.FloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })); let ad = 0; let fresh = 1; U.uAdapt.value = adapt[0].texture;
  const mBeam = pass(SH.BEAM_FRAG, { ...U, uDepth: { value: null }, uInvVP: { value: new THREE.Matrix4() } }, defs);
  const mDown = pass(SH.DOWN_FRAG, { uSrc: { value: null }, uPx: { value: new THREE.Vector2() }, uFirst: { value: 0 } }); const mUp = pass(SH.UP_FRAG, { uSrc: { value: null }, uBase: { value: null }, uPx: { value: new THREE.Vector2() }, uK: { value: 0.6 } });
  const mAdapt = pass(SH.ADAPT_FRAG, { uSrc: { value: null }, uOld: { value: null }, uDt: { value: 0 }, uFresh: { value: 1 } });
  const mFinal = pass(SH.FINAL_FRAG, { uSrc: { value: null }, uBloom: { value: null }, uBeam: { value: null }, uAdapt: U.uAdapt, uTime: U.uTime, uLens: { value: pref.sway ? 1 : 0.35 }, uAspect: { value: 1 }, uBeamOn: { value: 0 }, uKey: U.uKey, uPx: { value: new THREE.Vector2() }, uDepth: { value: null }, uWB: { value: new THREE.Vector3(...(room.light.wb || [1, 1, 1])) }, uSoft: { value: null }, uFocus: { value: new THREE.Vector2(2, 0) } });
  let main = null; let refl = null; let beam = null; let down = []; let up = []; let q = LEVELS.high; let size = [1, 1];
  const camera = new THREE.PerspectiveCamera(72, 1, 0.04, 260); camera.rotation.order = 'YXZ'; camera.layers.enable(FLOOR); camera.layers.enable(MARKS);
  const mirror = new THREE.PerspectiveCamera(); mirror.rotation.order = 'YXZ'; mirror.layers.set(0);
  function resize() {
    const w = Math.max(2, container.clientWidth); const h = Math.max(2, container.clientHeight); const s = Math.min(Math.max(q.min, Math.min(window.devicePixelRatio || 1, w * h < 450000 ? q.dpr * 1.4 : q.dpr)), Math.sqrt(q.px / (w * h))); const a = Math.max(2, Math.round(w * s)); const b = Math.max(2, Math.round(h * s)); size = [a, b];
    renderer.setSize(a, b, false); camera.aspect = w / h; camera.fov = walkFov(); if (focus?.view) focus.view.fit(camera); camera.updateProjectionMatrix(); for (const t of [main, refl, beam, ...down, ...up]) { t?.depthTexture?.dispose(); t?.dispose(); }
    main = new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, samples: q.msaa, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); main.depthTexture = new THREE.DepthTexture(a, b, THREE.UnsignedIntType);
    refl = q.refl ? new THREE.WebGLRenderTarget(Math.round(a * q.refl), Math.round(b * q.refl), { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }) : null; U.uRefl.value = refl?.texture || null; U.uReflOn.value = refl ? 1 : 0; U.uReflLod.value = 6;
    beam = q.beam ? new THREE.WebGLRenderTarget(a >> 1, b >> 1, hf) : null; down = []; up = []; let x = a; let y = b; for (let i = 0; i < 6; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); down.push(new THREE.WebGLRenderTarget(x, y, hf)); if (i < 5) up.push(new THREE.WebGLRenderTarget(x, y, hf)); }
    U.uPx.value = b / (2 * Math.tan(camera.fov * Math.PI / 360)) ; mFinal.uniforms.uAspect.value = a / b; mFinal.uniforms.uPx.value.set(1 / a, 1 / b); mFinal.uniforms.uBeamOn.value = beam ? 1 : 0; fresh = Math.max(fresh, 1);
  }
  const walkFov = () => (camera.aspect < 1 ? 84 : 70); const lensNow = () => (pref.sway ? 1 : 0.35);
  function setLevel(name) {
    api.level = name; q = LEVELS[name]; defs.TAPS = q.taps; defs.REFL = q.reflN; defs.STEPS = Math.max(1, q.beam);
    scene.traverse(o => { if (o.material?.defines) { const d = o.material.defines; d.TAPS = q.taps; d.REFL = q.reflN; d.STEPS = defs.STEPS; o.material.needsUpdate = true; } }); mBeam.defines.STEPS = defs.STEPS; mBeam.defines.TAPS = q.taps; mBeam.needsUpdate = true;
    setDust(q.dust); if (!shadowRT || shadowRT.width !== q.shadow) drawShadow(q.shadow); resize(); envDirty = Math.max(envDirty, 1);
  }

  // ---------------------------------------------------------------- lifelike people who lie in the room's beds
  const folk = []; const folkOwn = new Set();
  function lodge(f) {
    loadPerson(f.who).then((d) => {
      if (dead) return; const p = dress(d, { U, defs, own: folkOwn, solid: MARKS, thin: MARKS }); const at = f.prop ? room.props.find(q => q.id === f.prop) : f; const i = f.prop ? room.props.indexOf(at) + 1 : 0;
      const bed = new THREE.Group(); bed.position.set(at.x, 0, at.z); bed.rotation.y = at.ry; const hinge = new THREE.Group(); hinge.position.set(...f.hinge); hinge.rotation.x = (f.back - 90) * Math.PI / 180; bed.add(hinge); p.tuck(); const hip = p.node.worldToLocal(p.bones.get('pelvis').o.getWorldPosition(new THREE.Vector3())).y; p.node.position.set(...bedSpot(hip)); hinge.add(p.node); scene.add(bed); bed.updateMatrixWorld(true); p.cover.value = main?.samples ? 1 : 0;
      bedPose(p, f); for (const [e, m] of [['_l', 1], ['_r', -1]]) for (const [j, a] of [['upperarm', BED_ARMS.up], ['lowerarm', BED_ARMS.low], ['hand', BED_ARMS.hand]]) p.turn(j + e, a[0], a[1] * m, a[2] * m); folk.push({ who: f.who, p, bed, i, blink: 2 + Math.random() * 3, mid: new THREE.Vector3(at.x, 0.8, at.z) }); bare.add(i); remesh(i); envDirty = Math.max(envDirty, 1);
    }).catch(() => { /* the simple figure stays */ });
  }
  const ahead = new THREE.Vector3();
  function liveFolk(dt) { for (const f of folk) { f.bed.visible = propMeshes[f.i].visible && !hidden.get(f.i)?.includes('work') && !(focus?.view && focus.view.up.includes(f.who)) && ahead.copy(f.mid).applyMatrix4(camera.matrixWorldInverse).z < 1.6; if (!f.bed.visible) continue; const a = Math.sin(t * 0.33 + f.i); f.p.turn('spine_03', -Math.sin(t * 1.4 + f.i) * 0.6, 0, 0); f.p.turn('neck_01', PILLOW[0], 0, 0); f.p.turn('head', PILLOW[1] + Math.sin(t * 0.5 + f.i), a * 7, 0); f.blink -= dt; if (f.blink < -0.16) f.blink = 2 + Math.random() * 4; f.p.face('blink', f.blink < 0 ? Math.sin(-f.blink / 0.16 * Math.PI) : 0); f.p.face('smile', 0.25); } }

  let puffAt = 0;
  function draw(dt) {
    if (skin) { if (!skin.prepare(focus?.view ? 14 : 5)) { /* still measuring the car */ } if (skin.dirty) { skin.dirty = false; U.uCarTex.value.needsUpdate = true; } }
    if (room.steam?.length && !focus?.view && q.dust && t > puffAt) { puffAt = t + 0.16; for (const s of room.steam) steam.puff(s, [(Math.random() - 0.5) * 0.05, 0.42, (Math.random() - 0.5) * 0.05], { size: 0.07, grow: 0.34, life: 2.6, alpha: 0.13 }); } steam.tick(dt, camera);
    renderer.info.reset(); camera.updateMatrixWorld(); if (folk.length) liveFolk(dt); if (tinted.children.length) for (const m of tinted.children) { const p = m.userData.mid; m.renderOrder = 9 - Math.min(0.9, Math.hypot(p[0] - camera.position.x, p[1] - camera.position.y, p[2] - camera.position.z) * 0.05); }
    U.uEye.value.setFromMatrixPosition(camera.matrixWorld); if (envDirty > 0) { drawEnv(); if (glassCam && envDirty === 0) drawGlass(); } focus?.view?.before();
    if (refl) {
      const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ'); mirror.position.set(camera.position.x, -camera.position.y, camera.position.z); mirror.rotation.set(-e.x, e.y, -e.z, 'YXZ'); mirror.projectionMatrix.copy(camera.projectionMatrix); mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse); mirror.updateMatrixWorld();
      const real = U.uEye.value.clone(); U.uEye.value.copy(mirror.position); U.uRefl.value = null; // a texture cannot be read while it is drawn into
      renderer.setRenderTarget(refl); renderer.clear(); skirt.visible = true; renderer.render(scene, mirror); skirt.visible = false; U.uEye.value.copy(real); U.uRefl.value = refl.texture;
      U.uReflM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
    }
    renderer.setRenderTarget(main); renderer.clear(); renderer.render(scene, camera);
    if (beam) { mBeam.uniforms.uDepth.value = main.depthTexture; mBeam.uniforms.uInvVP.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); run(mBeam, beam); mFinal.uniforms.uBeam.value = beam.texture; }
    mFinal.uniforms.uDepth.value = main.depthTexture; mFinal.uniforms.uSoft.value = down[1].texture;
    let src = main; down.forEach((t, i) => { mDown.uniforms.uSrc.value = src.texture; mDown.uniforms.uPx.value.set(1 / src.width, 1 / src.height); mDown.uniforms.uFirst.value = i ? 0 : 1; run(mDown, t); src = t; });
    for (let i = up.length - 1; i >= 0; i--) { mUp.uniforms.uSrc.value = src.texture; mUp.uniforms.uBase.value = down[i].texture; mUp.uniforms.uPx.value.set(1 / src.width, 1 / src.height); run(mUp, up[i]); src = up[i]; }
    mAdapt.uniforms.uSrc.value = down[3].texture; mAdapt.uniforms.uOld.value = adapt[ad].texture; mAdapt.uniforms.uDt.value = dt; mAdapt.uniforms.uFresh.value = fresh > 0 ? 1 : 0; ad ^= 1; run(mAdapt, adapt[ad]); U.uAdapt.value = adapt[ad].texture; if (fresh) fresh--;
    mFinal.uniforms.uSrc.value = main.texture; mFinal.uniforms.uBloom.value = up[0].texture; run(mFinal, null);
  }

  // ---------------------------------------------------------------- tasks: markers, ring, close-up
  const markMat = (tex, tint, bill) => new THREE.ShaderMaterial({ vertexShader: SH.MARK_VERT, fragmentShader: SH.MARK_FRAG, uniforms: { uAdapt: U.uAdapt, uKey: U.uKey, uMap: { value: tex }, uUseMap: { value: tex ? 1 : 0 }, uTint: { value: new THREE.Vector4(...tint) }, uBill: { value: bill } }, transparent: true, depthWrite: false, depthTest: !bill, side: THREE.DoubleSide });
  const markTex = markerTexture(); const markM = markMat(markTex, [1, 1, 1, 1], 1); const markers = new Map(); const propAt = new Map(room.props.map((p, i) => [p.id, { prop: job.place.props[i], box: p.geo.bounds(), x: p.x, z: p.z }]));
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.64, 64), markMat(null, [1, 0.78, 0.1, 0.75], 0)); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.012; ring.visible = false; ring.layers.set(MARKS); ring.renderOrder = 12; scene.add(ring);
  function setMarkers(ids) { const want = new Set(ids); for (const [id, s] of markers) if (!want.has(id)) { scene.remove(s); markers.delete(id); } for (const id of want) { if (markers.has(id) || !propAt.has(id)) continue; const o = propAt.get(id); const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), markM); s.scale.setScalar(0.27); s.frustumCulled = false; s.renderOrder = 20; s.layers.set(MARKS); s.userData.y = Math.min(o.box[4] + 0.34, H - 0.62); /* above the place, not in front of what stands or hangs there */ s.position.set(o.prop.x, s.userData.y, o.z); scene.add(s); markers.set(id, s); } }

  // ---------------------------------------------------------------- walking with a body camera
  const sp = job.place.spawn || { x: 0, z: 0, rot: 0 }; const player = { x: sp.x, z: sp.z, y: 0, vy: 0 }; const head = new THREE.PerspectiveCamera(); head.rotation.order = 'YXZ'; head.rotation.y = THREE.MathUtils.degToRad(sp.rot || 0);
  const controls = createControls(renderer.domElement, head, { pitchMax: 1.45 }); const sound = createSound();
  const colliders = job.place.props.filter(p => p.type !== 'door' && p.type !== 'whiteboard').map(footprint).concat(room.solids || []);
  let t = 0; let stride = 0; let pace = 0; let breath = 0; let lastStep = 0; let land = 0; let lagY = head.rotation.y; let lagX = 0; let vx = 0; let vz = 0;
  function poseCamera(dt) {
    const k = pref.sway ? 1 : 0; breath += dt * (1.3 + pace * 1.2); const a = stride * Math.PI / 0.72; const w = Math.min(1, pace / 2.4) * k;
    // the camera is strapped to a body: it trails the turn of the head a little, then settles
    const f = 1 - Math.exp(-dt * 26); lagY += (head.rotation.y - lagY) * (k ? f : 1); lagX += (head.rotation.x - lagX) * (k ? f : 1); const turn = THREE.MathUtils.clamp(head.rotation.y - lagY, -0.2, 0.2);
    const side = Math.sin(a) * 0.013 * w; const yaw = lagY; const bobY = (-Math.abs(Math.cos(a)) * 0.026 + 0.013) * w + Math.sin(breath) * 0.0022 * k - land * 0.07;
    camera.position.set(player.x + Math.cos(yaw) * side, EYE + player.y + bobY, player.z - Math.sin(yaw) * side);
    camera.rotation.set(lagX + Math.sin(a * 2 + 0.6) * 0.0035 * w + Math.sin(breath * 0.71) * 0.0013 * k - land * 0.03, lagY + Math.sin(a) * 0.0035 * w + Math.sin(breath * 0.43) * 0.0015 * k, Math.sin(a + 0.4) * 0.0052 * w + turn * 0.10 * k, 'YXZ');
  }
  let focus = null; let activeIds = new Set(); let target = null; let dead = false; let interact = 0;
  function focusOn(id, ms = 750) {
    const o = propAt.get(id); if (!o) return Promise.resolve(); const a = THREE.MathUtils.degToRad(o.prop.rot || 0); const look = new THREE.Vector3(o.x, Math.max(0.8, Math.min(1.5, o.box[4] * 0.6)), o.z); const pos = new THREE.Vector3(o.x + Math.sin(a) * 1.25, look.y + 0.35, o.z + Math.cos(a) * 1.25); pos.x = THREE.MathUtils.clamp(pos.x, -W / 2 + 0.2, W / 2 - 0.2); pos.z = THREE.MathUtils.clamp(pos.z, -D / 2 + 0.2, D / 2 - 0.2);
    const d = new THREE.PerspectiveCamera(); d.position.copy(pos); d.lookAt(look); ring.visible = false;
    return new Promise((resolve) => { focus = { t0: performance.now(), ms, resolve, fromP: camera.position.clone(), fromQ: camera.quaternion.clone(), toP: pos, toQ: d.quaternion.clone(), held: 0 }; });
  }
  function unfocus() { if (!focus || focus.view) return; focus.resolve?.(); focus = null; camera.rotation.order = 'YXZ'; poseCamera(0); }

  /** Opens a task right here in the room: clears the prop, flies the camera in and lets a kit put movable things down. */
  function openTask(id, cfg) {
    const o = propAt.get(id); if (!o || focus) return null; if (back) { camera.position.copy(back.p); camera.quaternion.copy(back.r); camera.fov = back.f; back.res(); back = null; } const at = room.props.findIndex(p => p.id === id); const away = [];
    const view = createTaskView({ THREE, SH, scene, renderer, U, defs, toGeometry, sunDir: SUN_DIR, camera, mirror, size: () => size, msaa: () => main?.samples || 0, inside: (x, z) => Math.abs(x) < W / 2 - 0.12 && Math.abs(z) < D / 2 - 0.12 }, { x: o.x, z: o.z, ry: room.props[at].ry }, cfg);
    room.props.forEach((p, i) => { const b = p.geo.bounds(); const r = Math.min(b[3] - b[0], b[5] - b[2]) / 2; if (i === at) { if (cfg.gone) { propMeshes[i + 1].visible = false; away.push(propMeshes[i + 1]); } if (cfg.clear) { hidden.set(i + 1, ['work']); remesh(i + 1); if (workGlass.has(id)) { workGlass.get(id).visible = false; away.push(workGlass.get(id)); } } } else if (cfg.also?.includes(p.type)) { hidden.set(i + 1, ['work']); remesh(i + 1); } else if (p.type !== 'door' && p.type !== 'whiteboard' && view.inWay(p.x, p.z, r)) { propMeshes[i + 1].visible = false; away.push(propMeshes[i + 1]); } });
    Object.assign(view, { steam, skin, /** heights of the car to be done next, or nothing */ band: (a = 0, b = 0, k = 0) => U.uCarHi.value.set(a, b, k, 0), refresh: () => { envDirty = Math.max(envDirty, 1); }, windows: tinted });
    drawShadow(q.shadow); ring.visible = false; setMarkers([]); target = null; interact = 0;
    focus = { t0: performance.now(), ms: 900, fromP: camera.position.clone(), fromQ: camera.quaternion.clone(), fromF: camera.fov, toP: view.eye, toQ: view.quat, view, dist: view.dist };
    view.ready = new Promise((r) => { focus.resolve = r; });
    view.close = () => new Promise((res) => {
      U.uCarHi.value.set(0, 0, 0, 0); steam.clear(); if (focus?.view !== view) { res(); return; }
      away.forEach((m) => { m.visible = true; }); for (const i of [...hidden.keys()]) { hidden.delete(i); remesh(i); } view.dispose(); const p = camera.position.clone(); const r = camera.quaternion.clone(); const f = camera.fov; focus = null; camera.rotation.order = 'YXZ'; poseCamera(0); drawShadow(q.shadow);
      back = { t0: performance.now(), ms: 650, p, r, f, res }; setMarkers(activeIds);
    });
    return view;
  }
  let back = null; // on the way out of a close-up

  // ---------------------------------------------------------------- frame
  const perf = { n: 0, sum: 0, skip: 30, last: 0 };
  function watchSpeed() { // in auto mode, step down when the device cannot keep up
    const now = performance.now(); const d = now - perf.last; perf.last = now; if (pref.quality !== 'auto' || document.hidden || d > 400) return; if (perf.skip > 0) { perf.skip--; return; } perf.sum += d; perf.n++;
    if (perf.n < 45) return; const avg = perf.sum / perf.n; perf.n = perf.sum = 0; api.frameMs = avg; const down2 = { high: 'mid', mid: 'low' }[api.level]; if (avg > 25 && down2) { setLevel(down2); perf.skip = 30; }
  }
  function stepLamps(dt) {
    const goal = lampOn ? 1 : 0; if (room.warm) { lampK += (goal - lampK) * (1 - Math.exp(-dt * (lampOn ? 3.2 : 7))); if (Math.abs(goal - lampK) < 0.003) lampK = goal; } else if (lampOn && flicker < 1.1) { flicker += dt; const s = flicker; lampK = s < 0.12 ? 0 : s < 0.2 ? 0.55 : s < 0.42 ? 0.06 : s < 0.5 ? 0.75 : s < 0.62 ? 0.25 : Math.min(1, 0.7 + (s - 0.62) * 0.7); } else lampK += (goal - lampK) * (1 - Math.exp(-dt * (lampOn ? 4 : 18))); if (Math.abs(goal - lampK) < 0.003) lampK = goal;
    const dg = lampOn ? room.night ?? 0.1 : 1; const was = dayK; dayK += (dg - dayK) * (1 - Math.exp(-dt * 2.2)); if (Math.abs(dg - dayK) < 0.004) dayK = dg; if (was !== dayK || lampK !== stepLamps.last) { envDirty = Math.max(envDirty, 1); stepLamps.settle = 2; } else if (stepLamps.settle > 0) { stepLamps.settle--; envDirty = Math.max(envDirty, 1); } stepLamps.last = lampK; U.uKey.value = 0.98 * (room.key || 1) * (1 - (room.dim || 0) * (1 - lampK)); applyMix(); if (!room.warm) sound.hum(lampK);
  }
  let wall = performance.now();
  function update(dt) {
    if (dead) return; const now = performance.now(); const real = Math.min(0.1, (now - wall) / 1000); wall = now; t += real; U.uTime.value = t;
    if (focus?.view) {
      const k = Math.min(1, (now - focus.t0) / focus.ms); const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; camera.position.lerpVectors(focus.fromP, focus.toP, e); camera.quaternion.slerpQuaternions(focus.fromQ, focus.toQ, e); camera.fov = focus.fromF + (focus.view.fovNow() - focus.fromF) * e; camera.updateProjectionMatrix(); focus.view.frame(camera, ...size); U.uPx.value = size[1] * focus.view.closer / (2 * Math.tan(camera.fov * Math.PI / 360));
      mFinal.uniforms.uLens.value = lensNow() * (1 - e); mFinal.uniforms.uFocus.value.set(focus.view.dist, 0.9 * e); pace *= Math.exp(-real * 6); vx = vz = 0;
      soft = Math.max(soft, 0.62 * e); focus.view.tick(real, t); stepLamps(real); draw(real); if (k >= 1 && focus.resolve) { focus.resolve(); focus.resolve = null; } watchSpeed(); return;
    }
    if (focus) {
      const k = Math.min(1, (now - focus.t0) / focus.ms); const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; camera.position.lerpVectors(focus.fromP, focus.toP, e); camera.quaternion.slerpQuaternions(focus.fromQ, focus.toQ, e);
      if (focus.held < 4) { stepLamps(real); draw(real); } if (k >= 1) { focus.held++; focus.resolve?.(); focus.resolve = null; } perf.skip = Math.max(perf.skip, 10); perf.last = now; return; // the close-up is covered by the task, so its last picture stays
    }
    soft = soft < 0.01 ? 0 : soft * Math.exp(-real * 4);
    if (controls.enabled && dt > 0) {
      const mv = controls.movement(dt); const f = 1 - Math.exp(-dt * 11); vx += (mv.x / dt - vx) * f; vz += (mv.z / dt - vz) * f; const ox = player.x; const oz = player.z; [player.x, player.z] = collide(player.x + vx * dt, player.z + vz * dt, W, D, colliders);
      const moved = Math.hypot(player.x - ox, player.z - oz); const sp2 = moved / dt; pace += (sp2 - pace) * (1 - Math.exp(-dt * 8)); if (player.y === 0) stride += moved; // steps follow ground really covered, so walking into a wall is silent
      const n = Math.floor(stride / 0.72); if (n !== lastStep) { lastStep = n; sound.step(Math.min(1.5, 0.6 + sp2 * 0.2)); } if (controls.consumeJump() && player.y === 0) player.vy = JUMP_V;
    } else { pace *= Math.exp(-real * 6); vx = vz = 0; }
    if (player.y > 0 || player.vy > 0) { player.vy -= GRAVITY * dt; player.y += player.vy * dt; if (player.y <= 0) { player.y = 0; player.vy = 0; land = 1; sound.step(1.8); } } land *= Math.exp(-real * 9);
    poseCamera(real);
    if (back) { const k = Math.min(1, (now - back.t0) / back.ms); const e = 1 - (1 - k) ** 3; camera.position.lerpVectors(back.p, camera.position.clone(), e); camera.quaternion.slerpQuaternions(back.r, camera.quaternion.clone(), e); camera.fov = back.f + (walkFov() - back.f) * e; camera.updateProjectionMatrix(); mFinal.uniforms.uLens.value = lensNow() * e; mFinal.uniforms.uFocus.value.y = 0; if (k >= 1) { const r = back.res; back = null; resize(); r(); } }
    stepLamps(real); for (const s of markers.values()) s.position.y = s.userData.y + Math.sin(t * 2.4) * 0.035;
    target = pickTarget(job.place.props, activeIds, player.x, player.z, head.rotation.y); if (target) { const p = propAt.get(target).prop; const f = footprint(p); ring.position.set(p.x, 0.012, p.z); ring.scale.setScalar(Math.max(f.maxX - f.minX, f.maxZ - f.minZ) / 1.2 + 0.28); ring.visible = p.type !== 'washcar'; /* a ring as long as a car would only be in the way */ } else ring.visible = false;
    { const dx = room.sw.x - player.x; const dz = room.sw.z - player.z; const l = Math.hypot(dx, dz); const facing = (-Math.sin(head.rotation.y) * dx - Math.cos(head.rotation.y) * dz) / (l || 1); interact = l > 1.6 || facing < 0.55 ? 0 : facing > 0.955 ? 2 : 1; if (interact === 2) ring.visible = false; }
    draw(real); watchSpeed();
  }

  const api = {
    update, controls, level: 'high', frameMs: 0, lightStage: '', real: true,
    /** Tasks waiting in the room; while a task is being done their marks stay away. */
    setActiveProps(ids) { activeIds = new Set(ids); if (!focus?.view) setMarkers(ids); }, getTarget: () => target, focusOn, unfocus, openTask,
    /** id of the first prop of this kind, for tasks that use two places */
    propOf: type => job.place.props.find(p => p.type === type)?.id,
    getPlayer: () => ({ x: player.x, z: player.z, y: player.y, yaw: head.rotation.y }), propLabel: id => propAt.get(id)?.prop.label || '',
    /** Something to press that is not a task: the light switch. `first` = looked at squarely, so it comes before a task nearby. */
    getInteract: () => (interact ? { first: interact === 2, label: lampOn ? '불 끄기' : '불 켜기', act: () => api.toggleLamps() } : null),
    toggleLamps(v = !lampOn) { lampOn = v; flicker = 0; sound.click(v); }, lampsOn: () => lampOn,
    /** The state of the car, for the tasks and for testing. */ skin,
    settings: {
      get: () => ({ ...pref, level: api.level }), levels: [['auto', '자동'], ['high', '높음'], ['mid', '보통'], ['low', '가벼움']],
      set(k, v) { pref[k] = v; try { localStorage.setItem(PREF, JSON.stringify({ quality: pref.quality, sway: pref.sway })); } catch { /* private mode */ } if (k === 'quality') { setLevel(v === 'auto' ? startLevel() : v); perf.skip = 30; perf.n = perf.sum = 0; } else mFinal.uniforms.uLens.value = lensNow(); },
    },
    debug: { renderer, camera, head, player, U, room, get size() { return size; }, get fps() { return perf; }, drawEnv: () => { envDirty = 2; } },
    dispose() { dead = true; stop.now = true; focus?.view?.dispose(); ro.disconnect(); controls.dispose(); sound.dispose(); for (const o of folkOwn) o.dispose(); scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); for (const x of [main, refl, beam, ...down, ...up, ...adapt, shadowRT, cubeRT, glassRT, blank, atlas, noise, markTex, U.uCarTex.value, U.uLM.value, U.uPR.value, U.uPG.value, U.uPB.value]) { x?.depthTexture?.dispose(); x?.dispose?.(); } renderer.dispose(); renderer.forceContextLoss?.(); renderer.domElement.remove(); },
  };
  const startLevel = () => (isTouch() ? 'mid' : 'high'); const stop = { now: false };
  applyMix(); setLevel(pref.quality === 'auto' ? startLevel() : pref.quality); const ro = new ResizeObserver(() => { if (!dead) resize(); }); ro.observe(container); poseCamera(0);
  (room.folk || []).forEach(lodge);
  loadLight(job.place, (b, stage) => { if (!dead) { useLight(b); api.lightStage = stage; } }, stop).catch(e => console.error('빛 계산 실패', e));
  return api;
}
