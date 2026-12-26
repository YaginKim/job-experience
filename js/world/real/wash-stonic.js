// The white car in the next bay: a 2017 Kia Stonic, built from curves at real size (metres): 4.14 long, 1.76 wide, 1.506 high with
// its rails, wheelbase 2.58, front overhang 0.83. Proportions were read off photographs. White all over, as the teacher asked;
// only the bare plastic round the wheels and sills is dark, as on the real car. A beginner's sticker lies on the bonnet just above the badge.
// Built like the car that is washed (wash-car.js): the front faces +Z, the driver sits on the +X side, the origin is on the floor.
import { Geo, MAT, surf } from './geo.js';
import { wsheet } from './wash-layout.js';
import { C, lay, span, curve, cabin, mirrorCap } from './wash-car.js';

const PI = Math.PI; const HALF = PI / 2; const PRINT = { c: [0.6, 0.58, 0.52], r: 0.3, m: 0, t: MAT.PRINT };
export const STONIC = { L: 4.14, W: 1.76, H: 1.506, r: 0.329, zf: 1.24, zr: -1.34, wx: 0.757, arch: 0.372, door: [-0.325, 0.775] };
const CAR = STONIC; const WHITE = C.white; const FACE = surf('#c9cdd0', 0.22, 0.6, MAT.CAR); const SHADE = surf('#b4b9ba', 0.3, 0, MAT.CAR);

// ---------------------------------------------------------------- the shell
const wide = curve([[0.16, 0.77], [0.26, 0.832], [0.42, 0.856], [0.6, 0.866], [0.76, 0.874], [0.86, 0.874], [0.93, 0.862], [1.0, 0.846], [1.16, 0.818]]);
const nose = curve([[0.16, 1.9], [0.24, 2.0], [0.34, 2.055], [0.48, 2.07], [0.6, 2.062], [0.7, 2.04], [0.79, 1.995], [0.87, 1.93], [0.98, 1.84]]);
const tail = curve([[0.2, 1.87], [0.32, 2.0], [0.45, 2.058], [0.6, 2.07], [0.68, 2.035], [0.85, 2.02], [1.0, 1.995], [1.16, 1.965]]);
const top = curve([[-2.05, 1.158], [-1.6, 1.148], [-1.2, 1.112], [-0.75, 1.066], [-0.32, 1.03], [0.4, 0.99], [0.95, 0.982], [1.3, 0.958], [1.6, 0.914], [1.8, 0.868], [1.93, 0.826], [2.02, 0.8]]);
const NF = 4.4; const NR = 5; const pw = (v, n) => Math.sign(v) * Math.abs(v) ** (2 / n); const bell = (v, c, w) => Math.exp(-(((v - c) / w) ** 2));
function shellAt(t, y) {
  const c = Math.cos(t); const s = Math.sin(t); const n = c > 0 ? NF : NR; const z = pw(c, n) * (c > 0 ? nose(y) : tail(y)); let w = wide(y) * (1 - 0.04 * (z / 2.07) ** 2 - 0.03 * (z / 2.07) ** 6);
  for (const q of [CAR.zf, CAR.zr]) w += 0.022 * Math.exp(-(((z - q) / 0.45) ** 4)) * Math.exp(-(((y - 0.62) / 0.26) ** 4)); // the wings stand out over the wheels
  if (z < 0.82 && z > -1.0) { const k = Math.min(1, (0.82 - z) * 5, (z + 1) * 5); w += k * (0.007 * bell(y, 0.86, 0.045) - 0.02 * bell(y, 0.5, 0.12)); } // one crease along the handles, the doors drawn in low down
  return [pw(s, n) * w, y, z];
}
const zOf = (t, y = 0.4) => shellAt(t, y)[2];
const angleAt = (z, y = 0.6) => { let a = 0; let b = PI; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (zOf(m, y) > z) a = m; else b = m; } return (a + b) / 2; };
const topY = t => top(zOf(t, 0.75));
function footY(t) { const at = z => { let h = 0.21; for (const q of [CAR.zf, CAR.zr]) { const d = Math.abs(z - q); if (d < CAR.arch) h = Math.max(h, CAR.r + Math.sqrt(CAR.arch ** 2 - d * d)); } return h; }; if (Math.abs(Math.sin(t)) < 0.6) return at(9); for (let y = 0.76; y > 0.21; y -= 0.004) { const h = at(zOf(t, y)); if (h > y) return h; } return 0.21; /* from above: where the panel first meets the wheel arch */ }
const edge = (t, inset = 0) => { const y = topY(t); const p = shellAt(t, y); const l = Math.hypot(p[0], p[2]) || 1; return [p[0] - p[0] / l * inset, y, p[2] - p[2] / l * inset]; };
const angles = (() => { // samples around half the car, close together at the wheel arches
  const zs = []; for (let z = 1.92; z > -1.92; z -= 0.08) zs.push(z); for (const q of [CAR.zf, CAR.zr]) for (const k of [1.004, 0.9995, 0.99, 0.965, 0.92, 0.85, 0.76, 0.64, 0.5, 0.34, 0.17, 0, -0.17, -0.34, -0.5, -0.64, -0.76, -0.85, -0.92, -0.965, -0.99, -0.9995, -1.004]) zs.push(q + k * CAR.arch); zs.push(...CAR.door);
  const a = zs.map(z => angleAt(z, 0.45)); for (let i = 0; i <= 14; i++) a.push(Math.asin((i / 14 * 0.93) ** (NF / 2)), PI - Math.asin((i / 14 * 0.94) ** (NR / 2))); a.push(PI); a.sort((p, q) => p - q); return a.filter((t, i) => !i || t - a[i - 1] > 1e-5);
})();
const VS = [0, 0.1325, 0.17, 0.215, 0.27, 0.34, 0.41, 0.48, 0.55, 0.62, 0.68, 0.74, 0.79, 0.84, 0.88, 0.92, 0.96, 1];
const levels = (t) => { const a = footY(t); const b = topY(t); return VS.map(v => a + (b - a) * v); };
const onX = (x, front = true) => { const a = Math.asin((Math.min(0.999, Math.abs(x) / 0.87)) ** ((front ? NF : NR) / 2)); return (front ? a : PI - a) * Math.sign(x || 1); };
/** A patch lying on the shell from angle t0 to t1; lo and hi are its heights along the way (k = 0 … 1). */
const pod = (g, t0, t1, lo, hi, s, off, n = 24, uv = null) => lay(g, shellAt, span(t0, t1, n), (t) => { const k = (t - t0) / (t1 - t0); return span(lo(k), hi(k), 6); }, s, { off, uv });
const seam = (g, pts, r = 0.0026, s = C.seal) => g.tube(pts, r, s, { seg: 6, steps: 1 });
const yaw = (t, y) => { const a = shellAt(t - 1e-3, y); const b = shellAt(t + 1e-3, y); const nx = -(b[2] - a[2]); const nz = b[0] - a[0]; return Math.atan2(nx, nz); }; // which way the shell looks there

