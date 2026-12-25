// Global illumination from first principles: a path tracer over the room's triangles.
// It runs the same in Node (tools/bake.js) and in a web worker (bake-worker.js).
//
// Every quantity stored is E/π, so a surface's outgoing light is simply albedo × stored value.
// The light is split into three sets that the game mixes live:
//   0  sunlight after at least one bounce (direct sun is drawn live, with a sharp shadow map)
//   1  skylight through the windows, direct and bounced
//   2  the ceiling lamps, direct and bounced
import { skyRadiance } from './workshop.js';
import { MAT } from './geo.js';

const EPS = 1e-3;

/** Gathers every triangle of the room, with the simplified (unribbed) walls. */
export function collectTriangles(room) {
  const parts = [[room.flat, 0, 0, 0], [room.statics, 0, 0, 0], ...room.props.map(p => [bare(p.geo), p.x, p.z, p.ry])];
  let n = 0; for (const [g] of parts) n += g.idx.length / 3;
  const pos = new Float32Array(n * 9); const col = new Float32Array(n * 3); let t = 0;
  for (const [g, x, z, ry] of parts) {
    const c = Math.cos(ry); const s = Math.sin(ry);
    for (let i = 0; i < g.idx.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        const v = g.idx[i + k] * 3; const a = g.p[v]; const b = g.p[v + 2];
        pos[t * 9 + k * 3] = a * c + b * s + x; pos[t * 9 + k * 3 + 1] = g.p[v + 1]; pos[t * 9 + k * 3 + 2] = -a * s + b * c + z;
      }
      const v = g.idx[i] * 3; const metal = g.m[v + 2] > 0.5 && g.m[v] !== MAT.PRINT ? 0.8 : 1;
      for (let k = 0; k < 3; k++) col[t * 3 + k] = Math.min(0.88, g.c[v + k]) * metal;
      t++;
    }
  }
  return { pos, col, n };
}

