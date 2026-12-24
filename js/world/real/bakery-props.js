// Machines, tables and tools of the bakery behind the café, modelled in code at real size (metres).
// Each builder draws around the origin: floor (or the thing's own foot) at y = 0, worked from its front (+Z).
import { Geo, MAT, surf, seeded } from './geo.js';
import { bsheet } from './bakery-layout.js';
import { M, bench, pan, bowl, stockpot, buildMealProp, smooth } from './meal-props.js';
import { T, person, milkCarton } from './meal-tools.js';
import { pillow } from './cafe-props.js';

export { M, T, bowl, bench };
const { FABRIC, GLOW, CRUST, STEEL, PRINT, VENEER, SHEER, CARTON } = MAT; const PI = Math.PI; const HALF = PI / 2;
export const B = {
  coat: surf('#26241f', 0.36), red: surf('#c5281f', 0.34), body: surf('#cdd5d9', 0.34), bodyDk: surf('#9aa6ad', 0.4), stone: surf('#b9a78f', 0.9), glowA: surf('#a25a26', 0.8, 0, GLOW), glowB: surf('#5e2d12', 0.8, 0, GLOW), lamp: surf('#ffc27a', 0.4, 0.12, GLOW), heat: surf('#ff6a2a', 0.5, 0.02, GLOW),
  flour: surf('#f6f1e6', 0.95), sugar: surf('#ffffff', 0.6, 0, CRUST), cocoa: surf('#5a3320', 0.95, 0, CRUST), batter: surf('#4d2917', 0.24), batterLt: surf('#a9785a', 0.35), butter: surf('#f3d774', 0.4), yolk: surf('#f2a51e', 0.16), eggWhite: surf('#f4eecb', 0.08), shell: surf('#d9a47c', 0.6), shellIn: surf('#f7efe4', 0.5), salt: surf('#ffffff', 0.5),
  cake: surf('#5b341f', 0.86, 0, CRUST), cakeDk: surf('#43230f', 0.86, 0, CRUST), chip: surf('#241109', 0.26), paper: surf('#f7f1e6', 0.8), foil: surf('#d3d8da', 0.28, 1, STEEL), bun: surf('#c98a45', 0.6, 0, CRUST), dough: surf('#f0e2c2', 0.7), crust: surf('#a9672c', 0.62, 0, CRUST),
  apron: surf('#5a3826', 0.95, 0, FABRIC), mitt: surf('#33363a', 0.95, 0, FABRIC), mittDk: surf('#23262a', 0.95, 0, FABRIC), hat: surf('#f8f8f6', 0.95, 0, FABRIC), kraft: surf('#c69a68', 0.85, 0, CARTON), kraftIn: surf('#d8b283', 0.85, 0, CARTON), bag: surf('#5a3220', 0.2), bagTop: surf('#dfe3e4', 0.25),
  wood: surf('#c79058', 0.4, 0, VENEER), woodDk: surf('#a06d3b', 0.42, 0, VENEER), beech: surf('#dcb685', 0.5, 0, VENEER), top: surf('#d8d3c8', 0.22), white: surf('#f3f3f0', 0.3), clear: surf('#eef4f6', 0.05), rubber: surf('#e2572c', 0.5), cream: surf('#efe9dc', 0.35), blind: surf('#f7f2e6', 0.95, 0, SHEER), alu: surf('#e3e6e6', 0.34, 1, STEEL), glass: surf('#dfe8ea', 0.06), mixer: surf('#b9291f', 0.2), sack: surf('#e9ddc4', 0.9, 0, CARTON),
};
const castor = (g, x, z, r = 0.04) => { g.cyl(0.028, 0.03, x, r * 2, z, M.tube, { seg: 12 }); g.at(x - 0.013, r, z, () => g.cyl(r, 0.026, 0, 0, 0, M.rubber, { seg: 18 }), 0, 0, -HALF); };
const upright = (g, fn) => g.at(0, 0, 0, fn, 0, HALF); // lathes turned to face the viewer

// ---------------------------------------------------------------- three-deck oven
/** y = where each deck begins, m0 … m1 = the mouth above that, x0 … x1 = its width, z = the front. The doors hang from the upper edge and are lifted by the red bar. */
export const OVEN = { w: 1.34, d: 0.94, z: 0.47, y: [0.37, 0.77, 1.17], step: 0.4, x0: -0.6, x1: 0.34, m0: 0.09, m1: 0.305, back: -0.36, px: 0.505, deck: 1 };
export const DOOR = { w: 0.955, h: 0.23, bar: [0, -0.205, 0.06] };
/** One door, origin in the middle of its upper edge. */
export function ovenDoor(g) {
  const { w, h } = DOOR; const o = { bev: 0.004, max: 0.4 }; g.box(w, 0.036, 0.034, 0, -0.036, 0.017, M.steelLt, o); g.box(w, 0.05, 0.034, 0, -h, 0.017, M.steelLt, o); for (const s of [-1, 1]) g.box(0.052, h - 0.084, 0.034, s * (w / 2 - 0.026), -h + 0.049, 0.017, M.steelLt, o);
  for (const s of [-1, 1]) g.box(0.026, 0.026, 0.05, s * 0.43, DOOR.bar[1] - 0.013, 0.045, M.black, { bev: 0.005 }); g.rod([-0.46, DOOR.bar[1], DOOR.bar[2]], [0.46, DOOR.bar[1], DOOR.bar[2]], 0.0135, B.red, { seg: 18 });
}
export function doorGlass(s = M.white) { const g = new Geo(); g.patch([-DOOR.w / 2 + 0.05, -DOOR.h + 0.048, 0.02], [DOOR.w - 0.1, 0, 0], [0, DOOR.h - 0.082, 0], s, { max: 9 }); return g; }
export function ovenPanel(g, i, y) { // the switches beside each deck
  const x = OVEN.px; const z = OVEN.z; g.box(0.27, 0.3, 0.012, x, y + 0.05, z + 0.004, M.black, { bev: 0.004 }); g.patch([x - 0.122, y + 0.285, z + 0.0108], [0.244, 0, 0], [0, 0.0397, 0], { c: [0.6, 0.6, 0.6], r: 0.2, m: 1, t: PRINT }, { max: 0.5, rect: bsheet('decks2') });
  for (const s of [-1, 1]) g.at(x + s * 0.062, y + 0.2, z + 0.01, () => upright(g, () => { g.lathe([[0.03, 0], [0.03, 0.005], [0.023, 0.008], [0.021, 0.026], [0, 0.027]], 0, 0, 0, M.dark, { seg: 26 }); g.box(0.004, 0.002, 0.034, 0, 0.0265, 0, M.white, { bev: 0 }); }));
  for (const [k, s] of [M.pilot, B.lamp, M.red].entries()) g.box(0.026, 0.026, 0.008, x - 0.07 + k * 0.07, y + 0.09, z + 0.012, s, { bev: 0.003 });
}
export function deckOven(g, { doors = true } = {}) {
  const { w, d, z, y, step, x0, x1, m0, m1, back } = OVEN; const o = { bev: 0.004, max: 0.4 }; const top = y[2] + step; const cx = (x0 + x1) / 2; const cw = x1 - x0; const zc = z - d / 2;
  for (const a of [-1, 1]) for (const b of [-1, 1]) castor(g, a * (w / 2 - 0.1), zc + b * (d / 2 - 0.1), 0.05); g.box(w, y[0] - 0.15, d, 0, 0.15, zc, M.steel, o); g.box(w - 0.1, 0.12, 0.01, 0, 0.2, z + 0.002, M.steelLt, { bev: 0.003, max: 0.5 });
  g.box(x0 + w / 2, top - y[0], d, (x0 - w / 2) / 2, y[0], zc, M.steel, o); g.box(w / 2 - x1, top - y[0], d, (x1 + w / 2) / 2, y[0], zc, M.steel, o);
  for (const [i, q] of y.entries()) {
    g.box(cw, m0, d, cx, q, zc, M.steel, o); g.box(cw, step - m1, d, cx, q + m1, zc, M.steel, o); const zi = back; const dp = z - 0.03 - zi; const a = q + m0 + 0.001; const h = m1 - m0 - 0.002; const p = { max: 0.35 };
    g.patch([x0, a, z - 0.03], [cw, 0, 0], [0, 0, -dp], B.stone, p); g.patch([x0, a, zi], [cw, 0, 0], [0, h, 0], B.glowA, p); g.patch([x0, a, z - 0.03], [0, 0, -dp], [0, h, 0], B.glowB, p); g.patch([x1, a, zi], [0, 0, dp], [0, h, 0], B.glowB, p); g.patch([x0, a + h, zi], [cw, 0, 0], [0, 0, dp], M.dark, p);
    for (let k = 0; k < 7; k++) g.rod([x0 + 0.05, a + h - 0.022, zi + 0.07 + k * 0.115], [x1 - 0.05, a + h - 0.022, zi + 0.07 + k * 0.115], 0.006, B.heat, { seg: 8 }); g.box(0.05, 0.05, 0.01, x1 - 0.12, a + h - 0.1, zi + 0.006, B.lamp, { bev: 0.004 });
    if (i === OVEN.deck) g.part('work', () => ovenPanel(g, i, q)); else ovenPanel(g, i, q); g.print(0.1, 0.0676, x0 + 0.66, q + m0 / 2 + 0.002, z + 0.0012, bsheet('hot'), 0.4);
    if (doors) { const hang = () => g.at(cx, q + m1, z, () => ovenDoor(g)); if (i === OVEN.deck) g.part('work', hang); else hang(); }
  }
  g.box(w + 0.02, 0.15, d + 0.02, 0, top, zc, M.steelLt, { bev: 0.008, max: 0.4 }); g.print(0.52, 0.0846, -0.3, top + 0.076, z + 0.0112, bsheet('deck'), 0.35); for (let i = 0; i < 9; i++) g.box(0.2, 0.004, 0.003, 0.46, top + 0.036 + i * 0.01, z + 0.0112, M.black, { bev: 0 }); g.cyl(0.075, 0.03, 0.2, top + 0.15, zc - 0.2, M.steelDk, { seg: 28 });
}

