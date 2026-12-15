// Furniture, machines and tableware of 포딩 카페, modelled in code at real size (metres).
// Each builder draws around the origin: floor at y = 0, front towards +Z. Counters are worked from their front.
import { Geo, MAT, surf, seeded } from './geo.js';
import { csheet } from './cafe-layout.js';

const { WOOD, METAL, RUBBER, FABRIC, LAMP, GLOW, VENEER, TILE, CORD, CRUST } = MAT;
const PI = Math.PI; const HALF = PI / 2;
export const K = {
  ivory: surf('#f0e5d0', 0.5), ivoryDk: surf('#dccfb6', 0.5), cream: surf('#f4ebda', 0.22), white: surf('#f1eee6', 0.25), linen: surf('#e8dcc5', 0.95, 0, FABRIC),
  walnut: surf('#6a432d', 0.36, 0, VENEER), walnutDk: surf('#4a2d1e', 0.42, 0, VENEER), oak: surf('#cf9f68', 0.38, 0, VENEER), oakLt: surf('#dcb88a', 0.42, 0, VENEER), ply: surf('#8a5731', 0.45, 0, VENEER),
  stone: surf('#e9e3d6', 0.2), steel: surf('#c6c9c8', 0.4, 1), chrome: surf('#d6d9da', 0.12, 1, METAL), alu: surf('#c9cac8', 0.38, 1), dark: surf('#2c2a28', 0.45), black: surf('#191817', 0.4), matt: surf('#232120', 0.8), rubber: surf('#1d1c1b', 0.85, 0, RUBBER), brass: surf('#b98f4e', 0.3, 1, METAL),
  rust: surf('#a9573a', 0.9, 0, FABRIC), rustDk: surf('#8f3f25', 0.9, 0, FABRIC), navy: surf('#31457a', 0.92, 0, FABRIC), teal: surf('#1f5b5c', 0.9, 0, CORD), green: surf('#47604b', 0.9, 0, CORD), mustard: surf('#c58a1e', 0.9, 0, CORD), blue: surf('#2a4fa8', 0.9, 0, CORD), lime: surf('#c3c53a', 0.92, 0, FABRIC), wool: surf('#efe6d6', 0.98, 0, FABRIC), sage: surf('#8d9c7e', 0.95, 0, FABRIC),
  orange: surf('#d8632b', 0.3), yellow: surf('#e7a91f', 0.3), terracotta: surf('#b06a45', 0.8), soil: surf('#37281d', 0.95, 0, CRUST), leaf: surf('#4c7a3d', 0.42), leafDk: surf('#2f5a34', 0.4), leafLt: surf('#86a65c', 0.45), bark: surf('#6a5138', 0.9),
  coffee: surf('#24110a', 0.08), crema: surf('#a8662c', 0.25), bean: surf('#3d2114', 0.35, 0, CRUST), paper: surf('#ece6d8', 0.8), kraft: surf('#b98e5f', 0.88, 0, MAT.CARTON), tile: surf('#efe9dc', 0.14, 0, TILE), bulb: surf('#fff2d8', 0.2, 0, LAMP), felt: surf('#e9dcc4', 0.98, 0, FABRIC), red: surf('#b83a2a', 0.35), sponge: surf('#e6c02f', 0.95, 0, CRUST), scrub: surf('#3f7d4c', 0.98, 0, CRUST),
};
const glowing = k => surf('#fff0d4', 0.5, k, LAMP); // shades: how brightly they shine with the lamps on

// ---------------------------------------------------------------- shapes
/** Soft block (cushions, upholstery, bread): origin at the middle of its foot. */
export function pillow(g, w, h, d, x, y, z, s, { e = 0.35, f = e, ry = 0, rx = 0, rz = 0, nu = 28, nv = 14 } = {}) {
  const pow = (v, k) => Math.sign(v) * Math.abs(v) ** k;
  g.at(x, y, z, () => g.at(0, h / 2, 0, () => g.skin((u, v) => { const a = u * PI * 2; const b = (v - 0.5) * PI; const c = Math.cos(b) ** f; return [w / 2 * pow(Math.sin(a), e) * c, h / 2 * pow(Math.sin(b), f), d / 2 * pow(Math.cos(a), e) * c]; }, nu, nv, s)), ry, rx, rz);
}
/** Leaf blade from the origin, up and then bending towards +Z. */
export function blade(g, len, wide, bend, s, { n = 4, cup = 0.25 } = {}) {
  g.skin((u, v) => { const a = bend * v; const r = bend ? len / bend : 0; const y = bend ? r * Math.sin(a) : len * v; const z = bend ? r * (1 - Math.cos(a)) : 0; const w = wide * Math.sin(Math.min(1, v * 0.96 + 0.04) * PI) ** 0.7; const q = u * 2 - 1; return [q * w / 2, y, z + Math.abs(q) * w * cup]; }, 2, n, s, { two: true });
}
const slats = (g, w, h, d, y, z, s, back) => { g.box(w, h, 0.012, 0, y, z, back, { bev: 0, max: 0.6 }); const n = Math.round(w / 0.05); for (let i = 0; i < n; i++) g.box(0.03, h, d, -w / 2 + w * (i + 0.5) / n, y, z + (d / 2 + 0.006) * Math.sign(z || 1), s, { bev: 0.003, max: 0.7 }); };
/** Counter body with a stone top: doors on the working side, walnut slats on the guests' side. */
export function cabinet(g, w, d, h, { hall = false, gap = 0, top = K.stone, sink = null } = {}) {
  g.box(w, 0.09, d - 0.1, 0, 0, hall ? 0 : -0.03, K.dark, { bev: 0.002, max: 0.5 });
  if (hall) { g.box(w, h - 0.13, d - 0.06, 0, 0.09, 0.01, K.ivory, { bev: 0.003, max: 0.4 }); slats(g, w, h - 0.04, 0.018, 0, -d / 2 + 0.03, K.walnut, K.walnutDk); } else if (!sink) g.box(w, h - 0.13, d - 0.04, 0, 0.09, 0, K.ivory, { bev: 0.003, max: 0.4 });
  const n = Math.max(1, Math.round(w / 0.5)); const f = hall ? d / 2 - 0.02 : d / 2 - 0.02;
  if (!gap) for (let i = 0; i < n; i++) { const q = w / n; const x = -w / 2 + q * (i + 0.5); g.box(q - 0.008, h - 0.16, 0.018, x, 0.105, f + 0.008, K.ivory, { bev: 0.004, max: 0.4 }); g.box(0.12, 0.012, 0.018, x, h - 0.11, f + 0.026, K.brass, { bev: 0.003 }); }
  if (!sink) g.box(w, 0.04, d, 0, h - 0.04, 0, top, { bev: 0.005, max: 0.25 });
}

