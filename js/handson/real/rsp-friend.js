// 힘든 동료 돕기 (사실적인 화면): 다가가 물어보기 → 휴지 건네기 → 함께 알리러 가기.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/rsp-friend.js';
import { place, score } from '../kits/common.js';
import { P, WHO, ask, quiz, say, sitter } from './lib/corp.js';
import { someone } from './lib/people.js';

const NAME = '최 사원'; const H0 = P.DESK.h;
export const setup = { icon: '🤝', sheet: '동료를 돕는 순서', steps: STEPS, view: { eye: [-0.5, 1.42, 2.42], look: [0.08, 0.92, 0.72], fov: 46, table: H0, wall: 0.7, clear: true, also: ['mydesk'], center: [0, 0.8, 0.7], ext: 1.5 } };

export async function run(task, st) {
  st.put(g => P.officeChair(g), [0.1, 0, 0.72], [0, -0.1, 0]); const her = await someone(st, 'frill', [0.08, 0, 1.0], -0.12, { sit: 0.45, arms: 'weep' }, () => { const g = sitter(st, WHO.choi, [0.08, 0.0, 1.0], -0.12, { hand: 0.6, spread: 0.08, reach: 0.02 }); g.mesh.rotation.x = 0.05; return g; }); her.smile(0, 1); her.sad(1, 1); const box = st.part({ geo: P.tissue, at: [-0.42, H0, 0.2], rot: [0, 0.2, 0], obj: 'tissue', tag: '휴지', min: 140, wall: 0.6, carry: { lift: 0.06 } }); box.lock();
  st.step(0); say(st, '흑흑…', NAME); await sleep(1300); st.hint('옆자리 최 사원이 울고 있어요. <em>따뜻하게</em> 말을 걸어요'); await ask(st, task.choice, { who: NAME, onWrong: () => her.react('no') }); her.pose('lap', 900); her.sad(0.6); her.react('yes'); her.tell('고마워요… 정말 그래도 될까요?', NAME); await sleep(1700); say(st, '');
  st.step(1); box.unlock('tissue'); st.scene.appendChild(box.el); st.allow('tissue'); const to = [0.03, 0.62, 1.12]; const z = st.xy([to[0], to[1] + 0.06, to[2]]); await place(st, box, { to: { ...z, seat: { at: to, rx: 0, ry: -0.1, rz: 0, r: 0 } }, r: 150, zone: [90, 64], hint: '눈물을 닦을 수 있게 <em>휴지</em>를 건네요 <small>말없이 옆에 있어 주는 것도 도움이 돼요</small>' }); box.lock(); sfx.tap(); her.sad(0.15); her.react('yes'); her.tell('고마워요. 마음이 좀 나아졌어요.', NAME); await sleep(1700); say(st, '');
  st.step(2); st.hint('이제 <em>어디로</em> 함께 갈까요?'); await quiz(st, '나', '"우리 같이 가요!" 어디로 갈까요?', [['인사팀 과장님께 함께 말하러 간다', true, '맞아요! 둘이 함께 말하면 더 힘이 나요. 회사도 더 잘 도울 수 있어요.'], ['박 대리님께 가서 같이 싸운다', false, '싸우면 다칠 수 있어요. 도와줄 사람에게 가요.'], ['인터넷에 이름을 올린다', false, '이름을 올리면 더 큰 문제가 생길 수 있어요.']]); her.sad(0); her.react('yes'); her.tell('네! 같이 가요. 옆에 있어 줘서 고마워요.', NAME); sfx.great(); st.sparkle(800, 420, 12); await sleep(2300); say(st, ''); void anim;
  await st.result({ head: '좋은 동료예요! 🤝', rows: [['해 준 말', '많이 힘들었겠어요. 같이 가요'], ['도와준 방법', '이야기 듣기, 휴지 건네기, 함께 가기'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
