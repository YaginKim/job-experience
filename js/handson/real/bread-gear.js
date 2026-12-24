// 위생 준비 (사실적인 화면): 손 씻고 물 잠그기 → 앞치마 → 위생모 → 마스크. 순서와 점수는 ../kits/bread-gear.js와 같아요.
import { sfx, sleep } from '../stage.js';
import { STEPS } from '../kits/bread-gear.js';
import { score } from '../kits/common.js';
import { WASH } from '../../world/real/meal-props.js';
import { P, selfie, washHands } from './lib/bakery.js';

const at = p => p.map((v, i) => v + P.RAIL.at[i]); const GLASS = [-0.345, 0.285, 1.315, 1.905];
export const setup = { icon: '🧼', sheet: '위생 준비 순서', steps: STEPS, view: { eye: [0.06, 1.5, 0.68], look: [0.06, 1.0, 0.0], fov: 58, table: 0.86, wall: 0.1, clear: true, room: [-0.5, 0.5, 1.5, 1.9], center: [0.35, 0.95, 0.35], ext: 1.3 } };
const DRESS = { table: 1, wall: 0.35, eye: [0.52, 1.5, 1.62], look: [0.52, 1.47, 0], fov: 50 };

export async function run(task, st) {
  const looks = [{ apron: false, hat: false, mask: false }, { hat: false, mask: false }, { mask: false }, {}].map(o => selfie(st, o, GLASS, WASH.mirror ? -0.232 : 0)); const look = i => looks.forEach((m, k) => { m.visible = k === i; }); look(0);
  const items = [{ k: 'apron', geo: P.bakerApron, rise: -0.4, to: [-0.03, 1.55, -0.1], min: 130 }, { k: 'hat', geo: P.chefHat, rise: 0.1, to: [-0.03, 1.7, -0.1], min: 120 }, { k: 'mask', geo: P.faceMask, rise: 0, to: [-0.03, 1.62, -0.08], min: 110 }].map(o => ({ ...o, p: st.part({ geo: o.geo, at: at(P.RAIL[o.k]), obj: o.k, wall: 0.4, carry: { lift: 0 }, min: o.min }) }));
  st.step(0); const w = await washHands(st);
  await st.aim(DRESS, 800); w.remove(); const mid = st.xy([-0.03, 1.61, -0.23]); const say = [['apron', '걸이에 있는 <em>앞치마</em>를 끌어다 <em>거울 속 나</em>에게 입혀요 <small>옷의 먼지가 음식에 묻지 않게 해요</small>'], ['hat', '이번에는 <em>위생모</em>를 써요 <small>머리카락이 떨어지지 않게 모두 넣어요</small>'], ['mask', '마지막으로 <em>마스크</em>를 써요 <small>코까지 덮어야 해요</small>']];
  for (const [i, [k, hint]] of say.entries()) {
    st.step(i + 1); st.allow(k); const o = items[i]; st.hint(hint); st.zone('me', mid.x, mid.y, 130, 145); st.guide('drag', o.p, mid); await st.drag(o.p, { zones: [{ ...mid, r: 190 }], anchor: () => st.xy([o.p.p[0], o.p.p[1] + o.rise, o.p.p[2]]) }); st.stopGuide(); st.zone('me'); o.p.lock(); await o.p.to({ at: o.to, s: 0.5 }, 260); o.p.remove(); look(i + 1); sfx.snap(); st.floatText(mid.x, mid.y - 170, ['앞치마 끈을 묶었어요', '머리카락 쏙!', '코까지 꼭!'][i]); await sleep(550);
  }
  sfx.great(); st.sparkle(mid.x, mid.y, 10); st.floatText(mid.x, mid.y - 190, '제과제빵사 준비 끝!'); await sleep(1000);
  await st.result({ head: '위생 준비 끝! 🧼', rows: [['손 씻기', '비누로 30초 + 물 잠그기'], ['입은 것', '앞치마, 위생모, 마스크'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
