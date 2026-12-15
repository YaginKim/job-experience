// The desk fan in pieces: base → pole → motor → blades → guard. It faces +Z.
// Base and pole stand on their origin; motor, blades and guard turn around theirs.
import { MAT, surf } from './geo.js';

const white = surf('#eeede8', 0.36); const chrome = surf('#d4d7d9', 0.16, 1, MAT.METAL); const grey = surf('#8f959a', 0.5); const dark = surf('#2e3236', 0.5);
const sky = surf('#8ec4e4', 0.24); const green = surf('#36a35c', 0.4);
export const FAN = { pole: 0.034, mid: 0.325, R: 0.14, button: [-0.03, 0.03, 0.084], screwBase: [0.056, 0.03, 0.05], screwGuard: [0, -0.142, 0.078] };

export function fanBase(g) {
  g.lathe([[0, 0], [0.106, 0], [0.115, 0.005], [0.116, 0.011], [0.108, 0.018], [0.07, 0.027], [0.036, 0.033], [0.026, 0.04], [0.024, 0.056], [0.0155, 0.058]], 0, 0, 0, white, { sharp: false, seg: 40 });
  g.lathe([[0.0155, 0.058], [0.0155, 0.034], [0, 0.034]], 0, 0, 0, dark, { seg: 20 });
  g.box(0.1, 0.011, 0.034, 0, 0.014, 0.084, grey, { bev: 0.004 });
  g.cyl(0.0105, 0.006, FAN.button[0], 0.024, FAN.button[2], green, { seg: 20 }); for (const x of [0.0, 0.026]) g.cyl(0.008, 0.004, x, 0.024, 0.084, white, { seg: 16 });
  g.cyl(0.011, 0.007, FAN.screwBase[0], 0.0235, FAN.screwBase[2], white, { seg: 16 });
}
export function fanPole(g) {
  g.cyl(0.0135, 0.262, 0, 0, 0, white, { seg: 20 }); g.cyl(0.0155, 0.02, 0, 0.21, 0, grey, { seg: 20 });
}
export function fanMotor(g) {
  g.cyl(0.02, 0.06, 0, -0.085, -0.016, white, { seg: 20 });
  g.at(0, 0, -0.085, () => {
    g.lathe([[0, 0], [0.026, 0.002], [0.043, 0.014], [0.051, 0.04], [0.052, 0.07], [0.044, 0.094], [0.02, 0.101], [0, 0.101]], 0, 0, 0, white, { sharp: false, seg: 32 }); g.cyl(0.004, 0.05, 0, 0.1, 0, chrome, { seg: 10 });
    g.lathe([[0.0523, 0.052], [0.0545, 0.054], [0.0545, 0.06], [0.0523, 0.062]], 0, 0, 0, grey, { seg: 32 });
  }, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) g.box(0.044 - Math.abs(i - 2) * 0.008, 0.0024, 0.002, 0, -0.0165 + i * 0.008, -0.0845, dark, { bev: 0 });
}
export function fanBlades(g, c = sky) {
  for (let k = 0; k < 5; k++) { // swept, twisted petals
    const a0 = k / 5 * Math.PI * 2;
    g.skin((u, v) => { const r = 0.017 + 0.107 * u; const w = 0.013 + 0.034 * Math.sin(Math.PI * Math.min(0.97, 0.08 + 0.86 * u)); const t = (v - 0.5) * 2; const a = a0 - t * w / Math.max(r, 0.028) + 0.4 * u; return [Math.cos(a) * r, Math.sin(a) * r, 0.046 + t * w * (0.62 - 0.26 * u) + 0.004 * (1 - t * t)]; }, 9, 6, c, { two: true });
  }
  g.at(0, 0, 0.024, () => g.lathe([[0, 0], [0.027, 0], [0.028, 0.026], [0.023, 0.04], [0.012, 0.046], [0, 0.047]], 0, 0, 0, c, { sharp: false, seg: 24 }), 0, Math.PI / 2);
}
export function fanGuard(g, { fine = true } = {}) {
  const R = FAN.R; const N = fine ? 36 : 22; const B = fine ? 24 : 14; const side = fine ? 8 : 5;
  g.ring(R, 0.0034, 0, 0, 0.07, chrome, { seg: 48, side }); g.ring(R, 0.0026, 0, 0, 0.018, chrome, { seg: 48, side }); g.ring(R * 0.64, 0.0014, 0, 0, 0.094, chrome, { seg: 36, side: 5 }); g.ring(0.058, 0.0024, 0, 0, 0.006, chrome, { seg: 28, side: 5 });
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; const c = Math.cos(a); const s = Math.sin(a); g.tube([[c * R, s * R, 0.07], [c * R * 0.82, s * R * 0.82, 0.087], [c * 0.06, s * 0.06, 0.099], [c * 0.03, s * 0.03, 0.1]], 0.0011, chrome, { seg: 4, steps: fine ? 2 : 1 }); }
  for (let i = 0; i < B; i++) { const a = (i + 0.5) / B * Math.PI * 2; const c = Math.cos(a); const s = Math.sin(a); g.tube([[c * R, s * R, 0.07], [c * R, s * R, 0.018], [c * 0.1, s * 0.1, 0.006], [c * 0.058, s * 0.058, 0.006]], 0.0011, chrome, { seg: 4, steps: 1 }); }
  g.at(0, 0, 0.096, () => g.lathe([[0, 0], [0.036, 0], [0.037, 0.005], [0.03, 0.009], [0, 0.0105]], 0, 0, 0, sky, { sharp: false, seg: 28 }), 0, Math.PI / 2);
  g.box(0.026, 0.02, 0.056, 0, -R - 0.013, 0.046, grey, { bev: 0.004 });
}
