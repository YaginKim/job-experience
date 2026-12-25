// The hospital's wheelchair workshop on a clear morning: tiles up to hip height and white paint above, polished pale tiles,
// windows on the garden, a steam table, a tool wall, spare wheels and folded wheelchairs. Plain data for the renderer and the light baker.
import { Geo, MAT, surf, hex } from './geo.js';
import { walls, wallSheet, windowUnit, propOutline, placeKey } from './workshop.js';
import { wdsheet } from './ward-layout.js';
import { ledPanel, wallClock, extinguisher, airCon } from './meal-props.js';
import * as P from './ward-props.js';

const { A, M } = P;
export const H = 2.8;
export const VERSION = 'ward-3'; // raise when the model or the light changes
const deg = Math.PI / 180;

const EL = 27 * deg; const AZ = 34 * deg;
const LIGHT = {
  sunDir: [-Math.cos(EL) * Math.cos(AZ), Math.sin(EL), Math.cos(EL) * Math.sin(AZ)], sunE: [17, 15.2, 12.4], glass: 0.8,
  lampL: [3.4, 3.6, 3.7], glow: [5.8, 6.1, 6.3], wb: [1, 1, 1],
  sky: { h: [1.05, 1.15, 1.25], z: [0.32, 0.58, 1.05], g: [0.34, 0.4, 0.28] },
};
export const layoutKey = place => placeKey(place, VERSION);