/** Bounding-volume hierarchy, split by the surface-area heuristic over 12 bins. */
export class BVH {
  constructor(pos, n) {
    const cen = new Float32Array(n * 3); const lo = new Float32Array(n * 3); const hi = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
      const a = pos[i * 9 + k]; const b = pos[i * 9 + 3 + k]; const c = pos[i * 9 + 6 + k];
      lo[i * 3 + k] = Math.min(a, b, c); hi[i * 3 + k] = Math.max(a, b, c); cen[i * 3 + k] = (a + b + c) / 3;
    }
    const order = new Uint32Array(n); for (let i = 0; i < n; i++) order[i] = i;
    this.box = new Float32Array(n * 2 * 6 + 12); this.info = new Int32Array(n * 2 * 2 + 4); let used = 1;
    const NB = 12; const build = [[0, 0, n]];
    const bl = new Float64Array(NB * 6); const bc = new Int32Array(NB); const right = new Float64Array(NB);
    while (build.length) {
      const [node, s, e] = build.pop(); const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; const cb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
      for (let i = s; i < e; i++) { const t = order[i] * 3; for (let k = 0; k < 3; k++) { if (lo[t + k] < b[k]) b[k] = lo[t + k]; if (hi[t + k] > b[k + 3]) b[k + 3] = hi[t + k]; if (cen[t + k] < cb[k]) cb[k] = cen[t + k]; if (cen[t + k] > cb[k + 3]) cb[k + 3] = cen[t + k]; } }
      for (let k = 0; k < 3; k++) { this.box[node * 6 + k] = b[k] - 1e-5; this.box[node * 6 + 3 + k] = b[k + 3] + 1e-5; }
      const cnt = e - s; let best = Infinity; let ax = -1; let cut = 0;
      if (cnt > 3) for (let k = 0; k < 3; k++) {
        const w = cb[k + 3] - cb[k]; if (w < 1e-6) continue;
        bc.fill(0); for (let i = 0; i < NB; i++) { bl[i * 6] = bl[i * 6 + 1] = bl[i * 6 + 2] = 1e9; bl[i * 6 + 3] = bl[i * 6 + 4] = bl[i * 6 + 5] = -1e9; }
        for (let i = s; i < e; i++) { const t = order[i] * 3; const q = Math.min(NB - 1, ((cen[t + k] - cb[k]) / w * NB) | 0); bc[q]++; for (let j = 0; j < 3; j++) { if (lo[t + j] < bl[q * 6 + j]) bl[q * 6 + j] = lo[t + j]; if (hi[t + j] > bl[q * 6 + 3 + j]) bl[q * 6 + 3 + j] = hi[t + j]; } }
        const acc = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; let c = 0; const grow = q => { for (let j = 0; j < 3; j++) { acc[j] = Math.min(acc[j], bl[q * 6 + j]); acc[j + 3] = Math.max(acc[j + 3], bl[q * 6 + 3 + j]); } };
        const area = () => { const x = acc[3] - acc[0]; const y = acc[4] - acc[1]; const z = acc[5] - acc[2]; return x < 0 ? 0 : x * y + y * z + z * x; };
        for (let q = NB - 1; q > 0; q--) { if (bc[q]) { grow(q); c += bc[q]; } right[q] = area() * c; }
        acc[0] = acc[1] = acc[2] = 1e9; acc[3] = acc[4] = acc[5] = -1e9; c = 0;
        for (let q = 0; q < NB - 1; q++) { if (bc[q]) { grow(q); c += bc[q]; } if (!c || c === cnt) continue; const cost = area() * c + right[q + 1]; if (cost < best) { best = cost; ax = k; cut = cb[k] + w * (q + 1) / NB; } }
      }
      let m = s;
      if (ax >= 0) { let j = e - 1; while (m <= j) { if (cen[order[m] * 3 + ax] < cut) m++; else { const t = order[m]; order[m] = order[j]; order[j] = t; j--; } } }
      if (ax < 0 || m === s || m === e) {
        if (cnt > 8) m = (s + e) >> 1; else { this.info[node * 2] = s; this.info[node * 2 + 1] = cnt; continue; }
      }
      const l = used; used += 2; this.info[node * 2] = l; this.info[node * 2 + 1] = 0; build.push([l, s, m], [l + 1, m, e]);
    }
    // triangles reordered, stored as vertex + two edges + unit normal
    this.t = new Float32Array(n * 12); this.id = order; const t = this.t;
    for (let i = 0; i < n; i++) {
      const p = order[i] * 9; const q = i * 12;
      for (let k = 0; k < 3; k++) { t[q + k] = pos[p + k]; t[q + 3 + k] = pos[p + 3 + k] - pos[p + k]; t[q + 6 + k] = pos[p + 6 + k] - pos[p + k]; }
      const x = t[q + 4] * t[q + 8] - t[q + 5] * t[q + 7]; const y = t[q + 5] * t[q + 6] - t[q + 3] * t[q + 8]; const z = t[q + 3] * t[q + 7] - t[q + 4] * t[q + 6]; const l = Math.hypot(x, y, z) || 1;
      t[q + 9] = x / l; t[q + 10] = y / l; t[q + 11] = z / l;
    }
    this.stack = new Int32Array(96); this.hitT = 0; this.hit = -1;
  }

  /** Nearest hit (any = false) or just "is anything in the way" (any = true). */
  trace(ox, oy, oz, dx, dy, dz, maxT, any) {
    const { box, info, t, stack } = this; const ix = 1 / (dx || 1e-12); const iy = 1 / (dy || 1e-12); const iz = 1 / (dz || 1e-12);
    let sp = 0; let best = maxT; let hit = -1; let node = 0;
    for (;;) {
      const cnt = info[node * 2 + 1]; const first = info[node * 2];
      if (cnt) {
        for (let i = first, e = first + cnt; i < e; i++) {
          const q = i * 12; const e1x = t[q + 3]; const e1y = t[q + 4]; const e1z = t[q + 5]; const e2x = t[q + 6]; const e2y = t[q + 7]; const e2z = t[q + 8];
          const px = dy * e2z - dz * e2y; const py = dz * e2x - dx * e2z; const pz = dx * e2y - dy * e2x;
          const det = e1x * px + e1y * py + e1z * pz; if (det < 1e-12 && det > -1e-12) continue;
          const inv = 1 / det; const sx = ox - t[q]; const sy = oy - t[q + 1]; const sz = oz - t[q + 2];
          const u = (sx * px + sy * py + sz * pz) * inv; if (u < 0 || u > 1) continue;
          const qx = sy * e1z - sz * e1y; const qy = sz * e1x - sx * e1z; const qz = sx * e1y - sy * e1x;
          const v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue;
          const d = (e2x * qx + e2y * qy + e2z * qz) * inv;
          if (d > 1e-5 && d < best) { if (any) return true; best = d; hit = i; }
        }
      } else {
        const a = first * 6; let x0 = (box[a] - ox) * ix; let x1 = (box[a + 3] - ox) * ix; let y0 = (box[a + 1] - oy) * iy; let y1 = (box[a + 4] - oy) * iy; let z0 = (box[a + 2] - oz) * iz; let z1 = (box[a + 5] - oz) * iz;
        let n0 = Math.max(x0 < x1 ? x0 : x1, y0 < y1 ? y0 : y1, z0 < z1 ? z0 : z1, 0); const f0 = Math.min(x0 > x1 ? x0 : x1, y0 > y1 ? y0 : y1, z0 > z1 ? z0 : z1, best);
        x0 = (box[a + 6] - ox) * ix; x1 = (box[a + 9] - ox) * ix; y0 = (box[a + 7] - oy) * iy; y1 = (box[a + 10] - oy) * iy; z0 = (box[a + 8] - oz) * iz; z1 = (box[a + 11] - oz) * iz;
        const n1 = Math.max(x0 < x1 ? x0 : x1, y0 < y1 ? y0 : y1, z0 < z1 ? z0 : z1, 0); const f1 = Math.min(x0 > x1 ? x0 : x1, y0 > y1 ? y0 : y1, z0 > z1 ? z0 : z1, best);
        const h0 = n0 <= f0; const h1 = n1 <= f1;
        if (h0 && h1) { if (n0 <= n1) { stack[sp++] = first + 1; node = first; } else { stack[sp++] = first; node = first + 1; } continue; }
        if (h0) { node = first; continue; } if (h1) { node = first + 1; continue; }
      }
      if (!sp) break; node = stack[--sp];
    }
    this.hitT = best; this.hit = hit; return any ? false : hit >= 0;
  }
}