// ---------------------------------------------------------------- trays, cups, muffins
export const PAN = { w: 0.58, d: 0.38, h: 0.024 };
/** Black coated baking sheet lying on the origin. */
export const sheetPan = (g, s = B.coat, seg = 56) => { g.at(0, PAN.h, 0, () => pan(g, PAN.w, PAN.d, PAN.h, s, { flange: 0.009, box: 0.16, seg })); g.patch([-PAN.w / 2 + 0.022, 0.0028, PAN.d / 2 - 0.022], [PAN.w - 0.044, 0, 0], [0, 0, 0.044 - PAN.d], s, { max: 0.12 }); };
/** Where the eight cups stand on the sheet. */
export const CUPS = Array.from({ length: 8 }, (_, i) => [-0.2 + (i % 4) * 0.1333, i < 4 ? -0.085 : 0.085]);
export const CUP = { r0: 0.028, r1: 0.04, h: 0.044 };
const pleat = (r0, r1, h, s, n, deep, two = true) => (g) => g.skin((u, v) => { const a = u * 2 * PI; const r = r0 + (r1 - r0) * v; const q = r + Math.sin(a * n) * deep * (0.35 + 0.65 * v); return [Math.sin(a) * q, v * h, Math.cos(a) * q]; }, n * 4, 1, s, { two });
/** Aluminium cup with its paper lining, empty. */
export function foilCup(g) { const { r0, r1, h } = CUP; g.lathe([[0, 0.0006], [r0, 0.0006]].reverse(), 0, 0, 0, B.foil, { seg: 24 }); pleat(r0, r1, h, B.foil, 26, 0.0011)(g); g.at(0, h, 0, () => upright(g, () => {})); g.at(0, h, 0, () => g.at(0, 0, 0, () => g.ring(r1 + 0.0015, 0.0016, 0, 0, 0, B.foil, { seg: 40, side: 6 }), 0, HALF)); g.at(0, 0.0015, 0, () => pleat(r0 - 0.002, r1 - 0.0025, h + 0.002, B.paper, 26, 0.0011)(g)); g.lathe([[r0 - 0.002, 0.003], [0, 0.003]], 0, 0, 0, B.paper, { seg: 24 }); }
/** Pleated paper case with a baked chocolate muffin in it. look: 'good' | 'burnt' | 'flat' */
export function muffin(g, seed = 1, look = 'good', { foil = false } = {}) {
  const { r0, r1, h } = CUP; if (foil) foilCup(g); else { pleat(r0 - 0.001, r1 - 0.001, h, B.paper, 26, 0.0013, false)(g); g.lathe([[0, 0], [r0, 0]], 0, 0, 0, B.paper, { seg: 24 }); }
  const r = seeded(seed * 13 + 5); const ph = Array.from({ length: 7 }, () => r() * 6.28); const s = look === 'burnt' ? surf('#1f130c', 0.9, 0, CRUST) : look === 'flat' ? surf('#7a4a2c', 0.8, 0, CRUST) : B.cake; const up = look === 'flat' ? 0.006 : 0.027; const R = look === 'flat' ? r1 - 0.002 : r1 + 0.0055; const y0 = h - 0.004;
  const bump = (a, b) => { const x = Math.sin(a) * b * 5; const z = Math.cos(a) * b * 5; const crack = Math.abs(Math.sin(x * 1.3 + ph[0] + Math.sin(z * 1.1 + ph[1]) * 1.2)); return 0.0026 * Math.sin(x * 2.1 + ph[2]) * Math.cos(z * 2.3 + ph[3]) + 0.0016 * Math.sin(x * 4.7 + z * 3.9 + ph[4]) - 0.0042 * Math.max(0, 1 - crack * 5) * (1 - b ** 4); };
  const at = (a, b) => { const e = b < 0.82 ? b : 0.82 + (b - 0.82) * 1.0; const rr = R * Math.sin(Math.min(1, e) * HALF) ** 0.92; const yy = y0 + up * Math.cos(Math.min(1, e) * HALF) ** 0.8 + (look === 'flat' ? -0.006 * (1 - b) : bump(a, b)); return [Math.sin(a) * rr, yy, Math.cos(a) * rr]; };
  g.skin((u, v) => at(u * 2 * PI, 1 - v), 44, 16, s); g.lathe([[r1 - 0.004, y0 - 0.004], [R, y0]], 0, 0, 0, s, { seg: 32 });
  if (look !== 'flat') for (let i = 0; i < 9; i++) { const a = r() * 6.28; const b = 0.15 + r() * 0.62; const [x, y, z] = at(a, b); g.at(x, y - 0.0025, z, () => pillow(g, 0.0095, 0.0075, 0.0095, 0, 0, 0, B.chip, { e: 0.8, nu: 10, nv: 6 }), r() * 3, (r() - 0.5) * 0.8); }
}
/** What is in a cup before baking: k = 0 … 1 full. */
export const rawTop = (g) => { g.skin((u, v) => { const a = u * 2 * PI; const b = 1 - v; const w = 0.0016 * Math.sin(b * 16 + a * 1.0) * (1 - b ** 6); return [Math.sin(a) * b, w / 0.036 + 0.05 * (1 - b * b), Math.cos(a) * b]; }, 36, 12, B.batter); };
/** Perforated cooling tray: a rim and a fine grid. */
export function coolTray(g, w = 0.6, d = 0.4) {
  const o = { bev: 0, max: 0.4 }; const y = 0.026; g.at(0, y, 0, () => { for (const s of [-1, 1]) { g.rod([-w / 2, 0, s * d / 2], [w / 2, 0, s * d / 2], 0.0045, B.alu, { seg: 10 }); g.rod([s * w / 2, 0, -d / 2], [s * w / 2, 0, d / 2], 0.0045, B.alu, { seg: 10 }); } });
  for (const s of [-1, 1]) { g.box(w, 0.02, 0.002, 0, 0.005, s * d / 2, B.alu, o); g.box(0.002, 0.02, d, s * w / 2, 0.005, 0, B.alu, o); } const nx = Math.round(w / 0.022); const nz = Math.round(d / 0.022); for (let i = 1; i < nx; i++) g.box(0.0062, 0.0018, d, -w / 2 + w * i / nx, 0.0055, 0, B.alu, o); for (let i = 1; i < nz; i++) g.box(w, 0.0018, 0.0062, 0, 0.0056, -d / 2 + d * i / nz, B.alu, o);
}

