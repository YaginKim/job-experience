// 이음 도서관: a school library at lunchtime. Ivory walls, a west wall of windows with seats under them, oak shelving in dark green and lime,
// stacks with sofas cut through them, reading steps in the corner and a whale painted on the wall. Plain data, shared by the renderer and the light baker.
import { Geo, MAT, surf, hex } from './geo.js';
import { walls, wallSheet, windowUnit, propOutline, placeKey } from './workshop.js';
import { lsheet, STACKS } from './lib-layout.js';
import * as P from './lib-props.js';

const { L, K } = P;
export const H = 3.1;
export const VERSION = 'lib-1'; // raise when the model or the light changes
const deg = Math.PI / 180;

// Midday in winter: the sun stands low in the south-west and pours in through the west windows at a slant, reaching the floor and the corner.
const EL = 25 * deg; const AZ = 38 * deg;
const LIGHT = {
  sunDir: [-Math.cos(EL) * Math.cos(AZ), Math.sin(EL), Math.cos(EL) * Math.sin(AZ)], sunE: [21, 19.1, 15.9], glass: 0.86,
  lampL: [3.25, 3.2, 3.0],       // flat panels, about 4000 K
  glow: [5.8, 5.75, 5.4], wb: [1, 1, 1.03],
  sky: { h: [1.15, 1.22, 1.3], z: [0.3, 0.55, 1.05], g: [0.34, 0.4, 0.28] },
};
export const layoutKey = place => placeKey(place, VERSION);
const RUG = [-3.0, -4.15, 0.2, -1.9]; // the green carpet under the sofas: x0, z0, x1, z1
const NOOK_X = 0.6; // where the sofa nook sits in the north wall

/** Sheer curtain pulled aside, hanging in soft folds. */
function curtain(g, u0, u1, top, foot, z) { const w = u1 - u0; const n = 6; g.skin((u, v) => { const a = u * n * 2 * Math.PI; const k = 0.7 + 0.3 * v; return [u0 + w * u + Math.sin(a * 2) * 0.01, foot + (top - foot) * v, z + Math.sin(a) * 0.04 * k + Math.sin(a * 0.31 + v * 2) * 0.01]; }, n * 10, 10, surf('#f6f2e6', 0.95, 0, MAT.SHEER), { two: true }); }

