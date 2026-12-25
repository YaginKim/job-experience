// Clothes, racks, tables, the counter and the small tools of the clothes shop, modelled in code at real size (metres).
// Each builder draws around the origin: floor (or the thing's own foot) at y = 0, worked from its front (+Z).
import { Geo, MAT, surf, seeded, hex } from './geo.js';
import { ssheet, CLOTHS, SIZES } from './shop-layout.js';
import { M } from './meal-props.js';
import { pillow } from './cafe-props.js';

const { FABRIC, CORD, LAMP, GLOW, PRINT, VENEER, CARTON, MIRROR, STEEL } = MAT; const PI = Math.PI; const HALF = PI / 2;
export { M };
export const cloth = (c, t = FABRIC) => surf(c, 0.95, 0, t);
export const S = {
  white: surf('#f0efec', 0.3), panel: surf('#f4f3f0', 0.5), char: surf('#33343a', 0.6), black: surf('#1c1d20', 0.42), rail: surf('#d5d9db', 0.18, 1, STEEL), steel: surf('#b9bec1', 0.34, 1, STEEL), oak: surf('#c9a272', 0.42, 0, VENEER), oakLt: surf('#d9b98c', 0.45, 0, VENEER), glass: surf('#33434b', 0.06), mirror: surf('#dfe5e7', 0.06, 1, MIRROR), led: surf('#fff4e2', 0.3, 0, LAMP), pilot: surf('#42d06e', 0.3, 0.03, GLOW),
  kraft: surf('#c69a68', 0.85, 0, CARTON), kraftDk: surf('#a87f50', 0.85, 0, CARTON), tub: surf('#c9d8de', 0.18), tag: surf('#e9e7e1', 0.34), tagLine: surf('#cfccc4', 0.4), pin: surf('#d4d8da', 0.2, 1, STEEL), gun: surf('#e8602c', 0.4), cream: cloth('#efe6cf'), curtain: cloth('#7b6f62', CORD), curtain2: cloth('#8d7f70', CORD), skin: surf('#e2b18d', 0.55), form: surf('#efece6', 0.36), felt: cloth('#5c5f66'),
};
/** Plain colours of the stock, muted as in the shop of the film. */
export const DYE = { white: '#eceae4', cream: '#eadfc2', pink: '#e2a6b2', coral: '#d4706a', brown: '#94684c', navy: '#27324c', sky: '#93b4d2', green: '#4f6d57', grey: '#8f9298', charcoal: '#3c3e44', wine: '#7d2f3b', mustard: '#bd9550', lilac: '#a79bc0', black: '#232427', khaki: '#8a8262', blue: '#446694' };
const NAMES = Object.keys(DYE);

// ---------------------------------------------------------------- cloth
const SW = new Map(CLOTHS.map(([n, c]) => [n, { r: ssheet(`c_${n}`), c: hex(c) }]));
/** A curved piece of cloth. dye = a colour of DYE, a hex colour, or the name of a printed cloth; at(p) = where on that cloth the point p lies. */
export function sew(g, fn, nu, nv, dye, { two = false, at = p => [p[0] / 0.5 + 0.5, -p[1] / 0.8], t = FABRIC } = {}) {
  const sw = SW.get(dye); if (!sw) { g.skin(fn, nu, nv, typeof dye === 'object' ? dye : cloth(DYE[dye] || dye, t), { two }); return; }
  const b = g.count; g.skin(fn, nu, nv, { c: sw.c, r: 0.92, m: 0, t: PRINT }, { two }); const [x0, y0, x1, y1] = sw.r; const n = (nu + 1) * (nv + 1); const wrap = v => { const q = ((v % 2) + 2) % 2; return q > 1 ? 2 - q : q; };
  for (let k = b; k < g.count; k++) { const q = (k - b) % n; const [a, c] = at(fn((q % (nu + 1)) / nu, Math.floor(q / (nu + 1)) / nv)); g.uv[k * 2] = x0 + (x1 - x0) * wrap(a); g.uv[k * 2 + 1] = y1 - (y1 - y0) * wrap(c); }
}
/** The same printed cloth for sheets that fold (Cloth): uv(x, z) = where on the print a point of the flat garment lies. */
export function printed(name) { const { r: [x0, y0, x1, y1], c } = SW.get(name); const wrap = (v) => { const q = ((v % 2) + 2) % 2; return q > 1 ? 2 - q : q; }; return { c, r: 0.92, m: 0, t: PRINT, uv: (x, z) => [x0 + (x1 - x0) * wrap(x / 0.5 + 0.5), y1 - (y1 - y0) * wrap(z / 0.8 + 0.5)] }; }
const soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; const pw = (v, k) => Math.sign(v) * Math.abs(v) ** k;

/** Wooden or black hanger; origin = where the hook rests on the rail, shoulders along X. */
export function hanger(g, { s = S.oak, fine = false, mark = null } = {}) {
  const q = fine ? 3 : 1; g.tube([[0.012, -0.012, 0], [0.013, 0.004, 0], [0, 0.0105, 0], [-0.0125, 0.002, 0], [-0.009, -0.013, 0], [0, -0.028, 0], [0, -0.066, 0]], 0.0016, S.steel, { seg: fine ? 8 : 4, steps: 1 + q });
  if (fine) g.loft([[-0.208, -0.123, 0.012, 0.0055, 0.005], [-0.2, -0.118, 0.01, 0.009, 0.0075]], s, { seg: 12 });
  const n = fine ? 14 : 5; for (const k of [-1, 1]) g.tube(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [k * 0.206 * t, -0.07 - 0.056 * t ** 1.25, 0.012 * t * t]; }), fine ? 0.0075 : 0.0068, s, { seg: fine ? 12 : 5, steps: 1 });
  if (fine) g.tube([[-0.185, -0.128, 0.008], [-0.1, -0.142, 0.004], [0.1, -0.142, 0.004], [0.185, -0.128, 0.008]], 0.0045, s, { seg: 10, steps: 4 }); if (mark != null) marker(g, mark);
}
/** Size marker clipped to the neck of a hanger: a small coloured cube with S, M, L or XL. */
export function marker(g, i, y = -0.036) { const c = SIZES[i][2]; g.box(0.02, 0.022, 0.016, 0, y - 0.011, 0, surf(c, 0.35), { bev: 0.002 }); const r = ssheet('size', i / 4, 0, (i + 1) / 4, 1); g.print(0.019, 0.021, 0, y, 0.0083, r, 0.35); g.at(0, y, -0.0083, () => g.print(0.019, 0.021, 0, 0, 0, r, 0.35), PI); }

/**
 * A garment on its hanger. Same origin as hanger(). kind: 'tee', 'shirt', 'sweat', 'dress', 'pants', 'coat'.
 * lite = few triangles, for the long rows on the walls ('mid' = some more, for a close-up of many).
 */
