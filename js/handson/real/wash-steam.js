// 겉면 스팀 세차 (사실적인 화면): 스팀을 위 → 가운데 → 아래 차례로 뿌려요. 스팀이 닿은 자리의 때만 녹아 없어져요.
import { sfx, sleep } from '../stage.js';
import { STEPS } from '../kits/wash-steam.js';
import { say, score } from '../kits/common.js';
import { P, DIRT, bar, carHull, put, settle, share, sight, steamer, sweep } from './lib/wash.js';

const BANDS = [[1.03, 1.7, '<em>지붕과 유리</em>', '맨 위부터예요. 화면을 누른 채 문질러'], [0.62, 1.03, '<em>보닛과 문</em>', '이제 가운데예요.'], [0.0, 0.62, '<em>아래쪽</em>', '마지막은 아래예요. 흙이 많이 붙어 있어요.']]; const FROM = [1.35, 1.15, 1.6];
export const setup = { icon: '💨', sheet: '스팀 세차 순서', steps: STEPS, view: { eye: [2.35, 1.95, 2.75], look: [0.22, 0.78, 0.3], fov: 46, table: 0.62, wall: 1.2, room: [0.7, -1.6, 3.0, 3.2], center: [0.6, 0.7, 0.8], ext: 2.2 } };

export async function run(task, st) {
  const V = st.view; const { skin } = V; skin.finish(); skin.fill('dirty'); V.refresh(); const steam = steamer(st); const mate = put(st, { gloves: true, goggles: true }, [-1.45, 0, 0.9], 1.45); let from = FROM; let busy = false; const far = V.onTick((dt) => { if (busy) steam.jet([-1.2, 1.15, 0.9], { p: [-0.72, 1.0, 0.7], n: [-1, 0.2, 0] }, Math.min(dt, 0.05), 0.35); });
  for (const [i, [y0, y1, name, tip]] of BANDS.entries()) {
    st.step(i); const list = sight(st, p => p[1] >= y0 && p[1] < y1); V.band(y0, y1, 1.25); const say1 = k => st.root.querySelector('.hs-hint-text').innerHTML = `${tip} ${name}에 스팀을 뿌려요 ${bar(k)}`; st.hint(`${tip} ${name}에 스팀을 뿌려요 <small>파랗게 빛나는 곳이 지금 할 곳이에요</small>`); const a = [[0.1, 1.5, 0.1], [0.5, 1.0, 1.4], [0.9, 0.45, 0.2]][i]; const b = [[0.3, 1.2, 0.6], [0.9, 0.85, 0.3], [0.7, 0.4, 1.95]][i]; st.guide('drag', st.xy(a), st.xy(b)); let shown = -1; busy = true;
    const tool = await sweep(st, { hull: carHull(), geo: P.steamGun, kind: 'gun', off: 0.27, from, hose: { to: [1.35, 3.0, -0.6], s: P.M.hoseRed }, sound: 'steam', check: h => (h.p[1] < y0 - 0.06 ? '스팀은 <em>위에서 아래로</em>! 때가 흘러내리니까 위쪽 먼저 해요' : null),
      rest: () => skin.undone(list, DIRT, v => v < 0.18), work(h, dt, { tip: at }) { steam.jet(at, h, dt); skin.brush(h.p, 0.29, (v, o, k) => { v[o] = Math.max(0, v[o] - dt * 4.2 * k); v[o + 1] = Math.min(1, v[o + 1] + dt * 3 * k); }); const k = share(skin, list, DIRT, v => v < 0.18) / 0.8; const q = Math.round(k * 20); if (q !== shown) { shown = q; say1(k); } return k; } });
    from = [tool.node.position.x, tool.node.position.y, tool.node.position.z]; busy = false; V.band(); st.stopGuide(); await settle(skin, p => p[1] >= y0 - 0.02, (v, o, k) => { v[o] += (0 - v[o]) * k; v[o + 1] += (0.85 - v[o + 1]) * k; }, 500); V.refresh(); tool.remove(); const c = st.xy(a); st.sparkle(c.x, c.y); await sleep(250);
  }
  far(); skin.fill('steamed'); V.refresh(); mate.react('yes'); say(st, '저쪽 옆면은 제가 했어요. 때가 싹 녹았네요!', '동료'); sfx.great(); await sleep(1900); say(st, '');
  await st.result({ head: '겉면 스팀 세차 끝! 💨', rows: [['순서', '위 → 가운데 → 아래'], ['스팀 거리', '차에서 한 뼘 떨어져서'], ['함께 한 일', '반대쪽은 동료가'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
