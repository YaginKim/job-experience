// Shared by the bakery tasks: one's own picture in the mirror, washing hands, oven mitts, the oven's lifting door and its panel,
// cups that fill with batter, powder that falls.
import { sfx, sleep, anim, clamp, lerp, ease } from '../../stage.js';
import { rub } from '../../kits/common.js';
import { draw, FONT } from '../stage3.js';
import { Geo, seeded, surf } from '../../../world/real/geo.js';
import { WASH, washLever } from '../../../world/real/meal-props.js';
import { T, grip, mitt, myHand, timerBody } from '../../../world/real/meal-tools.js';
import { pillow } from '../../../world/real/cafe-props.js';
import * as P from '../../../world/real/bakery-props.js';
import { HALF, arm, board, card, fade, film, suds, tapWater } from './meal.js';
import { follow, puff, rain, stream } from './cafe.js';

export { P, T, FONT, HALF, draw, arm, board, card, fade, film, follow, puff, rain, stream, myHand };
export const { B, OVEN, DOOR, CUPS, CUP, SCALE, BOWL, SIEVE, MIX, BOX } = P;
export const TOP = P.TABLE_H;

/** The student in the mirror: half as big, as flat as the glass, cut off at its edges. */
export function selfie(st, opt, [x0, x1, y0, y1], z) {
  const g = new Geo(); P.baker(g, opt); const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2 - 0.02; const c = (v, a, b) => Math.min(b, Math.max(a, v));
  for (let i = 0; i < g.p.length; i += 3) { g.p[i] = c(cx + g.p[i] * 0.5, x0, x1); g.p[i + 1] = c(cy + (g.p[i + 1] - 1.61) * 0.5, y0, y1); g.p[i + 2] = z + 0.008 + c(g.p[i + 2] + 0.3, -0.2, 0.5) * 0.035; }
  return st.view.mesh(g);
}

