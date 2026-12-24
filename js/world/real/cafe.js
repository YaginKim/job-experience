// 포딩 카페: a small café inside a school, ivory plaster, one wall all glass, low afternoon sun.
// Plain data like workshop.js, shared by the renderer and the light baker.
import { Geo, MAT, surf, hex } from './geo.js';
import { walls, wallSheet, propOutline, placeKey } from './workshop.js';
import { csheet, ART } from './cafe-layout.js';
import * as P from './cafe-props.js';
import { cafeOven, cafeOvenGlass, CAFE_OVEN } from './bakery-props.js';

const { K } = P;
export const H = 3;
export const VERSION = 'cafe-2'; // raise when the model or the light changes
const deg = Math.PI / 180;

// A low sun to the south-west: it comes in through the glass, runs along the floor and climbs the north wall.
const EL = 12.5 * deg; const AZ = 37 * deg;
const LIGHT = {
  sunDir: [-Math.cos(EL) * Math.cos(AZ), Math.sin(EL), Math.cos(EL) * Math.sin(AZ)], sunE: [16, 12.3, 8.3], glass: 0.88,
  lampL: [60, 41, 23.5],      // about 3300 K, as seen by a camera balanced a little cooler
  glow: [8.4, 5.2, 2.6], wb: [0.955, 1, 1.24],       // what a shining surface looks like to the camera
};
export const layoutKey = place => placeKey(place, VERSION);

/** Panes of the glass wall, between slim ivory mullions. */
function glassWall(g, o, n) {
  const w = o.u1 - o.u0; const h = o.v1 - o.v0; const f = K.ivory; const t = 0.05; const q = w / n;
  g.at(o.u0, o.v0, 0, () => {
    g.box(w, t, 0.12, w / 2, 0, -0.05, f, { bev: 0.004, max: 1 }); g.box(w, t, 0.12, w / 2, h - t, -0.05, f, { bev: 0.004, max: 1 });
    for (let i = 0; i <= n; i++) g.box(t, h - 2 * t, 0.12, Math.min(w - t / 2, Math.max(t / 2, i * q)), t, -0.05, f, { bev: 0.004, max: 0.6 });
    for (const i of [1, 3]) { const x = q * (i + 0.5); for (const s of [-1, 1]) g.box(0.035, h - 2 * t, 0.05, x + s * (q / 2 - t / 2 - 0.0175), t, -0.05, f, { bev: 0.003, max: 0.6 }); for (const y of [t, h - t - 0.035]) g.box(q - t - 0.07, 0.035, 0.05, x, y, -0.05, f, { bev: 0.003, max: 0.6 }); g.rod([x - q / 2 + 0.06, 0.95, 0.0], [x - q / 2 + 0.06, 1.1, 0.0], 0.008, K.brass); }
    g.box(w + 0.1, 0.03, 0.16, w / 2, -0.03, 0.05, f, { bev: 0.006, max: 1 });
  });
}
/** Linen curtain pulled aside, hanging in deep folds. */
function curtain(g, u0, u1, top, foot, z) {
  const w = u1 - u0; const n = 7; g.skin((u, v) => { const a = u * n * 2 * Math.PI; const k = 0.75 + 0.25 * v; return [u0 + w * u + Math.sin(a * 2) * 0.012, foot + (top - foot) * v, z + Math.sin(a) * 0.045 * k + Math.sin(a * 0.31 + v * 2) * 0.012]; }, n * 10, 10, surf('#f3ead8', 0.95, 0, MAT.SHEER), { two: true });
}

