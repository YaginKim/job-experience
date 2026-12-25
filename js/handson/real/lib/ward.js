// Shared by the wheelchair workshop tasks: where the wheelchair stands, moving things in front of a side of it, turning a tool, a foot, somebody old.
import { T, FONT, HALF, arm, board, draw, film, fit, follow, myHand, need, note, paw, person, pull, surf, visitor, warn, workTable } from './store.js';
import { sitter } from '../../../world/real/lib-tools.js';
import * as P from '../../../world/real/ward-props.js';
import { sfx, anim } from '../../stage.js';

export { P, T, FONT, HALF, board, draw, film, fit, follow, myHand, need, note, paw, person, pull, surf, visitor, warn, workTable };
export const { A, C, WC } = P; export const PI = Math.PI;
/** Middle of the wheelchair on its stand, and a point of the wheelchair in the task's frame. */
export const BASE = [0, P.STAND.h + 0.006, -0.08]; export const on = (x, y, z) => [BASE[0] + x, BASE[1] + y, BASE[2] + z];
/** A held thing moves in the upright plane x = x0 (for work at the wheelchair's side). */
export const planeX = (st, x0, low = 0.33) => (x, y, part) => { const e = st.lens.eye; const d = st.lens.ray(x, y); const t = (x0 - e[0]) / d[0]; if (!(t > 0) || t > 6) return part.p; return [x0, Math.max(low, e[1] + d[1] * t), Math.max(-1.2, Math.min(1.4, e[2] + d[2] * t))]; };
/** The brake lever of one side: set(true) presses it against the tyre. */
export function brake(st, s, at, on0 = false, o = {}) { const p = st.part({ at, box: [-0.03, -0.03, -0.05, 0.05, 0.14, 0.05], obj: 'brake', min: 110, ...o }); const m = [false, true].map(v => p.add(g => P.brakeLever(g, s, v), { loose: true })); p.set2 = (v) => { m[0].visible = !v; m[1].visible = v; p.locked = v; }; p.set2(on0); return p; }
/** Press and hold: turn(k) moves the tool. */
export async function turning(st, tool, ms, turn) { let snd = null; await st.hold(tool.el, ms, (k, down, edge) => { if (edge === 'start') { snd = sfx.grind(); st.stopGuide(); } if (edge === 'stop') { snd?.stop(); snd = null; } if (down) turn(k); }); snd?.stop(); turn(1); sfx.snap(); }
/** A work shoe that steps on something. */
export const shoe = (g) => { g.loft([[0, 0, 0.05, 0.045, 0.13], [0, 0.03, 0.05, 0.047, 0.13], [0, 0.07, 0, 0.044, 0.08], [0, 0.16, -0.02, 0.05, 0.055]], A.black, { seg: 22 }); g.loft([[0, 0.14, -0.02, 0.056, 0.06], [0, 0.5, -0.06, 0.068, 0.074], [0, 0.98, -0.42, 0.085, 0.09], [0, 0.985, -0.42, 0.001, 0.001]], A.jeans, { seg: 20 }); };
export const HAIR = surf('#c9c8c4', 0.8, 0, T.pants.t); const LILAC = surf('#a98bb5', 0.95, 0, T.pants.t);
/** Grandmother, standing or sitting; the middle of her body is the origin. */
export const granny = (sit) => { const g = draw(q => (sit ? sitter(q, { sweater: LILAC, hair: HAIR, reach: 0.12, wide: 0.17 }) : person(q, { sweater: LILAC, hair: HAIR, mask: null, k: 0.92 }))); for (let i = 0; i < g.p.length; i += 3) { if (sit) { g.p[i] *= 0.94; if (g.p[i + 1] > 0.5) g.p[i + 1] = 0.5 + (g.p[i + 1] - 0.5) * 0.83; } g.p[i + 2] = (g.p[i + 2] + 0.3) * (sit ? 0.94 : 1); } return g; };
/** One's own hand in the work glove and sleeve cover, coming from the viewer's side to where it is told. */
export const glove = (st, s = 1) => { const e = st.lens.eye; const m = arm(st, g => myHand(g, s, A.glove, A.sleeve, 1.04, 1.9), [e[0] + s * 0.62, e[1] - 0.62, e[2] - 0.12], [0, 0.012, 0.07]); m.off = () => { m.visible = false; }; return m; };
/** A driver and a spanner lying ready on the stand, in front of the big wheel. */
export const LAY = { spanner: { at: [-0.56, P.STAND.h + 0.016, 0.24], rx: 0, ry: 0, rz: 0 }, driver: { at: [-0.44, P.STAND.h + 0.022, 0.24], rx: HALF, ry: 0, rz: 0 } };
export function twoTools(st, o = {}) { const mk = (key, geo, tag) => { const l = LAY[key]; const p = st.part({ geo, at: l.at, rot: [l.rx, l.ry, l.rz], obj: 'tool', tag, min: 100, floor: P.STAND.h, ...o }); p.key = key; return p; }; return { spanner: mk('spanner', P.spanner, '스패너'), driver: mk('driver', P.driver, '드라이버') }; }
void anim;
