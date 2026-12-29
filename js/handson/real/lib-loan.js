// 대출 창구 응대 (사실적인 화면): 대출 데스크 직원 자리에 앉아서 이용자 카드를 스캐너에 대기 → 화면에 '대출 정지' →
// 학생에게 대답 고르기 → [대출] 대신 [예약] 누르기 → 예약 쪽지와 카드를 돌려드리기. 순서와 점수는 ../kits/lib-loan.js와 같아요.
import { sfx, sleep, ease } from '../stage.js';
import { STEPS } from '../kits/lib-loan.js';
import { ask, say, score } from '../kits/common.js';
import { handScanner, libCard, slip, slipPrinter, screenFrame, SCREEN } from '../../world/real/lib-tools.js';
import { keyboard } from '../../world/real/lib-props.js';
import { somebody } from './lib/meal.js';
import { book, screen, fit, board, DARK, GREEN, LIME } from './lib/lib.js';
import { livePerson, plain } from './lib/people.js';

const T = 0.74; const C = 1.06; const MON = [-0.42, T, -0.04]; const SCAN = [0.1, T, 0.04]; const PRN = [0.45, T, -0.06]; const KID = [0.14, 0, -0.8]; const HAND = [0.12, 1.12, -0.42]; const BOOK = '마법 학교 1';
export const setup = { icon: '📚', sheet: '대출 응대 순서', steps: STEPS, view: { eye: [-0.04, 1.3, 0.8], look: [-0.02, 0.98, -0.55], fov: 54, table: T, wall: 0.0, clear: true, room: [-1.2, -1.4, 1.2, 1.2], center: [0, 0.9, -0.2], ext: 1.3 } };