// ---------------------------------------------------------------- tableware
/** Cup without its drink; r = mouth radius, h = height. The inside is hollow. */
export function cup(g, r = 0.042, h = 0.07, s = K.white, { handle = true, base = 0.6, t = 0.004 } = {}) {
  const b = r * base; g.lathe([[0, 0.003], [b * 0.8, 0.003], [b * 0.86, 0], [b, 0.002], [b * 1.08, h * 0.1], [r * 0.9, h * 0.5], [r, h * 0.96], [r - t * 0.35, h], [r - t, h * 0.97], [r * 0.9 - t, h * 0.5], [b * 0.95, h * 0.13], [0, h * 0.1]], 0, 0, 0, s, { sharp: false, seg: 36 });
  if (handle) g.at(r * 0.93, h * 0.54, 0, () => g.ring(h * 0.27, 0.0042, 0, 0, 0, s, { seg: 18, side: 8, from: -HALF * 1.02, to: HALF * 1.02 }));
}
/** The surface of a drink in that cup; k = how full (0..1). */
export function drink(g, r, h, k, s, crema = null) { const y = h * (0.12 + 0.8 * k); const q = (r - 0.004) * (0.86 + 0.14 * k) - 0.001; g.lathe([[q, y], [0, y]], 0, 0, 0, s, { seg: 32 }); if (crema) g.lathe([[q * 0.97, y + 0.0004], [0, y + 0.0004]], 0, 0, 0, crema, { seg: 32 }); }
export function saucer(g, r = 0.07, s = K.white) { g.lathe([[0, 0.004], [r * 0.45, 0.003], [r * 0.5, 0], [r * 0.56, 0.003], [r, 0.014], [r * 0.985, 0.0165], [r * 0.6, 0.007], [0, 0.006]], 0, 0, 0, s, { sharp: false, seg: 40 }); }
export function plate(g, r = 0.095, s = K.cream) { saucer(g, r, s); }
export function demi(g, k = 0) { cup(g, 0.031, 0.055, K.white, { base: 0.66 }); if (k) drink(g, 0.031, 0.055, k, K.coffee, K.crema); }
/** Steam pitcher: origin under its foot, spout towards -X, handle towards +X. */
export const PITCHER = { r: 0.044, h: 0.105 };
export function pitcher(g, s = K.steel) {
  const { r, h } = PITCHER; const R = y => (y < 0.3 ? r : r * (1 - (y - 0.3) * 0.24)); g.skin((u, v) => { const a = u * PI * 2; const q = v * v * v; const sp = Math.max(0, -Math.sin(a)) ** 6 * 0.017 * q; const y = h * v + sp * 0.35; return [(R(v) + sp) * Math.sin(a), y, R(v) * Math.cos(a) * (1 - sp * 4)]; }, 40, 10, s, { two: true });
  g.lathe([[0, 0], [r, 0.001]], 0, 0, 0, s, { seg: 32 }); g.lathe([[r, 0.0015], [0, 0.0015]], 0, 0, 0, s, { seg: 32 }); g.tube([[R(0.9) - 0.002, h * 0.93, 0], [r + 0.026, h * 0.9, 0], [r + 0.031, h * 0.6, 0], [r + 0.024, h * 0.26, 0], [r - 0.003, h * 0.2, 0]], 0.0048, s, { seg: 10, steps: 7 });
}
/** Tall takeaway glass for iced drinks. */
export function tumbler(g, s, r = 0.04, h = 0.13) { g.skin((u, v) => { const a = u * PI * 2; const q = r * (0.76 + 0.24 * v); return [q * Math.sin(a), h * v, q * Math.cos(a)]; }, 32, 4, s, { two: true }); g.lathe([[0, 0.001], [r * 0.76, 0.001]], 0, 0, 0, s, { seg: 24 }); g.lathe([[r * 0.76, 0.003], [0, 0.003]], 0, 0, 0, s, { seg: 24 }); }
/** Paper cup with a lid. */
export function paperCup(g, { lid = true, s = K.cream, h = 0.11, r = 0.042 } = {}) { g.lathe([[0, 0.004], [r * 0.7, 0.004], [r * 0.71, 0], [r, h], [r + 0.002, h + 0.002], [r - 0.002, h + 0.001], [r * 0.72, 0.008], [0, 0.008]], 0, 0, 0, s, { seg: 32 }); g.lathe([[r * 0.805, h * 0.32], [r * 0.93, h * 0.74]].map(([a, y]) => [a + 0.0015, y]), 0, 0, 0, K.kraft, { seg: 32 }); if (lid) g.lathe([[r + 0.003, h - 0.004], [r + 0.003, h + 0.006], [r - 0.004, h + 0.012], [r - 0.005, h + 0.016], [r - 0.011, h + 0.016], [r - 0.012, h + 0.01], [0, h + 0.01]], 0, 0, 0, K.dark, { seg: 32 }); }
export function jar(g, r, h, fill, top = K.oak) { g.lathe([[0, 0], [r, 0.002], [r, h * 0.8], [r * 0.8, h * 0.86], [0, h * 0.86]], 0, 0, 0, fill, { seg: 22 }); g.cyl(r * 0.84, h * 0.12, 0, h * 0.86, 0, top, { seg: 22 }); }
export function bottle(g, s, label) { g.lathe([[0, 0], [0.034, 0.001], [0.035, 0.15], [0.03, 0.18], [0.013, 0.205], [0.013, 0.235]], 0, 0, 0, s, { sharp: false, seg: 22 }); g.cyl(0.015, 0.02, 0, 0.232, 0, K.dark, { seg: 16 }); g.rod([0, 0.25, 0], [0, 0.275, 0], 0.004, K.dark); g.box(0.012, 0.01, 0.05, 0, 0.272, 0.015, K.dark); if (label) g.print(0.044, 0.07, 0, 0.09, 0.0358, label, 0.6); }

// ---------------------------------------------------------------- food
export const FOOD = {
  cake(g) { const c = surf('#f6ead9', 0.6); const s = surf('#e9bf74', 0.9, 0, CRUST); g.at(0, 0, 0, () => { // wedge, point towards +Z
    const tri = (y, h, m, k = 1) => { const A = [-0.042 * k, -0.05]; const B = [0.042 * k, -0.05]; const P = [0, 0.06 * k]; const q = (a, b) => g.patch([a[0], y, a[1]], [b[0] - a[0], 0, b[1] - a[1]], [0, h, 0], m, { max: 9 }); q(P, B); q(B, A); q(A, P); const n = g.count; for (const [a, b] of [P, B, A]) g.vert(a, y + h, b, 0, 1, 0, a, b, m); g.idx.push(n, n + 1, n + 2); };
    tri(0.002, 0.02, s); tri(0.022, 0.008, c, 1.01); tri(0.03, 0.018, s); tri(0.048, 0.01, c, 1.02); for (let i = 0; i < 5; i++) pillow(g, 0.013, 0.009, 0.013, -0.028 + i * 0.014, 0.0575, -0.042, c, { e: 1, nu: 10, nv: 6 }); berry(g, 0, 0.058, -0.01, 1.1); berry(g, -0.012, 0.021, 0.028, 0.6); }); },
  cookie(g) { const c = surf('#b9763a', 0.85, 0, CRUST); g.lathe([[0, 0], [0.036, 0.001], [0.041, 0.006], [0.038, 0.011], [0.02, 0.014], [0, 0.0135]], 0, 0, 0, c, { sharp: false, seg: 24 }); const r = seeded(5); for (let i = 0; i < 11; i++) { const a = r() * 6.28; const q = Math.sqrt(r()) * 0.031; g.at(Math.cos(a) * q, 0.0105, Math.sin(a) * q, () => g.box(0.009, 0.006, 0.008, 0, 0, 0, surf('#2c150c', 0.3), { bev: 0.002 }), r() * 3); } },
  muffin(g) { g.lathe([[0, 0], [0.025, 0], [0.034, 0.038]], 0, 0, 0, surf('#c9a06a', 0.9, 0, CORD), { seg: 30 }); pillow(g, 0.082, 0.046, 0.082, 0, 0.028, 0, surf('#c98b45', 0.8, 0, CRUST), { e: 1, f: 0.8 }); const r = seeded(8); for (let i = 0; i < 10; i++) { const a = r() * 6.28; const q = r() * 0.028; pillow(g, 0.011, 0.01, 0.011, Math.cos(a) * q, 0.066 - q * q * 16, Math.sin(a) * q, surf('#2d2f55', 0.35), { e: 1, nu: 10, nv: 6 }); } },
  croissant(g) { const c = surf('#c8863c', 0.45, 0, CRUST); for (let i = -3; i <= 3; i++) { const a = i * 0.36; const q = 0.026 * (1 - Math.abs(i) * 0.2); g.at(Math.sin(a) * 0.07, 0.0, 0.07 - Math.cos(a) * 0.07, () => pillow(g, 0.034, q * 2, q * 2.2, 0, 0, 0, c, { e: 0.85, nu: 16, nv: 10 }), -a); } },
};
function berry(g, x, y, z, k) { g.at(x, y, z, () => { g.lathe([[0, 0], [0.009 * k, 0.004 * k], [0.0115 * k, 0.011 * k], [0.006 * k, 0.02 * k], [0, 0.023 * k]], 0, 0, 0, surf('#c32a24', 0.2), { sharp: false, seg: 16 }); }); }

