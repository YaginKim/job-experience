// The school grounds seen through the glass wall of 포딩 카페: terrace, lawn, sandy playground, the school and its trees.
import { Geo, MAT, surf, seeded } from './geo.js';

export function buildCampus(W, D) {
  const g = new Geo(); const r = seeded(52); const y0 = -0.16; const X = -W / 2; const far = { max: 12 }; const big = { max: 9 };
  const lawn = surf('#6f8a41', 0.95); const path = surf('#c9bba3', 0.9); const sand = surf('#cdb083', 0.95); const deck = surf('#a98560', 0.8); const line = surf('#f0ebdc', 0.8);
  g.patch([-95, y0 - 0.02, 90], [95 + X, 0, 0], [0, 0, -180], lawn, big); g.patch([X, y0 - 0.02, -D / 2], [90, 0, 0], [0, 0, -70], lawn, big);
  for (let i = 0; i < 18; i++) g.box(0.155, 0.04, D + 3, X - 0.14 - i * 0.16, y0 + 0.06, 0, deck, { bev: 0.004, max: 4 }); // timber terrace
  g.patch([X - 6.2, y0, 60], [2.1, 0, 0], [0, 0, -110], path, big); g.patch([X - 40, y0 - 0.005, 34], [31, 0, 0], [0, 0, -50], sand, big); for (const [a, b, w, d] of [[-38, 30, 0.14, 42], [-12, 30, 0.14, 42], [-38, 30, 26, 0.14], [-38, -11.9, 26, 0.14], [-38, 9, 26, 0.14]]) g.patch([X + a, y0 + 0.004, b], [w, 0, 0], [0, 0, -d], line, big);
  const goal = (z) => { const s = surf('#f4f2ea', 0.5); for (const a of [-2.4, 2.4]) g.cyl(0.06, 2.2, X - 25 + a, y0, z, s, { seg: 8 }); g.at(X - 25 - 2.4, y0 + 2.2, z, () => g.cyl(0.06, 4.8, 0, 0, 0, s, { seg: 8 }), 0, 0, -Math.PI / 2); }; goal(-11.5); goal(29.5);
  // the school: four floors of classrooms, a brick stairwell in the middle
  const wall = surf('#eadfc8', 0.8); const brick = surf('#b0694a', 0.85); const pane = surf('#51636d', 0.15); const band = surf('#d3c3a4', 0.8);
  const school = (x, z, L, floors, ry) => g.at(x, y0, z, () => { const h = floors * 3.4 + 0.8; g.box(L, h, 10, 0, 0, 0, wall, { bev: 0.02, max: 12 }); g.box(L + 0.5, 0.35, 10.5, 0, h, 0, band, { bev: 0.02, max: 12 }); g.box(5.2, h + 2.2, 10.8, 0, 0, 0.2, brick, { bev: 0.02, max: 12 }); for (let f = 0; f < floors; f++) g.box(1.9, 2.0, 0.05, 0, 1 + f * 3.4, 5.62, pane, { bev: 0, max: 9 });
    const n = Math.floor((L / 2 - 3) / 3.1); for (const s of [-1, 1]) for (let i = 0; i < n; i++) for (let f = 0; f < floors; f++) { const a = s * (4.5 + i * 3.1); g.box(2.5, 1.75, 0.05, a, 1.15 + f * 3.4, 5.01, pane, { bev: 0, max: 9 }); g.box(0.08, 1.75, 0.07, a, 1.15 + f * 3.4, 5.02, wall, { bev: 0, max: 9 }); g.box(2.7, 0.1, 0.2, a, 1.02 + f * 3.4, 5.08, band, { bev: 0, max: 9 }); } }, ry);
  school(X - 52, -22, 58, 4, 1.25); school(X - 30, -52, 34, 3, 0.35); const pole = surf('#e8e6df', 0.4); for (const k of [0, 1, 2]) g.cyl(0.06, 8.5 - (k % 2) * 0.8, X - 40 + k * 1.4, y0, -13 - k * 0.5, pole, { seg: 8 });
  const L1 = { ...surf('#5f7a33', 0.9), t: MAT.WOOD }; const L2 = { ...surf('#7f9440', 0.9), t: MAT.WOOD }; const L3 = { ...surf('#a9a04a', 0.9), t: MAT.WOOD };
  const tree = (x, z, h, k) => { const a = X + x; g.cyl(0.1 + h * 0.012, h * 0.5, a, y0, z, surf('#5a4836', 0.9), { r1: 0.07, seg: 8 }); for (let i = 0; i < 96; i++) { const s = (0.2 + r() * 0.32) * h / 5; const t = r() * 6.28; const u = r(); const q = Math.sqrt(r()) * h * 0.27 * (1 - (u - 0.4) ** 2 * 1.6); g.lathe([[0, 0], [s * 0.8, s * 0.3], [s, s * 0.8], [s * 0.7, s * 1.4], [0, s * 1.6]], a + Math.cos(t) * q, y0 + h * 0.36 + u * h * 0.5, z + Math.sin(t) * q, [L1, L1, L2, k ? L3 : L2][(r() * 4) | 0], { seg: 11, sharp: false }); } };
  for (const [x, z, h, k] of [[-7.4, -6.2, 4.6, 0], [-8.6, 8.8, 5.2, 1], [-7.8, -12, 5.4, 1], [-9.2, 17, 5.8, 0], [-42, 5, 7.5, 0], [-43, 14, 8.2, 1], [-42, 23, 7.2, 0], [-41, -4, 7.8, 0], [-43, 33, 8, 0], [-22, -19, 6.2, 1], [-14, -21, 5.4, 0]]) tree(x, z, h, k);
  for (let i = 0; i < 40; i++) { const z = -18 + i * 1.02; if (z > 0.4 && z < 3) continue; const s = 0.34 + r() * 0.16; g.lathe([[0, 0], [s, s * 0.35], [s * 1.1, s], [s * 0.8, s * 1.6], [0, s * 1.85]], X - 7 + r() * 0.25, y0, z, r() > 0.7 ? L2 : L1, { seg: 9, sharp: false }); }
  // a table and two stools on the terrace
  const t = surf('#e9e2d2', 0.5); for (const [a, b] of [[-1.7, -2.2], [-1.6, 2.9]]) { g.cyl(0.36, 0.03, X + a, y0 + 0.8, b, t, { seg: 28 }); g.cyl(0.03, 0.72, X + a, y0 + 0.09, b, t, { seg: 12 }); g.cyl(0.2, 0.02, X + a, y0 + 0.1, b, t, { seg: 20 }); for (const s of [-1, 1]) { g.cyl(0.17, 0.04, X + a + s * 0.1, y0 + 0.52, b + s * 0.62, deck, { seg: 20 }); for (let i = 0; i < 4; i++) g.rod([X + a + s * 0.1, y0 + 0.53, b + s * 0.62], [X + a + s * 0.1 + Math.cos(i * 1.57 + 0.8) * 0.17, y0 + 0.1, b + s * 0.62 + Math.sin(i * 1.57 + 0.8) * 0.17], 0.014, deck, { seg: 6 }); } }
  return g;
}
