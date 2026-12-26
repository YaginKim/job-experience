// The car to be washed: a small SUV after the 2018 Hyundai Kona in Blue Lagoon, without any badges, built from curves at real size
// (metres): 4.165 long, 1.80 wide, 1.55 high with its rails, wheelbase 2.60. Proportions were read off photographs.
// The front faces +Z, the driver sits on the +X side, the origin is on the floor under its middle.
// The body is one shell around the car (angle t around, height y), closed by a bonnet and a glasshouse, so every panel, lamp,
// piece of cladding and shut line can be laid on the same surface.
import { Geo, MAT, surf } from './geo.js';
import { pillow } from './cafe-props.js';
import { wsheet } from './wash-layout.js';

const PI = Math.PI; const HALF = PI / 2; const { CAR: PAINT, FABRIC, RUBBER, GLOW, METAL } = MAT;
export const CAR = { L: 4.165, W: 1.8, H: 1.55, r: 0.334, zf: 1.21, zr: -1.39, wx: 0.785, arch: 0.378, door: [-0.3, 0.755], sill: 0.32 };
export const C = {
  lagoon: surf('#1c65b4', 0.05, 0.24, PAINT), white: surf('#e9ecec', 0.055, 0, PAINT), roof: surf('#0b0d10', 0.045, 0, PAINT), clad: surf('#34383b', 0.66, 0, PAINT), silver: surf('#a9adaf', 0.36, 0.6, PAINT), clear: surf('#c9d2d6', 0.04, 0.4, PAINT), black: surf('#101214', 0.12, 0, PAINT), matt: surf('#17191b', 0.6, 0, PAINT), chrome: surf('#dfe3e5', 0.1, 1, PAINT), lens: surf('#1a1f24', 0.03, 0, PAINT), red: surf('#7c0d12', 0.05, 0, PAINT), amber: surf('#c9731b', 0.06, 0, PAINT),
  alloy: surf('#c6cbce', 0.27, 0.5, PAINT), alloyDk: surf('#4a4f54', 0.4, 0.5, PAINT), tyre: surf('#1b1c1d', 0.82, 0, PAINT), disc: surf('#8e9294', 0.35, 1, PAINT), under: surf('#0d0e0f', 0.95), drl: surf('#f4f8ff', 0.3, 0.02, GLOW), tail: surf('#ff2a20', 0.3, 0.0, GLOW),
  dash: surf('#26282b', 0.72), dashLt: surf('#8d8a84', 0.62), trim: surf('#a9aeb1', 0.28, 1, METAL), screen: surf('#07090b', 0.06), leather: surf('#8b857b', 0.5), leatherDk: surf('#3a3a3c', 0.5), carpet: surf('#2a2b2d', 0.98, 0, FABRIC), head: surf('#b9b6ae', 0.97, 0, FABRIC), mat: surf('#1b1c1d', 0.9, 0, RUBBER), belt: surf('#1d1e20', 0.85, 0, FABRIC), seal: surf('#121314', 0.8, 0, RUBBER), stitch: surf('#c9c4b8', 0.8),
};

// ---------------------------------------------------------------- the shell
export const curve = (pts) => (v) => { // smooth line through [at, value] points
  if (v <= pts[0][0]) return pts[0][1]; const n = pts.length; if (v >= pts[n - 1][0]) return pts[n - 1][1]; let i = 0; while (v > pts[i + 1][0]) i++;
  const [x0, y0] = pts[i]; const [x1, y1] = pts[i + 1]; const h = x1 - x0; const s = (y1 - y0) / h; const a = i ? (y0 - pts[i - 1][1]) / (x0 - pts[i - 1][0]) : s; const b = i < n - 2 ? (pts[i + 2][1] - y1) / (pts[i + 2][0] - x1) : s;
  const lim = (p, q) => (p * q <= 0 ? 0 : 2 * p * q / (p + q)); const m0 = i ? lim(a, s) : s; const m1 = i < n - 2 ? lim(b, s) : s; const t = (v - x0) / h; const t2 = t * t; const t3 = t2 * t; // never overshoots
  return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m1;
};
const wide = curve([[0.16, 0.78], [0.26, 0.848], [0.42, 0.878], [0.6, 0.888], [0.78, 0.897], [0.86, 0.893], [0.92, 0.878], [1.0, 0.862], [1.1, 0.842]]);
const nose = curve([[0.16, 1.9], [0.26, 2.015], [0.4, 2.07], [0.56, 2.08], [0.7, 2.062], [0.8, 2.035], [0.885, 1.985], [0.98, 1.9]]);
const tail = curve([[0.18, 1.9], [0.3, 2.03], [0.46, 2.08], [0.62, 2.078], [0.8, 2.045], [0.96, 2.01], [1.1, 1.955]]);
const top = curve([[-2.05, 1.095], [-1.6, 1.085], [-1, 1.066], [0, 1.036], [0.75, 1.01], [1.2, 0.98], [1.6, 0.942], [1.85, 0.912], [2.0, 0.888]]);
const NF = 3.7; const NR = 4.4; const pw = (v, n) => Math.sign(v) * Math.abs(v) ** (2 / n);
/** A point of the shell: t = 0 at the nose, HALF on the driver's side, PI at the tail. */
export function shellAt(t, y) {
  const c = Math.cos(t); const s = Math.sin(t); const n = c > 0 ? NF : NR; const z = pw(c, n) * (c > 0 ? nose(y) : tail(y)); let w = wide(y) * (1 - 0.04 * (z / 2.08) ** 2 - 0.03 * (z / 2.08) ** 6);
  for (const q of [CAR.zf, CAR.zr]) w += 0.02 * Math.exp(-(((z - q) / 0.44) ** 4)) * Math.exp(-(((y - 0.6) / 0.26) ** 4)); // the wings stand out over the wheels
  if (z < 0.8 && z > -1.0) w -= 0.016 * Math.exp(-(((y - 0.52) / 0.13) ** 2)) * Math.min(1, (0.8 - z) * 5, (z + 1) * 5); // the doors are drawn in low down
  return [pw(s, n) * w, y, z];
}
const zOf = (t, y = 0.4) => shellAt(t, y)[2];
/** The angle on the driver's side where the shell passes z. */
export function angleAt(z, y = 0.6) { let a = 0; let b = PI; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (zOf(m, y) > z) a = m; else b = m; } return (a + b) / 2; }
const topY = t => top(zOf(t, 0.75));
function footY(t) { const at = z => { let h = 0.21; for (const q of [CAR.zf, CAR.zr]) { const d = Math.abs(z - q); if (d < CAR.arch) h = Math.max(h, CAR.r + Math.sqrt(CAR.arch ** 2 - d * d)); } return h; }; if (Math.abs(Math.sin(t)) < 0.6) return at(9); for (let y = 0.76; y > 0.21; y -= 0.004) { const h = at(zOf(t, y)); if (h > y) return h; } return 0.21; /* from above: where the panel first meets the wheel arch */ }
export const edge = (t, inset = 0) => { const y = topY(t); const p = shellAt(t, y); const l = Math.hypot(p[0], p[2]) || 1; return [p[0] - p[0] / l * inset, y, p[2] - p[2] / l * inset]; };