// ---------------------------------------------------------------- the coffee bar
export const BAR = { T: 0.92, machine: -0.3, groups: [-0.45, -0.15], gz: 0.1, gy: 0.305, head: 0.2, grinder: 0.42, hopper: 0.335, wand: [0.07, 0.4, 0.15] };
/** Two-group machine: everything that does not move. */
export function machineBody(g) {
  const { T, machine: X, groups, gz } = BAR; const wood = K.walnut; const c = K.cream;
  g.at(X, T, 0, () => {
    for (const a of [-1, 1]) for (const b of [-0.22, 0.2]) g.cyl(0.018, 0.045, a * 0.29, 0, b, K.rubber, { seg: 14 });
    g.box(0.68, 0.085, 0.5, 0, 0.042, -0.01, c, { bev: 0.012 }); g.box(0.6, 0.006, 0.26, 0, 0.124, 0.1, K.dark, { bev: 0.001 }); for (let i = 0; i < 23; i++) g.box(0.009, 0.006, 0.25, -0.286 + i * 0.026, 0.129, 0.1, K.chrome, { bev: 0.001 });
    g.box(0.68, 0.4, 0.24, 0, 0.12, -0.145, c, { bev: 0.012 }); g.box(0.6, 0.2, 0.006, 0, 0.14, -0.022, K.steel, { bev: 0.001 });
    g.box(0.68, 0.15, 0.48, 0, 0.365, -0.02, c, { bev: 0.016 }); g.box(0.69, 0.02, 0.49, 0, 0.365, -0.02, wood, { bev: 0.004 }); g.box(0.7, 0.012, 0.02, 0, 0.515, 0.21, wood, { bev: 0.003 }); for (const a of [-1, 1]) { g.rod([a * 0.32, 0.51, -0.24], [a * 0.32, 0.555, -0.24], 0.005, K.chrome); g.rod([a * 0.32, 0.51, 0.2], [a * 0.32, 0.555, 0.2], 0.005, K.chrome); g.rod([a * 0.32, 0.555, -0.24], [a * 0.32, 0.555, 0.2], 0.005, K.chrome); } g.rod([-0.32, 0.555, 0.2], [0.32, 0.555, 0.2], 0.005, K.chrome); g.rod([-0.32, 0.555, -0.24], [0.32, 0.555, -0.24], 0.005, K.chrome);
  });
  for (const x of groups) g.at(x, T, gz, () => { g.lathe([[0.041, 0.305], [0.046, 0.31], [0.046, 0.335], [0.036, 0.345], [0.034, 0.37]], 0, 0, 0, K.chrome, { seg: 32 }); g.lathe([[0, 0.318], [0.031, 0.318], [0.033, 0.305], [0.041, 0.305]].reverse().map(([r, y]) => [r, y]), 0, 0, 0, K.steel, { seg: 28 }); });
  // rounded badge and the foot of the steam wand
  g.at(X - 0.0, T + 0.438, BAR.head + 0.021, () => g.print(0.06, 0.06, 0, 0.0, 0.001, csheet('logo'), 0.5)); const [wx, wy, wz] = BAR.wand; g.at(wx, T + wy, wz, () => { g.cyl(0.017, 0.05, 0, 0, 0, K.chrome, { seg: 20 }); }); g.box(0.07, 0.07, 0.1, wx - 0.015, T + 0.43, wz - 0.05, c, { bev: 0.01 });
}
/** Portafilter: origin = centre of its basket rim, handle towards +Z. */
export function portafilter(g) {
  g.lathe([[0.0, -0.028], [0.024, -0.028], [0.03, -0.022], [0.033, -0.004], [0.037, -0.002], [0.037, 0.005], [0.031, 0.005], [0.029, -0.018], [0, -0.019]], 0, 0, 0, K.chrome, { seg: 34 }); for (const a of [-1, 1]) g.box(0.012, 0.006, 0.014, a * 0.041, -0.004, 0, K.chrome, { bev: 0.002 });
  g.at(0, -0.012, 0.03, () => g.at(0, 0, 0, () => { g.lathe([[0.009, 0], [0.009, 0.03], [0.012, 0.034]], 0, 0, 0, K.chrome, { seg: 18 }); g.lathe([[0.012, 0.034], [0.0155, 0.05], [0.0135, 0.09], [0.016, 0.135], [0.012, 0.15], [0, 0.153]], 0, 0, 0, K.walnutDk, { sharp: false, seg: 20 }); }, 0, HALF + 0.14));
  g.cyl(0.011, 0.014, 0, -0.042, 0, K.chrome, { seg: 16 }); for (const a of [-1, 1]) g.tube([[0, -0.036, 0], [a * 0.012, -0.041, 0], [a * 0.017, -0.052, 0], [a * 0.017, -0.06, 0]], 0.0055, K.chrome, { seg: 10 });
}
export const SPOUT = 0.017;
export function wand(g) { g.tube([[0, 0.005, 0], [0, -0.04, 0.006], [0.004, -0.14, 0.03], [0.006, -0.235, 0.042]], 0.0052, K.chrome, { seg: 12 }); g.tube([[0.0012, -0.06, 0.0095], [0.0045, -0.15, 0.0325]], 0.0085, K.rubber, { seg: 12, steps: 3 }); g.at(0.006, -0.238, 0.0422, () => g.lathe([[0, -0.012], [0.005, -0.011], [0.0075, -0.002], [0.006, 0.006]], 0, 0, 0, K.chrome, { seg: 16 })); }
export function grinderBody(g) {
  const { T, grinder: X } = BAR; g.at(X, T, 0, () => {
    g.box(0.2, 0.02, 0.28, 0, 0, 0.0, K.dark, { bev: 0.006 }); g.box(0.15, 0.27, 0.16, 0, 0.02, -0.055, K.matt, { bev: 0.018 }); g.box(0.15, 0.08, 0.1, 0, 0.215, 0.06, K.matt, { bev: 0.018 }); g.lathe([[0.068, 0.29], [0.072, 0.294], [0.072, 0.316], [0.066, 0.32]], 0, 0, -0.03, K.steel, { seg: 40 }); g.lathe([[0.066, 0.32], [0.058, 0.335], [0.0, 0.335]], 0, 0, -0.03, K.dark, { seg: 30 });
    g.lathe([[0.016, 0.18], [0.024, 0.216]], 0, 0, 0.075, K.dark, { seg: 18 }); for (const a of [-1, 1]) g.rod([a * 0.034, 0.142, 0.03], [a * 0.034, 0.142, 0.085], 0.0035, K.chrome); g.box(0.09, 0.01, 0.012, 0, 0.137, 0.028, K.chrome, { bev: 0.003 }); g.box(0.16, 0.012, 0.12, 0, 0.02, 0.075, K.steel, { bev: 0.004 });
  });
}
/** Bean hopper walls (see-through in close-ups) on the grinder; y from 0. */
export const HOPPER = [[0.05, 0], [0.056, 0.02], [0.082, 0.1], [0.084, 0.165]];
export function hopper(g, s = surf('#4a2d1c', 0.15)) { g.lathe(HOPPER, 0, 0, 0, s, { seg: 36 }); }
export function hopperLid(g) { g.lathe([[0.088, 0], [0.088, 0.012], [0.08, 0.018], [0.02, 0.02], [0.016, 0.034], [0, 0.035]], 0, 0, 0, K.dark, { seg: 36 }); g.lathe([[0, 0], [0.088, 0]], 0, 0, 0, K.dark, { seg: 24 }); }
export function tamper(g) { g.lathe([[0, 0], [0.0285, 0], [0.029, 0.002], [0.029, 0.008], [0.012, 0.014], [0.009, 0.026], [0.0095, 0.03]], 0, 0, 0, K.chrome, { seg: 30 }); g.lathe([[0.0095, 0.03], [0.016, 0.044], [0.017, 0.062], [0.012, 0.078], [0, 0.08]], 0, 0, 0, K.walnut, { sharp: false, seg: 22 }); }
export function tampMat(g) { g.box(0.16, 0.012, 0.13, 0, 0, 0, K.rubber, { bev: 0.004 }); g.box(0.16, 0.026, 0.014, 0, 0, -0.06, K.rubber, { bev: 0.004 }); }
export function knockBox(g) { g.lathe([[0, 0], [0.058, 0], [0.064, 0.1], [0.06, 0.1], [0.055, 0.02], [0, 0.02]], 0, 0, 0, K.dark, { seg: 28 }); g.at(-0.066, 0.088, 0, () => g.cyl(0.01, 0.132, 0, 0, 0, K.rubber, { seg: 14 }), 0, 0, -HALF); }

