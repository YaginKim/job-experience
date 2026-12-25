// 물기 닦고 물 왁스 (사실적인 화면): 파란 걸레로 물기 → 물 왁스 뿌리기 → 노란 걸레로 광내기. 걸레는 색깔별로 쓰임이 달라요.
import { sfx, sleep } from '../stage.js';
import { STEPS } from '../kits/wash-wax.js';
import { score } from '../kits/common.js';
import { P, WET, WAX, bar, carHull, settle, share, sight, steamer, sweep, tray } from './lib/wash.js';

const AT = [1.72, 0, 0.72]; const RY = 0.62;
export const setup = { icon: '✨', sheet: '광내는 순서', steps: STEPS, view: { eye: [2.35, 1.95, 2.75], look: [0.22, 0.78, 0.3], fov: 46, table: 0.62, wall: 1.2, room: [0.7, -1.6, 3.0, 3.2], center: [0.6, 0.7, 0.8], ext: 2.2 } };
const TOOLS = [{ key: 'blue', geo: g => P.towel(g, 0, 0.19, 0.15), x: -0.21, tag: '물기' }, { key: 'yellow', geo: g => P.towel(g, 1, 0.19, 0.15), x: 0.0, tag: '왁스' }, { key: 'grey', geo: g => P.towel(g, 2, 0.19, 0.15), x: 0.21, z: 0.03, tag: '바퀴' }, { key: 'wax', geo: g => P.sprayer(g, 'wax', P.M.wax), x: 0.1, z: -0.14, tag: '물 왁스' }];
const WHY = { grey: '회색은 <b>바퀴용</b>이에요. 차 몸에 쓰면 흠집이 나요', yellow: '노란색은 <b>왁스용</b>이에요', blue: '파란색은 <b>물기용</b>이에요', wax: '왁스는 <b>물기를 닦은 다음</b>이에요' };

export async function run(task, st) {
  const V = st.view; const { skin } = V; skin.finish(); skin.fill('steamed'); V.refresh(); const steam = steamer(st); const t = tray(st, AT, TOOLS, { w: 0.68, d: 0.46, h: 0.72, ry: RY }); const body = p => p[1] > 0.7; const start = [AT[0], 0.9, AT[2]];
  const wipe = async (i, key, hint, tip, o) => { st.step(i); const why = { ...WHY }; if (i === 2) why.wax = '왁스는 다 뿌렸어요. 이제 <b>닦아요</b>'; const p = await t.pick(key, hint, why); const list = sight(st, body); st.hint(`${tip} <small>차를 누른 채 이리저리 문질러요</small>`); st.guide('drag', st.xy([0.45, 1.0, 1.5]), st.xy([0.9, 0.85, 0.1])); let shown = -1;
    const r = await sweep(st, { hull: carHull(), from: start, ...o, rest: () => skin.undone(list, o.ch, o.ok), work(h, dt, more) { o.work(h, dt, more); const k = share(skin, list, o.ch, o.ok) / o.goal; const q = Math.round(k * 20); if (q !== shown) { shown = q; st.root.querySelector('.hs-hint-text').innerHTML = `${tip} ${bar(k)}`; } return k; } }); st.stopGuide(); r.remove(); t.back(key); void p; };
  await wipe(0, 'blue', '물기를 닦을 <em>파란 걸레</em>를 골라요', '<em>물방울</em>이 남지 않게 닦아요', { geo: g => P.wiper(g, 0, 0.3, 0.24), kind: 'cloth', off: 0.004, ch: WET, ok: v => v < 0.2, goal: 0.78, work: (h, dt) => skin.brush(h.p, 0.29, (v, o, k) => { v[o + 1] = Math.max(0, v[o + 1] - dt * 15 * k); }) });
  await settle(skin, () => true, (v, o, k) => { v[o + 1] -= v[o + 1] * k; }, 450); V.refresh();
  let puffAt = 0; await wipe(1, 'wax', '<em>물 왁스</em>를 골라요 <small>색을 지키고 물이 또르르 굴러가게 해 줘요</small>', '차 표면에 <em>물 왁스</em>를 골고루 뿌려요', { geo: g => g.at(0, -0.21, -0.056, () => P.sprayer(g, 'wax', P.M.wax), Math.PI), kind: 'held', off: 0.24, ch: WAX, ok: v => v > 0.45, goal: 0.76, sound: 'steam', work: (h, dt, { tip }) => { puffAt += dt; if (puffAt > 0.05) { puffAt = 0; steam.jet(tip, h, 0.05, 0.45); } skin.brush(h.p, 0.34, (v, o, k) => { v[o + 2] = Math.min(1, v[o + 2] + dt * 8 * k); }); } });
  await settle(skin, body, (v, o, k) => { v[o + 2] += (0.9 - v[o + 2]) * k; }, 350);
  await wipe(2, 'yellow', '광을 낼 <em>노란 마른걸레</em>를 골라요', '동글동글 문질러 <em>반짝반짝</em> 광을 내요', { geo: g => P.wiper(g, 1, 0.3, 0.24), kind: 'cloth', off: 0.004, ch: WAX, ok: v => v < 0.25, goal: 0.78, work: (h, dt) => skin.brush(h.p, 0.29, (v, o, k) => { v[o + 2] = Math.max(0, v[o + 2] - dt * 15 * k); }) });
  await settle(skin, () => true, (v, o, k) => { v[o + 2] -= v[o + 2] * k; }, 450); skin.fill('clean'); V.refresh(); sfx.great(); for (const p of [[0.4, 1.05, 1.5], [0.9, 0.95, 0.2], [0.2, 1.5, -0.2]]) { const c = st.xy(p); st.sparkle(c.x, c.y, 8); await sleep(260); } await sleep(900);
  await st.result({ head: '반짝반짝 광내기 끝! ✨', rows: [['물기', '파란 걸레'], ['왁스 광내기', '노란 걸레'], ['회색 걸레', '바퀴에만 써요'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