const angles = (() => { // samples around half the car, close together at the wheel arches and door edges
  const zs = []; for (let z = 1.93; z > -1.93; z -= 0.08) zs.push(z); for (const q of [CAR.zf, CAR.zr]) for (const k of [1.004, 0.9995, 0.99, 0.965, 0.92, 0.85, 0.76, 0.64, 0.5, 0.34, 0.17, 0, -0.17, -0.34, -0.5, -0.64, -0.76, -0.85, -0.92, -0.965, -0.99, -0.9995, -1.004]) zs.push(q + k * CAR.arch); zs.push(...CAR.door, -0.98);
  const key = new Set([...CAR.door, -0.98, ...[CAR.zf, CAR.zr].flatMap(q => [1.004, 0.9995, -0.9995, -1.004].map(k => q + k * CAR.arch))]); const a = zs.sort((p, q) => q - p).map(z => [angleAt(z, 0.45), key.has(z)]); for (let i = 0; i < 12; i++) a.push([Math.asin((i / 12 * 0.93) ** (NF / 2)), false], [PI - Math.asin((i / 12 * 0.94) ** (NR / 2)), false]); a.push([0, true], [PI, true]);
  a.sort((p, q) => p[0] - q[0]); const out = []; for (const [t, k] of a) { const l = out[out.length - 1]; if (!l || t - l[0] > 0.004 || (k && t - l[0] > 1e-5)) out.push([t, k]); } return out.map(p => p[0]);
})();

/** Lays a sheet over P(a, b) at the given sample grid; normals come from the surface itself. out(p) = a direction that must be outside.
 * uv(i, j, a, b): i and j run 0 … 1 over the grid. */
export function lay(g, P, as, bOf, s, { out = p => [p[0], p[1] - 0.55, p[2] * 0.4], keep = null, off = 0, uv = null } = {}) {
  const e = 2e-3; const nb = bOf(as[0]).length; const V = []; const N = []; let vote = 0; const B = as.map(bOf);
  as.forEach((a, i) => B[i].forEach((b) => { const p = P(a, b); const p1 = P(a + e, b); const p0 = P(a - e, b); const q1 = P(a, b + e); const q0 = P(a, b - e); const u = [0, 1, 2].map(k => p1[k] - p0[k]); const v = [0, 1, 2].map(k => q1[k] - q0[k]); const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); V.push(p); N.push(l > 1e-13 ? n.map(k => k / l) : null); if (l > 1e-13) { const o = out(p); vote += Math.sign(n[0] * o[0] + n[1] * o[1] + n[2] * o[2]) * Math.min(1, l * 1e4); } }));
  const f = vote < 0 ? -1 : 1; const turn = f * Math.sign(as[as.length - 1] - as[0]) * Math.sign(B[0][nb - 1] - B[0][0]); const base = g.count; V.forEach((p, i) => { let n = N[i]; if (!n) n = N[i + nb] || N[i - nb] || N[i + 1] || N[i - 1] || [0, f, 0]; const ia = Math.floor(i / nb); const r = uv ? uv(ia / (as.length - 1), (i % nb) / (nb - 1), as[ia], B[ia][i % nb]) : [p[2], p[1]]; g.vert(p[0] + n[0] * f * off, p[1] + n[1] * f * off, p[2] + n[2] * f * off, n[0] * f, n[1] * f, n[2] * f, r[0], r[1], s); });
  for (let i = 0; i < as.length - 1; i++) for (let j = 0; j < nb - 1; j++) { if (keep && !keep((as[i] + as[i + 1]) / 2, (B[i][j] + B[i][j + 1]) / 2, j)) continue; const k = base + i * nb + j; const m = k + nb; if (turn > 0) g.idx.push(k, m, m + 1, k, m + 1, k + 1); else g.idx.push(k, m + 1, m, k, k + 1, m + 1); }
}
export const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const VS = [0, 0.1325, 0.17, 0.215, 0.27, 0.34, 0.41, 0.48, 0.55, 0.62, 0.68, 0.74, 0.79, 0.84, 0.88, 0.92, 0.96, 1];
const levels = (t) => { const a = footY(t); const b = topY(t); return VS.map(v => a + (b - a) * v); };
/** A piece of trim lying on the shell between two angles and two heights. */
const decal = (g, t0, t1, lo, hi, s, { off = 0.003, nu = 16, nv = 6, uv = null } = {}) => { const f = v => (typeof v === 'function' ? v : () => v); const a = f(lo); const b = f(hi); lay(g, shellAt, span(t0, t1, nu), t => span(a(t), b(t), nv), s, { off, uv }); };
const seam = (g, pts, r = 0.0028, s = C.seal) => g.tube(pts, r, s, { seg: 6, steps: 1 });
const onX = (x, front = true) => { const a = Math.asin((Math.min(0.999, Math.abs(x) / 0.9)) ** ((front ? NF : NR) / 2)); return (front ? a : PI - a) * Math.sign(x || 1); };

// ---------------------------------------------------------------- the glasshouse: a rail from the foot of the windscreen over the roof to the boot
const RAIL = [[0.735, 1.03, 0.82, 0.014, 0.16], [0.69, 1.15, 0.58, 0.03, 0.13], [0.645, 1.275, 0.34, 0.04, 0.09], [0.602, 1.385, 0.12, 0.045, 0.05], [0.586, 1.434, -0.06, 0.046, 0.02], [0.58, 1.458, -0.4, 0.047, 0], [0.572, 1.452, -0.85, 0.045, -0.005], [0.56, 1.425, -1.25, 0.042, -0.01], [0.545, 1.385, -1.52, 0.034, -0.03], [0.57, 1.25, -1.67, 0.026, -0.08], [0.592, 1.108, -1.795, 0.012, -0.125]];
const RZ = [0, 1, 3, 4].map(k => curve(RAIL.map((p, i) => [i, p[k]]))); const RAILZ = curve(RAIL.map((p, i) => [i, p[2]]));
const rail = (s) => [RZ[0](s), RZ[1](s), RAILZ(s), RZ[2](s), RZ[3](s)]; const SN = RAIL.length - 1;
const railAt = (z) => { let a = 0; let b = SN; for (let i = 0; i < 36; i++) { const m = (a + b) / 2; if (RAILZ(m) > z) a = m; else b = m; } return rail((a + b) / 2); };
/** Windscreen, roof and rear window: s along the rail, q = -1 … 1 across. */
const roofAt = (s, q) => { const [x, y, z, c, b] = rail(Math.min(SN, Math.max(0, s))); const k = 1 - q * q; return [x * q, y + c * k, z + b * k]; };
const beltP = (z) => { const p = edge(angleAt(z, 1.0), 0.016); return [p[0], p[1] + 0.004, z]; };
/** The side windows: z along the car, v from the belt line up to the rail; side = 1 driver, -1 passenger. */
const sideAt = side => (z, v) => { const a = beltP(z); const r = railAt(z); return [side * (a[0] + (r[0] - a[0]) * v + 0.02 * Math.sin(Math.max(0, Math.min(1, v)) * PI)), a[1] + (r[1] - a[1]) * v, z]; };
const WS = [0.1, 3.6]; const RW = [8.25, SN - 0.12]; const Q = 0.915; // where the glass of the windscreen and rear window begins and ends
const FW = [-0.262, 0.47]; const BW = [-1.03, -0.36]; const V0 = 0.05; const V1 = 0.875;