// ---------------------------------------------------------------- chairs and seats
export function walnutChair(g, x, z, ry) { // round seat, curved back
  g.at(x, 0, z, () => {
    const s = K.walnut; g.lathe([[0, 0.435], [0.18, 0.436], [0.208, 0.444], [0.21, 0.455], [0.196, 0.46], [0.1, 0.452], [0, 0.45]], 0, 0, 0, s, { sharp: false, seg: 36 });
    for (const a of [-1, 1]) { g.rod([a * 0.17, 0.03, 0.185], [a * 0.125, 0.44, 0.13], 0.0155, s, { seg: 12 }); g.tube([[a * 0.18, 0.03, -0.22], [a * 0.16, 0.3, -0.165], [a * 0.155, 0.5, -0.165], [a * 0.17, 0.78, -0.225]], 0.0155, s, { seg: 10, steps: 4 }); g.rod([a * 0.16, 0.21, 0.165], [a * 0.165, 0.21, -0.185], 0.01, s); for (const [q, w] of [[0.171, 0.186], [0.181, -0.221]]) g.cyl(0.019, 0.04, a * q, 0, w, K.felt, { seg: 12 }); }
    g.rod([-0.165, 0.25, 0], [0.165, 0.25, 0], 0.01, s); for (const [q, f] of [[1, -1], [-1, 1]]) g.skin((u, v) => { const a = (u - 0.5) * 1.95 * f; const r = 0.262 + q * 0.007 + (v - 0.5) * 0.02; const h = 0.15 * (1 - 0.35 * (u * 2 - 1) ** 4); return [Math.sin(a) * r, 0.72 + (v - 0.3) * h, -Math.cos(a) * r + 0.03]; }, 26, 4, s);
    g.skin((u, v) => { const a = (u - 0.5) * 1.95; const r = 0.269 + 0.01 - v * 0.014; const h = 0.15 * (1 - 0.35 * (u * 2 - 1) ** 4); return [Math.sin(-a) * r, 0.72 + 0.7 * h, -Math.cos(a) * r + 0.03]; }, 26, 1, s, { two: true });
  }, ry);
}
export function tubeChair(g, x, z, ry, c) { // cantilever frame, corduroy pads
  g.at(x, 0, z, () => {
    for (const a of [-0.2, 0.2]) g.tube([[a, 0.013, -0.2], [a, 0.013, 0.17], [a, 0.05, 0.215], [a, 0.38, 0.205], [a, 0.425, 0.16], [a, 0.43, -0.16], [a, 0.48, -0.205], [a, 0.82, -0.25]], 0.0125, K.chrome, { seg: 12, steps: 6 }); g.rod([-0.2, 0.013, -0.2], [0.2, 0.013, -0.2], 0.0125, K.chrome); g.rod([-0.2, 0.43, 0.05], [0.2, 0.43, 0.05], 0.009, K.chrome);
    pillow(g, 0.45, 0.085, 0.44, 0, 0.435, 0.005, c, { e: 0.22, f: 0.45 }); pillow(g, 0.44, 0.26, 0.07, 0, 0.6, -0.225, c, { e: 0.3, f: 0.25, rx: -0.12 });
  }, ry);
}
export function spindleChair(g, x, z, ry, cushion) {
  g.at(x, 0, z, () => {
    const s = K.oak; g.lathe([[0, 0.425], [0.17, 0.425], [0.205, 0.437], [0.21, 0.45], [0.19, 0.455], [0, 0.448]], 0, 0, 0, s, { sharp: false, seg: 32 }); for (const a of [-1, 1]) { g.rod([a * 0.2, 0, 0.19], [a * 0.12, 0.43, 0.12], 0.014, s); g.rod([a * 0.2, 0, -0.21], [a * 0.12, 0.43, -0.12], 0.014, s); g.rod([a * 0.17, 0.17, 0.162], [a * 0.17, 0.17, -0.178], 0.009, s); } g.rod([-0.17, 0.17, 0], [0.17, 0.17, 0], 0.009, s);
    const hoop = t => { const a = PI * t; return [-Math.cos(a) * 0.195, 0.45 + Math.sin(a) ** 0.75 * 0.44, -0.15 - Math.sin(a) * 0.1]; }; g.tube(Array.from({ length: 13 }, (_, i) => hoop(i / 12)), 0.0115, s, { seg: 10, steps: 3 });
    for (let i = 1; i < 8; i++) { const u = i / 8; const q = -0.15 + 0.3 * u; const t = Math.acos(Math.max(-1, Math.min(1, -(-0.185 + 0.37 * u) / 0.195))) / PI; const p = hoop(t); g.rod([q, 0.445, -0.16 + Math.abs(u - 0.5) * 0.05], p, 0.0058, s, { seg: 8, caps: false }); }
    if (cushion) pillow(g, 0.38, 0.055, 0.37, 0, 0.45, 0.005, cushion, { e: 0.8, f: 0.6 });
  }, ry);
}
export function shellChair(g, x, z, ry, c = K.orange) {
  g.at(x, 0, z, () => {
    for (const q of [0, 1]) g.skin((u, v) => { const a = (q ? 1 - u : u) * 2 - 1; const t = v; const w = 0.2 + 0.035 * Math.sin(t * PI); const y = t < 0.45 ? 0.44 - 0.03 * Math.sin(t / 0.45 * PI) : 0.44 + (t - 0.45) ** 1.35 * 0.95; const b = t < 0.45 ? 0.21 - t / 0.45 * 0.34 : -0.13 - (t - 0.45) * 0.22; return [a * w * (1 - 0.18 * Math.max(0, t - 0.8) * 5 * a * a), y + a * a * 0.055 * (1 - Math.abs(t - 0.45)) + q * 0.0, b + a * a * 0.06 * t]; }, 16, 20, q ? c : c);
    for (const a of [-1, 1]) { g.rod([a * 0.1, 0.405, 0.08], [a * 0.21, 0, 0.2], 0.0075, K.chrome); g.rod([a * 0.1, 0.405, -0.06], [a * 0.21, 0, -0.21], 0.0075, K.chrome); g.rod([a * 0.15, 0.22, 0.137], [a * 0.15, 0.22, -0.13], 0.005, K.chrome); } g.rod([-0.15, 0.22, 0.137], [0.15, 0.22, 0.137], 0.005, K.chrome); g.rod([-0.15, 0.22, -0.13], [0.15, 0.22, -0.13], 0.005, K.chrome);
  }, ry);
}
export function sofa(g, w = 2.1) {
  const s = K.rust; pillow(g, w - 0.1, 0.24, 0.8, 0, 0.1, 0, s, { e: 0.12, f: 0.25 }); for (const a of [-1, 1]) { pillow(g, 0.2, 0.5, 0.84, a * (w / 2 - 0.1), 0.1, 0, s, { e: 0.25, f: 0.35 }); g.cyl(0.022, 0.11, a * (w / 2 - 0.16), 0, 0.32, K.walnutDk, { seg: 12 }); g.cyl(0.022, 0.11, a * (w / 2 - 0.16), 0, -0.32, K.walnutDk, { seg: 12 }); }
  const n = 2; const q = (w - 0.42) / n; for (let i = 0; i < n; i++) { const x = -w / 2 + 0.21 + q * (i + 0.5); pillow(g, q, 0.17, 0.62, x, 0.3, 0.08, s, { e: 0.2, f: 0.5 }); pillow(g, q * 0.98, 0.44, 0.2, x, 0.4, -0.27, s, { e: 0.28, f: 0.35, rx: -0.14 }); }
  pillow(g, w - 0.1, 0.62, 0.14, 0, 0.12, -0.36, s, { e: 0.12, f: 0.2 }); pillow(g, 0.44, 0.42, 0.15, -w / 2 + 0.44, 0.44, -0.08, K.wool, { e: 0.45, rx: -0.3, ry: 0.35 }); pillow(g, 0.42, 0.4, 0.15, w / 2 - 0.45, 0.44, -0.08, K.mustard, { e: 0.45, rx: -0.3, ry: -0.3 }); pillow(g, 0.36, 0.34, 0.13, w / 2 - 0.75, 0.45, -0.03, K.sage, { e: 0.45, rx: -0.35, ry: 0.1 });
}
export function wingChair(g) {
  const s = K.navy; pillow(g, 0.66, 0.2, 0.62, 0, 0.2, 0.02, s, { e: 0.2, f: 0.3 }); pillow(g, 0.52, 0.15, 0.56, 0, 0.36, 0.05, s, { e: 0.25, f: 0.5 }); pillow(g, 0.6, 0.78, 0.17, 0, 0.36, -0.25, s, { e: 0.35, f: 0.3, rx: -0.16 }); for (const a of [-1, 1]) { pillow(g, 0.13, 0.28, 0.56, a * 0.3, 0.32, 0.0, s, { e: 0.3, f: 0.4 }); pillow(g, 0.1, 0.5, 0.26, a * 0.31, 0.6, -0.18, s, { e: 0.4, f: 0.4, rx: -0.16 }); for (const b of [0.22, -0.24]) g.rod([a * 0.25, 0.22, b], [a * 0.28, 0, b * 1.15], 0.016, K.oak, { seg: 12 }); } for (const [x, y] of [[0, 0.94], [-0.13, 0.86], [0.13, 0.86], [0, 0.78], [-0.13, 0.69], [0.13, 0.69]]) pillow(g, 0.026, 0.026, 0.012, x, y - 0.06, -0.195 - (y - 0.6) * 0.15, s, { e: 1, nu: 10, nv: 6 });
}
export function bench(g, w = 1.2) { for (const a of [-1, 1]) for (const b of [-1, 1]) g.rod([a * (w / 2 - 0.08), 0.2, b * 0.13], [a * (w / 2 - 0.05), 0, b * 0.17], 0.016, K.oak); g.box(w, 0.16, 0.4, 0, 0.2, 0, K.linen, { bev: 0.03 }); g.print(w - 0.06, 0.1, 0, 0.28, 0.2005, csheet('fern', 0, 0.3, 1, 0.7), 0.95); g.patch([-w / 2 + 0.03, 0.3605, 0.17], [w - 0.06, 0, 0], [0, 0, -0.34], { c: [0.6, 0.58, 0.52], r: 0.95, m: 0, t: MAT.PRINT }, { rect: csheet('fern') }); }

// ---------------------------------------------------------------- tables
export function walnutTable(g, w = 1.2, d = 0.75) { const s = K.walnut; const h = 0.74; g.box(w, 0.03, d, 0, h - 0.03, 0, s, { bev: 0.006, max: 0.25 }); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(0.055, h - 0.03, 0.055, a * (w / 2 - 0.04), 0, b * (d / 2 - 0.04), s, { bev: 0.005 }); for (const b of [-1, 1]) g.box(w - 0.14, 0.075, 0.02, 0, h - 0.105, b * (d / 2 - 0.035), s); for (const a of [-1, 1]) g.box(0.02, 0.075, d - 0.14, a * (w / 2 - 0.035), h - 0.105, 0, s); }
export function laminateTable(g, w = 0.78, c = K.white) { const h = 0.74; g.box(w, 0.018, w, 0, h - 0.018, 0, c, { bev: 0.003, max: 0.2 }); g.box(w + 0.004, 0.016, w + 0.004, 0, h - 0.022, 0, K.matt, { bev: 0.004, skip: 't' }); g.cyl(0.03, h - 0.05, 0, 0.028, 0, K.matt, { seg: 20 }); g.lathe([[0, 0], [0.21, 0], [0.212, 0.008], [0.05, 0.03], [0.032, 0.05]], 0, 0, 0, K.matt, { seg: 36 }); g.box(0.3, 0.014, 0.3, 0, h - 0.036, 0, K.matt); }
export function roundTable(g, r = 0.5) { const h = 0.74; g.lathe([[0, h - 0.03], [r - 0.02, h - 0.03], [r, h - 0.015], [r - 0.004, h - 0.002], [r - 0.008, h], [0, h]], 0, 0, 0, K.oakLt, { seg: 64 }); for (let i = 0; i < 4; i++) g.at(0, 0, 0, () => { g.box(0.055, 0.05, 0.27, 0, h - 0.08, 0.145, K.oakLt); g.rod([0, 0, 0.36], [0, h - 0.05, 0.24], 0.021, K.oakLt, { seg: 14 }); }, i * HALF + PI / 4); }