export function hung(g, { kind = 'shirt', dye = 'white', seed = 1, lite = true, tag = false, mark = null, bar = true } = {}) {
  const r = seeded(seed * 7 + 3); const a = r() * 6; const k = { tee: [0.62, 0.225, 0.034], shirt: [0.72, 0.225, 0.036], sweat: [0.6, 0.24, 0.05], dress: [1.02, 0.2, 0.045], pants: [0.98, 0.17, 0.034], coat: [0.98, 0.25, 0.06] }[kind]; const [len, w, t] = k; const flat = kind === 'pants';
  if (bar) hanger(g, { s: flat || seed % 3 === 0 ? S.black : S.oak, fine: !lite, mark }); else if (mark != null) marker(g, mark);
  const mid = lite === 'mid'; const nu = mid ? 32 : lite ? 16 : 56; const nv = mid ? 12 : lite ? 6 : 26; const top = x => -0.066 - (flat ? 0 : 0.24 * Math.max(0, Math.abs(x) - 0.03)); const flare = { dress: 0.14, coat: 0.03, tee: 0.012, shirt: 0.015, sweat: -0.018, pants: 0.03 }[kind];
  sew(g, (u, v) => {
    const q = u * 2 * PI; const c = Math.cos(q); const s = Math.sin(q); const h = v; const wide = (flat ? w : w * (0.93 + 0.07 * soft(0, 0.2, h))) + flare * h; const x = wide * pw(c, 0.72); const th = t * (0.22 + 0.78 * soft(0, 0.3, h)) * (1 + 0.3 * Math.sin(x * 34 + a + h * 2.2) * soft(0.15, 0.9, h) + 0.16 * Math.sin(x * 71 + a * 2) * h); const y0 = top(x); const y1 = -0.066 - len + 0.006 * Math.sin(x * 20 + a) - (kind === 'shirt' ? 0.028 * Math.cos(x / w * 2.4) : 0);
    return [x, y0 + (y1 - y0) * h, th * pw(s, 0.8) + (flat ? 0 : 0.006 * Math.sin(h * 5 + a))];
  }, nu, nv, dye);
  if (flat) { sew(g, (u, v) => { const q = u * 2 * PI; return [0.172 * pw(Math.cos(q), 0.72), -0.062 - v * 0.04, 0.0385 * pw(Math.sin(q), 0.8)]; }, nu, 1, dye); return; }
  const long = kind !== 'tee' && kind !== 'dress'; const ls = long ? 0.56 : 0.2;
  for (const s of [-1, 1]) sew(g, (u, v) => { const q = u * 2 * PI; const y = -0.118 - v * ls; const x = s * (w * 0.93 - 0.012 + 0.052 * Math.sin(v * 1.7) * (long ? 1 : 0.8)); const rx = (long ? 0.052 - 0.014 * v : 0.056 + 0.012 * v) * (0.5 + 0.5 * soft(0, 0.12, v)); const rz = (0.024 + 0.004 * Math.sin(v * 9 + a)) * (0.55 + 0.45 * soft(0, 0.15, v)); return [x + rx * Math.cos(q) * s, y + 0.03 * Math.cos(q) * (1 - v), 0.004 + rz * Math.sin(q) * s]; }, lite ? 8 : 24, lite ? 4 : 18, dye, { at: p => [p[0] / 0.5 + 0.5, -p[1] / 0.8] });
  if (kind === 'shirt' || kind === 'coat') { const d = SW.has(dye) ? cloth('#e9e5dc') : cloth(DYE[dye] || dye); for (const s of [-1, 1]) g.skin((u, v) => [s * (0.012 + 0.052 * u + 0.01 * v * (1 - u)), -0.05 - 0.018 * u - v * (0.042 + 0.014 * (1 - u)), 0.013 + 0.017 * Math.sin((0.3 + 0.7 * v) * 2)], lite ? 2 : 8, lite ? 2 : 8, d, { two: true }); if (!lite) { g.skin((u, v) => { const y = -0.09 - v * (len - 0.09); return [(u - 0.5) * 0.028, y, 0.006 + t * (0.22 + 0.78 * soft(0, 0.3, v)) * 1.12]; }, 3, 20, d); for (let i = 0; i < 6; i++) { const v = 0.06 + i * 0.15; g.at(0, -0.09 - v * (len - 0.09), 0.0085 + t * (0.22 + 0.78 * soft(0, 0.3, v)) * 1.12, () => g.cyl(0.0052, 0.0022, 0, 0, 0, S.tag, { seg: 14 }), 0, HALF); } } }
  else if (!lite) g.at(0, -0.068, 0, () => g.at(0, 0, 0, () => g.ring(0.052, 0.006, 0, 0, 0, cloth(DYE[dye] || '#ddd8cc'), { seg: 28, side: 8, from: PI, to: 2 * PI })));
  if (tag) { g.rod([0.06, -0.13, 0.03], [0.065, -0.2, 0.046], 0.0006, S.white, { seg: 4 }); g.at(0.066, -0.25, 0.05, () => { g.box(0.045, 0.085, 0.0008, 0, -0.0425, 0, S.white, { bev: 0 }); g.print(0.045, 0.085, 0, 0, 0.0008, ssheet('tag'), 0.6); }, 0.2, 0, 0.08); }
}
/** A row of garments on a rail along X, from x0 to x1, about `gap` apart. The rail is at the origin's height. */
export function row(g, x0, x1, { gap = 0.055, seed = 1, kinds = ['shirt', 'shirt', 'sweat', 'tee'], dyes = null, turn = 0, tags = 7 } = {}) {
  const r = seeded(seed); let i = 0; const run = []; for (let x = x0 + gap / 2; x < x1 - gap * 0.3; x += gap * (0.8 + r() * 0.45), i++) { if (i % 4 === 0) run.k = [kinds[(r() * kinds.length) | 0], dyes ? dyes[(r() * dyes.length) | 0] : r() < 0.4 ? CLOTHS[(r() * 12) | 0][0] : NAMES[(r() * NAMES.length) | 0]]; g.at(x, 0, 0, () => hung(g, { kind: run.k[0], dye: run.k[1], seed: seed * 40 + i, tag: i % tags === 3 }), HALF + turn + (r() - 0.5) * 0.12); }
}