export function carBody(g, paint = C.lagoon, roof = C.roof, no = 'plate') {
  const D = [angleAt(CAR.door[1], 0.45), angleAt(CAR.door[0], 0.45)]; const inDoor = (t, j) => t > D[0] && t < D[1] && j >= 1;
  lay(g, shellAt, angles, levels, paint, { keep: (t, y, j) => !inDoor(t, j) }); lay(g, shellAt, angles.map(t => -t), t => levels(-t), paint);
  const door = angles.filter(t => t >= D[0] - 1e-6 && t <= D[1] + 1e-6); g.part('work', () => { lay(g, shellAt, door, t => levels(t).slice(1), paint); doorTrim(g, 1, door); sideWindow(g, 1, FW); });
  // bonnet, with the clamshell line and two soft ridges, and the ledge under the rear window
  const nz = angles.filter(t => zOf(t, 0.9) > 0.72); const bz = angles.filter(t => zOf(t, 1.0) < -1.74); const hood = curve([[0.7, 0.05], [1.2, 0.055], [1.6, 0.044], [1.85, 0.022], [1.985, 0]]); const qs = span(-1, 1, 30);
  lay(g, (t, q) => { const p = edge(t); const a = Math.abs(q); const crease = Math.max(0, 1 - Math.abs(a - 0.6) / 0.13) ** 2 * 0.007; return [p[0] * q, p[1] + hood(p[2]) * (1 - q ** 2) + crease * Math.min(1, Math.max(0, (1.96 - p[2]) * 3)), p[2]]; }, nz, () => qs, paint, { out: () => [0, 1, 0] });
  lay(g, (t, q) => { const p = edge(t); return [p[0] * q, p[1] + 0.006 * (1 - q * q), p[2]]; }, bz, () => qs, paint, { out: () => [0, 1, 0] });
  // shoulders between the shell and the glass
  const zs = span(0.815, -1.79, 40); const ledge = (g, side, zs) => lay(g, (z, v) => { const a = edge(angleAt(z, 1.0)); const b = beltP(z); return [side * (a[0] + (b[0] - a[0]) * v), a[1] + (b[1] - a[1]) * v, z]; }, zs, () => [0, 1], paint, { out: () => [side * 0.3, 1, 0] }); ledge(g, -1, zs); ledge(g, 1, span(0.815, CAR.door[1], 2)); ledge(g, 1, span(CAR.door[0], -1.79, 24)); g.part('work', () => ledge(g, 1, span(...[...CAR.door].reverse(), 16)));
  // windscreen frame, black roof with its spoiler and rails, rear frame
  const frame = (s0, s1, n, s) => { for (const f of [-1, 1]) lay(g, roofAt, span(s0, s1, n), () => span(f * Q, f, 3), s, { out: () => [f * 0.4, 1, 0] }); }; frame(0, 3.7, 20, roof); frame(8, SN, 12, paint); lay(g, roofAt, span(WS[1], RW[0], 26), () => span(-1, 1, 24), roof, { out: () => [0, 1, 0] });
  for (const [s0, s1, q0, q1] of [[0, WS[0] + 0.12, -Q, Q], [WS[1] - 0.14, WS[1] + 0.02, -Q, Q], [WS[0], WS[1], -Q, -Q + 0.05], [WS[0], WS[1], Q - 0.05, Q], [RW[0] - 0.02, RW[0] + 0.14, -Q, Q], [SN - 0.24, SN, -Q, Q], [RW[0], SN, -Q, -Q + 0.05], [RW[0], SN, Q - 0.05, Q]]) lay(g, roofAt, span(s0, s1, 6 + Math.round((s1 - s0) * 4)), () => span(q0, q1, Math.max(2, Math.round((q1 - q0) * 14))), C.black, { out: () => [0, 1, 0], off: s0 === RW[0] || s0 === WS[0] ? 0.0012 : 0.001 });
  { const lip = (q, v) => { const p = roofAt(7.6, q); return [p[0] * 0.985, p[1] + 0.012 - 0.03 * v - 0.012 * v * v, p[2] - 0.02 - 0.27 * v + 0.05 * q * q * v]; }; const n = span(-1, 1, 24); lay(g, lip, n, () => span(0, 1, 5), roof, { out: () => [0, 1, 0] }); lay(g, (q, v) => { const p = lip(q, v); return [p[0], p[1] - 0.022 * (1 - 0.4 * v), p[2]]; }, n, () => span(0, 1, 5), roof, { out: () => [0, -1, 0] }); lay(g, (q, v) => { const p = lip(q, 1); return [p[0], p[1] - 0.0132 * v, p[2]]; }, n, () => [0, 1], roof, { out: () => [0, 0, -1] }); for (const f of [-1, 1]) lay(g, (v, k) => { const p = lip(f, v); return [p[0], p[1] - 0.022 * (1 - 0.4 * v) * k, p[2]]; }, span(0, 1, 5), () => [0, 1], roof, { out: () => [f, 0, 0] }); const m = lip(0, 1); g.box(0.24, 0.008, 0.004, 0, m[1] - 0.012, m[2] - 0.001, C.red, { bev: 0.001 }); }
  for (const f of [-1, 1]) { const y = z => railAt(z)[1]; g.tube([[f * 0.562, y(0.0) + 0.012, 0.0], [f * 0.56, y(-0.1) + 0.045, -0.1], ...span(-0.25, -1.15, 6).map(z => [f * (0.556 - 0.004 * Math.abs(z)), y(z) + 0.05, z]), [f * 0.545, y(-1.3) + 0.04, -1.3], [f * 0.542, y(-1.42) + 0.008, -1.42]], 0.0125, C.silver, { seg: 12, steps: 5 }); }
  g.at(0, 1.488, -1.22, () => g.skin((u, v) => { const a = u * 2 * PI; const k = (1 - v) ** 0.6; return [Math.sin(a) * 0.022 * k, v * 0.055, Math.cos(a) * 0.075 * k - v * 0.055]; }, 20, 8, roof));
  for (const side of [1, -1]) { sideWindow(g, side, FW, side > 0); sideWindow(g, side, BW); pillars(g, side, paint, roof); }
  // seams
  const rise = (z, y0, y1, side, bend = () => 0) => span(y0, y1, 14).map((y) => { const p = shellAt(angleAt(z + bend(y), y), y); return [p[0] * side, y, p[2]]; }); const run = (z0, z1, y, n, side) => span(z0, z1, n).map((z) => { const p = shellAt(angleAt(z, y), y); return [p[0] * side, y, p[2]]; });
  for (const side of [1, -1]) {
    seam(g, rise(CAR.door[1], 0.325, 1.0, side)); seam(g, rise(CAR.door[0], 0.325, 1.04, side)); seam(g, run(CAR.door[1], -0.9, 0.325, 24, side)); seam(g, rise(-0.93, 0.325, 1.062, side, y => -0.2 * Math.max(0, (y - 0.42) / 0.62) ** 0.7)); seam(g, nz.filter((_, i) => i % 2 === 0).map((t) => { const p = edge(t); return [p[0] * side * 0.992, p[1] + 0.001, p[2] - 0.004]; }), 0.0024);
    seam(g, rise(1.72, 0.7, 0.93, side, y => 0.1 * (y - 0.7)), 0.0022); seam(g, rise(-1.86, 0.72, 0.93, side), 0.0022); if (side < 0) { const p = shellAt(angleAt(-1.42, 0.9), 0.9); g.at(-p[0], 0.9, -1.42, () => g.ring(0.075, 0.0022, 0, 0, 0, C.seal, { seg: 36, side: 5 }), -HALF, 0.04); }
    cladding(g, side); { const h = z => () => handle(g, z, side, paint); if (side > 0) g.part('work', h(-0.16)); else h(-0.16)(); h(-0.95)(); } if (side > 0) g.part('work', () => mirrorCap(g, side, roof)); else mirrorCap(g, side, roof);
    for (const zw of [CAR.zf, CAR.zr]) { g.at(side * CAR.wx, CAR.r, zw, () => wheel(g), side * HALF); g.at(side * 0.67, CAR.r, zw, () => { g.skin((u, v) => { const a = -0.25 + u * (PI + 0.5); return [Math.cos(a) * 0.374, Math.sin(a) * 0.374, (v - 0.5) * 0.36]; }, 28, 1, C.under, { two: true }); g.skin((u, v) => { const a = u * PI; return [Math.cos(a) * 0.374 * v, Math.sin(a) * 0.374 * v - 0.1, 0]; }, 24, 1, C.under, { two: true }); }, HALF); }
  }
  front(g, no); rear(g, no); inside(g, paint);
  g.box(1.3, 0.05, 1.75, 0, 0.18, -0.09, C.under, { bev: 0, max: 0.6 }); g.box(0.95, 0.05, 3.7, 0, 0.19, 0, C.under, { bev: 0, max: 0.6 });
}

