// Things a barista picks up in the close-ups of 포딩 카페, and the guests, modelled at real size (metres).
// Each is drawn around the spot it stands on or is held by; that spot is noted beside it.
import { MAT, surf, seeded } from './geo.js';
import { hand } from './task-props.js';
import { csheet } from './cafe-layout.js';
import { K, pillow, PITCHER, HOPPER, cup, plate, paperCup, BAR } from './cafe-props.js';

const { FABRIC, CORD, CRUST, GLOW, PRINT } = MAT; const HALF = Math.PI / 2;
export const C = {
  milk: surf('#f3ecdd', 0.22), foam: surf('#faf5ea', 0.6), soy: surf('#e6d5b4', 0.25), water: surf('#cfe0e4', 0.06), coffee: K.coffee, crema: K.crema, latte: surf('#b98657', 0.3), ground: surf('#3a2114', 0.9, 0, CRUST), ice: surf('#dbe8ec', 0.08),
  cloth: surf('#c9d6cf', 0.95, 0, FABRIC), clothDk: surf('#7f9a8c', 0.95, 0, FABRIC), skin: surf('#e2b18d', 0.55), lip: surf('#b9705f', 0.5), green: surf('#2fa858', 0.3, 0.02, GLOW), red: surf('#d8301c', 0.3, 0.02, GLOW), amber: surf('#e8922a', 0.3, 0.02, GLOW), off: surf('#8d8a84', 0.35), glass: surf('#8fa5a6', 0.04), clear: surf('#8aa0a2', 0.05), lidc: surf('#e3eaea', 0.12), tub: surf('#9db9c4', 0.35), tissue: surf('#f5f2ea', 0.95, 0, FABRIC),
  lineRed: surf('#d63420', 0.5), lineGreen: surf('#1f9a50', 0.5),
};
/** Unit disc facing up with the whole of a sheet on it (for view.sheet pictures). */
export function disc(g, s = null) { const q = s || { c: [0.5, 0.5, 0.5], r: 0.22, m: 0, t: PRINT }; const n = g.count; g.vert(0, 0, 0, 0, 1, 0, 0.5, 0.5, q); for (let i = 0; i <= 44; i++) { const a = i / 44 * Math.PI * 2; g.vert(Math.sin(a), 0, Math.cos(a), 0, 1, 0, 0.5 + Math.sin(a) / 2, 0.5 - Math.cos(a) / 2, q); if (i) g.idx.push(n, n + i, n + i + 1); } }
/** Unit column standing on the origin, for streams and for what is inside a see-through vessel. */
export const column = s => g => g.lathe([[1, 0], [1, 1]], 0, 0, 0, s, { seg: 24 });

