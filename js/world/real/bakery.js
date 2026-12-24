// The bakery behind the café: ivory walls with a tiled skirt, steel machines in one row, two big worktables and a wooden
// counter under the windows, morning light through half-drawn blinds. Plain data, shared by the renderer and the light baker (baker.js).
import { Geo, MAT, surf, hex } from './geo.js';
import { walls, wallSheet, windowUnit, propOutline, placeKey } from './workshop.js';
import { bsheet } from './bakery-layout.js';
import { ledPanel, wallClock, extinguisher, fridge, WASH } from './meal-props.js';
import { dishRack } from './cafe-props.js';
import * as P from './bakery-props.js';

const { M, B } = P;
export const H = 2.8;
export const VERSION = 'bakery-3'; // raise when the model or the light changes
const deg = Math.PI / 180;

// Mid-morning sun from the west side of the yard, softened by blinds; white panels in the ceiling do the rest.
const EL = 31 * deg; const AZ = 33 * deg;
const LIGHT = {
  sunDir: [-Math.cos(EL) * Math.cos(AZ), Math.sin(EL), Math.cos(EL) * Math.sin(AZ)], sunE: [15.5, 12.8, 9.4], glass: 0.8,
  lampL: [3.5, 3.45, 3.25], glow: [6.2, 6.1, 5.75], wb: [1, 1, 1.02],
  sky: { h: [1.1, 1.16, 1.2], z: [0.36, 0.6, 1.0], g: [0.36, 0.38, 0.28] },
};
export const layoutKey = place => placeKey(place, VERSION);

