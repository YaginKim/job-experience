// Turns the path tracer's samples into one compact file: lightmap + light probes + prop occlusion.
import { describe, layoutKey, packCharts } from './workshop.js';
import { Tracer, vertexOcclusion, probeGrid, bare } from './tracer.js';

/** Splits the bake into small jobs that can run on any number of threads. */
export function planBake(place, sizes, spp, probeSpp) {
  const room = describe(place, t => sizes[t] || [0.8, 0.6]); const page = packCharts(room.charts); const grid = probeGrid(room); const jobs = [];
  room.charts.forEach((c, k) => { for (let y = 0; y < c.h; y += 8) jobs.push({ kind: 'lm', k, y0: y, y1: Math.min(c.h, y + 8), spp }); });
  for (let i = 0; i < grid.n; i += 64) jobs.push({ kind: 'probe', i0: i, i1: Math.min(grid.n, i + 64), spp: probeSpp });
  for (const t of new Set(room.props.map(p => p.type))) { jobs.push({ kind: 'ao', type: t }); if (room.props.find(p => p.type === t).geo.parts) jobs.push({ kind: 'ao', type: t, bare: true }); } // bare: as it looks once a close-up has cleared its table
  jobs.push({ kind: 'ao', type: '$statics' });
  return { room, page, grid, jobs };
}

export class BakeRunner {
  constructor(place, sizes, seed) { const p = planBake(place, sizes, 1, 1); this.room = p.room; this.grid = p.grid; this.seed = seed; }

  run(job) {
    if (job.kind === 'ao') { const g = job.type === '$statics' ? this.room.statics : this.room.props.find(p => p.type === job.type).geo; if (job.bare) return vertexOcclusion(bare(g), 40, 0.45); return vertexOcclusion(g, job.type === '$statics' ? 12 : 40, job.type === '$statics' ? 0.25 : 0.45); }
    this.tr ||= new Tracer(this.room, this.seed); const { tr } = this;
    tr.s = (Math.imul((job.k ?? 99) + 1, 73856093) ^ Math.imul((job.y0 ?? job.i0) + 1, 19349663)) >>> 0 || 1; // same job, same noise
    if (job.kind === 'lm') {
      const c = this.room.charts[job.k]; const out = new Float32Array((job.y1 - job.y0) * c.w * 10); let q = 0;
      for (let y = job.y0; y < job.y1; y++) for (let x = 0; x < c.w; x++, q += 10) out[q + 9] = tr.texel(c, x, y, job.spp, out, q);
      return out;
    }
    const out = new Float32Array((job.i1 - job.i0) * 37);
    for (let i = job.i0; i < job.i1; i++) { const p = this.grid.at(i); const q = (i - job.i0) * 37; out[q + 36] = tr.probe(p[0], p[1], p[2], job.spp, out, q); }
    return out;
  }
}

/** Shared-exponent RGB (the GPU's RGB9_E5 format). */
export function rgb9e5(r, g, b) {
  const mx = 65408; r = Math.min(mx, Math.max(0, r)); g = Math.min(mx, Math.max(0, g)); b = Math.min(mx, Math.max(0, b)); const m = Math.max(r, g, b);
  if (m < 1e-9) return 0; let e = Math.max(-16, Math.floor(Math.log2(m))) + 16; let d = 2 ** (e - 24); if (Math.floor(m / d + 0.5) === 512) { d *= 2; e++; }
  return ((e << 27) | (Math.floor(b / d + 0.5) << 18) | (Math.floor(g / d + 0.5) << 9) | Math.floor(r / d + 0.5)) >>> 0;
}
const f32 = new Float32Array(1); const u32 = new Uint32Array(f32.buffer);
export function half(v) {
  f32[0] = v; const x = u32[0]; const s = (x >>> 16) & 0x8000; const e = ((x >>> 23) & 255) - 112; const m = x & 0x7fffff;
  if (e <= 0) return e < -10 ? s : s | ((m | 0x800000) >> (14 - e)); if (e >= 31) return s | 0x7bff; return s | (e << 10) | (m >> 13);
}
export function unhalf(h) { const s = h & 0x8000 ? -1 : 1; const e = (h >> 10) & 31; const m = h & 1023; return e ? s * 2 ** (e - 15) * (1 + m / 1024) : s * 2 ** -14 * (m / 1024); }

