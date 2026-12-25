// The clothes shop: charcoal walls with white shelving and chrome rails full of clothes, an oak floor, a white table in the
// middle, a glass front to the street with autumn sun coming in. Plain data, shared by the renderer and the light baker (baker.js).
import { Geo, MAT, surf, hex } from './geo.js';
import { walls, wallSheet, propOutline, placeKey } from './workshop.js';
import { ssheet } from './shop-layout.js';
import { ledPanel, wallClock, extinguisher } from './meal-props.js';
import { fig, potPlant } from './cafe-props.js';
import * as P from './shop-props.js';

const { S, M } = P;
export const H = 2.9;
export const VERSION = 'shop-3'; // raise when the model or the light changes
const deg = Math.PI / 180;

// Early afternoon in October: the sun stands over the street, a little to the west.
const EL = 40 * deg; const AZ = 28 * deg;
const LIGHT = {
  sunDir: [-Math.cos(EL) * Math.sin(AZ), Math.sin(EL), Math.cos(EL) * Math.cos(AZ)], sunE: [13.6, 12.2, 10.2], glass: 0.8,
  lampL: [4.6, 4.75, 4.75], glow: [6.8, 7, 7], wb: [0.97, 1, 1.12],
  sky: { h: [1.05, 1.14, 1.24], z: [0.34, 0.58, 1.0], g: [0.4, 0.39, 0.36] },
};
const SPOT = [22, 20.5, 17.8];
export const layoutKey = place => placeKey(place, VERSION);

/** Shop window: big panes in a slim dark frame. */
export function shopFront(g, o, n, f = S.black) { const w = o.u1 - o.u0; const h = o.v1 - o.v0; const t = 0.05; const q = w / n; g.at(o.u0, o.v0, 0, () => { for (const y of [0, h - t]) g.box(w, t, 0.1, w / 2, y, -0.05, f, { bev: 0.004, max: 0.8 }); for (let i = 0; i <= n; i++) g.box(t, h - 2 * t, 0.1, Math.min(w - t / 2, Math.max(t / 2, i * q)), t, -0.05, f, { bev: 0.004, max: 0.6 }); }); }