// ---------------------------------------------------------------- green things
export function palm(g, { h = 1.5, n = 9, seed = 3, pot = K.ivoryDk } = {}) {
  g.lathe([[0, 0], [0.15, 0], [0.185, 0.3], [0.19, 0.32], [0.172, 0.32], [0.168, 0.29], [0, 0.29]], 0, 0, 0, pot, { seg: 32 }); g.cyl(0.166, 0.006, 0, 0.288, 0, K.soil); const r = seeded(seed);
  for (let i = 0; i < n; i++) { const t = i / n * 6.28 + r() * 0.5; const L = h * (0.62 + r() * 0.38); const out = 0.28 + r() * 0.34; g.at(Math.sin(t) * 0.04, 0.29, Math.cos(t) * 0.04, () => {
    const P = v => [0, L * (v * 0.95 - 0.28 * v ** 3), L * out * v ** 1.9]; g.tube([0, 0.25, 0.5, 0.75, 1].map(P), 0.005, K.leaf, { seg: 6, steps: 3 });
    for (let k = 0; k < 15; k++) { const v = 0.34 + k * 0.045; const p = P(v); const l = 0.2 * Math.sin((v - 0.2) * 3.4) * h * 0.8 + 0.06; for (const s of [-1, 1]) g.at(p[0], p[1], p[2], () => g.at(0, 0, 0, () => blade(g, l, 0.021, 0.8, k % 4 ? K.leaf : K.leafDk, { n: 3, cup: 0.1 }), 0, 0, -s * 1.05), 0, 0.5 + v * 0.6); }
  }, t); }
}
export function fig(g, { h = 1.5, seed = 6, pot = K.terracotta } = {}) { // fiddle-leaf fig
  g.lathe([[0, 0], [0.13, 0], [0.165, 0.26], [0.178, 0.262], [0.178, 0.3], [0.16, 0.3], [0.155, 0.27], [0, 0.27]], 0, 0, 0, pot, { seg: 30 }); g.cyl(0.154, 0.006, 0, 0.268, 0, K.soil); const r = seeded(seed); g.tube([[0, 0.26, 0], [0.02, h * 0.4, 0.01], [-0.02, h * 0.7, 0], [0.01, h, 0.02]], 0.012, K.bark, { seg: 8 });
  for (let i = 0; i < 34; i++) { const v = 0.4 + i / 34 * 0.62; g.at(0.01 * Math.sin(v * 6), h * v, 0, () => g.at(0, 0, 0.02, () => blade(g, 0.25 + r() * 0.12, 0.18 + r() * 0.05, 0.9 + r() * 0.5, i % 3 ? K.leafDk : K.leaf, { n: 5, cup: 0.18 }), 0, 0.55 + r() * 0.6 - v * 0.4), i * 2.4 + r()); }
}
export function ivy(g, n = 5, len = 0.7, seed = 2) { // hangs down from the origin towards +Z
  const r = seeded(seed); for (let i = 0; i < n; i++) { const a = (i / (n - 1 || 1) - 0.5) * 0.3; const L = len * (0.5 + r() * 0.5); const sw = (r() - 0.5) * 0.12; const P = v => [a + sw * v, 0.05 * Math.sin(v * 3.1) * (1 - v) - L * v * v, 0.05 + 0.07 * Math.min(1, v * 3)]; g.tube([0, 0.3, 0.6, 1].map(P), 0.0022, K.leafDk, { seg: 5, steps: 4 }); const m = Math.round(L / 0.035); for (let k = 0; k < m; k++) { const p = P((k + 0.5) / m); g.at(p[0], p[1], p[2], () => g.at(0, 0, 0, () => blade(g, 0.048 + r() * 0.018, 0.042, 0.5, k % 3 ? K.leaf : K.leafLt, { n: 3 }), 0, 1.9 + r() * 0.5), (k % 2 ? 1 : -1) * (0.7 + r() * 0.7)); } }
}
export function potPlant(g, k = 1, seed = 1, pot = K.cream) { g.lathe([[0, 0], [0.045 * k, 0], [0.06 * k, 0.1 * k], [0.053 * k, 0.1 * k], [0.05 * k, 0.085 * k], [0, 0.085 * k]], 0, 0, 0, pot, { seg: 24 }); g.cyl(0.05 * k, 0.003, 0, 0.083 * k, 0, K.soil); const r = seeded(seed); for (let i = 0; i < 18; i++) g.at(0, 0.085 * k, 0, () => blade(g, (0.11 + r() * 0.1) * k, 0.03 * k, 0.9 + r(), i % 3 ? K.leaf : K.leafLt, { n: 4 }), i * 2.4, 0.15 + r() * 0.5); }
export function vase(g, seed = 4) { g.lathe([[0, 0], [0.028, 0.001], [0.036, 0.04], [0.026, 0.09], [0.016, 0.115], [0.019, 0.13], [0.015, 0.13], [0.013, 0.11]], 0, 0, 0, surf('#d7c3a0', 0.35), { sharp: false, seg: 24 }); const r = seeded(seed); for (let i = 0; i < 7; i++) { const a = i * 0.9; const q = 0.03 + r() * 0.06; const h = 0.2 + r() * 0.12; const p = [Math.cos(a) * q, 0.12 + h, Math.sin(a) * q]; g.tube([[0, 0.1, 0], [p[0] * 0.4, 0.12 + h * 0.5, p[2] * 0.4], p], 0.0016, K.leaf, { seg: 5, steps: 4 }); const c = [surf('#e9d9c0', 0.8), surf('#d98a6a', 0.8), surf('#e6b84e', 0.8)][i % 3]; for (let k = 0; k < 6; k++) g.at(p[0], p[1], p[2], () => blade(g, 0.026, 0.015, 0.6, c, { n: 2 }), k * 1.047, 1.0); pillow(g, 0.01, 0.008, 0.01, p[0], p[1], p[2], surf('#7a5a24', 0.9), { e: 1, nu: 8, nv: 5 }); } }

// ---------------------------------------------------------------- lamps
/** Brushed cone on a cord; y = its lower rim, H = ceiling. */
export function cone(g, x, y, z, H) { g.at(x, y, z, () => { const P = [[0.13, 0], [0.132, 0.004], [0.045, 0.15], [0.036, 0.155], [0.036, 0.215], [0.02, 0.225]]; g.lathe(P, 0, 0, 0, K.alu, { seg: 40 }); g.lathe([[0.044, 0.146], [0.129, 0.002]], 0, 0, 0, surf('#f3e8d2', 0.4), { seg: 36 }); g.lathe([[0, 0.05], [0.026, 0.058], [0.033, 0.08], [0.026, 0.105], [0.014, 0.13]], 0, 0, 0, K.bulb, { sharp: false, seg: 18 }); g.rod([0, 0.22, 0], [0, H - y, 0], 0.0028, K.black, { seg: 6, caps: false }); }); }
/** Bare bulb hung on a looped black cord. */
export function edison(g, x, y, z, H, from) { g.at(x, y, z, () => { g.lathe([[0, -0.052], [0.02, -0.045], [0.031, -0.018], [0.028, 0.01], [0.016, 0.034], [0.013, 0.045]], 0, 0, 0, K.bulb, { sharp: false, seg: 20 }); g.cyl(0.0165, 0.045, 0, 0.044, 0, K.brass, { seg: 18 }); g.cyl(0.012, 0.016, 0, 0.088, 0, K.black, { seg: 14 }); }); g.tube([[x, y + 0.1, z], [x, (y + H) / 2 + 0.1, z], [x, H - 0.12, z], [x, H - 0.04, z], [(x + from[0]) / 2, H - 0.16, (z + from[1]) / 2], [from[0], H - 0.03, from[1]]], 0.0035, K.black, { seg: 7, steps: 7 }); }
export function tripodLamp(g) { for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; g.rod([0, 1.18, 0], [Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3], 0.011, K.walnutDk, { seg: 10 }); } g.cyl(0.02, 0.14, 0, 1.16, 0, K.brass, { seg: 16 }); for (const [a, b] of [[0.2, 0.21], [0.209, 0.199]]) g.lathe(a < b ? [[a + 0.01, 1.24], [0.2, 1.5]] : [[0.196, 1.5], [0.206, 1.24]], 0, 0, 0, glowing(0.16), { seg: 40 }); g.lathe([[0.2, 1.498], [0.196, 1.5]], 0, 0, 0, K.linen, { seg: 30 }); }
export function globeLamp(g) { g.lathe([[0, 0], [0.06, 0], [0.06, 0.01], [0.03, 0.02], [0.03, 0.03]], 0, 0, 0, K.brass, { seg: 24 }); pillow(g, 0.2, 0.2, 0.2, 0, 0.025, 0, glowing(0.22), { e: 1 }); }
export function downlight(g, x, z, H) { g.at(x, H, z, () => { g.lathe([[0.044, -0.001], [0.058, -0.005], [0.06, -0.001], [0.06, 0.004]], 0, 0, 0, K.white, { seg: 30 }); g.lathe([[0, -0.0015], [0.044, -0.0015]], 0, 0, 0, glowing(1.2), { seg: 24 }); }); }