export async function run(task, st) {
  st.put(g => screenFrame(g), MON); st.put(g => keyboard(g), [MON[0], T, 0.2]); st.put(handScanner, SCAN); st.put(slipPrinter, PRN);
  const W = SCREEN.w; const H = SCREEN.h; const Y = T + SCREEN.y; const Z = MON[2] + 0.002; let state = { mode: 'wait' };
  const mon = screen(st, W, H, 800, (x, w, h, s = state) => {
    x.fillStyle = '#eef3ee'; x.fillRect(0, 0, w, h); x.fillStyle = DARK; x.fillRect(0, 0, w, h * 0.14); fit(x, '이음 도서관 · 대출 반납', w * 0.03, h * 0.07, h * 0.075, 800, '#fff', w * 0.6, 'left');
    if (s.mode === 'wait') { fit(x, '이용자 카드를 대 주세요', w / 2, h * 0.5, h * 0.09, 800, '#21302a', w * 0.9); return; }
    fit(x, '이서윤  (2학년 3반)', w * 0.05, h * 0.25, h * 0.075, 800, '#21302a', w * 0.6, 'left'); fit(x, `빌리려는 책: 「${BOOK}」`, w * 0.05, h * 0.36, h * 0.06, 700, '#3b4a40', w * 0.9, 'left');
    x.fillStyle = s.mode === 'done' ? '#e6f2d6' : '#fde3df'; x.fillRect(w * 0.05, h * 0.44, w * 0.9, h * 0.2); fit(x, s.mode === 'done' ? `예약 완료 ✔  정지가 풀리면 연락드려요` : '⛔ 대출 정지 중 (연체 3일 → 3일 동안)', w / 2, h * 0.54, h * 0.07, 800, s.mode === 'done' ? GREEN : '#b3261e', w * 0.86);
    const btn = (i, t, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(w * (0.06 + i * 0.31), h * 0.72, w * 0.26, h * 0.18, 12); x.fill(); fit(x, t, w * (0.19 + i * 0.31), h * 0.81, h * 0.08, 900, '#fff', w * 0.22); };
    btn(0, '대출', s.mode === 'done' ? '#b9c2bb' : '#2f6fb5'); btn(1, '예약', s.mode === 'done' ? '#b9c2bb' : GREEN); btn(2, '반납', '#b9c2bb');
  }, { at: [MON[0], Y, Z] });
  const on = (i) => st.press([[0.06 + i * 0.31, 0.72], [0.32 + i * 0.31, 0.72], [0.32 + i * 0.31, 0.9], [0.06 + i * 0.31, 0.9]].map(([u, v]) => [MON[0] - W / 2 + u * W, Y + H / 2 - v * H, Z]), `btn${i}`, { min: 70 });
  const kid = await livePerson(st, 'knit', KID, 0, { lamp: 2.0 }) || plain(st, somebody(st, { coat: '#4e8562', long: true, at: KID, k: 0.93 }));
  const lent = book(st, { title: BOOK, call: '813.7 마12', color: '#4a3b5c', w: 0.03, h: 0.24, d: 0.17 }, { at: [-0.14, C + 0.015, -0.2], rot: [0, 0.35, Math.PI / 2] }); lent.lock();
  const card = st.part({ geo: libCard, at: [0.22, C + 0.002, -0.17], rot: [0, 0.3, 0], obj: 'card', min: 90, carry: { lift: 0.05, rx: 0.5 } });

  // ---------------------------------------------------------------- 1) 카드
  kid.tell(`안녕하세요! 「${BOOK}」 빌리고 싶어요.`, '학생'); st.step(0); st.allow('card'); st.hint('학생이 내민 <em>이용자 카드</em>를 <em>스캐너</em>에 대요');
  const sc = st.xy([SCAN[0], T + 0.14, SCAN[2] + 0.1]); st.zone('scan', sc.x, sc.y, 70, 50); st.guide('drag', card, sc); await st.drag(card, { zones: [{ ...sc, r: 130 }] }); st.stopGuide(); st.zone('scan'); card.lock();
  await card.to({ at: [SCAN[0], T + 0.12, SCAN[2] + 0.13], rx: 1.2, ry: 0, rz: 0 }, 160); sfx.chirp(); setTimeout(() => sfx.chirp(), 90); state = { mode: 'stop' }; mon.redraw(); await sleep(300); await card.to({ at: [0.27, T + 0.002, -0.02], rx: 0, ry: -0.2, rz: 0 }, 300);
  // ---------------------------------------------------------------- 2) 대답
  st.step(1); st.allow(); st.hint('화면을 보니 <em>대출 정지</em>예요. 학생에게 뭐라고 할까요?'); say(st, ''); await ask(st, task.choice, { who: '학생' }); await kid.react('no');
  kid.tell('그럼… 예약은 할 수 있어요?', '학생');
  // ---------------------------------------------------------------- 3) 버튼
  st.step(2); const bs = [0, 1, 2].map(on); st.allow('btn0', 'btn1', 'btn2'); st.hint(`학생이 「${BOOK}」${'를'} 나중에 빌릴 수 있게 화면에서 알맞은 <em>버튼</em>을 눌러요`);
  for (;;) { const i = await Promise.race(bs.map((b, k) => st.tap(b.el, { slow: true, right: k === 1 }).then(() => k))); if (i === 1) break; st.addMistake(); sfx.no(); st.toast(i === 0 ? '<span class="hs-warn">대출 정지 중이라 <b>대출</b>은 안 돼요. 정지가 풀리면 빌릴 수 있게 <b>예약</b>해요</span>' : '<span class="hs-warn"><b>반납</b>할 책이 아니에요. 나중에 빌릴 수 있게 <b>예약</b>해요</span>', 2200); }
  bs.forEach(b => b.remove()); sfx.ok(); state = { mode: 'done' }; mon.redraw();
  const paper = st.part({ geo: g => slip(g), at: [PRN[0], T + 0.092, PRN[2] + 0.02], rot: [-1.2, 0, 0], obj: 'slip', min: 90, carry: { lift: 0.05, rx: 0.6 } }); paper.lock();
  board(st, 0.064, 0.104, 300, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = DARK; x.fillRect(0, 0, w, h * 0.13); fit(x, '예약 쪽지', w / 2, h * 0.065, h * 0.07, 800, '#fff', w * 0.9); fit(x, `「${BOOK}」`, w / 2, h * 0.28, h * 0.075, 800, '#21302a', w * 0.9); fit(x, '이서윤 (2-3)', w / 2, h * 0.42, h * 0.06, 700, '#3b4a40', w * 0.9); x.fillStyle = LIME; x.fillRect(w * 0.1, h * 0.55, w * 0.8, h * 0.16); fit(x, '정지가 풀리면 빌려 가요', w / 2, h * 0.63, h * 0.055, 800, DARK, w * 0.76); for (let i = 0; i < 30; i++) x.fillRect(w * 0.12 + i * w * 0.025, h * 0.8, (i % 3) + 1, h * 0.1); }, { parent: paper.node, at: [0, 0.0006, 0], rot: [-Math.PI / 2, 0, 0], rough: 0.7 });
  sfx.pump?.(500); await paper.to({ at: [PRN[0], T + 0.1, PRN[2] + 0.1], rx: -0.4 }, 600); await paper.to({ at: [0.24, T + 0.003, -0.16], rx: 0, ry: 0.15 }, 300, ease.out);
  // ---------------------------------------------------------------- 4) 돌려드리기
  st.step(3); kid.pose('take', 600); paper.unlock('slip'); card.unlock('card'); st.allow('slip', 'card'); st.hint('<em>예약 쪽지</em>와 <em>이용자 카드</em>를 학생에게 돌려드려요'); const h = st.xy(HAND); st.zone('hand', h.x, h.y, 90, 70); st.guide('drag', paper, h);
  const left = new Set([paper, card]); while (left.size) { const p = await Promise.race([...left].map(q => st.drag(q, { zones: [{ ...h, r: 150 }] }).then(() => q))); st.stopGuide(); left.delete(p); p.lock(); await p.to({ at: [HAND[0] + (p === card ? 0.05 : -0.04), HAND[1] - 0.04, HAND[2] - 0.05], rx: 0.9, ry: 0, rz: 0 }, 200); sfx.snap(); }
  st.zone('hand'); await Promise.all([paper, card].map(p => p.to({ at: [HAND[0], 1.0, -0.75] }, 400))); paper.hide(); card.hide(); kid.react('yes');
  kid.pose('rest', 600); kid.tell('알겠어요! 오늘은 열람실에서 읽고, 정지가 풀리면 빌리러 올게요.', '학생'); sfx.great(); await sleep(1700); say(st, '');
  await st.result({ head: '대출 응대 끝! 📚', rows: [['화면', '대출 정지 (연체)'], ['누른 버튼', '예약'], ['돌려드린 것', '예약 쪽지 · 이용자 카드'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
