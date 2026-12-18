// Furniture of 이음 도서관, modelled in code at real size (metres): oak shelving, dark green and lime, books with labelled spines.
// Each builder draws around the origin: floor at y = 0, worked from its front (+Z).
import { Geo, MAT, surf, seeded } from './geo.js';
import { lsheet, SPINES, SPINE_N } from './lib-layout.js';
import { K, pillow, fig, potPlant, ivy } from './cafe-props.js';

const { FABRIC, VENEER, LAMP, GLOW, PRINT, CORD } = MAT;
const PI = Math.PI; const HALF = PI / 2;
export const L = {
  oak: surf('#d8b88a', 0.46, 0, VENEER), oakLt: surf('#e2c9a0', 0.5, 0, VENEER), oakEdge: surf('#cfae7d', 0.42, 0, VENEER),
  dark: surf('#2c4d36', 0.5), green: surf('#4b8a4e', 0.46), lime: surf('#a9cf5c', 0.5), mint: surf('#d7e8c4', 0.55), ivory: surf('#f1ece0', 0.45), white: surf('#f4f2ec', 0.28), top: surf('#f6f5f0', 0.16),
  felt: surf('#9cc25a', 0.97, 0, FABRIC), feltDk: surf('#3f6e45', 0.96, 0, FABRIC), feltMid: surf('#6fa553', 0.96, 0, FABRIC), wool: surf('#e9e3d2', 0.98, 0, FABRIC), cord: surf('#567f4a', 0.9, 0, CORD),
  metal: surf('#35624a', 0.4, 0.12), steel: surf('#c4c8c6', 0.32, 1), black: surf('#1b1d1c', 0.4), screen: surf('#0d1210', 0.12), grey: surf('#8f9692', 0.5), rubber: surf('#1d1e1d', 0.85, 0, MAT.RUBBER),
  led: surf('#ffffff', 0.3, 0, LAMP), spot: surf('#fff6e6', 0.3, 0, LAMP), pilot: surf('#5ad07a', 0.3, 0.03, GLOW), paper: surf('#f3efe4', 0.8), glass: surf('#5a6b66', 0.06),
};
const BOOKS = SPINES.map(c => surf(c, 0.62));
const PAGES = surf('#efe8d6', 0.85);

// ---------------------------------------------------------------- books
/** One book standing with its spine to +Z: (x, y, z) = middle of the spine's foot. */
export function book(g, x, y, z, w, h, d, i) {
  const k = ((i % SPINE_N) + SPINE_N) % SPINE_N; g.box(w, h, d - 0.004, x, y, z - d / 2 - 0.002, BOOKS[k], { bev: 0, max: 9, skip: 'bk' }); g.box(w - 0.004, 0.004, 0.004, x, y + h - 0.004, z - d + 0.002, PAGES, { bev: 0, max: 9, skip: 'bkf' });
  g.patch([x - w / 2, y, z], [w, 0, 0], [0, h, 0], { c: [0.6, 0.58, 0.52], r: 0.6, m: 0, t: PRINT }, { max: 9, rect: lsheet('spines', k / SPINE_N + 0.002, 0, (k + 1) / SPINE_N - 0.002, 1) });
}
/** A shelf's row of books from x0 to x1, spines at z (facing +Z), on a board at y with room up to `room`. */
export function bookRow(g, x0, x1, y, z, room, seed, { deep = 0.2, gaps = 0.12, lean = 0.35, full = 0.92 } = {}) {
  const r = seeded(seed); let x = x0 + 0.004 + r() * 0.02; const end = x0 + (x1 - x0) * (full + (1 - full) * r()); let n = 0;
  while (x < end - 0.02) {
    if (r() < gaps * 0.25 && n > 3) { x += 0.04 + r() * 0.14; continue; } // a gap where books are out
    const w = 0.014 + r() ** 1.6 * 0.04; const h = Math.min(room - 0.025, 0.17 + r() * 0.12 + (r() < 0.15 ? 0.06 : 0)); const d = Math.min(deep, 0.13 + r() * 0.08); const k = Math.floor(r() * SPINE_N); const set = r() < 0.18 ? 1 + Math.floor(r() * 4) : 1;
    for (let s = 0; s < set && x + w < end; s++) { book(g, x + w / 2, y, z - r() * 0.012, w, h, d, k); x += w + 0.0008; n++; }
  }
  if (r() < lean && x < x1 - 0.08) { const w = 0.02 + r() * 0.02; const h = Math.min(room - 0.04, 0.2 + r() * 0.06); const t = 0.25 + r() * 0.2; g.at(x + 0.004, y, z - 0.01, () => book(g, w / 2, 0, 0, w, h, 0.16, Math.floor(r() * SPINE_N)), 0, 0, -t); }
  else if (r() < 0.25 && x < x1 - 0.2) { let yy = y; for (let s = 0; s < 2 + Math.floor(r() * 3); s++) { const d = 0.15 + r() * 0.05; const w = 0.2 + r() * 0.06; const t = 0.02 + r() * 0.025; g.at(x + 0.12 + r() * 0.02, yy, z - d / 2 - 0.01, () => { g.box(w, t, d, 0, 0, 0, BOOKS[Math.floor(r() * SPINE_N)], { bev: 0, max: 9 }); }, (r() - 0.5) * 0.15); yy += t; } }
}