// ---------------------------------------------------------------- milk, beans, cloths
/** 1-litre carton with a gable top, standing on the origin; its spout points to -X. */
export const CARTON = { w: 0.074, h: 0.185, top: 0.235 };
export function carton(g, sheet = 'carton', band = surf('#f4f3ec', 0.4)) {
  const { w, h } = CARTON; g.box(w, h, w, 0, 0, 0, band, { bev: 0.003 }); const t = 0.035; const e = { max: 1 };
  g.patch([-w / 2, h, w / 2], [w, 0, 0], [0, t, -w / 2], band, e); g.patch([w / 2, h, -w / 2], [-w, 0, 0], [0, t, w / 2], band, e); for (const s of [-1, 1]) g.skin((u, v) => [s * (w / 2 - v * 0.012), h + v * t, (s > 0 ? 0.5 - u : u - 0.5) * w * (1 - v)], 2, 4, band); g.box(w, 0.018, 0.005, 0, h + t - 0.002, 0, band, { bev: 0.001 }); g.at(0, h + 0.018, w / 4 + 0.002, () => g.cyl(0.013, 0.012, 0, 0, 0, K.white, { seg: 20 }), 0, 0.78);
  if (sheet) { g.print(w - 0.002, 0.1, 0, 0.085, w / 2 + 0.0006, csheet(sheet), 0.4); g.at(-w / 2 - 0.0006, 0.085, 0, () => g.print(w - 0.002, 0.1, 0, 0, 0, csheet(sheet), 0.4), -HALF); }
}
/** Bag of beans, held by its middle. */
export function beanBag(g) { g.at(0, -0.14, 0, () => { pillow(g, 0.16, 0.25, 0.095, 0, 0, 0, K.kraft, { e: 0.3, f: 0.2 }); g.loft([[0, 0.23, 0, 0.066, 0.038], [0, 0.262, 0, 0.068, 0.034], [0, 0.285, 0, 0.07, 0.03]], K.kraft, { seg: 28, box: 0.4 }); g.at(0, 0.284, 0, () => g.loft([[0, 0, 0, 0.066, 0.027], [0, 0, 0, 0.001, 0.001]], K.bean, { seg: 24 })); g.print(0.11, 0.145, 0, 0.125, 0.0485, csheet('beans'), 0.7); }); }
/** What is in the bean hopper when it is k full. */
export const beansIn = k => (g) => { const y = 0.004 + (HOPPER[3][1] - 0.016) * k; const r = (q) => { for (let i = 1; i < HOPPER.length; i++) if (q <= HOPPER[i][1]) { const [a, b] = [HOPPER[i - 1], HOPPER[i]]; return a[0] + (b[0] - a[0]) * (q - a[1]) / (b[1] - a[1]); } return HOPPER[3][0]; }; const p = [[r(0.002) - 0.003, 0.002]]; for (const h of HOPPER) if (h[1] > 0.004 && h[1] < y) p.push([h[0] - 0.003, h[1]]); p.push([r(y) - 0.003, y], [0, y + 0.006]); g.lathe(p, 0, 0, 0, K.bean, { seg: 30 }); const q = seeded(4); const R = r(y) - 0.012; for (let i = 0; i < 90; i++) { const a = q() * 6.28; const d = Math.sqrt(q()) * R; g.at(Math.cos(a) * d, y + 0.001, Math.sin(a) * d, () => pillow(g, 0.0105, 0.006, 0.0075, 0, 0, 0, K.bean, { e: 1, nu: 7, nv: 5 }), q() * 6, q() - 0.5); } };
/** Folded damp cloth, lying on the origin. */
export function cloth(g, w = 0.15, d = 0.105, c = C.cloth) { for (let i = 0; i < 3; i++) g.skin((u, v) => { const a = u * 2 - 1; const b = v * 2 - 1; const e = Math.max(Math.abs(a) ** 8, Math.abs(b) ** 8); return [a * w / 2 * (1 - i * 0.015), 0.007 * (i + 1) * (1 - e * 0.85) + 0.0018 * Math.sin(u * 9 + i * 2) * Math.cos(v * 7 + i), -b * d / 2 * (1 - i * 0.02)]; }, 18, 14, i === 2 ? c : C.clothDk); for (const z of [0.36, -0.36]) g.box(w * 0.94, 0.0006, 0.004, 0, 0.0208, z * d, C.clothDk, { bev: 0 }); }
/** The cloth wrapped round the steam tip; origin = the tip. */
export function clothOn(g) { g.skin((u, v) => { const a = u * Math.PI * 2; const r = 0.02 + 0.014 * v + 0.004 * Math.sin(a * 5 + v * 3) * (0.3 + v); return [Math.sin(a) * r, 0.042 - v * 0.1, Math.cos(a) * r]; }, 46, 10, C.cloth, { two: true }); g.lathe([[0.02, 0.042], [0.008, 0.046], [0, 0.046]].reverse().map(p => p).reverse(), 0, 0, 0, C.cloth, { seg: 24, sharp: false }); }
export function tissue(g) { g.skin((u, v) => { const a = u * 2 - 1; const b = v * 2 - 1; const r = seeded(Math.round(u * 8) * 31 + Math.round(v * 8) * 7 + 5); return [a * 0.045 + (r() - 0.5) * 0.018, 0.004 + r() * 0.034 * (1 - a * a * 0.5), -b * 0.04 + (r() - 0.5) * 0.018]; }, 8, 8, C.tissue, { two: true }); }
/** Bench brush, lying along X: bristles at -X. Origin = the bristles' middle, on the table. */
export function brush(g) { g.at(0.055, 0.016, 0, () => g.loft([[0, 0.1, 0, 0.007, 0.01], [0, 0.06, 0, 0.0075, 0.011], [0, 0.0, 0, 0.009, 0.017], [0, -0.02, 0, 0.009, 0.02], [0, -0.028, 0, 0.007, 0.018]], K.walnut, { seg: 18 }), 0, 0, -HALF); const r = seeded(6); for (let i = 0; i < 90; i++) { const z = (r() - 0.5) * 0.036; g.rod([0.03, 0.012 + r() * 0.008, z], [-0.018 + r() * 0.008, 0.002 + r() * 0.011, z * 1.35], 0.0009, surf('#2b2018', 0.8), { seg: 4, caps: false }); } }
export const grounds = (g) => { g.lathe([[0.029, 0], [0.024, 0.008], [0.01, 0.016], [0, 0.018]], 0, 0, 0, C.ground, { sharp: false, seg: 26 }); };
export const tamped = (g) => { g.lathe([[0.0292, 0], [0, 0.0004]], 0, 0, 0, C.ground, { seg: 28 }); };
export function crumb(g, seed = 1, n = 26, R = 0.05, c = surf('#b98246', 0.9, 0, CRUST)) { const r = seeded(seed); for (let i = 0; i < n; i++) { const a = r() * 6.28; const d = Math.sqrt(r()) * R; const k = 0.0025 + r() * 0.0065; g.at(Math.cos(a) * d * 1.3, 0, Math.sin(a) * d, () => g.box(k, k * 0.6, k * 0.8, 0, 0, 0, c, { bev: k * 0.2 }), r() * 6); } }