// ---------------------------------------------------------------- bonnet: height above the floor at x, z
const crown = curve([[0.8, 0.05], [1.2, 0.058], [1.6, 0.046], [1.82, 0.026], [1.94, 0.01], [2.0, 0]]);
const swell = (z, q) => { const a = Math.abs(q); return crown(z) * (1 - q * q) + Math.max(0, 1 - Math.abs(a - 0.56) / 0.14) ** 2 * 0.008 * Math.min(1, Math.max(0, (1.95 - z) * 3)) * Math.min(1, Math.max(0, (z - 1.0) * 3)); };
export function hoodAt(x, z) { let a = 0; let b = HALF; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (edge(m)[2] > z) a = m; else b = m; } const p = edge((a + b) / 2); return p[1] + swell(p[2], x / p[0]); }

// ---------------------------------------------------------------- the glasshouse: a rail from the foot of the windscreen over the roof to the boot
const RAIL = [[0.735, 1.0, 0.93, 0.014, 0.15], [0.688, 1.125, 0.66, 0.03, 0.12], [0.645, 1.258, 0.39, 0.04, 0.085], [0.606, 1.368, 0.16, 0.044, 0.05], [0.59, 1.418, -0.03, 0.044, 0.02], [0.583, 1.442, -0.36, 0.043, 0], [0.575, 1.438, -0.8, 0.042, -0.005], [0.566, 1.418, -1.2, 0.039, -0.01], [0.552, 1.386, -1.53, 0.033, -0.03], [0.575, 1.27, -1.69, 0.026, -0.07], [0.605, 1.158, -1.825, 0.012, -0.11]];
const RZ = [0, 1, 3, 4].map(k => curve(RAIL.map((p, i) => [i, p[k]]))); const RAILZ = curve(RAIL.map((p, i) => [i, p[2]])); const SN = RAIL.length - 1;
const rail = s => [RZ[0](s), RZ[1](s), RAILZ(s), RZ[2](s), RZ[3](s)];
const railAt = (z) => { let a = 0; let b = SN; for (let i = 0; i < 36; i++) { const m = (a + b) / 2; if (RAILZ(m) > z) a = m; else b = m; } return rail((a + b) / 2); };
const roofAt = (s, q) => { const [x, y, z, c, b] = rail(Math.min(SN, Math.max(0, s))); const k = 1 - q * q; return [x * q, y + c * k, z + b * k]; };
const beltP = (z) => { const p = edge(angleAt(z, 1.0), 0.016); return [p[0], p[1] + 0.004, z]; };
const sideAt = side => (z, v) => { const a = beltP(z); const r = railAt(z); return [side * (a[0] + (r[0] - a[0]) * v + 0.02 * Math.sin(Math.max(0, Math.min(1, v)) * PI)), a[1] + (r[1] - a[1]) * v, z]; };
const WS = [0.1, 3.6]; const RW = [8.2, SN - 0.12]; const Q = 0.915; const V0 = 0.055; const V1 = 0.88;
const FW = [-0.285, 0.5]; const BW = [-0.985, -0.378]; const slant = v => -1.245 + 0.225 * v; // the rear corner of the last window leans forward
const warp = (P, a, b) => (k, v) => P(a(v) + (b(v) - a(v)) * k, v); const flat = z => () => z;

