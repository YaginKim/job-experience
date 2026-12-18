// Shared by the library tasks in the realistic room: books with printed covers and spines, glowing screens, labels.
import { surf, MAT } from '../../../world/real/geo.js';
import { bookBody } from '../../../world/real/lib-tools.js';
import { draw, FONT } from '../stage3.js';
import { board } from './meal.js';

export { board, draw, FONT };
export const HALF = Math.PI / 2;
export const INK = '#21302a'; export const DARK = '#24452f'; export const GREEN = '#3f7d47'; export const LIME = '#a8cf5a';
const lum = (c) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };

/** A glowing screen: like board(), but it gives light of its own. */
export function screen(st, w, h, px, paint, o = {}) { const s = st.view.sheet(px, Math.round(px * h / w), (x, W, H, ...a) => { paint(x, W, H, ...a); x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(0, 0, W, H); }); /* a screen is a lamp: kept a little dim so its colours survive the exposure */ const m = st.view.mesh(draw(g => g.patch([-w / 2, -h / 2, 0], [w, 0, 0], [0, h, 0], { c: [0.6, 0.6, 0.6], r: 0.12, m: 1, t: MAT.PRINT }, { max: 9, rect: [0, 0, 1, 1] })), { ...o, paper: s }); m.redraw = v => s.redraw(v); return m; }

/** Writes text that fits into max width. */
export function fit(x, t, cx, cy, px, wgt, color, max, al = 'center') { x.font = FONT(px, wgt); const m = x.measureText(t).width; if (m > max) x.font = FONT(px * max / m, wgt); x.fillStyle = color; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(t, cx, cy); }

/**
 * A book the student moves: spine (title, call-number label) towards +Z, front cover towards +X.
 * b = { title, call, color, w, h, d, damage: 'tear' | 'wet', kid, big }; big: a tall label with one part of the call number per line
 */
export function book(st, b, { at = [0, 0, 0], rot = [0, 0, 0], obj = '', min = 70, carry = null, wall = null, floor = null } = {}) {
  const w = b.w || 0.03; const h = b.h || 0.24; const d = b.d || 0.17; const color = b.color || '#3b5f8a'; const ink = lum(color) > 0.6 ? '#2a2a28' : '#f6f1e4';
  const p = st.part({ geo: g => bookBody(g, w, h, d, surf(color, 0.55)), at, rot, obj, min, carry, wall, floor });
  const [l1, l2] = String(b.call || '').split(' ').reduce((a, s, i, all) => (i < Math.ceil(all.length / 2) ? [a[0] + (a[0] ? ' ' : '') + s, a[1]] : [a[0], a[1] + (a[1] ? ' ' : '') + s]), ['', '']);
  p.spine = board(st, w, h, Math.max(48, Math.round(w * (b.big ? 4200 : 2400))), (x, W, H) => {
    x.fillStyle = color; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,.25)'); g.addColorStop(0.25, 'rgba(255,255,255,.08)'); g.addColorStop(0.85, 'rgba(0,0,0,.04)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.translate(W / 2, H * 0.05); x.rotate(HALF); fit(x, b.title, H * (b.big ? 0.25 : 0.3), 0, W * 0.5, b.big ? 800 : 700, ink, H * (b.big ? 0.48 : 0.58), 'center'); x.restore();
    if (b.call && b.big) { const rows = b.call.split(' '); const top = H * 0.56; const hh = H * 0.4; const step = hh * 0.86 / rows.length; x.fillStyle = '#fffefa'; x.fillRect(W * 0.04, top, W * 0.92, hh); rows.forEach((r, i) => fit(x, r, W / 2, top + step * (i + 0.56), Math.min(step * 0.92, W * 0.5), 900, r === '유' ? '#c8321c' : '#111', W * 0.84)); x.fillStyle = b.kid ? '#e7553b' : GREEN; x.fillRect(W * 0.04, top + hh * 0.9, W * 0.92, hh * 0.1); }
    else if (b.call) { const top = H * 0.7; x.fillStyle = '#fbfaf5'; x.fillRect(W * 0.08, top, W * 0.84, H * 0.25); fit(x, l1, W / 2, top + H * 0.06, W * 0.3, 800, '#151515', W * 0.78); fit(x, l2, W / 2, top + H * 0.14, W * 0.28, 700, '#151515', W * 0.78); x.fillStyle = b.kid ? '#e7553b' : GREEN; x.fillRect(W * 0.08, top + H * 0.2, W * 0.84, H * 0.035); }
  }, { parent: p.node, at: [0, h / 2, 0.0006], rough: 0.55 });
  p.cover = board(st, d, h, Math.round(d * 2200), (x, W, H) => {
    x.fillStyle = color; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.arc(W * 0.5, H * 0.6, W * 0.32, 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, 0, W * 0.06, H);
    fit(x, b.title, W / 2, H * 0.2, W * 0.13, 800, ink, W * 0.84);
    if (b.damage === 'wet') { x.fillStyle = 'rgba(214,196,160,.35)'; x.fillRect(0, H * 0.35, W, H * 0.65); const k = x.createRadialGradient(W * 0.6, H * 0.66, 4, W * 0.6, H * 0.66, W * 0.62); k.addColorStop(0, 'rgba(70,50,25,.55)'); k.addColorStop(0.7, 'rgba(120,90,45,.45)'); k.addColorStop(0.78, 'rgba(95,65,30,.85)'); k.addColorStop(0.83, 'rgba(0,0,0,0)'); x.fillStyle = k; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(120,90,50,.8)'; x.lineWidth = 3; for (let i = 0; i < 3; i++) { x.beginPath(); for (let a = 0; a < 7; a += 0.2) { const r = W * (0.3 + i * 0.06) + Math.sin(a * 5 + i) * 5; x.lineTo(W * 0.62 + Math.cos(a) * r, H * 0.62 + Math.sin(a) * r); } x.stroke(); } }
    if (b.damage === 'tear') { x.fillStyle = '#f3efe4'; x.beginPath(); x.moveTo(W, H * 0.45); for (let i = 0; i <= 10; i++) x.lineTo(W - W * 0.45 * i / 10 + (i % 2 ? 8 : -6), H * 0.45 + H * 0.55 * i / 10 + (i % 2 ? -6 : 7)); x.lineTo(W, H); x.fill(); x.strokeStyle = '#7a6a58'; x.lineWidth = 2; x.stroke(); x.strokeStyle = '#3a2a22'; x.lineWidth = 3; x.beginPath(); x.moveTo(W * 0.3, H * 0.35); x.lineTo(W * 0.45, H * 0.5); x.lineTo(W * 0.38, H * 0.62); x.stroke(); }
  }, { parent: p.node, at: [w / 2 + 0.0006, h / 2, -d / 2], rot: [0, HALF, 0], rough: 0.5 });
  p.size = [w, h, d]; p.info = b; return p;
}
export const SPINE_COLORS = ['#2f5a3c', '#7a2e2a', '#3b5f8a', '#d8a63a', '#5c7d47', '#913f4a', '#24485a', '#cf8a5c', '#4a3b5c', '#b4553b', '#2e5e6b', '#6b4a32'];
