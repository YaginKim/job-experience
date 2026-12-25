// A small mesh builder with no three.js and no DOM, so the very same models feed
// the renderer in the browser and the light baker in Node or in a web worker.
// Units are metres, Y is up, colours are given as sRGB hex and stored linear.

export const MAT = {
  PAINT: 0,      // powder-coated steel, plastic
  CARTON: 1,     // corrugated cardboard
  WOOD: 2,
  METAL: 3,      // bare or galvanised steel
  RUBBER: 4,     // belts, mats, tyres
  LAMP: 5,       // glows with the room lights
  PRINT: 6,      // colour comes from the printed-sheet atlas
  FABRIC: 7,
  GLOW: 8,       // always glows (exit sign, pilot lamps)
  WALL: 9,       // ribbed ivory panel (has a lightmap)
  CEIL: 10,      // roof sheet (has a lightmap)
  FLOOR: 11,     // sealed concrete (has a lightmap)
  PLASTER: 12,   // smooth ivory wall or ceiling (has a lightmap)
  PLANK: 13,     // pale oak boards and the carpet on them (has a lightmap)
  TILE: 14,      // small glazed tiles
  CORD: 15,      // corduroy, pleated paper
  SHEER: 16,     // curtain cloth the sun shines through
  CRUST: 17,     // crumbly: baked things, coffee, soil
  VENEER: 18,    // oiled furniture wood
  STEEL: 19,     // brushed stainless steel
  CERAMIC: 20,   // polished floor tiles, plainer ones in the kitchen (has a lightmap)
  GLAZE: 21,     // white wall tiles below, paint above
  ACOUSTIC: 22,  // ceiling tiles with fine holes in a light grid (has a lightmap)
  MIRROR: 23,    // looking glass: shows the room as seen from where it hangs
  CAR: 24,       // everything on the outside of a car: paint, plastic, rubber, alloy; carries dirt and drops of water
  EPOXY: 25,     // painted garage floor with white lines, concrete beyond it (has a lightmap)
  GARAGE: 26,    // painted concrete wall with a green band, bare slab above (has a lightmap)
  CONCRETE: 27,  // beams and columns
};

const lin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const hexCache = new Map();
export function hex(c) {
  if (Array.isArray(c)) return c;
  let v = hexCache.get(c);
  if (!v) {
    const n = parseInt(c.slice(1), 16);
    v = [lin((n >> 16 & 255) / 255), lin((n >> 8 & 255) / 255), lin((n & 255) / 255)];
    hexCache.set(c, v);
  }
  return v;
}

/** A surface: colour, roughness, metalness, kind. */
export const surf = (c, r = 0.5, m = 0, t = MAT.PAINT) => ({ c: hex(c), r, m, t });

const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; // 3x3 rows, then translation

export class Geo {
  constructor() {
    this.p = []; this.n = []; this.uv = []; this.c = []; this.m = []; this.idx = [];
    this.x = IDENT; this.fine = false;
  }

  get count() { return this.p.length / 3; }