export function stonicBody(g, no = 'plate2') {
  for (const s of [1, -1]) lay(g, shellAt, angles.map(t => t * s), t => levels(Math.abs(t)), WHITE);
  const nz = angles.filter(t => zOf(t, 0.9) > 0.8); const bz = angles.filter(t => zOf(t, 1.0) < -1.77); const up = { out: () => [0, 1, 0] };
  lay(g, (t, q) => { const p = edge(t); return [p[0] * q, p[1] + swell(p[2], q), p[2]]; }, nz, () => span(-1, 1, 36), WHITE, up);
  lay(g, (t, q) => { const p = edge(t); return [p[0] * q, p[1] + 0.006 * (1 - q * q), p[2]]; }, bz, () => span(-1, 1, 20), WHITE, up);
  // roof, screen frames, black edge of the glass
  for (const f of [-1, 1]) for (const [a, b, n] of [[0, 3.75, 20], [8, SN, 12]]) lay(g, roofAt, span(a, b, n), () => span(f * Q, f, 3), WHITE, { out: () => [f * 0.4, 1, 0] }); lay(g, roofAt, span(WS[1], RW[0], 26), () => span(-1, 1, 24), WHITE, up);
  for (const [s0, s1, q0, q1] of [[0, WS[0] + 0.12, -Q, Q], [WS[1] - 0.14, WS[1] + 0.02, -Q, Q], [WS[0], WS[1], -Q, -Q + 0.05], [WS[0], WS[1], Q - 0.05, Q], [RW[0] - 0.02, RW[0] + 0.14, -Q, Q], [SN - 0.24, SN, -Q, Q], [RW[0], SN, -Q, -Q + 0.06], [RW[0], SN, Q - 0.06, Q]]) lay(g, roofAt, span(s0, s1, 6 + Math.round((s1 - s0) * 4)), () => span(q0, q1, Math.max(2, Math.round((q1 - q0) * 14))), C.black, { ...up, off: 0.0011 });
  { const lip = (q, v) => { const p = roofAt(7.6, q); return [p[0] * (0.985 + 0.02 * v), p[1] + 0.011 - 0.026 * v - 0.012 * v * v, p[2] - 0.02 - 0.27 * v + 0.05 * q * q * v]; }; const n = span(-1, 1, 24); const under = (q, v) => { const p = lip(q, v); return [p[0], p[1] - 0.024 * (1 - 0.4 * v), p[2]]; }; lay(g, lip, n, () => span(0, 1, 5), WHITE, up); lay(g, under, n, () => span(0, 1, 5), WHITE, { out: () => [0, -1, 0] }); lay(g, (q, v) => { const p = lip(q, 1); return [p[0], p[1] - 0.0144 * v, p[2]]; }, n, () => [0, 1], WHITE, { out: () => [0, 0, -1] }); for (const f of [-1, 1]) lay(g, (v, k) => { const p = lip(f, v); return [p[0], p[1] - 0.024 * (1 - 0.4 * v) * k, p[2]]; }, span(0, 1, 5), () => [0, 1], WHITE, { out: () => [f, 0, 0] }); const m = lip(0, 1); g.box(0.27, 0.01, 0.004, 0, m[1] - 0.013, m[2] - 0.001, C.red, { bev: 0.001 }); }
  for (const f of [-1, 1]) { const y = z => railAt(z)[1]; g.tube([[f * 0.572, y(0.24) + 0.012, 0.24], [f * 0.57, y(0.1) + 0.036, 0.1], ...span(-0.08, -1.12, 6).map(z => [f * (0.568 - 0.006 * Math.abs(z)), y(z) + 0.048, z]), [f * 0.556, y(-1.28) + 0.042, -1.28], [f * 0.55, y(-1.42) + 0.01, -1.42]], 0.0135, C.silver, { seg: 12, steps: 5 }); }
  g.at(0, 1.448, -1.3, () => { g.loft([[0, 0, 0, 0.022, 0.04], [0, 0.012, -0.004, 0.012, 0.02]], C.black, { seg: 16 }); g.rod([0, 0.01, 0], [0, 0.14, -0.09], 0.0035, C.black, { seg: 8 }); });
  for (const side of [1, -1]) { sides(g, side); arches(g, side); lines(g, side); g.at(-side * 0.055, -0.012, 0.06, () => mirrorCap(g, side, WHITE, C.clear)); for (const z of [-0.165, -1.09]) handle(g, z, side); }
  for (const side of [1, -1]) for (const zw of [CAR.zf, CAR.zr]) { g.at(side * CAR.wx, CAR.r, zw, () => wheel(g), side * HALF); g.at(side * 0.65, CAR.r, zw, () => { g.skin((u, v) => { const a = -0.25 + u * (PI + 0.5); return [Math.cos(a) * 0.368, Math.sin(a) * 0.368, (v - 0.5) * 0.41]; }, 28, 1, C.under, { two: true }); g.skin((u, v) => { const a = u * 2 * PI; return [Math.cos(a) * 0.368 * v, Math.max(-0.13, Math.sin(a) * 0.368 * v), 0]; }, 40, 1, C.under, { two: true }); }, HALF); }
  front(g, no); rear(g, no); inside(g); sticker(g);
  g.box(1.26, 0.05, 1.72, 0, 0.18, -0.05, C.under, { bev: 0, max: 0.6 }); g.box(0.92, 0.05, 3.66, 0, 0.19, 0, C.under, { bev: 0, max: 0.6 });
}

