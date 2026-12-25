// The convenience store on a December evening: white walls, a pale floor, lime-green worktops, dark steel shelving full of
// goods, lit coolers along the back, and the blue dusk with lamps and windows outside. Plain data for the renderer and the light baker.
import { Geo, MAT, surf, hex } from './geo.js';
import { walls, wallSheet, propOutline, placeKey } from './workshop.js';
import { tsheet } from './store-layout.js';
import { ledPanel, wallClock, extinguisher } from './meal-props.js';
import { shopFront } from './shop.js';
import { dome, speaker } from './shop-props.js';
import * as P from './store-props.js';

const { D: C, M } = P;
export const H = 2.75;
export const VERSION = 'store-4'; // raise when the model or the light changes
const deg = Math.PI / 180;

// Shortly after sunset: a last red glow low in the west; nearly all the light comes from the ceiling and the coolers.
const EL = 5 * deg; const AZ = 72 * deg;
const LIGHT = {
  sunDir: [-Math.cos(EL) * Math.sin(AZ), Math.sin(EL), Math.cos(EL) * Math.cos(AZ)], sunE: [0.55, 0.3, 0.16], glass: 0.8,
  lampL: [5.0, 5.3, 5.5], glow: [7.0, 7.4, 7.7], wb: [1.02, 0.995, 1.01],
  sky: { h: [0.27, 0.26, 0.32], z: [0.035, 0.06, 0.14], g: [0.05, 0.05, 0.06] }, out: [0.15, 0.145, 0.16],
};
export const layoutKey = place => placeKey(place, VERSION);