/** Dark plastic round the wheels and along the sills, standing a little proud of the paint. */
function cladding(g, side) {
  const out = { out: p => [side, 0.05, p[2] * 0.1] }; const at = (z, y) => { const yy = Math.max(0.17, y); const p = shellAt(angleAt(z, yy), yy); return [p[0] * side, y, p[2]]; };
  for (const [zw, k] of [[CAR.zf, 1], [CAR.zr, -1]]) { // k points to the bumper
    const R = [CAR.arch - 0.012, CAR.arch - 0.006, 0.41, 0.44, 0.462, 0.47, 0.4702]; const O = [-0.012, 0.012, 0.013, 0.013, 0.012, 0.007, -0.004]; const phi = span(-0.36, PI + 0.36, 48); const rr = (a, j) => { const c = Math.cos(a); const s = Math.sin(a); const w = (R[j] - R[1]) / (R[5] - R[1]); return R[j] + Math.max(0, w) * (0.018 * Math.abs(Math.sin(a * 2)) + 0.01 * (c * k > 0 ? c * k * 1.5 : 0) + 0.012 * s); };
    const b = g.count; const n = R.length; phi.forEach((a) => R.forEach((_, j) => { const r = rr(a, j); const z = zw + Math.cos(a) * r; const y = Math.max(0.205, CAR.r + Math.sin(a) * r); const p = at(z, y); const e = 0.01; const p1 = at(z + e, y); const p2 = at(z, y + e); const u = [p1[0] - p[0], 0, p1[2] - p[2]]; const v = [p2[0] - p[0], e, p2[2] - p[2]]; let m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...m) * Math.sign(m[0] * side) || 1; m = m.map(q => q / l); const t = j < 2 ? -0.6 : j > 4 ? 0.8 : 0; const N = [m[0], m[1] + Math.sin(a) * t, m[2] + Math.cos(a) * t]; const nl = Math.hypot(...N); g.vert(p[0] + m[0] * O[j], p[1], p[2] + m[2] * O[j], N[0] / nl, N[1] / nl, N[2] / nl, z, y, C.clad); }));
    for (let i = 0; i < phi.length - 1; i++) for (let j = 0; j < n - 1; j++) { const q = b + i * n + j; const m = q + n; if (side < 0) g.idx.push(q, m + 1, m, q, q + 1, m + 1); else g.idx.push(q, m, m + 1, q, m + 1, q + 1); }
  }
  const z0 = CAR.zf - 0.43; const z1 = CAR.zr + 0.43; const zs = span(z0, z1, 26); const P = (z, v) => { const y = 0.21 + v * 0.13; const p = at(z, y); return [p[0] + side * (v > 0.95 ? 0.002 : 0.012), y, z]; }; lay(g, P, zs, () => [0, 0.3, 0.6, 0.9, 0.96, 1.04], C.clad, out); g.tube(span(z0 - 0.06, z1 + 0.06, 20).map(z => { const p = at(z, 0.352); return [p[0] + side * 0.004, 0.352, z]; }), 0.0055, C.silver, { seg: 8, steps: 1 });
}
function sideWindow(g, side, [z0, z1], skip = false) { // belt strip and black frame round a side window; the glass itself is in carGlass()
  if (skip) return; const P = sideAt(side); const out = { out: () => [side, 0.3, 0] }; const zs = span(z0 - 0.03, z1 + (z1 > 0 ? 0.2 : 0.03), 18);
  lay(g, P, zs, () => [0, 0.018, V0], C.black, { ...out, off: 0.003 }); lay(g, P, zs.filter(z => z <= z1 + 0.032), () => [V1, V1 + 0.03], C.black, { ...out, off: 0.001 });
  for (const [a, b] of [[z0 - 0.045, z0 + 0.012], [z1 - 0.012, z1 + 0.045]]) lay(g, P, span(a, b, 2), () => span(V0, V1 + 0.03, 6), C.black, { ...out, off: 0.0008 }); if (z1 > 0) lay(g, P, span(z1 + 0.04, 0.7, 5), () => span(V0, V1, 4), C.black, { ...out, off: 0 });
}
function pillars(g, side, paint, roof) { // everything of the glasshouse that is not glass
  const P = sideAt(side); const out = { out: () => [side, 0.3, 0] }; lay(g, P, span(0.7, -1.09, 32), () => span(V1 + 0.028, 1, 3), roof, out); lay(g, P, span(0.818, 0.68, 5), () => span(0, 1, 4), roof, out);
  lay(g, P, span(-1.05, -1.792, 16), () => span(0, 1, 12), paint, out); lay(g, P, span(-1.05, -1.55, 12), () => span(0.72, 1, 4), roof, { ...out, off: 0.0015 }); lay(g, (z, v) => P(z, V0 + (V1 - V0) * v * (1 - 0.0 * z)), span(-1.05, -1.17, 3), () => span(0, 1, 6), C.black, { ...out, off: 0.002 }); // the rear corner: paint below, black above
  lay(g, P, span(-0.225, -0.4, 3), () => span(0.0, V1 + 0.03, 8), C.black, { ...out, off: -0.001 });
}
function handle(g, z, side, paint) { const y = 0.915; const t = angleAt(z, y); decal(g, side * angleAt(z + 0.06, y), side * angleAt(z - 0.07, y), 0.894, 0.936, C.black, { nu: 8, nv: 4, off: 0.0015 }); const p = shellAt(t, y); g.at(p[0] * side + side * 0.02, y, z, () => { pillow(g, 0.022, 0.03, 0.2, 0, -0.012, 0, paint, { e: 0.5 }); for (const a of [-0.08, 0.08]) g.box(0.03, 0.016, 0.02, -side * 0.012, -0.006, a, C.black, { bev: 0.003 }); }); }
export function mirrorCap(g, side, paint, lamp = C.amber) {
  g.at(side * 0.985, 1.075, 0.56, () => { g.skin((u, v) => { const a = u * 2 * PI; const b = (0.5 - v) * PI; const k = Math.cos(b) ** 0.55; const c = Math.cos(a); const s = Math.sin(a); return [Math.sin(b) * 0.118, 0.012 + Math.sign(s) * Math.abs(s) ** 0.7 * k * 0.078, Math.max(-0.052, c * k * 0.095)]; }, 36, 22, paint); g.box(0.2, 0.122, 0.004, 0, -0.049, -0.0535, C.black, { bev: 0.0015 }); g.box(0.182, 0.108, 0.003, 0, -0.042, -0.0562, surf('#dfe5e7', 0.05, 1, PAINT), { bev: 0.001 }); g.box(0.12, 0.012, 0.012, side * 0.05, 0.0, 0.083, lamp, { bev: 0.004 }); });
  g.at(side * 0.86, 1.01, 0.58, () => g.loft([[0, 0, 0, 0.018, 0.05], [side * 0.03, 0.03, 0, 0.02, 0.045], [side * 0.07, 0.045, -0.01, 0.02, 0.04]], C.black, { seg: 18 }));
}