const turn = (side, ms) => anim(ms, (_, t) => { const a = Math.sin(t * Math.PI); side.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.z = a * s * 1.5; g.position.set(s * (0.058 - a * 0.014), a * 0.012, Math.sin(t * 12) * 0.012); g.rotation.y = 0; }); });
/** Water on, soap, thirty seconds of rubbing, rinsing, and the tap closed by the student. Ends with clean hands over the basin; returns remove(). */
export async function washHands(st, BOWL_AT = [0, 0.9, 0.1]) {
  const V = st.view; const hands = st.part({ at: [...BOWL_AT], rot: [0.16, 0, 0], obj: 'hands', box: [-0.15, -0.05, -0.2, 0.15, 0.06, 0.08] }); hands.path = () => [...BOWL_AT]; const side = [-1, 1].map((s) => { const g = V.group(hands.node); g.position.x = s * 0.058; V.mesh(draw(q => myHand(q, s)), { parent: g }); return g; });
  const lather = side.map((g, k) => { const r = seeded(21 + k); return suds(st, g, 95, () => { const z = 0.015 - r() * 0.18; const w = z < -0.1 ? 0.038 : 0.042; const a = (r() * 2 - 1) * 1.75; return [Math.sin(a) * w, 0.002 + Math.cos(a) * 0.022, z, 0.009 + r() ** 2 * 0.02]; }); }); const foam = k => lather.forEach(l => l.set(k));
  const lever = st.part({ geo: washLever, at: [WASH.lever[0], WASH.lever[1] + 0.024, WASH.lever[2]], obj: 'tap', min: 110 }); const water = tapWater(st, WASH.tap); const soap = st.press([[-0.07, -0.08], [0.07, -0.08], [0.07, 0.15], [-0.07, 0.15]].map(([x, y]) => [WASH.soap[0] + x, WASH.soap[1] + y, -0.13]), 'soap', { min: 100 });
  const clock = V.group(); clock.position.set(-0.36, 0.885, -0.2); clock.rotation.x = -0.25; V.mesh(draw(timerBody), { parent: clock }); const face = board(st, 0.166, 0.058, 420, (x, w, h, s = 0) => { x.fillStyle = '#10201a'; x.fillRect(0, 0, w, h); x.fillStyle = s >= 30 ? '#7cf0a0' : '#ffd58a'; x.font = FONT(h * 0.72, 800); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(`${s}초`, w / 2, h * 0.54); }, { parent: clock, at: [0, 0.0425, 0.0162], rough: 0.2 });
  // the sound of the water belongs to the water and stops with it
  let flow = null; const faucet = async (on, msg) => { st.allow('tap'); st.hint(msg); st.guide('tap', lever); await st.tap(lever.el); st.stopGuide(); st.allow(); if (on) { flow = sfx.pour(); water.on(BOWL_AT[1] + 0.02); } else { flow?.stop(); flow = null; water.off(); } await lever.to({ rz: on ? 0.32 : 0, ry: on ? -0.5 : 0 }, 180); };
  await faucet(true, '음식을 만들기 전에 손부터 씻어요. <em>수도 손잡이</em>를 눌러 물을 틀어요'); await turn(side, 1000); await faucet(false, '손을 적셨어요. 비누칠하는 동안은 <em>손잡이</em>를 눌러 물을 <em>잠가요</em>'); await sleep(200);
  st.allow('soap'); st.hint('<em>비누</em>를 눌러 손에 묻혀요'); st.guide('tap', soap); await st.tap(soap.el); st.stopGuide(); st.allow(); sfx.pump(220); const blob = film(st, g => pillow(g, 0.018, 0.018, 0.018, 0, 0, 0, T.foam, { e: 1, nu: 12, nv: 8 }), 0.95); await anim(420, (t) => { blob.position.set(lerp(WASH.soap[0], 0.06, t), lerp(WASH.soap[1] - 0.08, BOWL_AT[1] + 0.03, t) + Math.sin(t * 3.14) * 0.05, lerp(-0.16, BOWL_AT[2] - 0.06, t)); }); blob.visible = false; foam(0.25);
  st.allow('hands'); st.hint('손을 <em>문질러</em> 거품을 내요. 손가락 사이까지 <em>30초 이상</em>! <small>시계가 빨리 흘러가요</small>'); const c = st.xy([BOWL_AT[0], BOWL_AT[1], BOWL_AT[2] - 0.06]); st.zone('rub', c.x, c.y, 170, 100); st.guide('tap', c); let was = -1;
  await rub(st, hands, { at: () => c, r: 260, need: 1400, progress: (k) => { hands.set({ r: 0 }); const s = Math.round(k * 30); if (s !== was) face.redraw(was = s); foam(0.25 + k * 0.75); const a = Math.sin(k * 62); side[0].position.set(-0.058 + 0.026 + a * 0.012, 0.016, a * 0.04); side[1].position.set(0.058 - 0.026 - a * 0.012, -0.012, -a * 0.04); side[0].rotation.y = -0.3 - a * 0.12; side[1].rotation.y = 0.3 + a * 0.12; } });
  st.zone('rub'); st.stopGuide(); await Promise.all(side.map((g, i) => { const p = g.position.clone(); const r = g.rotation.y; return anim(250, (t) => { g.position.set(lerp(p.x, (i ? 1 : -1) * 0.058, t), lerp(p.y, 0, t), lerp(p.z, 0, t)); g.rotation.y = r * (1 - t); }, ease.io); }));
  await faucet(true, '30초 넘게 씻었어요! <em>수도 손잡이</em>를 눌러 거품을 헹궈요'); await Promise.all([anim(1200, t => foam(1 - t)), turn(side, 1200)]); await faucet(false, '깨끗해졌어요! <em>손잡이</em>를 다시 눌러 물을 꼭 <em>잠가요</em>'); sfx.ok(); st.floatText(lever.x, lever.y - 60, '물을 잠갔어요!'); lever.lock(); soap.on(false); hands.lock(); await sleep(450);
  return { remove() { hands.remove(); clock.visible = false; } };
}