export function describe(place, sizeOf = () => [0.8, 0.6]) {
  const W = place.width; const D = place.depth; const ws = walls(W, D); const [wn, wsouth, ww, we] = ws; const N = -D / 2; const E = W / 2; const HF = D / 2;
  const wallSurf = surf(place.wall, 0.8, 0, MAT.PLASTER); const floorSurf = surf(place.floor, 0.3, 0, MAT.PLANK); const ceilSurf = surf('#f1f2ef', 0.9, 0, MAT.ACOUSTIC);
  const door = place.props.find(p => p.type === 'door'); const inFront = door && door.z > HF - 0.4; const du = inFront ? E - door.x : null; const wins = [];
  { const spans = inFront ? [[0.45, du - 0.62], [du + 0.62, W - 0.45]] : [[0.45, W - 0.45]]; for (const [a, b] of spans) if (b - a > 0.7) wins.push({ u0: a, u1: b, v0: 0.42, v1: 2.4 }); if (inFront) wsouth.open.push({ u0: du - 0.5, u1: du + 0.5, v0: 0, v1: 2.12, door: true }); wsouth.open.push(...wins); }

  const charts = []; const shell = []; const flat = new Geo(); const toWorld = (w, g) => new Geo().add(g, w.o[0], 0, w.o[2], w.ry); const chart = (id, o, e1, e2, n, res) => { charts.push({ id, o, e1, e2, n, res }); return charts.length - 1; };
  const f = new Geo(); f.patch([-W / 2 - 0.04, 0, D / 2 + 0.04], [W + 0.08, 0, 0], [0, 0, -D - 0.08], floorSurf, { max: 1 }); shell.push({ chart: chart('floor', [-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], [0, 1, 0], 24), geo: f });
  const c = new Geo(); c.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 1 }); shell.push({ chart: chart('ceil', [-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], [0, -1, 0], 12), geo: c });
  flat.patch([-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], floorSurf, { max: 99 }); flat.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 99 });
  for (const w of ws) { const g = new Geo(); wallSheet(g, w, wallSurf, false, H); shell.push({ chart: chart(w.id, w.o, w.e.map(v => v * w.L), [0, H, 0], w.n, 18), geo: toWorld(w, g) }); flat.add(toWorld(w, g)); }

  // ---- fixed parts
  const st = new Geo(); st.fine = true; const solids = []; const panes = []; const lamps = []; const onWall = (w, fn) => { const g = new Geo(); g.fine = true; fn(g); st.add(g, w.o[0], 0, w.o[2], w.ry); };
  const block = (x, z, w, d) => solids.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  const overlaps = (x, z, w, d) => place.props.some((p) => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); return Math.abs(p.x - x) < (a + w) / 2 - 0.02 && Math.abs(p.z - z) < (b + d) / 2 - 0.02; });
  /** Furniture that is not a prop gives way when a prop has been put in its place. w, d = its outline in the room. */
  const stand = (x, z, w, d, fn, ry = 0, solid = true) => { if (Math.abs(x) + w / 2 > W / 2 + 0.03 || Math.abs(z) + d / 2 > D / 2 + 0.03 || overlaps(x, z, w, d)) return false; st.at(x, 0, z, () => fn(st), ry); if (solid) block(x, z, w, d); return true; };
  const at = t => place.props.filter(p => p.type === t); const prop = t => at(t)[0]; const uOf = (w, x, z) => (x - w.o[0]) * w.e[0] + (z - w.o[2]) * w.e[2];
  const free = (w, u, half) => !place.props.some((p) => { const d = (p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]; return ['door', 'cooler', 'chiller', 'bins'].includes(p.type) && d < 0.62 && Math.abs(uOf(w, p.x, p.z) - u) < half + propOutline(p.type, sizeOf(p.type), p.rot)[w.e[0] ? 0 : 1] / 2 + 0.03; });
  const hang = (w, u, half, y, fn) => { if (free(w, u, half)) onWall(w, g => g.at(u, y, 0, () => fn(g))); };
  const poster = (name, w, h) => (g) => { g.box(w + 0.03, h + 0.03, 0.01, 0, -h - 0.015, 0.005, C.white, { bev: 0.002 }); g.print(w, h, 0, -h / 2, 0.0108, tsheet(name), 0.35); };
  onWall(wsouth, (g) => { for (const o of wins) { shopFront(g, o, Math.max(1, Math.round((o.u1 - o.u0) / 1.6)), C.alu); g.box(o.u1 - o.u0 + 0.08, 0.03, 0.16, (o.u0 + o.u1) / 2, o.v0 - 0.03, 0.06, C.white, { bev: 0.004, max: 0.5 }); } });

  // ---- the back wall: more bays of the cooler on both sides, the door to the stock room
  const cool = prop('cooler'); const zc = N + P.COOL.d / 2 + 0.02; const bay = (x, frozen, seed) => { if (!stand(x, zc, 0.79, P.COOL.d, g => P.bayRow(g, 0, frozen, seed))) return; const g = new Geo(); g.add(P.coolPane(), -P.COOL.door / 2, 0.14, P.COOL.front + 0.045); panes.push({ geo: g, x, z: zc, ry: 0, tint: 0.03 }); glowAt(x, zc, 0.62); };
  const glowAt = (x, z, w, ry = 0, dx = 0.24, y = 1.9, L = [6.5, 7, 7.6]) => { const along = Math.abs(Math.cos(ry)) > 0.5; const cx = x + Math.sin(ry) * dx; const cz = z + Math.cos(ry) * dx; lamps.push({ o: [cx - (along ? w / 2 : 0.03), y, cz - (along ? 0.03 : w / 2)], e1: [along ? w : 0.06, 0, 0], e2: [0, 0, along ? 0.06 : w], n: [0, -1, 0], area: w * 0.06, L }); };
  const cx0 = cool && Math.abs(cool.z - zc) < 0.4 ? cool.x : 0; for (let i = 0; i < 4; i++) bay(cx0 - 1.6 - i * 0.8, 0, i + 5); for (let i = 0; i < 2; i++) bay(cx0 + 1.6 + i * 0.8, 1, i + 3);
  const sx = cx0 + 3.75; if (sx < E - 0.6) { const u = uOf(wn, sx, N); onWall(wn, g => g.at(u, 0, 0, () => P.stockDoor(g))); }

  // ---- shelving in the middle, continuing the props
  const g0 = prop('gondola'); if (g0) { const turn = Math.abs(Math.sin(g0.rot * deg)) > 0.5; const run = (x, z, seed) => stand(x, z, turn ? 0.9 : 1.8, turn ? 1.8 : 0.9, g => P.gondola(g, seed % 2 ? [P.SNACK, [['h1', 'h1'], ['h2', 'h4', 'h3'], ['b2', 'b1', 'b3'], ['h3', 'h4', 'h2', 'h4']]] : [[['s4', 's1', 's2'], ['s5', 's3', 's4', 's1'], ['b3', 'b4', 'b2', 'b1'], ['c3', 'c1', 'c2']], P.NOODLE], { seed: seed * 5 }), g0.rot * deg); const a = turn ? [0, 1] : [1, 0]; const b = turn ? [1, 0] : [0, 1]; run(g0.x - a[0] * 1.83, g0.z - a[1] * 1.83, 1); for (const k of [0, 1]) run(g0.x + b[0] * 2.35 - a[0] * 1.83 * k, g0.z + b[1] * 2.35 - a[1] * 1.83 * k, k + 2); }
  // along the west wall
  const chill = prop('chiller'); { const z1 = chill && Math.abs(chill.x + E) < 0.8 ? chill.z - 1.22 : 0; const z0 = N + P.COOL.d + 0.1; if (z1 - z0 > 0.8) stand(-E + 0.22, (z0 + z1) / 2, 0.42, z1 - z0 - 0.04, g => P.wallShelf(g, z1 - z0 - 0.08, [['h1', 'h1'], ['h2', 'h3', 'h4'], ['b1', 'b4'], ['b2', 'b3'], ['h4', 'h2', 'h3']], 5), Math.PI / 2); }
  if (chill) { const a = chill.rot * deg; glowAt(chill.x, chill.z, 2.1, a, -0.06, 1.84, [6, 6.5, 7]); }
  stand(-E + 0.29, HF - 1.0, 0.57, 1.32, g => P.hotCorner(g), Math.PI / 2);

  // ---- behind the counter
  const till = prop('convcounter'); if (till && Math.abs(till.x) > E - 2.6) { const s = Math.sign(till.x); const rows = [['h1', 'h1', 'h1'], ['h3', 'h2', 'h4', 'h3'], ['k1', 'k2', 'k1'], ['b1', 'b2', 'b3', 'b4'], ['h4', 'h3', 'h2', 'h4']]; stand(s * (E - 0.22), till.z, 0.42, 2.3, g => P.wallShelf(g, 2.26, rows, 9), -s * Math.PI / 2); const w = s > 0 ? we : ww; hang(w, uOf(w, till.x, till.z), 1.2, 2.44, (g) => { g.box(2.3, 0.4, 0.05, 0, -0.2, 0.025, C.white, { bev: 0.004, max: 0.5 }); g.patch([-1.1, -0.168, 0.0512], [2.2, 0, 0], [0, 0.336, 0], { c: [0.7, 0.75, 0.5], r: 0.3, m: 1, t: MAT.PRINT }, { max: 0.6, rect: tsheet('sign') }); }); }
  // ---- at the front
  if (stand(-0.75, HF - 0.62, 1.12, 0.64, g => P.chest(g), Math.PI)) panes.push({ geo: P.chestGlass(), x: -0.75, z: HF - 0.62, ry: Math.PI, tint: 0.03 });
  if (inFront) { stand(door.x + 0.95, HF - 0.3, 0.42, 0.3, g => P.umbrellaStand(g), Math.PI); stand(door.x - 0.95, HF - 0.38, 0.46, 0.34, (g) => { for (let i = 0; i < 4; i++) g.at(0, 0.02 + i * 0.05, 0, () => P.shopBasket(g)); }); st.at(door.x, 0.004, HF - 0.75, () => st.box(1.2, 0.008, 0.7, 0, 0, 0, C.rubber, { bev: 0.002 })); st.at(E - 0.26, 0, HF - 0.32, () => extinguisher(st)); hang(wsouth, 0.22, 0.12, 1.6, g => g.print(0.3, 0.093, 0, 0, 0.003, tsheet('cctv'), 0.5)); }
  hang(we, uOf(we, E, HF - 0.95), 0.3, 1.95, poster('sale', 0.5, 0.667)); hang(ww, uOf(ww, -E, HF - 1.9), 0.3, 2.0, poster('wash', 0.45, 0.6)); hang(we, uOf(we, E, -1.55), 0.35, 1.75, poster('welcome', 0.6, 0.42)); hang(we, uOf(we, E, -2.35), 0.2, 2.1, g => wallClock(g));

  let sw; { const p = door || { x: 0, z: D / 2, rot: 180 }; sw = { x: E, y: 1.32, z: Math.abs(p.z) > HF - 0.6 ? HF - 1.45 : p.z + 0.8, ry: -Math.PI / 2 }; st.at(sw.x, sw.y, sw.z, () => { st.box(0.125, 0.125, 0.012, 0, -0.0625, 0.006, M.white, { bev: 0.004 }); for (const q of [-0.026, 0.026]) st.at(q, 0, 0.0125, () => st.box(0.044, 0.088, 0.008, 0, -0.044, 0, M.white, { bev: 0.003 }), 0, 0.05); st.box(0.02, 0.0035, 0.002, -0.026, -0.036, 0.0175, surf('#ffb04a', 0.4, 0, MAT.GLOW), { bev: 0 }); }, sw.ry); }

  // ---- lamps
  for (const z of [-2.7, -0.3, 2.1]) for (const x of [-3.6, -1.2, 1.2, 3.6]) { if (Math.abs(z) > D / 2 - 0.4 || Math.abs(x) + 0.6 > E) continue; ledPanel(st, x, z, H); lamps.push({ o: [x - 0.58, H - 0.012, z - 0.28], e1: [1.16, 0, 0], e2: [0, 0, 0.56], n: [0, -1, 0], area: 1.16 * 0.56 }); }
  for (const [x, z] of [[-2.4, -1.5], [2.4, 0.9]]) st.at(x, H, z, () => dome(st)); st.at(0, H, 0.9, () => speaker(st));

  // ---- props
  const cache = new Map(); const build = (t, size) => { if (!cache.has(t)) cache.set(t, P.buildStoreProp(t, size)); return cache.get(t); };
  const props = place.props.map((p) => { let { x, z } = p; if (p.type === 'door' || p.type === 'whiteboard') { if (Math.abs(z) > D / 2 - 0.4) z = Math.sign(z) * (D / 2 - 0.045); else if (Math.abs(x) > E - 0.4) x = Math.sign(x) * (E - 0.045); } return { id: p.id, type: p.type, x, z, ry: p.rot * deg, geo: build(p.type, sizeOf(p.type)) }; });
  for (const p of props) if (p.type === 'cooler') { const g = new Geo(); for (let i = 0; i < 3; i++) g.add(P.coolPane(), ...P.doorAt(i)); panes.push({ geo: g, x: p.x, z: p.z, ry: p.ry, tint: 0.03, prop: p.id }); for (const x of P.COOL.x) glowAt(p.x + x * Math.cos(p.ry), p.z - x * Math.sin(p.ry), 0.62, p.ry); }
  const windows = wsouth.open.map((o) => { const e = o.door ? 0.07 : 0.05; const lo = o.v0 + (o.door ? 0.11 : 0.05); const hi = o.v1 - (o.door ? 0.12 : 0.05); return { o: [wsouth.o[0] - (o.u0 + e), lo, wsouth.o[2] + (o.door ? -0.04 : 0.05)], e1: [-(o.u1 - o.u0 - 2 * e), 0, 0], e2: [0, hi - lo, 0], n: wsouth.n, area: (o.u1 - o.u0 - 2 * e) * (hi - lo) }; });
  return { aoMin: 0.3, W, D, H, charts, shell, flat, statics: st, props, windows, lamps, sw, lines: [[0, 0, 0, 0]], panes, solids, floorColor: hex(place.floor), light: LIGHT, warm: true, night: 1, dim: 0.35, lampsOn: true, key: 0.88, env: [1.6, 1.6, 0.4] };
}
