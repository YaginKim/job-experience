// Cloth that really folds: sheets of small squares that bend round a line, worked out anew for every picture while the student pulls.
import { Geo } from '../../../world/real/geo.js';

const soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/**
 * One bend. line through p = [x, z]; what lies on the side of n = [nx, nz] is turned up and over by `turn` (0 … π) with radius R.
 * R must be more than the height of what is bent. sel(x0, z0) = false leaves a part of the cloth out (by its place on the flat garment).
 */
function bend(q, { p, n, turn, R }) {
  const s = (q[0] - p[0]) * n[0] + (q[2] - p[1]) * n[1]; if (s <= 0 || turn <= 0) return; const a = Math.min(turn, s / R); const rest = s - R * a; const c = Math.cos(a); const d = Math.sin(a); const along = R * d + rest * c - q[1] * d; const up = R * (1 - c) + rest * d + q[1] * c; q[0] += n[0] * (along - s); q[2] += n[1] * (along - s); q[1] = up;
}

/** sheets = [{ fn(u, v) → [x, z] or [x, y, z], nu, nv, s, back, edge }] lying flat; s and back = surfaces. th = thickness. */
export class Cloth {
  constructor(st, sheets, { parent, at = [0, 0, 0], rot = [0, 0, 0], th = 0.005, wrinkle = 0.0016 } = {}) {
    this.folds = []; this.bulge = null; /* (x, z) → how much higher the cloth lies there */ this.th = th; this.wr = wrinkle; const g = new Geo(); this.sheets = sheets.map((sh) => {
      const { fn, nu, nv, s, back = s } = sh; const n = (nu + 1) * (nv + 1); const base = g.count; const rest = new Float32Array(n * 3); const thick = new Float32Array(n);
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i; const u = i / nu; const v = j / nv; const p = fn(u, v); const [x, y, z] = p.length > 2 ? p : [p[0], 0, p[1]]; rest.set([x, y, z], k * 3); const e = Math.min(u, 1 - u, v, 1 - v); thick[k] = soft(-0.01, 0.05, e); }
      for (const side of [s, back]) for (let k = 0; k < n; k++) g.vert(0, 0, 0, 0, 1, 0, side.uv ? side.uv(rest[k * 3], rest[k * 3 + 2])[0] : rest[k * 3] * 0.3, side.uv ? side.uv(rest[k * 3], rest[k * 3 + 2])[1] : rest[k * 3 + 2] * 0.3, side);
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i; const b = a + nu + 1; g.idx.push(a, a + 1, b + 1, a, b + 1, b); g.idx.push(a + n, b + n + 1, a + n + 1, a + n, b + n, b + n + 1); }
      return { nu, nv, n, base, rest, thick, mid: new Float32Array(n * 3), flip: 1 };
    }); // which way the sheet faces: found once from its first square
    for (const s of this.sheets) { const w = s.nu + 1; const r = s.rest; const m = (s.nv >> 1) * w + (s.nu >> 1); const a = [r[(m + 1) * 3] - r[m * 3], r[(m + 1) * 3 + 2] - r[m * 3 + 2]]; const b = [r[(m + w) * 3] - r[m * 3], r[(m + w) * 3 + 2] - r[m * 3 + 2]]; s.flip = a[1] * b[0] - a[0] * b[1] > 0 ? 1 : -1; if (s.flip < 0) for (let k = 0; k < g.idx.length; k += 3) if (g.idx[k] >= s.base && g.idx[k] < s.base + s.n * 2) [g.idx[k + 1], g.idx[k + 2]] = [g.idx[k + 2], g.idx[k + 1]]; }
    this.mesh = st.view.mesh(g, { parent, at, rot }); this.update();
  }

  /** Adds a bend and returns it; change its `turn` and call update(). */
  fold(o) { const f = { turn: 0, R: 0.008, ...o }; this.folds.push(f); return f; }

  update() {
    const P = this.mesh.geometry.attributes.position; const N = this.mesh.geometry.attributes.normal; const q = [0, 0, 0]; const lift = this.th * 0.5;
    for (const s of this.sheets) {
      const { rest, mid, nu, nv, n, base, thick } = s; const w = nu + 1;
      for (let k = 0; k < n; k++) { const x = rest[k * 3]; const y = rest[k * 3 + 1]; const z = rest[k * 3 + 2]; q[0] = x; q[1] = y + this.wr * (1.3 + Math.sin(x * 38 + z * 9) * Math.sin(z * 27 - x * 6) + 0.6 * Math.sin(x * 71 + 2) * Math.sin(z * 52)) * thick[k] + (this.bulge ? this.bulge(x, z) : 0); q[2] = z; for (const f of this.folds) if (f.turn > 0 && (!f.sel || f.sel(x, z))) bend(q, f); mid.set(q, k * 3); }
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const k = j * w + i; const a = (i < nu ? k + 1 : k) * 3; const b = (i ? k - 1 : k) * 3; const c = (j < nv ? k + w : k) * 3; const d = (j ? k - w : k) * 3; const t = [mid[a] - mid[b], mid[a + 1] - mid[b + 1], mid[a + 2] - mid[b + 2]]; const u = [mid[c] - mid[d], mid[c + 1] - mid[d + 1], mid[c + 2] - mid[d + 2]];
        let nx = (t[1] * u[2] - t[2] * u[1]) * s.flip; let ny = (t[2] * u[0] - t[0] * u[2]) * s.flip; let nz = (t[0] * u[1] - t[1] * u[0]) * s.flip; const l = Math.hypot(nx, ny, nz); if (l > 1e-12) { nx /= l; ny /= l; nz /= l; } else { nx = 0; ny = 1; nz = 0; }
        const h = this.th * 0.5 * thick[k]; const e = k * 3; P.setXYZ(base + k, mid[e] + nx * h, mid[e + 1] + ny * h + lift, mid[e + 2] + nz * h); P.setXYZ(base + n + k, mid[e] - nx * h, mid[e + 1] - ny * h + lift, mid[e + 2] - nz * h); N.setXYZ(base + k, nx, ny, nz); N.setXYZ(base + n + k, -nx, -ny, -nz);
      }
    }
    P.needsUpdate = N.needsUpdate = true;
  }
}

