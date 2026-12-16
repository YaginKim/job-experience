// The school cafeteria: white walls, one wall of framed windows, a steel kitchen behind the serving line, early morning.
// Plain data like workshop.js, shared by the renderer and the light baker.
import { Geo, MAT, surf, hex } from './geo.js';
import { walls, wallSheet, windowUnit, propOutline, placeKey } from './workshop.js';
import { msheet } from './meal-layout.js';
import * as P from './meal-props.js';

const { M } = P;
export const H = 3;
export const VERSION = 'meal-6'; // raise when the model or the light changes
const deg = Math.PI / 180;

// A low sun almost in line with the window wall: it slips in sideways and lies only along the windows.
const EL = 18 * deg; const AZ = 71 * deg;
const LIGHT = {
  sunDir: [-Math.cos(EL) * Math.cos(AZ), Math.sin(EL), Math.cos(EL) * Math.sin(AZ)], sunE: [19, 15.2, 10.4], glass: 0.8,
  lampL: [3.1, 3.3, 3.42],       // flat white panels, about 5700 K
  glow: [5.6, 5.95, 6.15], wb: [1, 1, 1],
  sky: { h: [1.12, 1.2, 1.28], z: [0.34, 0.6, 1.08], g: [0.34, 0.4, 0.28] }, // clear and cool, with green ground below
};
export const layoutKey = place => placeKey(place, VERSION);
export const KITCHEN = 0.24; // the kitchen's floor ends under the serving line (z)

