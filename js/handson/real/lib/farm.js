// Shared by the farm tasks: gloved hands, clear plastic, shaking something, a hint with a counter, putting several things where they belong.
import { FONT, HALF, O, PI, T, ahead, arm, ask, board, cardPart, draw, film, fit, follow, myHand, need, pull, quiz, reflect, say, sitter, surf, tapOne, toEye, warn, words, workTable } from './corp.js';
import { bar, clearNear, dustPatch, hullOf, scatter, sweep } from './wash.js';
import { puff, rain } from './cafe.js';
import * as P from '../../../world/real/farm-props.js';
import { SEEDS, PACK } from '../../../world/real/farm-layout.js';
import { seedFace, packFace } from '../../../world/real/farm-atlas.js';
import { sfx, clamp, lerp } from '../../stage.js';

export { P, FONT, HALF, O, PI, T, SEEDS, PACK, seedFace, packFace, ahead, arm, ask, bar, board, cardPart, clearNear, clamp, draw, dustPatch, film, fit, follow, hullOf, lerp, myHand, need, puff, pull, quiz, rain, reflect, say, scatter, sitter, surf, sweep, tapOne, toEye, warn, words, workTable };
export const { F, KIND, SAND } = P;
/** The student's own gloved hand, coming from the viewer's side. */
export const glovedHand = (st, s = 1) => { const e = st.lens.eye; const m = arm(st, g => myHand(g, s, F.glove, F.gown, 1.04, 1.9), [e[0] + s * 0.6, e[1] - 0.6, e[2] - 0.1], [0, 0.012, 0.07]); m.off = () => { m.visible = false; }; return m; };
/** Clear plastic. */
export const clear = (st, geo, o = {}, a = 0.26) => st.view.mesh(draw(geo), { alpha: a, ...o });
/** Changes the hint only when the number in it changes. */
export function counter(st, tip) { let was = null; return (k) => { const n = Math.round(k * 20); if (n === was) return; was = n; st.root.querySelector('.hs-hint-text').innerHTML = `${tip} ${bar(k)}`; }; }
/** Takes hold of a thing and shakes it: progress grows with the way the finger goes. dir 'x' | 'y' | 'both'. */
export async function shake(st, part, { tip, small = '', dir = 'x', way = 2600, amp = 0.05, onMove, obj = 'shake' }) {
  part.unlock(obj); st.scene.appendChild(part.el); st.allow(obj); st.hint(`${tip}${small ? ` <small>${small}</small>` : ''}`); const say2 = counter(st, tip); const c = { x: part.x, y: part.y }; const p0 = [...part.p]; st.guide('drag', { x: c.x - (dir === 'y' ? 0 : 110), y: c.y - (dir === 'y' ? 80 : 0) }, { x: c.x + (dir === 'y' ? 0 : 110), y: c.y + (dir === 'y' ? 80 : 0) }); let amt = 0; let done = null;
  const fin = new Promise((r) => { done = r; }); const off = follow(st, part.el, { down() { st.stopGuide(); sfx.pick(); }, move(p, last) { if (!done) return; const dx = p.x - last.x; const dy = p.y - last.y; amt += dir === 'x' ? Math.abs(dx) : dir === 'y' ? Math.abs(dy) : Math.hypot(dx, dy); const k = Math.min(1, amt / way); const x = clamp((p.x - c.x) / 200, -1, 1); const y = clamp((p.y - c.y) / 200, -1, 1); part.set({ at: [p0[0] + (dir === 'y' ? 0 : x * amp), p0[1] - (dir === 'x' ? 0 : y * amp), p0[2]] }); onMove?.(k, x, y); say2(k); if (k >= 1) { const f = done; done = null; f(); } }, up() {} });
  await fin; off(); st.stopGuide(); part.lock(); await part.to({ at: p0 }, 220);
}
/** Lets several things be dragged in any order; each may go to one of the places. fits(i, k) → true, or the reason why not. land(i, k) puts it down. */
export async function deal(st, parts, spots, { obj, fits, land, say: tell, r = 120, zone = [70, 46] }) {
  st.allow(obj); const zs = spots.map(s => ({ ...st.xy(s), r })); zs.forEach((z, k) => st.zone(`d${k}`, z.x, z.y, ...zone)); st.guide('drag', parts[0], zs[Math.max(0, spots.findIndex((_, k) => fits(0, k) === true))]); let n = 0; tell?.(0);
  await Promise.all(parts.map(async (p, i) => { const home = { ...p.home(), r: 0 }; for (;;) { const k = await st.drag(p, { zones: zs, right: () => spots.findIndex((_, q) => fits(i, q) === true) }); st.stopGuide(); const ok = fits(i, k); if (ok === true) { p.lock(); await land(i, k); n += 1; tell?.(n); return; } warn(st, ok, 2400); await p.to(home, 340); } }));
  zs.forEach((_, k) => st.zone(`d${k}`));
}
export { sfx };
