// The owner of the car, who comes to fetch it: a stout man with wavy parted hair and browline glasses, in a tweed jacket over a black waistcoat.
// Same frame as person() in meal-tools.js: standing, facing +Z, feet on the floor, the body 0.3 m behind the origin. Metres.
import { MAT, surf } from './geo.js';
import { STOUT } from './cafe-tools.js';
import { person, ARM_Y } from './meal-tools.js';
import { pillow } from './cafe-props.js';

const { FABRIC, METAL } = MAT; const HALF = Math.PI / 2; const Y = ARM_Y + 0.44; const Z = -0.3; const HEAD = Y + 0.067; // shoulders, middle of the body, chin
const S = {
  tweed: surf('#6f604b', 0.95, 0, FABRIC), lapel: surf('#7c6c55', 0.95, 0, FABRIC), seam: surf('#54483a', 0.95, 0, FABRIC), black: surf('#1a1c20', 0.88, 0, FABRIC), shirt: surf('#efe5cc', 0.85, 0, FABRIC), edge: surf('#cdbf9f', 0.9, 0, FABRIC), tie: surf('#3f2c29', 0.9, 0, FABRIC), stripe: surf('#e2a526', 0.85, 0, FABRIC),
  hair: surf('#1b181b', 0.42), red: surf('#6b1722', 0.2), gold: surf('#d8b25a', 0.22, 1, METAL), smile: surf('#8e4c41', 0.55), button: surf('#33363b', 0.3), shoe: surf('#201a18', 0.35),
};

/** Browline glasses: a thick dark red bar over each eye, a thin gold wire below. Origin = the bridge, facing +Z; ears = where the arms end. */
export function browline(g, { ears = [0.087, 0.105] } = {}) {
  const a = 0.0232; const at = (t) => { const s = Math.sin(t); return [Math.cos(t) * a, s * (s > 0 ? 0.0172 : 0.021), 0]; };
  for (const s of [-1, 1]) {
    const arc = (t0, t1, n) => Array.from({ length: n + 1 }, (_, i) => { const p = at(t0 + (t1 - t0) * i / n); return [p[0] * s, p[1], p[2]]; });
    g.at(s * 0.0335, 0, -0.0045, () => {
      g.tube(arc(0.1, -Math.PI - 0.1, 18), 0.0011, S.gold, { seg: 8, steps: 3 }); const top = arc(0.12, Math.PI - 0.12, 14); g.tube(top, 0.0021, S.red, { seg: 10, steps: 3 }); g.tube(top.slice(1, 13).map(p => [p[0], p[1] + 0.002, p[2]]), 0.0026, S.red, { seg: 10, steps: 3 });
      g.at(s * (a + 0.001), 0.009, 0, () => { g.box(0.008, 0.008, 0.005, 0, -0.004, -0.001, S.red, { bev: 0.001 }); g.box(0.003, 0.003, 0.0006, 0, -0.0015, 0.0017, S.gold, { bev: 0 }); });
    }, s * 0.22);
    g.tube([[s * 0.0585, 0.009, -0.012], [s * (ears[0] - 0.004), 0.009, -0.04], [s * ears[0], 0.007, -ears[1]], [s * (ears[0] - 0.001), -0.008, -ears[1] - 0.012]], 0.0021, S.red, { seg: 8, steps: 5 }); g.tube([[s * 0.0105, -0.004, -0.001], [s * 0.0085, -0.009, -0.004]], 0.0008, S.gold, { seg: 6, steps: 3 });
  }
  g.tube([[-0.0115, 0.004, 0], [0, 0.0075, 0.002], [0.0115, 0.004, 0]], 0.0014, S.gold, { seg: 8, steps: 5 });
}

