// 마지막 질문과 인사 (사실적인 화면): 하고 싶은 말 하기 → 감사 인사 → 의자 넣고 나가기.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/itv-end.js';
import { score } from '../kits/common.js';
import { BOW, P, bowGauge, bowing, pull, rise, say, toEye, ahead } from './lib/corp.js';
import { NAMES, panel, view } from './lib/panel.js';

const T = P.TABLE;
export const setup = { icon: '🎉', sheet: '면접을 마치는 순서', steps: STEPS, view };
export async function run(task, st) {
  const p = await panel(st); st.step(0); await p.meet(0, 1000); await p.talk(0, task.choice, '마지막 기회예요! <em>일하고 싶은 마음</em>이 드러나게 말해요', '좋은 질문이에요. 컴퓨터 자판 연습을 해 두면 도움이 돼요.');
  st.step(1); const chair = st.part({ geo: g => P.chair(g), at: [0.42, 0, 1.18], rot: [0, Math.PI, 0], hit: false }); await st.aim({ eye: [0, 1.52, 1.9], look: [0, 0.98, -0.7], fov: 50 }, 900); say(st, '면접 봐 주셔서 감사합니다!', '나'); const g = toEye(st, bowGauge(st, ahead(st, 1210, 560, 1.0), [0, 0, 0], 0.24)); const c = ahead(st, 800, 420, 1.0); const d = await bowing(st, c, q => g.redraw(q), `"감사합니다!" 하고 말한 다음 <em>아래로 끌어</em> 인사해요 <small>${BOW.from}~${BOW.to}도에서 잠깐 멈춰요</small>`); p.men.forEach(m => m.react('yes')); await rise(d, q => g.redraw(q)); g.visible = false; p.men[1].tell('수고 많았어요. 조심히 가세요!', NAMES[1]); await sleep(1700); say(st, '');
  st.step(2); await st.aim({ eye: [-0.35, 1.5, 2.25], look: [0.3, 0.6, 0.6], fov: 48 }, 700); const a = [0.42, 0.86, 1.46]; const b = [0.0, 0.86, T.chairZ + 0.02]; await pull(st, { from: a, to: [b[0], b[1], b[2] + 0.27], obj: 'chair', min: 190, zone: [80, 60], sound: 'thud', hint: '앉았던 <em>의자</em>를 소리 나지 않게 <em>제자리</em>에 넣어요', step: (k) => { chair.set({ at: [0.42 - 0.42 * k, 0, 1.18 - (1.18 - T.chairZ) * k] }); } }); p.men.forEach(m => m.react('yes')); sfx.great(); st.sparkle(800, 400, 14); st.floatText(800, 300, '면접을 마쳤어요!'); await sleep(1400); void anim;
  await st.result({ head: '끝까지 멋졌어요! 🎉', rows: [['마지막 말', '일하고 싶은 마음 보여 주기'], ['인사', '"감사합니다" 말하고 숙이기'], ['나갈 때', '의자 넣고 조용히'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