// ---------------------------------------------------------------- shelving
export const STACK = { L: 1.8, H: 1.86, D: 0.5, levels: [0.09, 0.44, 0.79, 1.14, 1.49] };
/** One face of shelving: boards across x0..x1 at the levels, books on each, spines towards +Z at z. */
function face(g, x0, x1, z, seed, levels, top, deep = 0.22, work = -1) { levels.forEach((y, i) => { const room = (levels[i + 1] ?? top) - y - 0.02; g.box(x1 - x0, 0.02, deep, (x0 + x1) / 2, y - 0.02, z - deep / 2, L.oak, { bev: 0.002, max: 0.6 }); g.box(x1 - x0, 0.022, 0.006, (x0 + x1) / 2, y - 0.022, z + 0.001, L.oakEdge, { bev: 0, max: 0.6 }); const row = () => bookRow(g, x0, x1, y, z - 0.012, room, seed * 31 + i * 7, { deep: deep - 0.03 }); if (i === work) g.part('work', row); else row(); }); }
/** Freestanding double-sided stack, books on both faces; dark green ends with room for the index plate. */
export function stack(g, len = STACK.L, seed = 1, { ends = [1, 1], work = -1 } = {}) {
  const { H, D, levels } = STACK; const t = 0.03; const w = len - 2 * t;
  g.box(w, 0.08, D - 0.04, 0, 0, 0, L.dark, { bev: 0.003, max: 0.6 }); g.box(w, H - 0.1, 0.018, 0, 0.08, 0, L.mint, { bev: 0, max: 0.5 }); g.box(len, 0.03, D, 0, H - 0.03, 0, L.oak, { bev: 0.004, max: 0.6 });
  for (const s of [-1, 1]) g.box(t, H - 0.03, D, s * (len / 2 - t / 2), 0, 0, ends[s < 0 ? 0 : 1] ? L.dark : L.oak, { bev: 0.004, max: 0.5 });
  const mid = Math.abs(w) > 1.2 ? [0] : []; for (const m of mid) g.box(0.022, H - 0.11, D - 0.01, m, 0.08, 0, L.oak, { bev: 0.002, max: 0.5 });
  const spans = mid.length ? [[-w / 2, -0.011], [0.011, w / 2]] : [[-w / 2, w / 2]];
  for (const side of [0, 1]) g.at(0, 0, 0, () => spans.forEach(([a, b], k) => face(g, a, b, D / 2, seed * 3 + side * 11 + k, levels, H - 0.03, 0.22, side === 0 ? work : -1)), side * PI);
}
/** The design sofa cut right through a stack: an arched tunnel with lime cushions, open on both sides. */
export const NOOK = { W: 1.3, D: 0.86 };
export function nook(g) {
  const { W, D } = NOOK; const H = STACK.H; const r = 0.46; const y0 = 0.4; const yc = 1.04; const s = L.dark; const ins = L.lime;
  // a flat face at z with normal (0, 0, f), built from quads given corner by corner
  const quad = (P, z, f) => { const b = g.count; for (const [x, y] of P) g.vert(x, y, z, 0, 0, f, x, y, s); const c = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0]); if (c * f > 0) g.idx.push(b, b + 1, b + 2, b, b + 2, b + 3); else g.idx.push(b, b + 2, b + 1, b, b + 3, b + 2); };
  for (const f of [-1, 1]) {
    const z = f * D / 2; quad([[-W / 2, 0], [W / 2, 0], [W / 2, y0], [-W / 2, y0]], z, f); quad([[-W / 2, y0], [-r, y0], [-r, H], [-W / 2, H]], z, f); quad([[r, y0], [W / 2, y0], [W / 2, H], [r, H]], z, f); quad([[-r, yc + r], [r, yc + r], [r, H], [-r, H]], z, f);
    for (let i = 0; i < 24; i++) { const a0 = PI - i / 24 * PI; const a1 = PI - (i + 1) / 24 * PI; const p0 = [Math.cos(a0) * r, yc + Math.sin(a0) * r]; const p1 = [Math.cos(a1) * r, yc + Math.sin(a1) * r]; quad([p0, p1, [p1[0], yc + r], [p0[0], yc + r]], z, f); }
  }
  g.skin((u, v) => { const a = PI - u * PI; return [Math.cos(a) * r, yc + Math.sin(a) * r, (v - 0.5) * D]; }, 24, 2, ins); // the lime vault, seen from inside
  for (const sx of [-1, 1]) g.patch([sx * r, y0, sx > 0 ? -D / 2 : D / 2], [0, 0, sx > 0 ? D : -D], [0, yc - y0, 0], ins, { max: 0.5 });
  g.patch([-r, y0, D / 2], [2 * r, 0, 0], [0, 0, -D], ins, { max: 0.5 });
  g.box(W, 0.03, D, 0, H - 0.03, 0, L.oak, { bev: 0.004 }); for (const sx of [-1, 1]) g.box(0.02, H - 0.03, D, sx * (W / 2 - 0.01), 0, 0, s, { bev: 0.003, max: 0.5 });
  pillow(g, 2 * r - 0.03, 0.1, D - 0.06, 0, y0, 0, L.felt, { e: 0.15, f: 0.4 }); pillow(g, 0.34, 0.3, 0.11, -0.24, y0 + 0.08, -0.22, L.wool, { e: 0.45, rx: -0.25, ry: 0.3 }); pillow(g, 0.32, 0.3, 0.11, 0.26, y0 + 0.08, 0.24, L.feltDk, { e: 0.45, rx: 0.25, ry: PI - 0.3 });
}/** Built-in oak bookcase against a wall, cubbies with books; spines towards +Z. */
export function wallCase(g, len, h = 2.4, seed = 5, { from = 0, skip = [] } = {}) {
  const D = 0.32; const n = Math.max(1, Math.round(len / 0.8)); const q = len / n; const lv = []; for (let y = 0.1; y < h - 0.3; y += 0.37) lv.push(y);
  g.box(len, 0.1, D - 0.02, 0, 0, D / 2, L.dark, { bev: 0.003, max: 0.6 }); g.box(len, h - 0.1, 0.015, 0, 0.1, 0.008, L.mint, { bev: 0, max: 0.6 }); g.box(len + 0.02, 0.04, D + 0.01, 0, h - 0.04, D / 2, L.oak, { bev: 0.004, max: 0.6 });
  for (let i = 0; i <= n; i++) g.box(0.024, h - 0.14, D, -len / 2 + i * q + (i === 0 ? 0.012 : i === n ? -0.012 : 0), 0.1, D / 2, L.oak, { bev: 0.003, max: 0.5 });
  for (let i = 0; i < n; i++) { const a = -len / 2 + i * q + 0.012; const b = a + q - 0.024; lv.forEach((y, k) => { if (y < from) return; g.box(b - a, 0.022, D - 0.02, (a + b) / 2, y - 0.022, D / 2, L.oak, { bev: 0.002, max: 0.6 }); if (skip.includes(i * 10 + k)) return; const r = seeded(seed * 97 + i * 13 + k); if (r() < 0.12) { g.at((a + b) / 2 + 0.1, y, D - 0.12, () => potPlant(g, 0.9, i + k, K.cream)); bookRow(g, a, a + (b - a) * 0.5, y, D - 0.01, (lv[k + 1] ?? h - 0.04) - y - 0.022, seed + i * 7 + k, { full: 1 }); } else bookRow(g, a, b, y, D - 0.01, (lv[k + 1] ?? h - 0.04) - y - 0.022, seed + i * 7 + k); }); }
}
/** Low shelves for picture books: covers facing out on a sloped ledge, bins of books below. */
export function picShelf(g, len, seed = 3) {
  const h = 0.9; g.box(len, 0.06, 0.36, 0, 0, 0.18, L.dark, { bev: 0.003 }); g.box(len - 0.05, 0.02, 0.32, 0, 0.06 - 0.02, 0.17, L.oak, { bev: 0 }); g.box(len - 0.05, 0.02, 0.3, 0, 0.48, 0.16, L.oak, { bev: 0.002 }); g.box(len - 0.05, 0.04, 0.012, 0, 0.5, 0.31, L.oak, { bev: 0.002 }); g.box(len, h - 0.06, 0.015, 0, 0.06, 0.008, L.lime, { bev: 0, max: 0.6 }); for (const s of [-1, 1]) g.box(0.024, h, 0.36, s * (len / 2 - 0.012), 0, 0.18, L.oak, { bev: 0.003 }); g.box(len, 0.024, 0.37, 0, h, 0.185, L.oak, { bev: 0.003 });
  g.part('work', () => picBooks(g, len, seed));
}
function picBooks(g, len, seed) {
  const r = seeded(seed); for (const y of [0.5]) { const n = Math.floor((len - 0.1) / 0.24); for (let i = 0; i < n; i++) { const k = Math.floor(r() * 8); g.at(-len / 2 + 0.17 + i * 0.24, y + 0.005, 0.26, () => { g.box(0.21, 0.27, 0.008, 0, 0, -0.004, BOOKS[k * 5 % SPINE_N], { bev: 0 }); g.print(0.21, 0.27, 0, 0.135, 0.0005, lsheet('covers', k / 8 + 0.002, 0, (k + 1) / 8 - 0.002, 1), 0.5); }, 0, -0.2); } }
  bookRow(g, -len / 2 + 0.03, len / 2 - 0.03, 0.06, 0.34, 0.4, seed + 9, { deep: 0.25, lean: 0 });
}