function sides(g, side) { // everything between belt line and roof that is not glass
  const P = sideAt(side); const out = { out: () => [side, 0.3, 0] };
  for (const [a, b, n] of [[0.94, 0.72, 5], [0.72, -1.822, 44]]) lay(g, (z, v) => { const p = edge(angleAt(z, 1.0)); const q = beltP(z); return [side * (p[0] + (q[0] - p[0]) * v), p[1] + (q[1] - p[1]) * v, z]; }, span(a, b, n), () => [0, 1], WHITE, { out: () => [side * 0.3, 1, 0] });
  lay(g, P, span(0.8, -1.02, 34), () => span(V1 + 0.026, 1, 3), WHITE, out); lay(g, P, span(0.928, 0.79, 5), () => span(0, 1, 4), WHITE, out); lay(g, warp(P, v => slant(v) - 0.028, flat(-1.822)), span(0, 1, 14), () => span(0, 1, 12), WHITE, out);
  lay(g, P, span(0.788, -1.27, 34), () => [0, 0.02, V0], C.black, { ...out, off: 0.0015 }); lay(g, P, span(0.62, -1.24, 32), () => span(0.012, 0.045, 2), C.chrome, { ...out, off: 0.0045 }); // the bright line under the windows
  lay(g, P, span(0.788, -1.02, 34), () => [V1, V1 + 0.03], C.black, { ...out, off: 0.001 }); lay(g, P, span(FW[1] - 0.012, 0.788, 7), () => span(V0, V1 + 0.02, 5), C.black, { ...out, off: 0.001 });
  lay(g, P, span(FW[0] + 0.012, BW[1] - 0.012, 3), () => span(0, V1 + 0.03, 8), C.black, { ...out, off: 0.0005 }); lay(g, P, span(-0.975, -1.03, 2), () => span(0, V1 + 0.03, 8), C.black, { ...out, off: 0.0005 }); lay(g, warp(P, v => slant(v) + 0.012, v => slant(v) - 0.03), span(0, 1, 3), () => span(0, V1 + 0.03, 8), C.black, { ...out, off: 0.001 });
}
/** Bare plastic round the wheels and along the sills. */
function arches(g, side) {
  const at = (z, y) => { const yy = Math.max(0.17, y); const p = shellAt(angleAt(z, yy), yy); return [p[0] * side, y, p[2]]; }; const out = { out: p => [side, 0.05, p[2] * 0.1] };
  const R = curve([[0, CAR.arch - 0.012], [1, CAR.arch - 0.006], [2, 0.405], [3, 0.43], [4, 0.448], [5, 0.456], [6, 0.4565]]); const O = curve([[0, -0.012], [1, 0.012], [2, 0.013], [3, 0.013], [4, 0.012], [5, 0.007], [6, -0.004]]);
  for (const [zw, k] of [[CAR.zf, 1], [CAR.zr, -1]]) lay(g, (a, j) => { const r = R(j) + Math.max(0, j - 1) / 4 * (0.012 * Math.abs(Math.sin(a * 2)) + Math.max(0, Math.cos(a) * k) * 0.02); const p = at(zw + Math.cos(a) * r, Math.max(0.205, CAR.r + Math.sin(a) * r)); return [p[0] + side * O(j), p[1], p[2]]; }, span(-0.36, PI + 0.36, 52), () => [0, 1, 2, 3, 4, 5, 6], C.clad, { out: () => [side, 0, 0] });
  const hi = curve([[-0.93, 0.44], [-0.72, 0.385], [-0.5, 0.385], [-0.36, 0.392], [-0.335, 0.352], [0.85, 0.34]]); const zs = [...span(0.83, -0.32, 18), ...span(-0.335, -0.93, 14)]; const P = (z, v) => { const y = 0.21 + v * (hi(z) - 0.21); const p = at(z, y); return [p[0] + side * (v > 0.95 ? 0.001 : 0.012), y, z]; }; lay(g, P, zs, () => [0, 0.3, 0.6, 0.9, 0.96, 1.04], C.clad, out);
}
function lines(g, side) { // shut lines
  const path = pts => pts.map(([z, y]) => { const p = shellAt(angleAt(z, y), y); return [p[0] * side, y, p[2]]; }); const down = (fz, y0, y1) => span(y0, y1, 16).map(y => [fz(y), y]);
  const back = curve([[0.42, -0.92], [0.55, -1.0], [0.7, -1.14], [0.85, -1.245], [0.98, -1.285], [1.12, -1.29]]); seam(g, path(down(() => CAR.door[1], 0.35, 0.978))); seam(g, path(down(() => CAR.door[0], 0.36, 1.028))); seam(g, path(down(back, 0.44, 1.115)));
  seam(g, path(down(y => 1.52 + 0.35 * (0.84 - y), 0.725, 0.845)), 0.0022); seam(g, path(down(y => -1.66 - 0.1 * (y - 0.6), 0.605, 0.95)), 0.0022); seam(g, angles.filter(t => zOf(t, 0.9) > 0.86).map((t) => { const p = edge(t); return [p[0] * side * 0.99, p[1] + 0.001, p[2] - 0.004]; }), 0.0024);
  if (side > 0) { const n = 40; seam(g, Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 2 * PI; const f = v => Math.sign(v) * Math.abs(v) ** 0.55; const y = 0.9 + f(Math.sin(a)) * 0.075; const p = shellAt(angleAt(-1.51 + f(Math.cos(a)) * 0.082, y), y); return [p[0], y, p[2]]; }), 0.0022); } // fuel lid
}
function handle(g, z, side) {
  const y = 0.93 + (z < -0.8 ? 0.035 : 0); const t = angleAt(z, y); const p = shellAt(t, y); const dish = (a, r) => { const yy = y + 0.002 + Math.sin(a) * 0.03 * r; const q = shellAt(angleAt(z - 0.005 + Math.cos(a) * 0.06 * r, yy), yy); return [side * q[0], yy, q[2]]; }; lay(g, dish, span(0, 2 * PI, 28), () => [0, 0.5, 1], SHADE, { off: 0.0012, out: () => [side, 0, 0] });
  g.at(side * (p[0] + 0.02), y, z, () => { g.skin((u, v) => { const a = u * 2 * PI; const b = (v - 0.5) * PI; const k = Math.cos(b) ** 0.5; return [Math.cos(a) * 0.0105 * k, Math.sin(a) * 0.0155 * k, Math.sin(b) * 0.1]; }, 18, 14, WHITE, { two: true }); for (const a of [-0.082, 0.082]) g.box(0.03, 0.02, 0.022, -side * 0.012, -0.01, a, WHITE, { bev: 0.004 }); });
}
/** Seventeen-inch alloy with eight spokes in pairs, bright faces over dark pockets; it turns about local Z, the outside faces +Z. */
function wheel(g) {
  g.at(0, 0, 0, () => {
    const R = CAR.r; const w = 0.1; g.lathe([[0.228, -w * 0.86], [0.252, -w], [0.29, -w * 1.02], [0.316, -w * 0.94], [R - 0.003, -w * 0.78], [R, -w * 0.62], [R, -0.043], [R - 0.008, -0.041], [R - 0.008, -0.033], [R, -0.031], [R, -0.005], [R - 0.008, -0.003], [R - 0.008, 0.005], [R, 0.007], [R, 0.033], [R - 0.008, 0.035], [R - 0.008, 0.043], [R, 0.045], [R, w * 0.62], [R - 0.003, w * 0.78], [0.316, w * 0.94], [0.29, w * 1.02], [0.28, w * 1.02], [0.278, w * 1.045], [0.263, w * 1.04], [0.252, w], [0.228, w * 0.86]], 0, 0, 0, C.tyre, { seg: 72, sharp: false });
    g.lathe([[0.192, -0.08], [0.224, -0.078], [0.206, -0.03], [0.208, 0.044], [0.22, 0.08]].reverse(), 0, 0, 0, C.alloyDk, { seg: 60, sharp: false }); g.lathe([[0.216, 0.066], [0.23, 0.082], [0.2325, 0.092], [0.228, 0.096], [0.217, 0.09], [0.205, 0.07]], 0, 0, 0, FACE, { seg: 72, sharp: false });
    g.lathe([[0.14, -0.035], [0.14, -0.012], [0.07, -0.012]], 0, 0, 0, C.disc, { seg: 48 }); g.lathe([[0.07, -0.012], [0.068, 0.03], [0, 0.03]], 0, 0, 0, C.alloyDk, { seg: 30 });
    const pr = r => 0.076 - 0.02 * Math.sin(Math.min(1, (r - 0.03) / 0.19) * PI) - 0.008 * (0.21 - r) / 0.2; const spoke = (s, lift, wide1) => (u, v) => { const r = 0.034 + 0.184 * v; const h = (0.0125 + 0.0095 * v) * wide1; const a = u * 2 * PI; const c = Math.cos(a); const q = Math.sin(a); return [Math.sign(q) * Math.abs(q) ** 0.6 * h, pr(r) + lift + (c > 0 ? c ** 0.35 * 0.006 : c * 0.034), r]; };
    for (let i = 0; i < 8; i++) g.at(0, 0, 0, () => { g.skin(spoke(1, -0.004, 1.28), 16, 8, C.alloyDk); g.skin(spoke(1, 0, 1), 16, 8, FACE); }, i * PI / 4 + (i % 2 ? -0.07 : 0.07));
    g.lathe([[0.056, 0.04], [0.053, 0.066], [0.034, 0.073], [0.03, 0.079], [0.027, 0.081], [0, 0.0815]], 0, 0, 0, FACE, { seg: 36, sharp: false }); g.lathe([[0.022, 0.0818], [0, 0.0822]], 0, 0, 0, C.black, { seg: 28 }); for (let i = 0; i < 4; i++) { const a = (i + 0.5) * HALF; g.cyl(0.008, 0.012, Math.sin(a) * 0.043, 0.06, Math.cos(a) * 0.043, C.chrome, { seg: 6 }); }
  }, 0, HALF);
}