// ---------------------------------------------------------------- wall and shelf dressing
/** Frame of w × h around a printed sheet, hung flat; origin = middle of its back. mat = white margin. */
export function framed(g, w, h, rect, { s = K.oak, mat = 0, bar = 0.022, deep = 0.028, real = 0 } = {}) { const W = w + mat * 2; const H = h + mat * 2; for (const a of [-1, 1]) { g.box(bar, H + bar * 2, deep, a * (W / 2 + bar / 2), -H / 2 - bar, deep / 2, s, { bev: 0.003, max: 0.5 }); g.box(W, bar, deep, 0, a > 0 ? H / 2 : -H / 2 - bar, deep / 2, s, { bev: 0.003, max: 0.5 }); } if (mat) g.patch([-W / 2, -H / 2, deep + 0.0002], [W, 0, 0], [0, H, 0], K.paper, { max: 0.3 }); g.patch([-w / 2, -h / 2, deep + 0.0006], [w, 0, 0], [0, h, 0], { c: [0.5, 0.45, 0.4], r: 0.6, m: real, t: MAT.PRINT }, { max: 0.5, rect }); }
export function speaker(g) { g.box(0.2, 0.33, 0.24, 0, 0, 0, K.matt, { bev: 0.006 }); g.box(0.03, 0.33, 0.242, -0.1, 0, 0, K.walnut, { bev: 0.004 }); g.box(0.03, 0.33, 0.242, 0.1, 0, 0, K.walnut, { bev: 0.004 }); const c = (y, r) => g.at(0, y, 0.12, () => g.lathe([[r * 1.12, 0], [r * 1.1, 0.006], [r, 0.005], [r * 0.45, -0.018], [r * 0.4, -0.01], [0, -0.004]].map(([a, b]) => [a, b]), 0, 0, 0, K.dark, { seg: 30 }), 0, HALF); c(0.115, 0.066); c(0.25, 0.026); }
export function radio(g) { g.box(0.34, 0.2, 0.13, 0, 0.012, 0, K.walnut, { bev: 0.018 }); for (const a of [-1, 1]) g.cyl(0.012, 0.014, a * 0.13, 0, 0, K.dark); g.box(0.16, 0.14, 0.004, -0.075, 0.042, 0.066, K.linen, { bev: 0.001 }); g.print(0.14, 0.07, 0.085, 0.145, 0.0665, csheet('radio'), 0.3); for (const a of [0.045, 0.125]) g.at(a, 0.066, 0.065, () => g.cyl(0.019, 0.016, 0, 0, 0, K.cream, { seg: 24 }), 0, HALF); }
export function books(g, w, h, d, u0, y = 0) { g.box(w, h, d, 0, y, 0, K.paper, { bev: 0.002 }); g.print(w, h, 0, y + h / 2, d / 2 + 0.0012, csheet('books', u0, 0, Math.min(1, u0 + w / 0.95), 1), 0.6); }
export function pegboard(g, w = 2, h = 1.1) { // origin = middle of its back
  g.box(w, h, 0.018, 0, -h / 2, 0.02, K.oak, { bev: 0.002, max: 0.3 }); const n = Math.floor(w / 0.08); const m = Math.floor(h / 0.08); for (let i = 1; i < n; i++) for (let j = 1; j < m; j++) g.patch([-w / 2 + i * w / n - 0.006, -h / 2 + j * h / m - 0.006, 0.0295], [0.012, 0, 0], [0, 0.012, 0], K.matt, { max: 9 });
  const ledge = (x, y, q) => { g.box(q, 0.012, 0.06, x, y, 0.058, K.oakLt); g.box(q, 0.03, 0.006, x, y, 0.087, K.oakLt); }; ledge(-0.45, -0.44, 0.96); ledge(0.5, -0.44, 0.7); ['magA', 'magB', 'magC', 'magD', 'magE', 'magF'].forEach((s, i) => g.at(-0.78 + i * 0.27 + (i > 2 ? 0.13 : 0), -0.428, 0.06, () => { g.box(0.2, 0.272, 0.006, 0, 0, -0.004, K.paper, { bev: 0.001 }); g.print(0.2, 0.272, 0, 0.136, 0.0, csheet(s), 0.35); }, 0, -0.06));
  for (const [y, l, r, c] of [[0.42, 0.7, 0.034, K.paper], [0.33, 0.62, 0.028, surf('#d9c39a', 0.8)]]) { g.at(-0.8, y, 0.075, () => g.lathe([[0.012, 0], [r, 0], [r, l], [0.012, l]], 0, 0, 0, c, { seg: 22 }), 0, 0, -HALF); for (const a of [0.08, l - 0.08]) g.rod([-0.8 + a, y - r - 0.004, 0.03], [-0.8 + a, y - r - 0.004, 0.11], 0.004, K.steel); }
  g.at(0.22, 0.3, 0.05, () => { const r = seeded(9); g.ring(0.12, 0.013, 0, 0, 0, K.bark, { seg: 30 }); for (let i = 0; i < 44; i++) { const a = i / 44 * 6.28; g.at(Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0.005, () => g.at(0, 0, 0, () => blade(g, 0.06, 0.022, 0.6, i % 5 ? K.leaf : K.leafLt, { n: 2 }), 0, 0.5 + r() * 0.6), 0, 0, a + (r() - 0.5) * 2); } });
  g.at(0.66, 0.26, 0.032, () => framed(g, 0.24, 0.34, csheet('posterD'), { s: K.matt, bar: 0.012, deep: 0.016 })); g.at(-0.5, 0.02, 0.032, () => { for (let i = 0; i < 4; i++) g.at(i * 0.13, (i % 2) * 0.03, 0, () => g.print(0.1, 0.1, 0, 0, 0.001, csheet('cards', i / 8, 0.5, (i + 1) / 8, 0.75), 0.6), 0, 0, (i % 2 ? 1 : -1) * 0.05); });
}
/** Postcards clipped on a sagging string from a to b (both on the wall, z = 0). */
export function cardString(g, a, b, sag, n, row) { const P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), 0.03]; g.tube([0, 0.2, 0.4, 0.6, 0.8, 1].map(P), 0.0014, K.linen, { seg: 5, steps: 5 }); for (const p of [a, b]) g.at(p[0], p[1], 0, () => g.cyl(0.004, 0.034, 0, 0, 0, K.brass, { seg: 8 }), 0, HALF); const r = seeded(row * 7 + 3); for (let i = 0; i < n; i++) { const p = P((i + 0.7) / (n + 0.4)); const c = (i * 3 + row) % 8; const q = (i + row) % 4; g.at(p[0], p[1], p[2], () => { const s = 0.105 + r() * 0.035; g.box(0.011, 0.034, 0.011, 0, -0.018, 0.001, K.oakLt, { bev: 0.002 }); g.box(s, s, 0.0015, 0, -s - 0.006, -0.002, K.paper, { bev: 0 }); g.print(s * 0.94, s * 0.94, 0, -s / 2 - 0.006, -0.0008, csheet('cards', c / 8, 1 - (q + 1) / 4, (c + 1) / 8, 1 - q / 4), 0.6); }, 0, (r() - 0.5) * 0.06, (r() - 0.5) * 0.08); } }
export function acUnit(g, s = 0.95) { g.box(s, 0.035, s, 0, -0.035, 0, K.white, { bev: 0.012 }); g.box(0.56, 0.006, 0.56, 0, -0.04, 0, K.ivoryDk, { bev: 0.002 }); for (let i = 0; i < 15; i++) g.box(0.54, 0.006, 0.007, 0, -0.045, -0.26 + i * 0.037, K.white, { bev: 0.001 }); for (let i = 0; i < 4; i++) g.at(0, 0, 0, () => { g.box(0.62, 0.006, 0.07, 0, -0.037, 0.375, K.dark, { bev: 0.001 }); g.at(0, -0.04, 0.375, () => g.box(0.6, 0.004, 0.06, 0, 0, 0, K.white, { bev: 0.001 }), 0, 0.3); }, i * HALF); }