// ---------------------------------------------------------------- seats and tables
export function roundTable(g, r = 0.6) { const h = 0.72; g.lathe([[0, h - 0.025], [r - 0.012, h - 0.025], [r, h - 0.013], [r - 0.003, h - 0.002], [r - 0.012, h], [0, h]], 0, 0, 0, L.top, { seg: 64 }); g.cyl(0.035, h - 0.06, 0, 0.03, 0, L.dark, { seg: 18 }); g.lathe([[0, 0], [0.26, 0], [0.262, 0.01], [0.06, 0.03], [0.04, 0.06]], 0, 0, 0, L.dark, { seg: 36 }); g.cyl(0.18, 0.02, 0, h - 0.05, 0, L.dark, { seg: 24 }); }
/** Pale shell chair on a grey frame with a green seat, as in the photos. */
export function chair(g, x, z, ry, seat = L.feltMid) {
  g.at(x, 0, z, () => {
    pillow(g, 0.44, 0.07, 0.42, 0, 0.42, 0.02, seat, { e: 0.18, f: 0.35 }); g.box(0.42, 0.02, 0.4, 0, 0.41, 0.02, L.grey, { bev: 0.004 });
    g.skin((u, v) => { const a = (u - 0.5) * 1.6; return [Math.sin(a) * 0.24, 0.52 + v * 0.36, -0.2 + (1 - Math.cos(a)) * 0.1 - v * 0.06]; }, 16, 4, L.white, { two: true }); g.box(0.36, 0.06, 0.01, 0, 0.72, -0.27, L.grey, { bev: 0.003 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) g.rod([a * 0.17, 0.41, b * 0.16 + 0.02], [a * 0.21, 0.0, b * 0.21 + 0.02], 0.011, L.grey); for (const a of [-1, 1]) g.rod([a * 0.17, 0.42, -0.18], [a * 0.2, 0.62, -0.25], 0.008, L.grey);
  }, ry);
}
/** A soft cube seat of the modular sofa. */
export function cube(g, x, z, w, d, s, back = false) { pillow(g, w, 0.4, d, x, 0.02, z, s, { e: 0.14, f: 0.3 }); for (const a of [-1, 1]) for (const b of [-1, 1]) g.cyl(0.018, 0.03, x + a * (w / 2 - 0.06), 0, z + b * (d / 2 - 0.06), L.black, { seg: 10 }); if (back) pillow(g, w, 0.36, 0.16, x, 0.4, z - d / 2 + 0.08, s, { e: 0.2, f: 0.35 }); }
export function beanbag(g, x, z, s, ry = 0) { g.at(x, 0, z, () => { g.lathe([[0, 0], [0.32, 0.01], [0.38, 0.12], [0.34, 0.3], [0.2, 0.4], [0, 0.42]], 0, 0, 0, s, { seg: 28, sharp: false }); g.lathe([[0.18, 0.37], [0.24, 0.3], [0.2, 0.26], [0, 0.25]], 0, 0, 0.08, s, { seg: 20, sharp: false }); }, ry); }

// ---------------------------------------------------------------- lights and small fittings
export function ledPanel(g, x, z, H, w = 1.2, d = 0.6) { for (const s of [-1, 1]) { g.box(w, 0.012, 0.018, x, H - 0.01, z + s * (d / 2 - 0.009), L.white, { bev: 0.002, max: 0.7 }); g.box(0.018, 0.012, d - 0.036, x + s * (w / 2 - 0.009), H - 0.01, z, L.white, { bev: 0.002, max: 0.7 }); } g.patch([x - w / 2 + 0.018, H - 0.004, z - d / 2 + 0.018], [w - 0.036, 0, 0], [0, 0, d - 0.036], L.led, { max: 0.6 }); }
/** A track along x with a few spot heads tilted towards -Z (the books). Returns the glowing lens centres. */
export function track(g, x0, x1, z, H, n, tilt = 0.55) { const out = []; g.box(x1 - x0, 0.035, 0.04, (x0 + x1) / 2, H - 0.035, z, L.white, { bev: 0.004, max: 0.6 }); for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / n; g.at(x, H - 0.035, z, () => { g.cyl(0.012, 0.06, 0, -0.06, 0, L.white, { seg: 10 }); g.at(0, -0.07, 0, () => { g.lathe([[0, 0.06], [0.034, 0.06], [0.036, -0.06], [0.03, -0.062]], 0, 0, 0, L.white, { seg: 20 }); g.lathe([[0.029, -0.058], [0, -0.058]], 0, 0, 0, L.spot, { seg: 16 }); }, 0, tilt); }); out.push([x, H - 0.13, z - 0.05]); } return out; }
export function clock(g) { g.at(0, 0, 0, () => g.lathe([[0, 0], [0.16, 0], [0.168, 0.02], [0.16, 0.034], [0.151, 0.03], [0, 0.03]], 0, 0, 0, L.dark, { seg: 44 }), 0, HALF); const n = g.count; const r = lsheet('clock'); const q = { c: [0.6, 0.58, 0.52], r: 0.35, m: 0, t: PRINT }; g.vert(0, 0, 0.0315, 0, 0, 1, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, q); for (let i = 0; i <= 44; i++) { const a = i / 44 * 2 * PI; const s = Math.sin(a); const c = Math.cos(a); g.vert(s * 0.15, c * 0.15, 0.0315, 0, 0, 1, (r[0] + r[2]) / 2 + s * (r[2] - r[0]) / 2, (r[1] + r[3]) / 2 + c * (r[3] - r[1]) / 2, q); if (i) g.idx.push(n, n + i + 1, n + i); } }
export function sign(g, name, w, h, s = L.dark) { g.box(w + 0.02, h + 0.02, 0.012, 0, -h / 2 - 0.01, 0.006, s, { bev: 0.003 }); g.print(w, h, 0, 0, 0.0125, lsheet(name), 0.45); }
export function monitor(g, screen = 'desk', w = 0.5, h = 0.31) { g.box(0.2, 0.012, 0.16, 0, 0, 0, L.black, { bev: 0.004 }); g.box(0.04, 0.2, 0.03, 0, 0.012, -0.03, L.black, { bev: 0.004 }); g.at(0, 0.36, -0.01, () => { g.box(w + 0.02, h + 0.02, 0.025, 0, -h / 2 - 0.01, 0, L.black, { bev: 0.004 }); g.part('work', () => g.print(w, h, 0, 0, 0.0128, lsheet(screen), 0.12)); }, 0, -0.08); }
export function keyboard(g) { g.box(0.4, 0.018, 0.13, 0, 0, 0, L.white, { bev: 0.004 }); for (let i = 0; i < 4; i++) g.box(0.37, 0.004, 0.022, 0, 0.018, -0.045 + i * 0.03, L.mint, { bev: 0.001 }); }
export function scanner(g) { g.box(0.07, 0.03, 0.11, 0, 0, 0, L.black, { bev: 0.008 }); g.at(0, 0.03, -0.01, () => { g.box(0.05, 0.11, 0.04, 0, 0, 0, L.black, { bev: 0.01 }); g.box(0.07, 0.05, 0.07, 0, 0.1, 0.015, L.black, { bev: 0.012 }); g.box(0.05, 0.03, 0.004, 0, 0.11, 0.051, surf('#d94a3a', 0.2, 0.2, GLOW), { bev: 0 }); }, 0, -0.35); }