// ---------------------------------------------------------------- mitts and hot trays
const dark = (g, fn) => P.recolour(g, T.mitt, B.mitt, q => P.recolour(q, T.mittDk, B.mittDk, fn)); export const darkMitt = s => g => dark(g, q => mitt(q, s, T.gown)); const darkGrip = s => g => dark(g, q => grip(q, s, T.mitt, T.gown, { f: 1.3, cuff: T.mittDk }));
/** The student puts on a pair of oven mitts. at = where the hands are held, lay = where the mitts lie. */
export async function wearMitts(st, { at, lay, hint }) {
  const hands = [-1, 1].map(s => st.put(g => myHand(g, s), [at[0] + s * 0.15, at[1], at[2]], [0.3, -s * 0.14, 0])); const gl = st.part({ geo: g => { for (const s of [-1, 1]) g.at(s * 0.062, 0, 0, () => darkMitt(s)(g), -s * 0.08); }, at: lay, obj: 'glove', carry: { lift: 0.1 }, min: 120 });
  st.allow('glove'); st.hint(hint); const h = st.xy([at[0], at[1], at[2] - 0.08]); st.zone('hands', h.x, h.y, 190, 80); st.guide('drag', gl, h); await st.drag(gl, { zones: [{ ...h, r: 200 }] }); st.stopGuide(); st.zone('hands'); gl.lock(); await gl.to({ at: [at[0], at[1] + 0.03, at[2] - 0.02], rx: 0.3 }, 200); gl.remove(); hands.forEach((m) => { m.visible = false; }); sfx.snap();
  const worn = [-1, 1].map(s => st.put(darkMitt(s), [at[0] + s * 0.15, at[1], at[2]], [0.3, -s * 0.14, 0])); st.floatText(h.x, h.y - 60, '두 손 모두!'); await sleep(350); return { show(v) { worn.forEach((m) => { m.visible = v; }); } };
}
/** Two mitts that hold a tray by its short sides wherever it goes. */
export function holders(st, tray, half = P.PAN.w / 2 + 0.01) { const f = [-1, 1].map(s => arm(st, darkGrip(s), [s * 0.42, 1.25, 1.9], [0, 0.01, 0.055])); let on = false; st.view.onTick(() => { if (on) f.forEach((m, i) => m.reach([tray.p[0] + (i ? half : -half), tray.p[1] + 0.012, tray.p[2] + 0.05])); }); return { on(v) { on = v; if (!v) f.forEach((m) => { m.visible = false; }); } }; }

