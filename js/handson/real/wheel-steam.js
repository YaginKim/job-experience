// 부품 씻고 소독하기 (사실적인 화면): 스팀 → 붓으로 틈새 → 손걸레로 물기.
import { sfx, sleep } from '../stage.js';
import { STEPS } from '../kits/wheel-steam.js';
import { score } from '../kits/common.js';
import { bar, clearNear, dustPatch, hullOf, scatter, steamer, sweep, tray } from './lib/wash.js';
import { A, HALF, P, WC, draw, film, surf } from './lib/ward.js';

const B = P.BAY; const AT = [-0.2, B.h + 0.036, 0.06]; const TR = [0.5, 0, 0.04];
export const setup = { icon: '♨️', sheet: '씻고 소독하는 순서', steps: STEPS, view: { eye: [0.1, 1.66, 0.98], look: [0.1, 0.8, 0.07], fov: 52, table: B.h, wall: -0.2, clear: true, room: [-1.2, 0.2, 1.4, 2.0], center: [0.1, 0.9, 0.1], ext: 1.1 } };
const TOOLS = [{ key: 'steam', geo: g => g.at(0, 0.035, -0.16, () => P.steamGun(g), 0, 0, HALF), x: -0.13, ry: 0.0, tag: '스팀 건' }, { key: 'brush', geo: g => g.at(0, 0.014, 0.09, () => P.brush(g), 0, -HALF), x: 0.1, tag: '붓' }, { key: 'cloth', geo: g => P.rag(g, 0.16, 0.13), x: 0.27, tag: '손걸레' }];
const WHY = { steam: '스팀은 다 뿌렸어요', brush: '붓은 <b>스팀으로 때를 녹인 다음</b>에 써요', cloth: '걸레는 <b>맨 마지막</b>에 물기를 닦을 때 써요' };

export async function run(task, st) {
  const lay = g => g.at(...AT, () => P.wheel(g, { fine: true }), 0, 0, -HALF); st.put(lay); const only = hullOf([{ geo: draw(lay) }]); const hull = hullOf([{ geo: draw(lay) }, { geo: draw(g => g.patch([-0.95, B.h + 0.004, 0.46], [1.9, 0, 0], [0, 0, -0.92], A.steel, { max: 9 })) }]); const steam = steamer(st); const t = tray(st, TR, TOOLS, { h: B.h + 0.004, bare: true });
  const around = (r, w, n = 12) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832; const x = AT[0] + Math.cos(a) * r; const z = AT[2] + Math.sin(a) * r; return [x - w, B.h - 0.01, z - w, x + w, B.h + 0.09, z + w]; });
  const mud = scatter(st, only, around(WC.r - 0.016, 0.016), 64, dustPatch(st, 0.0165, surf('#6b5238', 0.95), 0.85), 5); const dust = scatter(st, only, [...around(WC.r - 0.04, 0.014, 14), [AT[0] - 0.03, B.h, AT[2] - 0.03, AT[0] + 0.03, B.h + 0.1, AT[2] + 0.03]], 26, dustPatch(st, 0.013, surf('#4d4a45', 0.95), 0.9), 11);
  const wet = scatter(st, only, [...around(WC.r - 0.016, 0.014), ...around(WC.r - 0.047, 0.012, 8)], 30, (node, r) => { const m = film(st, (g) => { for (let k = 0; k < 7; k++) { const a = r() * 6.28; const d = r() * 0.022; g.at(Math.cos(a) * d, 0, Math.sin(a) * d, () => g.lathe([[0.0032, 0], [0.0026, 0.0013], [0, 0.0018]], 0, 0, 0, surf('#dfeef5', 0.03), { seg: 10, sharp: false })); } }, 0.45, { parent: node }); m.set(0); return m; }, 21);
  const say = (tip) => { let shown = -1; return (k) => { const q = Math.round(k * 20); if (q !== shown) { shown = q; st.root.querySelector('.hs-hint-text').innerHTML = `${tip} ${bar(k)}`; } return k; }; }; const a = st.xy([AT[0] - 0.24, B.h + 0.06, AT[2] - 0.1]); const b = st.xy([AT[0] + 0.2, B.h + 0.06, AT[2] + 0.18]);
  const work = async (i, key, hint, tip, o) => { st.step(i); await t.pick(key, hint, WHY); st.hint(`${tip} <small>바퀴를 따라 빙 돌려요</small>`); st.guide('drag', a, b); const show = say(tip); const r = await sweep(st, { hull, from: [TR[0], 1.0, TR[2]], ...o, work: (h, dt, m) => show(o.work(h, dt, m)) }); st.stopGuide(); r.remove(); t.back(key); await sleep(200); };
  await work(0, 'steam', '먼저 <em>스팀 건</em>을 골라요 <small>김이 나오는 쪽에 손을 대지 않아요. 아주 뜨거워요!</small>', '뜨거운 <em>스팀</em>으로 바퀴의 흙을 녹이고 세균을 없애요', { geo: P.steamGun, kind: 'gun', off: 0.2, hose: { to: [0.66, B.h + 0.7, -0.38], s: A.yellow, r: 0.007 }, sound: 'steam', rest: () => mud.find(o => o.left > 0)?.p, work: (h, dt, { tip }) => { steam.jet(tip, h, dt, 0.8); for (const w of wet) if (Math.hypot(w.p[0] - h.p[0], w.p[2] - h.p[2]) < 0.1) w.m.set(1); return clearNear(mud, h.p, 0.085, dt * 5) / 0.95; } });
  for (const m of mud) m.node.visible = false; for (const w of wet) w.m.set(1);
  await work(1, 'brush', '바큇살 틈에 먼지가 남았어요. 틈새에는 무엇을 쓸까요? <em>붓</em>을 골라요', '<em>붓</em>으로 테두리 안쪽과 가운데 <em>틈새</em>를 쓸어요', { geo: P.brush, kind: 'cloth', off: 0.0, rest: () => dust.find(o => o.left > 0)?.p, work: (h, dt) => clearNear(dust, h.p, 0.1, dt * 8) / 0.86 }); for (const m of dust) m.node.visible = false;
  await work(2, 'cloth', '물기가 남으면 녹이 슬어요. <em>손걸레</em>를 골라요', '<em>손걸레</em>로 물방울을 닦아요', { geo: g => P.rag(g, 0.14, 0.12), kind: 'cloth', off: 0.004, rest: () => wet.find(o => o.left > 0)?.p, work: (h, dt) => clearNear(wet, h.p, 0.08, dt * 7) / 0.94 }); for (const m of wet) m.node.visible = false;
  sfx.great(); const c = st.xy(AT); st.sparkle(c.x, c.y, 12); st.floatText(c.x, c.y - 150, '반짝반짝! 소독 끝'); await sleep(1000);
  await st.result({ head: '깨끗하게 소독했어요! ♨️', rows: [['순서', '스팀 → 붓 → 손걸레'], ['까닭', '여러 사람이 함께 써서 세균이 묻기 쉬워요'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
