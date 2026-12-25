// Making cardboard boxes: the printed sheet with its folding lines, the folded box, glue and brushes. Real sizes in metres.
import { MAT, surf, seeded } from './geo.js';

const { CARTON, WOOD, METAL } = MAT;
export const K = { kraft: surf('#b98e5f', 0.88, 0, CARTON), kraft2: surf('#ab8052', 0.9, 0, CARTON), line: surf('#7d5a36', 0.95), cut: surf('#d8b486', 0.9, 0, CARTON), ink: surf('#2f4f6d', 0.7), glue: surf('#f7f3e6', 0.12), pot: surf('#f0efe9', 0.35), cap: surf('#2c5ea3', 0.4), band: surf('#f4f2ea', 0.5), wood: surf('#c49a62', 0.6, 0, WOOD), hair: surf('#e8dcc0', 0.85), dark: surf('#4a3a2a', 0.9), steel: surf('#b9bec1', 0.3, 1, METAL), red: surf('#b8322a', 0.45) };

/** The sheet for one box: four walls in a row (short, long, short, long) and a narrow glue tab at the left. x from the first folding line. */
export const BLANK = { t: 0.004, s: 0.16, l: 0.24, h: 0.18, f: 0.08, tab: 0.03 };
const { t, s, l, h, f, tab } = BLANK; const D = h + 2 * f; export const WIDE = 2 * (s + l) + tab; export const FLAT = { w: s + l, d: D };
/** One wall with its two flaps between x0 and x1; top face at y = 0. */
function wall(g, x0, x1) {
  const w = x1 - x0; const x = (x0 + x1) / 2; g.box(w, t, h, x, -t, 0, K.kraft, { bev: 0 });
  for (const q of [-1, 1]) { g.box(w - 0.007, t, f, x, -t, q * (h + f) / 2, K.kraft, { bev: 0.0008 }); for (const y of [0, -t - 0.0003]) g.box(w - 0.004, 0.0003, 0.0022, x, y, q * h / 2, K.line, { bev: 0 }); }
}
const crease = (g, x) => { for (const y of [0, -t - 0.0003]) g.box(0.0026, 0.0003, h, x, y, 0, K.line, { bev: 0 }); };
/** The left wall that is folded over first, with the glue tab; it turns about x = 0. */
export function leftWall(g) { wall(g, -s, 0); g.box(tab, t * 0.6, h - 0.024, -s - tab / 2, -t * 0.8, 0, K.cut, { bev: 0.0008 }); crease(g, -s); }
/** The two walls that stay on the table: x from 0 to l + s. */
export function midWalls(g) { wall(g, 0, l); wall(g, l, l + s); for (const x of [0, l, l + s]) crease(g, x); }
/** The right wall that closes the box; it turns about x = 0 and reaches to the right. */
export function rightWall(g) { wall(g, 0, l); }
/** The whole sheet, its middle at the origin. */
export function blank(g) { const x0 = -WIDE / 2 + tab + s; g.at(x0, 0, 0, () => { leftWall(g); midWalls(g); g.at(l + s, 0, 0, () => rightWall(g)); }); }
/** A pile of n sheets lying on y = 0 (seen from afar or below the top one: edges only). */
export function blankPile(g, n, seed = 1) { const r = seeded(seed); for (let i = 0; i < n; i++) g.box(WIDE + (r() - 0.5) * 0.004, 0.0052, D, (r() - 0.5) * 0.006, i * 0.0056, (r() - 0.5) * 0.006, i % 2 ? K.kraft : K.kraft2, { bev: 0.0008 }); }
/** A glued box lying flat; k scales it, origin = middle of its underside. */
export function flatOne(g, k = 1) { const w = FLAT.w * k; const d = D * k; const hh = h * k; g.box(w, 0.009, d, 0, 0, 0, K.kraft, { bev: 0.002 }); for (const q of [-1, 1]) { g.box(w, 0.0003, 0.0024, 0, 0.009, q * hh / 2, K.line, { bev: 0 }); g.box(0.005, 0.0004, (d - hh) / 2, w / 2 - l * k, 0.009, q * (d + hh) / 4, K.dark, { bev: 0 }); } g.box(0.0022, 0.0003, hh, w / 2 - l * k, 0.009, 0, K.line, { bev: 0 }); }
/** n finished boxes on each other, tied with a band when tied is set. */
export function flatPile(g, n, k = 1, tied = false, seed = 2) { const r = seeded(seed); const w = FLAT.w * k; const d = D * k; const top = n * 0.0098; for (let i = 0; i < n - 1; i++) g.box(w + (r() - 0.5) * 0.003, 0.0092, d + (r() - 0.5) * 0.003, (r() - 0.5) * 0.004, i * 0.0098, (r() - 0.5) * 0.004, i % 2 ? K.kraft : K.kraft2, { bev: 0.0016 }); g.at(0, top - 0.0098, 0, () => flatOne(g, k)); if (tied) for (const x of [-0.24, 0.24]) { g.box(0.014, 0.0008, d + 0.008, x * w, top, 0, K.band, { bev: 0 }); for (const q of [-1, 1]) g.box(0.014, top, 0.0008, x * w, 0, q * (d / 2 + 0.0036), K.band, { bev: 0 }); } }
/** Glue brush: bristles stand on the origin, the handle leans back. */
export function glueBrush(g) { g.box(0.036, 0.03, 0.013, 0, 0, 0, K.hair, { bev: 0.004 }); g.box(0.034, 0.005, 0.011, 0, 0, 0, K.glue, { bev: 0.002 }); g.box(0.04, 0.022, 0.017, 0, 0.028, 0, K.steel, { bev: 0.003 }); g.at(0, 0.048, 0, () => g.lathe([[0.008, 0], [0.0095, 0.02], [0.0075, 0.06], [0.0105, 0.12], [0.007, 0.142], [0, 0.146]], 0, 0, 0, K.wood, { seg: 14 }), 0, 0.5); }
/** Open pot of paper glue. */
export function gluePot(g) { g.lathe([[0, 0], [0.046, 0], [0.05, 0.006], [0.05, 0.078], [0.053, 0.082], [0.047, 0.084], [0.045, 0.062], [0, 0.062]], 0, 0, 0, K.pot, { seg: 30 }); g.cyl(0.0448, 0.001, 0, 0.0625, 0, K.glue, { seg: 28 }); g.lathe([[0.0506, 0.02], [0.0506, 0.056]], 0, 0, 0, K.cap, { seg: 30 }); }
/** Bench brush for paper scraps: bristles down, origin under their middle. */
export function handBrush(g) { g.box(0.15, 0.036, 0.034, 0, 0, 0, K.hair, { bev: 0.006 }); g.box(0.156, 0.02, 0.04, 0, 0.034, 0, K.wood, { bev: 0.006 }); g.at(0.07, 0.044, 0, () => g.lathe([[0.013, 0], [0.01, 0.03], [0.012, 0.09], [0.008, 0.12], [0, 0.124]], 0, 0, 0, K.wood, { seg: 14 }), 0, 0, -1.25); }
/** Small bits of cardboard left from cutting. */
export function scrap(g, seed = 1) { const r = seeded(seed); for (let i = 0; i < 3; i++) g.at((r() - 0.5) * 0.04, 0.001 + i * 0.0014, (r() - 0.5) * 0.035, () => g.box(0.012 + r() * 0.03, 0.0026, 0.005 + r() * 0.012, 0, 0, 0, i % 2 ? K.kraft : K.cut, { bev: 0.0006 }), r() * 6.28); }

/** The things on the bench when nobody works there. */
export function benchGoods(g, y) { g.at(-0.08, y + t, 0.05, () => blank(g)); g.at(0.68, y, 0, () => blankPile(g, 12), -Math.PI / 2); g.at(-0.7, y, 0.05, () => flatPile(g, 7)); g.at(0.3, y, -0.32, () => gluePot(g)); g.at(0.42, y, -0.3, () => { g.at(0, 0.012, 0, () => glueBrush(g), 0.4, 1.45); }); }