// ---------------------------------------------------------------- weighing
/** Digital table scale. lcd = middle of its display, btn = the zero button, top = the plate. */
export const SCALE = { w: 0.28, d: 0.32, top: 0.118, lcd: [0, 0.052, 0.1585], lw: 0.128, lh: 0.046, btn: [0.108, 0.052, 0.159] };
export function scaleBody(g) {
  const { w, d, top } = SCALE; for (const a of [-1, 1]) for (const b of [-1, 1]) g.cyl(0.014, 0.012, a * (w / 2 - 0.035), 0, b * (d / 2 - 0.035), M.rubber, { seg: 14 }); g.box(w, 0.076, d - 0.02, 0, 0.01, 0, B.white, { bev: 0.012, max: 0.3 }); g.box(w - 0.02, 0.06, 0.012, 0, 0.022, d / 2 - 0.01, B.bodyDk, { bev: 0.004 });
  g.box(0.08, 0.02, 0.08, 0, 0.085, 0, M.dark); g.box(w + 0.01, 0.012, d - 0.06, 0, top - 0.013, -0.01, M.steelLt, { bev: 0.005, max: 0.2 }); g.box(SCALE.lw + 0.012, SCALE.lh + 0.01, 0.006, SCALE.lcd[0], SCALE.lcd[1] - SCALE.lh / 2 - 0.005, 0.1545, M.black, { bev: 0.002 }); g.box(0.034, 0.028, 0.006, SCALE.btn[0], SCALE.btn[1] - 0.014, 0.156, M.blue, { bev: 0.003 }); g.box(0.034, 0.028, 0.006, -SCALE.btn[0], SCALE.btn[1] - 0.014, 0.156, M.grey, { bev: 0.003 });
}
export const JAR = { r: 0.062, h: 0.15 };
/** Storage jar with its label; `fill` = the surface of what is inside, open = without its lid. */
export function jar(g, name, inside, { open = false, k = 0.82, r = JAR.r, h = JAR.h } = {}) {
  g.lathe([[0, 0], [r - 0.006, 0], [r, 0.008], [r, h * 0.9], [r - 0.006, h], [r - 0.0095, h], [r - 0.004, h * 0.88], [r - 0.004, 0.01], [0, 0.009]], 0, 0, 0, B.cream, { seg: 40 }); g.skin((u, v) => { const a = u * 2 * PI; const b = (1 - v) * (r - 0.0045); return [Math.sin(a) * b, h * k + 0.012 * (1 - (b / r) ** 2) + 0.002 * Math.sin(a * 5 + b * 90), Math.cos(a) * b]; }, 30, 7, inside);
  if (!open) { g.lathe([[r + 0.002, h - 0.012], [r + 0.002, h + 0.008], [r - 0.006, h + 0.014], [0, h + 0.015]], 0, 0, 0, B.beech, { seg: 40 }); g.lathe([[0.012, h + 0.014], [0.016, h + 0.028], [0.01, h + 0.034], [0, h + 0.034]], 0, 0, 0, B.beech, { seg: 20 }); }
  const R = bsheet(name); const s = { c: [0.6, 0.58, 0.52], r: 0.45, m: 0, t: PRINT }; const b = g.count; const n = 12; const arc = 1.55; const lh = r * arc * 160 / 196; for (let j = 0; j < 2; j++) for (let i = 0; i <= n; i++) { const a = (i / n - 0.5) * arc; g.vert(Math.sin(a) * (r + 0.0006), h * 0.44 - lh / 2 + j * lh, Math.cos(a) * (r + 0.0006), Math.sin(a), 0, Math.cos(a), R[0] + (R[2] - R[0]) * i / n, j ? R[3] : R[1], s); } for (let i = 0; i < n; i++) g.idx.push(b + i, b + i + 1, b + n + 2 + i, b + i, b + n + 2 + i, b + n + 1 + i);
}
/** Flour scoop: its load lies at the origin, the handle comes back along +Z. */
export function scoop(g) {
  g.skin((u, v) => { const a = (u - 0.5) * PI * 1.02; const z = 0.05 - v * (0.135 - 0.062 * Math.abs(Math.sin(a)) ** 2.2); const r = 0.036 - 0.004 * v; return [Math.sin(a) * r, 0.004 - Math.cos(a) * r, z]; }, 26, 10, M.bright, { two: true });
  g.at(0, 0.004, 0.05, () => g.at(0, 0, 0, () => g.lathe([[0.036, 0], [0.03, 0.006], [0.008, 0.009], [0, 0.009]], 0, 0, 0, M.bright, { seg: 24 }), 0, HALF)); g.rod([0, 0.0, 0.056], [0, 0.012, 0.165], 0.009, M.bright, { seg: 14 });
}
/** Powder lying in the scoop, size 1 = full. */
export const load = s => (g) => g.skin((u, v) => { const a = u * 2 * PI; const b = v; return [Math.sin(a) * 0.031 * (1 - b), -0.004 + 0.02 * Math.sin(b * HALF) + 0.0015 * Math.sin(a * 5 + b * 7), -0.012 + Math.cos(a) * 0.054 * (1 - b)]; }, 28, 8, s);
/** Heap of powder with radius 1 and height 1. */
export const mound = (s, seed = 2) => (g) => { const r = seeded(seed); const p = [r() * 6, r() * 6, r() * 6]; g.skin((u, v) => { const a = u * 2 * PI; const b = 1 - v; const q = b * (1 + 0.05 * Math.sin(a * 3 + p[0]) + 0.03 * Math.sin(a * 7 + p[1])); return [Math.sin(a) * q, Math.max(0, (1 - b ** 1.7) + 0.05 * Math.sin(a * 5 + b * 9 + p[2]) * b * (1 - b) * 3), Math.cos(a) * q]; }, 40, 12, s); };
export const spoonful = s => g => g.skin((u, v) => { const a = u * 2 * PI; return [Math.sin(a) * 0.016 * (1 - v), 0.012 * Math.sin(v * HALF), Math.cos(a) * 0.022 * (1 - v)]; }, 18, 5, s);

// ---------------------------------------------------------------- mixing bowl, sieve, hand tools
/** The big steel bowl on the table. */
export const BOWL = { r: 0.165, h: 0.115 };
export const bigBowl = g => bowl(g, BOWL.r, BOWL.h, M.steelLt);
export const SIEVE = { r: 0.105, h: 0.062 };
export function sieve(g) {
  const { r, h } = SIEVE; g.lathe([[r, 0.004], [r, h], [r + 0.003, h + 0.002], [r + 0.003, h - 0.004], [r - 0.0015, h - 0.004], [r - 0.0015, 0.004]], 0, 0, 0, M.bright, { seg: 56 }); const o = { bev: 0, max: 0.5 }; const n = 34; for (let i = 1; i < n; i++) { const q = -r + 2 * r * i / n; const l = 2 * Math.sqrt(Math.max(0, r * r - q * q)); g.box(l, 0.0009, 0.0011, 0, 0.005, q, M.steelDk, o); g.box(0.0011, 0.0009, l, q, 0.0052, 0, M.steelDk, o); }
}
export function whisk(g) { for (let i = 0; i < 6; i++) g.at(0, 0, 0, () => g.tube([[0.006, 0.13, 0], [0.03, 0.07, 0], [0.026, 0.02, 0], [0, 0.002, 0], [-0.026, 0.02, 0], [-0.03, 0.07, 0], [-0.006, 0.13, 0]], 0.0011, M.bright, { seg: 6, steps: 5 }), i * PI / 6); g.lathe([[0.009, 0.125], [0.012, 0.14], [0.011, 0.26], [0.007, 0.272], [0, 0.274]], 0, 0, 0, M.bright, { seg: 18 }); }
/** Silicone spatula: the blade's end at the origin, the handle up. */
export function spatula(g, s = B.rubber) { g.loft([[0, 0, 0, 0.022, 0.003], [0, 0.01, 0, 0.03, 0.0045], [0, 0.07, 0, 0.03, 0.006], [0, 0.092, 0, 0.012, 0.007], [0, 0.1, 0, 0.009, 0.007]], s, { seg: 26, box: 0.6 }); g.rod([0, 0.095, 0], [0, 0.29, 0], 0.0075, B.beech, { seg: 16 }); }
export function egg(g, k = 1) { g.lathe([[0, 0], [0.011, 0.002], [0.0195, 0.012], [0.0215, 0.024], [0.0175, 0.042], [0.009, 0.053], [0, 0.0555]].map(([a, b]) => [a * k, b * k]), 0, 0, 0, B.shell, { seg: 28, sharp: false }); }
export function eggHalf(g, top) { const r = seeded(top ? 5 : 9); const jag = Array.from({ length: 24 }, () => 0.024 + (r() - 0.5) * 0.007); g.skin((u, v) => { const i = (u * 24) % 24; const a = u * 2 * PI; const e = jag[Math.floor(i) % 24] + (jag[(Math.floor(i) + 1) % 24] - jag[Math.floor(i) % 24]) * (i % 1); const y = e * v; const q = Math.sqrt(Math.max(0, 1 - (1 - y / 0.0245) ** 2)); return [Math.sin(a) * 0.0213 * q, y, Math.cos(a) * 0.0213 * q]; }, 48, 7, B.shell); g.skin((u, v) => { const i = ((1 - u) * 24) % 24; const a = (1 - u) * 2 * PI; const e = jag[Math.floor(i) % 24] + (jag[(Math.floor(i) + 1) % 24] - jag[Math.floor(i) % 24]) * (i % 1); const y = e * v + 0.0006; const q = Math.sqrt(Math.max(0, 1 - (1 - Math.min(y, 0.0245) / 0.0245) ** 2)); return [Math.sin(a) * 0.0205 * q, y, Math.cos(a) * 0.0205 * q]; }, 48, 7, B.shellIn); }
export function yolk(g) { g.skin((u, v) => { const a = u * 2 * PI; const b = 1 - v; const w = 1 + 0.12 * Math.sin(a * 3 + 1); return [Math.sin(a) * 0.042 * b * w, 0.0035 * Math.sqrt(1 - b * b * 0.98), Math.cos(a) * 0.038 * b * w]; }, 30, 6, B.eggWhite); g.at(0.004, 0.0015, 0, () => g.skin((u, v) => { const a = u * 2 * PI; const b = v * HALF; return [Math.sin(a) * 0.017 * Math.cos(b), 0.011 * Math.sin(b), Math.cos(a) * 0.017 * Math.cos(b)]; }, 26, 8, B.yolk)); }
export const eggBasket = (n = 5) => (g) => { bowl(g, 0.085, 0.05, B.white); for (let i = 0; i < n; i++) { const a = i * 1.257 + 0.3; const q = i < 4 ? 0.036 : 0; g.at(Math.sin(a) * q, i < 4 ? 0.018 : 0.044, Math.cos(a) * q, () => egg(g), a, HALF * 0.86, 0.3); } };
export function butterDish(g) { g.box(0.15, 0.008, 0.1, 0, 0, 0, B.white, { bev: 0.003 }); }
export function butter(g) { g.box(0.09, 0.036, 0.055, 0, 0, 0, B.butter, { bev: 0.005 }); }
/** Glass measuring cup; milk = how full. */
export const MILK = { r: 0.042, h: 0.1 };
export function measureCup(g) { const { r, h } = MILK; g.lathe([[0, 0.004], [r - 0.004, 0.004], [r, 0.01], [r + 0.003, h], [r + 0.001, h + 0.002], [r - 0.002, h], [r - 0.004, 0.012]], 0, 0, 0, B.glass, { seg: 36, sharp: false }); }
export function cupHandle(g) { const { r, h } = MILK; g.tube([[r + 0.001, h * 0.84, 0], [r + 0.036, h * 0.82, 0], [r + 0.038, h * 0.3, 0], [r, h * 0.24, 0]], 0.0052, B.white, { seg: 10 }); for (let i = 1; i < 4; i++) g.box(0.018, 0.0012, 0.0006, 0, h * 0.2 * i + 0.012, r + 0.0022, M.red, { bev: 0 }); }
export const saltPot = (g) => { g.lathe([[0, 0], [0.03, 0], [0.034, 0.01], [0.034, 0.04], [0.028, 0.044], [0.026, 0.04], [0.027, 0.012], [0, 0.01]], 0, 0, 0, B.white, { seg: 30 }); g.at(0, 0.024, 0, () => { g.skin((u, v) => { const a = u * 2 * PI; const b = (1 - v) * 0.0268; return [Math.sin(a) * b, 0.006 * (1 - (b / 0.027) ** 2), Math.cos(a) * b]; }, 22, 5, B.salt); }); g.print(0.04, 0.0348, 0, 0.022, 0.0345, bsheet('salt'), 0.45); };