/** A folded garment lying on its back; origin = the middle of its underside, the neck towards -Z. top = with collar (and graphic). */
export function folded(g, dye, { w = 0.255, d = 0.32, h = 0.026, top = false, art = null, seed = 1, fine = false } = {}) {
  const nu = fine ? 56 : 20; const nv = fine ? 14 : 5; const q = 0.0025 * Math.sin(seed * 2.3); const wave = (x, z) => 0.0016 * Math.sin(x * 31 + seed) * Math.sin(z * 24 + seed * 2);
  sew(g, (u, v) => { const a = u * 2 * PI; const b = (v - 0.5) * PI; const c = Math.cos(b) ** 0.22; const x = (w / 2 + q) * pw(Math.sin(a), 0.24) * c; const z = d / 2 * pw(Math.cos(a), 0.2) * c; return [x, h / 2 + h / 2 * pw(Math.sin(b), 0.45) + (v > 0.5 ? wave(x, z) * (v - 0.5) * 2 : 0), z]; }, nu, nv, dye, { at: p => [p[0] / 0.5 + 0.5, p[2] / 0.8 + 0.5] });
  if (!top) return; const rib = SW.has(dye) ? cloth('#e6e1d6') : cloth(DYE[dye] || dye, CORD); const z0 = -d / 2 + 0.045; const inner = cloth(SW.has(dye) ? '#b7b2a8' : shade(DYE[dye] || dye, 0.72));
  g.skin((u, v) => { const a = u * 2 * PI; return [Math.cos(a) * 0.062 * v, h + 0.0016, z0 - Math.sin(a) * 0.03 * v]; }, fine ? 32 : 14, 1, inner, { two: true }); g.skin((u, v) => { const a = PI + u * PI; const k = 0.95 + 0.27 * v; return [Math.cos(a) * 0.064 * k, h + 0.0014 + 0.0022 * Math.sin(v * PI), z0 - Math.sin(a) * 0.034 * (k + 0.12 * v)]; }, fine ? 30 : 12, fine ? 5 : 2, rib, { two: true });
  g.box(0.022, 0.0006, 0.014, 0, h + 0.002, z0 - 0.017, S.white, { bev: 0 }); if (art) g.at(0, h + 0.003, 0.035, () => g.print(0.15, 0.15, 0, 0, 0, ssheet(art), 0.9), 0, -HALF);
}
export const shade = (c, k) => { const n = parseInt((c.startsWith('#') ? c : '#cccccc').slice(1), 16); return `#${[n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * k).toString(16).padStart(2, '0')).join('')}`; };
/** A pile of folded garments. dyes = from the bottom up. */
export function pile(g, dyes, { art = null, seed = 1, w, d, h = 0.026 } = {}) { const r = seeded(seed + 5); dyes.forEach((c, i) => g.at((r() - 0.5) * 0.008, i * h * 0.96, (r() - 0.5) * 0.008, () => folded(g, c, { top: i === dyes.length - 1, art, seed: seed + i, w, d, h }), (r() - 0.5) * 0.05)); }
const many = (r, n, from = NAMES) => Array.from({ length: n }, () => from[(r() * from.length) | 0]);
/** Clear strip with the size, stuck on a folded garment. */
export const sizeStrip = i => g => { g.box(0.03, 0.0005, 0.11, 0, 0, 0, surf('#dfe6ea', 0.12), { bev: 0 }); for (let k = 0; k < 4; k++) g.at(0, 0.0009, -0.04 + k * 0.0265, () => g.print(0.022, 0.022, 0, 0, 0, ssheet('size', i / 4, 0, (i + 1) / 4, 1), 0.3), 0, -HALF); };

// ---------------------------------------------------------------- props
export const RAIL = { w: 2.4, y: 1.66, z: 0.03, x0: -1.12, x1: 1.12 };
const upright = (g, x, h, d) => { g.box(0.035, h, 0.03, x, 0, -d / 2 + 0.03, S.white, { bev: 0.003, max: 0.6 }); for (let i = 0; i < h / 0.12 - 2; i++) g.box(0.006, 0.026, 0.001, x, 0.2 + i * 0.12, -d / 2 + 0.0455, S.black, { bev: 0 }); };
/** Chrome rail on brackets from the uprights; the garments hang square to the wall. */
export function railOn(g, x0, x1, y, d, z = 0.03) { g.at(x0, y, z, () => g.cyl(0.0125, x1 - x0, 0, 0, 0, S.rail, { seg: 16 }), 0, 0, -HALF); for (const x of [x0 + 0.04, x1 - 0.04]) g.box(0.012, 0.035, d / 2 + z - 0.02, x, y - 0.018, (z - d / 2 + 0.02) / 2, S.white, { bev: 0.003 }); }
export function hangwall(g) {
  const { w, y, z, x0, x1 } = RAIL; const d = 0.6; for (const x of [-w / 2 + 0.02, 0, w / 2 - 0.02]) upright(g, x, 2.3, d); g.box(w, 0.03, 0.42, 0, 1.98, -0.08, S.white, { bev: 0.004, max: 0.4 }); railOn(g, x0, x1, y, d, z);
  const r = seeded(9); for (let i = 0; i < 6; i++) g.at(-1.0 + i * 0.4, 2.01, -0.08, () => pile(g, many(r, 3 + (i % 3)), { seed: i + 2 })); g.box(w, 0.1, 0.5, 0, 0, -0.02, S.panel, { bev: 0.004, max: 0.5 }); for (let i = 0; i < 5; i++) shoes(g, -0.96 + i * 0.46, 0.1, 0.02, i);
  g.part('work', () => { g.at(0, y + 0.0125, z, () => { const secs = [[-1.08, -0.56, 'bluestripe', 0], [-0.52, 0.0, 'white', 1], [0.04, 0.55, 'brown', 2], [0.59, 1.08, 'navy', 3]]; for (const [a, b, c, s] of secs) { row(g, a, b, { seed: s + 21, dyes: [c, c, ['breton', 'gingham', 'greycheck', 'dots'][s]], kinds: ['shirt'], gap: 0.062 }); if (s) divider(g, a - 0.02, s); } divider(g, -1.1, 0); }); });
}
/** Round size divider that rides on the rail; origin = the top of the rail. */
export function divider(g, x, i) { g.at(x, -0.0125, 0, () => { g.at(0, 0, 0, () => g.lathe([[0.016, -0.0012], [0.052, -0.0012], [0.052, 0.0012], [0.016, 0.0012]], 0, 0, 0, surf(SIZES[i][2], 0.35), { seg: 30 }), 0, 0, HALF); for (const s of [-1, 1]) g.at(s * 0.002, 0.034, 0, () => g.print(0.03, 0.03, 0, 0, 0, ssheet('size', i / 4, 0, (i + 1) / 4, 1), 0.35), s * HALF); }); }
export function shoes(g, x, y, z, seed = 0) { const c = surf(['#e9e6df', '#2b2c30', '#a9744a', '#7d8a94', '#c5b79f'][seed % 5], 0.5); for (const s of [-1, 1]) g.at(x + s * 0.052, y, z, () => { g.loft([[0, 0, 0, 0.041, 0.132], [0, 0.018, 0, 0.043, 0.134], [0, 0.022, 0, 0.041, 0.13]], S.white, { seg: 16 }); g.loft([[0, 0.02, 0, 0.039, 0.127], [0, 0.045, -0.01, 0.038, 0.11], [0, 0.075, -0.045, 0.035, 0.074], [0, 0.092, -0.06, 0.031, 0.058], [0, 0.08, -0.06, 0.026, 0.052]], c, { seg: 16 }); }, 0.06 * s); }