/** Alloy wheel with its tyre; it turns about local Z, the outside faces +Z. */
export function wheel(g) {
  g.at(0, 0, 0, () => {
    const R = CAR.r; const w = 0.112; g.lathe([[0.236, -w * 0.86], [0.262, -w], [0.3, -w * 1.02], [0.322, -w * 0.94], [R - 0.003, -w * 0.78], [R, -w * 0.62], [R, -0.047], [R - 0.008, -0.045], [R - 0.008, -0.037], [R, -0.035], [R, -0.005], [R - 0.008, -0.003], [R - 0.008, 0.005], [R, 0.007], [R, 0.037], [R - 0.008, 0.039], [R - 0.008, 0.047], [R, 0.049], [R, w * 0.62], [R - 0.003, w * 0.78], [0.322, w * 0.94], [0.3, w * 1.02], [0.29, w * 1.02], [0.288, w * 1.045], [0.272, w * 1.04], [0.262, w], [0.236, w * 0.86]], 0, 0, 0, C.tyre, { seg: 72, sharp: false });
    g.lathe([[0.2, -0.09], [0.232, -0.088], [0.214, -0.03], [0.216, 0.05], [0.228, 0.088]].reverse(), 0, 0, 0, C.alloyDk, { seg: 60, sharp: false }); g.lathe([[0.226, 0.07], [0.2385, 0.09], [0.241, 0.1], [0.236, 0.104], [0.226, 0.098], [0.214, 0.076]], 0, 0, 0, C.alloy, { seg: 72, sharp: false });
    g.lathe([[0.155, -0.035], [0.155, -0.012], [0.07, -0.012]], 0, 0, 0, C.disc, { seg: 48 }); g.lathe([[0.07, -0.012], [0.068, 0.03], [0, 0.03]], 0, 0, 0, C.alloyDk, { seg: 30 }); g.at(0.115, -0.03, 0, () => g.box(0.08, 0.05, 0.12, 0, 0, 0, surf('#7d8184', 0.45, 0.5, PAINT), { bev: 0.01 }), 0.5);
    for (let i = 0; i < 5; i++) for (const k of [-1, 1]) g.at(0, 0, 0, () => { const pr = (r) => 0.086 - 0.034 * Math.sin(Math.min(1, (r - 0.03) / 0.19) * PI) - 0.012 * (0.22 - r) / 0.2; g.skin((u, v) => { const r = 0.036 + 0.189 * v; const h = 0.0165 - 0.0045 * v; const x = k * (0.012 + 0.029 * v); const a = u * 2 * PI; const c = Math.cos(a); const s = Math.sin(a); return [x + Math.sign(s) * Math.abs(s) ** 0.6 * h, pr(r) + (c > 0 ? c ** 0.35 * 0.008 : c * 0.034), r]; }, 18, 10, C.alloy); }, i * 2 * PI / 5);
    g.lathe([[0.062, 0.045], [0.058, 0.072], [0.036, 0.08], [0.033, 0.086], [0.03, 0.088], [0, 0.0885]], 0, 0, 0, C.alloy, { seg: 36, sharp: false }); g.lathe([[0.024, 0.0888], [0, 0.0892]], 0, 0, 0, C.black, { seg: 28 }); for (let i = 0; i < 5; i++) { const a = (i + 0.5) * 2 * PI / 5; g.cyl(0.008, 0.012, Math.sin(a) * 0.046, 0.066, Math.cos(a) * 0.046, C.chrome, { seg: 6 }); }
  }, 0, HALF);
}

/** A patch of trim with free edges: lo and hi are heights along the way from angle t0 to t1. The rim folds back to the paint. */
const pod = (g, t0, t1, lo, hi, s, off, n = 24) => { const h = (t) => { const a = lo((t - t0) / (t1 - t0)); const b = hi((t - t0) / (t1 - t0)); return span(a, b, 6); }; decal(g, t0, t1, t => h(t)[0], t => h(t)[6], s, { nu: n, nv: 6, off }); };
function front(g, no) {
  // the mouth: six corners, wide in the middle, filled with a slanting mesh
  const lo = 0.37; const hi = 0.735; const half = curve([[lo, 0.37], [0.6, 0.545], [0.68, 0.555], [hi, 0.5]]); const on = (x, y, o = 0) => { const p = shellAt(onX(Math.abs(x) < 1e-4 ? 1e-4 : x), y); return [p[0], y, p[2] + o]; };
  lay(g, (q, y) => on(q * half(y), y, -0.004), span(-1, 1, 24), () => span(lo, hi, 8), C.matt, { off: 0.012, out: () => [0, 0, 1] });
  const inside2 = (x, y) => y > lo + 0.008 && y < hi - 0.008 && Math.abs(x) < half(y) - 0.012; const slope = 0.62; for (const d of [-1, 1]) for (let c = -1.2; c < 2.2; c += 0.052) { let pts = []; const flush = () => { if (pts.length > 1) g.tube(pts, 0.0044, C.black, { seg: 6, steps: 1 }); pts = []; }; for (let y = lo; y <= hi + 1e-6; y += 0.012) { const x = d * (y / slope - c * 1.0) * 1.0 + d * -0.0; if (inside2(x, y)) pts.push(on(x, y, 0.014)); else flush(); } flush(); }
  const rim = [...span(-1, 1, 24).map(q => [q, hi]), ...span(hi, lo, 10).slice(1).map(y => [1, y]), ...span(1, -1, 24).slice(1).map(q => [q, lo]), ...span(lo, hi, 10).slice(1).map(y => [-1, y])]; g.tube(rim.map(([q, y]) => on(q * half(y), y, 0.013)), 0.0095, C.silver, { seg: 10, steps: 1 });
  { const p = on(0, 0.655, 0.018); g.at(0, 0.655, p[2], () => g.at(0, 0, 0, () => g.loft([[0, 0, 0, 0.068, 0.036], [0, 0.007, 0, 0.066, 0.034], [0, 0.0075, 0, 0.05, 0.023], [0, 0.004, 0, 0.048, 0.021], [0, 0.0035, 0, 0.001, 0.001]], C.chrome, { seg: 36 }), 0, HALF)); } // a plain oval where the badge would be
  pod(g, onX(-0.27), onX(0.27), () => 0.797, () => 0.812, C.matt, 0.003, 16);
  for (const s of [-1, 1]) {
    // upper lamp: a thin blade of light running back into the wing
    const a0 = s * onX(0.47); const a1 = s * angleAt(1.5, 0.83); pod(g, a0, a1, k => 0.792 + 0.052 * k, k => 0.822 + 0.052 * k + 0.012 * Math.sin(k * PI), C.lens, 0.008, 34); pod(g, a0 + (a1 - a0) * 0.04, a0 + (a1 - a0) * 0.9, k => 0.796 + 0.049 * k, k => 0.8025 + 0.049 * k, C.drl, 0.0095, 34);
    // lower lamp in its dark frame, joined to the wheel cladding
    const b0 = s * onX(0.52); const b1 = s * angleAt(1.62, 0.6); pod(g, b0, b1, k => 0.455 + 0.02 * (1 - k), k => 0.62 + 0.085 * Math.sin(Math.min(1, k * 1.5) * HALF), C.clad, 0.012, 26); const c0 = s * onX(0.565); const c1 = s * onX(0.8); pod(g, c0, c1, k => 0.505 + 0.012 * k, k => 0.612 + 0.028 * k, C.lens, 0.016, 16); pod(g, c0, c1, k => 0.499 + 0.012 * k, k => 0.507 + 0.012 * k, C.silver, 0.0175, 16);
    for (const [x, r, m] of [[0.63, 0.036, C.clear], [0.715, 0.03, C.clear]]) { const t = onX(x); const y = 0.565 + (x - 0.63) * 0.12; const p = shellAt(t * s, y); g.at(p[0] + s * 0.004, y, p[2] + 0.014, () => { g.lathe([[r, 0.0], [r, 0.006], [r * 0.86, 0.008], [r * 0.8, 0.004], [0, 0.0045]], 0, 0, 0, C.chrome, { seg: 30 }); g.lathe([[r * 0.62, 0.0046], [r * 0.5, 0.014], [r * 0.2, 0.019], [0, 0.0195]], 0, 0, 0, m, { seg: 26, sharp: false }); }, s * (0.1 + t * 0.7), HALF); }
    { const p = on(s * 0.5, 0.29, 0.008); g.at(p[0], 0.29, p[2], () => { g.box(0.12, 0.032, 0.008, 0, -0.016, 0, C.clear, { bev: 0.003 }); }, s * 0.22); }
  }
  pod(g, onX(-0.86), onX(0.86), () => 0.215, () => 0.335, C.clad, 0.006, 44); pod(g, onX(-0.52), onX(0.52), k => 0.232, k => 0.262 + 0.01 * Math.sin(k * PI), C.silver, 0.011, 30); plate(g, shellAt(0, 0.46)[2] + 0.024, 0.46, 0, no);
}
function plate(g, z, y, ry, no) { g.at(0, y, ry ? -z : z, () => { g.box(0.535, 0.125, 0.012, 0, -0.0625, 0, C.black, { bev: 0.003 }); g.print(0.52, 0.11, 0, 0, 0.0066, wsheet(no), 0.35); }, ry); }
function rear(g, no) {
  const back = (x, y, o = 0) => { const p = shellAt(onX(Math.abs(x) < 1e-4 ? 1e-4 : x, false), y); return [p[0], y, p[2] - o]; };
  for (const s of [-1, 1]) { // slim lamp high up, wedge-shaped; signal and reversing lamps lower down in the cladding
    const a0 = s * angleAt(-1.6, 0.98); const a1 = s * onX(0.4, false); const q = k => Math.min(1, k * 2.2); pod(g, a0, a1, k => 0.965 - 0.03 * q(k) + 0.03 * Math.max(0, k - 0.6), k => 0.985 + 0.02 * q(k) - 0.045 * Math.max(0, k - 0.5), C.red, 0.008, 34); pod(g, a0 + (a1 - a0) * 0.1, a0 + (a1 - a0) * 0.94, k => 0.965, k => 0.971, C.tail, 0.0095, 34);
    const b0 = s * angleAt(-1.8, 0.6); const b1 = s * onX(0.52, false); pod(g, b0, b1, k => 0.44 + 0.06 * k * k, k => 0.75 - 0.05 * k, C.clad, 0.012, 26); const m0 = s * onX(0.8, false); const m1 = s * onX(0.58, false); const at = k => m0 + (m1 - m0) * k; pod(g, at(0), at(1), k => 0.565, k => 0.695 - 0.02 * k, C.red, 0.017, 16); pod(g, at(0.1), at(0.42), () => 0.6, () => 0.675, C.amber, 0.0185, 8); pod(g, at(0.46), at(0.9), () => 0.6, () => 0.668, C.clear, 0.0185, 8);
  }
  const L = onX(0.88, false); pod(g, L, 2 * PI - L, () => 0.215, k => 0.4 + 0.05 * Math.sin(k * PI), C.clad, 0.006, 44); const S = onX(0.6, false); pod(g, S, 2 * PI - S, () => 0.27, k => 0.32 + 0.025 * Math.sin(k * PI), C.silver, 0.011, 30); const T = onX(0.33, false); pod(g, T, 2 * PI - T, () => 0.69, () => 0.86, C.black, 0.002, 16); pod(g, onX(0.36, false), 2 * PI - onX(0.36, false), () => 0.87, () => 0.886, C.silver, 0.006, 20); plate(g, tail(0.77) + 0.014, 0.77, PI, no);
  seam(g, span(-1, 1, 30).map(q => back(q * 0.74, 0.545 + 0.0 * q)), 0.0026); for (const s of [-1, 1]) seam(g, span(0.545, 1.09, 10).map(y => back(s * (0.74 - 0.02 * (y - 0.545)), y)), 0.0026); { const p = back(0.45, 0.235, 0.02); g.at(0.45, 0.25, p[2] + 0.03, () => g.cyl(0.03, 0.09, 0, -0.045, 0, C.chrome, { seg: 24 }), 0, HALF); }
  { const p = roofAt(SN - 0.35, 0); g.at(0, p[1], p[2], () => { g.at(0, 0.0, -0.012, () => g.lathe([[0.026, 0], [0.024, 0.02], [0, 0.022]], 0, 0, 0, C.black, { seg: 20 }), 0, -HALF * 0.55); g.rod([0, 0.01, -0.03], [0.3, 0.06, 0.03], 0.006, C.black, { seg: 8 }); }); }
}

