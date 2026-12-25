// 하지 말라고 말하기 (사실적인 화면): 숨 고르기 → 또렷하게 말하기 → 자리 벗어나기.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/rsp-say.js';
import { score } from '../kits/common.js';
import { P, WHO, ask, breathe, pull, say, visitor } from './lib/corp.js';

const AT = [0.86, 0, 0.92]; const RY = -0.82; const NAME = '박 대리';
export const setup = { icon: '✋', sheet: '나를 지키는 순서', steps: STEPS, view: { eye: [-0.42, 1.52, 2.0], look: [0.6, 1.3, 0.62], fov: 48, table: 0.735, wall: 0.4, clear: true, also: ['matedesk'], center: [0.5, 0.9, 0.8], ext: 1.5 } };

export async function run(task, st) {
  const man = visitor(st, g => P.standing(g, WHO.park), [1.9, 0, 0.75], -1.3); await man.walk(AT[0], AT[2], 1100); await man.turn(RY, 350); say(st, '저기요, 내 점심 좀 사 와요. 앞으로 매일요!', NAME); sfx.thud(); await sleep(2300);
  st.step(0); say(st, ''); await breathe(st, 2, [560, 560, 1.0], '깜짝 놀랐지요? 먼저 마음을 가라앉혀요. ');
  st.step(1); st.hint('박 대리님을 보고 <em>또렷하게</em> 말해요. 어떻게 말할까요?'); await ask(st, task.choice, { who: NAME, onWrong: () => man.react('no') }); man.react('yes'); say(st, '어… 미안해요. 안 그럴게요.', NAME); await sleep(2000); say(st, '');
  st.step(2); const m = [-0.1, 1.0, 1.2]; await pull(st, { from: m, to: [m[0] - 0.62, m[1], m[2] + 0.12], obj: 'leave', min: 220, zone: [90, 70], sound: 'tap', hint: '말했으면 <em>자리를 벗어나요</em>. 사람들이 있는 안전한 곳으로! <small>왼쪽으로 끌어요</small>', step: () => {} }); man.walk(1.9, 0.6, 1400); await st.aim({ eye: [-1.0, 1.55, 2.4], look: [-2.2, 1.15, 0.9], fov: 56 }, 1300); sfx.great(); st.floatText(800, 330, '안전한 곳으로 왔어요'); st.sparkle(800, 380, 10); await sleep(1100); void anim;
  await st.result({ head: '용기 있게 말했어요! ✋', rows: [['말하는 방법', '짧고 또렷하게, 상대를 보며'], ['하지 않아요', '욕하기, 때리기, 참기만 하기'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
