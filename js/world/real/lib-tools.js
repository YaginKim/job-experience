// Small things handled in the library's tasks, at real size (metres). Each one is drawn around its own origin.
import { MAT, surf } from './geo.js';
import { lsheet } from './lib-layout.js';
import { L, pillow } from './lib-props.js';
import { guest } from './cafe-tools.js';
import { T } from './meal-tools.js';

const { FABRIC, PRINT, GLOW, RUBBER } = MAT; const PI = Math.PI; const HALF = PI / 2;
export const B = {
  bookEnd: surf('#b9dc4e', 0.45), // lime, so it stands out from the dark green cart
  pages: surf('#efe8d6', 0.85), board: surf('#24302a', 0.5), red: surf('#d94a3a', 0.25, 0.25, GLOW), green: surf('#3aa05a', 0.3, 0.3, GLOW), yellow: surf('#e7b52f', 0.5), cork: surf('#b88c5c', 0.95, 0, FABRIC),
  pin: [surf('#d23b2c', 0.3), surf('#2f6fb5', 0.3), surf('#e7b52f', 0.3), surf('#3f9a52', 0.3)], steel: surf('#c4c8c6', 0.3, 1), wood: surf('#c99a62', 0.5, 0, MAT.VENEER), kraft: surf('#c8a273', 0.88, 0, MAT.CARTON),
  pen: surf('#2f6fb5', 0.3), lead: surf('#2a2a2a', 0.4), memo: surf('#fff3a8', 0.8), case: surf('#e46a8a', 0.6, 0, FABRIC), zip: surf('#e9e3d6', 0.4), grey: surf('#9aa19c', 0.5), rubber: surf('#1d1e1d', 0.85, 0, RUBBER),
};
const printed = (r = 0.5) => ({ c: [0.6, 0.58, 0.52], r, m: 0, t: PRINT });

