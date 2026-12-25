// Shared by the clothes shop tasks (and later jobs): pulling things along a way, one's own hands, one's picture in a mirror, people, small prints.
import { sfx, anim, clamp, lerp, ease } from '../../stage.js';
import { draw, FONT } from '../stage3.js';
import { Geo, surf } from '../../../world/real/geo.js';
import { T, person, myHand } from '../../../world/real/meal-tools.js';
import * as P from '../../../world/real/shop-props.js';
import { SIZES, PRICES, SHOP_BLUE, SHOP_NAME, ssheet } from '../../../world/real/shop-layout.js';
import { arm, board, card, fade, film, HALF } from './meal.js';
import { follow } from './cafe.js';
import { fit, screen } from './lib.js';
import { Cloth, legSheets, topSheets } from './cloth.js';

export { P, T, FONT, HALF, SIZES, PRICES, SHOP_BLUE, SHOP_NAME, ssheet, draw, arm, board, card, fade, film, fit, follow, screen, person, myHand, Cloth, legSheets, topSheets, surf };
export const { S, cloth } = P; export const won = n => `${n.toLocaleString('ko-KR')}원`;
export const mix3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

/** One's own hand that goes where it is told; hidden until then. s = -1 left, 1 right. */
export const paw = (st, s = 1, sleeve = S.cream) => { const m = arm(st, g => myHand(g, s, T.skin, sleeve), [s * 0.42, 1.35, 1.7], [0, 0.012, 0.07]); m.off = () => { m.visible = false; }; return m; };

/**
 * The student takes hold at `from` and pulls towards `to`; step(k) shows how far (0 … 1). Let go too early and it goes back.
 * way(k) → where the hand is on the way (else a straight line, `arc` metres higher in the middle).
 */
export async function pull(st, { from, to, way, arc = 0, obj = 'pull', hint, step, hand = null, box = [-0.07, -0.02, -0.07, 0.07, 0.05, 0.07], min = 120, enough = 0.9, sound = 'snap', zone = [70, 42], stay = false, ms = 180 }) {
  const at = way || (k => { const p = mix3(from, to, k); p[1] += Math.sin(k * Math.PI) * arc; return p; }); const h = st.part({ at: at(0), obj, box, min }); const a = st.xy(at(0)); const b = st.xy(at(1)); const d = [b.x - a.x, b.y - a.y]; const l2 = d[0] * d[0] + d[1] * d[1] || 1;
  st.scene.appendChild(h.el); st.allow(obj); if (hint) st.hint(hint); if (zone) st.zone(obj, b.x, b.y, ...zone); st.guide('drag', a, b); let k = 0; const set = (v) => { k = v; const p = at(v); h.set({ at: p }); hand?.reach(p); step?.(v); }; set(0); if (hand) hand.visible = false;
  await new Promise((res) => {
    let g = null; let done = false; let run = 0; const off = follow(st, h.el, {
      down(p) { if (done) return; run++; g = { p, k }; st.stopGuide(); sfx.pick(); if (hand) hand.reach(at(k)); },
      move(p) { if (!g || done) return; set(clamp(g.k + ((p.x - g.p.x) * d[0] + (p.y - g.p.y) * d[1]) / l2, 0, 1)); if (k >= enough) { done = true; off(); h.lock(); const was = k; anim(ms, t => set(lerp(was, 1, t))).then(() => { if (sound) sfx[sound](); if (!stay) hand?.off(); res(); }); } },
      up() { if (!g || done) return; g = null; const was = k; const mine = ++run; if (stay) return; anim(260, (t) => { if (mine === run && !done) set(lerp(was, 0, t)); }).then(() => { if (mine === run && !done) hand?.off(); }); },
    });
  });
  if (zone) st.zone(obj); h.remove();
}

/** The student's picture in the looking glass: half as big, kept inside its edges. paint(g) draws the person; bow(a) bends it at the hips, in radians. */
export function mirrored(st, paint, { w, h, y, z }) {
  const g = new Geo(); paint(g); const base = Float32Array.from(g.p); const x0 = -w / 2; const x1 = w / 2; const c = (v, a, b) => Math.min(b, Math.max(a, v)); const place = (out, a) => { const cs = Math.cos(a); const sn = Math.sin(a); for (let i = 0; i < base.length; i += 3) { let py = base[i + 1]; let pz = base[i + 2] + 0.3; if (py > 0.92) { const q = py - 0.92; py = 0.92 + q * cs - pz * sn * 0.6; pz = pz * cs + q * sn; } out[i] = c(base[i] * 0.5, x0, x1); out[i + 1] = c(y + 0.29 + py * 0.5, y, y + h); out[i + 2] = z + 0.006 + c(pz, -0.25, 0.75) * 0.04; } };
  place(g.p, 0); const m = st.view.mesh(g); const pos = m.geometry.attributes.position; return { mesh: m, bow(a) { place(pos.array, a); pos.needsUpdate = true; }, /** a spot on the picture: (x, height on the body) */ at: (px, py) => [px * 0.5, y + 0.29 + py * 0.5, z + 0.03], remove() { m.parent?.remove(m); } };
}