export function describe(place, sizeOf = () => [0.8, 0.6]) {
  const W = place.width; const D = place.depth; const ws = walls(W, D); const [wn, wsouth, ww, we] = ws; const N = -D / 2; const E = W / 2;
  const wallSurf = surf(place.wall, 0.75, 0, MAT.GLAZE); const floorSurf = surf(place.floor, 0.22, 0, MAT.CERAMIC); const ceilSurf = surf('#f2f1ec', 0.9, 0, MAT.ACOUSTIC);
  // three windows over the wooden counter
  const n3 = Math.max(1, Math.round((D - 2) / 1.75)); const step = (D - 1.7) / n3; const wins = []; for (let i = 0; i < n3; i++) { const c = 0.45 + step * (i + 0.5); const o = { u0: c - step / 2 + 0.12, u1: c + step / 2 - 0.12, v0: 1.12, v1: 2.36 }; ww.open.push(o); wins.push(o); }

  const charts = []; const shell = []; const flat = new Geo(); const toWorld = (w, g) => new Geo().add(g, w.o[0], 0, w.o[2], w.ry); const chart = (id, o, e1, e2, n, res) => { charts.push({ id, o, e1, e2, n, res }); return charts.length - 1; };
  const f = new Geo(); f.patch([-W / 2 - 0.04, 0, D / 2 + 0.04], [W + 0.08, 0, 0], [0, 0, -D - 0.08], floorSurf, { max: 1 }); shell.push({ chart: chart('floor', [-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], [0, 1, 0], 24), geo: f });
  const c = new Geo(); c.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 1 }); shell.push({ chart: chart('ceil', [-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], [0, -1, 0], 12), geo: c });
  flat.patch([-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], floorSurf, { max: 99 }); flat.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 99 });
  for (const w of ws) { const g = new Geo(); wallSheet(g, w, wallSurf, false, H); shell.push({ chart: chart(w.id, w.o, w.e.map(v => v * w.L), [0, H, 0], w.n, 20), geo: toWorld(w, g) }); flat.add(toWorld(w, g)); }

  // ---- fixed parts
  const st = new Geo(); st.fine = true; const solids = []; const panes = []; const lamps = []; const onWall = (w, fn) => { const g = new Geo(); g.fine = true; fn(g); st.add(g, w.o[0], 0, w.o[2], w.ry); };
  const block = (x, z, w, d) => solids.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  const overlaps = (x, z, w, d) => place.props.some((p) => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); return Math.abs(p.x - x) < (a + w) / 2 - 0.02 && Math.abs(p.z - z) < (b + d) / 2 - 0.02; });
  /** Furniture that is not a prop gives way when a prop has been put in its place. w, d = its outline in the room. */
  const stand = (x, z, w, d, fn, ry = 0, solid = true) => { if (Math.abs(x) + w / 2 > W / 2 + 0.03 || Math.abs(z) + d / 2 > D / 2 + 0.03 || overlaps(x, z, w, d)) return false; st.at(x, 0, z, () => fn(st), ry); if (solid) block(x, z, w, d); return true; };
  const at = t => place.props.filter(p => p.type === t); const prop = t => at(t)[0]; const uOf = (w, x, z) => (x - w.o[0]) * w.e[0] + (z - w.o[2]) * w.e[2];
  const free = (w, u, half) => !place.props.some((p) => { const d = (p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]; return ['door', 'whiteboard', 'handwash', 'fridge', 'deckoven'].includes(p.type) && d < 0.62 && Math.abs(uOf(w, p.x, p.z) - u) < half + propOutline(p.type, sizeOf(p.type), p.rot)[w.e[0] ? 0 : 1] / 2 + 0.03; });
  const hang = (w, u, half, y, fn) => { if (free(w, u, half)) onWall(w, g => g.at(u, y, 0, () => fn(g))); };
  const taped = (g, name, w, h, y = 0) => { g.print(w, h, 0, y, 0.0035, bsheet(name), 0.5); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(0.03, 0.012, 0.0008, a * (w / 2 - 0.018), y + b * (h / 2 - 0.008) - 0.006, 0.0042, surf('#e9eef0', 0.3), { bev: 0 }); };

  onWall(ww, (g) => { wins.forEach((o, i) => { windowUnit(g, o); g.at((o.u0 + o.u1) / 2, o.v1 + 0.06, 0, () => P.rollerBlind(g, o.u1 - o.u0 + 0.1, [0.62, 0.42, 0.74][i % 3])); }); });
  for (const w of ws) onWall(w, (g) => { const gaps = at('door').filter(p => Math.abs((p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]) < 0.4).map((p) => { const u = uOf(w, p.x, p.z); return [u - 0.57, u + 0.57]; }); let u = 0; for (const [a, b] of [...gaps, [w.L, w.L]]) { if (a - u > 0.05) g.box(a - u, 0.09, 0.012, (a + u) / 2, 0, 0.006, M.grey, { bev: 0.003, max: 0.8 }); u = b; } });

  // ---- the row of machines along the north wall, around the oven and the floor mixer
  const nz = N + 0.42; const oven = prop('deckoven');
  stand(-4.02, nz, 0.8, 0.72, g => fridge(g)); stand(-3.18, nz, 0.8, 0.72, g => fridge(g)); stand(-2.5, N + 0.4, 0.48, 0.66, g => P.trayRack(g, { fill: [2, 5] }));
  if (oven) { const x = oven.x + 0.2; const z = oven.z - 0.2; if (oven.rot % 360 === 0) { st.cyl(0.075, H - 1.72, x, 1.72, z, M.steelLt, { seg: 28 }); st.lathe([[0.13, H - 0.01], [0.13, H - 0.004], [0.078, H - 0.002]].reverse(), x, 0, z, M.steelLt, { seg: 28 }); } }
  { const x = -0.12; if (stand(x, N + 0.42, P.PROOF.w, P.PROOF.d, g => P.proofer(g))) panes.push({ x, z: N + 0.42, ry: 0, geo: P.prooferGlass() }); }
  stand(1.72, N + 0.36, 0.95, 0.62, (g) => { P.bench(g, 0.95, 0.62, 0.86); g.at(-0.22, 0.86, 0, () => P.standMixer(g)); g.at(0.2, 0.86, 0, () => { for (let i = 0; i < 4; i++) g.at(0, i * 0.028, 0, () => P.bowl(g, 0.15, 0.1)); }); g.at(0, 0.22, 0, () => { for (let i = 0; i < 2; i++) g.at(-0.22 + i * 0.42, 0, 0, () => g.box(0.36, 0.3, 0.42, 0, 0, 0, i ? B.kraft : B.white, { bev: 0.01 })); }); });
  stand(2.55, N + 0.36, 0.42, 0.52, g => P.ingredientBin(g, 'flour')); stand(3.0, N + 0.36, 0.42, 0.52, g => P.ingredientBin(g, 'sugar')); stand(3.92, N + 0.32, 1.1, 0.46, g => P.pantry(g, 1.1));
  hang(wn, uOf(wn, 0.62, 0), 0.2, 1.72, (g) => { g.box(0.42, 0.52, 0.14, 0, -0.26, 0.07, B.cream, { bev: 0.006 }); g.box(0.36, 0.46, 0.006, 0, -0.23, 0.143, B.cream, { bev: 0.003 }); g.box(0.03, 0.06, 0.012, 0.15, -0.02, 0.15, M.black, { bev: 0.003 }); for (const a of [-0.08, 0.08]) g.rod([a, 0.26, 0.07], [a, H - 1.72, 0.07], 0.012, M.tube, { seg: 10, caps: false }); });
  hang(wn, uOf(wn, 1.72, 0), 0.42, 1.52, (g) => { g.box(0.9, 0.03, 0.02, 0, 0, 0.012, M.steelLt, { bev: 0.004, max: 0.5 }); for (let i = 0; i < 6; i++) g.at(-0.36 + i * 0.145, 0, 0.03, () => { g.tube([[0, 0.012, -0.01], [0, 0.0, 0.02], [0, 0.014, 0.026]], 0.0026, M.bright, { seg: 6 }); g.at(0, -0.27, 0.016, () => (i % 3 === 0 ? P.whisk(g) : i % 3 === 1 ? g.at(0, 0.28, 0, () => P.spatula(g, i > 2 ? M.green : B.rubber), 0, Math.PI) : g.at(0, 0.19, 0, () => g.at(0, 0, 0, () => P.scoop(g), 0, -Math.PI / 2 + 0.05)))); }); g.at(0, 0.2, 0, () => { g.box(0.62, 0.155, 0.006, 0, -0.0775, 0.003, B.wood, { bev: 0.002 }); g.print(0.6, 0.15, 0, 0, 0.0066, bsheet('tools'), 0.5); }); });

  // ---- wooden counter with the sink under the windows
  { const L = Math.min(D - 1.55, 5.6); const z = N + 0.95 + L / 2 + 0.05; if (stand(-W / 2 + 0.31, z, 0.62, L, (g) => {
    P.woodCounter(g, L, { sink: L / 2 - 0.9 }); g.at(-L / 2 + 0.42, 0.86, -0.04, () => P.microwave(g)); g.at(-L / 2 + 0.98, 0.86, -0.02, () => P.standMixer(g), 0.35); g.at(L / 2 - 1.62, 0.86, 0, () => dishRack(g)); g.at(-L / 2 + 1.38, 0.86, -0.1, () => P.utensils(g)); for (const [i, k] of ['cocoa', 'salt', 'flour'].entries()) g.at(-L / 2 + 1.72 + i * 0.16, 0.86, -0.12, () => P.jar(g, k, [B.cocoa, B.salt, B.flour][i])); g.at(-L / 2 + 2.5, 0.86, 0.02, () => { P.sheetPan(g, B.alu); g.at(-0.12, 0.006, 0, () => P.loaf(g), 0.1); g.at(0.13, 0.006, 0, () => P.loaf(g), -0.08); }); g.at(L / 2 - 0.36, 0.86, -0.12, () => { for (let i = 0; i < 3; i++) g.at(0, i * 0.03, 0, () => P.bowl(g, 0.12, 0.085)); });
  }, Math.PI / 2)) { /* its splash-back */ onWall(ww, g => g.box(L, 0.2, 0.012, uOf(ww, 0, z), 0.86, 0.006, B.top, { bev: 0.003, max: 0.5 })); } }

  // ---- wall prints
  hang(we, uOf(we, E, -2.46), 0.36, 1.62, g => taped(g, 'fifo', 0.72, 0.522)); hang(we, uOf(we, E, -1.66), 0.36, 1.62, (g) => { g.box(0.69, 0.9, 0.012, 0, -0.45, 0.006, M.white, { bev: 0.003 }); g.print(0.66, 0.861, 0, 0, 0.0126, bsheet('steps'), 0.4); });
  hang(wsouth, uOf(wsouth, -1.55, D / 2), 0.34, 1.62, (g) => { g.box(0.65, 0.84, 0.012, 0, -0.42, 0.006, M.white, { bev: 0.003 }); g.print(0.62, 0.809, 0, 0, 0.0126, bsheet('ovencare'), 0.4); }); hang(wsouth, uOf(wsouth, -2.55, D / 2), 0.28, 1.62, g => { g.box(0.5, 0.565, 0.014, 0, -0.2825, 0.007, B.wood, { bev: 0.003 }); g.print(0.46, 0.526, 0, 0, 0.0146, bsheet('bread'), 0.4); }); hang(wsouth, uOf(wsouth, -3.3, D / 2), 0.28, 1.62, g => { g.box(0.5, 0.565, 0.014, 0, -0.2825, 0.007, B.wood, { bev: 0.003 }); g.print(0.46, 0.526, 0, 0, 0.0146, bsheet('wheat'), 0.4); }); hang(wsouth, uOf(wsouth, 0.35, D / 2), 0.2, 2.28, g => wallClock(g));
  stand(-3.0, D / 2 - 0.36, 1.1, 0.5, (g) => { P.bench(g, 1.1, 0.5, 0.86); g.at(-0.26, 0.86, 0, () => { P.coolTray(g, 0.5, 0.38); for (let i = 0; i < 2; i++) g.at(-0.11 + i * 0.23, 0.008, 0, () => P.loaf(g), i ? -0.1 : 0.06); }); g.at(0.32, 0.86, 0, () => P.loafBasket(g)); g.at(0.2, 0.22, 0, () => P.flourSack(g), Math.PI / 2); }, Math.PI);

  // ---- door, sign above, extinguisher, switch
  const door = prop('door'); if (door) { const a = door.rot * deg; st.at(Math.abs(door.x) > E - 0.5 ? Math.sign(door.x) * E : door.x, 0, Math.abs(door.z) > D / 2 - 0.5 ? Math.sign(door.z) * D / 2 : door.z, () => { st.box(0.64, 0.19, 0.05, 0, 2.27, 0.03, B.wood, { bev: 0.006 }); st.print(0.6, 0.16, 0, 2.365, 0.0556, bsheet('door'), 0.5); st.at(-0.86, 0, 0.14, () => extinguisher(st)); }, a); }
  let sw; { const p = door || { x: 0, z: D / 2, rot: 180 }; const a = p.rot * deg; const lx = door ? 0.8 : 0; const wz = Math.abs(p.z) > D / 2 - 0.6; const px = p.x + Math.cos(a) * lx; const pz = p.z - Math.sin(a) * lx; sw = { x: wz ? px : Math.sign(p.x) * E, y: 1.32, z: wz ? Math.sign(p.z) * D / 2 : pz, ry: wz ? (p.z > 0 ? Math.PI : 0) : (p.x > 0 ? -Math.PI / 2 : Math.PI / 2) };
    st.at(sw.x, sw.y, sw.z, () => { st.box(0.125, 0.125, 0.012, 0, -0.0625, 0.006, M.white, { bev: 0.004 }); for (const q of [-0.026, 0.026]) st.at(q, 0, 0.0125, () => st.box(0.044, 0.088, 0.008, 0, -0.044, 0, M.white, { bev: 0.003 }), 0, 0.05); st.box(0.02, 0.0035, 0.002, -0.026, -0.036, 0.0175, surf('#ffb04a', 0.4, 0, MAT.GLOW), { bev: 0 }); }, sw.ry); }

  // ---- lamps: white panels in step with the ceiling grid
  for (const z of [-2.1, 0.3, 2.7]) for (const x of [-3, -0.6, 1.8, 3.9]) { if (Math.abs(z) > D / 2 - 0.4 || Math.abs(x) + 0.6 > E) continue; ledPanel(st, x, z, H); lamps.push({ o: [x - 0.58, H - 0.012, z - 0.28], e1: [1.16, 0, 0], e2: [0, 0, 0.56], n: [0, -1, 0], area: 1.16 * 0.56 }); }

  // ---- props
  const cache = new Map(); const build = (t, size) => { if (!cache.has(t)) cache.set(t, P.buildBakeryProp(t, size)); return cache.get(t); };
  const props = place.props.map((p) => { let { x, z } = p; if (p.type === 'door' || p.type === 'whiteboard') { if (Math.abs(z) > D / 2 - 0.4) z = Math.sign(z) * (D / 2 - 0.045); else if (Math.abs(x) > E - 0.4) x = Math.sign(x) * (E - 0.045); } return { id: p.id, type: p.type, x, z, ry: p.rot * deg, geo: build(p.type, sizeOf(p.type)) }; });
  for (const p of props) if (p.type === 'deckoven') { const O = P.OVEN; for (const [i, y] of O.y.entries()) { const g = new Geo(); g.add(P.doorGlass(), (O.x0 + O.x1) / 2, y + O.m1, O.z); panes.push({ geo: g, x: p.x, z: p.z, ry: p.ry, tint: 0.32, ...(i === O.deck ? { prop: p.id } : {}) }); } }

  const windows = ww.open.map(o => ({ o: [ww.o[0] - 0.055, o.v0 + 0.05, ww.o[2] - o.u0 - 0.05], e1: [0, 0, -(o.u1 - o.u0 - 0.1)], e2: [0, o.v1 - o.v0 - 0.1, 0], n: ww.n, area: (o.u1 - o.u0 - 0.1) * (o.v1 - o.v0 - 0.1) }));
  const basin = props.find(p => p.type === 'handwash'); const glass = basin && (([a, b, y0, y1], s, q) => [basin.x + (a + b) / 2 * q - 0.2 * s, (y0 + y1) / 2, basin.z - (a + b) / 2 * s - 0.2 * q])(WASH.mirror, Math.sin(basin.ry), Math.cos(basin.ry));
  // lines[1] = how high the tiles go: along the walls, and behind the machines (north of the third number)
 
  return { mirror: glass, W, D, H, charts, shell, flat, statics: st, props, windows, lamps, sw, lines: [[0, 0, 0, 0], [1.0, 2.0, N + 0.3, 0]], panes, solids, floorColor: hex(place.floor), light: LIGHT, warm: true, night: 0.75, dim: 0.22, lampsOn: true, key: 0.84, env: [0.2, 1.6, 0.9] };
}