/** A book standing on its foot: spine towards +Z at z = 0, front cover facing +X; w thick, h tall, d deep. */
export function bookBody(g, w, h, d, cover) {
  const c = 0.0022; g.box(w - 2 * c, h - 0.006, d - 0.004, 0, 0.003, -d / 2 - 0.002, B.pages, { bev: 0, max: 9 });
  for (const s of [-1, 1]) g.box(c, h, d - 0.002, s * (w / 2 - c / 2), 0, -d / 2 - 0.001, cover, { bev: 0, max: 9 });
  g.box(w, h, 0.003, 0, 0, -0.0015, cover, { bev: 0, max: 9 });
}
/** Hand-held barcode scanner standing in its cradle; its window looks towards +Z. */
export function handScanner(g) {
  g.box(0.08, 0.02, 0.1, 0, 0, 0, L.black, { bev: 0.008 }); g.at(0, 0.02, -0.02, () => { g.box(0.045, 0.1, 0.04, 0, 0, 0, L.black, { bev: 0.012 }); g.at(0, 0.1, 0.01, () => { g.box(0.07, 0.055, 0.085, 0, 0, 0.012, L.black, { bev: 0.014 }); g.box(0.052, 0.03, 0.003, 0, 0.012, 0.056, B.red, { bev: 0 }); }, 0, -0.5); }, 0, -0.25);
}
/** Small receipt printer, paper coming out on top. */
export function slipPrinter(g) { g.box(0.12, 0.09, 0.16, 0, 0, 0, L.white, { bev: 0.012 }); g.box(0.1, 0.004, 0.03, 0, 0.09, 0.03, L.black, { bev: 0.001 }); g.box(0.012, 0.004, 0.012, 0.04, 0.09, -0.05, B.green, { bev: 0 }); }
/** Library card lying flat, its picture up. */
export function libCard(g) { g.box(0.086, 0.0014, 0.054, 0, 0, 0, L.green, { bev: 0, max: 9 }); g.patch([-0.043, 0.0016, 0.027], [0.086, 0, 0], [0, 0, -0.054], printed(0.35), { max: 9, rect: lsheet('card') }); }
/** Paper slip lying flat; the kit prints on it. */
export function slip(g, w = 0.07, d = 0.11) { g.box(w, 0.0008, d, 0, 0, 0, L.paper, { bev: 0, max: 9 }); }
/** L-shaped steel book end: its foot slides under the books (-X), the upright stands at x = 0. */
export function bookEnd(g) { g.box(0.12, 0.002, 0.12, -0.06, 0, 0, B.steel, { bev: 0 }); g.box(0.002, 0.2, 0.12, 0, 0, 0, B.steel, { bev: 0 }); g.box(0.007, 0.2, 0.12, 0.0045, 0, 0, B.bookEnd, { bev: 0.001 }); }
/** Yellow sticky-note pad and a pencil. */
export function memoPad(g) { for (let i = 0; i < 6; i++) g.box(0.076, 0.0012, 0.076, 0, i * 0.0012, 0, B.memo, { bev: 0, max: 9 }); }
export function pencil(g) { g.at(0, 0, 0, () => { g.cyl(0.0035, 0.15, 0, 0, 0, B.pen, { seg: 6 }); g.lathe([[0.0035, 0.15], [0.0012, 0.168], [0, 0.17]], 0, 0, 0, B.wood, { seg: 6 }); g.cyl(0.0036, 0.012, 0, -0.012, 0, surf('#f2a0b4', 0.7), { seg: 8 }); }, 0, 0, -HALF); }
/** A pencil case left on a table. */
export function pencilCase(g) { pillow(g, 0.2, 0.05, 0.07, 0, 0, 0, B.case, { e: 0.45, f: 0.6 }); g.box(0.18, 0.004, 0.006, 0, 0.048, 0, B.zip, { bev: 0.001 }); g.box(0.012, 0.012, 0.004, 0.07, 0.044, 0.034, B.steel, { bev: 0.002 }); }
/** A crumpled snack wrapper. */
export function wrapper(g) { g.skin((u, v) => { const a = u * 2 * PI; const b = (v - 0.5) * PI; const r = 0.03 * (1 + 0.25 * Math.sin(a * 5 + v * 7) * Math.cos(b * 3)); return [Math.cos(a) * Math.cos(b) * r * 1.6, 0.018 + Math.sin(b) * r * 0.6, Math.sin(a) * Math.cos(b) * r]; }, 18, 9, surf('#d84a3a', 0.25, 0.4)); }
/** Box for things left behind, open at the top; the kit prints its label. */
export function lostBox(g) { const w = 0.36; const d = 0.26; const h = 0.22; g.box(w, 0.01, d, 0, 0, 0, B.kraft); for (const s of [-1, 1]) { g.box(w, h, 0.008, 0, 0, s * (d / 2 - 0.004), B.kraft, { bev: 0.001 }); g.box(0.008, h, d, s * (w / 2 - 0.004), 0, 0, B.kraft, { bev: 0.001 }); } }
/** Push pin, its point towards -Z. */
export function pushPin(g, k = 0) { g.at(0, 0, 0, () => { g.lathe([[0, 0.012], [0.006, 0.011], [0.006, 0.009], [0.003, 0.007], [0.0035, 0.003], [0.005, 0.0015], [0, 0.0005]], 0, 0, 0, B.pin[k % 4], { seg: 14, sharp: false }); }, 0, HALF); }
/** Spirit level: an aluminium bar with the bubble window on top; the kit shows the bubble. */
export function spiritLevel(g, w = 0.3) { g.box(w, 0.025, 0.018, 0, 0, 0, surf('#d9a62a', 0.35, 0.6), { bev: 0.003 }); g.box(0.06, 0.012, 0.004, 0, 0.007, 0.009, surf('#c8e6a0', 0.1), { bev: 0.001 }); }
/** A see-through bubble for the level. */
export function bubble(g) { pillow(g, 0.014, 0.006, 0.003, 0, 0, 0, surf('#ffffff', 0.1), { e: 1, nu: 10, nv: 6 }); }
/** Standing A-frame board for the study rooms; the kit prints its face. Face towards +Z, 0.5 × 0.7 m on a stand. */
export function aBoard(g) { for (const s of [-1, 1]) g.rod([s * 0.24, 0, -0.18], [s * 0.24, 1.25, 0.02], 0.012, L.dark); g.box(0.56, 0.76, 0.02, 0, 0.5, 0.0, L.dark, { bev: 0.006 }); }
/** Noise meter for the reading room: a little box with a display facing +Z. */
export function noiseMeter(g) { g.box(0.16, 0.1, 0.06, 0, 0, 0, L.white, { bev: 0.01 }); g.at(0, 0.0, -0.02, () => g.box(0.12, 0.03, 0.06, 0, 0, 0, L.white, { bev: 0.006 }), -0.3); }
/** Hard-wearing tray for returned books. */
export function bookBin(g, w = 0.44, d = 0.3, h = 0.16) { g.box(w, 0.012, d, 0, 0, 0, L.green); for (const s of [-1, 1]) { g.box(w, h, 0.01, 0, 0, s * (d / 2 - 0.005), L.green, { bev: 0.002 }); g.box(0.01, h, d, s * (w / 2 - 0.005), 0, 0, L.green, { bev: 0.002 }); } g.box(w + 0.01, 0.012, 0.016, 0, h - 0.006, d / 2, L.green, { bev: 0.004 }); }
/** Small yellow crate for books that need mending. */
export function repairBox(g) { const w = 0.36; const d = 0.28; const h = 0.2; g.box(w, 0.01, d, 0, 0, 0, B.yellow); for (const s of [-1, 1]) { g.box(w, h, 0.01, 0, 0, s * (d / 2 - 0.005), B.yellow, { bev: 0.002 }); g.box(0.01, h, d, s * (w / 2 - 0.005), 0, 0, B.yellow, { bev: 0.002 }); } }
/** Kiosk-style monitor on its foot, screen towards +Z; the kit lays its own picture on the glass at (0, 0.36 + fy, 0.004). */
export const SCREEN = { w: 0.5, h: 0.31, y: 0.36, z: 0.003 };
export function screenFrame(g, w = SCREEN.w, h = SCREEN.h) { g.box(0.2, 0.012, 0.16, 0, 0, 0, L.black, { bev: 0.004 }); g.box(0.04, 0.2, 0.03, 0, 0.012, -0.03, L.black, { bev: 0.004 }); g.box(w + 0.02, h + 0.02, 0.025, 0, SCREEN.y - h / 2 - 0.01, -0.0125, L.black, { bev: 0.004 }); }