// ---------------------------------------------------------------- the oven
const O = OVEN; const Y = O.y[O.deck]; const CX = (O.x0 + O.x1) / 2; export const MOUTH = { x: CX, y: Y + O.m0 + 0.002, z: O.z, in: 0.04 }; const OPEN = 1.72;
const barAt = (a) => { const [, b, c] = DOOR.bar; return [CX, Y + O.m1 + b * Math.cos(a) + c * Math.sin(a), O.z - b * Math.sin(a) + c * Math.cos(a)]; };
/** The door of the middle deck: swing(true) waits until the student has pushed the red bar up, swing(false) until it is down again. */
export function ovenDoor(st, a0 = 0) {
  const g = st.view.group(); g.position.set(CX, Y + O.m1, O.z); st.view.mesh(draw(q => P.ovenDoor(q)), { parent: g }); const pane = st.view.mesh(P.doorGlass(surf('#241a14', 0.05)), { parent: g, alpha: 0.24 }); pane.renderOrder = 12; let a = a0; const bar = st.part({ at: barAt(a), obj: 'bar', box: [-0.46, -0.03, -0.03, 0.46, 0.03, 0.03], min: 96 }); bar.lock();
  const set = (v) => { a = v; g.rotation.x = -v; bar.set({ at: barAt(v) }); }; set(a0); let next = 0; st.view.onTick((dt, t) => { if (a > 0.5 && t > next) { next = t + 0.5; puff(st, [CX + (Math.random() - 0.5) * 0.7, Y + O.m1, O.z + 0.03], 1, { size: 0.9, up: 90, spread: 30 }); } });
  return { get open() { return a > 1; }, swing(open, hint) {
    st.hint(hint); bar.unlock('bar'); st.scene.appendChild(bar.el); st.allow('bar'); const from = st.xy(barAt(open ? 0 : OPEN)); const to = st.xy(barAt(open ? OPEN : 0)); st.guide('drag', from, to); const way = to.y - from.y;
    return new Promise((res) => { let y0 = null; let done = false; const off = follow(st, bar.el, { down(p) { if (done) return; y0 = p.y; st.stopGuide(); sfx.pick(); }, move(p) { if (y0 == null || done) return; const k = clamp((p.y - y0) / way, 0, 1); set(lerp(open ? 0 : OPEN, open ? OPEN : 0, k)); if (k > 0.94) { done = true; off(); bar.lock(); set(open ? OPEN : 0); (open ? sfx.tap : sfx.thud)(); if (open) puff(st, [CX, Y + O.m1, O.z + 0.05], 7, { size: 1.5, up: 160, spread: 260 }); res(); } }, up() { if (done || y0 == null) return; y0 = null; const was = a; anim(240, (t) => { if (!done && y0 == null) set(lerp(was, open ? 0 : OPEN, t)); }); } }); });
  } };
}
const PW = 0.262; const PH = 0.292; const PC = [O.px, Y + 0.05 + 0.15, O.z + 0.0125];
/** The switches beside the middle deck, big enough to press. state = { temp, min, left, on } */
export function ovenPanel(st, state) {
  const b = board(st, PW, PH, 640, (x, w, h, s = state) => {
    x.fillStyle = '#1b2023'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; const row = (y, name, val, c, live) => { x.fillStyle = '#c9d3d8'; x.font = FONT(h * 0.066, 700); x.fillText(name, w / 2, y - h * 0.105); x.fillStyle = '#050708'; x.beginPath(); x.roundRect(w * 0.27, y - h * 0.065, w * 0.46, h * 0.15, 12); x.fill(); x.fillStyle = c; x.font = FONT(h * 0.115, 800); x.fillText(val, w / 2, y + h * 0.015); for (const [q, t] of [[0.135, '−'], [0.865, '+']]) { x.fillStyle = live ? '#e9eef0' : '#6c777d'; x.beginPath(); x.arc(w * q, y + h * 0.01, w * 0.098, 0, 7); x.fill(); x.fillStyle = '#1b2023'; x.font = FONT(h * 0.13, 800); x.fillText(t, w * q, y + h * 0.018); } };
    row(h * 0.2, '온도', `${s.temp}℃`, '#ff9a4a', s.live === 't'); row(h * 0.53, s.on ? '남은 시간' : '타이머', `${s.on ? s.left : s.min}분`, '#8cf5a6', s.live === 'm'); x.fillStyle = s.on ? '#c23a2c' : s.live === 'go' ? '#2fa35a' : '#46545b'; x.beginPath(); x.roundRect(w * 0.2, h * 0.77, w * 0.6, h * 0.165, 20); x.fill(); x.fillStyle = '#fff'; x.font = FONT(h * 0.095, 800); x.fillText(s.on ? '굽는 중' : '시작', w / 2, h * 0.856);
  }, { at: PC, rough: 0.3 }); const at = (u, v, r = 0.03) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => [PC[0] + (u - 0.5) * PW + a * r, PC[1] + (0.5 - v) * PH + c * r, PC[2]]);
  const key = Object.fromEntries([['t-', 0.135, 0.21], ['t+', 0.865, 0.21], ['m-', 0.135, 0.54], ['m+', 0.865, 0.54], ['go', 0.5, 0.855]].map(([k, u, v]) => [k, st.press(at(u, v, k === 'go' ? 0.036 : 0.027), k, { min: 70 })])); return { state, key, show(o = {}) { Object.assign(state, o); b.redraw(state); } };
}
/** Presses + and − until the value fits. */
export async function setValue(st, panel, field, live, want, step, hint) { const [lo, hi] = [`${live}-`, `${live}+`]; panel.show({ live }); st.hint(hint()); for (;;) { const ok = panel.state[field] === want; if (ok) break; st.allow(lo, hi); const up = panel.state[field] < want; st.guide('tap', panel.key[up ? hi : lo]); const k = await Promise.race([st.tap(panel.key[lo].el, { right: () => panel.state[field] > want }).then(() => -1), st.tap(panel.key[hi].el, { right: () => panel.state[field] < want }).then(() => 1)]); st.stopGuide(); if ((k > 0) !== up) { st.addMistake(); sfx.no(); } panel.show({ [field]: Math.max(0, panel.state[field] + k * step) }); st.hint(hint()); } sfx.ok(); panel.show({ live: '' }); st.allow(); await sleep(350); }

