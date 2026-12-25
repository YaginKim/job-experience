// A folding hospital wheelchair, modelled in code at real size (metres) from photos: 24-inch wheels with wire spokes and hand rims,
// aluminium tubes, striped cloth, padded armrests, swing-away footrests, brakes. Origin = the floor under the middle of the seat, facing +Z.
import { MAT, surf } from './geo.js';
import { wdsheet } from './ward-layout.js';
import { pillow } from './cafe-props.js';

const PI = Math.PI; const HALF = PI / 2; const { STEEL, RUBBER, FABRIC, PRINT } = MAT;
export const C = {
  alu: surf('#c6cbce', 0.24, 1, STEEL), chrome: surf('#dde1e3', 0.16, 1, STEEL), dark: surf('#5a5f63', 0.4, 1, STEEL), tyre: surf('#3b3d40', 0.85, 0, RUBBER), black: surf('#1b1c1f', 0.5), pad: surf('#232427', 0.42), grip: surf('#1c1d1f', 0.8, 0, RUBBER), cloth: { c: [0.03, 0.045, 0.1], r: 0.95, m: 0, t: PRINT }, trim: surf('#15161a', 0.9, 0, FABRIC), red: surf('#c8322a', 0.4), blue: surf('#2f5f9a', 0.95, 0, FABRIC),
};
/** Where things sit: half width of the frame, axle of the big wheel, caster, pin of the footrest, brake, handle, armrest. */
export const WC = { hw: 0.23, r: 0.3, axle: [0.285, 0.3, -0.17], caster: [0.235, 0.075, 0.24], foot: [0.212, 0.42, 0.265], brake: [0.255, 0.475, 0.12], grip: [0.23, 0.925, -0.36], arm: [0.238, 0.725, -0.03], seat: 0.49 };

