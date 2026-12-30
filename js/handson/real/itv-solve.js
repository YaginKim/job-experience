// 어려운 질문에 대답하기 (사실적인 화면): 일하다 생기는 세 가지 일을 어떻게 풀지 말해요.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/itv-solve.js';
import { score } from '../kits/common.js';
import { NAMES, own, panel, view } from './lib/panel.js';
import { say } from './lib/corp.js';

export const setup = { icon: '🧩', sheet: '생각해 볼 문제', steps: STEPS, view };
export async function run(task, st) {
  const p = await panel(st); p.men[1].tell('이번에는 일하다가 생길 수 있는 일을 물어볼게요.', NAMES[1]); p.men[1].react('yes'); await sleep(2200); say(st, '');
  st.step(0); await p.meet(1, 1000); await p.talk(1, task.choice, '일하는 시간에는 <em>무엇이 먼저</em>일지 생각해 봐요', '좋은 생각이에요.');
  st.step(1); await p.meet(0, 1000); await p.talk(0, own('면접관이 "옆 동료가 실수로 물건을 쏟았어요. 어떻게 할 거예요?" 하고 물어요.', [['"다친 곳이 없는지 묻고, 팀장님께 알린 뒤 함께 치우겠습니다."', true, '정말 좋아요! 사람 먼저, 알리기, 함께 돕기. 순서도 딱 맞아요.'], ['"못 본 척하겠습니다."', false, '그대로 두면 다른 사람이 다칠 수 있어요.'], ['"큰 소리로 놀리겠습니다."', false, '실수는 누구나 해요. 놀리면 마음이 아파요.']]), '<em>사람이 다치지 않았는지</em>부터 살펴요', '동료를 잘 도와주겠네요.');
  st.step(2); await p.meet(1, 1000); await p.talk(1, own('면접관이 "일이 많아서 조금 늦게까지 일해야 해요. 그런데 친구와 약속이 있다면요?" 하고 물어요.', [['"팀장님께 약속이 있다고 말씀드리고 상의하겠습니다. 급한 일이면 친구에게 늦는다고 연락하겠습니다."', true, '훌륭해요! 혼자 정하지 않고 상의하는 것이 중요해요.'], ['"말없이 그냥 집에 가겠습니다."', false, '말없이 가면 모두 걱정해요. 먼저 말씀드려요.'], ['"화를 내겠습니다."', false, '힘든 마음도 차분하게 말하면 상의할 수 있어요.']]), '혼자 정하지 말고 <em>누구와 상의</em>할지 생각해요', '네, 그렇게 상의하면 돼요.'); sfx.great(); st.sparkle(800, 400, 12); await sleep(700); void anim;
  await st.result({ head: '문제를 잘 해결했어요! 🧩', rows: [['친구 전화', '일이 끝난 뒤에 하기'], ['동료의 실수', '살피고, 알리고, 돕기'], ['늦게까지 일할 때', '먼저 상의하기'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
