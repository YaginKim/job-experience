// Garments laid open on a table, so that one sees at once what they are: a T-shirt, a shirt, trousers. Neck or waist towards -Z.
import { Cloth, P, S, draw, legSheets, ssheet, surf, topSheets } from './shop.js';

const HALF = Math.PI / 2; const flat = (g, x, y, z, w, d, s) => g.box(w, 0.0016, d, x, y, z, s, { bev: 0 });
/** What one sees inside the neck: the back of the garment, and a rib or nothing round the front of it. */
const neck = (g, z, inner, rib, r = 0.08, deep = 0.052) => {
  g.skin((u, v) => { const a = Math.PI + u * Math.PI; return [Math.cos(a) * r * v, 0.0088, z - Math.sin(a) * deep * v]; }, 36, 1, inner, { two: true });
  if (rib) g.skin((u, v) => { const a = Math.PI + u * Math.PI; const k = 0.94 + 0.2 * v; return [Math.cos(a) * r * k, 0.009 + 0.0026 * Math.sin(v * Math.PI), z - Math.sin(a) * deep * (k + 0.08 * v)]; }, 36, 5, rib, { two: true });
};
/** A line of stitches: small dashes from a to b, both [x, z]. */
const stitch = (g, a, b, s, y = 0.0088, n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.009)) => { const r = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; g.at(a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t, () => g.box(0.0014, 0.0008, 0.0052, 0, 0, 0, s, { bev: 0 }), r); } };

const KINDS = {
  tee: { len: 0.56, label: [0, -0.262], make(st, o) { const c = P.DYE.pink; const s = P.cloth(c); new Cloth(st, topSheets(s, { back: P.cloth(P.shade(c, 0.86)), len: 0.56, half: 0.21 }), o); return (g) => { neck(g, -0.276, P.cloth(P.shade(c, 0.7)), P.cloth(P.shade(c, 0.93))); g.at(0, 0.0095, 0.035, () => g.print(0.19, 0.19, 0, 0, 0, ssheet('g3'), 0.9), 0, -HALF); const t = P.cloth(P.shade(c, 0.8)); stitch(g, [-0.2, 0.264], [0.2, 0.264], t); }; } },
  shirt: { len: 0.6, label: [0, -0.283], make(st, o) {
    const s = P.printed('bluestripe'); new Cloth(st, topSheets(s, { sleeve: 'long', len: 0.6, half: 0.205, cuff: [[0.272, 0.2], [0.352, 0.182]] }), o);
    return (g) => {
      const c = S.cream; neck(g, -0.297, P.cloth('#8fa6bf'), null, 0.07, 0.05); /* collar: two points that lie open */
      for (const k of [-1, 1]) g.skin((u, v) => [k * (0.006 + 0.082 * u ** 0.8 + 0.018 * v * u), 0.0105 + 0.006 * Math.sin(Math.min(1, v + 0.1) * 3), -0.245 - 0.062 * u + v * (0.024 + 0.036 * Math.sin(u * 2.6))], 14, 8, c, { two: true });
      flat(g, 0, 0.009, 0.03, 0.03, 0.532, c); for (let i = 0; i < 6; i++) g.cyl(0.0068, 0.0028, 0, 0.0106, -0.19 + i * 0.088, S.felt, { seg: 18 });
      flat(g, 0.108, 0.0088, -0.085, 0.092, 0.1, c); flat(g, 0.108, 0.0098, -0.128, 0.094, 0.016, S.white); /* pocket */
      for (const k of [-1, 1]) g.at(k * 0.31, 0.0085, 0.18, () => { g.box(0.084, 0.003, 0.04, 0, 0, 0, c, { bev: 0.001 }); g.cyl(0.005, 0.0024, k * -0.026, 0.003, 0, S.felt, { seg: 14 }); }, k * 0.22);
    };
  } },
  pants: { len: 0.64, label: [0.075, -0.3], make(st, o) {
    const s = P.printed('denim'); new Cloth(st, legSheets(s), o);
    return (g) => {
      const d = P.cloth('#3d5474'); const t = surf('#d9a45c', 0.7); const Z = -0.32; g.skin((u, v) => { const x = (u * 2 - 1) * (0.137 + 0.006 * v); return [x, 0.0095, Z + 0.002 + 0.034 * v + 0.005 * Math.cos(x * 9)]; }, 24, 3, d, { two: true }); /* waistband, loops, button, fly, pockets */
      for (const x of [-0.105, -0.05, 0.05, 0.105]) g.box(0.01, 0.0045, 0.044, x, 0.0095, Z + 0.022, d, { bev: 0.001 }); g.cyl(0.0105, 0.0035, 0, 0.0105, Z + 0.024, S.rail, { seg: 24 });
      stitch(g, [0, Z + 0.045], [0, -0.13], t); stitch(g, [0.022, Z + 0.045], [0.02, -0.18], t); stitch(g, [0.02, -0.18], [0.003, -0.158], t);
      for (const k of [-1, 1]) { stitch(g, [k * 0.075, Z + 0.042], [k * 0.092, Z + 0.09], t); stitch(g, [k * 0.092, Z + 0.09], [k * 0.15, Z + 0.112], t); stitch(g, [k * 0.055, 0.306], [k * 0.18, 0.306], t); stitch(g, [k * 0.008, -0.12], [k * 0.046, 0.29], t); }
    };
  } },
};

/** Lays the garment out at `at`. Returns its group (move it as a whole) and the place of its label, in metres from the group. */
export function layOut(st, kind, at) {
  const k = KINDS[kind]; const node = st.view.group(); node.position.set(...at); const trim = k.make(st, { parent: node, th: 0.006, wrinkle: 0.0011 }); st.view.mesh(draw(trim), { parent: node }); const label = [k.label[0], 0.0135, k.label[1]]; st.view.mesh(draw(P.careLabel), { parent: node, at: label, rot: [-1.42, 0, 0] }); return { node, label };
}