const plate = (g, z, y, ry, no) => g.at(0, y, z, () => { g.box(0.535, 0.125, 0.012, 0, -0.0625, 0, C.black, { bev: 0.003 }); g.print(0.52, 0.11, 0, 0, 0.0066, wsheet(no), 0.35); }, ry);
const point = (x, y, o = 0) => { const p = shellAt(onX(Math.abs(x) < 1e-4 ? 1e-4 : x), y); return [p[0], y, p[2] + o]; };
const back = (x, y, o = 0) => { const p = shellAt(onX(Math.abs(x) < 1e-4 ? 1e-4 : x, false), y); return [p[0], y, p[2] - o]; };
/** The maker's oval: P(x, y) puts a point of it (metres from its middle) on the car. */
function badge(g, P, out, a = 0.064, b = 0.032) { const rect = wsheet('kia'); lay(g, (t, r) => P(Math.cos(t) * r * a, Math.sin(t) * r * b), span(0, 2 * PI, 40), () => [0, 0.5, 1], PRINT, { off: 0.004, out, uv: (_, __, t, r) => [rect[0] + (rect[2] - rect[0]) * (0.5 + Math.cos(t) * r / 2), rect[1] + (rect[3] - rect[1]) * (0.5 + Math.sin(t) * r / 2)] }); const n = out(); g.tube(span(0, 2 * PI, 40).map((t) => { const p = P(Math.cos(t) * a, Math.sin(t) * b); return p.map((q, i) => q + n[i] * 0.003); }), 0.0034, C.chrome, { seg: 8, steps: 1 }); }

