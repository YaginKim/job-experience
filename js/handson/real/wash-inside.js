// 실내 청소 (사실적인 화면): 발판 꺼내기 → 청소기 → 에어건으로 틈새 먼지 → 걸레로 운전대와 앞쪽 닦기.
import { sfx, sleep } from '../stage.js';
import { STEPS } from '../kits/wash-inside.js';
import { place, score } from '../kits/common.js';
import { P, T, bar, cabinHull, clearNear, crumbs, dustPatch, putDoor, scatter, steamer, sweep, tray } from './lib/wash.js';
import { CONSOLE, MATS, SEAT, WHEEL, floorMat } from '../../world/real/wash-car.js';
import { surf } from '../../world/real/geo.js';

const [MX, MY, MZ] = MATS[0]; const OUT = [1.12, 0.81, -0.56]; const AT = [1.12, 0, -0.6];
export const setup = { icon: '🧹', sheet: '실내 청소 순서', steps: STEPS, view: { eye: [2.0, 1.56, -0.12], look: [0.3, 0.74, 0.0], fov: 50, table: 0.8, wall: -9, clear: true, room: [1.0, -1.4, 2.6, 1.3], center: [0.5, 0.7, 0], ext: 1.4 } };
const GREY = surf('#77716a', 0.95); const TOOLS = [{ key: 'vac', geo: nozzle, x: -0.17, y: 0.03, ry: 1.2, tag: '청소기' }, { key: 'air', geo: g => g.at(0, 0.05, -0.16, () => P.steamGun(g)), x: 0.03, ry: 0.4, tag: '에어건' }, { key: 'cloth', geo: g => P.towel(g, 0, 0.16, 0.12), x: 0.2, tag: '걸레' }];
/** Flat mouthpiece of the vacuum cleaner; its lip is the origin, the tube leads back along +Z. */
export function nozzle(g) { g.at(0, 0, 0, () => { g.loft([[0, 0, 0, 0.062, 0.014], [0, 0.03, 0, 0.06, 0.016], [0, 0.085, 0, 0.024, 0.021], [0, 0.11, 0, 0.021, 0.021]], P.M.black, { seg: 26, box: 0.6 }); g.cyl(0.0175, 0.34, 0, 0.1, 0, P.M.tube, { seg: 18 }); g.cyl(0.022, 0.08, 0, 0.42, 0, P.M.black, { seg: 18 }); }, 0, Math.PI / 2); }