export function cart(g, books = true) { // three sloped tiers between dark green ends, on castors
    const w = 0.86; const d = 0.44; for (const s of [-1, 1]) { g.box(0.03, 0.95, d, s * (w / 2 - 0.015), 0.1, 0, L.dark, { bev: 0.006, max: 0.4 }); g.tube([[s * (w / 2 - 0.015), 1.0, -d / 2 + 0.03], [s * (w / 2 - 0.015), 1.08, -d / 2 + 0.03]], 0.01, L.steel); } g.rod([-w / 2 + 0.015, 1.08, -d / 2 + 0.03], [w / 2 - 0.015, 1.08, -d / 2 + 0.03], 0.012, L.steel);
    for (const a of [-1, 1]) for (const b of [-1, 1]) g.at(a * (w / 2 - 0.05), 0, b * (d / 2 - 0.06), () => { g.cyl(0.035, 0.025, 0, 0.017, 0, L.rubber, { seg: 14 }); g.box(0.05, 0.06, 0.05, 0, 0.045, 0, L.steel, { bev: 0.006 }); });
    [0.16, 0.5, 0.84].forEach((y, k) => g.at(0, y, 0, () => { g.box(w - 0.06, 0.02, d - 0.02, 0, 0, 0, L.oak, { bev: 0.003 }); g.box(w - 0.06, 0.12, 0.016, 0, -0.03, -d / 2 + 0.02, L.oak, { bev: 0.003 }); if (books) g.part('work', () => g.at(0, 0.02, 0.02, () => bookRow(g, -w / 2 + 0.04, w / 2 - 0.04, 0, d / 2 - 0.04, 0.33, 40 + k, { deep: 0.2, gaps: 0.3, full: 0.7 }), 0, -0.12)); }, 0, 0.12));
}
export const CART = { w: 0.86, d: 0.44, tiers: [0.16, 0.5, 0.84], tilt: 0.12 };