/** The picture that is printed on T-shirts of this colour. */ const ART = { coral: 'g0', navy: 'g1', sky: 'g2', pink: 'g3' };
export const TABLE = { w: 2.2, d: 1.0, h: 0.8 };
export function foldtable(g) {
  const { w, d, h } = TABLE; g.box(w, 0.045, d, 0, h - 0.045, 0, S.white, { bev: 0.004, max: 0.3 }); for (const s of [-1, 1]) g.box(0.045, h - 0.045, d - 0.06, s * (w / 2 - 0.05), 0, 0, S.white, { bev: 0.004, max: 0.4 }); g.box(w - 0.14, 0.03, d - 0.12, 0, 0.2, 0, S.white, { bev: 0.004, max: 0.4 });
  const r = seeded(31); for (let i = 0; i < 7; i++) for (const b of [-1, 1]) g.at(-0.87 + i * 0.29, 0.23, b * 0.23, () => pile(g, many(r, 4 + ((i + b) & 3), [...NAMES, 'breton', 'knit', 'dots']), { seed: i * 2 + b }), b > 0 ? 0 : PI);
  g.part('work', () => { const top = [['white', 'white', 'cream'], ['coral', 'coral', 'coral'], ['navy', 'navy', 'navy'], ['breton', 'breton', 'breton'], ['green', 'khaki', 'green'], ['sky', 'sky', 'sky']]; top.forEach((c, i) => { g.at(-0.88 + i * 0.35, h, -0.27, () => pile(g, [...c, ...c].slice(0, 3 + (i * 2) % 4), { art: ART[c[0]], seed: i }), PI); g.at(-0.88 + i * 0.35, h, 0.22, () => pile(g, [...top[(i + 3) % 6], ...top[(i + 3) % 6]].slice(0, 2 + (i * 3) % 4), { seed: i + 9 })); }); });
}
export const DESK = { w: 1.6, d: 0.7, h: 0.86 };
export function tagtable(g) {
  const { w, d, h } = DESK; g.box(w, 0.035, d, 0, h - 0.035, 0, S.white, { bev: 0.004, max: 0.3 }); for (const a of [-1, 1]) { for (const b of [-1, 1]) g.box(0.04, h - 0.035, 0.04, a * (w / 2 - 0.04), 0, b * (d / 2 - 0.04), S.steel, { bev: 0.004, max: 0.5 }); g.box(0.03, 0.03, d - 0.12, a * (w / 2 - 0.04), 0.16, 0, S.steel, { bev: 0.003 }); }
  g.box(w - 0.08, 0.025, d - 0.1, 0, 0.17, 0, S.steel, { bev: 0.003, max: 0.4 }); for (let i = 0; i < 3; i++) g.at(-0.5 + i * 0.5, 0.195, 0, () => carton(g, 0.42, 0.3, 0.42));
  g.part('work', () => { g.at(-0.52, h, -0.02, () => tub(g, 0.4, 0.2, 0.3, 'tags')); g.at(0.05, h, 0.05, () => folded(g, 'pink', { top: true, w: 0.3, d: 0.36 }), 0.1); g.at(0.36, h, 0.12, () => tagGun(g), 0.5); g.at(0.58, h, -0.12, () => pile(g, ['brown', 'cream', 'sky', 'wine'], { seed: 4 })); });
}
export function carton(g, w, h, d) { g.box(w, h, d, 0, 0, 0, S.kraft, { bev: 0.004, max: 0.3 }); g.box(0.05, 0.002, d + 0.002, 0, h, 0, surf('#d8c08f', 0.25), { bev: 0 }); g.print(Math.min(0.26, w * 0.7), Math.min(0.186, w * 0.5), 0, h * 0.5, d / 2 + 0.0012, ssheet('box'), 0.8); }
/** Clear plastic tub. what = 'tags' fills it with security tags. */
export function tub(g, w, h, d, what = '') { const s = S.tub; const t = 0.004; g.box(w, t, d, 0, 0, 0, s, { bev: 0 }); for (const a of [-1, 1]) { g.box(w, h, t, 0, 0, a * (d / 2 - t / 2), s, { bev: 0 }); g.box(t, h, d, a * (w / 2 - t / 2), 0, 0, s, { bev: 0 }); g.box(w + 0.02, 0.012, 0.014, 0, h - 0.012, a * (d / 2 + 0.003), s, { bev: 0.003 }); g.box(0.014, 0.012, d + 0.02, a * (w / 2 + 0.003), h - 0.012, 0, s, { bev: 0.003 }); } if (what === 'tags') { const r = seeded(6); for (let i = 0; i < 34; i++) g.at((r() - 0.5) * (w - 0.08), 0.004 + Math.floor(i / 14) * 0.022, (r() - 0.5) * (d - 0.08), () => hardTag(g, true), r() * 6, r() * 0.5 - 0.25, r() * 0.5 - 0.25); } }

/** Security tag as in the film: a white disc with a hollow dome. Origin = the middle of the side that lies on the cloth, dome up. */
export function hardTag(g, lite = false) { const n = lite ? 14 : 44; g.lathe([[0, 0], [0.024, 0], [0.0265, 0.002], [0.0265, 0.006], [0.0235, 0.009], [0.0145, 0.0105], [0.0125, 0.0155], [0.008, 0.0185], [0, 0.019]], 0, 0, 0, S.tag, { seg: n }); if (!lite) g.lathe([[0.0195, 0.0097], [0.0185, 0.0101], [0.0175, 0.0099]], 0, 0, 0, S.tagLine, { seg: n }); }
/** Its pin: flat head with a needle standing up from it. Origin = the middle of the head's upper side. */
export function pin(g) { g.lathe([[0, -0.0035], [0.0085, -0.0035], [0.0092, -0.002], [0.0088, 0], [0, 0]], 0, 0, 0, S.tag, { seg: 28 }); g.cyl(0.0007, 0.0145, 0, 0, 0, S.pin, { r1: 0.0004, seg: 8 }); for (let i = 0; i < 3; i++) g.lathe([[0.0007, 0.005 + i * 0.0028], [0.00095, 0.0056 + i * 0.0028], [0.0007, 0.0062 + i * 0.0028]], 0, 0, 0, S.pin, { seg: 8 }); }
/** Magnetic opener: a steel cone with a round hollow on top that takes the dome of the tag. */
export const OPENER = { h: 0.052 };
export function opener(g) { g.lathe([[0, 0], [0.044, 0], [0.046, 0.003], [0.046, 0.009], [0.043, 0.012], [0.0345, 0.026], [0.032, 0.046], [0.0285, 0.052], [0.0165, 0.052], [0.0155, 0.05], [0.0135, 0.036], [0, 0.034]], 0, 0, 0, S.steel, { seg: 56, sharp: true }); g.lathe([[0.0275, 0.0523], [0.0178, 0.0523]], 0, 0, 0, S.black, { seg: 44 }); }
/** Price-tag gun lying on its side is held by the grip; origin = the foot of the grip, needle towards -Z. */
export function tagGun(g) { g.at(0, 0.014, 0, () => { g.box(0.026, 0.045, 0.12, 0, 0.075, -0.02, S.gun, { bev: 0.006 }); g.at(0, 0.0, 0.03, () => g.box(0.024, 0.1, 0.034, 0, -0.012, 0, S.gun, { bev: 0.007 }), 0, 0.2); g.at(0, 0.02, -0.012, () => g.box(0.014, 0.062, 0.014, 0, 0, 0, S.black, { bev: 0.004 }), 0, -0.25); g.rod([0, 0.093, -0.08], [0, 0.093, -0.112], 0.0014, S.pin, { seg: 8 }); g.box(0.018, 0.05, 0.002, 0, 0.115, -0.05, S.white, { bev: 0 }); g.box(0.027, 0.012, 0.05, 0, 0.092, -0.03, S.black, { bev: 0.002 }); }); }
export const tagGunFlat = g => g.at(0, 0.012, 0, () => g.at(0, 0, 0, () => tagGun(g), 0, 0, HALF));

