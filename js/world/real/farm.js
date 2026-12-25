// A sprout farm in a glasshouse on a clear morning: four glass spans on steel girders, long beds of baby leaves, a green wet-room floor with
// the turning drums and lit shelves, a wooden deck where visitors plant lettuce. The sun comes in through the roof; its bars draw the shadows.
// Plain data for the renderer and the light baker.
import { Geo, MAT, surf, hex } from './geo.js';
import { walls, wallSheet, propOutline, placeKey } from './workshop.js';
import { fsheet } from './farm-layout.js';
import { extinguisher } from './meal-props.js';
import * as P from './farm-props.js';

const { F } = P;
export const H = 3.6;      // gutter height
export const SPAN = 4;     // width of one glass span
export const RISE = 0.82;  // from the gutter to the ridge (22 degrees)
export const VERSION = 'farm-3'; // raise when the model or the light changes
const deg = Math.PI / 180; const HALF = Math.PI / 2;

const EL = 46 * deg; const AZ = 38 * deg;
const LIGHT = {
  sunDir: [-Math.cos(EL) * Math.cos(AZ), Math.sin(EL), Math.cos(EL) * Math.sin(AZ)], sunE: [12.6, 11.4, 9.3], glass: 0.7,
  lampL: [6, 6, 5.7], glow: [6, 6, 5.7], wb: [0.985, 1, 1.02],
  sky: { h: [0.95, 1.08, 1.22], z: [0.22, 0.46, 0.95], g: [0.26, 0.33, 0.17] },
};
export const layoutKey = place => placeKey(place, VERSION);

/** The slopes of the roof: where each begins at the gutter, and which way it rises. */
export function slopes(W) { const n = Math.max(1, Math.round(W / SPAN)); const w = W / n; const out = []; for (let i = 0; i < n; i++) { const x = -W / 2 + i * w; out.push({ x, dx: w / 2 }, { x: x + w, dx: -w / 2 }); } return out; }

