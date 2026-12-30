// A hospital room with four beds shortly before noon: cream walls with a wooden rail, big windows on the garden at the far end,
// curtains on ceiling tracks, a wooden panel with lamp and call button over every bed. Plain data for the renderer and the light baker.
import { Geo, MAT, surf, hex } from './geo.js';
import { walls, wallSheet, windowUnit, propOutline, placeKey } from './workshop.js';
import { cresheet } from './care-layout.js';
import { ledPanel, wallClock, extinguisher, airCon } from './meal-props.js';
import * as P from './care-props.js';

const { B, M } = P;
export const H = 2.7;
export const VERSION = 'care-3'; // raise when the model or the light changes
const deg = Math.PI / 180; const HALF = Math.PI / 2;

const EL = 33 * deg; const AZ = 24 * deg;
const LIGHT = {
  sunDir: [-Math.cos(EL) * Math.cos(AZ), Math.sin(EL), Math.cos(EL) * Math.sin(AZ)], sunE: [16, 14.4, 11.8], glass: 0.8,
  lampL: [3.1, 3.15, 3.1], glow: [5.5, 5.6, 5.5], wb: [0.965, 1, 1.06],
  sky: { h: [1.05, 1.15, 1.25], z: [0.32, 0.58, 1.05], g: [0.34, 0.4, 0.28] },
};
export const layoutKey = place => placeKey(place, VERSION);