export const COUNTER = { w: 1.8, d: 0.66, h: 0.98, pos: [0.5, -0.1], opener: [-0.18, 0.02] };
/** Counter: the clerk stands at +Z, the customer at -Z. */
export function shopcounter(g) {
  const { w, d, h } = COUNTER; g.box(w, h - 0.04, 0.03, 0, 0, -d / 2 + 0.05, S.panel, { bev: 0.004, max: 0.4 }); for (const s of [-1, 1]) g.box(0.03, h - 0.04, d - 0.06, s * (w / 2 - 0.015), 0, 0.01, S.panel, { bev: 0.004, max: 0.4 }); g.box(w, 0.04, d, 0, h - 0.04, 0, S.oak, { bev: 0.004, max: 0.3 }); g.box(w - 0.06, 0.02, d - 0.14, 0, 0.5, 0.02, S.panel, { bev: 0.002, max: 0.5 }); g.box(w - 0.06, 0.1, d - 0.12, 0, 0, 0.0, S.panel, { bev: 0.002, max: 0.5 });
  g.at(0, h * 0.56, -d / 2 + 0.034, () => g.print(0.9, 0.195, 0, 0, 0, ssheet('counter'), 0.5), PI); for (let i = 0; i < 4; i++) g.at(-0.62 + i * 0.2, 0.52, 0, () => bag(g, 0.12 + (i % 2) * 0.03, 0.3, 0.08, false)); g.at(0.5, 0.52, 0, () => { g.box(0.42, 0.11, 0.42, 0, 0, 0, S.black, { bev: 0.004 }); g.box(0.4, 0.075, 0.006, 0, 0.018, 0.212, S.char, { bev: 0.002 }); g.at(0.1, 0.055, 0.216, () => g.cyl(0.009, 0.004, 0, 0, 0, S.steel, { seg: 16 }), 0, HALF); });
  posUnit(g, COUNTER.pos[0], h, COUNTER.pos[1]);
  g.part('work', () => { g.at(COUNTER.opener[0], h, COUNTER.opener[1], () => opener(g)); g.at(-0.62, h, -0.05, () => pile(g, ['cream', 'pink'], { seed: 3 })); g.at(0.12, h, 0.14, () => { g.box(0.1, 0.012, 0.16, 0, 0, 0, S.char, { bev: 0.003 }); }); });
}
/** Screen of the till, with a small second screen for the customer, a receipt printer and a card reader. */
export function posUnit(g, x, y, z) {
  g.at(x, y, z, () => { g.box(0.22, 0.014, 0.18, 0, 0, 0, S.white, { bev: 0.004 }); g.box(0.05, 0.2, 0.04, 0, 0.014, -0.03, S.white, { bev: 0.006 }); g.at(0, 0.27, 0.0, () => { g.box(0.36, 0.245, 0.026, 0, -0.12, 0, S.white, { bev: 0.006 }); g.patch([-0.165, -0.105, 0.0136], [0.33, 0, 0], [0, 0.215, 0], { c: [0.5, 0.55, 0.6], r: 0.14, m: 1, t: PRINT }, { max: 0.5, rect: ssheet('pos') }); }, 0, -0.24); g.at(0, 0.32, -0.075, () => { g.box(0.22, 0.15, 0.02, 0, -0.07, 0, S.white, { bev: 0.005 }); g.box(0.2, 0.13, 0.001, 0, -0.06, -0.0105, S.glass, { bev: 0 }); }, 0, 0.2);
    g.box(0.14, 0.13, 0.18, -0.28, 0, -0.03, S.black, { bev: 0.008 }); g.box(0.08, 0.002, 0.012, -0.28, 0.13, 0.0, S.char, { bev: 0 }); g.print(0.06, 0.05, -0.28, 0.155, 0.002, ssheet('receipt', 0, 0.75, 1, 1), 0.7); g.at(-0.28, 0.155, 0.0015, () => g.print(0.06, 0.05, 0, 0, 0, ssheet('receipt', 0, 0.75, 1, 1), 0.7), PI); });
}
/** Kraft paper bag with the shop's sign, open at the top. */
export function bag(g, w = 0.3, h = 0.36, d = 0.12, handles = true) { const s = S.kraft; const o = { bev: 0, max: 0.3 }; g.box(w, 0.002, d, 0, 0, 0, s, o); for (const a of [-1, 1]) { g.box(w, h, 0.0012, 0, 0, a * d / 2, s, o); g.patch([a * w / 2, 0, -a * -d / 2], [0, 0, -a * d], [0, h, 0], s, o); g.patch([a * (w / 2 - 0.001), 0, a * -d / 2], [0, 0, a * d], [0, h, 0], S.kraftDk, o); if (handles) g.tube([[-0.06, h - 0.02, a * (d / 2 + 0.002)], [-0.055, h + 0.07, a * d / 2], [0, h + 0.1, a * d / 2], [0.055, h + 0.07, a * d / 2], [0.06, h - 0.02, a * (d / 2 + 0.002)]], 0.0028, S.kraftDk, { seg: 7, steps: 4 }); } g.print(w * 0.56, w * 0.56, 0, h * 0.52, d / 2 + 0.0014, ssheet('bag'), 0.85); }

