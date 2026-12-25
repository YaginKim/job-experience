// 괴롭힘 알아보기 (사실적인 화면): 게시판에 상황 카드를 "괴롭힘이에요 / 아니에요"로 나눠 붙여요.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/rsp-know.js';
import { score, shuffle } from '../kits/common.js';
import { sort } from './lib/shop.js';
import { P, board, cardPart, fit, need, words, workTable } from './lib/corp.js';

const B = P.BOARD; const Y = B.y; const Z = 0.012; const TB = [0, 0.88, 0.6];
const CARDS = [
  { t: '장난이라며\n머리를 때려요', e: '✋', bad: true, why: '아프게 하는 건 장난이 아니에요. <b>괴롭힘</b>이에요' }, { t: '일하는 방법을\n다시 알려 줘요', e: '🗂️', bad: false, why: '일을 잘하도록 <b>가르쳐 주는 것</b>은 괴롭힘이 아니에요' }, { t: '밤마다\n나쁜 문자를 보내요', e: '📱', bad: true, why: '퇴근한 뒤에 나쁜 문자로 괴롭히는 것도 <b>괴롭힘</b>이에요' },
  { t: '매일 자기 점심을\n사 오라고 시켜요', e: '🍱', bad: true, why: '일과 상관없는 심부름을 시키는 것은 <b>괴롭힘</b>이에요' }, { t: '위험하니 장갑을\n끼라고 말해요', e: '🧤', bad: false, why: '안전을 위해 알려 주는 말이에요. 괴롭힘이 <b>아니에요</b>' }, { t: '나만 빼고 일부러\n말을 안 걸어요', e: '🙊', bad: true, why: '일부러 따돌리는 것도 마음을 아프게 하는 <b>괴롭힘</b>이에요' }];
export const setup = { icon: '🔍', sheet: '카드 나누는 순서', steps: STEPS, view: { eye: [0, 1.5, 1.86], look: [0, 1.25, 0], fov: 56, table: TB[1], wall: 0.05, clear: true, room: [-1.2, 0.2, 1.2, 2.4], center: [0, 1.3, 0.2], ext: 1.3 } };

export async function run(task, st) {
  st.put(workTable(0.6, 0.34, TB[1]), [TB[0], 0, TB[2]]); const side = (x, t, c, pale) => board(st, 0.9, 1.06, 900, (g, W, H) => { g.fillStyle = pale; g.fillRect(0, 0, W, H); g.fillStyle = c; g.fillRect(0, 0, W, H * 0.15); fit(g, t, W / 2, H * 0.08, H * 0.085, 800, '#fff', W * 0.92); g.strokeStyle = c; g.lineWidth = 5; g.setLineDash([16, 14]); for (let i = 0; i < 4; i++) g.strokeRect(W * (0.035 + (i % 2) * 0.48), H * (0.19 + Math.floor(i / 2) * 0.4), W * 0.45, H * 0.36); g.setLineDash([]); }, { at: [x, Y + 0.575, Z - 0.006], rough: 0.8 }); side(-0.47, '괴롭힘이에요', '#c8322a', '#fdf0ee'); side(0.47, '괴롭힘이 아니에요', '#2f8a62', '#eef8f2');
  const slot = (x, i) => [x - 0.216 + (i % 2) * 0.432, Y + 0.575 + 0.53 - 1.06 * (0.37 + Math.floor(i / 2) * 0.4), Z]; const n = [0, 0]; const deck = [...shuffle(CARDS.slice(0, 3)), ...shuffle(CARDS.slice(3))]; const spots = [{ at: [-0.47, Y + 0.5, Z], r: 230, zone: [215, 220] }, { at: [0.47, Y + 0.5, Z], r: 230, zone: [215, 220] }];
  for (const [i, c] of deck.entries()) { if (i % 3 === 0) st.step(i / 3); const p = cardPart(st, { text: c.t, emoji: c.e, w: 0.4, h: 0.36, edge: '#5a6a75' }, { at: [TB[0], TB[1] + 0.17, TB[2]], rot: [-0.3, 0, 0], wall: 0.06, floor: TB[1] + 0.17, carry: { rx: 0, lift: 0.02 }, min: 170 }); st.allow('card'); st.hint(`카드를 읽어요. <em>괴롭힘</em>인가요, <em>아닌가요</em>? 맞는 쪽에 붙여요 ${need(i, 6)}`); const k = c.bad ? 0 : 1; if (!i) st.guide('drag', p, st.xy(spots[k].at)); await sort(st, p, spots, k, () => c.why, { seat: { at: slot(k ? 0.47 : -0.47, n[k]++), rx: 0, ry: 0, rz: 0, s: 0.98 } }); sfx.snap(); await sleep(260); }
  st.step(2); st.allow(); const rule = cardPart(st, { text: '괴롭힘은 내 잘못이 아니에요.\n혼자 참지 말고 말해요!', w: 0.86, h: 0.24, back: '#fff7d6', edge: '#e0a21e' }, { at: [TB[0], TB[1] + 0.12, TB[2] + 0.02], rot: [-0.3, 0, 0], obj: 'rule', min: 240 }); st.allow('rule'); st.hint('꼭 기억할 말이에요. 소리 내어 읽고 <em>카드를 눌러요</em>'); st.guide('tap', rule); await st.tap(rule.el); st.stopGuide(); rule.face.redraw(true); sfx.great(); st.sparkle(rule.x, rule.y, 12); await sleep(900); void words; void anim;
  await st.result({ head: '괴롭힘을 구별할 수 있어요! 🔍', rows: [['괴롭힘', '때리기, 나쁜 문자, 심부름, 따돌리기'], ['괴롭힘 아님', '일 가르쳐 주기, 안전 알려 주기'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