export function describe(place, sizeOf = () => [0.8, 0.6]) {
  const W = place.width; const D = place.depth; const ws = walls(W, D); const [wn, wsouth, ww, we] = ws;
  const wallSurf = surf(place.wall, 0.8, 0, MAT.GLAZE); const floorSurf = surf(place.floor, 0.2, 0, MAT.CERAMIC); const ceilSurf = surf('#f1f3f3', 0.9, 0, MAT.ACOUSTIC);

  // ---- four wide windows to the west
  const n4 = Math.max(2, Math.round(D / 3)); const step = D / n4; for (let i = 0; i < n4; i++) { const c = step * (i + 0.5); ww.open.push({ u0: c - 1.12, u1: c + 1.12, v0: 0.96, v1: 2.46 }); }

  const charts = []; const shell = []; const flat = new Geo(); const toWorld = (w, g) => new Geo().add(g, w.o[0], 0, w.o[2], w.ry);
  const chart = (id, o, e1, e2, n, res) => { charts.push({ id, o, e1, e2, n, res }); return charts.length - 1; };
  const f = new Geo(); f.patch([-W / 2 - 0.04, 0, D / 2 + 0.04], [W + 0.08, 0, 0], [0, 0, -D - 0.08], floorSurf, { max: 1 });
  shell.push({ chart: chart('floor', [-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], [0, 1, 0], 18), geo: f });
  const c = new Geo(); c.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 1 });
  shell.push({ chart: chart('ceil', [-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], [0, -1, 0], 10), geo: c });
  flat.patch([-W / 2, 0, D / 2], [W, 0, 0], [0, 0, KITCHEN - D / 2], floorSurf, { max: 99 }); flat.patch([-W / 2, 0, KITCHEN], [W, 0, 0], [0, 0, -D / 2 - KITCHEN], surf('#a3aba9', 0.6), { max: 99 }); flat.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 99 });
  for (const w of ws) { const g = new Geo(); wallSheet(g, w, wallSurf, false, H); shell.push({ chart: chart(w.id, w.o, w.e.map(v => v * w.L), [0, H, 0], w.n, 17), geo: toWorld(w, g) }); flat.add(toWorld(w, g)); }

  // ---- fixed parts
  const st = new Geo(); st.fine = true; const solids = []; const panes = []; const lamps = []; const onWall = (w, fn) => { const g = new Geo(); g.fine = true; fn(g); st.add(g, w.o[0], 0, w.o[2], w.ry); };
  const block = (x, z, w, d) => solids.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  const overlaps = (x, z, w, d) => place.props.some((p) => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); return Math.abs(p.x - x) < (a + w) / 2 - 0.02 && Math.abs(p.z - z) < (b + d) / 2 - 0.02; });
  /** Furniture that is not a prop: it gives way when a prop has been put in its place. w, d = its outline in the room. */
  const stand = (x, z, w, d, fn, ry = 0, solid = true) => { if (Math.abs(x) + w / 2 > W / 2 + 0.03 || Math.abs(z) + d / 2 > D / 2 + 0.03 || overlaps(x, z, w, d)) return false; st.at(x, 0, z, () => fn(st), ry); if (solid) block(x, z, w, d); return true; };
  const at = t => place.props.filter(p => p.type === t); const prop = t => at(t)[0]; const N = -D / 2; const E = W / 2;
  const lamp = (x, y, z, w, d, L) => lamps.push({ o: [x - w / 2, y, z - d / 2], e1: [w, 0, 0], e2: [0, 0, d], n: [0, -1, 0], area: w * d, ...(L ? { L } : {}) });

  onWall(ww, (g) => { for (const o of ww.open) windowUnit(g, o); g.box(D, 0.03, 0.2, D / 2, 0.9, 0.1, M.white, { bev: 0.006, max: 0.6 }); for (let i = 1; i < n4; i++) if (Math.abs(D / 2 - i * step) > 0.4) g.at(i * step, 2.3, 0, () => P.wallFan(g)); });
  for (const w of ws) onWall(w, (g) => { const gaps = place.props.filter(p => p.type === 'door' && Math.abs((p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]) < 0.4).map((p) => { const u = (p.x - w.o[0]) * w.e[0] + (p.z - w.o[2]) * w.e[2]; return [u - 0.57, u + 0.57]; }); let u = 0; for (const [a, b] of [...gaps, [w.L, w.L]]) { if (a - u > 0.05) g.box(a - u, 0.1, 0.012, (a + u) / 2, 0, 0.006, M.grey, { bev: 0.003, max: 0.8 }); u = b; } });

  // ---- the line between kitchen and hall: two tiled columns, a beam with the sign, the serving counter
  const sv = prop('servingline'); const lz = sv ? sv.z : 0; const cx = [-4.0, 4.0];
  st.box(W, 0.52, 0.32, 0, H - 0.52, lz, M.wall, { bev: 0.004, max: 0.35 }); flat.box(W, 0.52, 0.32, 0, H - 0.52, lz, surf('#eef1f1', 0.6), { bev: 0, max: 99 });
  for (const x of cx) if (!overlaps(x, lz, 0.42, 0.42)) { st.box(0.42, H - 0.52, 0.42, x, 0, lz, M.tile, { bev: 0.006, max: 0.3 }); st.box(0.45, 0.1, 0.45, x, 0, lz, M.steel, { bev: 0.003 }); for (const a of [-1, 1]) for (const b of [-1, 1]) st.box(0.03, 1.2, 0.03, x + a * 0.2, 0.1, lz + b * 0.2, M.bright, { bev: 0.006, max: 0.6 }); block(x, lz, 0.45, 0.45); }
  st.at(0, H - 0.26, lz + 0.161, () => { st.box(1.64, 0.4, 0.02, 0, -0.2, 0.008, M.blue, { bev: 0.004 }); st.print(1.62, 0.36, 0, 0, 0.0186, msheet('serve'), 0.35); }); for (const x of [-5.6, 5.5]) st.at(x, H - 0.26, lz + 0.161, () => { st.box(0.94, 0.4, 0.016, 0, -0.2, 0.006, M.white, { bev: 0.003 }); st.print(0.92, 0.368, 0, 0, 0.0146, msheet('kitchen'), 0.4); }); st.at(2.45, H - 0.27, lz + 0.161, () => P.wallClock(st));
  if (sv) { // plain counters carry the line on to the columns
    const y0 = sv.z; const turn = sv.rot % 360 ? Math.PI : 0; const wing = (a, b, fn) => { const w = b - a; if (w > 0.4) stand((a + b) / 2, y0, w, 0.8, (g) => { g.box(w, 0.035, 0.72, 0, P.SERVE.T - 0.035, 0, M.steel, { bev: 0.003, max: 0.3 }); P.lineBody(g, w); P.guard(g, w); fn(g, w); }, turn); if (w > 0.4) panes.push({ x: (a + b) / 2, z: y0, ry: turn, geo: P.guardGlass(w) }); };
    wing(-3.76, sv.x - 1.3, (g, w) => { const T = P.SERVE.T; for (const a of [-0.8, -0.36, 0.08]) g.at(a, T, 0.1, () => P.trayPile(g, 16 + Math.round(Math.abs(a) * 12))); g.at(0.48, T, 0.1, () => P.cutleryBin(g, 0)); g.at(0.74, T, 0.1, () => P.cutleryBin(g, 1)); }); // from the cook's side this is the right end, where the queue starts
    wing(sv.x + 1.3, 3.76, (g, w) => { const T = P.SERVE.T; g.at(-0.7, T + 0.1, 0.1, () => P.pan(g, 0.53, 0.4, 0.1)); g.at(-0.05, T, 0.1, () => { for (let i = 0; i < 3; i++) g.at(0, i * 0.055, 0, () => P.bowl(g, 0.17, 0.1)); }); g.at(0.6, T, 0.08, () => P.stockpot(g, 0.17, 0.26)); });
    panes.push({ prop: sv.id, x: sv.x, z: sv.z, ry: turn, geo: P.guardGlass(2.6) });
  }

  // ---- cooking line along the north wall
  const nz = N + 0.42; const hx = [-3.3, 3.05]; const hoodLamps = []; st.at((hx[0] + hx[1]) / 2, 0, N + 0.005, () => { for (const l of P.hood(st, hx[1] - hx[0], 1.2, H)) hoodLamps.push([l[0] + (hx[0] + hx[1]) / 2, l[1], l[2] + N]); });
  stand(-2.55, nz, 1.3, 0.8, (g) => { P.gasRange(g); g.at(-0.42, 0.91, -0.17, () => P.stockpot(g, 0.17, 0.26)); g.at(0.43, 0.91, 0.16, () => wok(g)); g.at(0.0, 1.472, -0.26, () => { for (let i = 0; i < 4; i++) g.at(-0.45 + i * 0.3, 0, 0, () => P.stockpot(g, 0.1, 0.15)); }); });
  for (const x of [0.62, 2.14]) stand(x, nz + 0.05, 1.4, 0.8, g => P.kettle(g, { full: false }));
  stand(-3.9, nz - 0.02, 0.8, 0.7, g => P.fridge(g)); onWall(wn, (g) => { for (const [x, w] of [[(hx[0] + hx[1]) / 2, hx[1] - hx[0]]]) g.box(w, 1.14, 0.01, x + W / 2, 0.9, 0.005, M.steel, { bev: 0.002, max: 0.5 }); g.tube([[3.6, 1.92, 0.03], [W / 2 + 3.0, 1.92, 0.03]], 0.017, M.gas, { seg: 12, steps: 4 }); for (const x of [-2.2, -0.35, 1.2, 2.7]) g.at(x + W / 2, 1.92, 0.03, () => { g.cyl(0.017, 0.5, 0, -0.5, 0, M.gas, { seg: 10 }); g.box(0.05, 0.05, 0.05, 0, -0.14, 0, M.bright, { bev: 0.01 }); g.box(0.014, 0.09, 0.014, 0.0, -0.16, 0.035, M.yellow, { bev: 0.003 }); }); });
  stand(5.2, N + 0.4, 0.86, 0.76, g => P.ovenTower(g)); stand(6.25, N + 0.4, 0.82, 0.72, g => P.riceCooker(g));
  stand(E - 0.33, -4.35, 0.6, 1.2, g => P.trayCabinet(g), -Math.PI / 2); onWall(wn, g => { g.at(3.95 + W / 2, 1.5, 0, () => { g.box(1.16, 0.024, 0.3, 0, 0, 0.15, M.steel, { bev: 0.004, max: 0.4 }); for (const a of [-0.45, 0.45]) g.box(0.02, 0.16, 0.22, a, -0.16, 0.11, M.tube); for (let i = 0; i < 4; i++) g.at(-0.42 + i * 0.28, 0.024, 0.15, () => (i % 2 ? P.stockpot(g, 0.11, 0.18) : [0, 1, 2].forEach(k => g.at(0, k * 0.035, 0, () => P.bowl(g, 0.13, 0.07))))); g.rod([-0.5, -0.22, 0.05], [0.5, -0.22, 0.05], 0.007, M.bright); for (let i = 0; i < 6; i++) hangingTool(g, -0.42 + i * 0.165, -0.22, 0.05, i); }); });

  // ---- islands
  const gx = 1.35; const gz = -2.95; if (stand(gx, gz, 2.1, 0.95, g => { P.griddle(g); g.at(-0.5, 0.802, -0.05, () => P.pan(g, 0.5, 0.34, 0.03)); })) { st.at(gx, 0, gz, () => { for (const l of P.hood(st, 2.5, 1.35, H, { island: true })) hoodLamps.push([l[0] + gx, l[1], l[2] + gz]); }); }
  stand(-5.65, -3.2, 0.56, 0.8, (g) => { g.at(0, 0, 0, () => { g.box(0.56, 0.02, 0.8, 0, 0.12, 0, M.steelDk, { max: 0.5 }); for (const a of [-1, 1]) for (const b of [-1, 1]) g.cyl(0.04, 0.12, a * 0.2, 0, b * 0.32, M.rubber, { seg: 12 }); for (let k = 0; k < 2; k++) for (const b of [-1, 1]) g.at(0, 0.14 + k * 0.245, b * 0.2, () => { P.crate(g, 0.54, 0.38, 0.24, [M.bin, M.blue][k]); vegFill(g, k * 2 + (b + 1) / 2, k); }); }); });
  stand(-5.75, -1.55, 0.55, 0.85, g => P.cart(g), Math.PI / 2); stand(4.05, -1.75, 0.5, 1.2, g => P.rack(g, 1.2, 0.5), Math.PI / 2);
  for (const [x, z, w, d] of [[-1.6, -4.45, 8.6, 0.24], [1.35, -2.15, 2.6, 0.2]]) drain(st, x + (w > 5 ? 1.35 : 0), z, w, d);
  onWall(wn, (g) => { const u = -5.28 + W / 2; g.box(0.5, 0.05, 0.02, u, 1.72, 0.01, M.steelLt, { bev: 0.004 }); for (const a of [-0.16, 0.12]) g.tube([[u + a, 1.75, 0.02], [u + a, 1.735, 0.06], [u + a, 1.76, 0.075]], 0.005, M.bright, { seg: 8 }); g.at(u - 0.16, 1.73, 0.06, () => P.gown(g)); P.paperOn(g, 'rules', 0.4, 0.533, u, 2.12); });

  // ---- dining hall: two long rows of tables
  const rows = [2.95, 4.95].filter(z => z + 0.6 < D / 2); for (const z of rows) for (let x = -5.2; x < 2.4; x += 1.4) if (stand(x, z, 1.4, 0.8, (g) => { P.longTable(g); P.seats(g, 1); P.seats(g, -1); }, 0, false)) block(x, z, 1.4, 1.1); for (const p of at('table')) block(p.x, p.z, 1.4, 1.1);
  stand(E - 0.22, 3.75, 0.42, 0.36, g => P.waterStand(g), -Math.PI / 2); stand(E - 0.26, 4.95, 0.5, 0.92, g => P.toolLocker(g), -Math.PI / 2);
  const door = prop('door'); const free = (w, u, half) => !place.props.some((p) => { const d = (p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]; const q = (p.x - w.o[0]) * w.e[0] + (p.z - w.o[2]) * w.e[2]; return ['door', 'whiteboard'].includes(p.type) && d < 0.5 && Math.abs(q - u) < half + sizeOf(p.type)[0] / 2 + 0.04; });
  const uOf = (w, x, z) => (x - w.o[0]) * w.e[0] + (z - w.o[2]) * w.e[2];
  onWall(wsouth, (g) => { const put = (x, half, y, fn) => { const u = uOf(wsouth, x, D / 2); if (free(wsouth, u, half)) g.at(u, y, 0, () => fn()); };
    put(-0.2, 0.6, 1.6, () => { P.noticeBoard(g, 1.15, 0.95); P.paperOn(g, 'today', 0.46, 0.613, -0.27, 0.1, 0.0235); P.paperOn(g, 'origin', 0.46, 0.329, 0.27, 0.24, 0.0235); P.paperOn(g, 'temp', 0.28, 0.358, 0.2, -0.16, 0.0235); }); put(-1.7, 0.3, 1.62, () => P.framedSheet(g, 'eat', 0.5, 0.571)); put(-2.5, 0.3, 1.62, () => P.framedSheet(g, 'line', 0.5, 0.571)); put(-4.6, 0.2, 2.3, () => P.wallFan(g)); put(0.95, 0.2, 2.35, () => P.wallFan(g)); });
  onWall(we, (g) => { const put = (z, half, y, fn) => { const u = uOf(we, E, z); if (free(we, u, half)) g.at(u, y, 0, () => fn()); }; put(1.15, 0.3, 1.62, () => P.framedSheet(g, 'allergy', 0.52, 0.693)); put(3.0, 0.2, 2.35, () => P.wallFan(g)); put(-0.5, 0.2, 2.3, () => P.wallFan(g)); });
  if (door) { const a = door.rot * deg; st.at(Math.abs(door.x) > E - 0.5 ? Math.sign(door.x) * E : door.x, 0, Math.abs(door.z) > D / 2 - 0.5 ? Math.sign(door.z) * D / 2 : door.z, () => { st.box(0.62, 0.19, 0.05, 0, 2.3, 0.03, M.white, { bev: 0.006 }); const r = msheet('exit'); st.patch([-0.29, 2.315, 0.0558], [0.58, 0, 0], [0, 0.16, 0], { c: [0.6, 0.6, 0.6], r: 0.3, m: 1, t: MAT.PRINT }, { max: 0.5, rect: r }); st.at(-0.95, 0, 0.14, () => P.extinguisher(st)); }, a); }

  // ---- lamps: white panels in step with the ceiling grid, small downlights round the air conditioner
  const rowsZ = [-4.2, -1.5, 1.5, 3.3, 5.1].filter(z => Math.abs(z) < D / 2 - 0.4); for (const z of rowsZ) for (const x of [-5.4, -3, -0.6, 1.8, 4.2, 6].filter(v => v + 0.6 < E)) { if (z === 3.3 && x === -0.6) continue; if (Math.abs(x - gx) < 1.9 && Math.abs(z - gz) < 1.0) continue; P.ledPanel(st, x, z, H); lamp(x, H - 0.012, z, 1.16, 0.56); }
  P.airCon(st, -0.6, 3.3, H); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; downlight(st, -0.6 + Math.cos(a) * 1.15, 3.3 + Math.sin(a) * 0.95); } P.airCon(st, 3.9, -3.1, H); for (const l of hoodLamps) lamp(l[0], l[1], l[2], 0.58, 0.1, [7, 7.4, 7.7]);

  // light switch beside the door
  let sw; { const p = door || { x: 0, z: D / 2, rot: 180 }; const a = p.rot * deg; const lx = door ? 0.8 : 0; const wz = Math.abs(p.z) > D / 2 - 0.6; const px = p.x + Math.cos(a) * lx; const pz = p.z - Math.sin(a) * lx;
    sw = { x: wz ? px : Math.sign(p.x) * E, y: 1.22, z: wz ? Math.sign(p.z) * D / 2 : pz, ry: wz ? (p.z > 0 ? Math.PI : 0) : (p.x > 0 ? -Math.PI / 2 : Math.PI / 2) };
    st.at(sw.x, sw.y, sw.z, () => { st.box(0.125, 0.125, 0.012, 0, -0.0625, 0.006, M.white, { bev: 0.004 }); for (const q of [-0.026, 0.026]) st.at(q, 0, 0.0125, () => st.box(0.044, 0.088, 0.008, 0, -0.044, 0, M.white, { bev: 0.003 }), 0, 0.05); st.box(0.02, 0.0035, 0.002, -0.026, -0.036, 0.0175, surf('#ffb04a', 0.4, 0, MAT.GLOW), { bev: 0 }); }, sw.ry); }

  // ---- props
  const cache = new Map(); const build = (t, size) => { if (!cache.has(t)) cache.set(t, P.buildMealProp(t, size)); return cache.get(t); };
  const props = place.props.map((p) => { let { x, z } = p; if (p.type === 'door' || p.type === 'whiteboard') { if (Math.abs(z) > D / 2 - 0.4) z = Math.sign(z) * (D / 2 - 0.045); else if (Math.abs(x) > E - 0.4) x = Math.sign(x) * (E - 0.045); } return { id: p.id, type: p.type, x, z, ry: p.rot * deg, geo: build(p.type, sizeOf(p.type)) }; });

  const windows = ww.open.map(o => ({ o: [ww.o[0] - 0.055, o.v0 + 0.05, ww.o[2] - o.u0 - 0.05], e1: [0, 0, -(o.u1 - o.u0 - 0.1)], e2: [0, o.v1 - o.v0 - 0.1, 0], n: ww.n, area: (o.u1 - o.u0 - 0.1) * (o.v1 - o.v0 - 0.1) }));
  // lines[0] = the kitchen's floor, lines[1] = how high the wall tiles go in the hall and in the kitchen, and where the kitchen starts
  const basin = props.find(p => p.type === 'handwash'); const glass = basin && (([a, b, y0, y1], s, c) => [basin.x + (a + b) / 2 * c - 0.2 * s, (y0 + y1) / 2, basin.z - (a + b) / 2 * s - 0.2 * c])(P.WASH.mirror, Math.sin(basin.ry), Math.cos(basin.ry));
  return { mirror: glass, W, D, H, charts, shell, flat, statics: st, props, windows, lamps, sw, lines: [[-W / 2, -D / 2, W / 2, KITCHEN], [1.2, 9, lz, 0]], panes, solids, floorColor: hex(place.floor), light: LIGHT, warm: true, night: 0.03, dim: 0.22, env: [-0.3, 1.75, 1.5] };
}

