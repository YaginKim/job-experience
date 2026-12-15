// What you see through the windows: the yard, the neighbours and a hedge. Hills and sky are in the sky shader.
import { Geo, MAT, surf, seeded } from './geo.js';

export function buildOutside(W, D) {
  const g = new Geo(); const r = seeded(31); const y0 = -0.15; const asphalt = surf('#55575a', 0.9); const paving = surf('#a39d92', 0.9); const line = surf('#d9d8d0', 0.8); const far = { max: 12 };
  g.patch([-90, y0, 70], [90 - W / 2, 0, 0], [0, 0, -140], asphalt, { max: 9 }); g.patch([-W / 2, y0, -D / 2], [90, 0, 0], [0, 0, -60], asphalt, { max: 9 });
  g.patch([-W / 2 - 2.6, y0 + 0.01, 30], [2.6, 0, 0], [0, 0, -60], paving, { max: 9 }); g.box(0.16, 0.13, 60, -W / 2 - 2.65, y0, 0, surf('#b5b1a6', 0.9), far);
  for (let i = 0; i < 9; i++) g.patch([-W / 2 - 9, y0 + 0.012, -11 + i * 2.6], [5, 0, 0], [0, 0, -0.11], line, { max: 9 }); g.patch([-W / 2 - 4, y0 + 0.012, 10], [0.11, 0, 0], [0, 0, -21.1], line, { max: 9 });
  const house = (x, z, w, d, h, wall, roof) => { // low factory with a ribbed pitched roof
    g.box(w, h, d, x, y0, z, surf(wall, 0.7), { max: 12, bev: 0.02 }); const rf = surf(roof, 0.5);
    for (const s of [-1, 1]) for (let i = 0; i < d / 0.6; i++) g.at(x, y0 + h + d * 0 + 0.0, z - d / 2 + 0.3 + i * 0.6, () => g.at(s * w / 4, w * 0.055, 0, () => { g.box(w / 2 + 0.4, 0.06, 0.6, 0, 0, 0, rf, { bev: 0, max: 12 }); g.box(w / 2 + 0.4, 0.06, 0.06, 0, 0.05, 0.27, rf, { bev: 0, max: 12 }); }, 0, 0, -s * 0.21));
    for (let i = 0; i < d / 3; i++) for (const s of [-1, 1]) g.box(0.06, 1.0, 1.3, x + s * (w / 2 + 0.01), y0 + 1.4, z - d / 2 + 1.5 + i * 3, surf('#3f4b52', 0.2), { bev: 0 });
  };
  house(-W / 2 - 24, -10, 9, 22, 3.6, '#d9a53a', '#4f8a68'); house(-W / 2 - 29, 17, 10, 18, 4.2, '#cfd0cb', '#5d6f7f'); house(3, -D / 2 - 18, 24, 9, 3.4, '#c9c4b4', '#7a4a3c');
  const leaf = { ...surf('#59662f', 0.9), t: MAT.WOOD }; const leaf2 = { ...surf('#6d6a2e', 0.9), t: MAT.WOOD };
  for (let i = 0; i < 46; i++) { const z = -26 + i * 1.15; const s = 0.42 + r() * 0.22; const x = -W / 2 - 14.5 + r() * 0.5; g.lathe([[0, 0], [s, s * 0.35], [s * 1.12, s], [s * 0.8, s * 1.7], [0, s * 2]], x, y0, z, r() > 0.75 ? leaf2 : leaf, { seg: 9, sharp: false }); }
  for (const [x, z, h] of [[-16, -5.5, 4.6], [-17, 2.5, 5.2], [-15.6, 9, 4.2], [-18, 14, 5.6], [-19, -14, 5.5]]) { const X = x - W / 2; g.cyl(0.09, h * 0.5, X, y0, z, surf('#4d3f31', 0.9), { r1: 0.06, seg: 8 }); for (let k = 0; k < 70; k++) { const s = 0.2 + r() * 0.34; const a = r() * 6.28; const q = Math.sqrt(r()) * 1.15; g.lathe([[0, 0], [s * 0.8, s * 0.3], [s, s * 0.8], [s * 0.7, s * 1.4], [0, s * 1.6]], X + Math.cos(a) * q, y0 + h * 0.38 + r() * h * 0.5, z + Math.sin(a) * q, r() > 0.7 ? leaf2 : leaf, { seg: 12, sharp: false }); } }
  for (const z of [-16, 22]) { g.cyl(0.09, 7, -W / 2 - 12, y0, z, surf('#8b8f90', 0.6), { seg: 8 }); g.box(1.2, 0.08, 0.2, -W / 2 - 11.5, y0 + 6.9, z, surf('#8b8f90', 0.6)); }
  return g;
}