/** Big wheel: origin = the middle of its hub, outer side towards +X. fine = for close-ups. squash = 0 … 1, how flat the tyre is at the foot. */
export function wheel(g, { fine = false, tyre = true, seg = fine ? 72 : 26 } = {}) {
  const side = fine ? 12 : 5; const n = fine ? 32 : 16; g.at(0, 0, 0, () => {
    if (tyre) { g.ring(WC.r - 0.0145, 0.0145, 0, 0, 0, C.tyre, { seg, side }); if (fine) for (let i = 0; i < 72; i++) g.at(0, 0, 0, () => g.box(0.004, 0.0024, 0.016, WC.r - 0.0008, -0.0012, 0, C.tyre, { bev: 0 }), 0, 0, i / 72 * 2 * PI); }
    g.ring(WC.r - 0.036, 0.0095, 0, 0, 0, C.alu, { seg, side }); g.ring(WC.r - 0.047, 0.0075, 0, 0, 0.048, C.chrome, { seg, side }); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + 0.2; const q = WC.r - 0.043; g.rod([Math.cos(a) * q, Math.sin(a) * q, 0.004], [Math.cos(a) * (q - 0.003), Math.sin(a) * (q - 0.003), 0.045], 0.0045, C.alu, { seg: fine ? 10 : 5 }); }
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; const s = i % 2 ? 1 : -1; const b = a + (i % 4 < 2 ? 1 : -1) * 0.62; g.rod([Math.cos(b) * 0.021, Math.sin(b) * 0.021, s * 0.02], [Math.cos(a) * (WC.r - 0.043), Math.sin(a) * (WC.r - 0.043), 0], 0.0011, C.chrome, { seg: fine ? 6 : 3, caps: false }); }
  }, HALF); g.at(-0.032, 0, 0, () => { g.lathe([[0.02, 0], [0.02, 0.008], [0.013, 0.012], [0.013, 0.052], [0.02, 0.056], [0.02, 0.064], [0.011, 0.068], [0.011, 0.078], [0, 0.078]], 0, 0, 0, C.alu, { seg: fine ? 32 : 12 }); }, 0, 0, -HALF);
  if (fine) g.at(0, 0, 0, () => { const q = WC.r - 0.046; g.rod([0, 0, -q], [0, 0, -q + 0.034], 0.0032, C.dark, { seg: 10 }); });
}
/** Hexagonal nut that holds the wheel; origin = its inner face, sticking out along +X. */
export function nut(g) { g.at(0, 0, 0, () => { g.lathe([[0.0145, 0], [0.0145, 0.009], [0.0125, 0.011], [0.006, 0.011], [0.006, 0.002]], 0, 0, 0, C.chrome, { seg: 6 }); g.lathe([[0.017, 0], [0.017, 0.0022], [0, 0.0022]], 0, 0, 0, C.dark, { seg: 24 }); }, 0, 0, -HALF); }
/** Small front wheel with its fork; origin = its axle, stem going up. */
export function caster(g, fine = false) { const n = fine ? 40 : 16; g.at(-0.014, 0, 0, () => { g.lathe([[0.03, 0], [0.066, 0], [0.074, 0.005], [0.075, 0.014], [0.074, 0.023], [0.066, 0.028], [0.03, 0.028]], 0, 0, 0, C.tyre, { seg: n }); g.lathe([[0, 0.001], [0.05, 0.001]].reverse(), 0, 0, 0, C.black, { seg: n }); g.lathe([[0.05, 0.0285], [0, 0.0285]], 0, 0, 0, C.black, { seg: n }); }, 0, 0, -HALF); for (const s of [-1, 1]) g.box(0.004, 0.1, 0.022, s * 0.02, -0.008, 0.004, C.alu, { bev: 0.0015 }); g.box(0.046, 0.008, 0.03, 0, 0.088, 0.004, C.alu, { bev: 0.002 }); g.cyl(0.012, 0.055, 0, 0.094, 0.004, C.black, { seg: fine ? 20 : 8 }); }
/** Swing-away footrest: origin = the pin it hangs on. s = -1 its left, 1 its right side (as seen from the front). up = plate folded up. */
export function footrest(g, s, { up = false, fine = false } = {}) {
  const n = fine ? 14 : 7; g.cyl(0.013, 0.05, 0, -0.045, 0, C.black, { seg: n }); g.tube([[0, 0.0, 0], [0, -0.004, 0.03], [0, -0.05, 0.062], [0, -0.2, 0.1], [0, -0.325, 0.13]], 0.0105, C.alu, { seg: n, steps: fine ? 6 : 3 }); g.at(0, -0.325, 0.13, () => { g.cyl(0.014, 0.03, 0, -0.012, 0, C.black, { seg: n }); g.at(0, 0, 0, () => { g.box(0.155, 0.014, 0.15, -s * 0.085, -0.006, 0.03, C.black, { bev: 0.005 }); for (let i = 0; i < 5; i++) g.box(0.13, 0.002, 0.007, -s * 0.085, 0.008, -0.022 + i * 0.026, C.pad, { bev: 0 }); }, 0, 0, up ? s * -1.45 : 0); }); g.box(0.014, 0.034, 0.012, s * 0.014, -0.05, 0.012, C.red, { bev: 0.003 });
}
/** Seat cushion, striped; origin = the middle of its underside. */
export function cushion(g, fine = false) { pillow(g, 0.42, 0.055, 0.42, 0, 0, 0, C.blue, { e: 0.28, f: 0.5, nu: fine ? 48 : 20, nv: fine ? 16 : 6 }); stripes(g, (u, v) => [(u - 0.5) * 0.37, 0.0535 + 0.0025 * Math.sin(u * PI) * Math.sin(v * PI), (0.5 - v) * 0.37], fine); }
const stripes = (g, fn, fine) => { const b = g.count; const nu = fine ? 16 : 6; const nv = fine ? 12 : 5; g.skin(fn, nu, nv, C.cloth, { two: true }); const R = wdsheet('cloth'); const n = (nu + 1) * (nv + 1); for (let k = b; k < g.count; k++) { const q = (k - b) % n; g.uv[k * 2] = R[0] + (R[2] - R[0]) * (q % (nu + 1)) / nu; g.uv[k * 2 + 1] = R[1] + (R[3] - R[1]) * Math.floor(q / (nu + 1)) / nv; } };
/** Brake lever with its rubber tip: origin = its pivot; on = pressed against the tyre. */
export function brakeLever(g, s, on = false) { g.at(0, 0, 0, () => { g.box(0.006, 0.12, 0.014, s * 0.012, -0.012, 0, C.alu, { bev: 0.002 }); g.at(s * 0.012, 0.1, 0, () => pillow(g, 0.02, 0.05, 0.026, 0, 0, 0, C.red, { e: 0.6, nu: 16, nv: 8 })); }, 0, on ? 0.75 : -0.35); g.box(0.028, 0.02, 0.03, s * 0.012, -0.022, -0.002, C.dark, { bev: 0.003 }); g.rod([s * 0.012, -0.012, on ? -0.095 : -0.075], [s * 0.044, -0.012, on ? -0.105 : -0.085], 0.0065, C.black, { seg: 10 }); }