function cleanChart(c, data, blur) { // data: w*h*10, the last value = share of rays that started inside a solid
  const { w, h } = c; const bad = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) bad[i] = data[i * 10 + 9] > 0.35 ? 1 : 0;
  for (let pass = 0; pass < 2; pass++) { // pull light in from the open side so furniture has no black rim
    const was = bad.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!was[i]) continue; let n = 0; const s = new Float64Array(9); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const u = x + b; const v = y + a; if (u < 0 || v < 0 || u >= w || v >= h || was[v * w + u]) continue; n++; for (let k = 0; k < 9; k++) s[k] += data[(v * w + u) * 10 + k]; } if (n) { for (let k = 0; k < 9; k++) data[i * 10 + k] = s[k] / n; bad[i] = 0; } }
  }
  for (let pass = 0; pass < 2; pass++) { // a texel far brighter or darker than everything around it is a stray sample, not light
    const src = data.slice(); const near = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let s = 0; s < 3; s++) {
      const i = (y * w + x) * 10 + s * 3; near.length = 0; for (let a = -1; a < 2; a++) for (let q = -1; q < 2; q++) { const u = x + q; const v = y + a; if ((a || q) && u >= 0 && v >= 0 && u < w && v < h) { const j = (v * w + u) * 10 + s * 3; near.push(src[j] + src[j + 1] + src[j + 2]); } }
      near.sort((a, b) => a - b); const top = near[Math.floor(near.length * 0.7)] * 1.25 + 1e-4; const l = src[i] + src[i + 1] + src[i + 2]; const low = near[Math.floor(near.length * 0.35)] * 0.88; if (l > top) for (let k = 0; k < 3; k++) data[i + k] = src[i + k] * top / l; else if (l < low) for (let k = 0; k < 3; k++) data[i + k] = l > 1e-6 ? src[i + k] * low / l : low / 3;
    }
  }
  for (let pass = 0; pass < blur; pass++) { // edge-keeping smoothing, per light set
    const src = data.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let s = 0; s < 3; s++) {
      const i = (y * w + x) * 10 + s * 3; const l = src[i] + src[i + 1] + src[i + 2] + 1e-4; let tw = 0; let r = 0; let g = 0; let b = 0;
      for (let a = -2; a < 3; a++) for (let q = -2; q < 3; q++) { const u = x + q; const v = y + a; if (u < 0 || v < 0 || u >= w || v >= h) continue; const j = (v * w + u) * 10 + s * 3; const m = src[j] + src[j + 1] + src[j + 2] + 1e-4; const d = Math.log(m / l) * (blur > 1 ? 2.5 : 5); const k = Math.exp(-(a * a + q * q) / 3 - d * d); tw += k; r += src[j] * k; g += src[j + 1] * k; b += src[j + 2] * k; }
      data[i] = r / tw; data[i + 1] = g / tw; data[i + 2] = b / tw;
    }
  }
}