// ---------------------------------------------------------------- at the machine
export const knob = on => g => g.at(0, 0, 0, () => { g.cyl(0.014, 0.008, 0, 0, 0, K.chrome, { seg: 24 }); g.cyl(0.0115, 0.004, 0, 0.006, 0, on ? C.green : C.off, { seg: 24 }); }, 0, HALF);
export const rocker = on => (g) => { g.box(0.034, 0.05, 0.01, 0, -0.025, 0.004, K.black, { bev: 0.003 }); g.at(0, 0, 0.008, () => g.box(0.026, 0.04, 0.009, 0, -0.02, 0.003, on ? C.red : surf('#8e2c20', 0.35), { bev: 0.003 }), 0, on ? 0.16 : -0.16); };
/** Steam valve: a black lever on a chrome hub, turning about Z; origin = hub. */
export function valve(g) { g.at(0, 0, 0, () => g.lathe([[0.02, 0], [0.02, 0.012], [0.016, 0.016], [0, 0.016]], 0, 0, 0, K.chrome, { seg: 28 }), 0, HALF); g.at(0, 0, 0.018, () => g.loft([[0, -0.016, 0, 0.0095, 0.006], [0, 0.02, 0, 0.0085, 0.006], [0, 0.052, 0, 0.0105, 0.0075], [0, 0.058, 0, 0.006, 0.005]], K.walnutDk, { seg: 18 })); }
export const dialKnob = s => (g) => { g.at(0, 0, 0, () => g.lathe([[0.015, 0], [0.015, 0.008], [0.012, 0.011], [0, 0.011]], 0, 0, 0, K.steel, { seg: 26 }), 0, HALF); g.box(0.014, 0.003, 0.001, 0, -0.0015, 0.0113, K.black, { bev: 0 }); if (s > 0) g.box(0.003, 0.014, 0.001, 0, -0.007, 0.0113, K.black, { bev: 0 }); };
/** Glass jug of hot or cold water. */
export function jug(g) { g.skin((u, v) => { const a = u * Math.PI * 2; const sp = Math.max(0, -Math.sin(a)) ** 8 * 0.02 * v ** 4; const r = 0.05 - 0.008 * Math.sin(v * 3.1); return [(r + sp) * Math.sin(a), 0.17 * v + sp * 0.3, r * Math.cos(a)]; }, 40, 12, C.glass, { two: true }); g.lathe([[0.05, 0.002], [0, 0.002]], 0, 0, 0, C.glass, { seg: 30 }); g.tube([[0.046, 0.15, 0], [0.085, 0.145, 0], [0.09, 0.07, 0], [0.048, 0.035, 0]], 0.006, C.glass, { seg: 10 }); }
export function iceBin(g) { const s = C.tub; const w = 0.26; const d = 0.2; const h = 0.12; g.box(w, 0.004, d, 0, 0, 0, s); for (const a of [-1, 1]) { g.box(w, h, 0.004, 0, 0, a * d / 2, s, { bev: 0.001 }); g.box(0.004, h, d, a * w / 2, 0, 0, s, { bev: 0.001 }); } const r = seeded(3); for (let i = 0; i < 74; i++) g.at((r() - 0.5) * (w - 0.05), 0.06 + r() * 0.04, (r() - 0.5) * (d - 0.05), () => g.box(0.027, 0.025, 0.027, 0, -0.012, 0, C.ice, { bev: 0.005 }), r() * 6, r() * 3, r() * 3); }
export const cubes = (seed = 1, n = 5) => (g) => { const r = seeded(seed); for (let i = 0; i < n; i++) g.at((r() - 0.5) * 0.034, 0.014 + i * 0.0105, (r() - 0.5) * 0.034, () => g.box(0.025, 0.023, 0.025, 0, -0.011, 0, C.ice, { bev: 0.004 }), r() * 6, (r() - 0.5) * 1.6, (r() - 0.5) * 1.6); };
/** Ice scoop: origin = middle of its bowl, mouth towards -X, handle +X. */
export function scoop(g) { g.skin((u, v) => { const a = (u - 0.5) * 3.5; return [-0.05 + v * 0.1, -Math.cos(a) * 0.032 + 0.01, Math.sin(a) * 0.036]; }, 18, 4, K.steel, { two: true }); g.skin((u, v) => { const a = u * Math.PI * 2; return [0.05, Math.cos(a) * 0.034 * v * (Math.cos(a) > 0 ? 0.3 : 1) + 0.01, Math.sin(a) * 0.036 * v]; }, 20, 2, K.steel, { two: true }); g.tube([[0.05, 0, 0], [0.09, 0.012, 0], [0.16, 0.02, 0]], 0.008, K.steel, { seg: 12 }); }
export function domeLid(g) { const r = 0.041; g.lathe([[r + 0.002, -0.005], [r + 0.003, 0.002], [r - 0.004, 0.006], [r - 0.006, 0.009], [0.006, 0.0095]], 0, 0, 0, C.lidc, { seg: 36 }); }
export function straw(g) { g.tube([[0, -0.095, 0], [0.004, 0.03, 0], [0.01, 0.06, 0.002]], 0.0032, surf('#4f6f5a', 0.4), { seg: 10 }); }