function downlight(g, x, z) { g.lathe([[0.048, H - 0.012], [0.056, H - 0.012], [0.07, H - 0.001]], x, 0, z, M.white, { seg: 26 }); g.lathe([[0.048, H - 0.004], [0.001, H - 0.004]].reverse(), x, 0, z, { ...M.led }, { seg: 20 }); }
function wok(g) { g.lathe([[0, 0.004], [0.08, 0.008], [0.17, 0.05], [0.2, 0.095], [0.203, 0.098], [0.196, 0.096], [0.165, 0.054], [0.078, 0.013], [0, 0.009]], 0, 0, 0, M.iron, { seg: 36, sharp: false }); g.tube([[0.19, 0.09, 0], [0.26, 0.12, 0], [0.42, 0.17, 0]], 0.011, M.tube, { seg: 10 }); }
function drain(g, x, z, w, d) { g.box(w, 0.002, d, x, 0.0005, z, M.black, { bev: 0, max: 0.6 }); for (const s of [-1, 1]) g.box(w, 0.005, 0.018, x, 0.0005, z + s * (d / 2 - 0.009), M.steelLt, { bev: 0, max: 0.6 }); const n = Math.round(w / 0.035); for (let i = 0; i < n; i++) g.box(0.01, 0.0045, d - 0.03, x - w / 2 + w * (i + 0.5) / n, 0.0005, z, M.steelLt, { bev: 0, max: 0.6 }); }
function hangingTool(g, x, y, z, i) { g.at(x, y, z, () => { g.rod([0, -0.005, 0], [0, -0.26, 0], 0.0045, M.bright, { seg: 8 }); if (i % 3 === 0) g.at(0, -0.29, 0.02, () => g.skin((u, v) => { const a = u * 2 * Math.PI; const b = v * Math.PI / 2; return [Math.sin(a) * Math.cos(b) * 0.042, -Math.sin(b) * 0.034, Math.cos(a) * Math.cos(b) * 0.042]; }, 18, 6, M.bright, { two: true })); else if (i % 3 === 1) g.box(0.075, 0.1, 0.002, 0, -0.35, 0, M.bright, { bev: 0.001 }); else for (let k = 0; k < 6; k++) g.at(0, -0.31, 0, () => g.ring(0.032, 0.0016, 0, 0, 0, M.bright, { seg: 18, side: 5 }), k * Math.PI / 6); }); }
const CAB = surf('#a9cf84', 0.45);
function vegFill(g, k, up) { const s = [0.5, 1.3, 2.4, 3.7, 4.4, 5.5]; for (let i = 0; i < 12; i++) { const a = -0.19 + (i % 4) * 0.126 + Math.sin(s[i % 6]) * 0.012; const b = -0.11 + Math.floor(i / 4) * 0.11 + Math.cos(s[i % 6]) * 0.01; const y = 0.09 + (up ? 0.055 : 0.02) + (i % 3) * 0.012; if (k === 0 || k === 3) g.at(a, y, b, () => g.lathe([[0, 0], [0.036, 0.012], [0.046, 0.042], [0.034, 0.074], [0, 0.084]], 0, 0, 0, M.potato, { seg: 14, sharp: false }), s[i % 6], 0.4); else if (k === 2) { if (i < 6) g.at(-0.17 + (i % 3) * 0.17, 0.05, -0.085 + Math.floor(i / 3) * 0.17, () => g.lathe([[0, 0], [0.06, 0.012], [0.082, 0.07], [0.07, 0.12], [0.03, 0.145], [0, 0.148]], 0, 0, 0, CAB, { seg: 20, sharp: false }), s[i]); } else g.at(a, y + 0.02, b, () => g.lathe([[0, -0.1], [0.012, -0.08], [0.02, 0.05], [0.021, 0.08], [0.012, 0.09], [0, 0.09]], 0, 0, 0, M.carrot, { seg: 12, sharp: false }), 0, Math.PI / 2 + 0.1, 0.1 * Math.sin(s[i % 6])); } }
