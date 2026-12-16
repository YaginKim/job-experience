// The sheltered-workshop building, described in code from the place in content.json.
// Everything here is plain data (no three.js), shared by the renderer and the light baker.
import { Geo, MAT, surf, hex } from './geo.js';
import { S, buildRealProp } from './workshop-props.js';
import { sheet } from './atlas-layout.js';

export const H = 3.8;            // eaves height
export const VERSION = 9;        // raise when the model or the light changes, so old bakes are not used
const RIB = 0.018;

// Late afternoon: a low sun to the south-west.
const EL = 14.5 * Math.PI / 180; const AZ = 40 * Math.PI / 180;
export const SUN_DIR = [-Math.cos(EL) * Math.cos(AZ), Math.sin(EL), Math.cos(EL) * Math.sin(AZ)];
export const SUN_E = [15.5, 10.6, 5.9];      // irradiance facing the sun
export const LAMP_L = [15, 14.3, 12.6];      // radiance of a batten's diffuser
export const GLASS = 0.86;

/** Sky seen from the windows: used by the light baker; the GLSL twin is in shaders.js. */
const SKY = { h: [1.75, 1.42, 1.05], z: [0.42, 0.68, 1.15], g: [0.62, 0.5, 0.36] }; // horizon, zenith, ground
export function skyRadiance(x, y, z, out, sun = SUN_DIR, sky = SKY) {
  const s = Math.max(0, x * sun[0] + y * sun[1] + z * sun[2]);
  if (y < 0) { out[0] = sky.g[0]; out[1] = sky.g[1]; out[2] = sky.g[2]; return out; }
  const t = Math.min(1, y * 1.7) ** 0.6; const g = s ** 6 * 1.5 + s ** 64 * 5;
  out[0] = sky.h[0] * (1 - t) + sky.z[0] * t + g; out[1] = sky.h[1] * (1 - t) + sky.z[1] * t + g * 0.72; out[2] = sky.h[2] * (1 - t) + sky.z[2] * t + g * 0.4;
  return out;
}

/** Layout key: a bake belongs to exactly one arrangement of the room. */
export const layoutKey = place => placeKey(place, VERSION);
export function placeKey(place, version) {
  const s = JSON.stringify([version, place.width, place.depth, place.floor, place.wall, place.props.map(p => [p.type, +p.x.toFixed(2), +p.z.toFixed(2), p.rot])]);
  let a = 0x811c9dc5; let b = 0x9e3779b9;
  for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 0x01000193); b = Math.imul(b ^ s.charCodeAt(i), 0x85ebca6b); b ^= b >>> 13; }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}

export function walls(W, D) {
  return [
    { id: 'n', o: [-W / 2, 0, -D / 2], e: [1, 0, 0], n: [0, 0, 1], ry: 0, L: W, open: [] },
    { id: 's', o: [W / 2, 0, D / 2], e: [-1, 0, 0], n: [0, 0, -1], ry: Math.PI, L: W, open: [] },
    { id: 'w', o: [-W / 2, 0, D / 2], e: [0, 0, -1], n: [1, 0, 0], ry: Math.PI / 2, L: D, open: [] },
    { id: 'e', o: [W / 2, 0, -D / 2], e: [0, 0, 1], n: [-1, 0, 0], ry: -Math.PI / 2, L: D, open: [] },
  ];
}

/** Wall sheet with its openings cut out, optionally with real ribs. */
export function wallSheet(g, w, s, ribbed, H = 3.8) {
  const cuts = new Set([0, w.L]);
  for (const o of w.open) { cuts.add(o.u0); cuts.add(o.u1); }
  const pt = []; // [u, depth]
  if (ribbed) for (let u = 0; u < w.L; u += 0.25) for (const [du, z] of [[0, 0], [0.15, 0], [0.172, -RIB], [0.228, -RIB]]) if (u + du < w.L) pt.push([u + du, z]);
  const depth = (u) => { if (!ribbed) return 0; const q = ((u % 0.25) + 0.25) % 0.25; return q < 0.15 ? 0 : q < 0.172 ? -RIB * (q - 0.15) / 0.022 : q < 0.228 ? -RIB : -RIB * (0.25 - q) / 0.022; };
  for (const c of cuts) pt.push([c, depth(c - 1e-6)]);
  pt.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < pt.length - 1; i++) {
    const [a, za] = pt[i]; const [b, zb] = pt[i + 1]; if (b - a < 1e-5) continue;
    const mid = (a + b) / 2; let spans = [[0, H]];
    for (const o of w.open) if (mid > o.u0 && mid < o.u1) spans = spans.flatMap(([p, q]) => [[p, Math.min(q, o.v0)], [Math.max(p, o.v1), q]].filter(([x, y]) => y - x > 1e-4));
    for (const [p, q] of spans) g.patch([a, p, za], [b - a, 0, zb - za], [0, q - p, 0], s, { max: ribbed ? 1.3 : 99 });
  }
}