// ---------------------------------------------------------------- the props by name
const P = {
  cafecounter(g) { // guests stand on the -Z side
    cabinet(g, 2.2, 0.7, 0.94, { hall: true }); g.box(2.2, 0.018, 0.2, 0, 0.94, -0.27, K.walnut, { bev: 0.004, max: 0.3 });
    g.at(0.92, 0.958, -0.26, () => vase(g)); g.at(-0.86, 0.958, -0.28, () => { for (let i = 0; i < 3; i++) g.at(0, i * 0.013, 0, () => paperStack(g, i)); });
    g.part('work', () => { g.at(0.28, 0.94, -0.02, () => posStand(g, true)); g.at(-0.24, 0.94, -0.04, () => cardReader(g)); g.at(-0.62, 0.94, 0.02, () => pager(g)); g.at(-0.62, 0.958, 0.02, () => pager(g)); });
  },
  espresso(g) {
    cabinet(g, 1.4, 0.7, BAR.T); machineBody(g); grinderBody(g);
    g.part('work', () => { const { T } = BAR; for (const x of BAR.groups) g.at(x, T + BAR.gy, BAR.gz, () => portafilter(g)); g.at(BAR.wand[0], T + BAR.wand[1], BAR.wand[2], () => wand(g)); g.at(BAR.grinder, T + BAR.hopper, -0.03, () => { hopper(g); g.at(0, 0.165, 0, () => hopperLid(g)); }); g.at(0.2, T, 0.2, () => { tampMat(g); g.at(0.03, 0.012, 0.005, () => tamper(g)); }); g.at(0.62, T, 0.2, () => knockBox(g)); for (let i = 0; i < 12; i++) { const a = i % 6; g.at(-0.55 + a * 0.1, T + 0.518, i < 6 ? -0.15 : -0.03, () => g.at(0, 0.055, 0, () => demi(g), i, PI)); }
      for (const [i, x] of BAR.groups.entries()) g.at(x, T + 0.45, BAR.head + 0.022, () => g.at(0, 0, 0, () => g.cyl(0.013, 0.005, 0, 0, 0, i ? K.steel : surf('#7fd08a', 0.3, 0.2, GLOW), { seg: 20 }), 0, HALF)); });
  },
  fridge(g) {
    const s = K.steel; const w = 0.8; const d = 0.64; const h = 1.95; const t = 0.045; const z = -0.03; const f = K.white;
    g.box(w, 0.1, d - 0.06, 0, 0, z - 0.03, K.dark); g.box(t, h - 0.1, d, -w / 2 + t / 2, 0.1, z, s, { bev: 0.004 }); g.box(t, h - 0.1, d, w / 2 - t / 2, 0.1, z, s, { bev: 0.004 }); g.box(w - 2 * t, t, d, 0, h - t - 0.1, z, s); g.box(w, 0.1, d + 0.03, 0, h - 0.1, z + 0.01, s, { bev: 0.004 }); g.box(w - 2 * t, t, d, 0, 0.1, z, s);
    g.box(w - 2 * t, h - 0.1 - 2 * t, 0.02, 0, 0.1 + t, z - d / 2 + 0.012, f, { bev: 0 }); for (const a of [-1, 1]) g.box(0.004, h - 0.28, d - 0.03, a * (w / 2 - t - 0.002), 0.1 + t, z, f, { bev: 0 }); g.box(w - 2 * t, 0.004, d - 0.03, 0, h - 0.152, z, f, { bev: 0 }); g.box(0.5, 0.012, 0.03, 0, h - 0.166, z + 0.2, surf('#f4f7ff', 0.3, 0.35, GLOW), { bev: 0 });
    for (const y of FRIDGE.shelves) { g.box(w - 2 * t - 0.01, 0.006, d - 0.08, 0, y - 0.006, z - 0.01, surf('#dfe5e3', 0.3), { bev: 0.001 }); g.box(w - 2 * t - 0.01, 0.018, 0.008, 0, y - 0.012, z + d / 2 - 0.055, K.chrome, { bev: 0.002 }); }
    g.part('work', () => g.at(0, 0, FRIDGE.hinge, () => fridgeDoor(g, 0.4)));
  },
  sink(g) {
    const T = SINK.T; const [x0, x1, z0, z1] = SINK.bowl; const b = T - SINK.deep; const s = K.steel; cabinet(g, 1.2, 0.6, T, { sink: true }); g.box(1.2, T - 0.13, 0.02, 0, 0.09, 0.265, K.ivory, { bev: 0, max: 0.4 }); for (const a of [-1, 1]) g.box(0.02, T - 0.13, 0.55, a * 0.59, 0.09, 0, K.ivory, { bev: 0.002, max: 0.4 });
    const slab = (a0, a1, b0, b1) => g.box(a1 - a0, 0.04, b1 - b0, (a0 + a1) / 2, T - 0.04, (b0 + b1) / 2, s, { bev: 0.002 }); slab(-0.6, x0, -0.3, 0.3); slab(x1, 0.6, -0.3, 0.3); slab(x0, x1, -0.3, z0); slab(x0, x1, z1, 0.3);
    const W = x1 - x0; const D = z1 - z0; const cx = (x0 + x1) / 2; const cz = (z0 + z1) / 2; g.box(W, 0.004, D, cx, b, cz, s, { bev: 0 }); g.patch([x0, b, z0], [W, 0, 0], [0, T - b, 0], s, { max: 0.1 }); g.patch([x1, b, z1], [-W, 0, 0], [0, T - b, 0], s, { max: 0.1 }); g.patch([x0, b, z1], [0, 0, -D], [0, T - b, 0], s, { max: 0.1 }); g.patch([x1, b, z0], [0, 0, D], [0, T - b, 0], s, { max: 0.1 }); g.lathe([[0.034, 0.006], [0.03, 0.007], [0.026, 0.004], [0, 0.004]], cx, b, cz, K.chrome, { seg: 28 });
    g.cyl(0.024, 0.03, cx, T, -0.245, K.chrome); g.tube([[cx, T + 0.02, -0.245], [cx, T + 0.26, -0.245], [cx, T + 0.34, -0.2], [cx, T + 0.345, -0.12], [cx, T + 0.29, -0.07]], 0.0115, K.chrome, { seg: 14, steps: 7 }); g.at(cx, T + 0.29, -0.07, () => g.cyl(0.015, 0.035, 0, -0.03, 0, K.chrome, { seg: 18 })); g.rod([cx + 0.02, T + 0.05, -0.245], [cx + 0.075, T + 0.075, -0.235], 0.006, K.chrome);
    g.part('work', () => { g.at(0.36, T, -0.02, () => { dishRack(g); for (let i = 0; i < 3; i++) g.at(-0.11 + i * 0.1, 0.03, -0.08, () => cup(g, 0.04, 0.085, [K.white, K.cream, K.sageCup][i])); }); g.at(x1 - 0.02, T, 0.24, () => spongePad(g)); });
  },
  pastry(g) { // glass case, loaded from its front
    const { w, d, base, deck, shelf, top } = CASE; const s = K.walnut; g.box(w, 0.08, d - 0.08, 0, 0, 0, K.dark); g.box(w, base - 0.08, d - 0.05, 0, 0.08, 0.01, K.ivory, { bev: 0.003, max: 0.4 }); slats(g, w, base, 0.016, 0, -d / 2 + 0.026, K.walnut, K.walnutDk); g.box(w, 0.03, d, 0, base, 0, s, { bev: 0.004 }); g.box(w - 0.04, 0.006, d - 0.05, 0, deck - 0.006, 0, K.stone, { bev: 0.001 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(0.018, top - deck + 0.02, 0.018, a * (w / 2 - 0.009), base + 0.03, b * (d / 2 - 0.009), K.brass, { bev: 0.002 }); for (const b of [-1, 1]) g.box(w, 0.018, 0.018, 0, top, b * (d / 2 - 0.009), K.brass, { bev: 0.002 }); for (const a of [-1, 1]) g.box(0.018, 0.018, d - 0.036, a * (w / 2 - 0.009), top, 0, K.brass, { bev: 0.002 });
    g.box(w - 0.04, 0.012, d - 0.06, 0, shelf - 0.012, 0, K.cream, { bev: 0.003 }); g.box(w - 0.06, 0.008, 0.02, 0, top - 0.006, -d / 2 + 0.035, glowing(0.7), { bev: 0 }); for (let i = 0; i < 3; i++) g.at(-0.36 + i * 0.36, deck, -0.18, () => priceTag(g, [3, 1, 2][i]));
    for (let i = 0; i < 6; i++) g.at(-0.44 + i * 0.175, deck, 0.02 + (i % 2) * 0.05, () => { if (i % 3 === 0) plate(g, 0.07); g.at(0, i % 3 === 0 ? 0.008 : 0, 0, () => (i % 3 === 1 ? FOOD.muffin(g) : FOOD.croissant(g)), i); });
    g.part('work', () => { for (const [i, k] of ['cake', 'cookie', 'muffin'].entries()) { g.at(-0.36 + i * 0.36, shelf, -d / 2 + 0.07, () => priceTag(g, i)); for (let r = 0; r < 2; r++) for (const a of [-0.07, 0.07]) g.at(-0.36 + i * 0.36 + a, shelf, -0.1 + r * 0.17, () => { if (k === 'cake') { plate(g, 0.06); g.at(0, 0.008, 0, () => FOOD.cake(g), PI); } else if (k === 'cookie') for (let n = 0; n < 3; n++) g.at(0.004 * n, 0.013 * n, 0, () => FOOD.cookie(g), n); else FOOD.muffin(g); }); } caseDoors(g, 0); });
  },
  cafetable(g) { walnutTable(g); walnutChair(g, -0.28, 0.56, PI); walnutChair(g, 0.3, -0.56, 0); walnutChair(g, -0.3, -0.56, 0.1); g.part('work', () => { g.at(0.3, 0.74, 0.02, () => vase(g, 9)); g.at(-0.34, 0.74, 0.12, () => { saucer(g); g.at(0, 0.007, 0, () => { cup(g); drink(g, 0.042, 0.07, 0.6, K.coffee, K.crema); }, 0.8); }); }); },
  'cafetable#1'(g) { laminateTable(g); g.part('work', () => { tubeChair(g, -0.7, 0.05, HALF - 0.12, K.teal); tubeChair(g, 0.7, -0.05, -HALF - 0.1, K.mustard); g.at(-0.14, 0.74, 0.08, () => { saucer(g); g.at(0, 0.007, 0, () => cup(g)); }); g.at(0.16, 0.74, -0.12, () => { saucer(g); g.at(0, 0.007, 0, () => cup(g, 0.042, 0.07, K.sageCup), 2); }); g.at(0.1, 0.74, 0.14, () => plate(g)); }); },
  'cafetable#2'(g) { roundTable(g); spindleChair(g, -0.1, -0.68, 0.1, K.lime); spindleChair(g, -0.66, 0.12, HALF + 0.1, K.blueCushion); spindleChair(g, 0.66, 0.02, -HALF - 0.12, K.wool); g.part('work', () => g.at(0.12, 0.74, -0.1, () => vase(g, 5))); },
  trash(g) { g.box(0.45, 0.84, 0.42, 0, 0.03, 0, K.oakLt, { bev: 0.006 }); g.box(0.47, 0.03, 0.44, 0, 0.87, 0, K.walnut, { bev: 0.004 }); g.box(0.43, 0.04, 0.4, 0, 0, 0, K.dark); for (let i = 0; i < 3; i++) { g.box(0.1, 0.13, 0.006, -0.14 + i * 0.14, 0.62, 0.209, K.black, { bev: 0.001 }); } g.print(0.42, 0.28 * 0.42 / 0.42, 0, 0.42, 0.2115, csheet('trash'), 0.5); },
  plant(g) { palm(g, { h: 1.55, n: 11 }); },
  door(g) { // glazed timber door in an ivory frame
    const s = K.walnut; const w = 0.96; const h = 2.1; for (const a of [-1, 1]) g.box(0.07, h + 0.07, 0.12, a * (w / 2 + 0.035), 0, 0, K.ivory, { bev: 0.004 }); g.box(w + 0.14, 0.07, 0.12, 0, h, 0, K.ivory, { bev: 0.004 });
    for (const a of [-1, 1]) g.box(0.11, h - 0.01, 0.045, a * (w / 2 - 0.058), 0.006, 0, s, { bev: 0.004 }); g.box(w - 0.22, 0.12, 0.045, 0, h - 0.125, 0, s, { bev: 0.004 }); g.box(w - 0.22, 0.26, 0.045, 0, 0.006, 0, s, { bev: 0.004 }); g.box(w - 0.22, 0.05, 0.05, 0, 1.0, 0, s); g.patch([-0.37, 0.26, 0.0228], [0.74, 0, 0], [0, 1.72, 0], surf('#b4b6aa', 0.12), { max: 0.4 });
    g.rod([0.4, 0.85, 0.055], [0.4, 1.35, 0.055], 0.012, K.brass, { seg: 12 }); for (const y of [0.9, 1.3]) g.rod([0.4, y, 0.02], [0.4, y, 0.055], 0.008, K.brass); g.at(0, 1.52, 0.035, () => { g.rod([-0.11, 0.1, -0.005], [0, 0.2, -0.02], 0.0015, K.dark); g.rod([0.11, 0.1, -0.005], [0, 0.2, -0.02], 0.0015, K.dark); g.box(0.3, 0.2, 0.01, 0, -0.1, -0.006, s); g.print(0.29, 0.193, 0, 0, 0, csheet('open'), 0.5); });
  },
  whiteboard(g) { g.at(0, 2.14, -0.045, () => framed(g, 1.5, 0.8, csheet('menu'), { s: K.walnut, bar: 0.035, deep: 0.03 })); for (const a of [-0.5, 0, 0.5]) { g.rod([a, 2.6, -0.04], [a, 2.62, 0.12], 0.006, K.brass); g.at(a, 2.6, 0.13, () => g.lathe([[0.032, -0.03], [0.034, -0.028], [0.016, 0.03], [0, 0.032]], 0, 0, 0, K.brass, { seg: 20 }), 0, 0.5); } },
};
K.sageCup = surf('#93a487', 0.28); K.blueCushion = surf('#2b4aa6', 0.92, 0, FABRIC);

// ---------------------------------------------------------------- pieces shared by the room and the close-ups
export const FRIDGE = { shelves: [0.5, 0.86, 1.22, 1.52], hinge: 0.29, in: [-0.35, 0.35] };
/** Fridge door, hinged on its left edge (x = -0.4) and turned open by a; origin = middle of the closed door's back. */
export function fridgeDoor(g) { g.box(0.79, 1.74, 0.045, 0, 0.105, 0.023, K.steel, { bev: 0.006, max: 0.5 }); g.box(0.74, 1.68, 0.008, 0, 0.135, -0.004, K.white, { bev: 0.002, max: 0.5 }); g.rod([0.33, 0.85, 0.085], [0.33, 1.35, 0.085], 0.011, K.chrome, { seg: 12 }); for (const y of [0.89, 1.31]) g.rod([0.33, y, 0.045], [0.33, y, 0.085], 0.008, K.chrome); }
export const SINK = { T: 0.9, deep: 0.17, bowl: [-0.5, 0.06, -0.17, 0.2] };
export const CASE = { w: 1.2, d: 0.56, base: 0.5, deck: 0.545, shelf: 0.84, top: 1.2 };
export function caseDoors(g, open) { for (const a of [-1, 1]) g.at(a * 0.29 - (a > 0 ? open * 0.57 : 0), CASE.base + 0.03, CASE.d / 2 - (a > 0 ? 0.006 : 0.018), () => { for (const q of [-1, 1]) g.box(0.016, CASE.top - CASE.base - 0.03, 0.008, q * 0.286, 0, 0, K.brass, { bev: 0.001 }); }); }
export function priceTag(g, i) { g.at(0, 0, 0, () => { g.at(0, 0.001, 0, () => { g.box(0.12, 0.062, 0.003, 0, 0, 0, K.paper, { bev: 0 }); g.print(0.116, 0.058, 0, 0.031, 0.0018, csheet('tags', i / 4, 0, (i + 1) / 4, 1), 0.6); }, 0, -0.3); }, PI); }
export function dishRack(g) { const w = 0.4; const d = 0.36; for (const a of [-1, 1]) { g.rod([-w / 2, 0.02, a * d / 2], [w / 2, 0.02, a * d / 2], 0.004, K.chrome); g.rod([-w / 2, 0.09, a * d / 2], [w / 2, 0.09, a * d / 2], 0.004, K.chrome); g.rod([a * w / 2, 0.02, -d / 2], [a * w / 2, 0.02, d / 2], 0.004, K.chrome); g.rod([a * w / 2, 0.09, -d / 2], [a * w / 2, 0.09, d / 2], 0.004, K.chrome); for (const b of [-1, 1]) g.rod([a * w / 2, 0, b * d / 2], [a * w / 2, 0.09, b * d / 2], 0.005, K.chrome); } for (let i = 1; i < 14; i++) g.rod([-w / 2 + w * i / 14, 0.02, -d / 2], [-w / 2 + w * i / 14, 0.02, d / 2], 0.0022, K.chrome, { seg: 6 }); g.box(w + 0.04, 0.008, d + 0.04, 0, 0, 0, K.cream, { bev: 0.003 }); }
export function spongePad(g) { g.box(0.1, 0.024, 0.065, 0, 0.008, 0, K.sponge, { bev: 0.006 }); g.box(0.1, 0.009, 0.065, 0, 0, 0, K.scrub, { bev: 0.003 }); }
export function serveTray(g, w = 0.42, d = 0.3) { const s = K.walnut; g.box(w, 0.008, d, 0, 0, 0, s, { bev: 0.002 }); for (const a of [-1, 1]) { g.box(w, 0.026, 0.01, 0, 0, a * (d / 2 - 0.005), s, { bev: 0.003 }); g.box(0.01, 0.026, d - 0.02, a * (w / 2 - 0.005), 0, 0, s, { bev: 0.003 }); } }
/** Tablet till on its stand, screen towards +Z and tilted back; the screen itself is left to the caller. */
export const POS = { w: 0.34, h: 0.255, y: 0.175, z: -0.02, tilt: -0.42 };
export function posStand(g, lit) { g.box(0.2, 0.014, 0.17, 0, 0, -0.02, K.alu, { bev: 0.005 }); g.at(0, 0.01, -0.05, () => g.box(0.05, 0.15, 0.02, 0, 0, 0, K.alu, { bev: 0.005 }), 0, -0.1); g.at(0, POS.y, POS.z, () => { g.box(POS.w + 0.024, POS.h + 0.024, 0.014, 0, -POS.h / 2 - 0.012, -0.0085, K.matt, { bev: 0.005 }); if (lit) g.patch([-POS.w / 2, -POS.h / 2, 0], [POS.w, 0, 0], [0, POS.h, 0], { c: [0.6, 0.6, 0.6], r: 0.2, m: 1, t: MAT.PRINT }, { max: 0.5, rect: csheet('pos') }); }, 0, POS.tilt); }
/** Card terminal: slot at its near edge, screen on top. */
export function cardReader(g) { g.at(0, 0.004, 0, () => { g.box(0.084, 0.03, 0.17, 0, 0, 0, K.matt, { bev: 0.008 }); g.box(0.066, 0.002, 0.05, 0, 0.03, -0.042, surf('#a8d6b4', 0.2, 0.05, GLOW), { bev: 0 }); for (let i = 0; i < 9; i++) g.box(0.016, 0.004, 0.011, -0.021 + (i % 3) * 0.021, 0.029, 0.002 + Math.floor(i / 3) * 0.016, K.ivoryDk, { bev: 0.0015 }); for (const [a, c] of [[-0.021, '#c0392b'], [0, '#d9a520'], [0.021, '#2f8f4e']]) g.box(0.016, 0.004, 0.011, a, 0.029, 0.052, surf(c, 0.4), { bev: 0.0015 }); g.box(0.06, 0.004, 0.004, 0, 0.012, 0.0845, K.black, { bev: 0 }); g.box(0.068, 0.012, 0.02, 0, 0.028, -0.077, K.dark, { bev: 0.003 }); }); }
export function pager(g) { g.lathe([[0, 0], [0.046, 0], [0.05, 0.005], [0.05, 0.013], [0.045, 0.018], [0, 0.018]], 0, 0, 0, K.matt, { seg: 36 }); g.lathe([[0.04, 0.0183], [0.034, 0.0183]], 0, 0, 0, surf('#c93a14', 0.3, 0, GLOW), { seg: 36 }); }
function paperStack(g, i) { g.at(0, 0, 0, () => paperCup(g, { lid: false, h: 0.11 })); if (i === 2) g.at(0.12, -0.026, 0, () => { for (let k = 0; k < 4; k++) g.at(0, k * 0.012, 0, () => paperCup(g, { lid: false })); }); }

export const CAFE_TYPES = Object.keys(P);
export function buildCafeProp(type, size = [0.8, 0.6]) { const g = new Geo(); if (P[type]) P[type](g); else { g.box(size[0], 0.86, size[1], 0, 0, 0, K.oakLt, { bev: 0.01 }); g.box(size[0] + 0.03, 0.03, size[1] + 0.03, 0, 0.86, 0, K.walnut); } return g; }
export { glowing };