export function describe(place, sizeOf = () => [0.8, 0.6]) {
  const W = place.width; const D = place.depth; const ws = walls(W, D); const [wn, wsouth, ww, we] = ws; const N = -D / 2; const E = W / 2; const HF = D / 2;
  const dark = surf(place.wall, 0.85, 0, MAT.PLASTER); const light = surf('#ece9e2', 0.85, 0, MAT.PLASTER); const floorSurf = surf(place.floor, 0.4, 0, MAT.PLANK); const ceilSurf = surf('#eeede8', 0.9, 0, MAT.ACOUSTIC);
  // ---- the glass front: beside the door as far as the wall allows
  const door = place.props.find(p => p.type === 'door'); const inFront = door && door.z > HF - 0.4; const du = inFront ? E - door.x : null; const wins = [];
  { const spans = inFront ? [[0.5, du - 0.85], [du + 0.85, W - 2.3]] : [[0.5, W - 2.3]]; for (const [a, b] of spans) if (b - a > 0.7) wins.push({ u0: a, u1: b, v0: 0.32, v1: 2.5 }); if (inFront) wsouth.open.push({ u0: du - 0.5, u1: du + 0.5, v0: 0, v1: 2.12, door: true }); wsouth.open.push(...wins); }

  const charts = []; const shell = []; const flat = new Geo(); const toWorld = (w, g) => new Geo().add(g, w.o[0], 0, w.o[2], w.ry); const chart = (id, o, e1, e2, n, res) => { charts.push({ id, o, e1, e2, n, res }); return charts.length - 1; };
  const f = new Geo(); f.patch([-W / 2 - 0.04, 0, D / 2 + 0.04], [W + 0.08, 0, 0], [0, 0, -D - 0.08], floorSurf, { max: 1 }); shell.push({ chart: chart('floor', [-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], [0, 1, 0], 22), geo: f });
  const c = new Geo(); c.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 1 }); shell.push({ chart: chart('ceil', [-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], [0, -1, 0], 12), geo: c });
  flat.patch([-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], floorSurf, { max: 99 }); flat.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 99 });
  for (const w of ws) { const g = new Geo(); wallSheet(g, w, w === wn || w === ww ? dark : light, false, H); shell.push({ chart: chart(w.id, w.o, w.e.map(v => v * w.L), [0, H, 0], w.n, 18), geo: toWorld(w, g) }); flat.add(toWorld(w, g)); }

  // ---- fixed parts
  const st = new Geo(); st.fine = true; const solids = []; const panes = []; const lamps = []; const onWall = (w, fn) => { const g = new Geo(); g.fine = true; fn(g); st.add(g, w.o[0], 0, w.o[2], w.ry); };
  const block = (x, z, w, d) => solids.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  const overlaps = (x, z, w, d) => place.props.some((p) => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); return Math.abs(p.x - x) < (a + w) / 2 - 0.02 && Math.abs(p.z - z) < (b + d) / 2 - 0.02; });
  /** Furniture that is not a prop gives way when a prop has been put in its place. w, d = its outline in the room. */
  const stand = (x, z, w, d, fn, ry = 0, solid = true) => { if (Math.abs(x) + w / 2 > W / 2 + 0.03 || Math.abs(z) + d / 2 > D / 2 + 0.03 || overlaps(x, z, w, d)) return false; st.at(x, 0, z, () => fn(st), ry); if (solid) block(x, z, w, d); return true; };
  const at = t => place.props.filter(p => p.type === t); const prop = t => at(t)[0]; const uOf = (w, x, z) => (x - w.o[0]) * w.e[0] + (z - w.o[2]) * w.e[2];
  const free = (w, u, half) => !place.props.some((p) => { const d = (p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]; return p.type !== 'foldtable' && p.type !== 'tagtable' && d < 0.62 && Math.abs(uOf(w, p.x, p.z) - u) < half + propOutline(p.type, sizeOf(p.type), p.rot)[w.e[0] ? 0 : 1] / 2 + 0.03; });
  const hang = (w, u, half, y, fn) => { if (free(w, u, half)) onWall(w, g => g.at(u, y, 0, () => fn(g))); };
  const poster = (name, w, h) => (g) => { g.box(w + 0.05, h + 0.05, 0.02, 0, -h - 0.025, 0.01, S.black, { bev: 0.003 }); g.print(w, h, 0, -h / 2, 0.0208, ssheet(name), 0.35); };
  onWall(wsouth, (g) => { for (const o of wins) { shopFront(g, o, Math.max(1, Math.round((o.u1 - o.u0) / 1.7))); g.box(o.u1 - o.u0 + 0.1, 0.035, 0.42, (o.u0 + o.u1) / 2, o.v0 - 0.035, 0.2, S.oak, { bev: 0.004, max: 0.4 }); g.box(o.u1 - o.u0 + 0.06, o.v0 - 0.035, 0.36, (o.u0 + o.u1) / 2, 0, 0.18, S.panel, { bev: 0.003, max: 0.5 }); } });
  for (const o of wins) block(E - (o.u0 + o.u1) / 2, HF - 0.2, o.u1 - o.u0 + 0.1, 0.42);

  // ---- wall systems: white uprights, a shelf with folded knitwear, one or two chrome rails
  const bay = (L, seed, two = true) => (g) => {
    const d = 0.58; const n = Math.max(1, Math.round(L / 1.2)); for (let i = 0; i <= n; i++) { const x = -L / 2 + 0.02 + i * (L - 0.04) / n; g.box(0.035, 2.3, 0.03, x, 0, -d / 2 + 0.03, S.white, { bev: 0.003, max: 0.7 }); } g.box(L, 0.03, 0.42, 0, 1.98, -0.07, S.white, { bev: 0.004, max: 0.5 });
    for (let x = -L / 2 + 0.2, i = 0; x < L / 2 - 0.12; x += 0.33 + (i % 3) * 0.05, i++) g.at(x, 2.01, -0.07, () => ((i + seed) % 5 === 4 ? P.handbag(g, ['#a5683f', '#2b2c30', '#8a3340'][i % 3]) : (i + seed) % 7 === 5 ? P.hat(g, i % 2 ? '#c9b38c' : '#4a4d55') : P.pile(g, shades(seed + i, 2 + (i * 7 + seed) % 4), { seed: i + seed })));
    P.railOn(g, -L / 2 + 0.06, L / 2 - 0.06, 1.7, d); g.at(0, 1.7125, 0.03, () => P.row(g, -L / 2 + 0.12, L / 2 - 0.12, { seed, kinds: two ? ['shirt', 'shirt', 'tee', 'sweat'] : ['dress', 'coat', 'coat', 'pants'], gap: two ? 0.058 : 0.07 }));
    if (two) { P.railOn(g, -L / 2 + 0.06, L / 2 - 0.06, 0.86, d); g.at(0, 0.8725, 0.03, () => P.row(g, -L / 2 + 0.12, L / 2 - 0.12, { seed: seed + 50, kinds: ['tee', 'shirt', 'sweat'], gap: 0.058 })); } else { g.box(L, 0.03, 0.42, 0, 0.3, -0.04, S.white, { bev: 0.004, max: 0.5 }); for (let x = -L / 2 + 0.2, i = 0; x < L / 2 - 0.15; x += 0.3, i++) P.shoes(g, x, 0.33, 0, i + seed); }
  };
  const shades = (k, n) => { const c = [['white', 'cream', 'knit'], ['navy', 'blue', 'sky'], ['pink', 'coral', 'wine'], ['grey', 'charcoal', 'black'], ['brown', 'khaki', 'mustard'], ['green', 'khaki', 'cream'], ['breton', 'white', 'navy']][k % 7]; return Array.from({ length: n }, (_, i) => c[(i + k) % 3]); };
  { const rack = prop('hangwall'); const zb = N + 0.31; const rx = rack && Math.abs(rack.z - N) < 0.6 ? rack.x : null; const w = 2.4; const spans = rx === null ? [[-E + 0.06, E - 0.06]] : [[-E + 0.06, rx - w / 2 - 0.02], [rx + w / 2 + 0.02, E - 0.06]]; let k = 3;
    for (const [a, b] of spans) { const n = Math.max(1, Math.round((b - a) / 2.3)); const L = (b - a) / n; if (L < 0.8) continue; for (let i = 0; i < n; i++) { stand(a + L * (i + 0.5), zb, L - 0.01, 0.58, bay(L - 0.02, k, (k * 5) % 4 !== 2)); k += 3; } } }
  // along the east wall, up to the counter
  { const x = E - 0.31; const cz = prop('shopcounter')?.z ?? 1.3; const a = N + 0.66; const b = Math.min(cz - 1.35, D / 2 - 0.6); if (b - a > 1) stand(x, (a + b) / 2, 0.58, b - a, bay(b - a, 17, false), -Math.PI / 2); }

  // ---- behind the counter
  const till = prop('shopcounter'); if (till && Math.abs(till.x) > E - 2.4) { const w = till.x > 0 ? we : ww; const u = uOf(w, till.x, till.z); onWall(w, (g) => { g.at(u, 2.22, 0, () => { g.box(2.3, 0.5, 0.03, 0, -0.25, 0.015, S.white, { bev: 0.004, max: 0.5 }); g.print(2.24, 0.48, 0, 0, 0.0312, ssheet('sign'), 0.5); }); g.at(u, 1.5, 0, () => P.backShelf(g, 2.1, 4)); g.at(u, 1.08, 0, () => P.backShelf(g, 2.1, 8)); g.at(u, 0, 0.18, () => { g.box(2.1, 0.72, 0.34, 0, 0, 0, S.panel, { bev: 0.004, max: 0.5 }); for (let i = 0; i < 4; i++) g.box(0.5, 0.62, 0.01, -0.78 + i * 0.52, 0.05, 0.174, S.white, { bev: 0.003 }); g.box(2.12, 0.03, 0.36, 0, 0.72, 0, S.oak, { bev: 0.004, max: 0.4 }); g.at(-0.7, 0.75, 0, () => potPlant(g, 1, 5)); }); }); block(w === we ? E - 0.18 : -E + 0.18, till.z, 0.36, 2.12); }

  // ---- changing cubicles, bench, racks, figures in the window
  const cz = HF - 1.62; if (stand(-E + 0.57, cz, P.CUBICLE.d, 2.14, g => P.cubicles(g, 2), Math.PI / 2, false)) { const x = -E + 0.57; for (const k of [-1, 0, 1]) block(x, cz + k * P.CUBICLE.w, P.CUBICLE.d, 0.06); for (const k of [-0.5, 0.5]) block(x - 0.1, cz + k * P.CUBICLE.w, P.CUBICLE.d - 0.1, 0.98); st.at(-E + 1.14, 2.36, cz, () => { st.box(0.9, 0.24, 0.02, 0, -0.12, 0, S.oak, { bev: 0.004 }); st.print(0.86, 0.229, 0, 0, 0.0112, ssheet('fitting'), 0.5); }, Math.PI / 2); onWall(ww, () => {}); }
  stand(0.75, 2.15, 1.0, 1.0, g => P.roundRack(g, 5)); stand(-2.75, 1.75, 1.0, 1.0, g => P.roundRack(g, 11)); stand(-4.35, HF - 0.75, 0.5, 0.5, g => fig(g, { h: 1.7 }));
  for (const [i, x] of [-2.9, -1.55, -0.3].entries()) { const u = E - x; if (wins.some(o => u > o.u0 + 0.3 && u < o.u1 - 0.3)) st.at(x, 0.32, HF - 0.2, () => P.mannequin(st, [{ shirt: 'cream', pants: 'denim', coat: 'brown', seed: 1 }, { shirt: 'breton', pants: 'charcoal', seed: 2 }, { shirt: 'white', pants: 'khaki', coat: 'plaidgreen', seed: 3 }][i]), Math.PI + [0.3, -0.12, -0.35][i]); }
  if (inFront) { for (const s of [-1, 1]) stand(door.x + s * 0.72, HF - 0.75, 0.12, 0.4, g => P.gate(g), Math.PI / 2); }
  stand(-1.0, 0.72, 1.2, 0.4, g => P.bench(g, 1.2)); { const t = prop('foldtable'); if (t) stand(t.x - 1.42, t.z + 0.1, 0.3, 0.3, g => P.saleStand(g), 0.2); }

  // ---- prints on the walls
  hang(we, uOf(we, E, HF - 0.72), 0.32, 1.98, poster('look', 0.54, 0.72)); hang(ww, uOf(ww, -E, -0.72), 0.26, 1.92, poster('chart', 0.46, 0.388)); hang(ww, uOf(ww, -E, 1.12), 0.24, 1.92, poster('fitrules', 0.42, 0.413)); hang(wsouth, uOf(wsouth, -E + 1.32, HF), 0.4, 2.05, poster('look2', 0.6, 0.803));
  hang(we, uOf(we, E, HF - 1.45), 0.2, 2.15, g => wallClock(g)); if (inFront) hang(wsouth, 0.25, 0.1, 1.55, g => g.print(0.24, 0.0743, 0, 0, 0.003, ssheet('cctv'), 0.5));
  if (inFront) st.at(E - 0.24, 0, HF - 0.3, () => extinguisher(st));
  let sw; { const p = door || { x: 0, z: D / 2, rot: 180 }; const wz = Math.abs(p.z) > D / 2 - 0.6; sw = wz ? { x: Math.sign(p.x || 1) * E, y: 1.32, z: p.z - Math.sign(p.z) * 0.3, ry: p.x < 0 ? Math.PI / 2 : -Math.PI / 2 } : { x: Math.sign(p.x) * E, y: 1.32, z: p.z + 0.8, ry: p.x > 0 ? -Math.PI / 2 : Math.PI / 2 };
    st.at(sw.x, sw.y, sw.z, () => { st.box(0.125, 0.125, 0.012, 0, -0.0625, 0.006, M.white, { bev: 0.004 }); for (const q of [-0.026, 0.026]) st.at(q, 0, 0.0125, () => st.box(0.044, 0.088, 0.008, 0, -0.044, 0, M.white, { bev: 0.003 }), 0, 0.05); st.box(0.02, 0.0035, 0.002, -0.026, -0.036, 0.0175, surf('#ffb04a', 0.4, 0, MAT.GLOW), { bev: 0 }); }, sw.ry); }

  // ---- lamps: white panels in step with the ceiling grid, tracks with spots over the clothes
  for (const z of [-2.1, 0.3, 2.7]) for (const x of [-3.6, 0, 3.6]) { if (Math.abs(z) > D / 2 - 0.4 || Math.abs(x) + 0.6 > E) continue; ledPanel(st, x, z, H); lamps.push({ o: [x - 0.58, H - 0.012, z - 0.28], e1: [1.16, 0, 0], e2: [0, 0, 0.56], n: [0, -1, 0], area: 1.16 * 0.56 }); }
  const spots = (x, z, L, n, ry, aim) => { st.at(x, H, z, () => P.track(st, L, n, aim), ry); const along = Math.abs(Math.cos(ry)) > 0.5; const nx = Math.sin(ry) * -0.12; const nz = Math.cos(ry) * -0.12; lamps.push({ o: [x + nx - (along ? L / 2 : 0.025), H - 0.13, z + nz - (along ? 0.025 : L / 2)], e1: [along ? L : 0.05, 0, 0], e2: [0, 0, along ? 0.05 : L], n: [0, -1, 0], area: L * 0.05, L: SPOT }); };
  spots(-2.9, N + 1.3, 4.6, 7, 0, 0.55); spots(2.9, N + 1.3, 4.6, 7, 0, 0.55); spots(-1.4, HF - 1.2, 4.6, 6, Math.PI, 0.5); if (till) spots(till.x + Math.sign(till.x) * 0.55, till.z, 2.2, 4, till.x > 0 ? -Math.PI / 2 : Math.PI / 2, 0.55);
  st.at(-1.8, H, -0.9, () => P.dome(st)); st.at(3.0, H, 1.5, () => P.dome(st)); for (const [x, z] of [[-1.8, 1.5], [1.8, -0.9]]) st.at(x, H, z, () => P.speaker(st));

  // ---- props
  const cache = new Map(); const build = (t, size) => { if (!cache.has(t)) cache.set(t, P.buildShopProp(t, size)); return cache.get(t); };
  const props = place.props.map((p) => { let { x, z } = p; if (p.type === 'door' || p.type === 'whiteboard') { if (Math.abs(z) > D / 2 - 0.4) z = Math.sign(z) * (D / 2 - 0.045); else if (Math.abs(x) > E - 0.4) x = Math.sign(x) * (E - 0.045); } return { id: p.id, type: p.type, x, z, ry: p.rot * deg, geo: build(p.type, sizeOf(p.type)) }; });
  const windows = wsouth.open.map((o) => { const e = o.door ? 0.07 : 0.05; const lo = o.v0 + (o.door ? 0.11 : 0.05); const hi = o.v1 - (o.door ? 0.12 : 0.05); return { o: [wsouth.o[0] - (o.u0 + e), lo, wsouth.o[2] + (o.door ? -0.04 : 0.05)], e1: [-(o.u1 - o.u0 - 2 * e), 0, 0], e2: [0, hi - lo, 0], n: wsouth.n, area: (o.u1 - o.u0 - 2 * e) * (hi - lo) }; });
  const glass = props.find(p => p.type === 'fitmirror'); const G = P.GLASS; const mirror = glass && [glass.x + G.z * Math.sin(glass.ry), 1.35, glass.z + G.z * Math.cos(glass.ry)];
  return { aoMin: 0.38, mirror, W, D, H, charts, shell, flat, statics: st, props, windows, lamps, sw, lines: [[0, 0, 0, 0]], panes, solids, floorColor: hex(place.floor), light: LIGHT, warm: true, night: 0.8, dim: 0.2, lampsOn: true, key: 0.86, env: [0.4, 1.6, 0.9] };
}