/** Collects finished jobs and writes the file. */
export function assemble(plan, results, { blur = 1, key = '' } = {}) {
  const { room, page, grid, jobs } = plan; const size = page.width * page.height; const lm = new Uint32Array(size * 3);
  const charts = room.charts.map(c => new Float32Array(c.w * c.h * 10)); const pr = new Float32Array(grid.n * 37); const ao = [];
  jobs.forEach((j, i) => { const r = results[i]; if (j.kind === 'lm') charts[j.k].set(r, j.y0 * room.charts[j.k].w * 10); else if (j.kind === 'probe') pr.set(r, j.i0 * 37); else ao.push([j.type + (j.bare ? '~' : ''), r]); });
  room.charts.forEach((c, k) => { cleanChart(c, charts[k], blur); for (let y = -1; y <= c.h; y++) for (let x = -1; x <= c.w; x++) { const sx = Math.min(c.w - 1, Math.max(0, x)); const sy = Math.min(c.h - 1, Math.max(0, y)); const X = c.x + x; const Y = c.y + y; if (X < 0 || Y < 0 || X >= page.width || Y >= page.height) continue; const i = (sy * c.w + sx) * 10; for (let s = 0; s < 3; s++) lm[s * size + Y * page.width + X] = rgb9e5(charts[k][i + s * 3], charts[k][i + s * 3 + 1], charts[k][i + s * 3 + 2]); } });
  // probes stuck inside furniture borrow from their open neighbours
  for (let pass = 0; pass < 3; pass++) { const was = new Uint8Array(grid.n); for (let i = 0; i < grid.n; i++) was[i] = pr[i * 37 + 36] > 0.12 ? 1 : 0;
    for (let i = 0; i < grid.n; i++) { if (!was[i]) continue; const x = i % grid.nx; const y = Math.floor(i / grid.nx) % grid.ny; const z = Math.floor(i / (grid.nx * grid.ny)); let n = 0; const s = new Float64Array(36);
      for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const u = x + a; const v = y + b; const w = z + c; if (u < 0 || v < 0 || w < 0 || u >= grid.nx || v >= grid.ny || w >= grid.nz) continue; const j = u + grid.nx * (v + grid.ny * w); if (was[j]) continue; n++; for (let k = 0; k < 36; k++) s[k] += pr[j * 37 + k]; }
      if (n) { for (let k = 0; k < 36; k++) pr[i * 37 + k] = s[k] / n; pr[i * 37 + 36] = 0; } } }
  const ph = new Uint16Array(grid.n * 36); for (let i = 0; i < grid.n; i++) for (let k = 0; k < 36; k++) ph[i * 36 + k] = half(pr[i * 37 + k]);
  let o = 0; const aoInfo = {}; for (const [t, a] of ao) { aoInfo[t] = [o, a.length]; o += a.length; }
  const head = new TextEncoder().encode(JSON.stringify({ key, w: page.width, h: page.height, grid: [grid.nx, grid.ny, grid.nz], ao: aoInfo, aoLen: o }));
  const pad = (4 - (head.length % 4)) % 4; const total = 8 + head.length + pad + lm.byteLength + ph.byteLength + o; const buf = new ArrayBuffer(total); const dv = new DataView(buf); dv.setUint32(0, 0x31494757, true); dv.setUint32(4, head.length + pad, true);
  const u8 = new Uint8Array(buf); u8.fill(32, 8, 8 + head.length + pad); u8.set(head, 8); let q = 8 + head.length + pad; u8.set(new Uint8Array(lm.buffer), q); q += lm.byteLength; u8.set(new Uint8Array(ph.buffer), q); q += ph.byteLength; for (const [, a] of ao) { u8.set(a, q); q += a.length; }
  return buf;
}

export function readBake(buf) {
  const dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x31494757) throw new Error('빛 파일 형식이 달라요'); const hl = dv.getUint32(4, true); const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl))); let q = 8 + hl;
  const lm = new Uint32Array(buf, q, h.w * h.h * 3); q += lm.byteLength; const probes = new Uint16Array(buf, q, h.grid[0] * h.grid[1] * h.grid[2] * 36); q += probes.byteLength; const ao = {}; for (const [t, [o, n]] of Object.entries(h.ao)) ao[t] = new Uint8Array(buf, q + o, n);
  return { key: h.key, w: h.w, h: h.h, grid: h.grid, lm, probes, ao };
}
export { layoutKey };