export function windowUnit(g, o, sill = true) {
  const w = o.u1 - o.u0; const h = o.v1 - o.v0; const x = (o.u0 + o.u1) / 2; const f = S.white; const t = 0.05;
  g.at(x, o.v0, 0, () => {
    // reveal + outer frame
    for (const s of [-1, 1]) { g.box(t, h, 0.15, s * (w / 2 - t / 2), 0, -0.055, f); g.box(0.055, h + 0.11, 0.014, s * (w / 2 + 0.02), -0.055, 0.007, f); }
    g.box(w - 2 * t, t, 0.15, 0, 0, -0.055, f); g.box(w - 2 * t, t, 0.15, 0, h - t, -0.055, f); g.box(w + 0.095, 0.055, 0.014, 0, h - 0.005, 0.007, f); g.box(w + 0.095, 0.055, 0.014, 0, -0.05, 0.007, f);
    // two sliding sashes on separate tracks, with a latch
    const sw = (w - 2 * t) / 2 + 0.025; const r = 0.042;
    for (const s of [-1, 1]) g.at(s * (sw / 2 - 0.025), t, s < 0 ? -0.035 : -0.075, () => {
      for (const q of [-1, 1]) g.box(r, h - 2 * t, 0.03, q * (sw / 2 - r / 2), 0, 0, f);
      g.box(sw - 2 * r, r, 0.03, 0, 0, 0, f); g.box(sw - 2 * r, r, 0.03, 0, h - 2 * t - r, 0, f);
      for (const q of [-1, 1]) g.box(0.006, h - 2 * t - 2 * r, 0.006, q * (sw / 2 - r - 0.0045), r, 0.008, S.black, { bev: 0 });
    });
    g.box(0.018, 0.07, 0.02, 0.0, h * 0.42, -0.01, S.steel);
    if (sill) g.box(w + 0.12, 0.022, 0.13, 0, -0.06, 0.05, f);
  });
}

/** Two-tube batten hung on rods, along local X. */
function batten(g, x, y, z) {
  g.at(x, y, z, () => {
    g.box(1.24, 0.045, 0.09, 0, 0.03, 0, S.white); g.box(1.24, 0.012, 0.2, 0, 0.026, 0, S.white, { bev: 0.003 });
    for (const s of [-1, 1]) {
      g.at(-0.59, 0.005, s * 0.055, () => g.cyl(0.014, 1.18, 0, 0, 0, surf('#fff6e4', 0.5, 0, MAT.LAMP), { seg: 10 }), 0, 0, -Math.PI / 2);
      for (const q of [-1, 1]) g.box(0.03, 0.045, 0.034, q * 0.605, -0.012, s * 0.055, S.white);
      g.rod([s * 0.5, 0.07, 0], [s * 0.5, H - y, 0], 0.004, S.steel, { seg: 6, caps: false });
    }
  });
}

function column(g, x, z, ry) { // H-section steel post
  g.at(x, 0, z, () => { g.box(0.15, H, 0.01, 0, 0, 0.07, S.grey); g.box(0.15, H, 0.01, 0, 0, -0.07, S.grey); g.box(0.008, H, 0.13, 0, 0, 0, S.grey); g.box(0.24, 0.016, 0.22, 0, 0, 0, S.grey); for (const a of [-1, 1]) for (const b of [-1, 1]) g.cyl(0.011, 0.018, a * 0.095, 0.016, b * 0.085, S.steel, { seg: 6 }); }, ry);
}

export function propOutline(type, size, rot) {
  const r = ((rot % 360) + 360) % 360; const swap = (r > 45 && r < 135) || (r > 225 && r < 315);
  return swap ? [size[1], size[0]] : size;
}