export function describe(place, sizeOf = () => [0.8, 0.6]) {
  const W = place.width; const D = place.depth; const ws = walls(W, D); const [wn, wsouth, ww, we] = ws; const N = -D / 2; const E = W / 2;
  const wallSurf = surf(place.wall, 0.85, 0, MAT.PLASTER); const floorSurf = surf(place.floor, 0.4, 0, MAT.PLANK); const ceilSurf = surf('#f4f2ec', 0.9, 0, MAT.PLASTER); let mural = null;

  // ---- three tall windows to the west, set high enough for seats below
  for (const c of [2.0, 5.4, 8.8]) ww.open.push({ u0: c * D / 11 - 1.15, u1: c * D / 11 + 1.15, v0: 0.82, v1: 2.6 });

  const charts = []; const shell = []; const flat = new Geo(); const toWorld = (w, g) => new Geo().add(g, w.o[0], 0, w.o[2], w.ry);
  const chart = (id, o, e1, e2, n, res) => { charts.push({ id, o, e1, e2, n, res }); return charts.length - 1; };
  const f = new Geo(); f.patch([-W / 2 - 0.04, 0, D / 2 + 0.04], [W + 0.08, 0, 0], [0, 0, -D - 0.08], floorSurf, { max: 1 });
  shell.push({ chart: chart('floor', [-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], [0, 1, 0], 20), geo: f });
  const c = new Geo(); c.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 1 });
  shell.push({ chart: chart('ceil', [-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], [0, -1, 0], 10), geo: c });
  flat.patch([-W / 2, 0, D / 2], [W, 0, 0], [0, 0, -D], floorSurf, { max: 99 }); flat.patch([-W / 2, H, -D / 2], [W, 0, 0], [0, 0, D], ceilSurf, { max: 99 });
  for (const w of ws) { const g = new Geo(); wallSheet(g, w, wallSurf, false, H); shell.push({ chart: chart(w.id, w.o, w.e.map(v => v * w.L), [0, H, 0], w.n, 18), geo: toWorld(w, g) }); flat.add(toWorld(w, g)); }
  flat.patch([RUG[0], 0.002, RUG[3]], [RUG[2] - RUG[0], 0, 0], [0, 0, RUG[1] - RUG[3]], surf('#3f6e42', 0.95), { max: 99 }); // the carpet only colours the light that leaves it

  // ---- fixed parts
  const st = new Geo(); st.fine = true; const solids = []; const panes = []; const lamps = []; const onWall = (w, fn) => { const g = new Geo(); g.fine = true; fn(g); st.add(g, w.o[0], 0, w.o[2], w.ry); };
  const block = (x, z, w, d) => solids.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  const overlaps = (x, z, w, d) => place.props.some((p) => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); return Math.abs(p.x - x) < (a + w) / 2 - 0.02 && Math.abs(p.z - z) < (b + d) / 2 - 0.02; });
  /** Furniture that is not a prop: it gives way when a prop has been put in its place. w, d = its outline in the room. */
  const stand = (x, z, w, d, fn, ry = 0, solid = true) => { if (Math.abs(x) + w / 2 > W / 2 + 0.03 || Math.abs(z) + d / 2 > D / 2 + 0.03 || overlaps(x, z, w, d)) return false; st.at(x, 0, z, () => fn(st), ry); if (solid) block(x, z, w, d); return true; };
  const at = t => place.props.filter(p => p.type === t); const prop = t => at(t)[0];
  const lamp = (x, y, z, w, d, Lv) => lamps.push({ o: [x - w / 2, y, z - d / 2], e1: [w, 0, 0], e2: [0, 0, d], n: [0, -1, 0], area: w * d, ...(Lv ? { L: Lv } : {}) });
  const uOf = (w, x, z) => (x - w.o[0]) * w.e[0] + (z - w.o[2]) * w.e[2];
  const taken = (w, u, half) => place.props.some((p) => { const [a, b] = propOutline(p.type, sizeOf(p.type), p.rot); const d = (p.x - w.o[0]) * w.n[0] + (p.z - w.o[2]) * w.n[2]; return d < 0.7 && Math.abs(uOf(w, p.x, p.z) - u) < half + (w.e[0] ? a : b) / 2 + 0.05; });

  // ---- the window wall: frames, sheers, and a long oak seat with books under it
  const benchA = 0.8; const benchB = Math.min(D - 1.6, D / 2 + 3.95); // along the wall, from the south
  onWall(ww, (g) => {
    for (const o of ww.open) { windowUnit(g, o); curtain(g, o.u0 - 0.42, o.u0 + 0.04, 2.86, 0.86, 0.14); if (o.u1 + 0.42 < D - 1.3) curtain(g, o.u1 - 0.04, o.u1 + 0.42, 2.86, 0.86, 0.14); }
    g.box(D - 0.1, 0.05, 0.05, D / 2, 2.88, 0.13, L.white, { bev: 0.006, max: 0.6 });
    const len = benchB - benchA; g.at((benchA + benchB) / 2, 0, 0, () => { // seat 0.46 high, 0.48 deep, cubbies of books facing the room
      g.box(len, 0.08, 0.44, 0, 0, 0.22, L.dark, { bev: 0.003, max: 0.6 }); g.box(len + 0.02, 0.04, 0.5, 0, 0.42, 0.25, L.oak, { bev: 0.008, max: 0.6 }); g.box(len, 0.34, 0.012, 0, 0.08, 0.008, L.mint, { bev: 0, max: 0.6 });
      const n = Math.round(len / 0.6); const q = len / n; for (let i = 0; i <= n; i++) g.box(0.022, 0.34, 0.44, -len / 2 + i * q + (i === 0 ? 0.011 : i === n ? -0.011 : 0), 0.08, 0.22, L.oak, { bev: 0.003 });
      for (let i = 0; i < n; i++) P.bookRow(g, -len / 2 + i * q + 0.012, -len / 2 + (i + 1) * q - 0.012, 0.08, 0.43, 0.33, 300 + i, { deep: 0.3, gaps: 0.2, full: 0.8 });
    });
    for (const o of ww.open) { const a = Math.max(o.u0, benchA); const b = Math.min(o.u1, benchB); if (b - a < 0.6) continue; P.pillow(g, b - a - 0.1, 0.09, 0.44, (a + b) / 2, 0.46, 0.25, L.felt, { e: 0.18, f: 0.4 }); P.pillow(g, 0.4, 0.36, 0.13, a + 0.32, 0.52, 0.09, L.feltDk, { e: 0.4, rx: -0.2, ry: 0.15 }); P.pillow(g, 0.38, 0.34, 0.12, b - 0.36, 0.52, 0.09, L.wool, { e: 0.4, rx: -0.2, ry: -0.2 }); }
  });
  solids.push({ minX: -E, maxX: -E + 0.52, minZ: D / 2 - benchB, maxZ: D / 2 - benchA });

  // ---- north wall: built-in shelving end to end, reading steps in the corner, a sofa nook, the library's name above
  const steps = [-E + 0.02, -3.7]; const caseZ = N; const nk = [NOOK_X - P.NOOK.W / 2, NOOK_X + P.NOOK.W / 2];
  onWall(wn, (g) => {
    const run = (x0, x1, seed, opt) => { if (x1 - x0 > 0.3) g.at((x0 + x1) / 2 + E, 0, 0, () => P.wallCase(g, x1 - x0, 2.4, seed, opt)); };
    run(steps[0], steps[1], 11, { from: 1.15 }); run(steps[1], nk[0], 12); run(nk[1], E - 0.02, 13);
    g.at(NOOK_X + E, 0, 0, () => { g.box(P.NOOK.W, 2.4, 0.015, 0, 0, 0.008, L.mint, { bev: 0, max: 0.6 }); g.box(P.NOOK.W, 0.03, 0.3, 0, 1.96, 0.15, L.oak, { bev: 0.003 }); g.box(P.NOOK.W + 0.02, 0.04, 0.31, 0, 2.36, 0.155, L.oak, { bev: 0.004 }); P.bookRow(g, -P.NOOK.W / 2 + 0.02, P.NOOK.W / 2 - 0.02, 1.99, 0.29, 0.36, 77); });
    g.at(NOOK_X + E, 2.76, 0.004, () => g.print(2.6, 2.6 * 240 / 1500, 0, 0, 0, lsheet('name'), 0.6)); // painted letters
  });
  block(0, N + 0.17, W, 0.34);
  // the nook stands a little proud of the shelving, cushions inside
  st.at(NOOK_X, 0, N + P.NOOK.D / 2, () => P.nook(st)); block(NOOK_X, N + P.NOOK.D / 2, P.NOOK.W, P.NOOK.D);
  // tiered reading steps (risers dark green, treads lime carpet, oak nosing)
  { const [x0, x1] = steps; const w = x1 - x0; const z0 = N + 0.33; const tiers = [[0.36, 0.42], [0.72, 0.42], [1.08, 0.42]];
    st.at((x0 + x1) / 2, 0, 0, () => { let z = z0 + 1.26; tiers.forEach(([h], k) => { const d = 1.26 - k * 0.42; const zc = z0 + d / 2; st.box(w, h - 0.03, d, 0, 0, zc, L.dark, { bev: 0.004, max: 0.5 }); st.box(w, 0.03, d - 0.02, 0, h - 0.03, zc - 0.01, L.felt, { bev: 0.006, max: 0.5 }); st.box(w + 0.006, 0.035, 0.04, 0, h - 0.035, z0 + d - 0.02, L.oak, { bev: 0.006, max: 0.5 }); }); void z;
      P.pillow(st, 0.42, 0.1, 0.36, -w / 2 + 0.6, 1.08, z0 + 0.2, L.feltDk, { e: 0.3 }); P.pillow(st, 0.42, 0.1, 0.36, 0.4, 0.72, z0 + 0.62, L.wool, { e: 0.3, ry: 0.2 }); P.pillow(st, 0.4, 0.1, 0.34, w / 2 - 0.5, 0.36, z0 + 1.04, L.feltMid, { e: 0.3, ry: -0.15 });
      st.at(-0.4, 0.72, z0 + 0.6, () => { P.book(st, 0, 0.0, 0, 0.2, 0.025, 0.27, 12); }, 0.4); st.at(w / 2 - 0.9, 0.36, z0 + 1.0, () => { for (let i = 0; i < 3; i++) st.at(0, i * 0.024, 0, () => st.box(0.2, 0.022, 0.27, 0, 0, 0, surf(['#e7553b', '#2f5f8f', '#f2c14e'][i], 0.6)), i * 0.3); }); });
    block((x0 + x1) / 2, z0 + 0.63, w, 1.26); }

  // ---- stacks: each shelf prop is the west end of a row; a sofa nook and a second section carry the row east, index plates on both ends
  const plate = (g, k) => { g.box(0.46, 0.36, 0.014, 0, -0.36, 0.007, L.dark, { bev: 0.004 }); g.print(0.42, 0.32, 0, -0.18, 0.0145, lsheet('index', k / 4 + 0.001, 0, (k + 1) / 4 - 0.001, 1), 0.4); };
  const shelves = at('bookshelf'); shelves.forEach((p, i) => {
    if (/어린이/.test(p.label || '')) return; const k = (() => { const m = (p.label || '').match(/\d00/); return m ? Math.min(2, Math.floor(+m[0] / 300)) : i % 3; })();
    const ry = p.rot * deg; const cx = Math.cos(ry); const sx = Math.sin(ry); const w = P.STACK.L; const toW = (u) => [p.x + cx * u, p.z - sx * u]; const turn = p.rot % 180 !== 0;
    st.at(p.x, 0, p.z, () => st.at(-w / 2 - 0.0, 1.55, 0, () => plate(st, k), -Math.PI / 2), ry);
    const [nx, nz] = toW(w / 2 + P.NOOK.W / 2); const okN = stand(nx, nz, turn ? P.NOOK.D : P.NOOK.W, turn ? P.NOOK.W : P.NOOK.D, g => P.nook(g), ry);
    if (okN) { const u = w / 2 + P.NOOK.W + w / 2; const [ex, ez] = toW(u); stand(ex, ez, turn ? 0.5 : w, turn ? w : 0.5, (g) => { P.stack(g, w, 20 + i * 7); g.at(w / 2, 1.55, 0, () => plate(g, k), Math.PI / 2); }, ry); }
  });

  // ---- places to sit: round tables by the windows, a sofa group on the carpet, a children's corner under the mural
  const chairRing = (g, n, r, a0 = 0, seat) => { for (let i = 0; i < n; i++) { const a = a0 + i * 2 * Math.PI / n; const x = Math.sin(a) * r; const z = Math.cos(a) * r; P.chair(g, x, z, Math.atan2(-x, -z) + (i % 2 ? 0.08 : -0.06), seat); } };
  stand(-4.75, 2.35, 1.9, 1.9, (g) => { P.roundTable(g, 0.55); chairRing(g, 3, 0.82, 0.4, L.feltMid); g.at(0.12, 0.72, -0.05, () => P.potPlant(g, 0.8, 6, K.cream)); g.at(-0.2, 0.72, 0.15, () => P.book(g, 0, 0, 0, 0.2, 0.024, 0.27, 7), 0.6); }, 0, false) && block(-4.75, 2.35, 1.3, 1.3);
  stand(-4.75, -1.15, 1.9, 1.9, (g) => { P.roundTable(g, 0.55); chairRing(g, 4, 0.82, 0.2, L.felt); g.at(0.05, 0.72, 0.1, () => { for (let i = 0; i < 2; i++) g.at(0, i * 0.025, 0, () => P.book(g, 0, 0, 0, 0.21, 0.024, 0.28, 15 + i * 9), i * 0.4 + 0.2); }); }, 0, false) && block(-4.75, -1.15, 1.3, 1.3);
  { const z = RUG[1] + 0.5; const set = [[-2.35, L.feltDk], [-1.7, L.felt], [-1.05, L.feltMid], [-0.4, L.wool]]; // sofa cubes with backs, facing south
    if (stand(-1.4, z, 2.7, 0.7, (g) => { set.forEach(([x, s]) => P.cube(g, x + 1.4, 0, 0.64, 0.66, s, true)); P.pillow(g, 0.36, 0.32, 0.12, -0.6, 0.42, -0.16, L.wool, { e: 0.45, rx: -0.3, ry: 0.2 }); P.pillow(g, 0.34, 0.3, 0.12, 0.75, 0.42, -0.16, L.feltDk, { e: 0.45, rx: -0.3, ry: -0.25 }); })) {
      stand(0.45, z + 0.9, 0.66, 0.66, g => P.cube(g, 0, 0, 0.64, 0.64, L.cord, false)); stand(-2.85, z + 0.95, 0.66, 0.66, g => P.cube(g, 0, 0, 0.64, 0.64, L.feltMid, true), Math.PI / 2);
      stand(-1.35, z + 1.05, 0.9, 0.9, (g) => { g.lathe([[0, 0.38], [0.4, 0.38], [0.41, 0.39], [0.4, 0.41], [0, 0.41]], 0, 0, 0, L.oakLt, { seg: 48 }); g.cyl(0.18, 0.38, 0, 0, 0, L.dark, { seg: 30 }); g.at(0.1, 0.41, 0, () => { P.book(g, 0, 0, 0, 0.21, 0.024, 0.28, 30); }, 0.3); g.at(-0.15, 0.41, 0.1, () => P.potPlant(g, 0.7, 9, K.cream)); }); }
  }
  const kids = shelves.find(p => /어린이/.test(p.label || '')); const kx = kids ? kids.x : -5.2; const kz = kids ? kids.z : D / 2 - 0.25;
  stand(kx - 1.25, kz - 0.75, 0.75, 0.75, g => P.beanbag(g, 0, 0, L.felt, 0.3)); stand(kx + 1.3, kz - 0.8, 0.75, 0.75, g => P.beanbag(g, 0, 0, L.feltDk, -0.5));
  stand(kx + 0.05, kz - 1.85, 0.62, 0.62, (g) => { g.cyl(0.28, 0.36, 0, 0, 0, L.lime, { seg: 36 }); g.cyl(0.29, 0.02, 0, 0.36, 0, L.oakLt, { seg: 36 }); g.at(0, 0.38, 0, () => P.book(g, 0, 0, 0, 0.26, 0.012, 0.22, 5), 0.5); });

  // ---- things on the walls
  onWall(wsouth, (g) => { // the whale, painted straight onto the plaster above the picture books
    const u = uOf(wsouth, kx, D / 2); if (!taken(wsouth, u, 0.95) || kids) { const lin = [0xef, 0xe8, 0xd8].map(a => a / 255).map(a => a * a * (a * 0.305 + 0.695)); mural = [[kx, 2.02, 0.97, D / 2], lsheet('mural'), [...lin, 0]]; }
    const put = (x, half, y, fn) => { const q = uOf(wsouth, x, D / 2); if (!taken(wsouth, q, half)) g.at(q, y, 0, () => fn()); };
    put(-3.15, 0.26, 1.72, () => P.sign(g, 'hours', 0.4, 0.32)); put(1.45, 0.17, 2.32, () => P.clock(g)); put(6.2, 0.26, 1.72, () => P.sign(g, 'rules', 0.36, 0.48));
  });
  onWall(we, (g) => { const put = (z, half, y, fn) => { const q = uOf(we, E, z); if (!taken(we, q, half)) g.at(q, y, 0, () => fn()); }; put(-4.45, 0.3, 1.66, () => P.sign(g, 'pick', 0.44, 0.59)); put(2.9, 0.2, 2.2, () => P.sign(g, 'quiet', 0.4, 0.22, L.green)); });
  stand(E - 0.32, 2.35, 0.5, 0.5, g => P.fig(g, { h: 1.45, seed: 4, pot: L.dark })); stand(-E + 0.75, D / 2 - 0.4, 0.5, 0.5, g => P.fig(g, { h: 1.7, seed: 9, pot: L.white }));

  // ---- door: exit sign above, switch beside
  const door = prop('door');
  if (door) { const a = door.rot * deg; st.at(Math.abs(door.x) > E - 0.5 ? Math.sign(door.x) * E : door.x, 0, Math.abs(door.z) > D / 2 - 0.5 ? Math.sign(door.z) * D / 2 : door.z, () => { st.box(0.42, 0.17, 0.05, 0, 2.3, 0.03, L.white, { bev: 0.006 }); st.patch([-0.19, 2.315, 0.0558], [0.38, 0, 0], [0, 0.152, 0], { c: [0.6, 0.6, 0.6], r: 0.3, m: 1, t: MAT.PRINT }, { max: 0.5, rect: lsheet('exit') }); st.at(0.0, 2.64, 0.006, () => st.print(0.75, 0.2, 0, 0.0, 0, lsheet('door'), 0.5)); }, a); }

  // ---- lamps: panels between the stacks, a track of spots washing the north wall's books
  for (const z of [-3.95, -2.25, -0.15, 2.0, 4.1].filter(v => Math.abs(v) < D / 2 - 0.4)) for (const x of [-4.9, -2.2, 0.6, 3.3, 5.8].filter(v => Math.abs(v) + 0.6 < E)) { P.ledPanel(st, x, z, H); lamp(x, H - 0.012, z, 1.16, 0.56); }
  for (const s of P.track(st, -E + 0.6, E - 0.6, N + 1.05, H, 9, 0.6)) lamp(s[0], s[1], s[2], 0.06, 0.06, [60, 54, 44]);

  // light switch beside the door
  let sw; { const p = door || { x: 0, z: D / 2, rot: 180 }; const a = p.rot * deg; const lx = door ? -0.8 : 0; const wz = Math.abs(p.z) > D / 2 - 0.6; const px = p.x + Math.cos(a) * lx; const pz = p.z - Math.sin(a) * lx;
    sw = { x: wz ? px : Math.sign(p.x) * E, y: 1.22, z: wz ? Math.sign(p.z) * D / 2 : pz, ry: wz ? (p.z > 0 ? Math.PI : 0) : (p.x > 0 ? -Math.PI / 2 : Math.PI / 2) };
    st.at(sw.x, sw.y, sw.z, () => { st.box(0.125, 0.125, 0.012, 0, -0.0625, 0.006, L.white, { bev: 0.004 }); for (const q of [-0.026, 0.026]) st.at(q, 0, 0.0125, () => st.box(0.044, 0.088, 0.008, 0, -0.044, 0, L.white, { bev: 0.003 }), 0, 0.05); st.box(0.02, 0.0035, 0.002, -0.026, -0.036, 0.0175, surf('#ffb04a', 0.4, 0, MAT.GLOW), { bev: 0 }); }, sw.ry); }

  // ---- props
  const cache = new Map(); const build = (t, size) => { if (!cache.has(t)) cache.set(t, P.buildLibProp(t, size)); return cache.get(t); };
  const props = place.props.map((p) => {
    let { x, z } = p; const type = p.type === 'bookshelf' && /어린이/.test(p.label || '') ? 'bookshelf#kids' : p.type;
    if (p.type === 'door' || p.type === 'whiteboard') { if (Math.abs(z) > D / 2 - 0.4) z = Math.sign(z) * (D / 2 - 0.045); else if (Math.abs(x) > E - 0.4) x = Math.sign(x) * (E - 0.045); }
    return { id: p.id, type, x, z, ry: p.rot * deg, geo: build(type, sizeOf(p.type)) };
  });

  const windows = ww.open.map(o => ({ o: [ww.o[0] - 0.055, o.v0 + 0.05, ww.o[2] - o.u0 - 0.05], e1: [0, 0, -(o.u1 - o.u0 - 0.1)], e2: [0, o.v1 - o.v0 - 0.1, 0], n: ww.n, area: (o.u1 - o.u0 - 0.1) * (o.v1 - o.v0 - 0.1) }));
  // lines[0] = the carpet, lines[1] = its colour (w < 0 marks a colour)
  return { mural, W, D, H, charts, shell, flat, statics: st, props, windows, lamps, sw, lines: [RUG, [0.052, 0.15, 0.062, -1]], panes, solids, floorColor: hex(place.floor), light: LIGHT, warm: true, night: 0.03, dim: 0.22, env: [-1.2, 1.6, 2.6] };
}