// ---------------------------------------------------------------- cups and batter
/** A foil cup that can be filled: set(0 … 1); rise(k) lets the batter swell into a baked muffin. */
export function cup(st, parent, at, seed = 1, k = 0) {
  const g = st.view.group(parent); g.position.set(...at); st.view.mesh(draw(q => P.foilCup(q)), { parent: g }); const raw = st.view.mesh(draw(P.rawTop), { parent: g }); let cake = null;
  const api = { node: g, k: 0, set(v) { api.k = v; raw.visible = v > 0.02; const r = CUP.r0 + (CUP.r1 - CUP.r0) * Math.min(1, v) - 0.0035; raw.position.y = 0.003 + v * CUP.h; raw.scale.set(r, 0.036, r); return api; }, rise(v) { if (v > 0.55) { cake ||= st.view.mesh(draw(q => P.muffin(q, seed)), { parent: g, at: [0, 0.002, 0] }); cake.visible = true; raw.visible = false; const q = lerp(0.84, 1, (v - 0.55) / 0.45); cake.scale.set(0.955, 0.94 * q, 0.955); } else { api.set(lerp(0.68, 1.02, v / 0.55)); raw.scale.y = 0.036 * (1 + v * 9); } return api; } }; return api.set(k);
}
/** The black sheet with its eight cups as one movable thing. */
export function fullTray(st, o = {}, { k = 0.68, baked = false } = {}) { const t = st.part({ geo: g => P.sheetPan(g), obj: 'tray', min: 140, ...o }); t.cups = CUPS.map(([x, z], i) => { const c = cup(st, t.node, [x, 0.0035, z], i + 1, k); if (baked) c.rise(1); return c; }); return t; }
/** Heap of powder in a bowl: set(0 … 1) */
export function heapIn(st, parent, s, { r = 0.12, h = 0.05, y = 0.012, seed = 2 } = {}) { const m = st.view.mesh(draw(P.mound(s, seed)), { parent, at: [0, y, 0] }); const api = { mesh: m, k: 0, set(k) { api.k = k; m.visible = k > 0.01; const q = Math.sqrt(k); m.scale.set(r * (0.45 + 0.55 * q), Math.max(0.001, h * (0.25 + 0.75 * k)), r * (0.45 + 0.55 * q)); return api; } }; return api.set(0); }
/** Powder falling as many small grains. */
export const powder = (st, s, n = 26, size = 0.0032) => rain(st, g => { g.box(size, size, size, 0, 0, 0, s, { bev: 0 }); g.box(size * 0.7, size * 0.7, size * 0.7, size * 2.2, size * 3, size, s, { bev: 0 }); g.box(size * 0.6, size * 0.6, size * 0.6, -size * 2, size * 5, -size * 1.5, s, { bev: 0 }); }, n);
/** Percent in the hint line. */
export const bar = k => `<span class="hs-need ok">${Math.min(100, Math.round(k * 100))}%</span>`;
export const tellHint = (st, html) => { st.root.querySelector('.hs-hint-text').innerHTML = html; };