export function describe(place, sizeOf = () => [0.8, 0.6]) {
  const W = place.width; const D = place.depth; const ws = walls(W, D); const [wn, wsouth, ww, we] = ws;
  const wallSurf = surf(place.wall, 0.85, 0, MAT.PLASTER); const floorSurf = surf(place.floor, 0.4, 0, MAT.PLANK); const ceilSurf = surf('#f2eadb', 0.9, 0, MAT.PLASTER);
  const glass = { u0: 0.55, u1: D - 0.55, v0: 0.1, v1: 2.62 }; ww.open.push(glass); const bays = Math.max(2, Math.round((glass.u1 - glass.u0) / 1.8));

  const charts = []; const shell = []; const flat = new Geo(); const toWorld = (w, g) => new Geo().add(g, w.o[0], 0, w.o[2], w.ry);
  const chart = (id, o, e1, e2, n, res) => { charts.push({ id, o, e1, e2, n, res }); return charts.length - 1; };
  const f = new Geo(); f.patch([-W / 2 - 0.04, 0, D / 2 + 0.04], [W + 0.08, 0, 0], [0, 0, -D - 0.08], floorSurf, { max: 1 });
  shell.push({ chart: chart('floor', [-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], [0, 1, 0], 20), geo: f });
  const c = new Geo(); c.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 1 });
  shell.push({ chart: chart('ceil', [-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], [0, -1, 0], 10), geo: c });
  flat.patch([-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], floorSurf, { max: 99 }); flat.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 99 });
  for (const w of ws) { const g = new Geo(); wallSheet(g, w, wallSurf, false, H); shell.push({ chart: chart(w.id, w.o, w.e.map(v => v * w.L), [0, H, 0], w.n, 18), geo: toWorld(w, g) }); flat.add(toWorld(w, g)); }
  // the rust carpet is painted by the floor's shader; here it only colours the light that leaves it
  const rug = [Math.max(-W / 2 + 0.45, -5.45), -1.15, -2.75, Math.min(D / 2 - 0.5, 4.25)]; flat.patch([rug[0], 0.002, rug[3]], [rug[2] - rug[0], 0, 0], [0, 0, rug[1] - rug[3]], surf('#a0492c', 0.95), { max: 99 });

  // ---- fixed parts
  const st = new Geo(); const solids = []; const panes = []; const lamps = []; const onWall = (w, fn) => { const g = new Geo(); fn(g); st.add(g, w.o[0], 0, w.o[2], w.ry); };
  const block = (x, z, w, d) => solids.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  const overlaps = (x, z, w, d) => place.props.some(p => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); return Math.abs(p.x - x) < (a + w) / 2 - 0.02 && Math.abs(p.z - z) < (b + d) / 2 - 0.02; });
  /** Furniture that is not a prop: it gives way when a prop has been put in its place. */
  const stand = (x, z, w, d, fn, ry = 0, solid = true) => { if (Math.abs(x) + w / 2 > W / 2 + 0.02 || Math.abs(z) + d / 2 > D / 2 + 0.02 || overlaps(x, z, w, d)) return false; st.at(x, 0, z, () => fn(st), ry); if (solid) block(x, z, w, d); return true; };
  const at = t => place.props.filter(p => p.type === t); const prop = t => at(t)[0];
  for (const w of ws) onWall(w, (g) => {
    for (const o of w.open) glassWall(g, o, bays);
  });
  onWall(ww, (g) => { curtain(g, 0.1, 0.82, 2.74, 0.02, 0.12); curtain(g, D - 0.82, D - 0.1, 2.74, 0.02, 0.12); g.box(D - 0.1, 0.26, 0.03, D / 2, H - 0.26, 0.23, K.ivory, { bev: 0.004, max: 0.5 }); g.box(D - 0.1, 0.014, 0.03, D / 2, 2.77, 0.12, K.white); g.box(D - 0.16, 0.008, 0.014, D / 2, H - 0.02, 0.19, P.glowing(0.5), { bev: 0, max: 1 }); });
  lamps.push({ o: [-W / 2 + 0.18, H - 0.022, -D / 2 + 0.2], e1: [0.02, 0, 0], e2: [0, 0, D - 0.4], n: [0, -1, 0], area: 0.02 * (D - 0.4), L: [20, 13.2, 7.2] });

  // beams, plain and broad
  const bx = 2.7; const bz = 1.15; st.box(W, 0.26, 0.34, 0, H - 0.26, bz, K.ivory, { bev: 0.006, max: 0.4 }); st.box(0.34, 0.26, D / 2 + bz - 0.17, bx, H - 0.26, (bz - 0.17 - D / 2) / 2, K.ivory, { bev: 0.006, max: 0.4 });

  // ---- the bar: whatever props stand in line are joined by plain counters and one header above
  const front = [prop('cafecounter'), prop('pastry')].filter(Boolean); const fz = front.length ? front[0].z : null; const inRow = front.filter(p => Math.abs(p.z - fz) < 0.3 && p.rot % 180 === 0); const pend = [];
  if (inRow.length) {
    const xs = inRow.map(p => [p.x - sizeOf(p.type)[0] / 2, p.x + sizeOf(p.type)[0] / 2]).sort((a, b) => a[0] - b[0]); const x0 = xs[0][0]; const x1 = xs[xs.length - 1][1]; const turn = inRow[0].rot % 360 ? Math.PI : 0; const back = turn ? 1 : -1; // where the guests are
    for (let i = 0; i + 1 < xs.length; i++) { const w = xs[i + 1][0] - xs[i][1]; if (w > 0.06) stand((xs[i][1] + xs[i + 1][0]) / 2, fz, w, 0.7, g => P.cabinet(g, w, 0.7, 0.94, { hall: true }), turn); }
    const end = x1 + 1.1; if (stand((x1 + end) / 2, fz, end - x1, 0.7, (g) => { const w = end - x1; P.cabinet(g, w, 0.7, 0.94, { hall: true }); g.box(w, 0.018, 0.2, 0, 0.94, -0.27, K.walnut, { bev: 0.004, max: 0.3 }); g.at(0.12, 0.958, -0.28, () => { g.box(0.32, 0.1, 0.012, 0, 0, 0, K.walnut); g.at(0, 0.05, -0.0075, () => g.print(0.31, 0.093, 0, 0, 0, csheet('pickup'), 0.6), Math.PI); }); g.at(-0.3, 0.94, 0.05, () => { P.serveTray(g); for (const [a, b] of [[-0.12, 0.02], [0.0, -0.05], [0.12, 0.03]]) g.at(a, 0.009, b, () => P.paperCup(g)); }); g.at(0.36, 0.94, 0.08, () => P.jar(g, 0.06, 0.2, surf('#c08a4a', 0.5, 0, MAT.CRUST))); }, turn)) xs.push([x1, end]);
    const X1 = xs[xs.length - 1][1]; const w = X1 - x0 + 0.5; const cx = (x0 + X1) / 2; st.box(w, 0.42, 0.26, cx, H - 0.42, fz, K.ivory, { bev: 0.006, max: 0.4 }); st.at(cx, H - 0.22, fz + back * 0.131, () => { st.box(1.86, 0.36, 0.02, 0, -0.18, 0.01, K.walnut, { bev: 0.004, max: 0.4 }); st.print(1.84, 0.336, 0, 0, 0.0208, csheet('sign'), 0.45); for (const a of [-0.6, 0.6]) { st.rod([a, 0.175, 0.01], [a, 0.19, 0.12], 0.006, K.brass); st.at(a, 0.18, 0.13, () => st.lathe([[0.028, -0.026], [0.03, -0.024], [0.014, 0.026], [0, 0.028]], 0, 0, 0, K.brass, { seg: 18 }), 0, -0.6); } }, back < 0 ? Math.PI : 0);
    for (const t of [0.14, 0.5, 0.86]) pend.push([x0 + (X1 - x0) * t, 1.98, fz + back * 0.0, H - 0.42]);
  }
  // back counter along the north wall
  const row = place.props.filter(p => ['espresso', 'sink', 'fridge'].includes(p.type) && Math.abs(p.z + D / 2) < 0.6 && p.rot % 360 === 0).map(p => ({ t: p.type, a: p.x - sizeOf(p.type)[0] / 2, b: p.x + sizeOf(p.type)[0] / 2 })).sort((a, b) => a.a - b.a);
  if (row.length) {
    const X0 = Math.max(-W / 2 + 0.4, row[0].a - 0.9); const zc = -D / 2 + 0.33; const runs = []; let u = X0; for (const r of row) { if (r.a - u > 0.06) runs.push([u, r.a]); u = Math.max(u, r.b); }
    runs.forEach(([a, b], i) => { const w = b - a; stand((a + b) / 2, zc, w - 0.004, 0.62, (g) => {
      P.cabinet(g, w, 0.62, 0.92); if (i === 0) { g.at(-w / 2 + 0.2, 0.92, -0.06, () => { for (let k = 0; k < 2; k++) beanBag(g, k * 0.02, -k * 0.13, k * 0.1); }); g.at(w / 2 - 0.2, 0.92, -0.02, () => { for (let k = 0; k < 9; k++) g.at(0, k * 0.011, 0, () => P.paperCup(g, { lid: false })); }); g.at(w / 2 - 0.33, 0.92, 0.06, () => { for (let k = 0; k < 6; k++) g.at(0, k * 0.011, 0, () => P.paperCup(g, { lid: false, h: 0.09, r: 0.037 })); }); }
      else if (w > 1) { g.at(-w / 2 + 0.2, 0.92, -0.08, () => kettle(g)); ['#5b2f16', '#8a5a24', '#c79a4a'].forEach((h, k) => g.at(-w / 2 + 0.42 + k * 0.1, 0.92, -0.14, () => P.bottle(g, surf(h, 0.12), csheet('logo')))); g.at(0.1, 0.92, -0.1, () => P.jar(g, 0.055, 0.2, K.bean)); g.at(0.25, 0.92, -0.12, () => P.jar(g, 0.055, 0.17, surf('#7c9a50', 0.9))); g.at(0.48, 0.92, 0.02, () => blender(g)); g.at(w / 2 - 0.16, 0.92, -0.06, () => P.potPlant(g, 1, 8)); }
    }); });
    const Xe = row[row.length - 1].b; const fr = row.filter(r => r.t === 'fridge'); let a = X0; for (const r of [...fr, { a: Xe, b: Xe }]) { if (r.a - a > 0.1) st.box(r.a - a, 0.5, 0.012, (a + r.a) / 2, 0.92, -D / 2 + 0.006, K.tile, { bev: 0, max: 0.4 }); a = r.b; } // tiled splash-back
    // two walnut shelves where the wall is free
    const menu = place.props.filter(p => p.type === 'whiteboard' && Math.abs(p.z + D / 2) < 0.6); const gap = runs.find(([p, q]) => q - p > 1 && !menu.some(m => Math.abs(m.x - (p + q) / 2) < 1.2)); if (gap) for (const [k, y] of [1.56, 1.95].entries()) { const w = gap[1] - gap[0] - 0.1; st.at((gap[0] + gap[1]) / 2, y, -D / 2 + 0.12, () => { st.box(w, 0.028, 0.22, 0, 0, 0, K.walnut, { bev: 0.004, max: 0.3 }); for (const q of [-1, 1]) { st.box(0.016, 0.14, 0.016, q * (w / 2 - 0.12), -0.13, -0.1, K.brass); st.box(0.016, 0.016, 0.18, q * (w / 2 - 0.12), -0.016, -0.02, K.brass); } shelfGoods(st, w, k); }); }
  }

  // ---- places to sit
  const tables = at('cafetable'); const chair2 = (g, flip) => { P.walnutChair(g, -0.28, 0.55, Math.PI + 0.06 * flip); P.walnutChair(g, 0.28, 0.57, Math.PI - 0.1); P.walnutChair(g, 0.02, -0.56, 0.05); };
  stand(-4.15, 0.15, 1.25, 1.5, (g) => { P.walnutTable(g); chair2(g, 1); g.at(-0.2, 0.74, -0.06, () => P.books(g, 0.2, 0.026, 0.15, 0.3), 0.4); g.at(0.32, 0.74, 0.05, () => { P.saucer(g); g.at(0, 0.007, 0, () => { P.cup(g, 0.042, 0.07, K.sageCup); P.drink(g, 0.042, 0.07, 0.5, K.coffee, K.crema); }, 2.4); }); });
  stand(-0.95, 0.1, 1.5, 0.8, (g) => { P.laminateTable(g, 0.74, K.yellow); P.tubeChair(g, -0.62, 0, Math.PI / 2 + 0.08, K.blue); P.shellChair(g, 0.6, 0.02, -Math.PI / 2 - 0.14); g.at(0.05, 0.74, -0.1, () => P.potPlant(g, 0.8, 3)); });
  if (stand(W / 2 - 0.5, -1.35, 0.9, 2.1, g => P.sofa(g, 2.05), -Math.PI / 2)) { stand(W / 2 - 1.45, -1.35, 0.5, 0.5, (g) => { g.lathe([[0, 0.43], [0.25, 0.43], [0.26, 0.44], [0.25, 0.455], [0, 0.455]], 0, 0, 0, K.walnut, { seg: 48 }); for (let i = 0; i < 3; i++) g.rod([Math.sin(i * 2.094) * 0.12, 0.43, Math.cos(i * 2.094) * 0.12], [Math.sin(i * 2.094) * 0.22, 0, Math.cos(i * 2.094) * 0.22], 0.013, K.walnut); g.at(-0.05, 0.455, 0.04, () => { P.books(g, 0.21, 0.022, 0.15, 0.1); g.at(0.01, 0.022, 0.01, () => P.books(g, 0.18, 0.018, 0.13, 0.55), 0.2); }, 0.5); g.at(0.11, 0.455, -0.08, () => P.vase(g, 7)); }); stand(W / 2 - 0.45, 0.2, 0.55, 0.55, g => P.tripodLamp(g)) && lamps.push({ o: [W / 2 - 0.45, 1.37, 0.2], e1: [0, 0, 0], e2: [0, 0, 0], n: [0, 0, 0], round: 0.235, area: Math.PI * 0.235 * 0.235, L: [2.6, 1.75, 0.98] }); }
  stand(W / 2 - 0.55, D / 2 - 0.5, 0.8, 0.8, g => P.wingChair(g), -2.45); stand(W / 2 - 0.4, 1.35, 0.5, 0.5, g => P.fig(g, { h: 1.75 })); stand(-W / 2 + 0.5, -D / 2 + 0.5, 0.55, 0.55, g => P.palm(g, { h: 1.35, n: 9, seed: 12, pot: K.terracotta }));
  const bz2 = -D / 2 + 0.26; stand(-W / 2 + 1.5, bz2, 1.2, 0.42, g => P.bench(g)); // where the sun climbs the wall

  // ---- things on the walls. `free` keeps them off doors, glass and tall props.
  const taken = (w, u, half, low) => place.props.some((p) => { if (low && !['door', 'fridge', 'whiteboard', 'shelf', 'bookshelf'].includes(p.type)) return false; const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); const d = (p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]; const q = (p.x - w.o[0]) * w.e[0] + (p.z - w.o[2]) * w.e[2]; return d < 0.9 && Math.abs(q - u) < half + (w.e[0] ? a : b) / 2 + 0.05; });
  const uOf = (w, x, z) => (x - w.o[0]) * w.e[0] + (z - w.o[2]) * w.e[2];
  { // the three pictures: one height, one centre line, even gaps
    const h = 0.96; const gapW = 0.3; const total = ART.reduce((a, [, , r]) => a + h * r, 0) + gapW * 2; const cu = uOf(we, W / 2, -1.35);
    if (!taken(we, cu, total / 2, true)) onWall(we, (g) => { let u = cu - total / 2; for (const [name, , r] of ART) { const w = h * r; g.at(u + w / 2, 1.74, 0, () => { P.framed(g, w, h, csheet(name), { s: K.oak, bar: 0.02, deep: 0.03, real: 0.25 }); g.at(w / 2 + 0.1, -h / 2 + 0.03, 0.002, () => g.box(0.07, 0.045, 0.004, 0, 0, 0, K.paper, { bev: 0.001 })); }); lamps.push({ o: [W / 2 - 0.62, H - 0.004, we.o[2] + u + w / 2 - 0.04], e1: [0.08, 0, 0], e2: [0, 0, 0.08], n: [0, -1, 0], area: 0.0064 }); P.downlight(st, W / 2 - 0.58, we.o[2] + u + w / 2, H); u += w + gapW; } });
  }
  { const u = uOf(we, W / 2, 3.15); if (!taken(we, u, 1.02, true)) onWall(we, g => g.at(u, 1.72, 0, () => P.pegboard(g, 2, 1.1))); }
  const door = prop('door'); const cw = 2.0; const cxs = -3.3;
  if (stand(cxs, D / 2 - 0.24, cw, 0.44, (g) => { // low walnut console with the music
    g.box(cw, 0.38, 0.42, 0, 0.12, 0, K.walnut, { bev: 0.006, max: 0.3 }); for (let i = 0; i < 4; i++) { g.box(cw / 4 - 0.012, 0.33, 0.012, -cw / 2 + cw / 4 * (i + 0.5), 0.145, 0.211, K.walnutDk, { bev: 0.003 }); g.at(-cw / 2 + cw / 4 * (i + 0.5), 0.42, 0.22, () => g.cyl(0.01, 0.018, 0, 0, 0, K.brass, { seg: 14 }), 0, Math.PI / 2); } for (const a of [-1, 1]) for (const b of [-1, 1]) g.rod([a * (cw / 2 - 0.1), 0.13, b * 0.15], [a * (cw / 2 - 0.06), 0, b * 0.18], 0.014, K.walnutDk);
    g.at(-0.8, 0.5, 0, () => P.speaker(g), 0.12); g.at(0.8, 0.5, 0, () => P.speaker(g), -0.12); g.at(-0.35, 0.5, 0.02, () => P.radio(g)); g.at(0.08, 0.5, 0, () => P.globeLamp(g)); g.at(0.42, 0.5, 0, () => P.potPlant(g, 1.25, 5, K.terracotta));
  }, Math.PI)) { lamps.push({ o: [cxs - 0.08, 0.63, D / 2 - 0.24], e1: [0, 0, 0], e2: [0, 0, 0], n: [0, 0, 0], round: 0.11, area: Math.PI * 0.0121, L: [5.5, 3.75, 2.1] });
    onWall(wsouth, (g) => { const u = uOf(wsouth, cxs, D / 2); P.cardString(g, [u - 1.25, 1.98], [u + 1.2, 2.02], 0.07, 11, 0); P.cardString(g, [u - 1.15, 1.66], [u + 1.25, 1.62], 0.06, 11, 1); P.cardString(g, [u - 1.22, 1.32], [u + 1.1, 1.34], 0.05, 10, 2); }); }
  onWall(wsouth, (g) => { const put = (x, half, y, fn) => { const u = uOf(wsouth, x, D / 2); if (!taken(wsouth, u, half)) g.at(u, y, 0, () => fn()); };
    put(-1.25, 0.3, 1.62, () => P.framed(g, 0.42, 0.6, csheet('posterB'), { s: K.matt, mat: 0.05, bar: 0.016 })); put(-0.55, 0.3, 1.62, () => P.framed(g, 0.42, 0.6, csheet('posterC'), { s: K.matt, mat: 0.05, bar: 0.016 })); put(3.1, 0.2, 1.62, () => g.print(0.3, 0.39, 0, 0, 0.004, csheet('calendar'), 0.7)); put(3.85, 0.3, 1.66, () => P.framed(g, 0.42, 0.6, csheet('posterA'), { s: K.oak, mat: 0.05, bar: 0.018 })); });
  onWall(wn, (g) => { const u = uOf(wn, W / 2 - 1.0, 0); g.at(u, 2.2, 0, () => { g.at(0, 0, 0, () => g.lathe([[0, 0], [0.17, 0], [0.178, 0.02], [0.17, 0.035], [0.16, 0.03], [0, 0.03]], 0, 0, 0, K.walnut, { seg: 40 }), 0, Math.PI / 2); g.at(0, 0, 0.0315, () => { const n = g.count; const r = csheet('clock'); g.vert(0, 0, 0, 0, 0, 1, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, { c: [0.6, 0.58, 0.52], r: 0.4, m: 0, t: MAT.PRINT }); for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * Math.PI; const s = Math.sin(a); const q = Math.cos(a); g.vert(s * 0.158, q * 0.158, 0, 0, 0, 1, (r[0] + r[2]) / 2 + s * (r[2] - r[0]) / 2, (r[1] + r[3]) / 2 + q * (r[3] - r[1]) / 2, { c: [0.6, 0.58, 0.52], r: 0.4, m: 0, t: MAT.PRINT }); if (i) g.idx.push(n, n + i + 1, n + i); } }); }); g.at(uOf(wn, -W / 2 + 1.5, 0), 1.98, 0, () => { g.box(0.7, 0.025, 0.16, 0, 0, 0.08, K.walnut); g.at(-0.2, 0.025, 0.08, () => { P.potPlant(g, 0.9, 2); }); g.at(0.14, 0.025, 0.07, () => { g.lathe([[0, 0], [0.05, 0], [0.065, 0.1], [0.056, 0.1], [0, 0.085]], 0, 0, 0, K.terracotta, { seg: 22 }); g.at(0, 0.085, 0.0, () => P.ivy(g, 7, 0.62, 5)); }); }); });

  // ---- lamps
  const cone = (x, y, z, top = H) => { P.cone(st, x, y, z, top); lamps.push({ o: [x - 0.075, y + 0.02, z - 0.075], e1: [0.15, 0, 0], e2: [0, 0, 0.15], n: [0, -1, 0], area: 0.0225, L: [52, 35, 19.5] }); };
  for (const p of pend) cone(p[0], p[1], p[2], p[3]);
  if (tables[1]) { const { x, z } = tables[1]; st.box(2.6, 0.03, 0.035, x, H - 0.03, z, K.white, { bev: 0.003, max: 1 }); for (const q of [-0.42, 0.42]) { st.cyl(0.02, 0.05, x + q, H - 0.08, z, K.white); cone(x + q, 1.92 + (q > 0 ? 0.06 : 0), z); } }
  if (tables[2]) { const { x, z } = tables[2]; const o = [x + 0.1, z + 0.25]; st.cyl(0.06, 0.025, o[0], H - 0.025, o[1], K.black); for (const [a, y, b] of [[-0.34, 2.02, -0.2], [0.1, 1.86, -0.3], [0.36, 2.12, 0.1]]) { P.edison(st, x + a, y, z + b, H - 0.07, o); lamps.push({ o: [x + a, y - 0.005, z + b], e1: [0, 0, 0], e2: [0, 0, 0], n: [0, 0, 0], round: 0.06, area: Math.PI * 0.0036, L: [26, 17, 9] }); } st.at(o[0] - 0.02, 2.55, o[1], () => { st.rod([0, 0.1, 0], [0, 0.45, 0], 0.002, K.linen); st.lathe([[0, 0], [0.06, 0.02], [0.08, 0.08], [0.07, 0.1], [0, 0.09]], 0, 0, 0, K.cream, { sharp: false, seg: 22 }); for (let i = 0; i < 3; i++) st.at(0, 0.07, 0, () => P.ivy(st, 4, 0.5, 11 + i), i * 2.1); }); }
  const spots = []; for (const x of [-4.4, -2.5, -0.6, 1.5, 4.4]) for (const z of [-3.6, -0.75, 2.2, 4.1]) if (Math.abs(x) < W / 2 - 0.3 && Math.abs(z) < D / 2 - 0.3 && Math.abs(x - bx) > 0.3 && !(x > 4 && Math.abs(z + 0.75) < 0.1)) spots.push([x, z]);
  for (const [x, z] of spots) { P.downlight(st, x, z, H); lamps.push({ o: [x - 0.04, H - 0.004, z - 0.04], e1: [0.08, 0, 0], e2: [0, 0, 0.08], n: [0, -1, 0], area: 0.0064 }); }
  st.at(-2.0, H, -0.95, () => P.acUnit(st));

  // light switch beside the door
  let sw; { const p = door || { x: 0, z: D / 2, rot: 180 }; const a = p.rot * deg; const lx = door ? -0.82 : 0; const wz = Math.abs(p.z) > D / 2 - 0.6; const px = p.x + Math.cos(a) * lx; const pz = p.z - Math.sin(a) * lx;
    sw = { x: wz ? px : Math.sign(p.x) * W / 2, y: 1.22, z: wz ? Math.sign(p.z) * D / 2 : pz, ry: wz ? (p.z > 0 ? Math.PI : 0) : (p.x > 0 ? -Math.PI / 2 : Math.PI / 2) };
    st.at(sw.x, sw.y, sw.z, () => { st.box(0.125, 0.125, 0.012, 0, -0.0625, 0.006, K.white, { bev: 0.004 }); for (const q of [-0.026, 0.026]) st.at(q, 0, 0.0125, () => st.box(0.044, 0.088, 0.008, 0, -0.044, 0, K.white, { bev: 0.003 }), 0, 0.05); st.box(0.02, 0.0035, 0.002, -0.026, -0.036, 0.0175, surf('#ffb04a', 0.4, 0, MAT.GLOW), { bev: 0 }); }, sw.ry); }

  // ---- props, with a different table and chairs at each number
  const cache = new Map(); const build = (t, size) => { if (!cache.has(t)) cache.set(t, t === 'cafeoven' ? (() => { const g = new Geo(); cafeOven(g); return g; })() : P.buildCafeProp(t, size)); return cache.get(t); }; let nTable = 0;
  const props = place.props.map((p) => {
    let { x, z } = p; let type = p.type; if (type === 'cafetable') { const k = nTable++ % 3; if (k) type = `cafetable#${k}`; }
    if (p.type === 'door' || p.type === 'whiteboard') { if (Math.abs(z) > D / 2 - 0.4) z = Math.sign(z) * (D / 2 - 0.045); else if (Math.abs(x) > W / 2 - 0.4) x = Math.sign(x) * (W / 2 - 0.045); }
    if (p.type === 'cafeoven') { panes.push({ x, z, ry: p.rot * deg, geo: cafeOvenGlass(), tint: 0.14 }); const a = p.rot * deg; const b = CAFE_OVEN.d / 2 + 0.03; st.at(x - Math.sin(a) * b, 1.98, z - Math.cos(a) * b, () => { st.box(0.98, 0.33, 0.022, 0, -0.165, 0.011, K.walnut, { bev: 0.004, max: 0.4 }); st.print(0.94, 0.27, 0, 0, 0.0226, csheet('bakery'), 0.5); }, a); } // the way into the bakery
    if (p.type === 'pastry') panes.push({ prop: p.id, x, z, ry: p.rot * deg, geo: caseGlass() });
    return { id: p.id, type, x, z, ry: p.rot * deg, geo: build(type, sizeOf(p.type)) };
  });

  const windows = []; const q = (glass.u1 - glass.u0) / bays;
  for (let i = 0; i < bays; i++) { const a = glass.u0 + q * i + 0.05; const w = q - 0.1; windows.push({ o: [ww.o[0] - 0.055, glass.v0 + 0.05, ww.o[2] - a], e1: [0, 0, -w], e2: [0, glass.v1 - glass.v0 - 0.1, 0], n: ww.n, area: w * (glass.v1 - glass.v0 - 0.1) }); }
  return { W, D, H, charts, shell, flat, statics: st, props, windows, lamps, sw, lines: [rug], panes, solids, floorColor: hex(place.floor), light: LIGHT, warm: true, night: 0.035, env: [0.4, 1.7, 1.2] };
}

