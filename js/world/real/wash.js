// The steam car wash: two bays in the corner of an underground car park. Green floor, painted concrete, rows of tubes under
// the slab, and one tall opening where the ramp comes down and lets a slab of daylight in. Plain data, shared by the renderer and the light baker.
import { Geo, MAT, surf, hex } from './geo.js';
import { walls, wallSheet, propOutline, placeKey } from './workshop.js';
import { wsheet } from './wash-layout.js';
import { carGlass } from './wash-car.js';
import { stonicBody, stonicGlass } from './wash-stonic.js';
import * as P from './wash-props.js';

const { M } = P;
export const H = 3.3;
export const VERSION = 'wash-8'; // raise when the model or the light changes
const deg = Math.PI / 180; const LY = 2.72; // height of the tubes

// Mid-morning sun looking down the ramp; the tubes do nearly all the work.
const EL = 27 * deg; const AZ = 14 * deg;
const LIGHT = {
  sunDir: [-Math.cos(EL) * Math.cos(AZ), Math.sin(EL), Math.cos(EL) * Math.sin(AZ)], sunE: [6.4, 5.7, 4.7], glass: 1,
  lampL: [10.4, 11.6, 11.7], // cool white tubes, about 6000 K
  glow: [15, 16.6, 16.8], wb: [1.03, 0.985, 1.0], sky: { h: [0.78, 0.84, 0.9], z: [0.26, 0.44, 0.74], g: [0.24, 0.25, 0.235] },
};
export const layoutKey = place => placeKey(place, VERSION);
export const RAMP = { z0: 1.7, z1: 5.7, top: 2.5 }; // the opening in the west wall