export function describe(place, sizeOf = () => [0.8, 0.6]) {
  const W = place.width; const D = place.depth; const ws = walls(W, D); const [wn, wsouth, ww, we] = ws; const N = -D / 2; const E = W / 2; const HF = D / 2;
  const wallSurf = surf(place.wall, 0.5, 0, MAT.WALL); const floorSurf = surf(place.floor, 0.26, 0, MAT.FLOOR);
  // glass on the north and west side from a low kerb up to the gutter
  const KERB = 0.55; for (const w of [wn, ww]) { const n = Math.round(w.L / 2); const s = w.L / n; for (let i = 0; i < n; i++) w.open.push({ u0: i * s + 0.05, u1: (i + 1) * s - 0.05, v0: KERB, v1: H - 0.12 }); }

  const charts = []; const shell = []; const flat = new Geo(); const toWorld = (w, g) => new Geo().add(g, w.o[0], 0, w.o[2], w.ry); const chart = (id, o, e1, e2, n, res) => { charts.push({ id, o, e1, e2, n, res }); return charts.length - 1; };
  const f = new Geo(); f.patch([-W / 2 - 0.04, 0, D / 2 + 0.04], [W + 0.08, 0, 0], [0, 0, -D - 0.08], floorSurf, { max: 1 }); shell.push({ chart: chart('floor', [-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], [0, 1, 0], 18), geo: f });
  flat.patch([-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], floorSurf, { max: 99 });
  for (const w of ws) { const g = new Geo(); wallSheet(g, w, wallSurf, false, H); shell.push({ chart: chart(w.id, w.o, w.e.map(v => v * w.L), [0, H, 0], w.n, 14), geo: toWorld(w, g) }); flat.add(toWorld(w, g)); }

  // ---- the house
  const st = new Geo(); st.fine = true; const solids = []; const lamps = []; const windows = []; const panes = []; const onWall = (w, fn) => { const g = new Geo(); g.fine = true; fn(g); st.add(g, w.o[0], 0, w.o[2], w.ry); };
  const block = (x, z, w, d) => solids.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  const overlaps = (x, z, w, d) => place.props.some((p) => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); return Math.abs(p.x - x) < (a + w) / 2 - 0.02 && Math.abs(p.z - z) < (b + d) / 2 - 0.02; });
  /** Furniture that is not a prop gives way when a prop has been put in its place. */
  const stand = (x, z, w, d, fn, ry = 0, solid = true) => { if (Math.abs(x) + w / 2 > W / 2 + 0.03 || Math.abs(z) + d / 2 > D / 2 + 0.03 || overlaps(x, z, w, d)) return false; st.at(x, 0, z, () => fn(st), ry); if (solid) block(x, z, w, d); return true; };
  const prop = t => place.props.find(p => p.type === t); const door = prop('door'); const uOf = (w, x, z) => (x - w.o[0]) * w.e[0] + (z - w.o[2]) * w.e[2];
  const bar = { bev: 0.002, max: 1.2 }; const len = Math.hypot(W / Math.max(1, Math.round(W / SPAN)) / 2, RISE);
  for (const s of slopes(W)) {
    const a = Math.atan2(RISE, s.dx); const k = Math.sign(s.dx); const n = [RISE * k, -Math.abs(s.dx), 0].map(v => v / len); windows.push({ o: [s.x, H, -D / 2], e1: [0, 0, D], e2: [s.dx, RISE, 0], n, area: D * len });
    const nb = Math.round(D / 0.9); for (let i = 0; i <= nb; i++) st.at(s.x, H, -D / 2 + D * i / nb, () => st.box(len, 0.034, i % 3 ? 0.022 : 0.04, len / 2, -0.03, 0, F.alu, bar), 0, 0, a); for (const q of [0.5]) st.at(s.x, H, 0, () => st.box(0.03, 0.03, D, len * q, -0.04, 0, F.alu, bar), 0, 0, a);
  }
  const ns = Math.max(1, Math.round(W / SPAN)); const sw = W / ns; for (let i = 0; i <= ns; i++) { const x = -W / 2 + i * sw; st.box(i % ns ? 0.24 : 0.14, 0.012, D, x + (i ? (i === ns ? -0.05 : 0) : 0.05), H - 0.035, 0, F.alu, bar); for (const q of [-1, 1]) if ((i || q > 0) && (i < ns || q < 0)) st.box(0.012, 0.09, D, x + q * (i % ns ? 0.12 : 0.11), H - 0.035, 0, F.alu, bar); if (i < ns) st.box(0.05, 0.07, D, x + sw / 2, H + RISE - 0.06, 0, F.alu, bar); }
  // girders across, on posts in the middle
  const ng = Math.max(2, Math.round(D / 2.75)); for (let i = 0; i <= ng; i++) { const z = Math.max(-D / 2 + 0.06, Math.min(D / 2 - 0.06, -D / 2 + D * i / ng)); for (const y of [H - 0.1, H - 0.52]) st.box(W, 0.05, 0.05, 0, y, z, F.zinc, bar); const m = Math.round(W / 0.8); for (let j = 0; j < m; j++) { const x0 = -W / 2 + W * j / m; const x1 = -W / 2 + W * (j + 0.5) / m; const x2 = -W / 2 + W * (j + 1) / m; st.rod([x0, H - 0.1, z], [x1, H - 0.5, z], 0.009, F.zinc, { seg: 6, caps: false }); st.rod([x1, H - 0.5, z], [x2, H - 0.1, z], 0.009, F.zinc, { seg: 6, caps: false }); }
    for (const x of [-W / 2 + 0.06, 0, W / 2 - 0.06]) { if (x === 0 && (i === 0 || i === ng)) continue; if (!x && overlaps(x, z, 0.14, 0.14)) continue; st.box(0.1, H - 0.05, 0.1, x, 0, z, F.zinc, { bev: 0.006, max: 0.6 }); if (!x) { st.box(0.22, 0.012, 0.22, 0, 0, z, F.zinc, bar); st.box(0.115, 0.5, 0.115, 0, 0.9, z, F.yellow, { bev: 0.006 }); block(0, z, 0.14, 0.14); } } }
  // glazing bars of the walls and gables
  for (const w of [wn, ww]) onWall(w, (g) => { for (const o of w.open) { const c = (o.u0 + o.u1) / 2; g.box(0.1, H - KERB, 0.07, o.u0 - 0.05, KERB, -0.02, F.alu, bar); for (const q of [-1, 0, 1]) g.box(0.026, o.v1 - o.v0, 0.05, c + q * (o.u1 - o.u0) / 4, o.v0, -0.02, F.alu, bar); for (const y of [o.v0, 1.75, o.v1 - 0.03]) g.box(o.u1 - o.u0, 0.04, 0.05, c, y - 0.02, -0.02, F.alu, bar); g.box(o.u1 - o.u0 + 0.1, 0.05, 0.14, c, KERB - 0.03, 0.02, F.alu, bar); } });
  for (const w of [wn, ww]) for (const o of w.open) windows.push({ o: [w.o[0] + w.e[0] * o.u0 - w.n[0] * 0.03, o.v0, w.o[2] + w.e[2] * o.u0 - w.n[2] * 0.03], e1: w.e.map(v => v * (o.u1 - o.u0)), e2: [0, o.v1 - o.v0, 0], n: w.n, area: (o.u1 - o.u0) * (o.v1 - o.v0) });
  for (const z of [-HF + 0.03, HF - 0.03]) for (let i = 0; i < ns; i++) { const x = -W / 2 + i * sw; for (const q of [0.25, 0.5, 0.75]) st.box(0.03, RISE * (1 - Math.abs(q - 0.5) * 2) - 0.02, 0.05, x + sw * q, H, z, F.alu, bar); const g = new Geo(); const b = g.count; const s = z < 0 ? 1 : -1; for (const [a, c] of [[0, 0], [sw, 0], [sw / 2, RISE]]) g.vert(x + a, H + c, z, 0, 0, s, 0, 0, F.white); g.idx.push(b, b + 1, b + 2); panes.push({ geo: g, x: 0, z: 0, ry: 0 }); }

  // ---- beds of baby leaves, drums and shelves that only stand there
  const bl = Math.min(6.2, W / 2 - 1.2); const bx = -W / 2 + 0.6 + bl / 2; const beds = [[N + 0.98, 1], [N + 3.06, 2]]; for (const [z, s] of beds) stand(bx, z, bl, 1.42, g => P.leafBed(g, bl, 1.42, { seed: s }));
  const dr = prop('drum'); if (dr) stand(dr.x + 2.3, dr.z, 1.75, 1.7, (g) => { P.drumMachine(g, [P.FILL[2], P.FILL[0], P.FILL[3], P.FILL[1]]); }, dr.rot * deg); const gr = prop('growrack'); if (gr) stand(gr.x, gr.z + 1.75, 0.68, 1.58, g => P.rackMachine(g, 4), gr.rot * deg);
  const so = prop('soaktub'); if (so) stand(so.x + 0.1, so.z + 1.5, 0.94, 0.62, g => P.tub(g, 0.92, 0.6, 0.36, { fill: [F.husk, 0.26] }));

  // ---- the corner for visitors: a deck, plants, the board
  const ct = prop('classtable'); const DX = -W / 2 + 0.06; const dw = 5.3; const dz0 = Math.max(0.2, (ct?.z ?? 2.9) - 2.05); const dd = HF - 0.06 - dz0; { const n = Math.round(dd / 0.14); for (let i = 0; i < n; i++) st.box(dw, 0.022, dd / n - 0.004, DX + dw / 2, 0, dz0 + dd * (i + 0.5) / n, F.deck, { bev: 0.002, max: 1.4 }); }
  stand(-W / 2 + 0.34, HF - 1.05, 0.48, 1.46, g => P.plantShelf(g, 1), HALF); stand(DX + dw - 0.75, HF - 0.34, 1.46, 0.48, g => P.plantShelf(g, 2), Math.PI); stand(DX + dw - 0.12, dz0 + 0.5, 0.5, 0.5, g => P.potted(g, 1.05, { kind: 'rubber', r: 0.17, seed: 4, pot: F.white })); stand(DX + dw + 0.42, HF - 0.42, 0.5, 0.5, g => P.potted(g, 0.75, { kind: 'croton', r: 0.17, seed: 5, pot: F.clay }));
  const free = (w, u, half) => !place.props.some((p) => { const d = (p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]; return ['door', 'farmhook'].includes(p.type) && d < 0.62 && Math.abs(uOf(w, p.x, p.z) - u) < half + propOutline(p.type, sizeOf(p.type), p.rot)[w.e[0] ? 0 : 1] / 2 + 0.03; });
  const hang = (w, u, half, y, fn) => { if (u > half && u < w.L - half && free(w, u, half)) onWall(w, g => g.at(u, y, 0, () => fn(g))); }; const poster = (name, w, h, s = F.alu) => (g) => { g.box(w + 0.03, h + 0.03, 0.014, 0, -h / 2 - 0.015, 0.007, s, { bev: 0.003, max: 0.5 }); g.print(w, h, 0, 0, 0.0146, fsheet(name), 0.4); };
  hang(wsouth, uOf(wsouth, ct?.x ?? -4.3, HF) + 0.35, 0.5, 1.85, poster('plant', 0.98, 0.728, F.wood)); hang(wsouth, uOf(wsouth, ct?.x ?? -4.3, HF) - 0.62, 0.3, 1.85, poster('water', 0.56, 0.42, F.wood)); hang(we, uOf(we, E, (dr?.z ?? -4.2) + 0.9), 0.5, 2.35, poster('steps', 0.95, 0.76)); { const u = uOf(wsouth, (prop('packbench')?.x ?? 5.6), HF); hang(wsouth, u, 0.4, 2.1, poster('rules', 0.6, 0.672)); }
  onWall(we, g => g.at(uOf(we, E, HF - 2.15), 0, 0, () => P.coldDoor(g))); block(E - 0.08, HF - 2.15, 0.2, 1.9); hang(wsouth, uOf(wsouth, (door?.x ?? 0.4), HF), 0, 2.86, () => {}); onWall(wsouth, g => g.at(uOf(wsouth, (door?.x ?? 0.4) , HF), 2.72, 0, () => poster('sign', 1.9, 0.3)(g)));
  // small signs over the work places, hung from the girders
  const names = ['soaktub', 'drum', 'growrack', 'washtank', 'packbench']; for (const [i, t] of names.entries()) { const p = prop(t); if (!p) continue; const q = -p.rot * deg; const x = p.x + (t === 'packbench' || t === 'growrack' ? 0 : 0); const y = t === 'growrack' ? 2.32 : 2.5; st.at(x, y, p.z, () => { for (const s of [-0.36, 0.36]) st.rod([s, 0, 0], [s, H - 0.5 - y, 0], 0.003, F.steel, { seg: 5 }); st.box(0.86, 0.235, 0.012, 0, -0.235, 0, F.white, { bev: 0.003 }); for (const s of [0, Math.PI]) st.at(0, -0.1175, 0, () => st.print(0.83, 0.32 * 0.64, 0, 0, 0.0075, fsheet('rooms', i / 5, 0, (i + 1) / 5, 1), 0.4), s); }, p.rot * deg); void q; }
  // hoses, drain, fire extinguisher, a coil fan
  st.box(W * 0.46, 0.012, 0.18, W * 0.24, -0.008, -2.2, F.zinc, { bev: 0.002, max: 0.8 }); for (let i = 0; i < 46; i++) st.box(0.012, 0.004, 0.15, 0.2 + i * W * 0.0098, 0.0035, -2.2, F.dark, { bev: 0 }); if (door) st.at(door.x + 0.86, 0, HF - 0.16, () => extinguisher(st)); for (const [x, z] of [[-2.2, 0.0], [5.4, 0.6]]) st.at(x, H - 0.95, z, () => { st.at(0, 0, 0, () => { st.lathe([[0.24, -0.16], [0.26, -0.15], [0.26, 0.15], [0.24, 0.16]], 0, 0, 0, F.white, { seg: 30 }); st.lathe([[0.24, 0.16], [0.232, 0.15], [0.232, -0.15], [0.24, -0.16]], 0, 0, 0, F.white, { seg: 30 }); st.cyl(0.05, 0.16, 0, -0.08, 0, F.dark, { seg: 14 }); for (let i = 0; i < 4; i++) st.at(0, 0, 0, () => st.at(0.13, 0, 0, () => st.box(0.17, 0.006, 0.09, 0, 0, 0, F.dark, { bev: 0.002 }), 0, 0.5), i * HALF); }, 0, HALF); st.rod([0, 0.25, 0], [0, 0.44, 0], 0.01, F.zinc, { seg: 6 }); });

  // ---- lamps under the girders, switch by the door
  for (const z of [-3.6, 0.2, 3.7]) for (const x of [-5.6, -2, 2.4, 6]) { if (Math.abs(x) > E - 0.7 || Math.abs(z) > HF - 0.3) continue; P.growLamp(st, x, H - 0.72, z, H - 0.1); lamps.push({ o: [x - 0.61, H - 0.726, z - 0.045], e1: [1.22, 0, 0], e2: [0, 0, 0.09], n: [0, -1, 0], area: 1.22 * 0.09 }); }
  let sw2; { const p = door || { x: 0, z: HF }; sw2 = { x: p.x - 0.8, y: 1.3, z: HF, ry: Math.PI }; st.at(sw2.x, sw2.y, sw2.z, () => { st.box(0.125, 0.125, 0.012, 0, -0.0625, 0.006, F.white, { bev: 0.004 }); for (const q of [-0.026, 0.026]) st.at(q, 0, 0.0125, () => st.box(0.044, 0.088, 0.008, 0, -0.044, 0, F.white, { bev: 0.003 }), 0, 0.05); }, sw2.ry); }

  // ---- props
  const cache = new Map(); const build = (t, size) => { if (!cache.has(t)) cache.set(t, P.buildFarmProp(t, size)); return cache.get(t); };
  const props = place.props.map((p) => { let { x, z } = p; if (p.type === 'door') { if (Math.abs(z) > D / 2 - 0.4) z = Math.sign(z) * (D / 2 - 0.045); else if (Math.abs(x) > E - 0.4) x = Math.sign(x) * (E - 0.045); } return { id: p.id, type: p.type, x, z, ry: p.rot * deg, geo: build(p.type, sizeOf(p.type)) }; });
  const hook = props.find(p => p.type === 'farmhook'); const m = P.RACK.mirror; const mirror = hook && [hook.x + m.x * Math.cos(hook.ry) + m.z * Math.sin(hook.ry), m.y + m.h / 2, hook.z - m.x * Math.sin(hook.ry) + m.z * Math.cos(hook.ry)];
  return { mirror, aoMin: 0.3, W, D, H, top: H + RISE, charts, shell, flat, statics: st, props, windows, lamps, sw: sw2, lines: [[0, 0, 0, 0]], panes, solids, floorColor: hex(place.floor), light: LIGHT, warm: true, night: 0.5, dim: 0, lampsOn: false, key: 0.74, env: [0.6, 1.6, 0.6] };
}
