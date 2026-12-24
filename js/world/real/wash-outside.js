// What is seen up the ramp from the car wash: grooved concrete climbing into the daylight, retaining walls, trees and blocks of flats beyond.
import { Geo, MAT, surf, seeded } from './geo.js';
import { RAMP } from './wash.js';

export function buildRamp(W) {
  const g = new Geo(); const r = seeded(41); const X = -W / 2 - 0.02; const big = { max: 9 }; const z0 = RAMP.z0 - 0.5; const z1 = RAMP.z1 + 0.5; const L = 19; const up = 3.0; const wide = z1 - z0; const y = d => up * Math.min(1, d / L);
  const conc = surf('#a3a49e', 0.9); const groove = surf('#7f807b', 0.95); const wall = surf('#b9bab3', 0.88); const green = surf('#3f7f5f', 0.8); const yel = surf('#d9a51f', 0.7);
  g.patch([X, 0, z1], [-1.2, 0, 0], [0, 0, -wide], conc, big); g.patch([X - 1.2, 0, z0], [0, 0, wide], [-L, up, 0], conc, big); g.patch([X - 1.2 - L, up, z0 - 30], [0, 0, wide + 60], [-60, 0, 0], surf('#8b8f8e', 0.95), big);
  for (let i = 0; i < 60; i++) { const d = 0.3 + i * 0.31; if (d > L) break; g.patch([X - 1.2 - d, y(d) + 0.004, z0 + 0.35], [0, 0, wide - 0.7], [-0.05, 0.05 * up / L, 0], groove, big); }
  for (const s of [0, 1]) { const z = s ? z1 : z0; const n = 20; for (let i = 0; i < n; i++) { const a = (L + 1.2) * i / n; const b = (L + 1.2) * (i + 1) / n; const f = s ? -1 : 1; g.at(X - (a + b) / 2, 0, z - f * 0.12, () => g.box(b - a, up + 1.0, 0.24, 0, -0.1, 0, wall, { bev: 0, max: 9 })); const ya = y(Math.max(0, (a + b) / 2 - 1.2)); g.box(b - a, 0.16, 0.012, X - (a + b) / 2, ya + 0.7, z + f * 0.008, i % 2 ? green : yel, { bev: 0, max: 9 }); } g.box(L + 1.4, 0.12, 0.34, X - (L + 1.2) / 2, up + 0.9, z - (s ? -0.12 : 0.12), surf('#c9cac4', 0.85), { bev: 0.02, max: 9 }); }
  g.box(0.3, 1.4, wide + 0.6, X - 0.18, RAMP.top + 0.02, (z0 + z1) / 2, wall, { bev: 0, max: 9 }); // lintel
  const flat = surf('#d8d5cb', 0.85); const pane = surf('#5d7886', 0.12); for (const [x, z, h, w, c] of [[-58, -8, 42, 24, flat], [-66, 22, 50, 26, surf('#cfd6d8', 0.85)], [-74, 3, 36, 20, surf('#d9c8b2', 0.85)]]) g.at(X + x, up, z, () => { g.box(12, h, w, 0, 0, 0, c, { bev: 0, max: 30 }); for (let f = 0; f < h / 2.9 - 1; f++) for (let i = 0; i < w / 3.2; i++) g.box(0.1, 1.6, 2.1, 6.05, 1.2 + f * 2.9, -w / 2 + 1.7 + i * 3.2, pane, { bev: 0, max: 9 }); });
  const leaves = ['#6c9a3c', '#86ad4a', '#5a8a3a'].map(c => ({ ...surf(c, 0.9), t: MAT.WOOD })); const bark = surf('#6a5a48', 0.9);
  for (const [x, z, h] of [[-26, -2, 6], [-28, 9.5, 6.5], [-34, 3.5, 7], [-37, -7, 7.5], [-36, 15, 7]]) { const a = X + x; g.cyl(0.12, h * 0.5, a, up, z, bark, { r1: 0.07, seg: 8 }); for (let i = 0; i < 90; i++) { const s = (0.2 + r() * 0.3) * h / 5; const t = r() * 6.28; const u = r(); const q = Math.sqrt(r()) * h * 0.26 * (1 - (u - 0.42) ** 2 * 1.7); g.lathe([[0, 0], [s * 0.8, s * 0.3], [s, s * 0.8], [s * 0.7, s * 1.4], [0, s * 1.6]], a + Math.cos(t) * q, up + h * 0.36 + u * h * 0.52, z + Math.sin(t) * q, leaves[(r() * 3) | 0], { seg: 9, sharp: false }); } }
  return g;
}