function front(g, no) {
  const out = { out: () => [0, 0, 1] };
  // grille: wide and low, its upper edge dips in the middle
  const W = 0.43; const hi = (q) => { const a = Math.abs(q); return 0.777 - 0.02 * Math.max(0, 1 - (a / 0.3) ** 2) - 0.052 * Math.max(0, (a - 0.8) / 0.2) ** 1.6; }; const lo = q => 0.642 + 0.056 * Math.abs(q) ** 2.4; const net = (x, y) => { const q = x / W; return Math.abs(q) < 0.97 && y > lo(q) + 0.006 && y < hi(q) - 0.006; };
  lay(g, (q, v) => point(q * W, lo(q) + (hi(q) - lo(q)) * v), span(-1, 1, 40), () => span(0, 1, 6), C.matt, { ...out, off: 0.004 });
  for (const d of [-1, 1]) for (let c = -1.2; c < 1.2; c += 0.034) { let pts = []; const flush = () => { if (pts.length > 1) g.tube(pts, 0.0026, C.black, { seg: 5, steps: 1 }); pts = []; }; for (let y = 0.64; y <= 0.78; y += 0.01) { const x = d * ((y - 0.7) * 1.7 + c); if (net(x, y)) pts.push(point(x, y, 0.007)); else flush(); } flush(); }
  const rim = [...span(-1, 1, 44).map(q => [q, hi(q)]), ...span(1, -1, 44).map(q => [q, lo(q)]), [-1, hi(-1)]]; g.tube(rim.map(([q, y]) => point(q * W, y, 0.007)), 0.0085, C.silver, { seg: 10, steps: 1 });
  badge(g, (x, y) => { const z = 1.895 - y * 0.93; return [x, hoodAt(x, z), z]; }, () => [0, 0.92, 0.38]);
  pod(g, onX(-0.47), onX(0.47), k => 0.556 + 0.012 * Math.abs(2 * k - 1) ** 2, k => 0.568 + 0.012 * Math.abs(2 * k - 1) ** 2, C.black, 0.002, 30);
  // mouth below the plate, and the bright bar under it
  const half = y => 0.44 + (0.43 - y) * 1.3; lay(g, (q, y) => point(q * half(y), y), span(-1, 1, 36), () => span(0.285, 0.43, 6), C.matt, { ...out, off: 0.005 }); for (const y of [0.315, 0.345, 0.375, 0.405]) g.tube(span(-0.4, 0.4, 20).map(x => point(x, y, 0.008)), 0.0055, C.black, { seg: 8, steps: 1 }); g.box(0.11, 0.07, 0.012, 0, 0.35, point(0, 0.37)[2] + 0.01, C.black, { bev: 0.004 });
  const c0 = angleAt(1.64, 0.27); pod(g, -c0, c0, () => 0.2, k => 0.29 + 0.03 * Math.abs(2 * k - 1) ** 8, C.clad, 0.006, 60); pod(g, onX(-0.58), onX(0.58), k => 0.214 + 0.012 * Math.abs(2 * k - 1) ** 6, k => 0.256 - 0.008 * Math.abs(2 * k - 1) ** 6, C.silver, 0.014, 36); plate(g, shellAt(0, 0.482)[2] + 0.016, 0.482, 0, no);
  for (const s of [-1, 1]) {
    // headlamp: a wedge from beside the grille back into the wing; a white line runs along its lower edge and up at the back
    const a0 = s * onX(0.45); const a1 = s * angleAt(1.5, 0.85); const at = k => a0 + (a1 - a0) * k; const bot = curve([[0, 0.706], [0.3, 0.694], [0.62, 0.704], [0.85, 0.765], [1, 0.848]]); const roof = curve([[0, 0.744], [0.25, 0.776], [0.6, 0.822], [0.85, 0.853], [1, 0.864]]); const part = (k0, k1, l, h, m, off, n = 20) => pod(g, at(k0), at(k1), k => l(k0 + (k1 - k0) * k), k => h(k0 + (k1 - k0) * k), m, off, n);
    part(0, 1, bot, roof, C.lens, 0.005, 36); part(0.05, 0.36, k => bot(k) + 0.026, k => roof(k) - 0.009, C.silver, 0.0062, 12); part(0.62, 0.92, k => bot(k) + 0.022, k => roof(k) - 0.008, C.clear, 0.0062, 14); part(0.03, 0.975, k => bot(k) + 0.005, k => bot(k) + 0.017, C.drl, 0.0078, 36);
    { const t = at(0.5); const y = (bot(0.5) + roof(0.5)) / 2 + 0.008; const p = shellAt(t, y); g.at(p[0], y, p[2], () => g.at(0, 0, 0.002, () => { g.lathe([[0.043, 0], [0.043, 0.008], [0.037, 0.011], [0.034, 0.006], [0, 0.006]], 0, 0, 0, C.chrome, { seg: 34 }); g.lathe([[0.031, 0.0065], [0.026, 0.015], [0.012, 0.0205], [0, 0.021]], 0, 0, 0, C.lens, { seg: 30, sharp: false }); }, 0, HALF), yaw(t, y)); }
    // fog lamp in its tall black pocket
    pod(g, s * onX(0.67), s * onX(0.755), k => 0.345 + 0.05 * k, k => 0.6 + 0.02 * Math.sin(k * PI) - 0.02 * k, C.black, 0.004, 14); { const t = s * onX(0.715); const y = 0.485; const p = shellAt(t, y); g.at(p[0], y, p[2], () => { g.at(0, 0, 0.003, () => { g.loft([[0, 0, 0, 0.044, 0.058], [0, 0.007, 0, 0.041, 0.054], [0, 0.009, 0, 0.033, 0.042]], FACE, { seg: 30, box: 0.75 }); g.at(0, 0.004, -0.008, () => { g.lathe([[0.033, 0.004], [0.033, 0.008], [0.029, 0.009], [0.026, 0.0065], [0, 0.0065]], 0, 0, 0, C.chrome, { seg: 28 }); g.lathe([[0.025, 0.007], [0.018, 0.014], [0, 0.0175]], 0, 0, 0, C.clear, { seg: 26, sharp: false }); }); }, 0, HALF); }, yaw(t, y)); }
  }
  for (const s of [-1, 1]) g.tube(span(0, 1, 8).map(u => { const x = s * (0.06 + 0.5 * u); const p = roofAt(0.22 + 0.32 * (1 - u), x / 0.72); return [p[0], p[1] + 0.012, p[2] + 0.004]; }), 0.0065, C.matt, { seg: 8, steps: 1 }); // wipers
}
function rear(g, no) {
  const L = angleAt(-1.74, 0.4); pod(g, L, 2 * PI - L, () => 0.23, k => 0.6 + 0.012 * Math.sin(k * PI), C.clad, 0.007, 64); pod(g, onX(0.37, false), 2 * PI - onX(0.37, false), () => 0.6, k => 0.7 + 0.034 * Math.min(1, Math.sin(k * PI) * 2.2), C.clad, 0.006, 24); pod(g, onX(0.55, false), 2 * PI - onX(0.55, false), k => 0.305 + 0.02 * Math.abs(2 * k - 1), k => 0.462 - 0.13 * Math.abs(2 * k - 1) ** 4, C.silver, 0.014, 40);
  plate(g, -tail(0.6) - 0.013, 0.655, PI, no); badge(g, (x, y) => { const p = back(-x, 1.0 + y); return p; }, () => [0, 0.1, -1], 0.06, 0.031);
  { const r = wsheet('stonic'); pod(g, onX(0.56, false), onX(0.38, false), () => 0.823, () => 0.852, PRINT, 0.0022, 8, (u, v) => [r[0] + (r[2] - r[0]) * u, r[1] + (r[3] - r[1]) * v]); }
  for (const s of [-1, 1]) {
    const a0 = s * angleAt(-1.6, 1.0); const a1 = s * onX(0.4, false); const at = k => a0 + (a1 - a0) * k; const bot = curve([[0, 1.032], [0.2, 0.968], [0.55, 0.944], [0.82, 0.942], [1, 1.05]]); const hi = curve([[0, 1.056], [0.3, 1.07], [1, 1.066]]); const part = (k0, k1, l, h, m, off, n = 16) => pod(g, at(k0), at(k1), k => l(k0 + (k1 - k0) * k), k => h(k0 + (k1 - k0) * k), m, off, n);
    part(0, 1, bot, hi, C.red, 0.007, 40); part(0.5, 0.78, k => bot(k) + 0.05, k => hi(k) - 0.03 * k, C.clear, 0.0085, 10); part(0.1, 0.9, k => bot(k) + 0.012, k => bot(k) + 0.021, C.tail, 0.0088, 30); part(0.12, 0.46, k => hi(k) - 0.022, k => hi(k) - 0.014, C.tail, 0.0088, 12);
    pod(g, s * onX(0.8, false), s * onX(0.57, false), k => 0.52 + 0.01 * k, k => 0.57 - 0.026 * k * k, C.red, 0.0115, 12);
    seam(g, [...span(1.14, 0.85, 8).map(y => back(s * (0.62 - 0.02 * (1.14 - y)), y)), ...span(0.82, 0.735, 5).map(y => back(s * (0.585 - 0.9 * (0.82 - y)), y))], 0.0026);
  }
  { const p = roofAt(SN - 0.35, 0); g.at(0, p[1], p[2], () => { g.at(0, 0, -0.012, () => g.lathe([[0.026, 0], [0.024, 0.02], [0, 0.022]], 0, 0, 0, C.black, { seg: 20 }), 0, -HALF * 0.55); }); g.tube(span(0, 0.62, 8).map((q) => { const a = roofAt(SN - 0.42 - 0.12 * q, q); return [a[0], a[1] + 0.006, a[2] - 0.022]; }), 0.0065, C.black, { seg: 8, steps: 1 }); }
}

