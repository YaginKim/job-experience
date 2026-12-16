// The school yard seen from the cafeteria's windows on a bright morning: path, lawn, young trees, the gym and the hills.
import { Geo, MAT, surf, seeded } from './geo.js';

export function buildYard(W, D) {
  const g = new Geo(); const r = seeded(77); const y0 = -0.35; const X = -W / 2; const big = { max: 9 }; const b = { bev: 0.02, max: 12 };
  const lawn = surf('#6f9a48', 0.95); const path = surf('#cfcabd', 0.9); const curb = surf('#dcdad2', 0.8); const asph = surf('#8b8f90', 0.95);
  g.patch([-110, y0 - 0.03, 110], [110 + X, 0, 0], [0, 0, -220], lawn, big);
  g.patch([X - 4.4, y0, 80], [2.6, 0, 0], [0, 0, -160], path, big); for (const a of [-4.5, -1.75]) g.box(0.14, 0.1, 150, X + a, y0 - 0.02, 0, curb, { bev: 0.01, max: 8 }); g.patch([X - 26, y0 + 0.002, 60], [9, 0, 0], [0, 0, -120], asph, big);
  // the gym: pale walls, a blue roof, a band of windows
  const wall = surf('#e6e4da', 0.8); const roof = surf('#4f7ea3', 0.5); const pane = surf('#5d7886', 0.12); const brick = surf('#b87a5c', 0.85);
  g.at(X - 44, y0, -12, () => { g.box(40, 8.5, 18, 0, 0, 0, wall, b); g.box(40.4, 1.9, 18.4, 0, 0, 0, brick, b); g.skin((u, v) => { const a = (u - 0.5) * 2.2; return [(0.5 - v) * 42, 8.4 + 3.2 * Math.cos(a) - 1.5, Math.sin(a) * 10.6]; }, 18, 4, roof, { two: true }); for (let i = 0; i < 11; i++) g.box(2.6, 1.9, 0.1, -17.5 + i * 3.5, 5.4, 9.02, pane, { bev: 0, max: 9 }); g.box(5, 3, 0.1, 6, 0, 9.22, pane, { bev: 0, max: 9 }); }, 1.35);
  // classrooms farther off
  g.at(X - 62, y0, 40, () => { g.box(50, 14.5, 10, 0, 0, 0, wall, b); g.box(50.6, 0.4, 10.6, 0, 14.5, 0, surf('#c9cfd0', 0.7), b); for (let f = 0; f < 4; f++) for (let i = 0; i < 14; i++) g.box(2.5, 1.8, 0.08, -23 + i * 3.5, 1.2 + f * 3.4, 5.02, pane, { bev: 0, max: 9 }); g.box(5, 16.5, 11, 4, 0, 0.2, brick, b); }, 1.75);
  const L = ['#6c9a3c', '#86ad4a', '#5a8a3a'].map(c => ({ ...surf(c, 0.9), t: MAT.WOOD })); const bark = surf('#6a5a48', 0.9);
  const tree = (x, z, h) => { const a = X + x; g.cyl(0.07 + h * 0.011, h * 0.48, a, y0, z, bark, { r1: 0.06, seg: 8 }); for (let i = 0; i < 84; i++) { const s = (0.2 + r() * 0.3) * h / 5; const t = r() * 6.28; const u = r(); const q = Math.sqrt(r()) * h * 0.24 * (1 - (u - 0.42) ** 2 * 1.7); g.lathe([[0, 0], [s * 0.8, s * 0.3], [s, s * 0.8], [s * 0.7, s * 1.4], [0, s * 1.6]], a + Math.cos(t) * q, y0 + h * 0.36 + u * h * 0.52, z + Math.sin(t) * q, L[(r() * 3) | 0], { seg: 10, sharp: false }); } };
  for (const [x, z, h] of [[-6.6, -9.5, 5], [-7, -3.8, 4.6], [-6.8, 2.2, 5.2], [-7.1, 8.4, 4.8], [-6.7, 14.5, 5.3], [-16, -16, 6.4], [-15.5, -1, 6], [-16.2, 12, 6.6], [-15.8, 24, 6.2], [-30, 22, 7.4], [-31, 30, 7]]) tree(x, z, h);
  for (let i = 0; i < 46; i++) { const z = -24 + i * 1.02; const s = 0.3 + r() * 0.13; g.lathe([[0, 0], [s, s * 0.35], [s * 1.1, s], [s * 0.8, s * 1.55], [0, s * 1.75]], X - 5.3 + r() * 0.2, y0, z, L[r() > 0.7 ? 1 : 2], { seg: 9, sharp: false }); }
  const wood = surf('#a9825c', 0.8); const leg = surf('#4e565b', 0.6); for (const z of [-6.6, 0.0, 5.4]) g.at(X - 5.0 + 0.25, y0, z, () => { for (let i = 0; i < 3; i++) g.box(0.1, 0.035, 1.6, -0.12 + i * 0.12, 0.43, 0, wood, { bev: 0.004, max: 2 }); for (const s of [-0.6, 0.6]) g.box(0.4, 0.42, 0.05, 0, 0, s, leg, { bev: 0.004 }); });
  const pole = surf('#e8e9e8', 0.35); for (const z of [-13, 10]) { g.cyl(0.055, 4.4, X - 8.6, y0, z, pole, { seg: 10 }); g.box(0.6, 0.07, 0.22, X - 8.35, y0 + 4.36, z, pole, { bev: 0.01 }); }
  return g;
}