export function describe(place, sizeOf = () => [0.8, 0.6]) {
  const W = place.width; const D = place.depth; const ws = walls(W, D); const [wn, wsouth, ww, we] = ws; const N = -D / 2; const E = W / 2; const HF = D / 2;
  const wallSurf = surf(place.wall, 0.8, 0, MAT.GLAZE); const floorSurf = surf(place.floor, 0.2, 0, MAT.CERAMIC); const ceilSurf = surf('#f1f3f3', 0.9, 0, MAT.ACOUSTIC);
  const nw = Math.max(1, Math.round(D / 3.6)); const step = D / nw; for (let i = 0; i < nw; i++) { const c = step * (i + 0.5); ww.open.push({ u0: c - 1.15, u1: c + 1.15, v0: 1.0, v1: 2.35 }); }

  const charts = []; const shell = []; const flat = new Geo(); const toWorld = (w, g) => new Geo().add(g, w.o[0], 0, w.o[2], w.ry); const chart = (id, o, e1, e2, n, res) => { charts.push({ id, o, e1, e2, n, res }); return charts.length - 1; };
  const f = new Geo(); f.patch([-W / 2 - 0.04, 0, D / 2 + 0.04], [W + 0.08, 0, 0], [0, 0, -D - 0.08], floorSurf, { max: 1 }); shell.push({ chart: chart('floor', [-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], [0, 1, 0], 24), geo: f });
  const c = new Geo(); c.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 1 }); shell.push({ chart: chart('ceil', [-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], [0, -1, 0], 12), geo: c });
  flat.patch([-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], floorSurf, { max: 99 }); flat.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 99 });
  for (const w of ws) { const g = new Geo(); wallSheet(g, w, wallSurf, false, H); shell.push({ chart: chart(w.id, w.o, w.e.map(v => v * w.L), [0, H, 0], w.n, 18), geo: toWorld(w, g) }); flat.add(toWorld(w, g)); }

  // ---- fixed parts
  const st = new Geo(); st.fine = true; const solids = []; const lamps = []; const onWall = (w, fn) => { const g = new Geo(); g.fine = true; fn(g); st.add(g, w.o[0], 0, w.o[2], w.ry); };
  const block = (x, z, w, d) => solids.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  const overlaps = (x, z, w, d) => place.props.some((p) => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); return Math.abs(p.x - x) < (a + w) / 2 - 0.02 && Math.abs(p.z - z) < (b + d) / 2 - 0.02; });
  /** Furniture that is not a prop gives way when a prop has been put in its place. w, d = its outline in the room. */
  const stand = (x, z, w, d, fn, ry = 0, solid = true) => { if (Math.abs(x) + w / 2 > W / 2 + 0.03 || Math.abs(z) + d / 2 > D / 2 + 0.03 || overlaps(x, z, w, d)) return false; st.at(x, 0, z, () => fn(st), ry); if (solid) block(x, z, w, d); return true; };
  const prop = t => place.props.find(p => p.type === t); const door = prop('door'); const uOf = (w, x, z) => (x - w.o[0]) * w.e[0] + (z - w.o[2]) * w.e[2];
  const free = (w, u, half) => !place.props.some((p) => { const d = (p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]; return ['door', 'toolwall', 'washbay', 'gearhook'].includes(p.type) && d < 0.62 && Math.abs(uOf(w, p.x, p.z) - u) < half + propOutline(p.type, sizeOf(p.type), p.rot)[w.e[0] ? 0 : 1] / 2 + 0.03; });
  const hang = (w, u, half, y, fn) => { if (free(w, u, half)) onWall(w, g => g.at(u, y, 0, () => fn(g))); };
  const poster = (name, w, h) => (g) => { g.box(w + 0.03, h + 0.03, 0.012, 0, -h / 2 - 0.015, 0.006, A.bright, { bev: 0.003, max: 0.5 }); g.print(w, h, 0, 0, 0.0128, wdsheet(name), 0.4); };

  onWall(ww, (g) => { for (const o of ww.open) { windowUnit(g, o); g.box(o.u1 - o.u0 + 0.12, 0.03, 0.2, (o.u0 + o.u1) / 2, 0.955, 0.09, M.white, { bev: 0.006, max: 0.6 }); } });
  for (const w of ws) onWall(w, (g) => { const gaps = place.props.filter(p => p.type === 'door' && Math.abs((p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]) < 0.4).map((p) => { const u = uOf(w, p.x, p.z); return [u - 0.57, u + 0.57]; }); let u = 0; for (const [a, b] of [...gaps, [w.L, w.L]]) { if (a - u > 0.05) g.box(a - u, 0.1, 0.012, (a + u) / 2, 0, 0.006, M.grey, { bev: 0.003, max: 0.8 }); u = b; } });

  // ---- west wall, under the windows: wheelchairs folded and put by; a low radiator-like rail keeps them off the wall
  for (const [z, n] of [[-1.55, 4], [0.9, 3]]) stand(-E + 0.62, z, 1.05, n * 0.36 + 0.1, g => P.foldedRow(g, n), Math.PI / 2);
  // ---- north wall between and beside the benches
  stand(E - 0.72, N + 0.24, 1.2, 0.44, g => P.partShelf(g, 1.2)); stand(-E + 0.55, N + 0.3, 0.9, 0.46, g => P.partShelf(g, 0.88, 8));
  // ---- east wall: spare wheels, then the rail that runs along every hospital wall
  { const z0 = -0.6; const u = uOf(we, E, z0); if (free(we, u, 0.95) && !overlaps(E - 0.1, z0, 0.2, 1.8)) { onWall(we, g => g.at(u, 0, 0, () => P.wheelRack(g, 1.8))); block(E - 0.1, z0, 0.2, 1.8); } }
  { const a = uOf(we, E, HF); const L = 1.6; hang(we, a - L / 2 - 0.25, L / 2 - 0.1, 0, g => P.handrail(g, L)); }
  if (door && Math.abs(door.z - HF) < 0.4) { const u = uOf(wsouth, door.x, HF); const L = Math.min(2.6, wsouth.L - u - 1.0); if (L > 0.8) hang(wsouth, u + 0.75 + L / 2, L / 2 - 0.1, 0, g => P.handrail(g, L)); }
  stand(E - 0.42, 0.62, 0.42, 0.66, g => P.compressor(g), Math.PI / 2); stand(E - 0.4, HF - 0.42, 0.55, 0.55, g => P.dripStand(g));
  stand(2.32, N + 0.36, 0.44, 0.64, g => P.trolley(g), Math.PI / 2);

  // ---- on the walls
  hang(we, uOf(we, E, 1.75), 0.42, 2.2, poster('care', 0.8, 0.48)); hang(wsouth, uOf(wsouth, 0.35, HF), 0.45, 2.2, poster('names', 0.86, 0.86)); hang(wsouth, uOf(wsouth, -0.65, HF), 0.34, 2.1, poster('check', 0.52, 0.66)); hang(wsouth, uOf(wsouth, -1.5, HF), 0.45, 2.1, poster('order', 0.7, 0.64)); hang(wsouth, uOf(wsouth, -3.55, HF), 0.4, 2.05, poster('safe', 0.74, 0.52));
  if (prop('parkrow')) { const p = prop('parkrow'); hang(wsouth, uOf(wsouth, p.x - 0.95, HF), 0.5, 2.52, (g) => { g.box(0.94, 0.22, 0.014, 0, -0.11, 0.007, A.white, { bev: 0.003 }); g.print(0.9, 0.2, 0, 0, 0.0148, wdsheet('row'), 0.4); }); }
  { const wb = prop('washbay'); const tw = prop('toolwall'); const x = wb && tw ? (wb.x + tw.x) / 2 : 0; hang(wn, uOf(wn, x, N), 0.05, 2.56, (g) => { g.box(1.9, 0.33, 0.03, 0, -0.165, 0.015, A.white, { bev: 0.004, max: 0.5 }); g.print(1.86, 0.292, 0, 0, 0.0308, wdsheet('sign'), 0.35); }); if (wb) hang(wn, uOf(wn, wb.x - 1.28, N), 0.02, 2.05, poster('clean', 0.5, 0.633)); }
  hang(we, uOf(we, E, 0.6), 0.2, 2.35, g => wallClock(g)); hang(wsouth, uOf(wsouth, E - 0.55, HF), 0.2, 1.7, g => P.firstAid(g)); if (door) st.at(door.x + 0.86, 0, HF - 0.16, () => extinguisher(st));

  let sw; { const p = door || { x: 0, z: HF }; sw = { x: Math.min(E - 0.2, p.x + 0.78), y: 1.32, z: HF, ry: Math.PI }; st.at(sw.x, sw.y, sw.z, () => { st.box(0.125, 0.125, 0.012, 0, -0.0625, 0.006, M.white, { bev: 0.004 }); for (const q of [-0.026, 0.026]) st.at(q, 0, 0.0125, () => st.box(0.044, 0.088, 0.008, 0, -0.044, 0, M.white, { bev: 0.003 }), 0, 0.05); st.box(0.02, 0.0035, 0.002, -0.026, -0.036, 0.0175, surf('#ffb04a', 0.4, 0, MAT.GLOW), { bev: 0 }); }, sw.ry); }

  // ---- lamps and the air conditioner
  for (const z of [-2.4, 0, 2.4]) for (const x of [-3, -1.2, 0.6, 2.4, 3.6]) { if (Math.abs(z) > D / 2 - 0.4 || Math.abs(x) + 0.6 > E || (z === 0 && x === 0.6)) continue; ledPanel(st, x, z, H); lamps.push({ o: [x - 0.58, H - 0.012, z - 0.28], e1: [1.16, 0, 0], e2: [0, 0, 0.56], n: [0, -1, 0], area: 1.16 * 0.56 }); }
  airCon(st, 0.6, 0, H);

  // ---- props
  const cache = new Map(); const build = (t, size) => { if (!cache.has(t)) cache.set(t, P.buildWardProp(t, size)); return cache.get(t); };
  const props = place.props.map((p) => { let { x, z } = p; if (p.type === 'door' || p.type === 'whiteboard') { if (Math.abs(z) > D / 2 - 0.4) z = Math.sign(z) * (D / 2 - 0.045); else if (Math.abs(x) > E - 0.4) x = Math.sign(x) * (E - 0.045); } return { id: p.id, type: p.type, x, z, ry: p.rot * deg, geo: build(p.type, sizeOf(p.type)) }; });
  const windows = ww.open.map(o => ({ o: [ww.o[0] - 0.055, o.v0 + 0.05, ww.o[2] - o.u0 - 0.05], e1: [0, 0, -(o.u1 - o.u0 - 0.1)], e2: [0, o.v1 - o.v0 - 0.1, 0], n: ww.n, area: (o.u1 - o.u0 - 0.1) * (o.v1 - o.v0 - 0.1) }));
  const hook = props.find(p => p.type === 'gearhook'); const m = P.HOOK.mirror; const mirror = hook && [hook.x + m.x * Math.cos(hook.ry) + m.z * Math.sin(hook.ry), m.y + m.h / 2, hook.z - m.x * Math.sin(hook.ry) + m.z * Math.cos(hook.ry)];
  return { mirror, aoMin: 0.25, W, D, H, charts, shell, flat, statics: st, props, windows, lamps, sw, lines: [[0, 0, 0, 0], [1.2, 1.2, -99, 0]], panes: [], solids, floorColor: hex(place.floor), light: LIGHT, warm: true, night: 0.8, dim: 0.25, lampsOn: true, env: [0.4, 1.6, 0.8] };
}