// ---------------------------------------------------------------- inside
const UP = 0.075; const BACK = -0.09; // where the cabin's own frame lies in the car
export const SEAT = { x: 0.37, z: -0.17 + BACK, y: 0.5 + UP }; export const WHEEL = [0.37, 0.835 + UP, 0.2 + BACK]; export const MATS = [[0.4, 0.284 + UP, 0.42 + BACK], [-0.4, 0.284 + UP, 0.42 + BACK]]; export const FLOOR_Y = 0.27 + UP; export const CONSOLE = { x: 0, w: 0.2, y: 0.55 + UP, cups: [[0, 0.03 + BACK], [0, -0.07 + BACK]] };
function doorTrim(g, side, ts) { // the lining of a door, seen from the seat
  const P = (t, y) => { const p = shellAt(t, y); const k = 0.052 + 0.028 * Math.exp(-(((y - 0.79) / 0.05) ** 2)); return [side * (p[0] - k), y, p[2]]; }; const o = { out: () => [-side, 0, 0] }; const band = (a, b, s) => lay(g, P, ts, () => span(a, b, 5), s, o); band(0.325, 0.52, C.dash); band(0.52, 0.76, C.leather); band(0.76, 0.83, C.dash); band(0.83, 1.02, C.dash);
}
function seat(g, x, z, s = C.leather) {
  g.at(x, 0, z, () => {
    g.box(0.42, 0.1, 0.42, 0, 0.27, 0, C.dash, { bev: 0.02 }); g.at(0, 0.36, 0.02, () => { pillow(g, 0.36, 0.13, 0.5, 0, 0, 0, s, { e: 0.35, f: 0.5 }); for (const a of [-1, 1]) pillow(g, 0.11, 0.165, 0.5, a * 0.205, 0, -0.01, C.leatherDk, { e: 0.6 }); }, 0, -0.09);
    g.at(0, 0.47, -0.22, () => { pillow(g, 0.35, 0.56, 0.12, 0, 0.02, 0, s, { e: 0.4 }); for (const a of [-1, 1]) pillow(g, 0.1, 0.5, 0.17, a * 0.2, 0.02, 0.012, C.leatherDk, { e: 0.6 }); g.at(0, 0, -0.05, () => pillow(g, 0.44, 0.58, 0.07, 0, 0.0, 0, C.dash, { e: 0.3 })); for (const a of [-0.06, 0.06]) g.cyl(0.006, 0.12, a, 0.57, 0, C.trim, { seg: 10 }); pillow(g, 0.26, 0.17, 0.1, 0, 0.64, 0.005, s, { e: 0.5 }); for (const y of [0.16, 0.28, 0.4]) g.box(0.29, 0.003, 0.004, 0, y, 0.0585, C.stitch, { bev: 0 }); }, 0, -0.24);
  });
}
function inside(g, paint) { lining(g, paint); g.at(0, UP, BACK, () => cabin(g)); }
function lining(g, paint) {
  g.patch([-0.78, FLOOR_Y, 0.72], [1.56, 0, 0], [0, 0, -1.95], C.carpet, { max: 0.3 }); g.box(0.24, 0.13, 1.85, 0, FLOOR_Y, -0.24, C.carpet, { bev: 0.04, max: 0.4 }); // floor and tunnel
  // roof lining, back of the pillars, linings of the other doors
  const roofIn = (s, q) => { const p = roofAt(s, q); return [p[0] * 0.965, p[1] - 0.03, p[2]]; }; lay(g, roofIn, span(3.3, 8.4, 20), () => span(-1, 1, 14), C.head, { out: () => [0, -1, 0] }); for (const f of [-1, 1]) { lay(g, roofIn, span(0.3, 3.4, 8), () => span(f * 0.86, f, 2), C.head, { out: () => [-f * 0.4, -1, 0] }); lay(g, roofIn, span(8.3, SN, 8), () => span(f * 0.84, f, 2), C.head, { out: () => [-f * 0.4, -1, 0] }); }
  for (const side of [1, -1]) { const P = sideAt(side); const In = (z, v) => { const p = P(z, v); return [p[0] - side * 0.03, p[1], p[2]]; }; const o = { out: () => [-side, 0, 0] }; lay(g, In, span(0.7, -1.78, 22), () => span(0.86, 1, 2), C.head, o); lay(g, In, span(-0.22, -0.42, 2), () => span(0, 0.9, 6), C.head, o); lay(g, In, span(-1.03, -1.78, 6), () => span(0, 1, 5), C.head, o); const ts = angles.filter(t => zOf(t) < 0.77 && zOf(t) > -1.02); if (side < 0) doorTrim(g, side, ts); else doorTrim(g, side, ts.filter(t => zOf(t, 0.45) <= CAR.door[0] + 0.004)); g.box(0.045, 0.76, 0.09, side * 0.785, FLOOR_Y, -0.35, C.dash, { bev: 0.01 }); g.box(0.012, 0.88, 0.046, side * 0.742, FLOOR_Y + 0.06, -0.31, C.belt, { bev: 0.002 }); }
  // door opening on the driver's side: painted step and posts with rubber seals
  const J = [[CAR.door[1], 1], [CAR.door[0], -1]]; for (const [z, f] of J) lay(g, (y, v) => { const p = shellAt(angleAt(z, y), y); return [p[0] - v, y, p[2]]; }, span(0.325, z > 0 ? 1.0 : 1.04, 10), () => [0, 0.04, 0.09], paint, { out: () => [0, 0, -f] }); lay(g, (z, v) => { const p = shellAt(angleAt(z, 0.325), 0.325); return [p[0] - v, 0.325 + 0.02 * Math.min(1, v * 14), z]; }, span(...CAR.door, 12), () => [0, 0.03, 0.07, 0.13], paint, { out: () => [0, 1, 0] }); g.box(0.05, 0.005, 0.62, 0.79, 0.3455, 0.22, C.trim, { bev: 0.001 });
  { const a = (z, y, k = 0.088) => { const p = shellAt(angleAt(z, y), y); return [p[0] - k, y, p[2]]; }; g.tube([...span(1.0, 0.39, 6).map(y => a(CAR.door[1] - 0.012, y)), a(CAR.door[1] - 0.05, 0.352), ...span(0.62, -0.2, 6).map(z => a(z, 0.349)), a(CAR.door[0] + 0.05, 0.352), ...span(0.39, 1.04, 6).map(y => a(CAR.door[0] + 0.012, y))], 0.008, C.seal, { seg: 8, steps: 3 }); }
  MATS.forEach(([x, y, z], i) => { const f = () => floorMat(g, x, y - 0.012, z); if (i) f(); else g.part('work', f); }); g.patch([-0.78, FLOOR_Y, -1.23], [1.56, 0, 0], [0, 0.74, -0.2], C.carpet, { max: 0.4 }); g.box(1.1, 0.02, 0.3, 0, 1.06, -1.52, C.dash, { bev: 0.004, max: 0.4 });
}
export function cabin(g) { const st = C.dash;
  // dashboard
  const prof = [[0.955, 0.9], [0.945, 0.74], [0.955, 0.56], [0.94, 0.47], [0.9, 0.425], [0.83, 0.41], [0.76, 0.42], [0.66, 0.46], [0.5, 0.6]]; const py = curve(prof.map((p, i) => [i, p[0]])); const pz = curve(prof.map((p, i) => [i, p[1]])); lay(g, (q, v) => [q * (0.775 - 0.02 * v / 8), py(v) - 0.012 * q ** 4, pz(v) - 0.02 * q * q + 0.012 * Math.exp(-((q / 0.2) ** 2)) * (v > 2 && v < 6 ? -1 : 0)], span(-1, 1, 30), () => span(0, 8, 24), st, { out: () => [0, 0.5, -1] });
  g.box(1.44, 0.03, 0.012, 0, 0.79, 0.411, C.trim, { bev: 0.004, max: 0.3 }); for (const [x, w] of [[-0.64, 0.17], [-0.36, 0.3], [0.0, 0.26], [0.66, 0.14]]) { g.box(w, 0.052, 0.01, x, 0.835, 0.409, C.black, { bev: 0.004 }); for (let i = 0; i < 4; i++) g.box(w - 0.02, 0.0028, 0.006, x, 0.842 + i * 0.011, 0.4035, C.dashLt, { bev: 0 }); }
  g.at(0.0, 0.9, 0.425, () => { g.box(0.33, 0.145, 0.018, 0, 0, 0, C.screen, { bev: 0.006 }); g.print(0.31, 0.127, 0, 0.0725, 0, wsheet('navi'), 0.1); }, PI, -0.12); g.at(WHEEL[0], 0.885, 0.43, () => { g.skin((u, v) => { const a = (u - 0.5) * PI; return [Math.sin(a) * 0.17, Math.cos(a) * 0.085, -0.06 + v * 0.12]; }, 20, 3, st, { two: true }); g.at(0, 0.02, 0.02, () => g.print(0.27, 0.085, 0, 0, 0, wsheet('dials'), 0.12), PI); });
  g.box(0.24, 0.12, 0.02, 0, 0.67, 0.43, C.black, { bev: 0.006 }); for (let i = 0; i < 5; i++) g.box(0.036, 0.014, 0.006, -0.088 + i * 0.044, 0.74, 0.418, C.dashLt, { bev: 0.002 }); for (const a of [-0.075, 0.075]) g.at(a, 0.7, 0.42, () => g.lathe([[0.019, 0], [0.018, 0.018], [0, 0.0185]], 0, 0, 0, C.trim, { seg: 24 }), 0, -HALF);
  // steering wheel
  g.at(...WHEEL, () => { g.ring(0.183, 0.0155, 0, 0, 0, C.leatherDk, { seg: 56, side: 12 }); g.at(0, 0, 0.012, () => { pillow(g, 0.15, 0.12, 0.05, 0, -0.065, 0, st, { e: 0.6 }); g.lathe([[0.016, 0], [0, 0.0]], 0, 0, 0, C.trim, { seg: 20 }); }); for (const s of [-1, 1]) { g.box(0.115, 0.036, 0.018, s * 0.118, -0.03, 0.006, st, { bev: 0.006 }); g.box(0.05, 0.02, 0.006, s * 0.1, -0.022, -0.006, C.trim, { bev: 0.002 }); } g.box(0.05, 0.12, 0.016, 0, -0.17, 0.006, C.trim, { bev: 0.005 }); g.rod([0, -0.01, 0.02], [0, -0.05, 0.2], 0.035, st, { seg: 18 }); for (const s of [-1, 1]) g.rod([s * 0.03, 0.0, 0.05], [s * 0.17, 0.03, 0.045], 0.007, C.black, { seg: 10 }); }, 0, 0.42);
  // console between the seats: cup holders, selector, armrest
  { const { w, y } = CONSOLE; g.box(w, y - 0.33, 0.7, 0, 0.3, 0.08, st, { bev: 0.016, max: 0.3 }); g.box(w - 0.03, 0.006, 0.42, 0, y - 0.032, 0.2, C.black, { bev: 0.002 }); for (const [x, z] of CONSOLE.cups) g.at(x, y - 0.0255, z, () => { g.lathe([[0.039, 0], [0.043, 0.0025], [0.047, 0]], 0, 0, 0, C.trim, { seg: 36 }); g.lathe([[0.038, 0.0004], [0, 0.0004]], 0, 0, 0, C.under, { seg: 30 }); }); g.at(0, y - 0.026, 0.24, () => { g.lathe([[0.034, 0], [0.034, 0.012], [0.03, 0.016], [0, 0.017]], 0, 0, 0, C.trim, { seg: 32 }); }); for (let i = 0; i < 4; i++) g.box(0.03, 0.006, 0.02, -0.06 + i * 0.04, y - 0.028, 0.33, C.dashLt, { bev: 0.002 }); g.at(0, 0.5, -0.32, () => pillow(g, w - 0.01, 0.085, 0.28, 0, 0, 0, C.leatherDk, { e: 0.35 })); g.box(w - 0.02, 0.2, 0.28, 0, 0.3, -0.32, st, { bev: 0.01 }); }
  for (const s of [-1, 1]) seat(g, s * SEAT.x, SEAT.z); // rear bench
  g.at(0, 0.3, -0.98, () => { for (const x of [-0.45, 0.45]) pillow(g, 0.52, 0.2, 0.5, x, 0, 0, C.leather, { e: 0.35, f: 0.45 }); pillow(g, 0.42, 0.19, 0.5, 0, 0, 0, C.leatherDk, { e: 0.35, f: 0.45 }); }, 0, -0.08); g.at(0, 0.46, -1.26, () => { for (const x of [-0.42, 0.42]) { pillow(g, 0.5, 0.52, 0.13, x, 0, 0, C.leather, { e: 0.35 }); pillow(g, 0.26, 0.13, 0.08, x, 0.53, 0, C.leather, { e: 0.5 }); } pillow(g, 0.38, 0.5, 0.12, 0, 0, 0, C.leatherDk, { e: 0.35 }); }, 0, -0.3); 
  g.box(0.055, 0.09, 0.014, 0.42, 0.36, 0.66, C.black, { bev: 0.004 }); g.box(0.045, 0.15, 0.014, 0.29, 0.31, 0.64, C.black, { bev: 0.004 }); for (const s of [-1, 1]) g.box(0.4, 0.011, 0.34, s * 0.42, 0.272, -0.62, C.mat, { bev: 0.004 });
  g.at(0, 1.275, 0.3, () => { g.box(0.24, 0.062, 0.022, 0, 0, 0, C.black, { bev: 0.009 }); g.box(0.222, 0.048, 0.002, 0, 0.007, -0.0115, surf('#dfe5e7', 0.05, 1, PAINT), { bev: 0 }); g.rod([0, 0.05, 0.01], [0, 0.085, 0.06], 0.008, C.black); });
}
/** Ribbed rubber mat for a footwell; the middle of its underside is at x, y, z. */
export function floorMat(g, x = 0, y = 0, z = 0, s = C.mat) { g.at(x, y, z, () => { g.box(0.44, 0.007, 0.6, 0, 0, 0, s, { bev: 0.003 }); for (let i = 0; i < 9; i++) g.box(0.33, 0.004, 0.012, 0, 0.007, -0.2 + i * 0.05, s, { bev: 0.0015 }); for (const a of [-1, 1]) { g.box(0.012, 0.008, 0.58, a * 0.21, 0.006, 0, s, { bev: 0.003 }); g.box(0.42, 0.008, 0.012, 0, 0.006, a * 0.29, s, { bev: 0.003 }); } g.box(0.19, 0.003, 0.09, 0.06, 0.0075, 0.23, C.dashLt, { bev: 0.001 }); }); }