/** Piping bag full of batter: its open tip at the origin, the twisted end up. squeezed 0 … 1 */
export const pipingBag = (k = 0) => (g) => { const f = 1 - 0.55 * k; g.skin((u, v) => { const a = u * 2 * PI; const p = [[0, 0.0055], [0.02, 0.009], [0.07, 0.024], [0.13, 0.042 * f], [0.18, 0.047 * f], [0.21, 0.034 * f], [0.228, 0.013]]; const y = v * 0.228; let i = 1; while (i < p.length - 1 && y > p[i][0]) i++; const [c, d] = [p[i - 1], p[i]]; const t = (y - c[0]) / (d[0] - c[0]); const r = c[1] + (d[1] - c[1]) * (t * t * (3 - 2 * t)); const w = r * (1 + 0.035 * Math.sin(a * 4 + y * 22) * v); return [Math.sin(a) * w, y, Math.cos(a) * w]; }, 40, 24, B.bag); g.skin((u, v) => { const a = u * 2 * PI + v * 3.2; const y = 0.226 + v * 0.085; const r = 0.012 + 0.02 * v * v + 0.004 * Math.sin(u * 2 * PI * 5) * v; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, 40, 10, B.bagTop, { two: true }); g.lathe([[0.0062, 0], [0.0098, 0.018]], 0, 0, 0, M.bright, { seg: 18 }); };

// ---------------------------------------------------------------- floor mixer
/** bowl = the middle of its foot, rim = how high it goes, hub = where the beater hangs; start / stop / guard lever / bowl lift. */
export const MIX = { x: 0, z: 0.12, bowl: 0.44, r: 0.19, h: 0.3, rim: 0.74, hub: 0.9, start: [-0.075, 1.075, 0.322], stop: [0.075, 1.075, 0.322], lift: [0.2, 0.8, -0.12], cage: 0.93 };
const MIXBOWL = [[0, 0], [0.095, 0.003], [0.15, 0.04], [0.183, 0.12], [0.19, 0.3], [0.198, 0.302], [0.198, 0.307], [0.187, 0.306], [0.178, 0.122], [0.146, 0.045], [0.092, 0.01], [0, 0.008]];
export const bowlR = (y) => { const p = [[0.008, 0], [0.01, 0.092], [0.045, 0.146], [0.122, 0.178], [0.306, 0.187]]; for (let i = 1; i < p.length; i++) if (y <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (y - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return 0.187; };
export function mixBowl(g) { g.lathe(MIXBOWL, 0, 0, 0, M.steelLt, { seg: 60, sharp: false }); for (const s of [-1, 1]) { g.box(0.05, 0.03, 0.05, s * 0.2, 0.2, 0, M.steel, { bev: 0.004 }); g.at(s * 0.205, 0.16, 0.06, () => g.tube([[0, 0, 0], [s * 0.03, -0.01, 0.01], [s * 0.03, -0.01, 0.06], [0, 0, 0.07]], 0.006, M.bright, { seg: 8 })); } }
export function beater(g) { // flat beater: origin at its lower end
  const q = 0.012; const s = B.alu; for (const a of [-1, 1]) g.tube([[0, 0.004, 0], [a * 0.05, 0.006, 0], [a * 0.095, 0.05, 0], [a * 0.108, 0.13, 0], [a * 0.085, 0.215, 0], [a * 0.03, 0.262, 0], [0, 0.272, 0]], q * 0.8, s, { seg: 10, steps: 6 }); g.rod([0, 0.004, 0], [0, 0.3, 0], q, s, { seg: 14 }); for (const [y, w] of [[0.07, 0.098], [0.14, 0.106], [0.21, 0.084]]) g.rod([-w, y + 0.012, 0], [w, y - 0.012, 0], q * 0.62, s, { seg: 10 }); g.cyl(0.022, 0.09, 0, 0.29, 0, s, { seg: 22 });
}
/** The front half of the wire guard, turning about the axis of the bowl. */
export function cage(g, from = -1.95, to = 1.95) { const y0 = 0; const y1 = MIX.cage - MIX.rim - 0.012; const n = 19; const at = (a, y, r) => [Math.sin(a) * r, y, Math.cos(a) * r]; const arc = (y, r, q) => { const p = []; for (let i = 0; i <= 26; i++) p.push(at(from + (to - from) * i / 26, y, r)); g.tube(p, q, M.bright, { seg: 8, steps: 1 }); }; arc(y0 + 0.006, 0.2, 0.0055); arc(y0 + 0.07, 0.2, 0.0035); arc(y1, 0.125, 0.0055); for (let i = 0; i <= n; i++) { const a = from + (to - from) * i / n; g.tube([at(a, y0 + 0.006, 0.2), at(a, y0 + 0.07, 0.2), at(a, y0 + 0.13, 0.17), at(a, y1, 0.125)], 0.0028, M.bright, { seg: 6, steps: 4 }); } }
export function floorMixer(g) {
  const { z, bowl: by, start, stop, lift } = MIX; g.loft([[0, 0, 0.02, 0.24, 0.31], [0, 0.02, 0.02, 0.245, 0.315], [0, 0.06, 0.02, 0.235, 0.305], [0, 0.085, 0, 0.17, 0.25], [0, 0.1, -0.1, 0.12, 0.13]], B.body, { seg: 40, box: 0.45 }); for (const a of [-1, 1]) for (const b of [-0.2, 0.25]) g.cyl(0.03, 0.012, a * 0.18, 0, b, M.rubber, { seg: 14 });
  g.loft([[0, 0.05, -0.2, 0.13, 0.11], [0, 0.3, -0.21, 0.115, 0.095], [0, 0.7, -0.21, 0.115, 0.095], [0, 0.94, -0.2, 0.14, 0.12], [0, 1.0, -0.18, 0.15, 0.13]], B.body, { seg: 40, box: 0.5 }); g.loft([[0, 0.95, 0.0, 0.1, 0.24], [0, 0.965, 0.0, 0.155, 0.3], [0, 1.02, 0.0, 0.172, 0.318], [0, 1.13, 0.0, 0.172, 0.318], [0, 1.22, -0.02, 0.15, 0.28], [0, 1.255, -0.04, 0.09, 0.18], [0, 1.262, -0.05, 0.001, 0.001]], B.body, { seg: 48, box: 0.42 });
  g.box(0.3, 0.1, 0.012, 0, 1.03, 0.315, B.bodyDk, { bev: 0.004 }); g.print(0.13, 0.0693, 0, 1.077, 0.3216, bsheet('mix'), 0.4); for (const [p, s] of [[start, surf('#2fa35a', 0.3)], [stop, M.red]]) g.at(p[0] * 1.5, p[1], 0.3205, () => upright(g, () => { g.lathe([[0.024, 0], [0.024, 0.005], [0.018, 0.007], [0.018, 0.014], [0, 0.015]], 0, 0, 0, s, { seg: 26 }); g.lathe([[0.026, 0], [0.026, 0.003], [0.023, 0.004]], 0, 0, 0, M.bright, { seg: 26 }); }));
  g.cyl(0.085, 0.045, 0, 0.915, z, B.bodyDk, { seg: 34 }); g.cyl(0.03, 0.06, 0, 0.875, z, M.bright, { seg: 22 }); for (const a of [-1, 1]) { g.tube([[a * 0.1, 0.62, -0.18], [a * 0.21, 0.63, -0.1], [a * 0.225, 0.63, z], [a * 0.225, 0.63, z + 0.03]], 0.018, B.bodyDk, { seg: 12 }); g.cyl(0.012, 0.06, a * 0.225, 0.62, z + 0.02, M.bright, { seg: 12 }); }
  g.at(lift[0] - 0.08, lift[1], lift[2] - 0.06, () => g.cyl(0.035, 0.05, 0, 0, 0, B.bodyDk, { seg: 22 }), 0, 0, -HALF); g.at(0.165, 1.08, -0.05, () => g.cyl(0.03, 0.03, 0, 0, 0, B.bodyDk, { seg: 22 }), 0, 0, -HALF); g.rod([0.2, 1.08, -0.05], [0.215, 1.16, 0.02], 0.008, M.bright, { seg: 10 }); g.at(0.217, 1.168, 0.027, () => pillow(g, 0.034, 0.034, 0.034, 0, -0.017, 0, M.black, { e: 1, nu: 18, nv: 10 }));
  g.at(0, MIX.rim, z, () => cage(g, 1.95, 2 * PI - 1.95)); g.print(0.13, 0.0867, 0, 0.82, 0.001 - 0.1, bsheet('nohand'), 0.4);
  g.part('work', () => { g.at(0, by, z, () => { mixBowl(g); g.at(0, 0.08, 0, () => { const r = bowlR(0.08) - 0.002; g.at(0, 0, 0, () => g.skin((u, v) => { const a = u * 2 * PI; const b = (1 - v) * r; return [Math.sin(a) * b, 0.012 * Math.sin(b * 40), Math.cos(a) * b]; }, 30, 8, B.batter)); }); }); g.at(0, 0.5, z, () => beater(g)); g.at(0, MIX.rim, z, () => cage(g)); liftLever(g, 0); });
}
/** Lever that raises the bowl: 0 = down, 1 = up. */
export function liftLever(g, k = 0) { const [x, y, z] = MIX.lift; const a = -0.5 + k * 1.2; const e = [x - 0.03 + 0.05, y + Math.sin(a) * 0.17, z - 0.06 + Math.cos(a) * 0.17]; g.rod([x - 0.035, y, z - 0.06], e, 0.009, M.bright, { seg: 12 }); g.at(...e, () => pillow(g, 0.044, 0.044, 0.044, 0, -0.022, 0, M.black, { e: 1, nu: 20, nv: 12 })); }

/** Bench brush (bristles down) and the small dustpan that goes with it. */
export function benchBrush(g) { g.box(0.2, 0.022, 0.045, 0, 0.032, 0, B.beech, { bev: 0.006 }); for (let i = 0; i < 26; i++) for (const z of [-0.012, 0, 0.012]) g.box(0.0058, 0.034, 0.008, -0.094 + i * 0.0075, 0, z, B.cream, { bev: 0 }); g.loft([[0.1, 0.034, 0, 0.001, 0.001], [0.1, 0.034, 0, 0.001, 0.001]], B.beech, { seg: 6 }); g.at(0.1, 0.043, 0, () => g.lathe([[0.012, 0], [0.009, 0.02], [0.013, 0.07], [0.01, 0.11], [0, 0.115]], 0, 0, 0, B.beech, { seg: 18, sharp: false }), 0, 0, -HALF); }
export function dustPan(g) { const s = surf('#8fb7c9', 0.4); g.box(0.24, 0.004, 0.2, 0, 0, 0, s, { bev: 0.001 }); for (const a of [-1, 1]) g.box(0.004, 0.05, 0.2, a * 0.12, 0, 0, s, { bev: 0.001 }); g.box(0.24, 0.05, 0.004, 0, 0, 0.1, s, { bev: 0.001 }); g.rod([0, 0.04, 0.1], [0, 0.07, 0.22], 0.012, s, { seg: 14 }); }

// ---------------------------------------------------------------- packing
/** Kraft tray for two muffins, without its lid. */
export const BOX = { w: 0.176, d: 0.098, h: 0.052 };
export function kraftBox(g) { const { w, d, h } = BOX; const t = 0.0016; const k = 0.008; g.box(w - 2 * k, t, d - 2 * k, 0, 0, 0, B.kraft, { bev: 0 }); g.patch([-w / 2 + k, t, d / 2 - k], [w - 2 * k, 0, 0], [0, 0, -d + 2 * k], B.kraftIn, { max: 0.3 }); const side = (a, b, L0, L1, turn) => g.at(0, 0, 0, () => { for (const [z0, z1, s, f] of [[b - k, b, B.kraft, 1], [b - k - t, b - t, B.kraftIn, -1]]) { const n = g.count; const N = [0, -0.15, f]; const q = Math.hypot(...N); const v = (x, y, z, uu, vv) => g.vert(x, y, z, 0, N[1] / q * f, N[2] / q, uu, vv, s); v(-L0, 0, z0, 0, 0); v(L0, 0, z0, L0 * 2, 0); v(L1, h, z1, L0 * 2, h); v(-L1, h, z1, 0, h); if (f > 0) g.idx.push(n, n + 1, n + 2, n, n + 2, n + 3); else g.idx.push(n, n + 2, n + 1, n, n + 3, n + 2); } g.box(L1 * 2, t, 0.004, 0, h - t, b - 0.001, B.kraft, { bev: 0 }); }, turn); side(0, d / 2, w / 2 - k, w / 2, 0); side(0, d / 2, w / 2 - k, w / 2, PI); side(0, w / 2, d / 2 - k, d / 2, HALF); side(0, w / 2, d / 2 - k, d / 2, -HALF); }
/** Clear domed lid that sits on the kraft tray; for view.mesh with alpha. */
export function boxLid(g) { const { w, d, h } = BOX; g.at(0, h, 0, () => g.loft([[0, -0.004, 0, w / 2 + 0.002, d / 2 + 0.002], [0, 0.002, 0, w / 2 + 0.002, d / 2 + 0.002], [0, 0.028, 0, w / 2 - 0.006, d / 2 - 0.006], [0, 0.036, 0, w / 2 - 0.014, d / 2 - 0.014], [0, 0.036, 0, 0.001, 0.001]], B.clear, { seg: 48, box: 0.22 })); }
export const LABEL = [0.075, 0.05]; export const boxLabel = g => g.print(LABEL[0], LABEL[1], 0, 0, 0, bsheet('label'), 0.45);
export function boxPile(g, n = 6) { for (let i = 0; i < n; i++) g.at(0, i * 0.009, 0, () => kraftBox(g), i * 0.02); }

// ---------------------------------------------------------------- clothes
/** Tall pleated hat: its band's lower edge at y = 0. */
export function chefHat(g) { g.lathe([[0.09, 0], [0.092, 0.05], [0.0915, 0.052]].map(([a, b]) => [a, b]), 0, 0, 0, B.hat, { seg: 44 }); g.skin((u, v) => { const a = u * 2 * PI; const y = 0.05 + v * 0.17; const r = 0.09 + 0.028 * smooth(0, 0.75, v) + 0.0035 * Math.sin(a * 22) * (0.4 + 0.6 * v); const e = v > 0.9 ? Math.cos((v - 0.9) / 0.1 * HALF) : 1; return [Math.sin(a) * r * (0.35 + 0.65 * e), y + (v > 0.9 ? 0.006 * (v - 0.9) * 10 : 0), Math.cos(a) * r * 1.06 * (0.35 + 0.65 * e)]; }, 132, 16, B.hat); g.skin((u, v) => { const a = u * 2 * PI; const r = (1 - v) * 0.044; return [Math.sin(a) * r, 0.2255 - 0.01 * v + 0.002 * Math.sin(a * 7), Math.cos(a) * r]; }, 40, 4, B.hat); }
/** Brown bib apron hanging from its neck loop at the origin. */
export function bakerApron(g) { const s = B.apron; g.tube([[-0.085, -0.11, 0.004], [-0.06, 0, -0.01], [0, 0.045, -0.03], [0.06, 0, -0.01], [0.085, -0.11, 0.004]], 0.005, s, { seg: 8 }); g.skin((u, v) => { const a = u * 2 - 1; const w = v < 0.3 ? 0.1 + 0.05 * v / 0.3 : 0.15 + 0.1 * smooth(0.3, 0.4, v) + 0.02 * v; return [a * w, -0.1 - v * 0.82, 0.014 * (1 - a * a) + 0.007 * Math.sin(a * 6 + v * 3) * v + 0.012 * v]; }, 40, 22, s, { two: true }); for (const q of [-1, 1]) g.tube([[q * 0.25, -0.42, 0.004], [q * 0.29, -0.5, -0.01], [q * 0.27, -0.66, 0.0]], 0.0045, s, { seg: 6 }); g.box(0.2, 0.006, 0.004, 0, -0.62, 0.03, surf('#8a5c40', 0.9, 0, FABRIC), { bev: 0.001 }); }
export function faceMask(g) { g.skin((u, v) => { const a = u * 2 - 1; const b = v * 2 - 1; return [a * 0.085, b * 0.042, 0.03 * (1 - a * a) + 0.003 * Math.sin(b * 12) * (1 - a * a)]; }, 18, 12, B.hat, { two: true }); for (const s of [-1, 1]) g.tube([[s * 0.085, 0.036, 0], [s * 0.125, 0.02, -0.012], [s * 0.125, -0.02, -0.012], [s * 0.085, -0.036, 0]], 0.0016, B.hat, { seg: 6 }); }
/** A baker: white coat, and hat, apron and mask as asked. Feet on the floor, facing +Z, the body 0.3 m behind the origin. */
export function baker(g, { hat = true, apron = true, mask = true, gloves = false, hair, k = 1, long = false } = {}) {
  person(g, { sweater: T.gown, gown: false, cap: false, mask: mask ? B.hat : null, gloves, hair, k, long }); if (hat) g.at(0, 1.655 * k, -0.302, () => chefHat(g)); if (apron) g.at(0, 1.44 * k, -0.148, () => { const n = g.count; bakerApron(g); void n; });
}
/** Changes the colour of everything drawn by fn in one colour to another. */
export function recolour(g, from, to, fn) { const b = g.count; fn(g); for (let i = b; i < g.count; i++) if ([0, 1, 2].every(q => Math.abs(g.c[i * 3 + q] - from.c[q]) < 1e-4)) { for (let q = 0; q < 3; q++) g.c[i * 3 + q] = to.c[q]; } }
/** Three hooks on a board with apron, hat and mask. */
export const RAIL = { at: [1.02, 0, -0.25], apron: [-0.26, 1.68, 0.075], hat: [0.07, 1.545, 0.115], mask: [0.34, 1.63, 0.07] }; // beside the wash basin
export function coatRail(g) { g.box(0.86, 0.07, 0.022, 0, 1.66, 0.011, B.wood, { bev: 0.005, max: 0.4 }); for (const x of [-0.26, 0.07, 0.34]) { g.at(x, 1.685, 0.02, () => { g.rod([0, 0, 0], [0, 0.012, 0.06], 0.007, M.bright, { seg: 12 }); g.at(0, 0.013, 0.062, () => pillow(g, 0.02, 0.02, 0.02, 0, -0.01, 0, M.bright, { e: 1, nu: 14, nv: 8 })); }); } }

// ---------------------------------------------------------------- furniture and fittings
export const TABLE_H = 0.86;
/** Steel rack on wheels with baking sheets; what = what lies on some of them. */
export function trayRack(g, { h = 1.72, n = 13, fill = [] } = {}) {
  const w = 0.47; const d = 0.62; for (const a of [-1, 1]) for (const b of [-1, 1]) { castor(g, a * (w / 2 - 0.02), b * (d / 2 - 0.03), 0.045); g.box(0.026, h - 0.1, 0.026, a * (w / 2 - 0.013), 0.1, b * (d / 2 - 0.013), M.tube, { bev: 0.003, max: 0.6 }); } for (const y of [0.11, h - 0.026]) for (const b of [-1, 1]) g.box(w, 0.026, 0.026, 0, y, b * (d / 2 - 0.013), M.tube, { bev: 0.003 });
  for (let i = 0; i < n; i++) { const y = 0.2 + i * (h - 0.32) / n; for (const a of [-1, 1]) g.box(0.03, 0.004, d - 0.03, a * (w / 2 - 0.03), y, 0, M.tube, { bev: 0, max: 0.6 }); if (i % 5 === 3) continue; g.at(0, y + 0.004, 0.0, () => { sheetPan(g, B.coat, 28); if (fill.includes(i)) buns(g, i); }, HALF); }
}
export function buns(g, seed = 1, s = B.bun) { const r = seeded(seed); for (let i = 0; i < 12; i++) g.at(-0.2 + (i % 4) * 0.133, 0.004, -0.11 + Math.floor(i / 4) * 0.11, () => pillow(g, 0.085, 0.052, 0.08, 0, 0, 0, s, { e: 0.95, f: 0.8, nu: 16, nv: 7 }), r() * 3); }
export function loaf(g, s = B.crust) { for (let i = 0; i < 3; i++) pillow(g, 0.1, 0.12, 0.11, -0.075 + i * 0.075, 0, 0, s, { e: 0.6, f: 0.55, nu: 24, nv: 12 }); g.box(0.225, 0.07, 0.1, 0, 0, 0, B.bun, { bev: 0.012 }); }
/** Proofer: steel cabinet with a glass door, warm inside. The pane is given separately. */
export const PROOF = { w: 0.64, d: 0.72, h: 1.82 };
export function proofer(g) {
  const { w, d, h } = PROOF; const o = { bev: 0.005, max: 0.45 }; const t = 0.035; const z = d / 2; for (const a of [-1, 1]) for (const b of [-1, 1]) castor(g, a * (w / 2 - 0.07), b * (d / 2 - 0.08)); for (const a of [-1, 1]) g.box(t, h - 0.1, d - 0.05, a * (w / 2 - t / 2), 0.1, -0.025, M.steel, o); g.box(w, 0.1, d - 0.05, 0, 0.1, -0.025, M.steel, o); g.box(w, 0.2, d - 0.05, 0, h - 0.2, -0.025, M.steel, o); g.box(w - 2 * t, h - 0.4, 0.02, 0, 0.2, -d / 2 + 0.012, M.steelIn, o);
  const y0 = 0.2; const y1 = h - 0.21; for (const a of [-1, 1]) g.box(0.05, y1 - y0, 0.045, a * (w / 2 - 0.03), y0, z - 0.024, M.steelLt, o); for (const y of [y0, y1 - 0.05]) g.box(w - 0.11, 0.05, 0.045, 0, y, z - 0.024, M.steelLt, o); g.box(0.022, 0.26, 0.03, -w / 2 + 0.03, 0.98, z + 0.014, M.black, { bev: 0.006 });
  g.box(w - 0.02, 0.17, 0.014, 0, h - 0.19, z - 0.043, B.bodyDk, { bev: 0.003 }); g.patch([-0.15, h - 0.18, z - 0.0355], [0.3, 0, 0], [0, 0.15, 0], { c: [0.6, 0.6, 0.6], r: 0.25, m: 0.6, t: PRINT }, { max: 0.5, rect: bsheet('proof') }); for (const a of [-1, 1]) g.at(a * 0.225, h - 0.105, z - 0.036, () => upright(g, () => { g.lathe([[0.034, 0], [0.034, 0.006], [0.026, 0.01], [0.024, 0.03], [0, 0.031]], 0, 0, 0, M.dark, { seg: 28 }); g.box(0.005, 0.002, 0.04, 0, 0.0305, 0, M.white, { bev: 0 }); }));
  for (let i = 0; i < 10; i++) { const y = 0.3 + i * 0.128; for (const a of [-1, 1]) g.box(0.035, 0.005, d - 0.16, a * (w / 2 - t - 0.018), y, -0.02, M.steelDk, { bev: 0, max: 0.6 }); if (i % 3 !== 2) g.at(0, y + 0.005, -0.02, () => { sheetPan(g, B.coat, 28); buns(g, 3 + i, B.dough); }, HALF); } g.box(0.03, 0.9, 0.01, w / 2 - 0.05, 0.4, -d / 2 + 0.03, surf('#ffe9c4', 0.4, 0.06, GLOW), { bev: 0.003 });
}
export function prooferGlass() { const g = new Geo(); const { w, d, h } = PROOF; g.patch([-w / 2 + 0.055, 0.25, d / 2 - 0.012], [w - 0.11, 0, 0], [0, h - 0.51, 0], M.white, { max: 9 }); return g; }
/** Steel worktable, 0.86 high. */
export function workTable(g, w, d = 0.8, { shelf = true } = {}) { bench(g, w, d, TABLE_H, { under: shelf }); }
/** Wall-side counter with beech doors, like the one in the training kitchen; sink = where the basin sits. */
export function woodCounter(g, w, { sink = null, d = 0.6 } = {}) {
  const h = 0.86; g.box(w, 0.1, d - 0.08, 0, 0, -0.02, M.dark, { bev: 0.002, max: 0.6 }); if (sink == null) g.box(w, h - 0.14, d - 0.03, 0, 0.1, -0.005, B.woodDk, { bev: 0.003, max: 0.5 }); else for (const [a, b] of [[-w / 2, sink - 0.31], [sink + 0.31, w / 2]]) if (b - a > 0.02) g.box(b - a, h - 0.14, d - 0.03, (a + b) / 2, 0.1, -0.005, B.woodDk, { bev: 0.003, max: 0.5 });
  const n = Math.max(1, Math.round(w / 0.48)); const q = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + q * (i + 0.5); g.box(q - 0.006, h - 0.155, 0.018, x, 0.105, d / 2 - 0.011, B.wood, { bev: 0.003, max: 0.5 }); g.box(0.1, 0.01, 0.018, x + (i % 2 ? -1 : 1) * (q / 2 - 0.08), h - 0.09, d / 2 + 0.006, M.bright, { bev: 0.003 }); }
  const o = { bev: 0.004, max: 0.3 }; const y = h - 0.04; if (sink == null) g.box(w, 0.04, d + 0.02, 0, y, 0, B.top, o); else {
    const [a, b, z0, z1] = [sink - 0.27, sink + 0.27, -0.19, 0.19]; g.box(a + w / 2, 0.04, d + 0.02, (a - w / 2) / 2, y, 0, B.top, o); g.box(w / 2 - b, 0.04, d + 0.02, (b + w / 2) / 2, y, 0, B.top, o); g.box(b - a, 0.04, z0 + d / 2 + 0.01, sink, y, (z0 - d / 2 - 0.01) / 2, B.top, o); g.box(b - a, 0.04, d / 2 + 0.01 - z1, sink, y, (z1 + d / 2 + 0.01) / 2, B.top, o);
    g.at(sink, h - 0.002, 0, () => pan(g, 0.56, 0.4, 0.19, M.steelIn, { flange: 0.012, box: 0.22 })); g.cyl(0.024, 0.004, sink, h - 0.186, 0, M.iron, { seg: 20 }); g.at(sink, h, -0.235, () => { g.cyl(0.026, 0.05, 0, 0, 0, M.bright, { seg: 22 }); g.tube([[0, 0.05, 0], [0, 0.23, 0], [0, 0.29, 0.06], [0, 0.27, 0.15], [0, 0.23, 0.165]], 0.0115, M.bright, { seg: 14, steps: 7 }); g.at(0.026, 0.035, 0, () => g.rod([0, 0, 0], [0.07, 0.018, 0.01], 0.007, M.bright, { seg: 10 })); });
  }
}
export function microwave(g) { g.box(0.5, 0.28, 0.36, 0, 0.012, 0, M.dark, { bev: 0.006 }); g.box(0.36, 0.25, 0.016, -0.06, 0.028, 0.184, surf('#101415', 0.08), { bev: 0.004 }); g.box(0.115, 0.25, 0.016, 0.185, 0.028, 0.184, M.steelLt, { bev: 0.004 }); g.box(0.012, 0.22, 0.02, 0.115, 0.042, 0.2, M.bright, { bev: 0.004 }); g.box(0.08, 0.03, 0.003, 0.187, 0.225, 0.1935, surf('#6fe0c0', 0.3, 0.02, GLOW), { bev: 0 }); for (let i = 0; i < 9; i++) g.box(0.02, 0.014, 0.004, 0.161 + (i % 3) * 0.026, 0.19 - Math.floor(i / 3) * 0.024, 0.193, M.dark, { bev: 0.001 }); }
/** Red kitchen mixer for small batches. */
export function standMixer(g) { const s = B.mixer; g.loft([[0, 0, 0.02, 0.1, 0.17], [0, 0.02, 0.02, 0.1, 0.17], [0, 0.035, 0.0, 0.085, 0.15], [0, 0.045, -0.1, 0.05, 0.045], [0, 0.2, -0.11, 0.045, 0.045], [0, 0.25, -0.11, 0.05, 0.05]], s, { seg: 32, box: 0.6 }); g.at(0, 0.29, 0, () => g.at(0, 0, 0, () => g.loft([[0, -0.17, 0, 0.012, 0.012], [0, -0.16, 0, 0.045, 0.04], [0, 0.0, 0, 0.062, 0.058], [0, 0.13, 0, 0.055, 0.052], [0, 0.17, 0, 0.012, 0.012]], s, { seg: 32 }), 0, HALF)); g.cyl(0.03, 0.05, 0, 0.21, 0.09, M.bright, { seg: 22 }); g.at(0, 0.03, 0.09, () => bowl(g, 0.095, 0.13, M.bright)); g.ring(0.03, 0.004, 0, 0.29, 0.172, M.bright, { seg: 24, side: 6 }); }
export function utensils(g) { g.lathe([[0, 0], [0.05, 0], [0.054, 0.15], [0.05, 0.15], [0.046, 0.01], [0, 0.01]], 0, 0, 0, B.white, { seg: 30 }); const r = seeded(6); for (let i = 0; i < 5; i++) g.at((r() - 0.5) * 0.04, 0.02, (r() - 0.5) * 0.04, () => (i === 1 ? whisk(g) : g.at(0, 0.29, 0, () => spatula(g, [B.rubber, B.rubber, M.green, M.yellow, B.beech][i]), 0, PI)), i, (r() - 0.5) * 0.24, (r() - 0.5) * 0.24); }
export function flourSack(g) { pillow(g, 0.44, 0.16, 0.66, 0, 0, 0, B.sack, { e: 0.32, f: 0.42, nu: 40, nv: 16 }); g.at(0, 0.1605, 0.02, () => g.at(0, 0, 0, () => g.print(0.24, 0.3188, 0, 0, 0.0015, bsheet('sack'), 0.8), 0, -HALF)); }
export function ingredientBin(g, label, s = B.white) { for (const a of [-1, 1]) for (const b of [-1, 1]) castor(g, a * 0.15, b * 0.18, 0.03); g.box(0.4, 0.52, 0.5, 0, 0.08, 0, s, { bev: 0.02, max: 0.3 }); g.at(0, 0.6, 0.1, () => g.box(0.42, 0.016, 0.34, 0, 0, 0, B.clear, { bev: 0.004 }), 0, 0.32); g.box(0.42, 0.016, 0.2, 0, 0.64, -0.16, s, { bev: 0.004 }); g.print(0.22, 0.18, 0, 0.36, 0.2512, bsheet(label), 0.45); }
/** Open shelf of steel wire with what a bakery keeps at hand. */
export function pantry(g, w = 1.2, d = 0.45) {
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.cyl(0.013, 1.9, a * (w / 2 - 0.02), 0.02, b * (d / 2 - 0.02), M.tube, { seg: 12 }); const ys = [0.16, 0.62, 1.06, 1.5]; for (const y of ys) { for (let i = 0; i < 9; i++) g.box(w, 0.008, 0.014, 0, y, -d / 2 + 0.03 + i * (d - 0.06) / 8, M.tube, { bev: 0, max: 0.7 }); for (const b of [-1, 1]) g.box(w, 0.026, 0.008, 0, y - 0.012, b * (d / 2 - 0.006), M.tube, { bev: 0.002, max: 0.7 }); }
  g.at(-0.28, 0.17, 0, () => { flourSack(g); g.at(0.01, 0.155, 0, () => flourSack(g), 0.05); }, HALF); g.at(0.33, 0.17, 0, () => { for (let i = 0; i < 3; i++) g.at(0, i * 0.125, 0, () => { g.box(0.36, 0.12, 0.34, 0, 0, 0, B.kraft, { bev: 0.004 }); }, i * 0.04); });
  for (let i = 0; i < 5; i++) g.at(-0.46 + i * 0.155, 0.63, 0.06, () => jar(g, ['flour', 'sugar', 'cocoa', 'salt', 'sugar'][i], [B.flour, B.sugar, B.cocoa, B.salt, B.sugar][i])); g.at(0.42, 0.63, 0.02, () => stockpot(g, 0.12, 0.2)); for (let i = 0; i < 4; i++) g.at(-0.34, 1.07 + i * 0.03, 0, () => sheetPan(g, i % 2 ? B.coat : B.alu, 28)); for (let i = 0; i < 4; i++) g.at(0.12, 1.07 + i * 0.022, 0.02, () => bowl(g, 0.13, 0.09, M.steelLt)); g.at(0.42, 1.07, 0.02, () => { for (let i = 0; i < 7; i++) g.at(-0.06, i * 0.011, 0, () => foilCup(g)); for (let i = 0; i < 5; i++) g.at(0.05, i * 0.011, 0.05, () => foilCup(g)); });
  g.at(-0.36, 1.51, 0, () => boxPile(g, 9)); g.at(-0.14, 1.51, 0.02, () => boxPile(g, 6)); g.at(0.2, 1.51, 0, () => { for (let i = 0; i < 2; i++) g.at(i * 0.26 - 0.06, 0, 0, () => g.box(0.24, 0.17, 0.3, 0, 0, 0, i ? B.white : B.kraft, { bev: 0.004 })); });
}
/** Roller blind let down over a window: w wide, drop long, from its upper edge. */
export function rollerBlind(g, w, drop) { g.at(-w / 2, 0.03, 0.045, () => g.cyl(0.026, w, 0, 0, 0, B.white, { seg: 20 }), 0, 0, -HALF); g.skin((u, v) => [-w / 2 + 0.02 + u * (w - 0.04), 0.02 - v * drop, 0.066 - 0.012 * v + 0.002 * Math.sin(u * 9 + v * 4)], 14, 10, B.blind, { two: true }); g.box(w - 0.03, 0.022, 0.012, 0, 0.01 - drop, 0.054, B.white, { bev: 0.003, max: 0.6 }); g.rod([w / 2 - 0.03, 0.01, 0.075], [w / 2 - 0.03, -drop - 0.25, 0.075], 0.0016, B.white, { seg: 6 }); }

// ---------------------------------------------------------------- props of the room
const muffins = (g, n = 8, foil = true, seed = 1) => { for (let i = 0; i < n; i++) g.at(CUPS[i][0], 0.0035, CUPS[i][1], () => muffin(g, seed + i, 'good', { foil }), i * 1.3); };
const P = {
  deckoven(g) { deckOven(g); },
  floormixer(g) { floorMixer(g); },
  scaletable(g) { workTable(g, 1.8); g.at(-0.6, 0.22, 0, () => { bowl(g, 0.2, 0.13); g.at(0, 0.03, 0, () => bowl(g, 0.2, 0.13)); }); g.at(0.4, 0.22, 0, () => flourSack(g), HALF); g.part('work', () => g.at(0, TABLE_H, 0, () => { g.at(0, 0, 0.12, () => { scaleBody(g); g.at(0, SCALE.top, -0.01, () => bigBowl(g)); }); for (const [i, k] of ['flour', 'sugar', 'cocoa'].entries()) g.at(-0.62 + i * 0.16, 0, -0.1, () => jar(g, k, [B.flour, B.sugar, B.cocoa][i])); g.at(-0.42, 0, 0.17, () => scoop(g), 0.6); g.at(0.36, 0, -0.08, () => eggBasket()(g)); g.at(0.56, 0, 0.12, () => { butterDish(g); g.at(0, 0.008, 0, () => butter(g)); }); g.at(0.62, 0, -0.16, () => milkCarton(g, 0.17)); g.at(0.36, 0.0, 0.2, () => saltPot(g)); })); },
  pantable(g) { workTable(g, 1.8); g.at(-0.5, 0.22, 0, () => { for (let i = 0; i < 5; i++) g.at(0, i * 0.027, 0, () => sheetPan(g, B.coat, 28)); }); g.at(0.35, 0.22, 0, () => { for (let i = 0; i < 3; i++) g.at(0, i * 0.03, 0, () => coolTray(g)); }); g.part('work', () => g.at(0, TABLE_H, 0, () => { g.at(0.05, 0, 0.08, () => { sheetPan(g); for (const [x, z] of CUPS) g.at(x, 0.0035, z, () => foilCup(g)); }); g.at(0.62, 0, 0.02, () => { bowl(g, 0.12, 0.09, M.steelLt); g.at(0, 0.03, 0, () => g.at(0, 0, 0, () => { g.skin((u, v) => { const a = u * 2 * PI; const b = (1 - v) * 0.088; return [Math.sin(a) * b, 0.02 + 0.004 * Math.sin(b * 60), Math.cos(a) * b]; }, 26, 7, B.batter); })); }); g.at(-0.62, 0, 0.0, () => { for (let i = 0; i < 6; i++) g.at(0, i * 0.011, 0, () => foilCup(g)); }); })); },
  packtable(g) { workTable(g, 1.8, 0.7); for (const a of [-1, 1]) g.cyl(0.014, 0.52, a * 0.86, TABLE_H, -0.28, M.tube, { seg: 12 }); g.box(1.78, 0.022, 0.26, 0, TABLE_H + 0.5, -0.2, M.steel, { bev: 0.004, max: 0.4 }); g.at(0, TABLE_H + 0.522, -0.2, () => { g.at(-0.66, 0, 0, () => boxPile(g, 10)); g.at(-0.42, 0, 0, () => boxPile(g, 7)); g.at(0.05, 0, 0, () => utensils(g)); g.at(0.4, 0, 0, () => { g.box(0.3, 0.14, 0.2, 0, 0, 0, B.white, { bev: 0.004 }); }); g.at(0.72, 0, 0, () => g.box(0.2, 0.18, 0.2, 0, 0, 0, B.kraft, { bev: 0.004 })); }); g.at(0.4, 0.22, 0, () => { for (let i = 0; i < 2; i++) g.at(-0.24 + i * 0.44, 0, 0, () => g.box(0.4, 0.34, 0.44, 0, 0, 0, B.kraft, { bev: 0.005 })); }); g.part('work', () => g.at(0, TABLE_H, 0.06, () => { g.at(-0.42, 0, 0.04, () => { coolTray(g); muffins(g, 8, false, 4); }); g.at(0.26, 0, 0.02, () => boxPile(g, 5)); g.at(0.6, 0, 0.08, () => { kraftBox(g); for (const s of [-1, 1]) g.at(s * 0.041, 0.002, 0, () => muffin(g, 20 + s)); }); })); },
};
export const BAKERY_TYPES = Object.keys(P);
export function buildBakeryProp(type, size = [0.8, 0.6]) {
  const g = new Geo(); g.fine = true; if (P[type]) { P[type](g); return g; } if (type === 'handwash') { const h = buildMealProp(type, size); h.at(...RAIL.at, () => { coatRail(h); h.part('work', () => { h.at(...RAIL.apron, () => bakerApron(h)); h.at(...RAIL.hat, () => chefHat(h)); h.at(...RAIL.mask, () => faceMask(h)); }); }); return h; }
  if (type === 'whiteboard') { g.at(0, 1.6, -0.045, () => { g.box(0.66, 0.86, 0.016, 0, -0.43, 0.008, B.wood, { bev: 0.004, max: 0.6 }); g.print(0.6, 0.8, 0, 0, 0.0168, bsheet('recipe'), 0.5); }); return g; }
  return buildMealProp(type, size);
}
/** Compact oven of the café itself, in front of which the way to the bakery begins. Drawn here because it shares doors, trays and bread. */
export const CAFE_OVEN = { w: 0.9, d: 0.72, h: 1.5 };
export function cafeOven(g) {
  const { w, d } = CAFE_OVEN; const o = { bev: 0.006, max: 0.4 }; const z = d / 2; for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(0.035, 0.72, 0.035, a * (w / 2 - 0.03), 0, b * (d / 2 - 0.04), M.tube, { bev: 0.003, max: 0.6 }); g.box(w - 0.02, 0.02, d - 0.04, 0, 0.12, 0, M.steel, o); for (let i = 0; i < 4; i++) { const y = 0.22 + i * 0.12; for (const a of [-1, 1]) g.box(0.03, 0.005, d - 0.1, a * (w / 2 - 0.06), y, 0, M.tube, { bev: 0 }); if (i !== 2) g.at(0, y + 0.005, 0.02, () => { sheetPan(g, B.coat, 28); if (i === 1 || i === 3) buns(g, i + 2); }); }
  const y0 = 0.74; const H = 0.76; const x0 = -w / 2 + 0.05; const x1 = w / 2 - 0.2; const cw = x1 - x0; const cx = (x0 + x1) / 2; const a = y0 + 0.08; const h = 0.5; g.box(0.05, H, d - 0.03, -w / 2 + 0.025, y0, -0.015, M.steel, o); g.box(0.2, H, d - 0.03, w / 2 - 0.1, y0, -0.015, M.steel, o); g.box(cw, 0.08, d - 0.03, cx, y0, -0.015, M.steel, o); g.box(cw, H - 0.58, d - 0.03, cx, a + h, -0.015, M.steel, o);
  const p = { max: 0.3 }; const zi = -d / 2 + 0.05; const zf = z - 0.05; g.patch([x0, a, zf], [cw, 0, 0], [0, 0, zi - zf], M.dark, p); g.patch([x0, a, zi], [cw, 0, 0], [0, h, 0], B.glowA, p); g.patch([x0, a, zf], [0, 0, zi - zf], [0, h, 0], B.glowB, p); g.patch([x1, a, zi], [0, 0, zf - zi], [0, h, 0], B.glowB, p); g.patch([x0, a + h, zi], [cw, 0, 0], [0, 0, zf - zi], B.glowB, p); g.box(0.24, 0.02, 0.012, cx, a + h - 0.05, zi + 0.01, B.lamp, { bev: 0.003 });
  for (let i = 0; i < 3; i++) { const y = a + 0.05 + i * 0.15; g.at(cx, y, 0, () => { sheetPan(g, M.steelDk); if (i < 2) buns(g, i + 7); else for (let k = 0; k < 2; k++) g.at(-0.13 + k * 0.27, 0.004, 0, () => loaf(g), 0.1); }); }
  for (const s of [-1, 1]) g.box(0.045, h + 0.07, 0.04, cx + s * (cw / 2 - 0.0225), a - 0.035, z - 0.012, M.dark, o); for (const y of [a - 0.035, a + h - 0.012]) g.box(cw - 0.09, 0.047, 0.04, cx, y, z - 0.012, M.dark, o); g.rod([cx - cw / 2 + 0.05, a + h + 0.012, z + 0.045], [cx + cw / 2 - 0.05, a + h + 0.012, z + 0.045], 0.012, M.bright, { seg: 16 }); for (const s of [-1, 1]) g.rod([cx + s * (cw / 2 - 0.09), a + h + 0.012, z], [cx + s * (cw / 2 - 0.09), a + h + 0.012, z + 0.045], 0.008, M.bright, { seg: 10 });
  const px = w / 2 - 0.1; g.box(0.15, 0.6, 0.012, px, y0 + 0.09, z - 0.026, M.black, { bev: 0.004 }); g.box(0.1, 0.045, 0.004, px, y0 + 0.6, z - 0.019, surf('#ff8a3a', 0.3, 0.02, GLOW), { bev: 0 }); for (let i = 0; i < 3; i++) g.at(px, y0 + 0.5 - i * 0.13, z - 0.02, () => upright(g, () => { g.lathe([[0.034, 0], [0.034, 0.005], [0.026, 0.008], [0.024, 0.026], [0, 0.027]], 0, 0, 0, M.dark, { seg: 26 }); g.box(0.005, 0.002, 0.038, 0, 0.0265, 0, M.white, { bev: 0 }); }));
  g.box(w + 0.01, 0.03, d, 0, y0 + H, 0, M.steelLt, o); g.at(-0.2, y0 + H + 0.03, -0.05, () => loafBasket(g));
}
export function cafeOvenGlass() { const g = new Geo(); const { w, d } = CAFE_OVEN; g.patch([-w / 2 + 0.09, 0.83, d / 2 - 0.008], [w - 0.33, 0, 0], [0, 0.48, 0], M.white, { max: 9 }); return g; }
export function loafBasket(g) { g.loft([[0, 0, 0, 0.15, 0.1], [0, 0.01, 0, 0.155, 0.105], [0, 0.09, 0, 0.18, 0.125], [0, 0.096, 0, 0.176, 0.121], [0, 0.02, 0, 0.15, 0.1], [0, 0.02, 0, 0.001, 0.001]], surf('#a8743c', 0.85, 0, MAT.CORD), { seg: 40, box: 0.6 }); for (const [x, z, r] of [[-0.06, 0.02, 0.2], [0.07, -0.01, -0.3]]) g.at(x, 0.05, z, () => pillow(g, 0.075, 0.075, 0.27, 0, 0, 0, B.crust, { e: 0.9, f: 0.7, nu: 24, nv: 12 }), r + 0.9, -0.16); }
