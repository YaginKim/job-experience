// Shared by the cafeteria tasks in the realistic room: the pupils, see-through films, small prints, falling water.
import { anim, lerp, ease } from '../../stage.js';
import { draw, FONT } from '../stage3.js';
import { Geo } from '../../../world/real/geo.js';
import { person, T } from '../../../world/real/meal-tools.js';
import { SERVE } from '../../../world/real/meal-props.js';
import { pillow } from '../../../world/real/cafe-props.js';
import { column } from '../../../world/real/cafe-tools.js';

export { T, FONT, draw };
export const HALF = Math.PI / 2;

/** How see-through a mesh made with alpha is; 0 hides it. */
export const fade = (m, a) => { m.visible = a > 0.01; m.material.uniforms.uAlpha.value = Math.min(0.99, a); return m; };
/** A see-through layer (dirt, milk, foam, wet floor). */
export const film = (st, geo, a, o = {}) => { const m = st.view.mesh(draw(geo), { alpha: 0.99, ...o }); m.full = a; m.set = k => fade(m, a * k); return m.set(1); };
/** Canvas print in the room. draw(x, w, h, o) */
export function board(st, w, h, px, paint, o = {}) { const s = st.view.sheet(px, Math.round(px * h / w), paint); const m = st.view.mesh(draw(g => g.print(w, h, 0, 0, 0, [0, 0, 1, 1], o.rough ?? 0.6)), { ...o, paper: s }); m.redraw = v => s.redraw(v); return m; }
/** White sheet with a coloured head line: the look of every form in the kitchen. */
export function form(x, w, h, title, color = '#1d5fa8') { x.fillStyle = '#fdfdfb'; x.fillRect(0, 0, w, h); x.fillStyle = color; x.fillRect(0, 0, w, h * 0.16); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(h * 0.1, 800); x.fillText(title, w / 2, h * 0.085); }

const COATS = { navy: '#39506b', mustard: '#c8933a', green: '#4e8562', grey: '#7c838c' };
/** A pupil (or the cook) standing in the room. */
export function somebody(st, { coat = 'navy', sweater, at = [0, 0, 0], ry = 0, ...opt } = {}) {
  const m = st.put(g => person(g, { sweater: sweater || { ...T.gown, c: surfOf(COATS[coat] || coat) }, ...opt }), at, [0, ry, 0]); const base = [...at]; st.view.onTick((dt, t) => { m.scale.y = 1 + Math.sin(t * 0.0016) * 0.003; });
  return {
    mesh: m, /** walks in a straight line; parts given along go with them */
    walk(x, ms = 900, along = []) { const a = m.position.x; const p0 = along.map(p => p.p[0]); return anim(ms, (k) => { m.position.x = lerp(a, x, k); m.position.y = base[1] + Math.abs(Math.sin(k * 10)) * 0.012 * (1 - k); along.forEach((p, i) => { p.set({ at: [p0[i] + m.position.x - a, p.p[1], p.p[2]] }); }); }, ease.io); },
    react(kind) { return anim(700, (k) => { const a = Math.sin(k * Math.PI * 4) * (1 - k); m.rotation.y = ry + (kind === 'no' ? a * 0.09 : 0); m.rotation.x = kind === 'no' ? 0 : Math.abs(a) * 0.05; }); },
  };
}
const surfOf = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map(v => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); };

/** One's own picture in a mirror: half as big, as flat as the glass, cut off at its edges. box = [x0, x1, y0, y1], z = the glass. */
export function reflection(st, opt, [x0, x1, y0, y1], z) {
  const g = new Geo(); person(g, opt); const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2 + 0.01; const c = (v, a, b) => Math.min(b, Math.max(a, v));
  for (let i = 0; i < g.p.length; i += 3) { g.p[i] = c(cx + g.p[i] * 0.5, x0, x1); g.p[i + 1] = c(cy + (g.p[i + 1] - 1.61) * 0.5, y0, y1); g.p[i + 2] = z + 0.008 + c(g.p[i + 2] + 0.3, -0.2, 0.5) * 0.035; }
  return st.view.mesh(g);
}

