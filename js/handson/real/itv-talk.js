// 질문에 대답하기 (사실적인 화면): 눈 마주치기 → 지원한 까닭 → 잘하는 일.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/itv-talk.js';
import { score } from '../kits/common.js';
import { NAMES, own, panel, view } from './lib/panel.js';
import { say } from './lib/corp.js';

export const setup = { icon: '💬', sheet: '질문에 대답하는 순서', steps: STEPS, view };
export async function run(task, st) {
  const p = await panel(st); p.men[0].tell('어서 오세요. 편하게 앉으세요. 오시느라 고생 많았어요.', NAMES[0]); p.men[0].react('yes'); await sleep(2300); say(st, '');
  st.step(0); await p.meet(0); await p.meet(1, 1200); st.floatText(800, 330, '눈을 잘 마주쳤어요'); await sleep(500);
  st.step(1); await p.talk(0, task.choice, '질문을 끝까지 듣고, <em>눈을 보며 또박또박</em> 대답해요', '네, 잘 들었어요. 준비를 많이 했네요.');
  st.step(2); await p.meet(1, 1100); await p.talk(1, own('면접관이 "가장 잘하는 일이 뭐예요?" 하고 물어요.', [['"문서를 번호대로 정리하는 일을 잘합니다. 학교에서 도서관 책도 정리했습니다."', true, '훌륭해요! 해 본 일을 함께 말하면 더 믿음이 가요.'], ['"저는 잘하는 게 하나도 없어요."', false, '누구나 잘하는 것이 있어요. 작은 것이라도 자신 있게 말해요.'], ['"게임을 밤새 할 수 있어요."', false, '회사 일과 관계있는 것을 말하면 좋아요.']]), '<em>해 본 일</em>을 함께 말하면 더 좋아요', '와, 우리 회사에 꼭 필요한 일이에요!'); sfx.great(); st.sparkle(800, 400, 12); await sleep(700); void anim;
  await st.result({ head: '또박또박 대답했어요! 💬', rows: [['대답할 때', '눈을 보며, 끝까지 또렷하게'], ['모르는 질문은', '"다시 한번 말씀해 주시겠어요?"'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