const mix = (a, b, t) => a + (b - a) * t;
/** The outline of a top laid flat, hem towards +Z, neck towards -Z: body and two sleeves as sheets. sleeve = 'short' | 'long'; cuff = [[x, z], [x, z]]: where the sleeve ends (under side, upper side), to lay it down beside the body. */
export function topSheets(s, { back = s, sleeve = 'short', len = 0.66, half = 0.235, fine = 1, cuff = null } = {}) {
  const Z1 = len / 2; const Z0 = -len / 2; const pit = Z0 + 0.235; const top = (x) => { const a = Math.abs(x); return a < 0.085 ? Z0 + 0.018 * (1 - (a / 0.085) ** 2) : Z0 + 0.05 * ((a - 0.085) / (half - 0.115)) ** 1.1; };
  const wide = z => (z > pit ? half + 0.004 * Math.sin((z - pit) * 9) : mix(half - 0.03, half, ((z - Z0) / (pit - Z0)) ** 2));
  const body = { fn: (u, v) => { const k = 1 - v; const zg = mix(Z0 + 0.04, Z1, k); const x = (u * 2 - 1) * wide(zg); const t = top(x); return [x, mix(t, Z1 + 0.004 * Math.cos(x * 9), k)]; }, nu: Math.round(52 * fine), nv: Math.round(64 * fine), s, back };
  const arm = (k) => { const A0 = [half - 0.02, pit + 0.006]; const A1 = [half - 0.05, Z0 + 0.044]; const [C0, C1] = cuff || (sleeve === 'short' ? [[half + 0.128, Z0 + 0.205], [half + 0.168, Z0 + 0.075]] : [[half + 0.2, Z1 - 0.13], [half + 0.285, Z1 - 0.17]]); return { fn: (u, v) => { const a = [mix(A0[0], A1[0], v), mix(A0[1], A1[1], v)]; const c = [mix(C0[0], C1[0], v), mix(C0[1], C1[1], v)]; const bow = 0.012 * Math.sin(u * Math.PI) * v; return [k * (mix(a[0], c[0], u) + bow), 0.0004, mix(a[1], c[1], u) - bow]; }, nu: Math.round((sleeve === 'short' ? 18 : 44) * fine), nv: Math.round(18 * fine), s, back }; };
  return [body, arm(1), arm(-1)];
}
/** Trousers laid flat, waist towards -Z: a sheet for each leg, joined down to the crotch. */
export function legSheets(s, { back = s, len = 0.64, waist = 0.135, hip = 0.168, hem = 0.185, gap = 0.05, rise = 0.3 } = {}) {
  const Z0 = -len / 2; const leg = k => ({ fn: (u, v) => { const out = v < 0.24 ? mix(waist, hip, Math.sin(v / 0.24 * Math.PI / 2)) : mix(hip, hem, (v - 0.24) / 0.76); const inn = v < rise ? -0.002 : mix(0.004, gap, ((v - rise) / (1 - rise)) ** 0.8); return [k * mix(inn, out, u), k > 0 ? 0.0004 : 0, Z0 + len * v + 0.006 * (1 - v) * Math.cos(u * 1.5)]; }, nu: 26, nv: 64, s, back }); return [leg(1), leg(-1)];
}