export const GLASS = { w: 0.76, h: 1.86, y: 0.16, z: -0.075 };
/** Tall looking glass on the wall, with a light down each side. */
export function fitmirror(g) {
  const { w, h, y, z } = GLASS; const f = 0.045; g.box(w + 2 * f + 0.02, h + 2 * f + 0.02, 0.03, 0, y - f - 0.01, z - 0.02, S.oak, { bev: 0.004, max: 0.5 }); for (const s of [-1, 1]) { g.box(f, h + 2 * f, 0.03, s * (w / 2 + f / 2), y - f, z + 0.008, S.oak, { bev: 0.004, max: 0.5 }); g.box(0.012, h - 0.1, 0.006, s * (w / 2 + f / 2), y + 0.05, z + 0.0245, S.led, { bev: 0, max: 0.6 }); } for (const b of [y - f, y + h]) g.box(w, f, 0.03, 0, b, z + 0.008, S.oak, { bev: 0.004, max: 0.5 });
  g.patch([-w / 2, y, z + 0.001], [w, 0, 0], [0, h, 0], S.mirror, { max: 0.5 });
  g.part('work', () => { g.at(0.72, 0, 0.12, () => stool(g)); });
}
export function stool(g, c = S.felt) { g.at(0, 0.4, 0, () => pillow(g, 0.38, 0.09, 0.38, 0, 0, 0, c, { e: 0.9, nu: 28, nv: 10 })); g.cyl(0.18, 0.012, 0, 0.392, 0, S.oak, { seg: 28 }); for (let i = 0; i < 4; i++) { const a = i * HALF + 0.78; g.rod([Math.sin(a) * 0.12, 0.395, Math.cos(a) * 0.12], [Math.sin(a) * 0.17, 0, Math.cos(a) * 0.17], 0.013, S.oak, { seg: 10 }); } }

export const SHELF = { w: 1.8, d: 0.45, cols: 4, y: [0.12, 0.52, 0.92, 1.32, 1.72], h: 2.12 };
/** Colours of the T-shirts in the pigeonholes, one column each. */
export const SHELF_DYES = ['white', 'sky', 'pink', 'navy'];
export function shopshelf(g) {
  const { w, d, cols, y, h } = SHELF; g.box(w, h, 0.02, 0, 0, -d / 2 + 0.01, S.panel, { bev: 0.002, max: 0.4 }); for (let i = 0; i <= cols; i++) g.box(0.022, h, d - 0.02, -w / 2 + 0.011 + i * (w - 0.022) / cols, 0, 0.01, S.white, { bev: 0.003, max: 0.5 }); for (const b of [...y.map(v => v - 0.022), h - 0.022]) g.box(w - 0.04, 0.022, d - 0.02, 0, b, 0.01, S.white, { bev: 0.003, max: 0.5 }); g.box(w, 0.1, d - 0.06, 0, 0, 0, S.char, { bev: 0.002, max: 0.5 });
  for (let i = 0; i < 4; i++) { const v = y[4 - i]; g.box(0.09, 0.034, 0.002, -w / 2 + 0.07, v - 0.026, d / 2 + 0.002, surf(SIZES[i][2], 0.4), { bev: 0 }); g.print(0.03, 0.03, -w / 2 + 0.07, v - 0.009, d / 2 + 0.0035, ssheet('size', i / 4, 0, (i + 1) / 4, 1), 0.4); }
  g.part('work', () => { for (let c = 0; c < cols; c++) for (let i = 0; i < 5; i++) g.at(holeX(c), y[i], 0.03, () => pile(g, Array(3 + ((c * 2 + i) % 4)).fill(i ? SHELF_DYES[c] : ['grey', 'charcoal', 'khaki', 'black'][c]), { seed: c * 5 + i, w: 0.27, d: 0.33 })); });
}
export const holeX = c => -SHELF.w / 2 + 0.011 + (c + 0.5) * (SHELF.w - 0.022) / SHELF.cols;

/** Glass door in a slim dark frame with a push bar; the sign hangs at eye level. */
export function door(g) { const f = S.black; for (const s of [-1, 1]) g.box(0.05, 2.12, 0.07, s * 0.475, 0, 0, f, { bev: 0.004, max: 0.6 }); g.box(1.0, 0.05, 0.07, 0, 2.07, 0, f, { bev: 0.004, max: 0.6 }); for (const s of [-1, 1]) g.box(0.055, 2.05, 0.04, s * 0.42, 0.01, 0, f, { bev: 0.004, max: 0.6 }); g.box(0.79, 0.1, 0.04, 0, 0.01, 0, f, { bev: 0.004 }); g.box(0.79, 0.06, 0.04, 0, 2.0, 0, f, { bev: 0.004 }); for (const z of [-1, 1]) { g.rod([-0.33, 0.85, z * 0.055], [-0.33, 1.25, z * 0.055], 0.011, S.steel, { seg: 14 }); for (const y of [0.9, 1.2]) g.rod([-0.33, y, 0], [-0.33, y, z * 0.055], 0.007, S.steel, { seg: 10 }); } g.at(0.06, 1.5, 0.012, () => { g.box(0.42, 0.112, 0.004, 0, -0.056, 0, S.oak, { bev: 0.001 }); g.print(0.4, 0.1065, 0, 0, 0.0032, ssheet('door'), 0.5); }); }