/** The driver's door on its own, hung on its hinge: the hinge line is the origin, closed it lies as in the car. */
export const HINGE = [0.85, 0, 0.755];
export function openDoor(g, paint = C.lagoon) {
  const ts = angles.filter(t => zOf(t, 0.45) <= CAR.door[1] + 1e-4 && zOf(t, 0.45) >= CAR.door[0] - 1e-4); g.at(-HINGE[0], 0, -HINGE[2], () => { lay(g, shellAt, ts, t => levels(t).slice(1), paint); doorTrim(g, 1, ts); sideWindow(g, 1, FW); handle(g, -0.16, 1, paint); mirrorCap(g, 1, C.roof);
    for (const z of CAR.door) lay(g, (y, v) => { const p = shellAt(angleAt(z, y), y); return [p[0] - v, y, p[2]]; }, span(0.325, z > 0 ? 1.0 : 1.04, 8), () => [0, 0.052], paint, { out: () => [0, 0, z > 0 ? 1 : -1] }); lay(g, (z, v) => { const p = shellAt(angleAt(z, 0.325), 0.325); return [p[0] - v, 0.325, z]; }, span(...CAR.door, 8), () => [0, 0.052], paint, { out: () => [0, -1, 0] });
    const P = sideAt(1); const In = (z, v) => { const p = P(z, v); return [p[0] - 0.022, p[1], p[2]]; }; lay(g, In, span(-0.3, 0.5, 12), () => [V1, V1 + 0.03], C.black, { out: () => [-1, 0, 0] }); lay(g, In, span(-0.305, -0.25, 2), () => span(0, V1 + 0.03, 5), C.black, { out: () => [-1, 0, 0] });
    g.at(0.775, 0.77, 0.2, () => { pillow(g, 0.075, 0.05, 0.46, 0, 0, 0, C.leatherDk, { e: 0.4 }); g.box(0.03, 0.008, 0.12, -0.008, 0.048, 0.12, C.black, { bev: 0.002 }); }); g.box(0.02, 0.03, 0.1, 0.785, 0.89, 0.36, C.trim, { bev: 0.006 }); g.box(0.04, 0.12, 0.44, 0.8, 0.37, 0.24, C.dash, { bev: 0.012 }); g.at(0.805, 0.5, 0.55, () => g.lathe([[0.07, 0], [0.066, 0.006], [0, 0.007]], 0, 0, 0, C.under, { seg: 30 }), 0, 0, HALF); });
}