// ---------------------------------------------------------------- at the counter
export function payCard(g) { g.box(0.0856, 0.001, 0.054, 0, 0, 0, surf('#2f6f8f', 0.28), { bev: 0.0004 }); g.box(0.0856, 0.0002, 0.013, 0, 0.001, -0.008, surf('#e7c067', 0.35), { bev: 0 }); g.box(0.012, 0.0004, 0.009, -0.026, 0.001, 0.009, surf('#d9b45a', 0.25, 1, MAT.METAL), { bev: 0 }); for (let i = 0; i < 4; i++) g.box(0.012, 0.0002, 0.003, -0.006 + i * 0.0135, 0.001, 0.018, K.paper, { bev: 0 }); }
export function coaster(g) { g.lathe([[0, 0], [0.062, 0], [0.063, 0.002], [0.062, 0.004], [0, 0.004]], 0, 0, 0, K.oak, { seg: 40 }); }
export function discardBin(g) { const w = 0.3; const d = 0.22; const h = 0.2; const s = surf('#8d3b2f', 0.5); g.box(w, 0.006, d, 0, 0, 0, s); for (const a of [-1, 1]) { g.box(w, h, 0.006, 0, 0, a * d / 2, s, { bev: 0.002 }); g.box(0.006, h, d, a * w / 2, 0, 0, s, { bev: 0.002 }); g.box(w + 0.02, 0.01, 0.016, 0, h - 0.008, a * (d / 2 + 0.004), s, { bev: 0.003 }); g.box(0.016, 0.01, d + 0.02, a * (w / 2 + 0.004), h - 0.008, 0, s, { bev: 0.003 }); } }

