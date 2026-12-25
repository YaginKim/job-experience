// What lies around the glasshouse: rice and vegetable fields, plastic tunnels, a farmhouse, a line of trees and the hills behind.
import { Geo, MAT, surf, seeded } from './geo.js';

export function buildField(W, D) {
  const g = new Geo(); const r = seeded(41); const y0 = -0.12; const big = { max: 9 }; const b = { bev: 0.02, max: 12 }; const X = -W / 2; const Z = -D / 2;
  const grass = surf('#7d9c4c', 0.95); const soil = surf('#8a6a4a', 0.95); const path = surf('#c9bfa6', 0.95); const rice = surf('#8fb04a', 0.95, 0, MAT.WOOD); const bed = surf('#5f8f3c', 0.95, 0, MAT.WOOD);
  g.patch([-150, y0 - 0.04, 150], [300, 0, 0], [0, 0, -300], grass, big); g.patch([X - 4.2, y0, 90], [2.6, 0, 0], [0, 0, -180], path, big); g.patch([-90, y0 + 0.002, Z - 2.0], [180, 0, 0], [0, 0, -2.4], path, big);
  // vegetable rows close by
  for (let i = 0; i < 17; i++) { const z = Z - 5.6 - i * 1.25; g.patch([-46, y0 + 0.004, z + 0.55], [92, 0, 0], [0, 0, -1.1], soil, big); g.skin((u, v) => { const x = 46 - u * 92; const a = (v - 0.5) * 2; return [x, y0 + (0.3 + 0.07 * Math.sin(x * 5 + i) + 0.05 * Math.sin(x * 13.7)) * Math.sqrt(Math.max(0, 1 - a * a)), z + a * 0.34]; }, 230, 5, i % 5 === 3 ? surf('#6f4a58', 0.9, 0, MAT.WOOD) : bed, { two: false }); }
  for (let i = 0; i < 9; i++) { const x = X - 7.2 - i * 1.5; g.patch([x - 0.65, y0 + 0.004, 40], [1.3, 0, 0], [0, 0, -72], soil, big); g.skin((u, v) => { const z = -32 + u * 72; const a = (v - 0.5) * 2; return [x + a * 0.4, y0 + (0.42 + 0.09 * Math.sin(z * 4.3 + i) + 0.05 * Math.sin(z * 11)) * Math.sqrt(Math.max(0, 1 - a * a)), z]; }, 190, 5, bed); }
  // paddies farther off, with their banks
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { g.patch([-78 + i * 27, y0 + 0.02, Z - 32 - j * 19], [25, 0, 0], [0, 0, -17], (i + j) % 3 === 1 ? surf('#a7bd58', 0.95, 0, MAT.WOOD) : rice, big); }
  for (let j = 0; j < 5; j++) g.patch([X - 59, y0 + 0.02, 44 - j * 21], [34, 0, 0], [0, 0, -19], rice, big);
  // plastic tunnels
  const film = surf('#dfe7e6', 0.35); const hoop = surf('#b9c2c4', 0.5); const tunnel = (x, z, l, ry) => g.at(x, y0, z, () => { g.skin((u, v) => { const a = u * Math.PI; return [Math.cos(a) * 3.1, Math.sin(a) ** 0.72 * 2.7, l / 2 - v * l]; }, 18, 16, film, { two: true }); for (let i = 0; i <= l / 2; i++) g.skin((u, v) => { const a = u * Math.PI; return [Math.cos(a) * 3.13, Math.sin(a) ** 0.72 * 2.73, l / 2 - i * 2 - v * 0.09]; }, 16, 1, hoop, { two: true }); for (const s of [-1, 1]) { g.skin((u, v) => { const a = u * Math.PI; return [Math.cos(a) * 3.1 * v, Math.sin(a) ** 0.72 * 2.7 * v, s * l / 2]; }, 18, 2, film, { two: true }); g.box(1.5, 2, 0.06, 0, 0, s * (l / 2 + 0.02), hoop, b); } }, ry);
  for (let i = 0; i < 4; i++) tunnel(-30 + i * 7.6, Z - 41, 26, 0.04); for (let i = 0; i < 3; i++) tunnel(X - 34, -14 + i * 8, 24, Math.PI / 2 + 0.05);
  // farmhouse and shed
  const wall = surf('#efe9dc', 0.85); const roof = surf('#3f5f8a', 0.55); const brick = surf('#b2694a', 0.85); const glass = surf('#5d7886', 0.12); const house = (x, z, w, d, h, ry, rf) => g.at(x, y0, z, () => { g.box(w, h, d, 0, 0, 0, wall, b); g.box(w + 0.1, 0.5, d + 0.1, 0, 0, 0, brick, b); for (const s of [-1, 1]) g.at(0, h - 0.1, 0, () => g.at(0, d * 0.27, 0, () => g.box(w + 1, 0.16, d * 0.66, 0, -0.1, s * d * 0.3, rf, b), 0, s * 0.52)); for (let i = 0; i < 3; i++) g.box(1.3, 1.1, 0.08, -w / 2 + 1.6 + i * (w - 3.2) / 2, 1.1, d / 2 + 0.03, glass, { bev: 0 }); }, ry);
  house(17, Z - 38, 11, 7, 3.1, -0.3, roof); house(29, Z - 45, 8, 6, 2.9, -0.15, surf('#a5523c', 0.6)); house(X - 30, 30, 10, 7, 3, 1.4, roof);
  // trees and poles
  const L = ['#5f8f3a', '#7aa248', '#4c7a32', '#c78a2e'].map(c => ({ ...surf(c, 0.9), t: MAT.WOOD })); const bark = surf('#6a5a48', 0.9);
  const tree = (x, z, h, c) => { g.cyl(0.06 + h * 0.014, h * 0.45, x, y0, z, bark, { r1: 0.07, seg: 7 }); for (let i = 0; i < 40; i++) { const s = (0.3 + r() * 0.35) * h / 5; const t = r() * 6.28; const u = r(); const q = Math.sqrt(r()) * h * 0.27 * (1 - (u - 0.4) ** 2 * 1.7); g.lathe([[0, 0], [s * 0.8, s * 0.3], [s, s * 0.8], [s * 0.7, s * 1.4], [0, s * 1.6]], x + Math.cos(t) * q, y0 + h * 0.32 + u * h * 0.52, z + Math.sin(t) * q, L[c ?? (r() * 3) | 0], { seg: 8, sharp: false }); } };
  for (const [x, z, h, c] of [[X - 5.6, 7.5, 4.6], [X - 5.4, -9, 4.2], [11, Z - 31, 5.5, 3], [22, Z - 33, 6], [-3, Z - 30, 5], [-16, Z - 31, 5.6], [38, Z - 38, 7], [X - 23, 12, 5.5], [X - 24, -4, 5, 3], [X - 22, 26, 6.2]]) tree(x, z, h, c); for (let i = 0; i < 26; i++) tree(-90 + i * 7.4 + r() * 3, Z - 112 - r() * 6, 7 + r() * 4);
  const pole = surf('#a9aca8', 0.8); for (let i = 0; i < 6; i++) { const x = -60 + i * 24; g.cyl(0.13, 8, x, y0, Z - 28.6, pole, { r1: 0.09, seg: 8 }); g.box(1.6, 0.1, 0.1, x, 7.2, Z - 28.6, pole, b); } for (const s of [-0.7, 0.7]) for (let i = 0; i < 5; i++) { const x = -60 + i * 24; g.tube([[x + s * 0, 7.3, Z - 28.6 + s * 0.1], [x + 12, 6.7, Z - 28.6 + s * 0.1], [x + 24, 7.3, Z - 28.6 + s * 0.1]], 0.014, surf('#2a2c2e', 0.6), { seg: 4, steps: 6 }); }
  // hills in three rows, bluer with distance
  const hill = (rad, h, c, ph, a0, a1) => g.skin((u, v) => { const a = a0 + (a1 - a0) * u; const q = h * (0.55 + 0.25 * Math.sin(a * 5 + ph) + 0.14 * Math.sin(a * 11.3 + ph * 2) + 0.07 * Math.sin(a * 27 + ph)); return [Math.sin(a) * -rad * (1 - v * 0.0), y0 - 1 + q * v, -Math.cos(a) * rad]; }, 110, 3, surf(c, 1), { two: true });
  hill(135, 17, '#5c7f4c', 1.2, -1.9, 2.4); hill(142, 30, '#6f8f78', 2.9, -1.9, 2.4); hill(148, 44, '#8fa9ac', 0.4, -1.9, 2.4);
  return g;
}
