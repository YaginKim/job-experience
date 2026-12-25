// The company's office on the third floor, a bright morning: oak floor, white walls, tall windows over a park, a dark shelf wall with warm light.
// The same rooms serve two jobs: with an interview table in it, a glass wall parts the interview room from the waiting room; else it is an open office.
// Plain data for the renderer and the light baker.
import { Geo, MAT, surf, hex } from './geo.js';
import { walls, wallSheet, windowUnit, propOutline, placeKey } from './workshop.js';
import { cpsheet } from './corp-layout.js';
import { ledPanel, wallClock, extinguisher, airCon } from './meal-props.js';
import { buildYard } from './meal-outside.js';
import * as P from './corp-props.js';

const { O, M } = P;
export const H = 2.75;
export const VERSION = 'corp-2'; // raise when the model or the light changes
const deg = Math.PI / 180;

const EL = 31 * deg; const AZ = 28 * deg;
const LIGHT = {
  sunDir: [-Math.cos(EL) * Math.cos(AZ), Math.sin(EL), Math.cos(EL) * Math.sin(AZ)], sunE: [16, 14.2, 11.4], glass: 0.8,
  lampL: [3.2, 3.2, 3.1], glow: [5.6, 5.6, 5.4], wb: [0.97, 1, 1.05],
  sky: { h: [1.05, 1.15, 1.25], z: [0.32, 0.58, 1.05], g: [0.34, 0.4, 0.28] },
};
export const layoutKey = place => placeKey(place, VERSION);
/** The park, seen from the third floor. */
export const buildCorpOutside = (W, D) => new Geo().add(buildYard(W, D), 0, -6.6, 0);