export function describe(place, sizeOf = () => [0.8, 0.6]) {
  const W = place.width; const D = place.depth; const ws = walls(W, D); const [wn, wsouth, ww, we] = ws; const N = -D / 2; const E = W / 2; const HF = D / 2;
  const wallSurf = surf(place.wall, 0.8, 0, MAT.PLASTER); const floorSurf = surf(place.floor, 0.22, 0, MAT.CERAMIC); const ceilSurf = surf('#f2f2ee', 0.9, 0, MAT.ACOUSTIC);
  const nw = Math.max(1, Math.round(D / 2.4)); const step = D / nw; for (let i = 0; i < nw; i++) { const c = step * (i + 0.5); ww.open.push({ u0: c - step / 2 + 0.18, u1: c + step / 2 - 0.18, v0: 0.78, v1: 2.35 }); }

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
  const free = (w, u, half) => !place.props.some((p) => { const d = (p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]; return ['door', 'carehook', 'linen'].includes(p.type) && d < 0.62 && Math.abs(uOf(w, p.x, p.z) - u) < half + propOutline(p.type, sizeOf(p.type), p.rot)[w.e[0] ? 0 : 1] / 2 + 0.03; });
  const hang = (w, u, half, y, fn) => { if (free(w, u, half)) onWall(w, g => g.at(u, y, 0, () => fn(g))); };
  const poster = (name, w, h, s = B.wood) => (g) => { g.box(w + 0.04, h + 0.04, 0.018, 0, -h / 2 - 0.02, 0.009, s, { bev: 0.003, max: 0.5 }); g.print(w, h, 0, 0, 0.0186, cresheet(name), 0.4); }; const plate = (name, w, h) => (g) => { g.box(w, h, 0.016, 0, -h / 2, 0.008, B.white, { bev: 0.003, max: 0.6 }); g.print(w - 0.02, h - 0.014, 0, 0, 0.0168, cresheet(name), 0.4); };

  onWall(ww, (g) => { for (const o of ww.open) { windowUnit(g, o); g.box(o.u1 - o.u0 + 0.12, 0.03, 0.2, (o.u0 + o.u1) / 2, o.v0 - 0.045, 0.09, M.white, { bev: 0.006, max: 0.6 }); } g.box(D - 0.1, 0.05, 0.09, D / 2, 2.44, 0.07, B.white, { bev: 0.004, max: 0.6 }); for (const u of [0.22, D - 0.22]) g.at(u, 0, 0.09, () => P.curtain(g, 0.34, 6, 2.44)); });
  for (const w of ws) onWall(w, (g) => { const gaps = place.props.filter(p => p.type === 'door' && Math.abs((p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]) < 0.4).map((p) => { const u = uOf(w, p.x, p.z); return [u - 0.63, u + 0.63]; }); let u = 0; for (const [a, b] of [...gaps, [w.L, w.L]]) { if (a - u > 0.05) g.box(a - u, 0.1, 0.012, (a + u) / 2, 0, 0.006, B.beige, { bev: 0.003, max: 0.8 }); u = b; } });

  // ---- the four beds: two of them are props; each has its panel, cabinet, curtain and name
  const a1 = prop('bedauto'); const a2 = prop('bedhand'); const zn = N + 1.12; const bx1 = a1 ? a1.x : -2.55; const bx2 = a2 ? a2.x : 0.35; const spots = [[bx1, -1, 1], [bx2, -1, 2], [bx1, 1, 3], [bx2, 1, 4]];
  const folk = [a1 && { who: 'trench', prop: a1.id, back: 38 }, a2 && { who: 'gown', prop: a2.id, back: 12 }].filter(Boolean); // lifelike people in the beds instead of the simple figures ('folk') there
  for (const [x, s, n] of spots) {
    const w = s < 0 ? wn : wsouth; const ry = s < 0 ? 0 : Math.PI; const z = s * -zn; const dir = s < 0 ? 1 : -1; hang(w, uOf(w, x, s * HF), 1.0, 0, g => P.headPanel(g, n)); if (n === 3 && stand(x, z, 1.0, 2.14, g => P.bed(g, { electric: true, angle: 24, who: 3 }), ry)) folk.push({ who: 'beret', x, z, ry, back: 24 }); if (n === 4) stand(x, z, 1.0, 2.14, g => P.bed(g, { electric: false, angle: 0, who: 0 }), ry);
    stand(x - dir * 0.84, s * (HF - 0.27), 0.48, 0.48, g => P.bedside(g, n), ry); if (n === 3) stand(x + dir * 0.82, s * (HF - 0.42), 0.55, 0.55, g => P.drip(g), ry); if (n !== 1) stand(x + dir * 0.86, s * (HF - 1.25 - (n === 3 ? 0.45 : 0)), 0.55, 1.72, g => P.familyBench(g), ry + HALF);
    const x0 = x - 1.28; const x1 = x + 1.28; const zw = s * (HF - 0.05); const zf = s * (HF - 2.42); st.at(0, 0, 0, () => { P.track(st, [[x0, zw], [x0, zf + s * 0.12]]); P.track(st, [[x0, zf + s * 0.12], [x0 + 0.12, zf], [x1 - 0.12, zf], [x1, zf + s * 0.12]]); }); for (const q of [x0 + 0.5, x1 - 0.5]) st.rod([q, 2.36, zf], [q, H, zf], 0.006, B.white, { seg: 8 }); st.at(x0, 0, s * (HF - 0.36), () => P.curtain(st, 0.5, 8), HALF); if (n > 2) st.at(x1 - 0.06, 0, s * (HF - 0.36), () => P.curtain(st, 0.42, 7), HALF);
    lamps.push({ o: [x - 0.32, 1.51, s * (HF - 0.1)], e1: [0.64, 0, 0], e2: [0, 0, 0.06], n: [0, -1, 0], area: 0.64 * 0.06, L: [4.2, 3.4, 2.3] });
  }

  // ---- east side: basin, waiting things, notices
  stand(E - 0.28, 2.55, 0.5, 0.76, g => P.sink(g), -HALF); stand(E - 0.2, 1.95, 0.32, 0.32, g => P.trashCan(g)); { const u = uOf(we, E, 0.62); hang(we, u, 0.7, 0, g => P.handrail(g, 1.5)); } hang(we, uOf(we, E, 0.62), 0.5, 2.3, poster('art', 0.72, 0.54)); hang(we, uOf(we, E, 1.45), 0.25, 1.95, poster('wash', 0.42, 0.532)); hang(we, uOf(we, E, -0.35), 0.2, 2.25, g => wallClock(g));
  if (door) { hang(wsouth, uOf(wsouth, door.x + 1.15, HF), 0.3, 1.95, poster('rules', 0.52, 0.555)); st.at(door.x - 0.86, 0, HF - 0.16, () => extinguisher(st)); hang(wsouth, uOf(wsouth, door.x - 1.02, HF), 0.2, 1.95, poster('menu', 0.28, 0.46)); } hang(wn, uOf(wn, 2.0, N), 0.4, 2.35, plate('sign', 1.2, 0.19)); hang(wn, uOf(wn, 2.05, N), 0.3, 1.95, poster('hoist', 0.55, 0.385)); { const u = uOf(wn, (bx1 + bx2) / 2, N); void u; } hang(we, uOf(we, E, 1.0), 0.05, 0, () => {}); st.at((bx1 + bx2) / 2, 2.2, N, () => P.tv(st));

  let sw; { const p = door || { x: 0, z: HF }; sw = { x: p.x + 0.76, y: 1.3, z: HF, ry: Math.PI }; st.at(sw.x, sw.y, sw.z, () => { st.box(0.125, 0.125, 0.012, 0, -0.0625, 0.006, M.white, { bev: 0.004 }); for (const q of [-0.026, 0.026]) st.at(q, 0, 0.0125, () => st.box(0.044, 0.088, 0.008, 0, -0.044, 0, M.white, { bev: 0.003 }), 0, 0.05); st.box(0.02, 0.0035, 0.002, -0.026, -0.036, 0.0175, surf('#ffb04a', 0.4, 0, MAT.GLOW), { bev: 0 }); }, sw.ry); }

  // ---- lamps and the air conditioner
  for (const z of [-2.1, 0, 2.1]) for (const x of [-3.3, -0.9, 1.5, 3.3]) { if (Math.abs(z) > D / 2 - 0.4 || Math.abs(x) + 0.6 > E || (z === 0 && x === -0.9)) continue; ledPanel(st, x, z, H); lamps.push({ o: [x - 0.58, H - 0.012, z - 0.28], e1: [1.16, 0, 0], e2: [0, 0, 0.56], n: [0, -1, 0], area: 1.16 * 0.56 }); } airCon(st, -0.9, 0, H);

  // ---- props
  const cache = new Map(); const build = (t, size) => { if (!cache.has(t)) cache.set(t, P.buildCareProp(t, size)); return cache.get(t); };
  const props = place.props.map((p) => { let { x, z } = p; if (p.type === 'door' || p.type === 'whiteboard') { if (Math.abs(z) > D / 2 - 0.4) z = Math.sign(z) * (D / 2 - 0.045); else if (Math.abs(x) > E - 0.4) x = Math.sign(x) * (E - 0.045); } return { id: p.id, type: p.type, x, z, ry: p.rot * deg, geo: build(p.type, sizeOf(p.type)) }; });
  const windows = ww.open.map(o => ({ o: [ww.o[0] - 0.055, o.v0 + 0.05, ww.o[2] - o.u0 - 0.05], e1: [0, 0, -(o.u1 - o.u0 - 0.1)], e2: [0, o.v1 - o.v0 - 0.1, 0], n: ww.n, area: (o.u1 - o.u0 - 0.1) * (o.v1 - o.v0 - 0.1) }));
  const hook = props.find(p => p.type === 'carehook'); const m = P.HOOK.mirror; const mirror = hook && [hook.x + m.x * Math.cos(hook.ry) + m.z * Math.sin(hook.ry), m.y + m.h / 2, hook.z - m.x * Math.sin(hook.ry) + m.z * Math.cos(hook.ry)];
  return { folk: folk.map(f => ({ ...f, hinge: [0, P.BED.y, P.BED.hz] })), mirror, aoMin: 0.25, W, D, H, charts, shell, flat, statics: st, props, windows, lamps, sw, lines: [[0, 0, 0, 0]], panes: [], solids, floorColor: hex(place.floor), light: LIGHT, warm: true, night: 0.8, dim: 0.25, lampsOn: true, env: [0.4, 1.6, 0.4] };
}