// ---------------------------------------------------------------- guests
/** The round-bellied body, from the hips up: [x, y above the shoulders, z, rx, rz]. */
export const STOUT = [[0, -0.8, 0, 0.176, 0.135], [0, -0.66, 0.012, 0.196, 0.16], [0, -0.58, 0.03, 0.214, 0.19], [0, -0.46, 0.042, 0.224, 0.206], [0, -0.34, 0.036, 0.22, 0.194], [0, -0.22, 0.022, 0.212, 0.166], [0, -0.12, 0.01, 0.208, 0.138], [0, -0.06, 0.002, 0.206, 0.116], [0, -0.024, -0.003, 0.19, 0.096], [0, 0.002, -0.006, 0.156, 0.084], [0, 0.022, -0.008, 0.112, 0.076], [0, 0.042, -0.01, 0.076, 0.07]];

/**
 * A guest's upper body: origin = between the elbows on the table edge, sitting (or standing) behind it and facing +Z.
 * top = height of the shoulders above the table, reach = how far the hands lie on it, mask = colour of the face mask.
 * stout = a round belly and a full face, parted = wavy hair with a parting, sleeve / cuff / collar = their own colours (else the sweater's).
 */
export function guest(g, { sweater = surf('#7fa394', 0.95, 0, FABRIC), hair = surf('#33241b', 0.5), top = 0.44, back = 0.3, reach = 0.06, spread: wide = 0.12, long = false, mask = surf('#eef0ec', 0.92, 0, FABRIC), hands = C.skin, stout = false, parted = false, sleeve = sweater, cuff = sweater, collar = sweater } = {}) {
  const z = -back; const y = top; const fw = stout ? 1.13 : 1; // how wide the face is
  // body: hips, waist, chest, sloping shoulders, collar
  if (stout) g.loft(STOUT.map(r => [r[0], y + r[1], z + r[2], r[3], r[4]]), sweater, { seg: 44, box: 0.94 });
  else g.loft([[0, y - 0.85, z, 0.16, 0.115], [0, y - 0.4, z, 0.146, 0.11], [0, y - 0.25, z + 0.004, 0.156, 0.114], [0, y - 0.13, z + 0.006, 0.174, 0.114], [0, y - 0.07, z + 0.002, 0.186, 0.102], [0, y - 0.032, z - 0.003, 0.178, 0.086], [0, y - 0.004, z - 0.006, 0.146, 0.074], [0, y + 0.018, z - 0.008, 0.102, 0.066], [0, y + 0.04, z - 0.01, 0.066, 0.06]], sweater, { seg: 40, box: 0.9 });
  if (stout) { // collar, a thick neck and a second chin
    g.loft([[0, y + 0.02, z - 0.009, 0.077, 0.072], [0, y + 0.05, z - 0.006, 0.071, 0.07], [0, y + 0.062, z - 0.005, 0.067, 0.066], [0, y + 0.054, z - 0.005, 0.06, 0.06]], collar, { seg: 32 }); g.loft([[0, y + 0.01, z - 0.008, 0.058, 0.06], [0, y + 0.045, z, 0.061, 0.063], [0, y + 0.056, z + 0.007, 0.068, 0.07], [0, y + 0.071, z + 0.01, 0.0675, 0.07], [0, y + 0.096, z + 0.008, 0.06, 0.062]], C.skin, { seg: 36 });
  } else g.loft([[0, y + 0.018, z - 0.009, 0.066, 0.061], [0, y + 0.05, z - 0.007, 0.0605, 0.0585], [0, y + 0.062, z - 0.006, 0.057, 0.055], [0, y + 0.054, z - 0.006, 0.05, 0.049]], sweater, { seg: 32 }); if (!stout) g.loft([[0, y + 0.01, z - 0.01, 0.047, 0.048], [0, y + 0.08, z - 0.004, 0.045, 0.048], [0, y + 0.12, z, 0.05, 0.058]], C.skin, { seg: 28 });
  // head: chin at h, crown at h + 0.222
  const h = y + (stout ? 0.067 : 0.082); if (stout) g.loft([[0, h - 0.002, z + 0.03, 0.022, 0.026], [0, h + 0.003, z + 0.026, 0.044, 0.046], [0, h + 0.016, z + 0.021, 0.064, 0.062], [0, h + 0.036, z + 0.017, 0.0775, 0.0725], [0, h + 0.06, z + 0.013, 0.0835, 0.081], [0, h + 0.09, z + 0.01, 0.0825, 0.087], [0, h + 0.13, z + 0.007, 0.0808, 0.089], [0, h + 0.17, z + 0.003, 0.0745, 0.085], [0, h + 0.2, z, 0.0555, 0.066], [0, h + 0.218, z, 0.024, 0.03], [0, h + 0.222, z, 0.001, 0.001]], C.skin, { seg: 48 });
  else g.loft([[0, h + 0.002, z + 0.034, 0.018, 0.026], [0, h + 0.008, z + 0.028, 0.036, 0.046], [0, h + 0.026, z + 0.02, 0.054, 0.066], [0, h + 0.055, z + 0.014, 0.0655, 0.08], [0, h + 0.09, z + 0.01, 0.0705, 0.087], [0, h + 0.13, z + 0.007, 0.072, 0.089], [0, h + 0.17, z + 0.003, 0.067, 0.085], [0, h + 0.2, z, 0.05, 0.066], [0, h + 0.218, z, 0.022, 0.03], [0, h + 0.222, z, 0.001, 0.001]], C.skin, { seg: 40 });
  g.loft([[0, h + 0.07, z + 0.097, 0.011, 0.007], [0, h + 0.08, z + 0.1, 0.0125, 0.011], [0, h + 0.1, z + 0.097, 0.0075, 0.009], [0, h + 0.122, z + 0.093, 0.0055, 0.006]], C.skin, { seg: 14 });
  const white = surf('#e9e2d8', 0.25); const iris = surf('#2c1a12', 0.12); const line = surf('#241813', 0.6);
  for (const s of [-1, 1]) {
    g.loft([[s * 0.071 * fw, h + 0.078, z - 0.004, 0.006, 0.01], [s * 0.077 * fw, h + 0.1, z - 0.006, 0.008, 0.017], [s * 0.074 * fw, h + 0.124, z - 0.006, 0.006, 0.013]], C.skin, { seg: 12 });
    g.at(s * 0.0305, h + 0.106, z + (stout ? 0.0885 : 0.0865), () => { pillow(g, 0.028, 0.0125, 0.01, 0, -0.00625, 0, white, { e: 1, nu: 16, nv: 8 }); pillow(g, 0.0118, 0.0118, 0.006, -s * 0.001, -0.006, 0.0032, iris, { e: 1, nu: 14, nv: 8 }); g.tube([[-0.0155, -0.001, 0.0015], [-0.007, 0.0054, 0.0045], [0.004, 0.0064, 0.005], [0.0155, 0.0005, 0.001]], 0.0014, line, { seg: 6 }); g.tube([[-0.016, 0.0185, 0.001], [-0.002, 0.0235, 0.0038], [0.016, 0.0185, -0.001]], 0.0021, hair, { seg: 6 }); }, s * 0.32);
  }
  if (mask) { // a soft mask over nose and chin, its straps round the ears
    g.skin((u, v) => { const a = (u - 0.5) * 2.5; const k = Math.cos(a * 0.62) ** 2; const yy = h - 0.012 + v * (0.072 + 0.034 * Math.exp(-((a / 0.42) ** 2))) + 0.012 * (1 - k); const out = 0.006 + 0.013 * Math.exp(-((a / 0.5) ** 2)) * Math.sin(Math.min(1, v * 1.05 + 0.12) * Math.PI * 0.75) + 0.0011 * Math.sin(v * 22) * k; const low = Math.max(0, 1 - v * 3.2); const rx = 0.0675 - low * 0.02; const rz = 0.083 - low * 0.02; return [Math.sin(a) * (rx + out), yy, z + 0.014 + Math.cos(a) * (rz + out)]; }, 40, 18, mask, { two: true });
    for (const s of [-1, 1]) for (const [q, e] of [[0.06, 0.124], [0.012, 0.082]]) g.tube([[s * 0.0685, h + q, z + 0.036], [s * 0.0755, h + (q + e) / 2, z + 0.014], [s * 0.0775, h + e, z - 0.008]], 0.0011, mask, { seg: 6, steps: 4 });
  } else for (const q of [0, 1]) g.loft([[0, h + 0.04 + q * 0.006, z + 0.084, 0.012, 0.0055], [0, h + 0.045 + q * 0.006, z + 0.0865, 0.02, 0.0065], [0, h + 0.05 + q * 0.006, z + 0.0855, 0.01, 0.005]], C.lip, { seg: 14 });
  // hair: one shell from the crown down; where it ends depends on the direction (fringe, ears, nape)
  const T = h + (parted ? 0.247 : 0.238); const end = (a) => { const f = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); const st = (p, q) => { const t = Math.min(1, Math.max(0, (f - p) / (q - p))); return t * t * (3 - 2 * t); }; const fringe = parted ? h + 0.146 + 0.05 * Math.exp(-(((Math.atan2(Math.sin(a), Math.cos(a)) + 0.46) / 0.3) ** 2)) + 0.003 * Math.sin(a * 13) : h + 0.142 + 0.008 * Math.sin(a * 3 + 1.2) + 0.0015 * Math.sin(a * 31); const side = long ? y - 0.1 : h + 0.092; const nape = long ? y - 0.13 : h + 0.028; return fringe + (side - fringe) * st(0.92, 1.28) + (nape - side) * st(1.9, 2.5); };
  g.skin((u, v) => { const a = u * Math.PI * 2; const B = end(a); const yy = T - (T - B) * v ** 1.7; const c = h + 0.125; const d = (yy - c) / (T - c); let rx = 0.0835; let rz = 0.1; if (d > 0) { const q = Math.sqrt(Math.max(0, 1 - d * d)); rx *= q; rz *= q; } else { const t = Math.min(1, (c - yy) / 0.1); if (long) { const w = Math.min(1, (c - yy) / 0.24); rx += 0.006 * t + 0.008 * w; rz -= 0.012 * w; } else { rx -= 0.016 * t * t; rz -= 0.022 * t * t; } } const r = 1 + (parted ? 0.035 + 0.022 * Math.sin(a * 9 + yy * 60) + 0.012 * Math.sin(a * 19 - yy * 90) : 0) * Math.min(1, v * 3) + (0.012 * Math.sin(a * 41 + Math.sin(yy * 30) * 1.5) + 0.01 * Math.sin(a * 17 + 2)) * Math.min(1, v * 2); return [Math.sin(a) * rx * r * (stout ? 1.09 : 1), yy, z - 0.002 + Math.cos(a) * rz * r - (long && d < 0 ? Math.min(0.03, (c - yy) * 0.12) : 0)]; }, 120, 26, hair, { two: true });
  // arms: round shoulder, elbow on the table, hand
  for (const s of [-1, 1]) {
    const S = [s * (stout ? 0.186 : 0.163), y - 0.088, z]; const E = [s * (stout ? 0.284 : 0.236), 0.045, z + 0.12]; const fat = stout ? 1.06 : 1; const W = [s * wide, 0.038, reach - 0.06]; g.at(...S, () => pillow(g, 0.11 * fat, 0.112 * fat, 0.11 * fat, 0, -0.056 * fat, 0, sleeve, { e: 1, nu: 26, nv: 16 }));
    g.tube([S, [s * (stout ? 0.24 : 0.205), y - 0.15, z + 0.01], [s * (stout ? 0.276 : 0.232), (y + 0.03) / 2, z + 0.05], E], 0.053 * fat, sleeve, { seg: 22, steps: 7 }); g.at(...E, () => pillow(g, 0.108 * fat, 0.108 * fat, 0.108 * fat, 0, -0.054 * fat, 0, sleeve, { e: 1, nu: 22, nv: 14 })); g.tube([E, [(E[0] + W[0]) / 2 + s * 0.008, 0.046, (E[2] + W[2]) / 2], W], stout ? 0.0445 : 0.042, sleeve, { seg: 22, steps: 8 });
    const a = Math.atan2(W[0] - E[0], W[2] - E[2]); g.at(W[0], 0.036, W[2], () => { g.at(0, 0, 0, () => g.loft([[0, -0.03, 0, 0.041, 0.041], [0, -0.022, 0, 0.0455, 0.0455], [0, 0.022, 0, 0.0445, 0.0445], [0, 0.027, 0, 0.04, 0.04], [0, 0.02, 0, 0.034, 0.034]], cuff, { seg: 26 }), 0, HALF); g.at(0, -0.002, 0.034, () => g.at(0, 0, 0, () => hand(g, 0, 0, 0, s, hands, 0.94), HALF), 0, -HALF + 0.1); }, a);
  }
}
export { K, PITCHER, BAR, cup, plate, paperCup, CORD };