export function describe(place, sizeOf = () => [0.8, 0.6]) {
  const W = place.width; const D = place.depth; const ws = walls(W, D); const [wn, wsouth, ww, we] = ws; const N = -D / 2; const E = W / 2; const HF = D / 2;
  const wallSurf = surf(place.wall, 0.8, 0, MAT.PLASTER); const floorSurf = surf(place.floor, 0.3, 0, MAT.PLANK); const ceilSurf = surf('#f2f2ef', 0.9, 0, MAT.ACOUSTIC);
  const nw = Math.max(1, Math.round(D / 2.7)); const step = D / nw; for (let i = 0; i < nw; i++) { const c = step * (i + 0.5); ww.open.push({ u0: c - step / 2 + 0.22, u1: c + step / 2 - 0.22, v0: 0.72, v1: 2.4 }); }

  const charts = []; const shell = []; const flat = new Geo(); const toWorld = (w, g) => new Geo().add(g, w.o[0], 0, w.o[2], w.ry); const chart = (id, o, e1, e2, n, res) => { charts.push({ id, o, e1, e2, n, res }); return charts.length - 1; };
  const f = new Geo(); f.patch([-W / 2 - 0.04, 0, D / 2 + 0.04], [W + 0.08, 0, 0], [0, 0, -D - 0.08], floorSurf, { max: 1 }); shell.push({ chart: chart('floor', [-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], [0, 1, 0], 24), geo: f });
  const c = new Geo(); c.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 1 }); shell.push({ chart: chart('ceil', [-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], [0, -1, 0], 12), geo: c });
  flat.patch([-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], floorSurf, { max: 99 }); flat.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 99 });
  for (const w of ws) { const g = new Geo(); wallSheet(g, w, wallSurf, false, H); shell.push({ chart: chart(w.id, w.o, w.e.map(v => v * w.L), [0, H, 0], w.n, 18), geo: toWorld(w, g) }); flat.add(toWorld(w, g)); }

  // ---- fixed parts
  const st = new Geo(); st.fine = true; const solids = []; const lamps = []; const panes = []; const onWall = (w, fn) => { const g = new Geo(); g.fine = true; fn(g); st.add(g, w.o[0], 0, w.o[2], w.ry); };
  const block = (x, z, w, d) => solids.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  const overlaps = (x, z, w, d) => place.props.some((p) => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); return Math.abs(p.x - x) < (a + w) / 2 - 0.02 && Math.abs(p.z - z) < (b + d) / 2 - 0.02; });
  /** Furniture that is not a prop gives way when a prop has been put in its place. w, d = its outline in the room. */
  const stand = (x, z, w, d, fn, ry = 0, solid = true) => { if (Math.abs(x) + w / 2 > W / 2 + 0.03 || Math.abs(z) + d / 2 > D / 2 + 0.03 || overlaps(x, z, w, d)) return false; st.at(x, 0, z, () => fn(st), ry); if (solid) block(x, z, w, d); return true; };
  const prop = t => place.props.find(p => p.type === t); const door = prop('door'); const uOf = (w, x, z) => (x - w.o[0]) * w.e[0] + (z - w.o[2]) * w.e[2];
  const free = (w, u, half) => !place.props.some((p) => { const d = (p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]; return ['door', 'infoboard', 'callspot', 'pantry', 'stylemirror', 'introboard'].includes(p.type) && d < 0.62 && Math.abs(uOf(w, p.x, p.z) - u) < half + propOutline(p.type, sizeOf(p.type), p.rot)[w.e[0] ? 0 : 1] / 2 + 0.03; });
  const hang = (w, u, half, y, fn) => { if (free(w, u, half)) onWall(w, g => g.at(u, y, 0, () => fn(g))); };
  const poster = (name, w, h, s = O.dark) => (g) => { g.box(w + 0.04, h + 0.04, 0.02, 0, -h / 2 - 0.02, 0.01, s, { bev: 0.003, max: 0.5 }); g.print(w, h, 0, 0, 0.0206, cpsheet(name), 0.4); }; const plate = (name, w, h) => (g) => { g.box(w, h, 0.016, 0, -h / 2, 0.008, O.white, { bev: 0.003 }); g.print(w - 0.02, h - 0.012, 0, 0, 0.0168, cpsheet(name), 0.4); };

  onWall(ww, (g) => { for (const o of ww.open) { windowUnit(g, o); g.box(o.u1 - o.u0 + 0.12, 0.03, 0.2, (o.u0 + o.u1) / 2, o.v0 - 0.045, 0.09, M.white, { bev: 0.006, max: 0.6 }); } });
  for (const w of ws) onWall(w, (g) => { const gaps = place.props.filter(p => p.type === 'door' && Math.abs((p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]) < 0.4).map((p) => { const u = uOf(w, p.x, p.z); return [u - 0.55, u + 0.55]; }); let u = 0; for (const [a, b] of [...gaps, [w.L, w.L]]) { if (a - u > 0.05) g.box(a - u, 0.08, 0.012, (a + u) / 2, 0, 0.006, O.dark, { bev: 0.003, max: 0.8 }); u = b; } });

  const talk = prop('interview');
  if (talk) { // ---- interview room behind glass, waiting room in front
    const gx = 0.1; const gz = Math.min(HF - 2.2, talk.z + 2.35); const GH = 2.35; const wall = (x, z, L, n, ry) => { st.at(x, 0, z, () => { P.glassWall(st, L, GH, n); st.box(L, H - GH, 0.08, 0, GH, 0, O.white, { bev: 0.003, max: 0.4 }); }, ry); panes.push({ geo: P.glassPane(L, GH), x, z, ry, tint: 0.03 }); if (ry) block(x, z, 0.08, L); else block(x, z, L, 0.08); };
    const d1 = gz - N; wall(gx, N + d1 / 2, d1, Math.max(1, Math.round(d1 / 1.1)), HALF()); const x0 = -E; const x1 = gx - 1.35; if (x1 - x0 > 0.8) wall((x0 + x1) / 2, gz, x1 - x0, Math.max(1, Math.round((x1 - x0) / 1.1)), 0);
    st.box(1.35, H - 2.2, 0.08, gx - 0.675, 2.2, gz, O.white, { bev: 0.003, max: 0.4 }); st.at(gx - 0.675, 2.42, gz + 0.045, () => plate('room', 0.5, 0.2)(st));
    stand(-E + 0.45, N + 0.5, 0.6, 0.6, g => P.bigPlant(g, 0)); hang(wn, uOf(wn, talk.x, N), 0.7, 2.15, poster('sign', 1.5, 0.236)); hang(wn, uOf(wn, gx - 0.8, N), 0.25, 1.95, poster('art2', 0.45, 0.6)); hang(wn, uOf(wn, talk.x - 1.55, N), 0.2, 2.2, g => wallClock(g));
    const r = prop('reception'); if (r && Math.abs(r.z - N) < 1.2) { hang(wn, uOf(wn, r.x, N), 0.6, 2.2, plate('waitsign', 1.2, 0.267)); } stand(E - 0.4, N + 0.45, 0.55, 0.55, g => P.bigPlant(g, 1)); stand(E - 0.22, HF - 2.35, 0.34, 0.36, g => P.cooler(g), -HALF()); stand(E - 0.4, HF - 0.42, 0.55, 0.55, g => P.coatStand(g)); stand(-E + 0.45, HF - 0.45, 0.6, 0.6, g => P.bigPlant(g, 1)); hang(we, uOf(we, E, HF - 1.4), 0.4, 1.95, poster('art', 0.72, 0.54)); hang(we, uOf(we, E, N + 1.5), 0.2, 2.2, g => wallClock(g)); hang(wsouth, uOf(wsouth, 1.5, HF), 0.35, 1.95, poster('look', 0.55, 0.697));
  } else { // ---- open office
    const me = prop('mydesk'); const L = Math.min(5.8, W - 4); { const x = -E + 0.35 + L / 2; if (stand(x, N + 0.2, L, 0.4, g => g.at(0, 0, -0.2, () => P.shelfWall(g, L)))) lamps.push({ o: [x - L / 2 + 0.2, 1.98, N + 0.3], e1: [L - 0.4, 0, 0], e2: [0, 0, 0.05], n: [0, 0, 1], area: (L - 0.4) * 0.05, L: [5, 3.8, 2.4] }); }
    if (me) { const dw = P.DESK.w; const dz = P.DESK.d + 0.05; const c1 = Math.abs(Math.cos(me.rot * deg)) > 0.5; const at = (i, back, kind) => { const x = me.x + (c1 ? i * dw : 0); const z = me.z + (c1 ? 0 : i * dw); const s = me.rot * deg; const bx = back ? -Math.sin(s) * dz : 0; const bz = back ? -Math.cos(s) * dz : 0; stand(x + bx, z + bz, c1 ? dw - 0.02 : P.DESK.d, c1 ? P.DESK.d : dw - 0.02, g => P.workplace(g, kind), s + (back ? Math.PI : 0)); }; at(2, 0, 2); for (let i = 0; i < 3; i++) at(i, 1, i + 3); }
    stand(E - 0.36, -1.35, 0.66, 0.64, g => P.copier(g), -HALF()); stand(E - 0.24, -0.35, 0.44, 0.82, g => P.cabinet(g), -HALF()); const pt = prop('pantry'); if (pt) stand(pt.x - 1.15, N + 0.24, 0.36, 0.36, g => P.cooler(g)); stand(-E + 0.45, HF - 0.45, 0.6, 0.6, g => P.bigPlant(g, 0)); stand(E - 0.4, HF - 0.42, 0.55, 0.55, g => P.coatStand(g)); stand(1.35, HF - 0.42, 0.55, 0.55, g => P.bigPlant(g, 1));
    const tk = prop('talkset'); if (tk) { hang(wsouth, uOf(wsouth, tk.x, HF), 0.5, 2.3, plate('team', 0.96, 0.3)); hang(wsouth, uOf(wsouth, tk.x - 0.75, HF), 0.3, 1.85, poster('art2', 0.42, 0.56)); hang(wsouth, uOf(wsouth, tk.x + 0.75, HF), 0.4, 1.85, poster('art', 0.7, 0.525)); }
    hang(we, uOf(we, E, -0.9), 0.4, 2.35, plate('sign', 1.2, 0.19)); hang(we, uOf(we, E, 2.35), 0.2, 2.2, g => wallClock(g));
  }
  if (door) st.at(door.x + 0.85 * (door.x > 0 ? 1 : -1) * (Math.abs(door.x) + 0.95 > E ? -1 : 1), 0, HF - 0.16, () => extinguisher(st));

  let sw; { const p = door || { x: 0, z: HF }; const s = p.x + 0.8 > E - 0.15 ? -1 : 1; sw = { x: p.x + s * 0.72, y: 1.32, z: HF, ry: Math.PI }; st.at(sw.x, sw.y, sw.z, () => { st.box(0.125, 0.125, 0.012, 0, -0.0625, 0.006, M.white, { bev: 0.004 }); for (const q of [-0.026, 0.026]) st.at(q, 0, 0.0125, () => st.box(0.044, 0.088, 0.008, 0, -0.044, 0, M.white, { bev: 0.003 }), 0, 0.05); st.box(0.02, 0.0035, 0.002, -0.026, -0.036, 0.0175, surf('#ffb04a', 0.4, 0, MAT.GLOW), { bev: 0 }); }, sw.ry); }

  // ---- lamps and the air conditioner
  for (const z of [-2.7, -0.3, 2.1]) for (const x of [-3.6, -1.2, 1.2, 3.6]) { if (Math.abs(z) > D / 2 - 0.4 || Math.abs(x) + 0.6 > E) continue; ledPanel(st, x, z, H); lamps.push({ o: [x - 0.58, H - 0.012, z - 0.28], e1: [1.16, 0, 0], e2: [0, 0, 0.56], n: [0, -1, 0], area: 1.16 * 0.56 }); } airCon(st, talk ? 2.4 : 2.4, 0.9, H);

  // ---- props
  const cache = new Map(); const build = (t, size) => { if (!cache.has(t)) cache.set(t, P.buildCorpProp(t, size)); return cache.get(t); };
  const props = place.props.map((p) => { let { x, z } = p; if (p.type === 'door' || p.type === 'whiteboard') { if (Math.abs(z) > D / 2 - 0.4) z = Math.sign(z) * (D / 2 - 0.045); else if (Math.abs(x) > E - 0.4) x = Math.sign(x) * (E - 0.045); } return { id: p.id, type: p.type, x, z, ry: p.rot * deg, geo: build(p.type, sizeOf(p.type)) }; });
  const windows = ww.open.map(o => ({ o: [ww.o[0] - 0.055, o.v0 + 0.05, ww.o[2] - o.u0 - 0.05], e1: [0, 0, -(o.u1 - o.u0 - 0.1)], e2: [0, o.v1 - o.v0 - 0.1, 0], n: ww.n, area: (o.u1 - o.u0 - 0.1) * (o.v1 - o.v0 - 0.1) }));
  const hook = props.find(p => p.type === 'stylemirror'); const m = P.GLASS; const mirror = hook && [hook.x + m.x * Math.cos(hook.ry) + m.z * Math.sin(hook.ry), m.y + m.h / 2, hook.z - m.x * Math.sin(hook.ry) + m.z * Math.cos(hook.ry)];
  return { mirror, aoMin: 0.25, W, D, H, charts, shell, flat, statics: st, props, windows, lamps, sw, lines: [[0, 0, 0, 0]], panes, solids, floorColor: hex(place.floor), light: LIGHT, warm: true, night: 0.8, dim: 0.25, lampsOn: true, env: [0.4, 1.6, 0.8] };
}
function HALF() { return Math.PI / 2; }