export async function run(task, st) {
  const V = st.view; const hull = cabinHull(); putDoor(st); const steam = steamer(st); const t = tray(st, AT, TOOLS, { w: 0.62, d: 0.36, h: 0.8, ry: Math.PI / 2 });
  // ---------------------------------------------------------------- 1) 발판
  const mat = st.part({ geo: g => floorMat(g), at: [MX, MY - 0.012, MZ], obj: 'mat', floor: 0.8, carry: { lift: 0.05 }, min: 130, tag: '발판' }); st.step(0); st.allow('mat'); const o = st.xy(OUT); await place(st, mat, { to: { x: o.x, y: o.y, seat: { at: OUT, rx: 0, ry: 0.2, rz: 0, r: 0 } }, r: 190, zone: [150, 80], hint: '운전석 <em>발판</em>을 차 밖 <em>손수레</em>로 꺼내요 <small>발판은 따로 씻을 거예요</small>', from: st.xy([MX, MY, MZ]) }); mat.lock(); if (mat.tag) mat.label(''); sfx.thud(); await sleep(350); await mat.hop([1.9, 0.6, -1.3], 480, 0.1); mat.remove(); // carried off to the washing bench

  const work = async (i, key, hint, tip, bits, o) => { st.step(i); await t.pick(key, hint, { vac: i > 1 ? '청소기는 다 썼어요' : '', air: '<b>큰 먼지를 먼저</b> 청소기로 빨아들여요', cloth: '걸레질은 <b>먼지를 다 털어 낸 다음</b>이에요', ...(i > 2 ? { air: '에어건은 다 썼어요' } : {}) }); st.hint(`${tip} <small>누른 채 문질러요</small>`); const a = st.xy(bits[0].p); const b = st.xy(bits[Math.floor(bits.length / 2)].p); st.guide('drag', a, b); let shown = -1; const r = await sweep(st, { hull, from: [AT[0], 0.7, AT[2]], ...o, rest: () => bits.find(o => o.left > 0)?.p, work(h, dt, m) { const k = o.work(h, dt, m) / 0.86; const q = Math.round(k * 20); if (q !== shown) { shown = q; st.root.querySelector('.hs-hint-text').innerHTML = `${tip} ${bar(k)}`; } return k; } }); st.stopGuide(); r.remove(); for (const q of bits) q.node.visible = false; t.back(key); };
  // ---------------------------------------------------------------- 2) 청소기
  const seat = [SEAT.x - 0.17, SEAT.y - 0.12, SEAT.z - 0.06, SEAT.x + 0.17, SEAT.y + 0.08, SEAT.z + 0.24]; const floor = [0.2, 0.33, 0.12, 0.72, 0.42, 0.55]; const bits = [...scatter(st, hull, [seat, floor], 34, crumbs(st), 4), ...scatter(st, hull, [seat, floor], 14, dustPatch(st, 0.045, T.mud, 0.5), 9)];
  await work(1, 'vac', '<em>청소기</em>를 골라요', '의자와 바닥의 <em>부스러기</em>를 빨아들여요', bits, { geo: nozzle, kind: 'held', off: 0.012, tail: [0, 0, 0.5], hose: { to: [1.75, 0.6, 1.0], r: 0.019, s: P.M.hoseBlk, sag: 0.25 }, sound: 'grind', work: (h, dt) => clearNear(bits, h.p, 0.13, dt * 12) });
  // ---------------------------------------------------------------- 3) 에어건
  const y = CONSOLE.y; const gap = [0.09, 0.44, SEAT.z - 0.12, 0.2, y + 0.03, SEAT.z + 0.3]; const cups = [-0.07, y - 0.05, -0.2, 0.09, y + 0.02, 0.12]; const vents = [0.12, 0.86, 0.25, 0.68, 0.96, 0.5]; const dust = scatter(st, hull, [gap, cups, vents], 24, dustPatch(st, 0.034, GREY, 0.7), 12);
  await work(2, 'air', '<em>에어건</em>을 골라요 <small>손이 닿지 않는 틈새 먼지를 바람으로 털어요</small>', '의자 옆, 컵 놓는 곳, 바람 나오는 곳의 <em>틈새 먼지</em>를 불어 내요', dust, { geo: P.steamGun, kind: 'gun', off: 0.11, hose: { to: [1.7, 1.75, 0.95], s: P.M.hoseBlue, sag: 0.35 }, sound: 'steam', work: (h, dt, { tip }) => { steam.jet(tip, h, dt, 0.16); return clearNear(dust, h.p, 0.13, dt * 10, q => steam.puff(q.p, [0.5, 0.5, Math.random() - 0.5], { size: 0.05, grow: 0.2, life: 0.8, alpha: 0.12 })); } });
  // ---------------------------------------------------------------- 4) 걸레질
  const dash = [0.0, 0.9, 0.3, 0.7, 1.05, 0.72]; const wheel = [WHEEL[0] - 0.2, WHEEL[1] - 0.2, WHEEL[2] - 0.1, WHEEL[0] + 0.2, WHEEL[1] + 0.2, WHEEL[2] + 0.1]; const top = [-0.1, y - 0.04, -0.1, 0.1, y + 0.03, 0.3]; const film = scatter(st, hull, [dash, wheel, top], 30, dustPatch(st, 0.055, GREY, 0.55), 21);
  await work(3, 'cloth', '젖은 <em>걸레</em>를 골라요', '<em>운전대와 앞쪽</em>의 뿌연 먼지를 닦아요', film, { geo: g => P.wiper(g, 0, 0.17, 0.14), kind: 'cloth', off: 0.004, work: (h, dt) => clearNear(film, h.p, 0.13, dt * 12) });
  sfx.great(); for (const p of [[SEAT.x, SEAT.y + 0.05, SEAT.z], WHEEL, [0, y, 0]]) { const c = st.xy(p); st.sparkle(c.x, c.y, 7); await sleep(240); } await sleep(700); void V;
  await st.result({ head: '실내 청소 끝! 🧹', rows: [['순서', '발판 → 청소기 → 에어건 → 걸레'], ['에어건', '의자 옆 · 컵 자리 · 바람 구멍'], ['다음 할 일', '꺼낸 발판 씻기'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
