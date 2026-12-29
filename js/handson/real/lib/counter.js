// The order counter of 포딩 카페 seen from behind it: till, card reader, pagers, and the guest on the other side.
import { draw, FONT } from '../stage3.js';
import { makeGuest, HALF } from './cafe.js';
import { livePerson, plain } from './people.js';
import { POS, posStand, cardReader, pager } from '../../../world/real/cafe-props.js';

export const CT = 0.94; export const GUEST = [0.04, 0.958, -0.2]; export const TILL = [0.475, CT, -0.02]; export const READER = [0.24, CT, -0.03]; export const PAGER = [-0.13, CT, 0.02];
export const COUNTER_VIEW = { eye: [0.12, 1.62, 1.1], look: [0.12, 1.2, -0.1], fov: 50, table: CT, wall: -0.02, clear: true, room: [-0.8, 0.3, 0.9, 1.4], center: [0.1, 1.15, -0.05], ext: 0.95 };
/** In front of the guest, between the hands: where things are handed over. */
export const HANDS = [GUEST[0], 0.965, -0.115];

/** What stands on the counter. Returns the live screens: pos(draw) and reader(text). */
export function dressCounter(st, { screen = null, pagers = true } = {}) {
  const V = st.view; st.put(g => posStand(g, !screen), TILL); st.put(cardReader, READER); if (pagers) { st.put(pager, [PAGER[0] - 0.12, CT, PAGER[2]]); }
  let text = '대기'; const lcd = V.sheet(264, 200, (x, w, h) => { x.fillStyle = '#b9e6c6'; x.fillRect(0, 0, w, h); x.fillStyle = '#12382a'; x.textAlign = 'center'; const L = text.split('\n'); x.font = FONT(L.length > 1 ? 50 : 62, 800); L.forEach((t, i) => x.fillText(t, w / 2, h / 2 + 20 + (i - (L.length - 1) / 2) * 62)); });
  st.put(g => g.patch([-0.033, -0.025, 0], [0.066, 0, 0], [0, 0.05, 0], { c: [0.6, 0.6, 0.6], r: 0.2, m: 1, t: 6 }, { max: 0.5, rect: [0, 0, 1, 1] }), [READER[0], READER[1] + 0.0372, READER[2] - 0.042], [-HALF, 0, 0], { paper: lcd });
  let till = null; if (screen) { till = V.sheet(940, 705, (x, w, h) => { screen(x, w, h); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#aca69e'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; }); st.put(g => g.patch([-POS.w / 2, -POS.h / 2, 0.0006], [POS.w, 0, 0], [0, POS.h, 0], { c: [0.6, 0.6, 0.6], r: 0.2, m: 1, t: 6 }, { max: 0.5, rect: [0, 0, 1, 1] }), [TILL[0], TILL[1] + POS.y, TILL[2] + POS.z], [POS.tilt, 0, 0], { paper: till }); }
  return { till, reader(t) { text = t; lcd.redraw(); } };
}
/** Corners in the room of a rectangle on the till's screen, given in screen pixels (940 × 705). */
export function onTill(x, y, w, h) { const c = Math.cos(POS.tilt); const s = Math.sin(POS.tilt); return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => { const u = (a / 940 - 0.5) * POS.w; const v = (0.5 - b / 705) * POS.h; return [TILL[0] + u, TILL[1] + POS.y + v * c, TILL[2] + POS.z + v * s + 0.002]; }); }
/** The guest on the other side: a lifelike one, or the simple figure opt when the model cannot be loaded. */
export async function counterGuest(st, name, opt) {
  const g = await livePerson(st, name, [GUEST[0] - 1.5, 0, STAND], 0); if (!g) return plain(st, makeGuest(st, { top: 0.42, ...opt }, GUEST));
  g.come = () => g.walk(GUEST[0], STAND, 1700, 0); g.show = () => { g.mesh.position.x = GUEST[0]; }; return g;
}
const STAND = -0.36;
export { draw };