/** '초보운전' on the bonnet, just above the badge, following its curve. It is read from in front of the car. */
export const STICKER = { w: 0.33, h: 0.19, z: 1.725 };
function sticker(g) {
  const { w, h, z: z0 } = STICKER; const R = 0.008; const rect = wsheet('novice'); const xs = [-w / 2, -w / 2 + R * 0.12, -w / 2 + R * 0.5, ...span(-w / 2 + R, w / 2 - R, 14), w / 2 - R * 0.5, w / 2 - R * 0.12, w / 2];
  const reach = (x) => { const d = Math.max(0, Math.abs(x) - (w / 2 - R)); return h / 2 - R + Math.sqrt(Math.max(0, R * R - d * d)); }; const lean = 0.955; // cosine of the slope: h is measured along the sheet
  lay(g, (x, v) => { const z = z0 - v * lean; return [x, hoodAt(x, z), z]; }, xs, x => span(-reach(x), reach(x), 10), PRINT, { off: 0.0025, out: () => [0, 1, 0], uv: (_, __, x, v) => [rect[0] + (rect[2] - rect[0]) * (x / w + 0.5), rect[1] + (rect[3] - rect[1]) * (v / h + 0.5)] });
}

function inside(g) {
  const FL = 0.34; g.patch([-0.76, FL, 0.8], [1.52, 0, 0], [0, 0, -2.0], C.carpet, { max: 0.4 }); g.patch([-0.76, FL, -1.2], [1.52, 0, 0], [0, 0.76, -0.2], C.carpet, { max: 0.4 }); g.box(1.06, 0.02, 0.3, 0, 1.08, -1.52, C.dash, { bev: 0.004, max: 0.4 });
  const roofIn = (s, q) => { const p = roofAt(s, q); return [p[0] * 0.965, p[1] - 0.03, p[2]]; }; lay(g, roofIn, span(3.3, 8.4, 16), () => span(-1, 1, 12), C.head, { out: () => [0, -1, 0] }); for (const f of [-1, 1]) { lay(g, roofIn, span(0.3, 3.4, 8), () => span(f * 0.86, f, 2), C.head, { out: () => [-f * 0.4, -1, 0] }); lay(g, roofIn, span(8.3, SN, 8), () => span(f * 0.84, f, 2), C.head, { out: () => [-f * 0.4, -1, 0] }); }
  const ts = angles.filter(t => zOf(t) < 0.8 && zOf(t) > -1.02); for (const side of [1, -1]) {
    const P = sideAt(side); const In = (z, v) => { const p = P(z, v); return [p[0] - side * 0.03, p[1], p[2]]; }; const o = { out: () => [-side, 0, 0] }; lay(g, In, span(0.78, -1.78, 20), () => span(0.86, 1, 2), C.head, o); lay(g, In, span(-0.27, -0.39, 2), () => span(0, 0.9, 5), C.head, o); lay(g, warp(In, slant, flat(-1.78)), span(0, 1, 5), () => span(0, 1, 5), C.head, o);
    const D = (t, y) => { const p = shellAt(t, y); return [side * (p[0] - 0.055 - 0.028 * bell(y, 0.79, 0.05)), y, p[2]]; }; for (const [a, b, s] of [[0.325, 0.52, C.dash], [0.52, 0.76, C.leather], [0.76, 1.0, C.dash]]) lay(g, D, ts, () => span(a, b, 4), s, o);
  }
  g.at(0, 0.06, 0.0, () => cabin(g));
}

/** Panes of the car: tint = how dark. */
export function stonicGlass() {
  const pane = (fn, as, bs, out) => { const g = new Geo(); lay(g, fn, as, () => bs, C.lens, { out }); return g; }; const up = () => [0, 1, 0]; const vs = span(V0 - 0.02, V1 + 0.01, 8);
  const list = [{ geo: pane(roofAt, span(...WS, 14), span(-Q, Q, 18), up), tint: 0.34 }, { geo: pane(roofAt, span(...RW, 12), span(-Q, Q, 18), up), tint: 0.66 }];
  for (const side of [1, -1]) { const P = sideAt(side); const o = () => [side, 0, 0]; list.push({ geo: pane(P, span(...FW, 14), vs, o), tint: 0.46 }, { geo: pane(P, span(...BW, 10), vs, o), tint: 0.66 }, { geo: pane(warp(P, slant, flat(-1.02)), span(0, 1, 4), vs, o), tint: 0.66 }); }
  return list;
}