// ---------------------------------------------------------------- furniture that is not a prop
/** Headless display figure in clothes. */
export function mannequin(g, { shirt = 'cream', pants = 'navy', coat = null, seed = 1 } = {}) {
  g.cyl(0.17, 0.012, 0, 0, 0, S.steel, { seg: 32 }); g.cyl(0.012, 0.5, 0.0, 0.01, -0.02, S.steel, { seg: 12 }); const hip = 0.92;
  for (const s of [-1, 1]) { sew(g, (u, v) => { const a = u * 2 * PI; const y = hip + 0.03 - v * (hip - 0.06); const k = 0.092 - 0.028 * v + 0.004 * Math.sin(v * 14 + s); return [s * (0.085 + 0.02 * v) + k * Math.cos(a), y, k * 1.02 * Math.sin(-a) + 0.02 * Math.sin(v * 3)]; }, 20, 12, pants); g.loft([[s * 0.105, 0.012, 0.05, 0.036, 0.11], [s * 0.105, 0.05, 0.03, 0.036, 0.085], [s * 0.105, 0.09, 0.0, 0.034, 0.045]], S.form, { seg: 18 }); }
  const body = (dye, k, y1, o) => sew(g, (u, v) => { const a = u * 2 * PI; const y = 1.47 - v * (1.47 - y1); const R = [[0, 0.075, 0.062], [0.08, 0.165, 0.088], [0.22, 0.188, 0.112], [0.45, 0.172, 0.11], [0.7, 0.165, 0.112], [1, 0.186, 0.128]]; let i = 0; while (i < 4 && v > R[i + 1][0]) i++; const t = soft(R[i][0], R[i + 1][0], v); const rx = R[i][1] + (R[i + 1][1] - R[i][1]) * t + k; const rz = R[i][2] + (R[i + 1][2] - R[i][2]) * t + k; const o1 = o ? 0.42 + 0.1 * v : 0; const b = o ? o1 + u * (2 * PI - 2 * o1) : a; const w = 1 + 0.025 * Math.sin(b * 7 + seed + v * 3) * v; return [Math.sin(b) * rx * w, y, Math.cos(b) * rz * w]; }, 40, 18, dye, { two: !!o });
  body(shirt, 0, 0.8); if (coat) body(coat, 0.018, 0.62, true); g.loft([[0, 1.45, -0.005, 0.054, 0.052], [0, 1.56, 0.002, 0.05, 0.05], [0, 1.575, 0.002, 0.04, 0.04], [0, 1.578, 0.002, 0.001, 0.001]], S.form, { seg: 24 });
  const sl = coat || shirt; for (const s of [-1, 1]) { sew(g, (u, v) => { const a = u * 2 * PI; const y = 1.4 - v * 0.56; const k = (0.062 - 0.02 * v) * (0.7 + 0.3 * soft(0, 0.1, v)); return [s * (0.185 + 0.075 * Math.sin(v * 1.5)) + k * Math.cos(a), y + 0.03 * -s * Math.cos(a) * (1 - v), -0.01 + 0.07 * v * v + k * Math.sin(-a)]; }, 18, 12, sl); g.loft([[s * 0.262, 0.74, 0.085, 0.014, 0.03], [s * 0.262, 0.8, 0.072, 0.022, 0.036], [s * 0.26, 0.86, 0.06, 0.024, 0.026]], S.form, { seg: 14 }); }
}
/** Round rail on a foot, clothes all the way round. */
export function roundRack(g, seed = 5) { const R = 0.44; g.cyl(0.32, 0.015, 0, 0, 0, S.black, { seg: 36 }); g.cyl(0.018, 1.32, 0, 0.01, 0, S.rail, { seg: 16 }); g.at(0, 1.32, 0, () => { g.at(0, 0, 0, () => g.ring(R, 0.012, 0, 0, 0, S.rail, { seg: 56, side: 10 }), 0, HALF); for (let i = 0; i < 3; i++) g.rod([0, 0, 0], [Math.sin(i * 2.094) * R, 0, Math.cos(i * 2.094) * R], 0.008, S.rail, { seg: 8 }); const r = seeded(seed); const n = 34; let k; for (let i = 0; i < n; i++) { if (i % 5 === 0) k = [['tee', 'sweat', 'shirt'][(r() * 3) | 0], r() < 0.45 ? CLOTHS[(r() * 12) | 0][0] : NAMES[(r() * NAMES.length) | 0]]; const a = i / n * 2 * PI; g.at(Math.sin(a) * R, 0.012, Math.cos(a) * R, () => hung(g, { kind: k[0], dye: k[1], seed: seed * 60 + i, tag: i % 6 === 2 }), a + HALF); } }); }
/** Black display stand with a price card. */
export function saleStand(g) { g.cyl(0.13, 0.012, 0, 0, 0, S.black, { seg: 28 }); g.cyl(0.009, 1.05, 0, 0.01, 0, S.black, { seg: 12 }); g.at(0, 1.18, 0.012, () => { g.box(0.44, 0.13, 0.012, 0, -0.065, -0.006, S.black, { bev: 0.003 }); g.print(0.42, 0.091, 0, 0, 0.0008, ssheet('sale'), 0.5); }); }
/** One of a pair of gates that notice a security tag. */
export function gate(g) { g.box(0.36, 0.03, 0.14, 0, 0, 0, S.char, { bev: 0.004 }); g.tube([[-0.15, 0.02, 0], [-0.15, 1.3, 0], [-0.13, 1.46, 0], [0, 1.53, 0], [0.13, 1.46, 0], [0.15, 1.3, 0], [0.15, 0.02, 0]], 0.016, S.panel, { seg: 12, steps: 5 }); g.box(0.27, 0.9, 0.006, 0, 0.35, 0, surf('#cfdde2', 0.12), { bev: 0.002 }); g.box(0.05, 0.012, 0.01, 0, 1.5, 0.014, S.pilot, { bev: 0 }); }
/** Track with spot heads along X, hung just below the ceiling. */
export function track(g, L, n, aim = 0.5) { g.box(L, 0.03, 0.035, 0, -0.03, 0, S.black, { bev: 0.002, max: 0.8 }); for (let i = 0; i < n; i++) g.at(-L / 2 + L * (i + 0.5) / n, -0.03, 0, () => { g.cyl(0.008, 0.05, 0, -0.05, 0, S.black, { seg: 8 }); g.at(0, -0.085, 0, () => { g.lathe([[0, 0.07], [0.028, 0.07], [0.034, 0.06], [0.036, -0.05], [0.033, -0.05], [0.031, -0.03]], 0, 0, 0, S.black, { seg: 20 }); g.lathe([[0, -0.031], [0.031, -0.031]], 0, 0, 0, S.led, { seg: 20 }); }, 0, -aim); }); }
/** Two changing cubicles in a row along X, open to +Z, with curtains. */
export const CUBICLE = { w: 1.05, d: 1.1, h: 2.15 };
export function cubicles(g, n = 2, shut = [0.32, 0.86]) {
  const { w, d, h } = CUBICLE; const L = n * w; for (let i = 0; i <= n; i++) g.box(0.04, h, d, -L / 2 + i * w, 0, 0, S.panel, { bev: 0.004, max: 0.5 }); g.box(L + 0.04, 0.12, 0.05, 0, h - 0.12, d / 2 - 0.02, S.panel, { bev: 0.004, max: 0.5 });
  for (let i = 0; i < n; i++) { const x = -L / 2 + (i + 0.5) * w; g.at(x - w / 2 + 0.04, h - 0.16, d / 2 - 0.06, () => g.cyl(0.011, w - 0.08, 0, 0, 0, S.rail, { seg: 12 }), 0, 0, -HALF); const c = shut[i % shut.length] * (w - 0.1); const k = Math.max(5, Math.round(9 * shut[i % shut.length] + 3)); const right = i % 2 ? -1 : 1; g.skin((u, v) => { const a = u * k * 2 * PI; return [x + right * (-w / 2 + 0.05 + c * u + Math.sin(a * 2) * 0.008), 0.06 + (h - 0.22) * v, d / 2 - 0.06 + Math.sin(a) * 0.032 * (1.1 - 0.2 * v)]; }, k * 10, 8, i % 2 ? S.curtain2 : S.curtain, { two: true }); for (let q = 0; q < k; q++) g.at(x + right * (-w / 2 + 0.05 + c * (q + 0.25) / k), h - 0.16, d / 2 - 0.06, () => g.at(0, 0, 0, () => g.ring(0.017, 0.002, 0, 0, 0, S.rail, { seg: 14, side: 5 }), HALF));
    g.at(x + 0.3 * right, 1.62, -d / 2 + 0.02, () => { g.box(0.09, 0.03, 0.012, 0, 0, 0, S.steel, { bev: 0.003 }); g.tube([[0, 0.015, 0.01], [0, 0.0, 0.045], [0, 0.02, 0.06]], 0.005, S.steel, { seg: 8 }); }); g.at(x - 0.12 * right, 0, -d / 2 + 0.24, () => stool(g, i % 2 ? S.felt : S.cream)); }
}
/** Low bench with a wooden seat. */
export function bench(g, L = 1.2) { g.box(L, 0.04, 0.38, 0, 0.41, 0, S.oak, { bev: 0.006, max: 0.3 }); for (const s of [-1, 1]) g.box(0.03, 0.41, 0.34, s * (L / 2 - 0.12), 0, 0, S.black, { bev: 0.003 }); }
/** Shelf board with bags and boxes for the wall behind the counter. */
export function backShelf(g, L, seed = 2) { g.box(L, 0.03, 0.3, 0, 0, 0.15, S.oak, { bev: 0.004, max: 0.3 }); const r = seeded(seed); for (let x = -L / 2 + 0.16; x < L / 2 - 0.12;) { const k = (r() * 3) | 0; if (k === 0) { g.at(x, 0.03, 0.15, () => bag(g, 0.2, 0.26, 0.09)); x += 0.24; } else if (k === 1) { g.at(x + 0.03, 0.03, 0.15, () => pile(g, many(r, 4), { seed: x * 9 }), 0); x += 0.32; } else { g.at(x + 0.02, 0.03, 0.15, () => { for (let i = 0; i < 3; i++) g.box(0.24 - i * 0.02, 0.08, 0.2, 0, i * 0.081, 0, [S.white, S.kraft, S.char][(i + (r() * 3 | 0)) % 3], { bev: 0.003 }); }); x += 0.3; } } }
export function handbag(g, c = '#a5683f') { const s = surf(c, 0.42); g.loft([[0, 0, 0, 0.13, 0.05], [0, 0.02, 0, 0.14, 0.055], [0, 0.14, 0, 0.125, 0.04], [0, 0.18, 0, 0.115, 0.018]], s, { seg: 26, box: 0.55 }); g.tube([[-0.075, 0.17, 0.012], [-0.07, 0.27, 0.01], [0, 0.31, 0.008], [0.07, 0.27, 0.01], [0.075, 0.17, 0.012]], 0.005, s, { seg: 8, steps: 4 }); g.box(0.03, 0.02, 0.004, 0, 0.13, 0.046, S.steel, { bev: 0.001 }); }
export function hat(g, c = '#c9b38c') { const s = cloth(c, CORD); g.lathe([[0.16, 0.004], [0.158, 0.008], [0.088, 0.014], [0.084, 0.05], [0.074, 0.09], [0.05, 0.102], [0, 0.104]], 0, 0, 0, s, { seg: 32 }); g.lathe([[0.0885, 0.014], [0.0862, 0.036]], 0, 0, 0, S.char, { seg: 32 }); }
/** Dome of a surveillance camera and a round loudspeaker, both under the ceiling (y = 0). */
export function dome(g) { g.lathe([[0, -0.012], [0.062, -0.012], [0.065, 0]], 0, 0, 0, S.white, { seg: 26 }); pillow(g, 0.095, 0.09, 0.095, 0, -0.057, 0, S.glass, { e: 1, nu: 24, nv: 14 }); }
export function speaker(g) { g.lathe([[0, -0.006], [0.075, -0.006], [0.095, -0.004], [0.1, 0]], 0, 0, 0, S.white, { seg: 30 }); }

