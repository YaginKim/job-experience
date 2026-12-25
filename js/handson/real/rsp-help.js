// 믿을 만한 사람에게 말하기 (사실적인 화면): 연락처에서 고르기 → 전화 걸기 → 무슨 일인지 말하기.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/rsp-help.js';
import { score } from '../kits/common.js';
import { P, ask, say, smartphone, ui } from './lib/corp.js';

const H0 = P.TALK.table + 0.012; const AT = [-0.02, H0 + 0.052, 0.1]; const WHOS = '선생님'; const V = { eye: [0.0, 1.15, 0.98], look: [0.0, 0.5, 0.05], fov: 46 };
export const setup = { icon: '☎️', sheet: '도움 받는 순서', steps: STEPS, view: { ...V, table: H0, wall: 0, clear: true, center: [0, 0.5, 0], ext: 1.2 } };
const LIST = [{ emoji: '🙍', name: '박 대리', sub: '회사' }, { emoji: '👩‍🏫', name: '선생님', sub: '학교 · 진로 상담' }, { emoji: '❓', name: '모르는 사람', sub: '인터넷 채팅' }, { emoji: '👩', name: '엄마', sub: '가족' }];

export async function run(task, st) {
  st.put(P.tissue, [0.3, H0, -0.12], [0, -0.3, 0]); st.put(g => g.box(0.05, 0.05, 0.05, 0, 0, 0, P.O.dark, { bev: 0.006 }), [AT[0], H0, AT[2] - 0.03]); let sec = 0;
  const ph = smartphone(st, AT, 0.62, (x, W, H, s) => { if (s.page === 'list') { ui.bar(x, W, H, '연락처'); LIST.forEach((r, i) => ui.row(x, W, H, 0.22 + i * 0.175, r)); } else { x.fillStyle = '#26364f'; x.fillRect(0, 0, W, H); x.font = `${H * 0.2}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText('👩‍🏫', W / 2, H * 0.27); ui.key(x, W, H, 0.5, 0.46, 0.9, 0.09, '선생님', '#26364f'); ui.key(x, W, H, 0.5, 0.56, 0.9, 0.07, s.page === 'card' ? '전화할까요?' : s.page === 'ring' ? '전화 거는 중…' : `통화 중 0:0${sec}`, '#26364f', '#a9c6e2'); if (s.page === 'card') { ui.key(x, W, H, 0.5, 0.76, 0.7, 0.13, '📞 전화 걸기', '#2f8a62'); ui.key(x, W, H, 0.5, 0.91, 0.7, 0.09, '나중에', '#5a6a75'); } } }, { page: 'list' }); await sleep(500); await st.aim(ph.near(), 800);
  st.step(0); st.hint('힘든 일을 <em>믿고 말할 수 있는 사람</em>은 누구일까요?'); await ph.press(LIST.map((r, i) => ({ u: 0.5, v: 0.22 + i * 0.175, w: 0.94, h: 0.155, ok: i === 1, note: i === 3 ? '맞아요, <em>가족</em>에게 말해도 좋아요! 지금은 선생님께 연습해 봐요' : '', why: i ? '인터넷에서 만난 <b>모르는 사람</b>은 위험할 수 있어요' : '나를 <b>괴롭힌 사람</b>이에요. 다른 사람을 골라요' }))); ph.show({ page: 'card' });
  st.step(1); st.hint('혼자 참지 말고 바로 <em>전화를 걸어요</em>'); await ph.press([{ u: 0.5, v: 0.76, w: 0.7, h: 0.13, ok: true }, { u: 0.5, v: 0.91, w: 0.7, h: 0.09, why: '미루면 더 힘들어질 수 있어요. <b>지금</b> 말해 봐요' }], true); ph.show({ page: 'ring' }); for (let i = 0; i < 2; i++) { sfx.clink(); await sleep(650); } ph.show({ page: 'talk' }); const off = st.view.onTick((dt) => { off.t = (off.t || 0) + dt; const s = Math.min(9, Math.floor(off.t)); if (s !== sec) { sec = s; ph.show({}); } });
  st.step(2); await st.aim(V, 600); st.hint('누가, 무엇을 했는지 <em>있었던 일</em>을 말해요'); await ask(st, task.choice, { who: WHOS }); say(st, '말해 줘서 고마워요. 네 잘못이 아니에요. 같이 해결해요!', WHOS); sfx.great(); st.sparkle(800, 420, 10); await sleep(2700); say(st, ''); off(); void anim;
  await st.result({ head: '용기 내서 말했어요! ☎️', rows: [['믿을 만한 사람', '가족, 선생님, 직업재활사, 친한 동료'], ['말할 것', '누가, 언제, 무엇을 했는지'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