/** The body at height y above the shoulders: [z, rx, rz], the same curve as Geo.loft draws. */
const TABLE = (() => {
  const out = []; const n = STOUT.length - 1; const r = q => STOUT[Math.max(0, Math.min(n, q))];
  for (let k = 0; k <= n * 12; k++) { const f = k / 12; const i = Math.min(n - 1, Math.floor(f)); const t = f - i; out.push([1, 2, 3, 4].map((j) => { const [a, b, c, d] = [r(i - 1)[j], r(i)[j], r(i + 1)[j], r(i + 2)[j]]; const m = 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); return Math.max(Math.min(b, c), Math.min(Math.max(b, c), m)); })); }
  return out;
})();
const ringAt = (y) => { let i = TABLE.findIndex(r => r[0] >= y); if (i < 0) i = TABLE.length - 1; if (i === 0) return TABLE[0].slice(1); const [a, b] = [TABLE[i - 1], TABLE[i]]; const t = Math.min(1, (y - a[0]) / Math.max(1e-6, b[0] - a[0])); return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * t); };
const pow = v => Math.sign(v) * Math.abs(v) ** 0.94;
/** A spot on the body, `off` metres outside it: a = the way it faces (0 = front, + = his left). */
const on = (a, y, off) => { const [z, rx, rz] = ringAt(y); return [pow(Math.sin(a)) * (rx + off), Y + y, Z + z + pow(Math.cos(a)) * (rz + off)]; };
/** The same, but `x` metres beside the middle of the front. */
const beside = (x, y, off) => { const r = ringAt(y)[1] + off; return on(Math.asin(Math.max(-1, Math.min(1, Math.sign(x) * (Math.abs(x) / r) ** (1 / 0.94)))), y, off); };
/** The jacket hangs straight down from the belly instead of following the legs. */
const coat = (a, y, off) => { const [z, rx, rz] = ringAt(Math.max(-0.46, y)); const k = Math.max(0, -0.46 - y); const w = off + k * 0.03; return [pow(Math.sin(a)) * (rx + w), Y + y, Z + z - k * 0.05 + pow(Math.cos(a)) * (rz + w) + 0.004 * k * Math.sin(a * 9)]; };
const open = y => (y > -0.02 ? 0.62 + (0.02 + y) * 2 : y > -0.3 ? 0.62 - (-0.02 - y) * 0.45 : 0.494 + (-0.3 - y) * 0.42); // half the gap at the front, as an angle

function suit(g) {
  const top = 0.042; const low = -0.78;
  g.skin((u, v) => { const y = 0.036 - v * 0.29; const w = 0.92 * (1 - v) ** 0.9 + 0.01 + 0.6 * Math.max(0, 1 - v * 6); return on((u - 0.5) * 2 * w, y, 0.004); }, 22, 22, S.shirt, { two: true }); // shirt in the V of the waistcoat
  for (const s of [-1, 1]) { const wing = (u, v) => { const p = beside(s * (0.011 + 0.026 * v + u * (0.05 - 0.018 * v)), 0.036 - v * 0.062 - u * 0.004, 0.008 + 0.006 * Math.sin(v * 2)); return [p[0], p[1] + 0.008 * (1 - v), p[2]]; }; g.skin(wing, 8, 10, S.shirt, { two: true }); g.tube(Array.from({ length: 15 }, (_, i) => (i < 9 ? wing(0, i / 8) : wing((i - 8) / 6, 1))), 0.0011, S.edge, { seg: 6, steps: 2 }); } // collar
  const band = (y0, y1, m, off) => g.skin((u, v) => { const y = y0 + (y1 - y0) * v; const w = 0.0135 + 0.055 * Math.min(0.24, 0.02 - y); return beside((u - 0.5) * 2 * w, y, off + 0.003 * (1 - (2 * u - 1) ** 2)); }, 8, 6, m, { two: true });
  const cuts = [0.02, -0.115, -0.127, -0.133, -0.145, -0.151, -0.163, -0.196, -0.208, -0.25]; for (let i = 0; i < cuts.length - 1; i++) band(cuts[i], cuts[i + 1], i % 2 ? S.stripe : S.tie, 0.011); // striped tie
  { const p = on(0, 0.012, 0.008); g.at(p[0], p[1], p[2], () => g.loft([[0, -0.016, 0.004, 0.0125, 0.008], [0, -0.012, 0.004, 0.014, 0.01], [0, 0.012, 0, 0.0185, 0.0115], [0, 0.017, -0.001, 0.017, 0.009]], S.tie, { seg: 24, box: 0.7 }), 0, -0.45); }
  for (let i = 0; i < 5; i++) { const p = on(0, -0.285 - i * 0.068, 0); g.at(p[0], p[1], p[2], () => g.cyl(0.0075, 0.004, 0, 0, 0, S.button, { seg: 14 }), 0, HALF); } // waistcoat buttons
  g.tube(Array.from({ length: 13 }, (_, i) => { const t = i / 12; return beside(0.004 + 0.104 * t, -0.285 - 0.15 * t - 0.055 * Math.sin(t * Math.PI), 0.005); }), 0.0019, S.gold, { seg: 6, steps: 3, rib: 0.0009 }); // watch chain to the pocket
  g.skin((u, v) => { const y = top + (low - top) * v; const o = open(y); return coat(o + u * (2 * Math.PI - 2 * o), y, 0.012 + 0.012 * Math.min(1, v * 3)); }, 72, 34, S.tweed, { two: true });
  for (const s of [-1, 1]) {
    g.skin((u, v) => { const y = top - v * 0.33; const w = 0.44 * Math.min(1, 0.45 + v * 2.2) * (1 - v) ** 0.55 * (v > 0.2 && v < 0.27 ? 0.9 : 1); return coat(s * (open(y) - 0.012 + u * w), y, 0.02 + 0.012 * Math.min(1, v * 3) + 0.006 * Math.sin(u * Math.PI)); }, 10, 26, S.lapel, { two: true }); // lapels
    g.tube(Array.from({ length: 24 }, (_, i) => { const y = -0.3 + (low + 0.3) * i / 23; return coat(s * open(y), y, 0.024); }), 0.0028, S.seam, { seg: 6, steps: 2 });
    g.skin((u, v) => coat(s * (0.86 + u * 0.62), -0.56 - v * 0.17, 0.031), 10, 6, S.lapel, { two: true }); g.tube(Array.from({ length: 9 }, (_, i) => coat(s * (0.86 + i / 8 * 0.62), -0.56, 0.032)), 0.0026, S.seam, { seg: 6, steps: 2 }); // pockets
  }
  g.tube(Array.from({ length: 49 }, (_, i) => { const o = open(low); return coat(o + i / 48 * (2 * Math.PI - 2 * o), low, 0.024); }), 0.003, S.seam, { seg: 6, steps: 1 }); // hem
}

