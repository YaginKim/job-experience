// Shared by the convenience store tasks: goods as movable things, labels, buttons on a tablet.
import { P as Shop, T, FONT, HALF, arm, board, card, draw, fade, film, fit, follow, isIt, mix3, myHand, need, paw, person, pull, screen, sort, surf, visitor, warn, won } from './shop.js';
import * as P from '../../../world/real/store-props.js';
import { GOODS, STORE_NAME, TODAY } from '../../../world/real/store-layout.js';

export { P, Shop, T, FONT, HALF, GOODS, STORE_NAME, TODAY, arm, board, card, draw, fade, film, fit, follow, isIt, mix3, myHand, need, paw, person, pull, screen, sort, surf, visitor, warn, won };
export const { D } = P; export const nameOf = k => GOODS[k][0]; export const sizeOf = k => GOODS[k][6];
/** One good that can be moved. */
export const goodPart = (st, key, at, o = {}) => Object.assign(st.part({ geo: g => P.good(g, key, true), at, obj: 'good', min: 92, carry: { lift: 0.07 }, ...o }), { key });
/** Printed card of any size: lines = [[text, height share, colour, weight]] from top to bottom. */
export const note = (st, w, h, lines, o = {}) => board(st, w, h, Math.round(Math.max(w, 0.08) * 2400), (x, W, H) => { x.fillStyle = o.back || '#ffffff'; x.fillRect(0, 0, W, H); if (o.edge) { x.strokeStyle = o.edge; x.lineWidth = H * 0.05; x.strokeRect(0, 0, W, H); } const all = lines.reduce((a, l) => a + l[1], 0); let y = (1 - all) / 2; for (const [t, k, c = '#23272b', b = 800] of lines) { fit(x, t, W / 2, H * (y + k / 2), H * k * 0.82, b, c, W * 0.92); y += k; } }, { rough: 0.6, ...o });
/** Table on wheels that stands in front of a shelf during a task. */
export const workTable = (w, d, h) => (g) => { g.box(w, 0.03, d, 0, h - 0.03, 0, D.white, { bev: 0.005, max: 0.3 }); for (const a of [-1, 1]) for (const b of [-1, 1]) { g.box(0.03, h - 0.09, 0.03, a * (w / 2 - 0.04), 0.06, b * (d / 2 - 0.04), D.steel, { bev: 0.004 }); g.at(a * (w / 2 - 0.04) - 0.011, 0.03, b * (d / 2 - 0.04), () => g.cyl(0.03, 0.022, 0, 0, 0, D.rubber, { seg: 14 }), 0, 0, -HALF); } g.box(w - 0.08, 0.02, d - 0.08, 0, 0.24, 0, D.white, { bev: 0.003, max: 0.4 }); };
/** Big round keys on a tablet: keys = [{ id, u, v, r }] in shares of its face; draw(x, W, H, state). show(state) paints it anew. */
export function tablet(st, w, h, at, rot, keys, paint, state) {
  const body = st.view.group(); body.position.set(...at); body.rotation.order = 'YXZ'; body.rotation.set(...rot); st.view.mesh(draw(g => g.box(w + 0.02, h + 0.02, 0.012, 0, -h / 2 - 0.01, -0.0075, D.black, { bev: 0.004 })), { parent: body }); const b = board(st, w, h, 720, (x, W, H, s = state) => { x.fillStyle = '#f5f7f3'; x.fillRect(0, 0, W, H); paint(x, W, H, s); }, { parent: body, rough: 0.25 }); body.updateWorldMatrix(true, false); const v = st.v3.clone(); const spot = (u, q) => { v.set((u - 0.5) * w, (0.5 - q) * h, 0.004); body.localToWorld(v); st.view.root.worldToLocal(v); return [v.x, v.y, v.z]; }; const key = {}; for (const k of keys) { const rx = k.w || k.r || 0.1; const ry = k.h || (k.r || 0.1) * w / h; key[k.id] = st.press([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => spot(k.u + a * rx, k.v + c * ry)), k.id, { min: 70 }); } return { key, show(s) { Object.assign(state, s); b.redraw(state); } };
}