// ---------------------------------------------------------------- glass
/** Panes of the car: tint = how dark. `work` = goes away together with the driver's door. */
export function carGlass() {
  const pane = (fn, as, bs, out, s) => { const g = new Geo(); lay(g, fn, as, () => bs, C.lens, { out, ...s }); return g; }; const top3 = () => [0, 1, 0]; const list = [{ geo: pane(roofAt, span(WS[0], WS[1], 14), span(-Q, Q, 18), top3), tint: 0.34 }, { geo: pane(roofAt, span(RW[0], RW[1], 12), span(-Q, Q, 18), top3), tint: 0.66 }];
  for (const side of [1, -1]) for (const [k, w] of [FW, BW].entries()) list.push({ geo: pane(sideAt(side), span(w[0], w[1], 14), span(V0 - 0.02, V1 + 0.01, 8), () => [side, 0, 0]), tint: k ? 0.66 : 0.46, work: side > 0 && !k });
  return list;
}
/** The window of the open door, in the frame of openDoor(). */
export function doorGlass() { const g = new Geo(); g.at(-HINGE[0], 0, -HINGE[2], () => lay(g, sideAt(1), span(FW[0], FW[1], 14), () => span(V0 - 0.02, V1 + 0.01, 8), C.lens, { out: () => [1, 0, 0] })); return g; }