  /** Runs fn with a local frame moved to (x,y,z) and turned (ry, then rx, then rz). */
  at(x, y, z, fn, ry = 0, rx = 0, rz = 0) {
    const a = this.x;
    const cy = Math.cos(ry); const sy = Math.sin(ry); const cx = Math.cos(rx); const sx = Math.sin(rx); const cz = Math.cos(rz); const sz = Math.sin(rz);
    // R = Ry * Rx * Rz
    const r = [
      cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx,
      cx * sz, cx * cz, -sx,
      -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx,
    ];
    const o = new Array(12);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * r[j] + a[i * 3 + 1] * r[3 + j] + a[i * 3 + 2] * r[6 + j];
      o[9 + i] = a[i * 3] * x + a[i * 3 + 1] * y + a[i * 3 + 2] * z + a[9 + i];
    }
    this.x = o; fn(this); this.x = a;
    return this;
  }

  vert(x, y, z, nx, ny, nz, u, v, s) {
    const a = this.x;
    this.p.push(a[0] * x + a[1] * y + a[2] * z + a[9], a[3] * x + a[4] * y + a[5] * z + a[10], a[6] * x + a[7] * y + a[8] * z + a[11]);
    this.n.push(a[0] * nx + a[1] * ny + a[2] * nz, a[3] * nx + a[4] * ny + a[5] * nz, a[6] * nx + a[7] * ny + a[8] * nz);
    this.uv.push(u, v); this.c.push(s.c[0], s.c[1], s.c[2]); this.m.push(s.t, s.r, s.m);
    return this.count - 1;
  }

  /** Grid patch: origin o, edges e1 and e2 (normal = e1 × e2). uv runs in metres, or over `rect`. */
  patch(o, e1, e2, s, { max = 0.3, rect = null } = {}) {
    const l1 = Math.hypot(...e1); const l2 = Math.hypot(...e2);
    if (l1 < 1e-6 || l2 < 1e-6) return;
    const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const nl = Math.hypot(...n); n[0] /= nl; n[1] /= nl; n[2] /= nl;
    const a = Math.max(1, Math.min(24, Math.ceil(l1 / max))); const b = Math.max(1, Math.min(24, Math.ceil(l2 / max)));
    const base = this.count; const tall = s.t === MAT.VENEER && l2 > l1 && !rect; // grain follows the longer side
    for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) {
      const f = i / a; const g = j / b;
      let u = rect ? rect[0] + (rect[2] - rect[0]) * f : l1 * f; let v = rect ? rect[1] + (rect[3] - rect[1]) * g : l2 * g; if (tall) [u, v] = [v, u];
      this.vert(o[0] + e1[0] * f + e2[0] * g, o[1] + e1[1] * f + e2[1] * g, o[2] + e1[2] * f + e2[2] * g, n[0], n[1], n[2], u, v, s);
    }
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) {
      const k = base + j * (a + 1) + i;
      this.idx.push(k, k + 1, k + a + 2, k, k + a + 2, k + a + 1);
    }
  }

  /** Box standing on y, centred on x,z. Small chamfers catch the light on every edge. */
  box(w, h, d, x, y, z, s, { bev = 0.004, max = 0.3, skip = '' } = {}) {
    const b = Math.min(bev, w * 0.3, h * 0.3, d * 0.3);
    const X0 = x - w / 2; const X1 = x + w / 2; const Y0 = y; const Y1 = y + h; const Z0 = z - d / 2; const Z1 = z + d / 2;
    const o = { max };
    if (!skip.includes('f')) this.patch([X0 + b, Y0 + b, Z1], [w - 2 * b, 0, 0], [0, h - 2 * b, 0], s, o);
    if (!skip.includes('k')) this.patch([X1 - b, Y0 + b, Z0], [-(w - 2 * b), 0, 0], [0, h - 2 * b, 0], s, o);
    if (!skip.includes('r')) this.patch([X1, Y0 + b, Z1 - b], [0, 0, -(d - 2 * b)], [0, h - 2 * b, 0], s, o);
    if (!skip.includes('l')) this.patch([X0, Y0 + b, Z0 + b], [0, 0, d - 2 * b], [0, h - 2 * b, 0], s, o);
    if (!skip.includes('t')) this.patch([X0 + b, Y1, Z1 - b], [w - 2 * b, 0, 0], [0, 0, -(d - 2 * b)], s, o);
    if (!skip.includes('b')) this.patch([X0 + b, Y0, Z0 + b], [w - 2 * b, 0, 0], [0, 0, d - 2 * b], s, o);
    if (b < 0.0015) return this;
    // the 12 chamfered edges (corners are left as tiny gaps-free triangles)
    const e = (p, e1, e2) => this.patch(p, e1, e2, s, { max: 9 });
    e([X0 + b, Y1 - b, Z1], [w - 2 * b, 0, 0], [0, b, -b]); e([X1 - b, Y1 - b, Z0], [-(w - 2 * b), 0, 0], [0, b, b]);
    e([X1, Y1 - b, Z1 - b], [0, 0, -(d - 2 * b)], [-b, b, 0]); e([X0, Y1 - b, Z0 + b], [0, 0, d - 2 * b], [b, b, 0]);
    e([X0 + b, Y0, Z1 - b], [w - 2 * b, 0, 0], [0, b, b]); e([X1 - b, Y0, Z0 + b], [-(w - 2 * b), 0, 0], [0, b, -b]);
    e([X1 - b, Y0, Z1 - b], [0, 0, -(d - 2 * b)], [b, b, 0]); e([X0 + b, Y0, Z0 + b], [0, 0, d - 2 * b], [-b, b, 0]);
    e([X1 - b, Y0 + b, Z1], [b, 0, -b], [0, h - 2 * b, 0]); e([X1, Y0 + b, Z0 + b], [-b, 0, -b], [0, h - 2 * b, 0]);
    e([X0 + b, Y0 + b, Z0], [-b, 0, b], [0, h - 2 * b, 0]); e([X0, Y0 + b, Z1 - b], [b, 0, b], [0, h - 2 * b, 0]);
    const tri = (A, B, C) => {
      const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]]; const v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1;
      const k = this.count; for (const q of [A, B, C]) this.vert(q[0], q[1], q[2], n[0] / l, n[1] / l, n[2] / l, 0, 0, s);
      this.idx.push(k, k + 1, k + 2);
    };
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const cx = sx < 0 ? X0 : X1; const cy = sy < 0 ? Y0 : Y1; const cz = sz < 0 ? Z0 : Z1;
      const A = [cx, cy - sy * b, cz - sz * b]; const B = [cx - sx * b, cy, cz - sz * b]; const C = [cx - sx * b, cy - sy * b, cz];
      if (sx * sy * sz > 0) tri(A, B, C); else tri(A, C, B);
    }
    return this;
  }

  /** Surface of revolution about the local Y axis. profile = [[radius, y], ...] from bottom to top. */
  lathe(profile, x, y, z, s, { seg = 24, sharp = true } = {}) {
    for (let k = 0; k < profile.length - 1; k++) {
      const [r0, y0] = profile[k]; const [r1, y1] = profile[k + 1];
      const dy = y1 - y0; const dr = r1 - r0; const l = Math.hypot(dy, dr); if (l < 1e-6) continue;
      let na = [dy / l, -dr / l]; let nb = na;
      if (!sharp) {
        const mix = (i) => { // average with the neighbour for a rounded look
          const P = profile[i - 1]; const Q = profile[i]; const R = profile[i + 1]; if (!P || !R) return na;
          const d1 = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1; const d2 = Math.hypot(R[0] - Q[0], R[1] - Q[1]) || 1;
          const v = [(Q[1] - P[1]) / d1 + (R[1] - Q[1]) / d2, -(Q[0] - P[0]) / d1 - (R[0] - Q[0]) / d2]; const q = Math.hypot(...v) || 1;
          return [v[0] / q, v[1] / q];
        };
        const A = mix(k); const B = mix(k + 1); na = A; nb = B;
      }
      const base = this.count;
      for (let i = 0; i <= seg; i++) {
        const a = i / seg * Math.PI * 2; const c = Math.cos(a); const sn = Math.sin(a);
        this.vert(x + r0 * sn, y + y0, z + r0 * c, na[0] * sn, na[1], na[0] * c, a * Math.max(r0, r1), y0, s);
        this.vert(x + r1 * sn, y + y1, z + r1 * c, nb[0] * sn, nb[1], nb[0] * c, a * Math.max(r0, r1), y1, s);
      }
      for (let i = 0; i < seg; i++) {
        const q = base + i * 2;
        if (r0 > 1e-6) this.idx.push(q, q + 2, q + 1);
        if (r1 > 1e-6) this.idx.push(q + 1, q + 2, q + 3);
      }
    }
    return this;
  }

  /** Upright cylinder standing on y (r1 = top radius). */
  cyl(r0, h, x, y, z, s, { r1 = r0, seg = 20, caps = true } = {}) {
    const b = Math.min(0.003, r0 * 0.2, h * 0.2);
    const pr = caps ? [[0, 0], [r0 - b, 0], [r0, b], [r1, h - b], [r1 - b, h], [0, h]] : [[r0, 0], [r1, h]];
    if (this.fine && h > 0.12) { const e = Math.min(0.05, h * 0.3); const r = y => r0 + (r1 - r0) * y / h; pr.splice(caps ? 3 : 1, 0, [r(e), e], [r(h - e), h - e]); } // ends stuck into other parts are shaded dark: keep that at the ends
    return this.lathe(pr, x, y, z, s, { seg });
  }

  /** Round bar from a to b. */
  rod(a, b, r, s, { seg = 10, caps = true } = {}) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...d);
    const yaw = Math.atan2(d[0], d[2]); const pitch = Math.acos(Math.max(-1, Math.min(1, d[1] / l)));
    return this.at(a[0], a[1], a[2], g => g.cyl(r, l, 0, 0, 0, s, { seg, caps }), yaw, pitch);
  }

  /** Bent pipe or cable through points (Catmull-Rom). */
  tube(pts, r, s, { seg = 8, steps = 6, rib = 0 } = {}) {
    const P = []; const n = pts.length;
    const at = i => pts[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < steps; k++) {
      const t = k / steps; const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      P.push([0, 1, 2].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
    P.push(pts[n - 1]);
    const base = this.count; let up = [0, 1, 0]; let len = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)]; const b = P[Math.min(P.length - 1, i + 1)];
      let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const tl = Math.hypot(...t) || 1; t = t.map(v => v / tl);
      if (Math.abs(t[0] * up[0] + t[1] * up[1] + t[2] * up[2]) > 0.95) up = Math.abs(t[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1];
      let q = [up[1] * t[2] - up[2] * t[1], up[2] * t[0] - up[0] * t[2], up[0] * t[1] - up[1] * t[0]]; const ql = Math.hypot(...q) || 1; q = q.map(v => v / ql);
      const w = [t[1] * q[2] - t[2] * q[1], t[2] * q[0] - t[0] * q[2], t[0] * q[1] - t[1] * q[0]]; up = w;
      if (i) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]);
      const rr = r + (rib && i % 2 ? rib : 0);
      for (let k = 0; k <= seg; k++) {
        const an = k / seg * Math.PI * 2; const c = Math.cos(an); const sn = Math.sin(an);
        const nx = q[0] * c + w[0] * sn; const ny = q[1] * c + w[1] * sn; const nz = q[2] * c + w[2] * sn;
        this.vert(P[i][0] + nx * rr, P[i][1] + ny * rr, P[i][2] + nz * rr, nx, ny, nz, an * r, len, s);
      }
    }
    for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < seg; k++) {
      const a = base + i * (seg + 1) + k; const b = a + seg + 1;
      this.idx.push(a, a + 1, b + 1, a, b + 1, b);
    }
    return this;
  }

  /** Ring (fan guards, bucket handles) around local Z. */
  ring(R, r, x, y, z, s, { seg = 32, side = 6, from = 0, to = Math.PI * 2 } = {}) {
    const base = this.count;
    for (let i = 0; i <= seg; i++) {
      const a = from + (to - from) * i / seg; const c = Math.cos(a); const sn = Math.sin(a);
      for (let k = 0; k <= side; k++) {
        const b = k / side * Math.PI * 2; const cb = Math.cos(b); const sb = Math.sin(b);
        this.vert(x + (R + r * cb) * c, y + (R + r * cb) * sn, z + r * sb, cb * c, cb * sn, sb, a * R, b * r, s);
      }
    }
    for (let i = 0; i < seg; i++) for (let k = 0; k < side; k++) {
      const a = base + i * (side + 1) + k; const b = a + side + 1;
      this.idx.push(a, b, b + 1, a, b + 1, a + 1);
    }
    return this;
  }

  /** Skin stretched over rings: rings = [[x, y, z, rx, rz], ...] stacked upwards; `box` squares the ellipses off. */
  loft(rings, s, { seg = 20, box = 1 } = {}) {
    const pow = v => Math.sign(v) * Math.abs(v) ** box;
    return this.skin((u, v) => {
      const f = v * (rings.length - 1); const i = Math.min(rings.length - 2, Math.floor(f)); const t = f - i; const at = k => rings[Math.max(0, Math.min(rings.length - 1, k))];
      const q = [0, 1, 2, 3, 4].map(j => { const [a, b, c, d] = [at(i - 1)[j], at(i)[j], at(i + 1)[j], at(i + 2)[j]]; const m = 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); return Math.max(Math.min(b, c), Math.min(Math.max(b, c), m)); });
      const a = u * Math.PI * 2; return [q[0] + q[3] * pow(Math.sin(a)), q[1], q[2] + q[4] * pow(Math.cos(a))];
    }, seg, (rings.length - 1) * 3, s);
  }

  /** Curved sheet from fn(u, v) → [x, y, z]; outside = du × dv. two = also draw the back. */
  skin(fn, nu, nv, s, { two = false } = {}) {
    const e = 1e-3; const P = []; const N = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu; const v = j / nv; const p = fn(u, v); const a = fn(u + e, v); const b = fn(u - e, v); const c = fn(u, Math.min(1, v + e)); const d = fn(u, Math.max(0, v - e));
      const t = [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const w = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]; const n = [t[1] * w[2] - t[2] * w[1], t[2] * w[0] - t[0] * w[2], t[0] * w[1] - t[1] * w[0]]; const l = Math.hypot(...n);
      P.push(p); N.push(l > 1e-14 ? n.map(q => q / l) : [0, j ? 1 : -1, 0]);
    }
    for (const side of two ? [1, -1] : [1]) {
      const base = this.count; P.forEach((p, k) => this.vert(p[0], p[1], p[2], N[k][0] * side, N[k][1] * side, N[k][2] * side, (k % (nu + 1)) / nu * 0.3, Math.floor(k / (nu + 1)) / nv * 0.3, s));
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = base + j * (nu + 1) + i; const m = k + nu + 1; if (side > 0) this.idx.push(k, k + 1, m + 1, k, m + 1, m); else this.idx.push(k, m + 1, k + 1, k, m, m + 1); }
    }
    return this;
  }

  /** Names what fn draws, so the renderer can leave it out later. The vertices stay, so baked data still fits. */
  part(name, fn) { const from = this.idx.length; fn(this); (this.parts ||= []).push({ name, from, to: this.idx.length }); return this; }

  /** Printed sheet facing local +Z, centred on x,y. rect = [u0,v0,u1,v1] in the atlas. */
  print(w, h, x, y, z, rect, r = 0.6) {
    this.patch([x - w / 2, y - h / 2, z], [w, 0, 0], [0, h, 0], { c: [0.6, 0.58, 0.52], r, m: 0, t: MAT.PRINT }, { max: 0.5, rect });
    return this;
  }

  /** Appends another Geo at the place where drawing is going on now: inside at() it moves and turns along (add() does not). */
  stamp(o, x = 0, y = 0, z = 0) {
    const base = this.count; const s = { c: [0, 0, 0], t: 0, r: 0, m: 0 };
    for (let i = 0; i < o.count; i++) { s.c = [o.c[i * 3], o.c[i * 3 + 1], o.c[i * 3 + 2]]; s.t = o.m[i * 3]; s.r = o.m[i * 3 + 1]; s.m = o.m[i * 3 + 2]; this.vert(o.p[i * 3] + x, o.p[i * 3 + 1] + y, o.p[i * 3 + 2] + z, o.n[i * 3], o.n[i * 3 + 1], o.n[i * 3 + 2], o.uv[i * 2], o.uv[i * 2 + 1], s); }
    for (let i = 0; i < o.idx.length; i++) this.idx.push(o.idx[i] + base);
    return this;
  }

  /** Appends another Geo through a placement. */
  add(o, x = 0, y = 0, z = 0, ry = 0) {
    const base = this.count; const c = Math.cos(ry); const s = Math.sin(ry);
    for (let i = 0; i < o.p.length; i += 3) {
      this.p.push(o.p[i] * c + o.p[i + 2] * s + x, o.p[i + 1] + y, -o.p[i] * s + o.p[i + 2] * c + z);
      this.n.push(o.n[i] * c + o.n[i + 2] * s, o.n[i + 1], -o.n[i] * s + o.n[i + 2] * c);
    }
    for (const k of ['uv', 'c', 'm']) for (let i = 0; i < o[k].length; i++) this[k].push(o[k][i]);
    for (let i = 0; i < o.idx.length; i++) this.idx.push(o.idx[i] + base);
    return this;
  }

  bounds() {
    const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = 0; i < this.p.length; i++) { const k = i % 3; const v = this.p[i]; if (v < b[k]) b[k] = v; if (v > b[k + 3]) b[k + 3] = v; }
    return b;
  }
}

export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