// ---------------------------------------------------------------- props
const P = {
  /** The stacks: one 1.8 m double-sided section; the index plate is added by the room, since every stack says something else. */
  bookshelf(g) { stack(g, STACK.L, 4, { work: 2 }); },
  'bookshelf#kids'(g) { g.at(0, 0, -0.19, () => picShelf(g, 1.8, 6)); },
  loandesk(g) { // staff side is the front (+Z): a long white desk at sitting height; the readers' side is a higher counter behind it
    const w = 2.2; const T = 0.74; const C = 1.06; g.box(w, 0.03, 0.62, 0, T - 0.03, 0.06, L.top, { bev: 0.005, max: 0.5 }); g.box(w, C - 0.04, 0.04, 0, 0, -0.27, L.dark, { bev: 0.004, max: 0.5 }); g.box(w + 0.04, 0.035, 0.3, 0, C - 0.035, -0.2, L.oak, { bev: 0.008, max: 0.5 });
    g.box(w, 0.14, 0.012, 0, 0.62, -0.296, L.oak, { bev: 0.002, max: 0.6 }); g.at(0, 0.69, -0.303, () => g.print(0.9, 0.12, 0, 0, 0, lsheet('plate'), 0.4), PI); for (const s of [-1, 1]) g.box(0.04, T - 0.03, 0.6, s * (w / 2 - 0.02), 0, 0.06, L.dark, { bev: 0.004, max: 0.5 });
    g.box(0.42, 0.62, 0.56, 0.8, 0.02, 0.07, L.white, { bev: 0.004 }); for (let i = 0; i < 3; i++) g.box(0.4, 0.004, 0.004, 0.8, 0.2 + i * 0.2, 0.352, L.grey, { bev: 0 });
    g.part('work', () => { g.at(-0.45, T, -0.05, () => monitor(g, 'desk')); g.at(-0.45, T, 0.2, () => keyboard(g)); g.at(0.05, T, 0.08, () => scanner(g)); g.at(0.55, T, -0.12, () => { for (let i = 0; i < 4; i++) g.box(0.17, 0.025, 0.24, 0, i * 0.025, 0, BOOKS[(i * 11) % SPINE_N], { bev: 0.002 }); }); g.at(-0.95, T, -0.1, () => potPlant(g, 0.9, 4, K.cream)); });
    g.at(0, 0, 0.5, () => { pillow(g, 0.46, 0.08, 0.44, 0, 0.45, 0, L.feltDk, { e: 0.2 }); g.cyl(0.025, 0.42, 0, 0.04, 0, L.black, { seg: 12 }); for (let i = 0; i < 5; i++) g.at(0, 0.03, 0, () => g.box(0.03, 0.02, 0.27, 0, 0, 0.13, L.black, { bev: 0.006 }), i * 2 * PI / 5); pillow(g, 0.42, 0.4, 0.07, 0, 0.6, 0.22, L.feltDk, { e: 0.3 }); });
  },
  returnbox(g) { // a green metal cabinet with a slot and a book bin inside
    const w = 0.7; const d = 0.52; const h = 1.02; g.box(w, h, d, 0, 0.06, 0, L.metal, { bev: 0.01, max: 0.4 }); for (const a of [-1, 1]) for (const b of [-1, 1]) g.cyl(0.025, 0.06, a * 0.28, 0, b * 0.2, L.rubber, { seg: 12 });
    g.box(0.5, 0.06, 0.02, 0, 0.84, d / 2 + 0.004, L.black, { bev: 0.006 }); g.box(0.46, 0.012, 0.012, 0, 0.87, d / 2 + 0.014, L.steel, { bev: 0.002 }); g.print(0.4, 0.144, 0, 0.62, d / 2 + 0.0015, lsheet('returns'), 0.4); g.box(0.6, 0.48, 0.006, 0, 0.12, d / 2 + 0.003, surf('#2c5240', 0.4, 0.12), { bev: 0.002 }); g.box(0.12, 0.02, 0.02, 0, 0.5, d / 2 + 0.016, L.steel, { bev: 0.004 });
  },
  bookcart(g) { cart(g); },
  readingtable(g) { // oak top, dark green frame, six chairs
    const w = 2.0; const d = 1.0; const h = 0.73; g.box(w, 0.032, d, 0, h - 0.032, 0, L.oakLt, { bev: 0.006, max: 0.5 }); g.box(w - 0.1, 0.07, d - 0.1, 0, h - 0.1, 0, L.dark, { bev: 0.003, max: 0.5 }); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(0.05, h - 0.07, 0.05, a * (w / 2 - 0.08), 0, b * (d / 2 - 0.08), L.dark, { bev: 0.004 });
    g.part('work', () => { for (const a of [-0.6, 0, 0.6]) { chair(g, a, 0.62, PI); chair(g, a, -0.62, 0); } });
  },
  computer(g) { // a stand-up search kiosk
    const w = 0.9; const d = 0.5; const h = 0.95; g.box(w, 0.03, d, 0, h - 0.03, 0, L.top, { bev: 0.006 }); g.box(w - 0.04, h - 0.03, 0.03, 0, 0, -d / 2 + 0.03, L.dark, { bev: 0.004 }); for (const s of [-1, 1]) g.box(0.03, h - 0.03, d - 0.04, s * (w / 2 - 0.03), 0, 0, L.dark, { bev: 0.004 });
    g.part('work', () => { g.at(0, h, -0.08, () => monitor(g, 'pc', 0.52, 0.33)); g.at(0, h, 0.13, () => keyboard(g)); g.at(0.3, h, 0.14, () => { g.box(0.06, 0.015, 0.1, 0, 0, 0, L.white, { bev: 0.006 }); }); g.at(-0.34, h, 0.08, () => { g.box(0.1, 0.04, 0.08, 0, 0, 0, L.paper, { bev: 0.004 }); g.cyl(0.004, 0.14, 0.08, 0, 0, L.black, { seg: 6 }); }); });
  },
  whiteboard(g) { g.at(0, 1.55, -0.04, () => { const w = 1.4; const h = 0.75; g.part('work', () => g.print(w, h, 0, 0, 0.0152, lsheet('board'), 0.8)); g.box(w, h, 0.004, 0, -h / 2, 0.012, surf('#5c7a4e', 0.9, 0, FABRIC), { bev: 0, max: 0.5 }); g.box(w + 0.06, h + 0.06, 0.014, 0, -h / 2 - 0.03, 0.007, L.oak, { bev: 0.003, max: 0.6 }); for (const q of [-1, 1]) { g.box(0.035, h + 0.07, 0.03, q * (w / 2 + 0.017), -h / 2 - 0.035, 0.015, L.oak, { bev: 0.004 }); g.box(w, 0.035, 0.03, 0, q * (h / 2 + 0.017) - 0.017, 0.015, L.oak, { bev: 0.004 }); } }); },
  plant(g) { fig(g, { h: 1.6, seed: 8, pot: L.dark }); },
  door(g) { // oak door with a tall glass strip, in a dark green frame
    const w = 0.96; const h = 2.1; for (const a of [-1, 1]) g.box(0.07, h + 0.07, 0.12, a * (w / 2 + 0.035), 0, 0, L.dark, { bev: 0.004, max: 0.5 }); g.box(w + 0.14, 0.07, 0.12, 0, h, 0, L.dark, { bev: 0.004 }); g.box(w, h - 0.01, 0.045, 0, 0.006, 0, L.oak, { bev: 0.004, max: 0.4 });
    g.box(0.16, 1.1, 0.006, 0.2, 0.9, 0.024, L.glass, { bev: 0, max: 0.4 }); for (const a of [-1, 1]) { g.box(0.02, 1.12, 0.012, 0.2 + a * 0.09, 0.89, 0.026, L.dark); g.box(0.2, 0.02, 0.012, 0.2, a > 0 ? 2.0 : 0.88, 0.026, L.dark); }
    g.rod([-0.36, 0.85, 0.05], [-0.36, 1.25, 0.05], 0.014, L.steel, { seg: 12 }); for (const y of [0.88, 1.22]) g.rod([-0.36, y, 0.02], [-0.36, y, 0.05], 0.008, L.steel); g.box(w, 0.2, 0.003, 0, 0.012, 0.024, L.steel, { bev: 0 });
  },
};
export const LIB_TYPES = Object.keys(P);
export function buildLibProp(type, size = [0.8, 0.6]) { const g = new Geo(); g.fine = true; if (P[type]) P[type](g); else g.box(size[0], 0.75, size[1], 0, 0, 0, L.oak); return g; }
export { pillow, ivy, potPlant, fig, K };