/** Somebody sitting on a chair whose seat is 0.45 high: hips at z = -0.3 like a standing person, knees forward. */
export function sitter(g, { sweater = surf('#39506b', 0.95, 0, FABRIC), hair, long = false, reach = 0.1, wide = 0.15 } = {}) {
  g.at(0, 0.88, 0, () => guest(g, { sweater, hair, long, top: 0.44, spread: wide, reach, mask: null }));
  for (const s of [-1, 1]) { g.at(s * 0.088, 0.5, -0.36, () => g.loft([[0, 0, 0, 0.07, 0.068], [0, 0.22, 0, 0.064, 0.064], [0, 0.44, 0, 0.058, 0.056]], T.pants, { seg: 18 }), 0, HALF); g.loft([[s * 0.088, 0.08, 0.08, 0.044, 0.05], [s * 0.088, 0.3, 0.08, 0.052, 0.056], [s * 0.088, 0.47, 0.07, 0.058, 0.062]], T.pants, { seg: 18 }); g.loft([[s * 0.088, 0, 0.13, 0.046, 0.12], [s * 0.088, 0.03, 0.13, 0.05, 0.125], [s * 0.088, 0.06, 0.11, 0.046, 0.09], [s * 0.088, 0.09, 0.08, 0.044, 0.05]], T.shoe, { seg: 18 }); }
}