/** A prop without the goods a close-up clears away, so they leave no baked shadow behind. */
export const bare = g => (g.parts ? { count: g.count, p: g.p, n: g.n, c: g.c, m: g.m, uv: g.uv, idx: g.idx.filter((_, i) => !g.parts.some(s => i >= s.from && i < s.to)) } : g);

export class Tracer {
  constructor(room, seed = 1) {
    this.room = room; this.light = room.light; const tri = collectTriangles(room);
    this.col = tri.col; this.bvh = new BVH(tri.pos, tri.n); this.s = seed >>> 0 || 1; this.out = new Float64Array(9); this.sky = [0, 0, 0];
    this.wArea = room.windows.reduce((a, w) => a + w.area, 0); this.lArea = room.lamps.reduce((a, l) => a + l.area, 0); this.sunSpots();
  }

  /** The spots the sun reaches through the windows: 7 numbers each (place, normal, colour row). They light the room like small lamps, which is far calmer than hoping a ray runs into them. */
  sunSpots(n = 9000) {
    const { bvh, room } = this; const S = this.light.sunDir; const pts = []; const g = Math.round(Math.sqrt(n));
    for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) {
      let q = (i + this.rnd()) / g * this.wArea; let w = room.windows[0]; for (const o of room.windows) { w = o; if (q <= o.area) break; q -= o.area; }
      const cs = -(w.n[0] * S[0] + w.n[1] * S[1] + w.n[2] * S[2]); if (cs <= 0) continue; const a = Math.min(1, q / w.area); const b = (j + this.rnd()) / g;
      const wx = w.o[0] + w.e1[0] * a + w.e2[0] * b; const wy = w.o[1] + w.e1[1] * a + w.e2[1] * b; const wz = w.o[2] + w.e1[2] * a + w.e2[2] * b; if (!bvh.trace(wx, wy, wz, -S[0], -S[1], -S[2], 60, false)) continue;
      const t = bvh.t; const k = bvh.hit * 12; const c = bvh.id[bvh.hit] * 3; let nx = t[k + 9]; let ny = t[k + 10]; let nz = t[k + 11]; if (nx * S[0] + ny * S[1] + nz * S[2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const x = wx - S[0] * bvh.hitT + nx * EPS; const y = wy - S[1] * bvh.hitT + ny * EPS; const z = wz - S[2] * bvh.hitT + nz * EPS;
      if (!bvh.trace(x, y, z, S[0], S[1], S[2], 60, true)) pts.push(x, y, z, nx, ny, nz, cs, this.col[c], this.col[c + 1], this.col[c + 2]);
    }
    this.spots = Float64Array.from(pts); this.spotK = this.wArea / (g * g) * (pts.length / 10) * this.light.glass / (Math.PI * Math.PI);
  }

  /** Light of one of those spots at a point; same units as direct(). top = most one sample may add. */
  fromSpots(px, py, pz, nx, ny, nz, wr, wg, wb, out, top) {
    const s = this.spots; if (!s.length) return; const i = Math.min(s.length / 10 - 1, (this.rnd() * s.length / 10) | 0) * 10; let dx = s[i] - px; let dy = s[i + 1] - py; let dz = s[i + 2] - pz; const r2 = dx * dx + dy * dy + dz * dz; const r = Math.sqrt(r2) || 1e-6; dx /= r; dy /= r; dz /= r;
    const c = nx * dx + ny * dy + nz * dz; const d = -(s[i + 3] * dx + s[i + 4] * dy + s[i + 5] * dz); if (c <= 0 || d <= 0 || this.bvh.trace(px, py, pz, dx, dy, dz, r - 0.004, true)) return;
    const E = this.light.sunE; const k = Math.min(top, c * d / Math.max(r2, 1e-4) * this.spotK * s[i + 6]); out[0] += wr * E[0] * s[i + 7] * k; out[1] += wg * E[1] * s[i + 8] * k; out[2] += wb * E[2] * s[i + 9] * k;
  }

  rnd() { let s = this.s; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; this.s = s >>> 0; return (s >>> 0) / 4294967296; }

  /** Light arriving straight from lamps, sky and (bounces only) sun at a point; adds E/π × weight into out. */
  direct(px, py, pz, nx, ny, nz, wr, wg, wb, sun, out) {
    const { bvh, room } = this; const { sunDir: SUN_DIR, lampL: LAMP_L, glass: GLASS } = this.light;
    this.fromSpots(px, py, pz, nx, ny, nz, wr, wg, wb, out, sun ? 0.25 : 2); // straight sun on the point itself is drawn live
    { // one point on one window, chosen by area
      let q = this.rnd() * this.wArea; let w = room.windows[0]; for (const o of room.windows) { w = o; q -= o.area; if (q <= 0) break; }
      const a = this.rnd(); const b = this.rnd(); let dx = w.o[0] + w.e1[0] * a + w.e2[0] * b - px; let dy = w.o[1] + w.e1[1] * a + w.e2[1] * b - py; let dz = w.o[2] + w.e1[2] * a + w.e2[2] * b - pz;
      const r2 = dx * dx + dy * dy + dz * dz; const r = Math.sqrt(r2); dx /= r; dy /= r; dz /= r; const c = nx * dx + ny * dy + nz * dz; const cw = -(w.n[0] * dx + w.n[1] * dy + w.n[2] * dz);
      if (c > 0 && cw > 0 && !bvh.trace(px, py, pz, dx, dy, dz, r + 0.3, true)) { const s = skyRadiance(dx, dy, dz, this.sky, SUN_DIR, this.light.sky); let k = c * cw * this.wArea * GLASS / (r2 * Math.PI); if (sun && k > 2) k = 2; out[3] += wr * s[0] * k; out[4] += wg * s[1] * k; out[5] += wb * s[2] * k; }
    }
    { // one point on one lamp
      const l = room.lamps[Math.min(room.lamps.length - 1, (this.rnd() * room.lamps.length) | 0)]; let dx = l.o[0] + l.e1[0] * this.rnd() - px; let dy = l.o[1] - py; let dz = l.o[2] + l.e2[2] * this.rnd() - pz;
      const r2 = dx * dx + dy * dy + dz * dz; const r = Math.sqrt(r2); dx /= r; dy /= r; dz /= r; const c = nx * dx + ny * dy + nz * dz; const L = l.L || LAMP_L; const face = l.round ? 1 : dy; // a bulb looks the same size from every side
      if (c > 0 && face > 0 && !bvh.trace(px, py, pz, dx, dy, dz, r - (l.round || 0.01), true)) { let k = c * face * l.area * room.lamps.length / (r2 * Math.PI); const q = k * L[0] / LAMP_L[0]; if (sun && q > 1) k /= q; out[6] += wr * L[0] * k; out[7] += wg * L[1] * k; out[8] += wb * L[2] * k; }
    }
  }

  /** Follows one ray and everything it bounces off; returns light coming back along it in out. */
  path(px, py, pz, dx, dy, dz, out, bounces = 5) {
    const { bvh, col } = this; let tr = 1; let tg = 1; let tb = 1;
    for (let i = 0; i < bounces; i++) {
      if (!bvh.trace(px, py, pz, dx, dy, dz, 60, false)) return true; // out of a window: that light is sampled directly
      const q = bvh.hit * 12; const t = bvh.t; const c = bvh.id[bvh.hit] * 3; px += dx * bvh.hitT; py += dy * bvh.hitT; pz += dz * bvh.hitT;
      let nx = t[q + 9]; let ny = t[q + 10]; let nz = t[q + 11]; if (nx * dx + ny * dy + nz * dz > 0) { if (i === 0 && bvh.hitT < 0.6) this.inside = true; nx = -nx; ny = -ny; nz = -nz; }
      px += nx * EPS; py += ny * EPS; pz += nz * EPS; tr *= col[c]; tg *= col[c + 1]; tb *= col[c + 2];
      this.direct(px, py, pz, nx, ny, nz, tr, tg, tb, true, out);
      const m = Math.max(tr, tg, tb); if (i > 1) { if (this.rnd() > m) return false; tr /= m; tg /= m; tb /= m; }
      [dx, dy, dz] = this.cosine(nx, ny, nz);
    }
    return false;
  }

  cosine(nx, ny, nz, u = this.rnd(), v = this.rnd()) {
    const r = Math.sqrt(u); const a = v * Math.PI * 2; const x = r * Math.cos(a); const y = r * Math.sin(a); const z = Math.sqrt(1 - u);
    const s = nz >= 0 ? 1 : -1; const k = -1 / (s + nz); const b = nx * ny * k; // orthonormal basis (Duff et al. form)
    return [x * (1 + s * nx * nx * k) + y * b + z * nx, x * s * b + y * (s + ny * ny * k) + z * ny, -x * s * nx - y * ny + z * nz];
  }

  /** One lightmap texel: spp stratified paths. Writes 9 numbers. */
  texel(c, i, j, spp, out, at) {
    const o = this.out; o.fill(0); const g = Math.max(1, Math.floor(Math.sqrt(spp))); const n = g * g; const [nx, ny, nz] = c.n; let inside = 0;
    for (let k = 0; k < n; k++) {
      const s = Math.min(0.999, Math.max(0.001, (i + this.rnd() - 0.5) / (c.w - 1))); const t = Math.min(0.999, Math.max(0.001, (j + this.rnd() - 0.5) / (c.h - 1)));
      const px = c.o[0] + c.e1[0] * s + c.e2[0] * t + nx * 0.004; const py = c.o[1] + c.e1[1] * s + c.e2[1] * t + ny * 0.004; const pz = c.o[2] + c.e1[2] * s + c.e2[2] * t + nz * 0.004;
      this.direct(px, py, pz, nx, ny, nz, 1, 1, 1, false, o);
      const d = this.cosine(nx, ny, nz, ((k % g) + this.rnd()) / g, (Math.floor(k / g) + this.rnd()) / g); this.inside = false; this.path(px, py, pz, d[0], d[1], d[2], o); if (this.inside) inside++;
    }
    for (let k = 0; k < 9; k++) out[at + k] = o[k] / n;
    return inside / n;
  }

  /** One light probe: 3 sets × (constant + 3 directions) × rgb = 36 numbers of E/π. */
  probe(px, py, pz, spp, out, at) {
    const { sunDir: SUN_DIR, lampL: LAMP_L, glass: GLASS } = this.light; const acc = new Float64Array(36); const o = new Float64Array(9); let inside = 0;
    const put = (dx, dy, dz, w) => { for (let s = 0; s < 3; s++) for (let k = 0; k < 3; k++) { const v = o[s * 3 + k] * w; const q = s * 12 + k * 4; acc[q] += v; acc[q + 1] += 2 * v * dx; acc[q + 2] += 2 * v * dy; acc[q + 3] += 2 * v * dz; } };
    for (let i = 0; i < spp; i++) {
      const z = 1 - 2 * (i + this.rnd()) / spp; const a = i * 2.399963 + this.rnd() * 0.5; const r = Math.sqrt(1 - z * z); const dx = r * Math.cos(a); const dy = z; const dz = r * Math.sin(a);
      o.fill(0); this.inside = false; this.path(px, py, pz, dx, dy, dz, o); if (this.inside) inside++; put(dx, dy, dz, 1);
      // light straight from a window and a lamp: facing each sample point, cos = 1, so divide E/π by 4 to get L·dω/4π
      const w = this.room.windows[(this.rnd() * this.room.windows.length) | 0]; const u = this.rnd(); const v = this.rnd();
      {
        let ex = w.o[0] + w.e1[0] * u + w.e2[0] * v - px; let ey = w.o[1] + w.e1[1] * u + w.e2[1] * v - py; let ez = w.o[2] + w.e1[2] * u + w.e2[2] * v - pz; const r2 = Math.max(0.04, ex * ex + ey * ey + ez * ez); const l = Math.sqrt(r2); ex /= l; ey /= l; ez /= l; const cw = -(w.n[0] * ex + w.n[1] * ey + w.n[2] * ez);
        if (cw > 0 && !this.bvh.trace(px, py, pz, ex, ey, ez, l + 0.3, true)) { const s = skyRadiance(ex, ey, ez, this.sky, SUN_DIR, this.light.sky); const k = cw * w.area * this.room.windows.length * GLASS / (r2 * 4 * Math.PI); o.fill(0); o[3] = s[0] * k; o[4] = s[1] * k; o[5] = s[2] * k; put(ex, ey, ez, 1); }
      }
      if (this.spots.length) { // and from a sunlit spot
        const s = this.spots; const j = Math.min(s.length / 10 - 1, (this.rnd() * s.length / 10) | 0) * 10; let ex = s[j] - px; let ey = s[j + 1] - py; let ez = s[j + 2] - pz; const l = Math.hypot(ex, ey, ez); ex /= l; ey /= l; ez /= l; const c = -(s[j + 3] * ex + s[j + 4] * ey + s[j + 5] * ez);
        if (c > 0 && !this.bvh.trace(px, py, pz, ex, ey, ez, l - 0.004, true)) { const E = this.light.sunE; const k = c / Math.max(0.04, l * l) * this.spotK * s[j + 6] / 4; o.fill(0); for (let m = 0; m < 3; m++) o[m] = E[m] * s[j + 7 + m] * k; put(ex, ey, ez, 1); }
      }
      const q = this.room.lamps[(this.rnd() * this.room.lamps.length) | 0]; let ex = q.o[0] + q.e1[0] * this.rnd() - px; let ey = q.o[1] - py; let ez = q.o[2] + q.e2[2] * this.rnd() - pz; const r2 = Math.max(0.04, ex * ex + ey * ey + ez * ez); const l = Math.sqrt(r2); ex /= l; ey /= l; ez /= l;
      const L = q.L || LAMP_L; const face = q.round ? 1 : ey;
      if (face > 0 && !this.bvh.trace(px, py, pz, ex, ey, ez, l - (q.round || 0.01), true)) { const k = face * q.area * this.room.lamps.length / (r2 * 4 * Math.PI); o.fill(0); o[6] = L[0] * k; o[7] = L[1] * k; o[8] = L[2] * k; put(ex, ey, ez, 1); }
    }
    for (let k = 0; k < 36; k++) out[at + k] = acc[k] / spp;
    return inside / spp;
  }
}

/** How open each vertex of a prop is to its own surroundings (short-range occlusion), 0..255. */
export function vertexOcclusion(geo, rays = 40, reach = 0.45) {
  const n = geo.idx.length / 3; const pos = new Float32Array((n + 2) * 9);
  for (let i = 0; i < geo.idx.length; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = geo.p[geo.idx[i] * 3 + k];
  pos.set([-9, 0, 9, 9, 0, 9, 9, 0, -9, -9, 0, 9, 9, 0, -9, -9, 0, -9], n * 9); // the floor
  const bvh = new BVH(pos, n + 2); const out = new Uint8Array(geo.count); const seen = new Map(); const tr = { s: 7, rnd: Tracer.prototype.rnd, cosine: Tracer.prototype.cosine };
  for (let i = 0; i < geo.count; i++) {
    const x = geo.p[i * 3]; const y = geo.p[i * 3 + 1]; const z = geo.p[i * 3 + 2]; const nx = geo.n[i * 3]; const ny = geo.n[i * 3 + 1]; const nz = geo.n[i * 3 + 2];
    const key = `${(x * 500) | 0},${(y * 500) | 0},${(z * 500) | 0},${(nx * 4) | 0},${(ny * 4) | 0},${(nz * 4) | 0}`; if (seen.has(key)) { out[i] = seen.get(key); continue; }
    let open = 0; const e = 0.004;
    for (let k = 0; k < rays; k++) { const d = tr.cosine(nx, ny, nz, (k + tr.rnd()) / rays, (k * 0.618034 + tr.rnd() * 0.1) % 1); bvh.trace(x + nx * e, y + ny * e, z + nz * e, d[0], d[1], d[2], reach, false); open += bvh.hit < 0 ? 1 : (bvh.hitT / reach) ** 1.0 * 0.8; }
    out[i] = Math.round(255 * Math.min(1, open / rays)); seen.set(key, out[i]);
  }
  return out;
}

export const PROBE_STEP = 0.5;
export function probeGrid(room) {
  const nx = Math.round(room.W / PROBE_STEP) + 1; const nz = Math.round(room.D / PROBE_STEP) + 1; const ny = 8;
  return { nx, ny, nz, n: nx * ny * nz, at: (i) => { const x = i % nx; const y = Math.floor(i / nx) % ny; const z = Math.floor(i / (nx * ny)); const f = (k, n, a, b) => a + (b - a) * k / (n - 1); return [f(x, nx, -room.W / 2 + 0.06, room.W / 2 - 0.06), f(y, ny, 0.06, room.H - 0.12), f(z, nz, -room.D / 2 + 0.06, room.D / 2 - 0.06)]; } };
}
