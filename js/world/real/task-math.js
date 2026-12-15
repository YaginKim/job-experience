// The sums behind a task close-up: from a spot in the room to a spot on the 1600 × 900 task
// picture and back. Everything is in the task's own frame (metres, floor y = 0, +Z towards the student).
export const VW = 1600;
export const VH = 900;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };

export function taskLens({ eye, look, fov = 42 }) {
  const f = unit(sub(look, eye)); const r = unit(cross(f, [0, 1, 0])); const u = cross(r, f); const k = Math.tan(fov * Math.PI / 360);
  const lens = {
    eye, f, r, u, k,
    /** where a point shows up on the task picture */
    project(p) { const v = sub(p, eye); const d = Math.max(1e-3, dot(v, f)); return { x: VW / 2 + dot(v, r) / d / k * VH / 2, y: VH / 2 - dot(v, u) / d / k * VH / 2, d }; },
    ray(x, y) { const a = (x - VW / 2) / (VH / 2) * k; const b = (VH / 2 - y) / (VH / 2) * k; return [0, 1, 2].map(i => f[i] + r[i] * a + u[i] * b); },
    /**
     * Where a thing held under the finger is: on an upright sheet at depth `wall`, and once the finger
     * is below the edge where that sheet meets the table (height `floor`), sliding along the table.
     */
    fold(x, y, { floor = 0, wall = 0 } = {}) {
      const d = lens.ray(x, y); const t = (wall - eye[2]) / d[2]; const p = [0, 1, 2].map(i => eye[i] + d[i] * t);
      if (t > 0 && p[1] >= floor) return p;
      const q = (floor - eye[1]) / Math.min(-1e-4, d[1]); return [eye[0] + d[0] * q, floor, eye[2] + d[2] * q];
    },
    /** vertical field of view that keeps the whole 16:9 picture on a screen of this shape */
    fovFor(aspect) { return Math.atan(aspect >= VW / VH ? k : k * VW / VH / aspect) * 360 / Math.PI; },
  };
  return lens;
}

/** Outline around a set of points (gift wrapping is enough for the 8 corners of a box). */
export function hull(pts) {
  const P = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y); if (P.length < 3) return P;
  const half = (list) => { const h = []; for (const p of list) { while (h.length > 1) { const a = h[h.length - 2]; const b = h[h.length - 1]; if ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) <= 0) h.pop(); else break; } h.push(p); } h.pop(); return h; };
  return [...half(P), ...half(P.reverse())];
}

/** Grows an outline so a finger can hit it: `pad` all round and at least `min` across. */
export function fingerShape(pts, pad = 10, min = 84) {
  const h = hull(pts); const xs = h.map(p => p.x); const ys = h.map(p => p.y); const x0 = Math.min(...xs); const x1 = Math.max(...xs); const y0 = Math.min(...ys); const y1 = Math.max(...ys);
  const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2; const w = Math.max(1, x1 - x0); const t = Math.max(1, y1 - y0); const a = Math.max(w + pad * 2, min) / w; const b = Math.max(t + pad * 2, min) / t;
  return h.map(p => ({ x: cx + (p.x - cx) * a, y: cy + (p.y - cy) * b }));
}