export function describe(place, sizeOf = () => [0.8, 0.6]) {
  const W = place.width; const D = place.depth; const ws = walls(W, D); const [wn, wsouth, ww, we] = ws; const N = -D / 2; const E = W / 2;
  const wallSurf = surf(place.wall, 0.7, 0, MAT.GARAGE); const floorSurf = surf(place.floor, 0.3, 0, MAT.EPOXY); const ceilSurf = surf('#b4b6b1', 0.92, 0, MAT.GARAGE); const lane = surf('#8d8e89', 0.6);
  const at = t => place.props.filter(p => p.type === t); const prop = t => at(t)[0]; const car = prop('washcar') || { x: -0.6, z: -2.6, rot: 0 };
  const r1 = Math.min(RAMP.z1, D / 2 - 0.6); ww.open.push({ u0: D / 2 - r1, u1: D / 2 - RAMP.z0, v0: 0, v1: RAMP.top });

  const green = [-W / 2, N, E, 0.55]; const charts = []; const shell = []; const flat = new Geo(); const toWorld = (w, g) => new Geo().add(g, w.o[0], 0, w.o[2], w.ry); const chart = (id, o, e1, e2, n, res) => { charts.push({ id, o, e1, e2, n, res }); return charts.length - 1; };
  const f = new Geo(); f.patch([-W / 2 - 0.04, 0, D / 2 + 0.04], [W + 0.08, 0, 0], [0, 0, -D - 0.08], floorSurf, { max: 1 }); shell.push({ chart: chart('floor', [-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], [0, 1, 0], 18), geo: f });
  const c = new Geo(); c.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 1 }); shell.push({ chart: chart('ceil', [-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], [0, -1, 0], 10), geo: c });
  flat.patch([-W / 2, 0, green[3]], [W, 0, 0], [0, 0, N - green[3]], floorSurf, { max: 99 }); flat.patch([-W / 2, 0, D / 2], [W, 0, 0], [0, 0, green[3] - D / 2], lane, { max: 99 }); flat.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 99 });
  for (const w of ws) { const g = new Geo(); wallSheet(g, w, wallSurf, false, H); shell.push({ chart: chart(w.id, w.o, w.e.map(v => v * w.L), [0, H, 0], w.n, 16), geo: toWorld(w, g) }); flat.add(toWorld(w, g)); }

  // ---- fixed parts
  const st = new Geo(); st.fine = true; const solids = []; const panes = []; const lamps = []; const onWall = (w, fn) => { const g = new Geo(); g.fine = true; fn(g); st.add(g, w.o[0], 0, w.o[2], w.ry); };
  const block = (x, z, w, d) => solids.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 }); const overlaps = (x, z, w, d) => place.props.some((p) => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); return Math.abs(p.x - x) < (a + w) / 2 - 0.02 && Math.abs(p.z - z) < (b + d) / 2 - 0.02; });
  /** Things that are not props give way when a prop has been put in their place. w, d = the outline in the room. */
  const stand = (x, z, w, d, fn, ry = 0, solid = true) => { if (Math.abs(x) + w / 2 > W / 2 + 0.03 || Math.abs(z) + d / 2 > D / 2 + 0.03 || overlaps(x, z, w, d)) return false; st.at(x, 0, z, () => fn(st), ry); if (solid) block(x, z, w, d); return true; };
  const uOf = (w, x, z) => (x - w.o[0]) * w.e[0] + (z - w.o[2]) * w.e[2]; const taken = (w, u, half) => place.props.some((p) => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); const d = (p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]; return d < 0.6 && ['door', 'whiteboard', 'gearrack'].includes(p.type) && Math.abs(uOf(w, p.x, p.z) - u) < half + (w.e[0] ? a : b) / 2 + 0.04; });

  // ---- structure: beams under the slab, columns with guard paint
  const beam = (x, z, w, d) => { st.box(w, 0.42, d, x, H - 0.42, z, M.conc, { bev: 0.012, max: 0.35 }); flat.box(w, 0.42, d, x, H - 0.42, z, surf('#a9aba6', 0.85), { bev: 0, max: 99 }); }; beam(0, 0.95, W, 0.42); beam(0, N + 0.2, W, 0.34); for (const x of [-4.35, 2.55]) { beam(x, (N + 0.72) / 2 + 0.05, 0.42, 0.72 - N - 0.3); beam(x, (1.17 + D / 2) / 2, 0.42, D / 2 - 1.17); }
  for (const x of [-4.35, 2.55]) if (stand(x, 0.95, 0.52, 0.52, g => P.column(g, 0, 0, 0.5, H - 0.42))) st.at(x, 1.72, 1.2035, () => { st.box(0.42, 0.14, 0.004, 0, 0, 0, M.white, { bev: 0.001 }); st.print(0.4, 0.4 * 200 / 700, 0, 0.07, 0.0026, wsheet('zone'), 0.5); });

  // ---- light: rows of tubes, two of them right along the car
  for (const x of [-6.7, -5.2, -2.45, 0.95, 4.1, 6.6]) for (const z of [-5.1, -3.35, -1.6, 0.15, 2.4, 4.6]) { if (Math.abs(z) > D / 2 - 0.7 || Math.abs(x) > E - 0.3) continue; if (z > 1 && Math.abs(x - 0.95) < 0.1 && false) continue; P.batten(st, x, LY, z, H); lamps.push({ o: [x - 0.09, LY - 0.022, z - 0.59], e1: [0.18, 0, 0], e2: [0, 0, 1.18], n: [0, -1, 0], area: 0.18 * 1.18 * 0.8, round: 0.05 }); /* bare tubes: they light the walls and beams beside and above them too */ }

  // ---- pipes and trays under the slab
  { const y = H - 0.55; for (const [z, r, s] of [[N + 0.62, 0.055, M.red], [N + 0.86, 0.04, M.galv], [N + 1.02, 0.03, M.galv]]) { st.rod([-W / 2, y, z], [E, y, z], r, s, { seg: 14, caps: false }); for (let x = -W / 2 + 1; x < E; x += 2.4) { st.box(r * 2.4, 0.02, r * 2.4, x, y + r, z, M.dark, { bev: 0.002 }); st.rod([x, y + r, z], [x, H, z], 0.005, M.galv, { seg: 6, caps: false }); if (s === M.red) st.at(x + 1.2, y - 0.12, z, () => { st.cyl(0.012, 0.09, 0, 0, 0, M.brass, { seg: 8 }); st.lathe([[0.03, 0], [0.004, 0.006]], 0, 0, 0, M.brass, { seg: 12 }); }); } }
    st.at(0, H - 0.2, 3.5, () => { for (const a of [-1, 1]) st.box(W, 0.08, 0.004, 0, 0, a * 0.15, M.galv, { bev: 0, max: 0.8 }); for (let x = -W / 2 + 0.2; x < E; x += 0.4) st.box(0.03, 0.006, 0.3, x, 0, 0, M.galv, { bev: 0 }); for (let i = 0; i < 6; i++) st.rod([-W / 2, 0.02 + (i % 2) * 0.016, -0.1 + i * 0.04], [E, 0.02 + (i % 2) * 0.016, -0.1 + i * 0.04], 0.011, i % 3 ? M.black : M.grey, { seg: 6, caps: false }); }); }
  { const x = -7.72; for (const z of [0.1, 0.34]) { st.cyl(0.055, H, x, 0, z, M.ivory, { seg: 16 }); for (const y of [0.9, 2.1]) st.cyl(0.066, 0.05, x, y, z, M.ivory, { seg: 16 }); } }

  // ---- the opening to the ramp: rolled-up shutter, guide rails, warning board, cones and a chain
  onWall(ww, (g) => { const o = ww.open[0]; const mid = (o.u0 + o.u1) / 2; const w = o.u1 - o.u0; g.box(w + 0.3, 0.42, 0.4, mid, o.v1 + 0.0, 0.2, M.galv, { bev: 0.01, max: 0.5 }); g.box(w, 0.16, 0.03, mid, o.v1 - 0.16, 0.05, M.galv, { bev: 0.004, max: 0.5 }); for (let i = 0; i < 4; i++) g.box(w, 0.006, 0.034, mid, o.v1 - 0.15 + i * 0.04, 0.05, M.dark, { bev: 0, max: 0.8 }); g.box(w, 0.03, 0.05, mid, o.v1 - 0.19, 0.05, M.black, { bev: 0.004, max: 0.6 }); for (const u of [o.u0, o.u1]) { g.box(0.09, o.v1, 0.1, u, 0, 0.05, M.galv, { bev: 0.004, max: 0.6 }); for (let i = 0; i < 5; i++) g.box(0.094, 0.1, 0.104, u, 0.05 + i * 0.2, 0.05, i % 2 ? M.black : M.yellow, { bev: 0.004 }); } g.at(mid, o.v1 + 0.21, 0.402, () => { g.box(1.55, 0.34, 0.012, 0, -0.17, 0.004, M.black, { bev: 0.003 }); g.print(1.52, 0.32, 0, 0, 0.0106, wsheet('ramp'), 0.45); }); for (const s of [-1, 1]) g.at(mid + s * 0.95, o.v1 + 0.24, 0.42, () => { g.lathe([[0.05, -0.03], [0.055, 0.02], [0.05, 0.07], [0, 0.085]], 0, 0, 0, s > 0 ? M.amber : surf('#7a3a16', 0.2), { seg: 22, sharp: false }); g.cyl(0.06, 0.03, 0, -0.05, 0, M.black, { seg: 20 }); }); });
  for (const z of [RAMP.z0 + 0.35, r1 - 0.35]) stand(-E + 0.55, z, 0.34, 0.34, g => P.cone(g)); { const a = RAMP.z0 + 0.35; const b = r1 - 0.35; const n = 40; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; const y = 0.56 - Math.sin(t * Math.PI) * 0.17; st.at(-E + 0.55, y, a + (b - a) * t, () => st.at(0, 0, 0, () => st.loft([[0, -0.045, 0, 0.012, 0.004], [0, -0.03, 0, 0.018, 0.004], [0, 0.03, 0, 0.018, 0.004], [0, 0.045, 0, 0.012, 0.004]], i % 2 ? M.yellow : M.black, { seg: 12 }), 0, 0, 0), 0, Math.PI / 2); } block(-E + 0.55, (a + b) / 2, 0.2, b - a); }

  // ---- behind the car: safety letters, hose reels, wheel stops, drain in front
  onWall(wn, (g) => { for (let i = 0; i < 5; i++) { const u = car.x + W / 2 + (i - 2) * 0.62; g.at(u, 1.98, 0, () => { g.box(0.4, 0.4, 0.008, 0, -0.2, 0.004, M.white, { bev: 0.002 }); g.print(0.39, 0.39, 0, 0, 0.0086, wsheet('safety', i / 5, 0, (i + 1) / 5, 1), 0.55); }); } g.at(1.75 + W / 2, 1.75, 0, () => P.hoseReel(g)); g.at(2.35 + W / 2 + 0.55, 1.75, 0, () => P.hoseReel(g, M.hoseBlue)); const put = (x, half, y, fn) => { const u = uOf(wn, x, N); if (!taken(wn, u, half)) g.at(u, y, 0, () => fn()); }; put(-3.75, 0.24, 1.72, () => P.label(g, 'order', 0.46, 0.6325, 0, 0, 0.003)); put(5.05, 0.34, 1.75, () => P.label(g, 'cloths', 0.62, 0.354, 0, 0, 0.003)); });
  for (const s of [-1, 1]) stand(car.x + s * 0.78, car.z - 2.28, 0.58, 0.16, g => P.wheelStop(g), Math.PI, false); for (const s of [-1, 1]) stand(4.6 + s * 0.78, -4.88, 0.58, 0.16, g => P.wheelStop(g), Math.PI, false);
  { const z = 0.42; const w = 9.4; const x = 1.0; st.box(w, 0.003, 0.2, x, 0.0005, z, M.under, { bev: 0, max: 0.6 }); for (const s of [-1, 1]) st.box(w, 0.006, 0.02, x, 0.0005, z + s * 0.1, M.galv, { bev: 0, max: 0.6 }); const n = Math.round(w / 0.036); for (let i = 0; i < n; i++) st.box(0.012, 0.0055, 0.18, x - w / 2 + w * (i + 0.5) / n, 0.0005, z, M.galv, { bev: 0, max: 0.6 }); }
  P.hangingHose(st, car.x - 1.95, car.z + 1.55, H, 1.62, M.hoseRed, 0.16); P.hangingHose(st, car.x + 1.75, car.z - 1.35, H, 1.62, M.hoseBlk, -0.14);
  { const run = [[-3.6, H - 0.5, N + 0.62], [-3.6, H - 0.5, -3.0], [car.x - 1.95, H - 0.12, car.z + 1.55]]; st.tube(run, 0.012, M.hoseRed, { seg: 8, steps: 8 }); }

  // ---- the next bay: a white Stonic, finished and waiting
  { const x = 4.6; const z = -2.55; if (stand(x, z, 2.0, 4.2, g => stonicBody(g))) for (const p of stonicGlass()) panes.push({ geo: p.geo, x, z, ry: 0, tint: p.tint }); }
  stand(2.05, -5.55, 0.7, 0.7, g => P.floorFan(g), 0.35); stand(1.45, -3.1, 0.62, 0.75, g => P.vacuum(g), -0.5); stand(6.45, -5.85, 0.8, 0.8, g => P.waterTank(g)); stand(-2.35, -5.75, 0.32, 0.32, g => { P.stool(g); g.at(0, 0.46, 0, () => P.bucket(g, 0.13, 0.24)); }, 0.2); stand(-1.95, -5.95, 0.3, 0.3, g => { P.stool(g); g.at(0, 0.03, 0, () => P.stool(g)); }, -0.15); stand(-2.75, -5.95, 0.3, 0.3, g => P.bucket(g, 0.14, 0.27, M.blue), 0);
  stand(6.9, -1.0, 0.32, 0.32, g => P.stool(g), 0.3); stand(7.2, -1.45, 0.3, 0.3, g => P.bucket(g), 0); stand(7.55, 0.6, 0.35, 0.35, g => extinguisher(g), -Math.PI / 2);

  // ---- south side: shelves of supplies, a bench for waiting customers, posters
  stand(-1.6, D / 2 - 0.27, 2.0, 0.5, g => shelf(g, 2.0), Math.PI); stand(0.75, D / 2 - 0.27, 2.0, 0.5, g => shelf(g, 2.0, 3), Math.PI); stand(3.6, D / 2 - 0.3, 1.5, 0.46, g => waitBench(g), Math.PI);
  onWall(wsouth, (g) => { const put = (x, half, y, fn) => { const u = uOf(wsouth, x, D / 2); if (!taken(wsouth, u, half)) g.at(u, y, 0, () => fn()); }; put(3.0, 0.24, 1.62, () => P.label(g, 'post', 0.42, 0.56, 0, 0, 0.003)); put(3.95, 0.36, 1.62, () => P.label(g, 'price', 0.68, 0.544, 0, 0, 0.003)); put(-4.4, 0.24, 1.6, () => P.label(g, 'rules', 0.46, 0.618, 0, 0, 0.003)); put(-5.4, 0.24, 1.6, () => P.label(g, 'hot', 0.44, 0.56, 0, 0, 0.003)); put(5.3, 0.2, 2.25, () => { g.at(0, 0, 0, () => g.lathe([[0.165, 0], [0.165, 0.03], [0.155, 0.036], [0.15, 0.028], [0, 0.028]], 0, 0, 0, M.black, { seg: 48 }), 0, Math.PI / 2); g.print(0.298, 0.298, 0, 0, 0.0292, wsheet('clock'), 0.3); }); });
  onWall(we, (g) => { const put = (z, half, y, fn) => { const u = uOf(we, E, z); if (!taken(we, u, half)) g.at(u, y, 0, () => fn()); }; put(3.2, 0.3, 1.78, () => P.label(g, 'check', 0.42, 0.57, 0, 0, 0.003)); put(1.75, 0.2, 1.85, () => P.label(g, 'arrow', 0.3, 0.42, 0, 0, 0.003)); put(-3.0, 0.24, 1.7, () => P.label(g, 'rules', 0.46, 0.618, 0, 0, 0.003)); });

  // ---- door: exit sign above, switch beside
  const door = prop('door'); if (door) { const a = door.rot * deg; st.at(Math.abs(door.x) > E - 0.5 ? Math.sign(door.x) * E : door.x, 0, Math.abs(door.z) > D / 2 - 0.5 ? Math.sign(door.z) * D / 2 : door.z, () => { st.box(0.44, 0.18, 0.06, 0, 2.42, 0.035, M.white, { bev: 0.006 }); st.patch([-0.2, 2.43, 0.0658], [0.4, 0, 0], [0, 0.16, 0], { c: [0.6, 0.6, 0.6], r: 0.3, m: 1, t: MAT.PRINT }, { max: 0.5, rect: wsheet('exit') }); st.print(0.56, 0.149, 0, 2.23, 0.005, wsheet('door'), 0.5); }, a); }
  let sw; { const p = door || { x: 0, z: D / 2, rot: 180 }; const a = p.rot * deg; const lx = door ? -0.8 : 0; const wz = Math.abs(p.z) > D / 2 - 0.6; const px = p.x + Math.cos(a) * lx; const pz = p.z - Math.sin(a) * lx;
    sw = { x: wz ? px : Math.sign(p.x) * E, y: 1.22, z: wz ? Math.sign(p.z) * D / 2 : pz, ry: wz ? (p.z > 0 ? Math.PI : 0) : (p.x > 0 ? -Math.PI / 2 : Math.PI / 2) };
    st.at(sw.x, sw.y, sw.z, () => { st.box(0.125, 0.125, 0.03, 0, -0.0625, 0.015, M.ivory, { bev: 0.005 }); for (const q of [-0.026, 0.026]) st.at(q, 0, 0.0305, () => st.box(0.044, 0.088, 0.008, 0, -0.044, 0, M.white, { bev: 0.003 }), 0, 0.05); st.box(0.02, 0.0035, 0.002, -0.026, -0.036, 0.0355, M.pilot, { bev: 0 }); st.rod([0, 0.06, 0.014], [0, H - 1.3, 0.014], 0.009, M.galv, { seg: 8 }); }, sw.ry); }

  // ---- props
  const cache = new Map(); const build = (t, size) => { if (!cache.has(t)) cache.set(t, P.buildWashProp(t, size)); return cache.get(t); };
  const props = place.props.map((p) => { let { x, z } = p; if (p.type === 'door' || p.type === 'whiteboard') { if (Math.abs(z) > D / 2 - 0.4) z = Math.sign(z) * (D / 2 - 0.045); else if (Math.abs(x) > E - 0.4) x = Math.sign(x) * (E - 0.045); } return { id: p.id, type: p.type, x, z, ry: p.rot * deg, geo: build(p.type, sizeOf(p.type)) }; });
  for (const p of props) if (p.type === 'washcar') for (const q of carGlass()) panes.push({ geo: q.geo, x: p.x, z: p.z, ry: p.ry, tint: q.tint, ...(q.work ? { prop: p.id } : {}) });

  const windows = ww.open.map(o => ({ o: [ww.o[0] - 0.055, 0.01, ww.o[2] - o.u0], e1: [0, 0, -(o.u1 - o.u0)], e2: [0, o.v1 - 0.01, 0], n: ww.n, area: (o.u1 - o.u0) * (o.v1 - 0.01), open: true }));
  const c0 = props.find(p => p.type === 'washcar'); const s0 = props.find(p => p.type === 'steamer');
  // lines: the green floor, the two bays, and where the floor is wet (centre, reach)
  return { W, D, H, charts, shell, flat, statics: st, props, windows, lamps, sw, lines: [green, [car.x - 1.35, car.z - 2.55, car.x + 1.35, car.z + 2.6], [4.6 - 1.35, -5.15, 4.6 + 1.35, 0], [car.x, car.z + 0.5, 2.5, 3.2]], panes, solids, floorColor: hex(place.floor), light: LIGHT, warm: false, night: 1, key: 0.8, lampsOn: true, dim: 0.35, env: [1.35, 1.75, 1.75], envRes: 512, car: c0 && { x: c0.x, z: c0.z, ry: c0.ry, id: c0.id }, steam: s0 ? [[s0.x + 0.14 * Math.cos(s0.ry) - 0.22 * Math.sin(s0.ry), H * 0 + 1.09, s0.z - 0.14 * Math.sin(s0.ry) - 0.22 * Math.cos(s0.ry)]] : [] };
}