/** An arm of one's own whose hand can be put anywhere; it always comes from the shoulder. drop = where in the hand the held thing lies. */
export function arm(st, geo, shoulder, drop = [0, 0.015, 0.045]) { const m = st.put(geo); const v = st.v3.clone(); m.visible = false; m.reach = (at) => { m.position.set(...at); m.parent.updateWorldMatrix(true, false); m.lookAt(m.parent.localToWorld(v.set(...shoulder))); m.translateY(drop[1]); m.translateZ(drop[2]); m.visible = true; return m; }; return m; }

/** Running water: a column from `from` down to y, with drops jumping off where it lands. */
export function tapWater(st, from, r = 0.0075) {
  const m = film(st, column(T.water), 0.5); m.visible = false; const drops = Array.from({ length: 14 }, () => { const d = film(st, g => pillow(g, 0.006, 0.006, 0.006, 0, 0, 0, T.water, { e: 1, nu: 8, nv: 6 }), 0.6); d.visible = false; return d; }); let y = null; let t0 = 0;
  st.view.onTick(() => { const on = y != null; m.visible = on; const t = performance.now() / 1000; const top = on ? lerp(from[1], y, Math.min(1, (t - t0) * 6)) : 0; if (on) { const w = r + Math.sin(t * 50) * 0.0003; m.position.set(from[0], top, from[2]); m.scale.set(w, from[1] - top, w); } drops.forEach((d, i) => { const q = (t * 2.4 + i / 14) % 1; const a = i * 2.4; d.visible = on && t - t0 > 0.2; d.position.set(from[0] + Math.sin(a) * 0.08 * q, y + 0.06 * q - 0.16 * q * q, from[2] + Math.cos(a) * 0.07 * q); }); });
  return { on(to) { y = to; t0 = performance.now() / 1000; }, off() { y = null; } };
}

/** A lump of suds: n bubbles round the points given by spot(i) → [x, y, z, size]; set(0 … 1) grows and shrinks it. */
export function suds(st, parent, n, spot) { const b = draw(g => pillow(g, 1, 1, 1, 0, -0.5, 0, T.foam, { e: 1, nu: 12, nv: 8 })); const ms = Array.from({ length: n }, (_, i) => { const [x, y, z, s] = spot(i); const m = st.view.mesh(b, { parent, at: [x, y, z] }); m.full = s; return m; }); const set = (k) => { ms.forEach((m, i) => { const q = Math.max(0, Math.min(1, k * 1.7 - (i % 9) * 0.08)); m.visible = q > 0.02; m.scale.setScalar(m.full * Math.max(0.01, q)); }); }; set(0); return { set, ms }; }

/** Other names on the signs that stand on the shelf of the serving line: names = { place: [text, colour] }. */
export function signs(st, names) { for (const [i, [text, color]] of Object.entries(names)) board(st, 0.202, 0.202, 320, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = color; x.fillRect(0, 0, w, h * 0.19); x.fillStyle = '#20262c'; x.textAlign = 'center'; x.textBaseline = 'middle'; const l = text.split(' '); let q = h * 0.36; x.font = FONT(q, 800); const m = Math.max(...l.map(s => x.measureText(s).width)); q = Math.min(q, q * w * 0.84 / m, h * 0.7 / l.length / 1.1); x.font = FONT(q, 800); l.forEach((s, k) => x.fillText(s, w / 2, h * 0.6 + (k - (l.length - 1) / 2) * q * 1.12)); }, { at: [SERVE.wells[i], SERVE.top + 0.118, SERVE.guard + 0.1125] }); }

/** A small standing sign with one line of text. */
export const card = (st, text, w, h, at, { rot = [-0.32, 0, 0], back = '#ffffff', ink = '#1d4f8f', parent } = {}) => board(st, w, h, Math.round(w * 2600), (x, W, H) => { x.fillStyle = back; x.fillRect(0, 0, W, H); x.strokeStyle = ink; x.lineWidth = H * 0.06; x.strokeRect(0, 0, W, H); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; let q = H * 0.66; x.font = FONT(q, 800); const m = x.measureText(text).width; if (m > W * 0.9) { q *= W * 0.9 / m; x.font = FONT(q, 800); } x.fillText(text, W / 2, H * 0.54); }, { at, rot, parent });
