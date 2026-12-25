// What lies on the car: dirt, water and wax, kept in one picture that is wrapped round it (seen from above, from both sides, from front and back).
// Every pixel knows the spot of the car it belongs to, so a tool cleans exactly where it touches. No three.js here; the renderer copies `data` to the GPU.
import { Geo } from './geo.js';
import { BVH } from './tracer.js';
import { CAR, carBody, carGlass } from './wash-car.js';

export const SKIN = { n: 512, rows: 128, len: 4.5, wide: 2.3, tall: 1.6 };
const { n: N, rows: R, len, wide, tall } = SKIN; const T = R * N;
export const DIRT = 0; export const WET = 1; export const WAX = 2;

/** Closed car as triangles, for asking "what does this line hit?". Made once, when first needed. */
let hull = null;
export function carHull() {
  if (hull) return hull; const g = new Geo(); carBody(g); const list = [g, ...carGlass().map(p => p.geo)]; let n = 0; for (const q of list) n += q.idx.length / 3; const pos = new Float32Array(n * 9); let k = 0;
  for (const q of list) for (const i of q.idx) { pos[k++] = q.p[i * 3]; pos[k++] = q.p[i * 3 + 1]; pos[k++] = q.p[i * 3 + 2]; } const bvh = new BVH(pos, n);
  /** First thing on the line from o along d (car frame): { p, n } or null. */
  const hit = (o, d, far = 30) => { if (!bvh.trace(o[0], o[1], o[2], d[0], d[1], d[2], far, false)) return null; const t = bvh.hitT; const q = bvh.hit * 12; let m = [bvh.t[q + 9], bvh.t[q + 10], bvh.t[q + 11]]; if (m[0] * d[0] + m[1] * d[1] + m[2] * d[2] > 0) m = m.map(v => -v); return { p: [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t], n: m, t }; };
  return hull = { hit };
}

export class CarSkin {
  constructor() {
    this.data = new Uint8Array(N * N * 4); this.pos = new Float32Array(N * N * 3); this.nor = new Int8Array(N * N * 3); this.ok = new Uint8Array(N * N); this.next = 0; this.dirty = true; this.v = new Float32Array(N * N * 3);
    for (let i = 0; i < N * N; i++) { const p = this.guess(i); this.pos.set(p, i * 3); } this.fill('dirty');
  }

  /** The ray that finds the spot of pixel i, and a rough guess of that spot. */
  ray(i) {
    const c = i % N; const row = Math.floor(i / N); const k = Math.floor(row / R); const u = (c + 0.5) / N; const v = (row % R + 0.5) / R;
    if (k === 0) return [[(v - 0.5) * wide, 2.4, (u - 0.5) * len], [0, -1, 0]]; if (k === 1) return [[2, v * tall, (u - 0.5) * len], [-1, 0, 0]]; if (k === 2) return [[-2, v * tall, (u - 0.5) * len], [1, 0, 0]];
    return u < 0.5 ? [[(u * 2 - 0.5) * wide, v * tall, 3], [0, 0, -1]] : [[(u * 2 - 1.5) * wide, v * tall, -3], [0, 0, 1]];
  }
  guess(i) { const [o, d] = this.ray(i); return d[1] ? [o[0], 1.0, o[2]] : d[0] ? [-d[0] * 0.88, o[1], o[2]] : [o[0], o[1], -d[2] * 2.05]; }

  /** Works out where each pixel lies, a few milliseconds at a time. Returns true when done. */
  prepare(ms = 6) {
    if (this.next >= N * N) return true; const h = carHull(); const t0 = performance.now(); let i = this.next;
    for (; i < N * N; i++) { if ((i & 255) === 0 && performance.now() - t0 > ms) break; const [o, d] = this.ray(i); const q = h.hit(o, d, 5); if (!q) continue; this.ok[i] = 1; this.pos.set(q.p, i * 3); for (let k = 0; k < 3; k++) this.nor[i * 3 + k] = Math.round(q.n[k] * 127); }
    this.next = i; if (i >= N * N) { this.fill(this.state); return true; } return false;
  }
  finish() { while (!this.prepare(1000)); }