/**
 * The frame with cloth, armrests, handles, casters. fold = 0 … 1, how far it is pushed together; up = foot plates turned up. Leave parts out for the tasks:
 * skip = any of 'wheels', 'left' / 'right' (one big wheel), 'feet', 'cushion', 'brakes'.
 */
export function wheelchair(g, { fold = 0, fine = false, skip = [], brake = true, up = fold > 0 } = {}) {
  const F = Number(fold); const mix = (a, b) => a + (b - a) * F; const h = mix(WC.hw, 0.105); const seg = fine ? 14 : 6; const st = fine ? 6 : 2; const T = (p, r = 0.0112, c = C.alu) => g.tube(p, r, c, { seg, steps: st }); const no = k => skip.includes(k);
  for (const s of [-1, 1]) {
    const x = s * h; T([[x, 0.15, -0.205], [x, 0.5, -0.225], [x, 0.8, -0.262], [x, 0.9, -0.28], [x, 0.925, -0.31], [x, 0.927, -0.345]]); g.at(x, 0.927, -0.335, () => { g.lathe([[0.0125, 0], [0.0155, 0.006], [0.0155, 0.02], [0.014, 0.05], [0.0155, 0.1], [0.0165, 0.108], [0, 0.11]], 0, 0, 0, C.grip, { seg: fine ? 24 : 10 }); }, 0, -HALF); T([[x, 0.905, -0.335], [x, 0.885, -0.37], [x, 0.875, -0.43]], 0.0042, C.chrome);
    T([[x, 0.47, -0.222], [x, 0.47, 0.17], [x, 0.462, 0.225], [x, 0.41, 0.258], [x, 0.3, 0.262], [x, 0.17, 0.25]]); T([[x, 0.17, -0.206], [x, 0.17, 0.25]]); T([[x, 0.17, 0.12], [x, 0.47, 0.12]], 0.0095); T([[x, 0.3, -0.21], [x, 0.3, 0.12]], 0.0075);
    T([[x + s * 0.008, 0.47, 0.13], [x + s * 0.008, 0.66, 0.13], [x + s * 0.008, 0.7, 0.115], [x + s * 0.008, 0.71, 0.08], [x + s * 0.008, 0.71, -0.23]], 0.0095); pillow(g, 0.052, 0.032, 0.29, x + s * 0.008, 0.712, -0.03, C.pad, { e: 0.35, f: 0.5, nu: fine ? 28 : 14, nv: fine ? 12 : 6 }); g.box(0.004, 0.19, 0.3, x + s * 0.004, 0.49, -0.04, C.black, { bev: 0.0015 });
    g.box(0.012, 0.09, 0.07, x + s * 0.008, 0.26, WC.axle[2], C.dark, { bev: 0.003 }); g.at(x + s * 0.0, WC.caster[1], WC.caster[2], () => caster(g, fine)); if (!no('wheels') && !no(s < 0 ? 'left' : 'right')) g.at(x + s * 0.055, WC.axle[1], WC.axle[2], () => { wheel(g, { fine }); g.at(0.046, 0, 0, () => nut(g)); }, s < 0 ? PI : 0);
    if (!no('brakes')) g.at(x + s * 0.02, WC.brake[1], WC.brake[2], () => brakeLever(g, s, brake)); if (!no('feet')) g.at(x - s * 0.018, WC.foot[1], WC.foot[2], () => footrest(g, s, { up, fine }));
  }
  for (const s of [-1, 1]) T([[-s * h, 0.17, s * 0.012], [0, mix(0.315, 0.36), s * 0.012], [s * h, mix(0.462, 0.55), s * 0.012]], 0.0105); g.at(0, mix(0.315, 0.36), -0.022, () => g.cyl(0.009, 0.044, 0, 0, 0, C.dark, { seg: 10 }), 0, HALF);
  const sag = mix(-0.012, 0.17); stripes(g, (u, v) => { const a = (u - 0.5) * 2; return [a * h, 0.484 + sag * (1 - a * a), 0.2 - v * 0.42]; }, fine); stripes(g, (u, v) => { const a = (u - 0.5) * 2; const y = 0.53 + v * 0.35; return [a * h, y, -0.228 - (y - 0.5) * 0.115 - mix(0.02, 0.05) * (1 - a * a)]; }, fine); g.box(0.004, 0.35, 0.004, 0, 0.53, -0.262, C.trim, { bev: 0 }); if (!fold && !no('cushion')) g.at(0, WC.seat, -0.005, () => cushion(g, fine));
}