/** Locks that sweep from the parting (on his right) over the forehead to both sides. a = the way a spot of the hair faces. */
function locks(g) {
  const at = (a, y, out) => { const d = Math.max(0, (y - 0.125) / 0.122); const q = Math.sqrt(Math.max(0.02, 1 - d * d)); return [Math.sin(a) * (0.0945 * q + out), HEAD + y, Z - 0.002 + Math.cos(a) * (0.1035 * q + out)]; };
  const lock = (a0, y0, a1, y1, r, k) => g.tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return at(a0 + (a1 - a0) * t, y0 + (y1 - y0) * t ** 1.7 + 0.0035 * Math.sin(t * 6.5 + k), -r * 0.45 - (t > 0.9 ? 0.002 : 0)); }), r, S.hair, { seg: 10, steps: 4 });
  for (let i = 0; i < 9; i++) lock(-0.5 + i * 0.03, 0.2 + i * 0.0035, 0.1 + i * 0.15, 0.15 - 0.012 * Math.min(1, i / 4), 0.0068 - (i % 3) * 0.0009, i * 0.7);
  for (let i = 0; i < 5; i++) lock(-0.62 - i * 0.05, 0.2 + i * 0.004, -0.86 - i * 0.13, 0.152 - i * 0.013, 0.006 - (i % 2) * 0.0008, i);
}

export function carOwner(g) {
  person(g, { sweater: S.black, sleeve: S.tweed, cuff: S.shirt, collar: S.shirt, pants: S.black, shoe: S.shoe, hair: S.hair, stout: true, parted: true });
  g.tube([[-0.0265, 0.0525, 0.0895], [-0.016, 0.0465, 0.0935], [0, 0.0443, 0.0948], [0.016, 0.0465, 0.0935], [0.0265, 0.0525, 0.0895]].map(p => [p[0], HEAD + p[1], Z + p[2]]), 0.0012, S.smile, { seg: 8, steps: 5 }); // a small smile
  suit(g); locks(g); g.at(0, HEAD + 0.105, Z + 0.1075, () => browline(g));
}