function shelf(g, w, seed = 1) { // steel shelving with bottles, towels and boxes
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(0.035, 1.9, 0.035, a * (w / 2 - 0.02), 0, b * 0.21, M.galv, { bev: 0.002, max: 0.6 }); for (const [k, y] of [0.12, 0.62, 1.12, 1.62].entries()) {
    g.box(w, 0.025, 0.46, 0, y, 0, M.galv, { bev: 0.003, max: 0.5 }); let x = -w / 2 + 0.16; let i = seed + k * 2; while (x < w / 2 - 0.14) { const t = (i * 7 + k * 3) % 4; const Y = y + 0.025; if (t === 0) { for (let n = 0; n < 4; n++) g.at(x, Y + n * 0.056, 0.02, () => P.towel(g, (i + n) % 3, 0.24, 0.26)); x += 0.3; } else if (t === 1) { const s = ['wax', 'shine', 'glasslab'][i % 3]; for (let n = 0; n < 2; n++) g.at(x - 0.02 + n * 0.1, Y, 0.06, () => P.sprayer(g, s, [M.wax, M.shine, M.clean][i % 3])); x += 0.27; } else if (t === 2) { g.box(0.26, 0.28, 0.32, x + 0.03, Y, 0, surf('#b48d5f', 0.85, 0, MAT.CARTON), { bev: 0.003 }); x += 0.36; } else { g.lathe([[0, 0], [0.1, 0], [0.105, 0.01], [0.105, 0.27], [0.05, 0.31], [0.03, 0.32], [0.03, 0.35], [0, 0.35]], x, Y, 0, [M.white, M.blue, M.yellow][i % 3], { seg: 26 }); x += 0.27; } i++; }
  }
}
function waitBench(g) { for (const a of [-1, 1]) { g.box(0.05, 0.4, 0.4, a * 0.6, 0, 0, M.black, { bev: 0.006 }); } for (let i = 0; i < 4; i++) g.box(1.5, 0.03, 0.095, 0, 0.4, -0.16 + i * 0.107, M.wood, { bev: 0.006, max: 0.6 }); }
function extinguisher(g) { g.lathe([[0, 0.03], [0.07, 0.03], [0.074, 0.04], [0.074, 0.4], [0.05, 0.45], [0.024, 0.465], [0.024, 0.49], [0, 0.49]], 0, 0, 0, M.red, { seg: 26 }); g.lathe([[0.1, 0], [0.1, 0.03], [0.085, 0.035], [0, 0.035]], 0, 0, 0, M.dark, { seg: 26 }); g.box(0.03, 0.05, 0.05, 0, 0.485, 0, M.black); g.at(0, 0.53, 0.03, () => g.box(0.022, 0.01, 0.15, 0, 0, 0, M.black), 0, -0.25); g.tube([[0.02, 0.5, 0], [0.11, 0.45, 0.02], [0.095, 0.2, 0.03], [0.085, 0.14, 0.03]], 0.011, M.rubber, { seg: 8 }); g.print(0.09, 0.117, 0, 0.26, 0.0765, wsheet('fire'), 0.4); }