// ---------------------------------------------------------------- things the tasks hand out
/** Staff card on a ribbon, worn: origin = the back of the neck, card on the belly side (+Z). */
export function lanyard(g, print = true) { const s = surf('#2b3a63', 0.8, 0, FABRIC); for (const k of [-1, 1]) g.skin((u, v) => { const t = v; const x = k * (0.075 * Math.cos(t * 1.45) ** 0.6 * (1 - t * 0.55) + 0.004); return [x + (u - 0.5) * 0.013 * (1 - 0.3 * t), -0.02 - 0.27 * t, 0.03 + 0.098 * Math.sin(Math.min(1, t * 3.2) * HALF) + 0.004 * t]; }, 2, 14, s, { two: true }); g.box(0.012, 0.03, 0.006, 0, -0.315, 0.133, S.steel, { bev: 0.002 }); g.at(0, -0.36, 0.137, () => idCard(g, print)); }
/** The card itself, middle at the origin, facing +Z. */
export function idCard(g, print = true) { g.box(0.078, 0.104, 0.003, 0, -0.052, 0, surf('#e6eef2', 0.1), { bev: 0.001 }); if (print) g.print(0.07, 0.096, 0, 0, 0.0024, ssheet('staff', 0.5, 0, 1, 1), 0.3); }
/** Lint roller; origin = the middle of the roll, handle towards +Z. */
export function lintRoller(g) { g.at(-0.05, 0, 0, () => { g.cyl(0.021, 0.1, 0, 0, 0, S.white, { seg: 28 }); }, 0, 0, -HALF); g.tube([[0.058, 0, 0], [0.066, 0, 0.02], [0.04, 0, 0.045], [0, 0, 0.055], [0, 0, 0.09]], 0.0035, S.steel, { seg: 8, steps: 4 }); g.at(0, 0, 0.09, () => g.cyl(0.013, 0.12, 0, 0, 0, surf('#2f7fc4', 0.4), { seg: 18 }), 0, HALF); }
/** Price card with a string: the kit prints its face. Origin = its middle, facing +Z. */
export function priceCard(g) { g.box(0.05, 0.09, 0.0009, 0, -0.045, 0, S.white, { bev: 0 }); g.at(0, 0.037, 0.0006, () => g.at(0, 0, 0, () => g.ring(0.003, 0.0007, 0, 0, 0, S.steel, { seg: 14, side: 5 }))); }
/** Care label sewn into the side of a garment. */
export const careLabel = g => { g.box(0.03, 0.045, 0.0006, 0, -0.0225, 0, S.white, { bev: 0 }); g.print(0.028, 0.0187, 0, 0.0, 0.0005, ssheet('care'), 0.8); };
export function cardReader(g) { g.at(0, 0, 0, () => { g.box(0.08, 0.03, 0.16, 0, 0, 0, S.black, { bev: 0.006 }); g.box(0.062, 0.001, 0.05, 0, 0.0302, -0.04, S.glass, { bev: 0 }); for (let i = 0; i < 12; i++) g.box(0.013, 0.003, 0.01, -0.02 + (i % 3) * 0.02, 0.03, 0.008 + Math.floor(i / 3) * 0.017, S.panel, { bev: 0.001 }); }); }

const PROPS = { hangwall, foldtable, tagtable, shopcounter, fitmirror, shopshelf, door };
export function buildShopProp(type, size) { const g = new Geo(); g.fine = true; if (PROPS[type]) PROPS[type](g); else g.box(size[0], 0.8, size[1], 0, 0, 0, S.white, { bev: 0.01, max: 0.3 }); return g; }