/** Somebody who can walk up, nod or shake the head. ry = the way they face (0 = towards +Z). */
export function visitor(st, paint, at, ry = 0) {
  const m = st.put(typeof paint === 'function' ? paint : g => person(g, paint), at, [0, ry, 0]); let base = at[1]; st.view.onTick((dt, t) => { m.scale.y = 1 + Math.sin(t * 1.6 + at[0] * 3) * 0.0025; });
  return { mesh: m, async walk(x, z, ms = 1200) { const a = [m.position.x, m.position.z]; await anim(ms, (k) => { m.position.x = lerp(a[0], x, k); m.position.z = lerp(a[1], z, k); m.position.y = base + Math.abs(Math.sin(k * 11)) * 0.012 * (1 - k); }, ease.io); }, turn: (to, ms = 500) => { const a = m.rotation.y; return anim(ms, (k) => { m.rotation.y = lerp(a, to, k); }, ease.io); }, react: kind => anim(700, (k) => { const a = Math.sin(k * Math.PI * 4) * (1 - k); const r = m.rotation; if (kind === 'no') r.z = a * 0.03; else r.x = Math.abs(a) * 0.05; }).then(() => { m.rotation.x = m.rotation.z = 0; }), hide() { m.visible = false; } };
}

/** '예요' or '이에요' after a size as it is read aloud: S예요, M이에요. */
export const isIt = i => (i === 0 ? '예요' : '이에요');
/** Coloured card with a size on it, standing on a table or hanging at a shelf. */
export const sizeCard = (st, i, at, { w = 0.1, h = 0.075, rot = [-0.35, 0, 0], num = true, parent } = {}) => board(st, w, h, 320, (x, W, H) => { x.fillStyle = SIZES[i][2]; x.fillRect(0, 0, W, H); fit(x, SIZES[i][0], W * (num ? 0.34 : 0.5), H * 0.54, H * 0.74, 800, '#fff', W * 0.56); if (num) fit(x, SIZES[i][1], W * 0.78, H * 0.56, H * 0.36, 700, '#fff', W * 0.36); }, { at, rot, rough: 0.5, parent });
/** Price card: string hole, shop, price. Returns the printed face, fixed to `parent`. */
export const priceFace = (st, parent, price, { at = [0, 0, 0.0008], rot = [0, 0, 0], w = 0.05, h = 0.09, name = '' } = {}) => board(st, w, h, 260, (x, W, H) => { x.fillStyle = '#fffdf8'; x.fillRect(0, 0, W, H); x.fillStyle = '#c5473c'; x.fillRect(0, 0, W, H * 0.17); x.fillStyle = '#33343a'; x.beginPath(); x.arc(W / 2, H * 0.085, W * 0.045, 0, 7); x.fill(); if (name) fit(x, name, W / 2, H * 0.29, H * 0.11, 700, '#26272c', W * 0.9); fit(x, price.toLocaleString('ko-KR'), W / 2, H * (name ? 0.47 : 0.42), H * 0.19, 800, '#c5473c', W * 0.9); fit(x, '원', W / 2, H * 0.6, H * 0.1, 700, '#26272c', W); x.fillStyle = '#26272c'; for (let i = 0; i < 26; i++) x.fillRect(W * (0.12 + i * 0.03), H * 0.72, W * (0.006 + ((i * 7) % 4) * 0.005), H * 0.2); }, { parent, at, rot, rough: 0.6 });
/** What still has to be done, for the hint line. */
export const need = (n, of) => `<span class="hs-need${n >= of ? ' ok' : ''}">${n} / ${of}</span>`;
export const warn = (st, html, ms = 2200) => { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${html}</span>`, ms); };
/** Finger-wide places the student may choose from: spots = [{ at, r, zone }]. Drags `part` until it lands on the right one; why(i) explains a wrong one. */
export async function sort(st, part, spots, right, why, { seat, home = part.home(), show = true } = {}) {
  const zs = spots.map(s => ({ ...st.xy(s.at), r: s.r || 110 })); if (show) zs.forEach((z, i) => st.zone(`sort${i}`, z.x, z.y, ...(spots[i].zone || [70, 46])));
  for (;;) { const i = await st.drag(part, { zones: zs, right }); st.stopGuide(); if (i === right) break; warn(st, why(i)); await part.to({ ...home, r: 0 }, 340, ease.back); }
  if (show) zs.forEach((_, i) => st.zone(`sort${i}`)); part.lock(); if (seat) await part.to({ r: 0, ...seat }, 260);
}
