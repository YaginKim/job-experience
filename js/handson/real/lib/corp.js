// Shared by the office tasks (standing up to bullying, job interview): printed cards, a smartphone, breathing, looking somebody in the eye, bowing, a picture in the mirror.
import { T, FONT, HALF, arm, board, draw, film, fit, follow, myHand, need, pull, surf, visitor, warn, workTable } from './store.js';
import * as P from '../../../world/real/corp-props.js';
import { BOW } from '../../../world/real/corp-layout.js';
import { Geo } from '../../../world/real/geo.js';
import { ask, say } from '../../kits/common.js';
import { sfx, sleep, anim, clamp } from '../../stage.js';

export { P, T, FONT, HALF, BOW, arm, ask, board, draw, film, fit, follow, myHand, need, pull, say, surf, visitor, warn, workTable };
export const { O, WHO } = P; export const PI = Math.PI;
const EMO = px => `${px}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
/** A line of text that may break in two so that it stays big. */
export function words(x, text, cx, cy, w, h, color = '#23303a', weight = 800) { const list = String(text).split('\n'); const px = Math.min(h / list.length * 0.84, h * 0.5 + (list.length === 1 ? h * 0.3 : 0)); let q = px; x.font = FONT(q, weight); const m = Math.max(...list.map(t => x.measureText(t).width)); if (m > w) q *= w / m; x.font = FONT(q, weight); x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; list.forEach((t, i) => x.fillText(t, cx, cy + (i - (list.length - 1) / 2) * q * 1.22)); }
/** Printed card that can be moved: { text, emoji }. Upright it faces +Z; flat = lying on a table. */
export function cardPart(st, { text, emoji = '', w = 0.32, h = 0.2, back = '#ffffff', edge = '#2f5f9e', ink = '#23303a' }, o = {}) {
  const { flat = false, ...rest } = o; const p = st.part({ geo: g => (flat ? g.box(w, 0.003, h, 0, 0, 0, O.white, { bev: 0.001 }) : g.box(w, h, 0.004, 0, -h / 2, -0.002, O.white, { bev: 0.001 })), obj: 'card', min: 110, ...rest });
  p.face = board(st, w, h, Math.max(300, Math.round(w * 1900)), (x, W2, H2, on = false) => { x.fillStyle = on ? '#ffd95a' : back; x.fillRect(0, 0, W2, H2); x.strokeStyle = edge; x.lineWidth = H2 * 0.05; x.strokeRect(0, 0, W2, H2); if (emoji && h > w * 0.4) { x.font = EMO(H2 * 0.36); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(emoji, W2 / 2, H2 * 0.28); words(x, text, W2 / 2, H2 * 0.71, W2 * 0.9, H2 * 0.44, ink); } else if (emoji) { x.font = EMO(H2 * 0.58); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(emoji, H2 * 0.62, H2 * 0.54); words(x, text, W2 * 0.5 + H2 * 0.5, H2 * 0.52, W2 - H2 * 1.4, H2 * 0.7, ink); } else words(x, text, W2 / 2, H2 * 0.52, W2 * 0.92, H2 * 0.78, ink); }, { parent: p.node, at: flat ? [0, 0.0034, 0] : [0, 0, 0.0028], rot: flat ? [-HALF, 0, 0] : [0, 0, 0], rough: 0.6 }); p.text = text; return p;
}
/** Waits until one of some things is tapped; wrong ones explain themselves. list = [{ p (Part or Spot), ok, why, note }]; note = kind words for a good second answer that is not the one wanted. */
export async function tapOne(st, list, obj) { st.allow(obj); return new Promise((res) => { const offs = []; let quiet = 0; list.forEach((q, i) => { st.scene.appendChild(q.p.el); offs.push(follow(st, q.p.el, { down() { if (q.ok) { offs.forEach(f => f()); st.stopGuide(); sfx.tap(); res(i); } else if (performance.now() > quiet) { quiet = performance.now() + 500; if (q.note) { sfx.pick(); st.toast(q.note, 2600); } else warn(st, q.why || '다시 생각해 봐요', 2600); } }, move() {}, up() {} }, { right: q.ok ? () => true : false, slow: list.length > 1 })); }); }); }
/** Turns a printed board towards the student. */
export function toEye(st, m) { const v = st.v3.clone(); m.parent.updateWorldMatrix(true, false); m.lookAt(m.parent.localToWorld(v.set(...st.lens.eye))); return m; }
/** The place that is d metres away behind a point of the task picture. */
export const ahead = (st, x, y, d) => { const e = st.lens.eye; const r = st.lens.ray(x, y); return [0, 1, 2].map(i => e[i] + r[i] * d); };

// ---------------------------------------------------------------- smartphone
/** A smartphone the student looks into. paint(x, W, H, state). near() = where the eye has to be. */
export function smartphone(st, at, tilt, paint, state) {
  const { w, h } = P.PHONE; const body = st.view.group(); body.position.set(...at); body.rotation.order = 'YXZ'; body.rotation.set(-HALF + tilt, 0, 0); st.view.mesh(draw(g => g.at(0, 0, -0.0045, () => P.phone(g), 0, HALF)), { parent: body }); const b = board(st, w, h, 620, (x, W2, H2, s = state) => { x.fillStyle = '#f3f6f8'; x.fillRect(0, 0, W2, H2); paint(x, W2, H2, s); }, { parent: body, rough: 0.12, at: [0, 0, 0.0052] }); body.updateWorldMatrix(true, false);
  const v = st.v3.clone(); const spot = (u, q, d = 0.006) => { v.set((u - 0.5) * w, (0.5 - q) * h, d); body.localToWorld(v); st.view.root.worldToLocal(v); return [v.x, v.y, v.z]; };
  const api = { body, spot, show(s) { Object.assign(state, s); b.redraw(state); }, near: (d = 0.4) => ({ eye: spot(0.5, 0.52, d), look: spot(0.5, 0.52, 0), fov: 27 }), /** keys = [{ u, v, w, h, ok, why, note }] in shares of the screen */ async press(keys, guide = false) { const ps = keys.map(k => ({ ...k, p: st.press([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => spot(k.u + a * k.w / 2, k.v + c * k.h / 2)), 'key', { min: 60 }) })); if (guide) st.guide('tap', ps.find(k => k.ok).p); const i = await tapOne(st, ps, 'key'); ps.forEach(k => k.p.remove()); return i; } }; return api;
}
/** Bits of a phone's screen. */
export const ui = {
  bar(x, W2, H2, t, c = '#2f5f9e') { x.fillStyle = c; x.fillRect(0, 0, W2, H2 * 0.115); fit(x, t, W2 / 2, H2 * 0.066, H2 * 0.05, 800, '#fff', W2 * 0.9); },
  row(x, W2, H2, v, { emoji = '👤', name, sub = '', dot = 0, back = '#ffffff' }) { x.fillStyle = back; x.fillRect(W2 * 0.03, H2 * (v - 0.075), W2 * 0.94, H2 * 0.15); x.font = EMO(H2 * 0.062); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(emoji, W2 * 0.14, H2 * v); fit(x, name, W2 * 0.27, H2 * (v - (sub ? 0.022 : 0)), H2 * 0.045, 800, '#23303a', W2 * 0.52, 'left'); if (sub) fit(x, sub, W2 * 0.27, H2 * (v + 0.034), H2 * 0.031, 600, '#6a7780', W2 * 0.66, 'left'); if (dot) { x.fillStyle = '#d6352b'; x.beginPath(); x.arc(W2 * 0.88, H2 * (v - 0.02), H2 * 0.026, 0, 7); x.fill(); fit(x, String(dot), W2 * 0.88, H2 * (v - 0.018), H2 * 0.034, 800, '#fff', W2 * 0.1); } },
  bubble(x, W2, H2, v, lines, time) { const hh = H2 * (0.045 * lines.length + 0.03); x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(W2 * 0.06, H2 * v, W2 * 0.74, hh, W2 * 0.04); x.fill(); lines.forEach((t, i) => fit(x, t, W2 * 0.11, H2 * (v + 0.037 + i * 0.045), H2 * 0.036, 700, '#23303a', W2 * 0.64, 'left')); fit(x, time, W2 * 0.06, H2 * v + hh + H2 * 0.02, H2 * 0.026, 700, '#c8322a', W2 * 0.6, 'left'); },
  key(x, W2, H2, u, v, w, h, t, c = '#2f5f9e', ink = '#fff') { x.fillStyle = c; x.beginPath(); x.roundRect(W2 * (u - w / 2), H2 * (v - h / 2), W2 * w, H2 * h, W2 * 0.035); x.fill(); words(x, t, W2 * u, H2 * v, W2 * w * 0.88, H2 * h * 0.74, ink); },
};

// ---------------------------------------------------------------- body and voice
/** Slow breathing: hold = in, let go = out, n times. The circle on the card grows and shrinks. */
export async function breathe(st, n, spot = [800, 520, 1.0], tip = '') {
  const at = ahead(st, ...spot); let k = 0; let done = 0; let inn = false; const m = toEye(st, board(st, 0.3, 0.3, 420, (x, W2) => { const c = W2 / 2; x.fillStyle = '#eef6f8'; x.fillRect(0, 0, W2, W2); x.strokeStyle = '#9fc6d2'; x.lineWidth = 6; x.setLineDash([14, 12]); x.beginPath(); x.arc(c, c, W2 * 0.43, 0, 7); x.stroke(); x.setLineDash([]); x.fillStyle = inn ? '#7cc0d2' : '#a9d8c4'; x.beginPath(); x.arc(c, c, W2 * (0.15 + 0.28 * k), 0, 7); x.fill(); words(x, inn ? '들이쉬기' : k > 0.02 ? '내쉬기' : '꾹 누르기', c, c, W2 * 0.4, W2 * 0.13, '#17414e'); }, { at, rough: 0.7 })); const h = st.part({ at, box: [-0.13, -0.13, -0.01, 0.13, 0.13, 0.01], obj: 'breath', min: 200 }); st.allow('breath'); const tell = () => st.hint(`${tip}<em>꾹 누르고</em> 숨을 들이쉬고, <em>손을 떼고</em> 천천히 내쉬어요 ${need(done, n)}`); tell(); st.guide('tap', h);
  await new Promise((res) => { const off = follow(st, h.el, { down() { inn = true; st.stopGuide(); }, move() {}, up() { inn = false; } }); let full = false; let was = -1; st.help(() => (k > 0 && !inn ? false : { kind: 'hold', a: h })); const tick = st.view.onTick((dt) => { const g = Math.min(0.05, dt); k = clamp(k + (inn ? g / 2.0 : -g / 2.2), 0, 1); if (k >= 1 && !full) { full = true; sfx.pick(); } if (full && k <= 0 && !inn) { full = false; done += 1; sfx.ok(); tell(); if (done >= n) { off(); tick(); res(); return; } } const q = Math.round(k * 40) + (inn ? 100 : 0); if (q !== was) { was = q; m.redraw(); } }); }); st.help(null); h.remove(); m.visible = false; await sleep(200);
}
/** Looks somebody in the eye for a while: the student keeps a finger on the face. */
export async function gaze(st, at, tip, ms = 1900) { const p = st.part({ at, box: [-0.09, -0.09, -0.05, 0.09, 0.09, 0.05], obj: 'eyes', min: 130 }); st.allow('eyes'); st.hint(tip); st.zone('eyes', p.x, p.y, 92, 92); st.guide('tap', p); let was = 0; await st.hold(p.el, ms, (k, down, edge) => { if (edge === 'start') { st.stopGuide(); sfx.pick(); } const n = Math.floor(k * 3); if (n > was) { was = n; st.floatText(p.x + 120, p.y - 60, String(Math.min(3, n))); sfx.chirp(); } }); st.zone('eyes'); p.remove(); }
/** Asks a question of one's own (not from the content file). options = [[text, right?, answer]]. */
export const quiz = (st, who, question, options, o = {}) => ask(st, { question, options: options.map(([text, correct, feedback]) => ({ text, correct, feedback })) }, { who, ...o });

/** Side view of a bow with the green part of the angle. */
export const bowGauge = (st, at, rot = [0, 0, 0], w = 0.36) => board(st, w, w, 520, (x, W2, H2, a = 0) => { const deg = a; const cx = W2 * 0.36; const cy = H2 * 0.62; const A = q => -HALF + q * PI / 180; x.fillStyle = '#fbfdfd'; x.fillRect(0, 0, W2, H2); x.lineWidth = W2 * 0.05; for (const [p, q, c] of [[0, BOW.from, '#dfe5e8'], [BOW.from, BOW.to, '#35b06a'], [BOW.to, BOW.top, '#e4a49e']]) { x.strokeStyle = c; x.beginPath(); x.arc(cx, cy, W2 * 0.44, A(p), A(q)); x.stroke(); } const ok = deg >= BOW.from && deg <= BOW.to; x.lineCap = 'round'; x.strokeStyle = '#26364f'; x.lineWidth = W2 * 0.075; x.beginPath(); x.moveTo(cx, H2 * 0.94); x.lineTo(cx, cy); x.stroke(); const s = Math.sin(deg * PI / 180); const c = Math.cos(deg * PI / 180); x.strokeStyle = ok ? '#2f8a62' : '#4a6a92'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + s * W2 * 0.25, cy - c * W2 * 0.25); x.stroke(); x.fillStyle = '#e2b08c'; x.beginPath(); x.arc(cx + s * W2 * 0.335, cy - c * W2 * 0.335, W2 * 0.06, 0, 7); x.fill(); fit(x, `${Math.round(deg)}도`, W2 * 0.74, H2 * 0.86, H2 * 0.13, 800, ok ? '#2f8a62' : '#23303a', W2 * 0.45); }, { at, rot, rough: 0.5 });
/** The student pulls down until the bow is right and keeps it for a moment. show(degrees) every change. */
export async function bowing(st, at, show, tip) {
  const h = st.part({ at, box: [-0.2, -0.2, -0.05, 0.2, 0.2, 0.05], obj: 'bow', min: 220 }); st.allow('bow'); st.hint(tip); const a = { x: h.x, y: h.y }; const goal = () => ({ x: a.x, y: Math.min(860, a.y + ((BOW.from + BOW.to) / 2 - d) / 0.165) }); let g = null; let d = 0; let keep = 0; let deep = false; st.guide('drag', a, goal()); st.help(() => ({ kind: 'drag', a, b: goal })); let snd = 0;
  await new Promise((res) => { const off = follow(st, h.el, { down(p) { g = { p, d }; st.stopGuide(); }, move(p) { if (!g) return; d = clamp(g.d + (p.y - g.p.y) * 0.165, 0, BOW.top); show(d); if (d > BOW.to + 9 && !deep) { deep = true; warn(st, `너무 깊이 숙였어요. <b>${BOW.from}~${BOW.to}도</b>면 돼요`, 2000); } if (d < BOW.to) deep = false; }, up() { g = null; } }); const tick = st.view.onTick((dt) => { if (d >= BOW.from && d <= BOW.to) { keep += dt; if (keep - snd > 0.35) { snd = keep; sfx.chirp(); } } else { keep = 0; snd = 0; } if (keep > 1.1) { off(); tick(); res(); } }); }); h.remove(); sfx.ok(); return d;
}
export const rise = (d, show) => anim(900, (t) => { show(d * (1 - t)); });

// ---------------------------------------------------------------- the student in the looking glass
/** paint(g) draws the person (frame of person()); the picture lies in the mirror M = { x, y, w, h, z }. */
export function reflect(st, paint, M = P.GLASS) {
  const K = M.h / 1.84; const g = new Geo(); paint(g); const base = Float32Array.from(g.p); const place = (out, a) => { const cs = Math.cos(a); const sn = Math.sin(a); for (let i = 0; i < base.length; i += 3) { let y = base[i + 1]; let z = base[i + 2] + 0.3; if (y > 0.92) { const q = y - 0.92; y = 0.92 + q * cs - z * sn * 0.6; z = z * cs + q * sn; } out[i] = clamp(M.x + base[i] * K, M.x - M.w / 2 + 0.004, M.x + M.w / 2 - 0.004); out[i + 1] = clamp(M.y + 0.02 + y * K, M.y + 0.003, M.y + M.h - 0.003); out[i + 2] = M.z + 0.012 + clamp(z + 0.2, 0, 0.75) * 0.05; } };
  place(g.p, 0); const mesh = st.view.mesh(g); const pos = mesh.geometry.attributes.position; return { mesh, bow(deg) { place(pos.array, deg * PI / 180); pos.needsUpdate = true; }, at: (x, y) => [M.x + x * K, M.y + 0.02 + y * K, M.z + 0.03] };
}
export const steady = (st, m, k = 0) => st.view.onTick((dt, t) => { m.scale.y = 1 + Math.sin(t * 1.6 + k) * 0.0025; });
/** Somebody who sits; react('yes' | 'no') nods or shakes. */
export function sitter(st, who, at, ry = 0, o = {}) { const m = st.put(g => P.seated(g, { ...who, ...o }), at, [0, ry, 0]); steady(st, m, at[0] * 3); return { mesh: m, react: kind => anim(700, (k) => { const a = Math.sin(k * PI * 4) * (1 - k); if (kind === 'no') m.rotation.z = a * 0.02; else m.rotation.x = Math.abs(a) * 0.035; }).then(() => { m.rotation.x = m.rotation.z = 0; }) }; }