function caseGlass() { const { w, d, base, top } = P.CASE; const g = new Geo(); const s = K.white; const h = top - base - 0.03; const y = base + 0.03; g.patch([w / 2, y, -d / 2 + 0.004], [-w, 0, 0], [0, h, 0], s, { max: 9 }); for (const a of [-1, 1]) g.patch([a * (w / 2 - 0.004), y, a * d / 2], [0, 0, -a * d], [0, h, 0], s, { max: 9 }); g.patch([-w / 2, top + 0.016, d / 2], [w, 0, 0], [0, 0, -d], s, { max: 9 }); return g; }
function beanBag(g, x, z, ry) { g.at(x, 0, z, () => { P.pillow(g, 0.17, 0.27, 0.1, 0, 0, 0, K.kraft, { e: 0.3, f: 0.2 }); g.box(0.15, 0.03, 0.012, 0, 0.255, 0, K.kraft); g.print(0.11, 0.145, 0, 0.13, 0.0515, csheet('beans'), 0.7); }, ry); }
function kettle(g) { g.cyl(0.075, 0.02, 0, 0, 0, K.matt); g.lathe([[0.07, 0.02], [0.072, 0.05], [0.05, 0.15], [0.052, 0.155], [0.02, 0.165], [0.012, 0.17], [0.012, 0.185], [0, 0.187]], 0, 0, 0, K.matt, { seg: 30 }); g.tube([[0.065, 0.05, 0], [0.11, 0.06, 0], [0.115, 0.12, 0], [0.15, 0.16, 0]], 0.007, K.matt, { seg: 10 }); g.tube([[-0.05, 0.15, 0], [-0.115, 0.15, 0], [-0.11, 0.06, 0]], 0.009, K.walnut, { seg: 10 }); }
function blender(g) { g.box(0.16, 0.13, 0.17, 0, 0, 0, K.cream, { bev: 0.015 }); g.at(0, 0.06, 0.086, () => g.cyl(0.022, 0.016, 0, 0, 0, K.steel, { seg: 22 }), 0, Math.PI / 2); g.lathe([[0.055, 0.13], [0.06, 0.15], [0.075, 0.35], [0.07, 0.35]], 0, 0, 0, surf('#cfd8d8', 0.08), { seg: 4 }); g.box(0.12, 0.03, 0.12, 0, 0.35, 0, K.matt, { bev: 0.01 }); }
function shelfGoods(g, w, k) { const y = 0.028; if (k) { g.at(-w / 2 + 0.25, y, 0, () => P.books(g, 0.3, 0.2, 0.14, 0.02)); g.at(-w / 2 + 0.52, y, 0, () => P.potPlant(g, 0.95, 13)); for (let i = 0; i < 3; i++) g.at(-0.02 + i * 0.13, y, 0, () => P.jar(g, 0.048, 0.15 - i * 0.015, [K.bean, surf('#c79a4a', 0.8, 0, MAT.CRUST), surf('#b7c48f', 0.8)][i])); g.at(w / 2 - 0.32, y, 0, () => { P.framed(g, 0.16, 0.16, csheet('cards', 0.25, 0.75, 0.375, 1), { s: K.oak, bar: 0.012, deep: 0.014 }); }, -0.2); g.at(w / 2 - 0.3, y + 0.09, 0.02, () => {}); g.at(w / 2 - 0.14, y, 0, () => { g.lathe([[0, 0], [0.04, 0], [0.05, 0.08], [0.043, 0.08], [0, 0.07]], 0, 0, 0, K.cream, { seg: 20 }); g.at(0, 0.07, 0, () => P.ivy(g, 4, 0.34, 21)); }); } else { const c = [K.white, K.cream, K.sageCup, K.terracotta]; for (let i = 0; i < 9; i++) g.at(-w / 2 + 0.14 + i * 0.125, y, 0.02, () => { for (let j = 0; j < (i % 3 ? 2 : 1); j++) g.at(0, j * 0.052, 0, () => P.cup(g, 0.042, 0.07, c[(i * 3 + j) % 4]), 0.5 + (i % 4) * 0.5); }); for (let i = 0; i < 6; i++) g.at(w / 2 - 0.28, y + i * 0.012, 0, () => P.saucer(g, 0.075, i % 2 ? K.cream : K.white)); } }