  put(i) { for (let k = 0; k < 3; k++) this.data[i * 4 + k] = Math.round(this.v[i * 3 + k] * 255); }
  /** 'dirty' as it came in, 'steamed' = clean but wet, 'dry' = dull and dry, 'clean' = polished. */
  fill(state) {
    this.state = state; const { v, pos } = this;
    for (let i = 0; i < N * N; i++) {
      const x = pos[i * 3]; const y = pos[i * 3 + 1]; const z = pos[i * 3 + 2]; let d = 0; let w = 0;
      if (state === 'dirty') { const low = Math.max(0, 1 - Math.max(0, y - 0.25) / 0.75); d = 0.42 + 0.44 * low; for (const q of [CAR.zf, CAR.zr]) { const a = (q - z - 0.42) / 0.5; if (a > -0.6 && y < 1) d += 0.3 * Math.exp(-a * a * 1.5) * low; } if (z < -1.7) d += 0.12; if (y > 1.0) d = 0.48; d = Math.min(1, d); void x; }
      if (state === 'steamed') w = 0.85; v[i * 3] = d; v[i * 3 + 1] = w; v[i * 3 + 2] = state === 'dry' ? 0.35 : 0; this.put(i);
    }
    this.dirty = true;
  }

  /** Pixels whose spot passes test(p, n), for measuring progress. */
  /** Where one of the listed spots is that has not come near its goal yet (from the middle of what is left). */
  undone(list, ch, ok) { const q = list.filter(i => !ok(this.v[i * 3 + ch])); if (!q.length) return null; const i = q[q.length >> 1] * 3; return [this.pos[i], this.pos[i + 1], this.pos[i + 2]]; }
  region(test) { const out = []; const { pos, nor } = this; for (let i = 0; i < N * N; i++) if (this.ok[i] && test([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], [nor[i * 3] / 127, nor[i * 3 + 1] / 127, nor[i * 3 + 2] / 127])) out.push(i); return Int32Array.from(out); }
  mean(list, ch) { let s = 0; for (const i of list) s += this.v[i * 3 + ch]; return s / Math.max(1, list.length); }
  /** Changes a round spot of radius r about p: fn(values, offset, strength 0 … 1). Only pixels in `mask` (Uint8Array) when given. */
  brush(p, r, fn, mask = null) {
    const { pos } = this; const du = Math.ceil(r / len * N) + 1; const cu = (p[2] / len + 0.5) * N; const r2 = r * r;
    const area = (row0, c0, c1, r0, r1) => { for (let y = Math.max(0, Math.floor(r0)); y <= Math.min(R - 1, Math.ceil(r1)); y++) for (let x = Math.max(0, Math.floor(c0)); x <= Math.min(N - 1, Math.ceil(c1)); x++) { const i = (row0 + y) * N + x; if (mask && !mask[i]) continue; const a = pos[i * 3] - p[0]; const b = pos[i * 3 + 1] - p[1]; const c = pos[i * 3 + 2] - p[2]; const q = a * a + b * b + c * c; if (q >= r2) continue; fn(this.v, i * 3, 1 - q / r2); this.put(i); } };
    const vx = (p[0] / wide + 0.5) * R; const dx = r / wide * R + 1; const vy = p[1] / tall * R; const dy = r / tall * R + 1; area(0, cu - du, cu + du, vx - dx, vx + dx); if (p[0] > 0) area(R, cu - du, cu + du, vy - dy, vy + dy); else area(R * 2, cu - du, cu + du, vy - dy, vy + dy);
    const hx = r / wide * N / 2 + 1; const back = p[2] < 0 ? N / 2 : 0; const cx = (p[0] / wide + 0.5) * N / 2 + back; area(R * 3, Math.max(back, cx - hx), Math.min(back + N / 2 - 1, cx + hx), vy - dy, vy + dy); this.dirty = true;
  }
}
void T;