/** Describes the whole room. sizeOf(type) gives a prop's [width, depth]. */
export function describe(place, sizeOf = () => [0.8, 0.6]) {
  const W = place.width; const D = place.depth; const ws = walls(W, D); const [wn, wsouth, ww, we] = ws;
  const deg = Math.PI / 180;
  const wallSurf = surf(place.wall, 0.42, 0, MAT.WALL); const floorSurf = surf(place.floor, 0.3, 0, MAT.FLOOR); const ceilSurf = surf('#d9d7cc', 0.5, 0, MAT.CEIL);

  // ---- openings: tall windows to the west, high ones to the north
  const nW = Math.max(2, Math.round(D / 2.5)); const step = D / nW;
  for (let i = 0; i < nW; i++) { const c = step * (i + 0.5); ww.open.push({ u0: c - 0.78, u1: c + 0.78, v0: 0.92, v1: 2.74 }); }
  const nN = Math.max(1, Math.round(W / 3.5)); const stepN = W / nN;
  for (let i = 0; i < nN; i++) { const c = stepN * (i + 0.5); wn.open.push({ u0: c - 0.75, u1: c + 0.75, v0: 2.5, v1: 3.2, high: true }); }
  const shutter = { u0: D * 0.12, u1: D * 0.12 + Math.min(3, D * 0.34), v0: 0, v1: 2.75 };
  const shutterBlocked = place.props.some(p => p.x > W / 2 - 1.1 && p.z + D / 2 > shutter.u0 - 0.3 && p.z + D / 2 < shutter.u1 + 0.3);

  const charts = []; const shell = []; const flat = new Geo();
  const toWorld = (w, g) => { const o = new Geo(); return o.add(g, w.o[0], 0, w.o[2], w.ry); };
  const chart = (id, o, e1, e2, n, res) => { charts.push({ id, o, e1, e2, n, res }); return charts.length - 1; };
  const f = new Geo(); f.patch([-W / 2 - 0.04, 0, D / 2 + 0.04], [W + 0.08, 0, 0], [0, 0, -D - 0.08], floorSurf, { max: 1 });
  shell.push({ chart: chart('floor', [-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], [0, 1, 0], 16), geo: f });
  // roof sheet: shallow trapezoid ribs running along Z, seen between the purlins
  const c = new Geo();
  for (let x = -W / 2; x < W / 2 - 1e-6; x += 0.25) {
    const pr = [[0, 0], [0.11, 0], [0.135, 0.03], [0.225, 0.03], [0.25, 0]];
    for (let i = 0; i < 4; i++) c.patch([x + pr[i][0], H + pr[i][1], -D / 2], [pr[i + 1][0] - pr[i][0], pr[i + 1][1] - pr[i][1], 0], [0, 0, D], ceilSurf, { max: 2 });
  }
  shell.push({ chart: chart('ceil', [-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], [0, -1, 0], 8), geo: c });
  flat.patch([-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], floorSurf, { max: 99 }); flat.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 99 });
  for (const w of ws) {
    const g = new Geo(); wallSheet(g, w, wallSurf, true);
    shell.push({ chart: chart(w.id, w.o, w.e.map(v => v * w.L), [0, H, 0], w.n, 16), geo: toWorld(w, g) });
    const q = new Geo(); wallSheet(q, w, wallSurf, false); flat.add(toWorld(w, q));
  }

  // ---- fixed parts of the building
  const st = new Geo(); const onWall = (w, fn) => { const g = new Geo(); fn(g); st.add(g, w.o[0], 0, w.o[2], w.ry); };
  for (const w of ws) onWall(w, g => {
    for (const o of w.open) windowUnit(g, o, !o.high);
    let x = 0; const gaps = w.id === 'e' && !shutterBlocked ? [shutter] : [];
    for (const q of [...gaps, { u0: w.L, u1: w.L }]) { if (q.u0 - x > 0.05) g.box(q.u0 - x, 0.11, 0.014, (x + q.u0) / 2, 0, 0.007, S.grey); x = q.u1; }
    g.box(w.L, 0.09, 0.05, w.L / 2, H - 0.055, 0.025, S.white); // closes the gap under the roof ribs
  });
  const nc = Math.max(2, Math.round(W / 3.5)); const xs = []; for (let i = 0; i <= nc; i++) xs.push(-W / 2 + 0.1 + (W - 0.2) * i / nc);
  const door = place.props.find(p => p.type === 'door');
  for (const x of xs) {
    for (const z of [-D / 2 + 0.09, D / 2 - 0.09]) {
      const hit = place.props.some(p => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); return Math.abs(p.x - x) < a / 2 + 0.12 && Math.abs(p.z - z) < b / 2 + 0.1; });
      if (!hit) column(st, x, z, 0);
    }
    st.box(0.12, 0.012, D - 0.1, x, H - 0.28, 0, S.grey); st.box(0.12, 0.012, D - 0.1, x, H - 0.052, 0, S.grey); st.box(0.008, 0.22, D - 0.1, x, H - 0.27, 0, S.grey); // I-beam
  }
  for (let z = -D / 2 + 0.6; z < D / 2; z += 1.1) st.box(W, 0.035, 0.05, 0, H - 0.037, z, S.steel, { max: 2 });

  // lights
  const nx = Math.max(2, Math.round(W / 3.5)); const nz = Math.max(2, Math.round(D / 4)); const lamps = [];
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
    const x = -W / 2 + W * (i + 0.5) / nx; const z = -D / 2 + D * (k + 0.5) / nz; batten(st, x, 3.05, z);
    lamps.push({ o: [x - 0.59, 3.02, z - 0.075], e1: [1.18, 0, 0], e2: [0, 0, 0.15], n: [0, -1, 0], area: 1.18 * 0.15 });
  }
  // conduit feeding the lights, and the main duct
  for (let k = 0; k < nz; k++) { const z = -D / 2 + D * (k + 0.5) / nz; st.rod([-W / 2, H - 0.33, z + 0.12], [W / 2, H - 0.33, z + 0.12], 0.011, S.steel, { seg: 8, caps: false }); }
  const dz = -D / 2 + 1.35; st.at(-W / 2 + 0.4, 3.33, dz, () => st.cyl(0.14, W - 2.4, 0, 0, 0, S.steel, { seg: 24 }), 0, 0, -Math.PI / 2);
  for (let x = -W / 2 + 1; x < W / 2 - 2; x += 0.9) st.at(x, 3.33, dz, () => st.lathe([[0.141, 0], [0.147, 0.004], [0.147, 0.02], [0.141, 0.024]], 0, 0, 0, S.steel, { seg: 24 }), 0, 0, -Math.PI / 2);
  for (const p of place.props) if (p.type === 'workbench' && Math.abs(p.z - dz) < 1.6) { // flexible extract arm over the bench
    const x = p.x + 0.55; st.tube([[x, 3.22, dz], [x, 2.9, dz + 0.02], [x - 0.08, 2.5, dz - 0.2], [x - 0.15, 2.2, dz - 0.3]], 0.055, surf('#c9ced0', 0.35), { seg: 14, steps: 12, rib: 0.006 });
    st.lathe([[0.13, 0], [0.06, 0.12], [0.056, 0.2]], x - 0.15, 2.02, dz - 0.3, S.steel, { seg: 22 }); st.lathe([[0.058, 0.12], [0.127, 0]].reverse().map(([r, y]) => [r, y + 0.001]), x - 0.15, 2.02, dz - 0.3, S.steel, { seg: 22 });
  }
  // roller shutter (closed) in the east wall
  if (!shutterBlocked) onWall(we, g => {
    const w = shutter.u1 - shutter.u0; const x = (shutter.u0 + shutter.u1) / 2; const sl = surf('#bfc3c2', 0.38, 0.0);
    for (let y = 0.07; y < shutter.v1 - 0.02; y += 0.09) { g.box(w, 0.078, 0.02, x, y, 0.02, sl, { bev: 0.009, max: 0.6 }); }
    g.box(w, 0.07, 0.04, x, 0, 0.025, S.grey); for (const s of [-1, 1]) g.box(0.09, shutter.v1 + 0.05, 0.09, x + s * (w / 2 + 0.03), 0, 0.045, S.grey);
    g.box(w + 0.3, 0.36, 0.34, x, shutter.v1, 0.17, S.ivory, { bev: 0.01 }); g.box(0.1, 0.16, 0.06, x + w / 2 + 0.28, 1.2, 0.03, S.ivory);
    for (let i = 0; i < 3; i++) g.at(x + w / 2 + 0.28, 1.235 + i * 0.045, 0.06, () => g.cyl(0.014, 0.008, 0, 0, 0, [S.red, S.black, S.band][i], { seg: 12 }), 0, Math.PI / 2);
    g.tube([[x + w / 2 + 0.28, 1.36, 0.03], [x + w / 2 + 0.28, 2.4, 0.02], [x + w / 2 + 0.2, 2.85, 0.05]], 0.009, S.grey, { seg: 6 });
  });

  // switch plate: next to the door when there is one
  let sw;
  { const p = door || { x: 0, z: D / 2, rot: 180 }; const a = p.rot * deg; const lx = door ? -0.82 : 0; // local left of the door as you face it
    const wz = Math.abs(p.z) > D / 2 - 0.6; const px = p.x + Math.cos(a) * lx; const pz = p.z - Math.sin(a) * lx;
    sw = { x: wz ? px : Math.sign(p.x || 1) * -1 * (-W / 2), y: 1.22, z: wz ? Math.sign(p.z) * D / 2 : pz, ry: wz ? (p.z > 0 ? Math.PI : 0) : (p.x > 0 ? -Math.PI / 2 : Math.PI / 2) };
    if (!wz) sw.x = Math.sign(p.x) * W / 2;
    st.at(sw.x, sw.y, sw.z, () => { st.box(0.12, 0.12, 0.02, 0, -0.06, 0.01, S.white, { bev: 0.005 }); st.box(0.045, 0.004, 0.004, 0, -0.045, 0.022, surf('#3fbf62', 0.4, 0, GLOWT), { bev: 0 }); st.box(0.022, H - 0.4 - sw.y - 0.07, 0.016, 0, 0.065, 0.008, S.white); st.print(0.2, 0.05, 0, 0.1, 0.021, sheet('bins', 0, 0, 1, 1 / 6)); }, sw.ry);
  }
  // wall furniture, only where no prop or opening is in the way
  const free = (w, u, half) => !place.props.some(p => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); const d = (p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]; const c0 = (p.x - w.o[0]) * w.e[0] + (p.z - w.o[2]) * w.e[2]; return d < 0.9 && Math.abs(c0 - u) < half + (w.e[0] ? a : b) / 2 + 0.05; })
    && Math.abs((sw.x - w.o[0]) * w.n[0] + (sw.z - w.o[2]) * w.n[2]) + Math.abs((sw.x - w.o[0]) * w.e[0] + (sw.z - w.o[2]) * w.e[2] - u) > half + 0.2;
  const put = (w, list, half, fn) => { for (const u of list) if (free(w, u * w.L, half)) { onWall(w, g => g.at(u * w.L, 0, 0, () => fn(g))); return; } };
  onWall(wn, g => { const u = W * 0.565; g.at(u, 2.12, 0.02, () => { g.at(0, 0, -0.015, () => g.lathe([[0, 0], [0.17, 0], [0.178, 0.02], [0.17, 0.035], [0.16, 0.03], [0, 0.03]], 0, 0, 0, S.black, { seg: 36 }), 0, Math.PI / 2); g.print(0.315, 0.315, 0, 0, 0.0165, sheet('clock'), 0.35); }); });
  put(wsouth, [0.571, 0.12, 0.3, 0.9, 0.62], 0.2, g => { // extinguisher, kept clear of the loading spot
    g.at(0, 0.02, 0.16, () => { g.lathe([[0, 0], [0.075, 0], [0.08, 0.015], [0.08, 0.36], [0.06, 0.42], [0.022, 0.45], [0.022, 0.49], [0, 0.49]], 0, 0, 0, S.red, { sharp: false, seg: 24 }); g.box(0.03, 0.03, 0.12, 0, 0.5, 0.03, S.black); g.tube([[0, 0.48, 0.02], [0.09, 0.46, 0.03], [0.1, 0.3, 0.02], [0.095, 0.12, 0.01]], 0.009, S.black, { seg: 8 }); }); g.print(0.18, 0.24, 0, 1.1, 0.004, sheet('extinguisher'), 0.5);
  });
  put(we, [0.06, 0.95, 0.5, 0.6], 0.3, g => { // distribution board
    g.box(0.5, 0.7, 0.16, 0, 1.2, 0.08, S.ivory, { bev: 0.008 }); g.box(0.46, 0.66, 0.008, 0, 1.22, 0.163, S.ivory); g.print(0.13, 0.13, -0.05, 1.68, 0.1685, sheet('electric'), 0.5); g.box(0.02, 0.09, 0.02, 0.19, 1.5, 0.175, S.chrome);
    for (const q of [-0.12, 0, 0.12]) g.rod([q, 1.9, 0.06], [q, H - 0.05, 0.06], 0.014, S.steel, { seg: 8, caps: false });
  });
  put(we, [0.62, 0.8, 0.5, 0.9], 0.35, g => { g.print(0.56, 0.8, 0, 2.05, 0.004, sheet('poster'), 0.45); });
  put(wsouth, [0.78, 0.22, 0.5], 0.25, g => { g.print(0.3, 0.39, 0, 1.6, 0.004, sheet('calendar'), 0.7); });
  for (const u of [0.28, 0.72]) onWall(wsouth, g => { // wall fans, high up
    g.at(u * W, 2.75, 0, () => { g.box(0.14, 0.2, 0.05, 0, -0.1, 0.025, S.grey); g.rod([0, 0, 0.04], [0, 0.02, 0.22], 0.018, S.grey); g.at(0, 0.02, 0.28, () => { for (const z of [-0.05, 0.08]) g.ring(0.23, 0.005, 0, 0, z, S.steel, { seg: 36, side: 5 }); g.at(0, 0, -0.08, () => g.cyl(0.05, 0.12, 0, 0, 0, S.grey, { seg: 18 }), 0, Math.PI / 2);
      for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832; g.rod([Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0.08], [Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0.12], 0.0018, S.steel, { seg: 4, caps: false }); }
      for (let i = 0; i < 4; i++) g.at(0, 0, 0.03, () => g.at(0.12, 0, 0, () => g.box(0.15, 0.1, 0.004, 0, -0.05, 0, S.grey, { bev: 0.001 }), 0, 0.5), 0, 0, i * Math.PI / 2); }, 0, 0.3); });
  });

  // ---- props
  const cache = new Map();
  const props = place.props.map(p => {
    if (!cache.has(p.type)) cache.set(p.type, buildRealProp(p.type, sizeOf(p.type)));
    let { x, z } = p;
    if (p.type === 'door' || p.type === 'whiteboard') { // sit flush with the wall
      if (Math.abs(z) > D / 2 - 0.4) z = Math.sign(z) * (D / 2 - 0.045); else if (Math.abs(x) > W / 2 - 0.4) x = Math.sign(x) * (W / 2 - 0.045);
    }
    return { id: p.id, type: p.type, x, z, ry: p.rot * deg, geo: cache.get(p.type) };
  });

  // yellow lines on the floor: goods area and the conveyor's keep-clear strip
  const lines = [];
  for (const p of place.props) if (p.type === 'pallet' || p.type === 'conveyor') {
    const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); const m = p.type === 'pallet' ? 0.28 : 0.55;
    lines.push([Math.max(-W / 2 + 0.2, p.x - a / 2 - m), Math.max(-D / 2 + 0.2, p.z - b / 2 - m), Math.min(W / 2 - 0.2, p.x + a / 2 + m), Math.min(D / 2 - 0.2, p.z + b / 2 + m)]);
  }

  // window panes: light portals for the baker, glass for the renderer
  const windows = [];
  for (const w of ws) for (const o of w.open) windows.push({
    o: [w.o[0] + w.e[0] * (o.u0 + 0.05) - w.n[0] * 0.055, o.v0 + 0.05, w.o[2] + w.e[2] * (o.u0 + 0.05) - w.n[2] * 0.055],
    e1: w.e.map(v => v * (o.u1 - o.u0 - 0.1)), e2: [0, o.v1 - o.v0 - 0.1, 0], n: w.n, area: (o.u1 - o.u0 - 0.1) * (o.v1 - o.v0 - 0.1),
  });
  return { W, D, H, charts, shell, flat, statics: st, props, windows, lamps, sw, lines, floorColor: hex(place.floor), light: { sunDir: SUN_DIR, sunE: SUN_E, lampL: LAMP_L, glow: LAMP_L, glass: GLASS } };
}
const GLOWT = MAT.GLOW;

/** Packs the lightmap charts into one page. */
export function packCharts(charts) {
  const width = 512; let x = 0; let y = 0; let row = 0;
  for (const c of charts) {
    c.w = Math.max(4, Math.round(Math.hypot(...c.e1) * c.res)); c.h = Math.max(4, Math.round(Math.hypot(...c.e2) * c.res));
    if (x + c.w > width) { x = 0; y += row + 2; row = 0; }
    c.x = x; c.y = y; x += c.w + 2; row = Math.max(row, c.h);
  }
  return { width, height: Math.ceil((y + row) / 4) * 4 };
}

/** Lightmap uv of a world point on a chart (texel centres reach the chart's edges). */
export function chartUV(c, page, px, py, pz) {
  const d = [px - c.o[0], py - c.o[1], pz - c.o[2]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const s = Math.max(0, Math.min(1, dot(d, c.e1) / dot(c.e1, c.e1))); const t = Math.max(0, Math.min(1, dot(d, c.e2) / dot(c.e2, c.e2)));
  return [(c.x + 0.5 + s * (c.w - 1)) / page.width, (c.y + 0.5 + t * (c.h - 1)) / page.height];
}
