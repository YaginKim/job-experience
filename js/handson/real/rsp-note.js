// 있었던 일 적기 (사실적인 화면): 사건 기록지의 빈칸에 맞는 쪽지를 붙여요.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/rsp-note.js';
import { choose, score, shuffle } from '../kits/common.js';
import { HALF, P, board, cardPart, fit } from './lib/corp.js';

const H0 = P.DESK.h; const PAPER = [0, H0 + 0.002, 0.13]; const PW = 0.4; const PH = 0.42; const ROWS = ['언제', '어디서', '누가', '무엇을', '본 사람'];
const NOTE = ['12월 4일 낮 12시', '사무실 내 자리', '박 대리님', '머리를 때리고 점심 심부름을 시켰다', '옆자리 최 사원']; const ASK = ['<em>언제</em> 있었던 일인가요? 날짜와 시간을 찾아요', '<em>어디에서</em> 있었나요? 장소를 찾아요', '<em>누가</em> 그랬나요?', '<em>무엇을</em> 했나요? 있었던 일을 그대로 적어요', '그때 <em>본 사람</em>이 있나요?']; const WHY = ['그건 <b>날짜와 시간</b>이에요', '그건 <b>장소</b>예요', '그건 괴롭힌 <b>사람</b>이에요', '그건 <b>한 일</b>이에요', '그건 <b>본 사람</b>이에요'];
export const setup = { icon: '📝', sheet: '기록하는 순서', steps: STEPS, view: { eye: [0.0, 1.4, 0.64], look: [0.0, 0.76, 0.12], fov: 50, table: H0, wall: -0.4, clear: true, center: [0, 0.75, 0.1], ext: 0.9 } };

export async function run(task, st) {
  st.put(g => { g.box(PW + 0.03, 0.006, PH + 0.03, 0, -0.005, 0, P.O.navy, { bev: 0.002 }); }, PAPER); const rowZ = i => PAPER[2] - PH / 2 + PH * (0.255 + i * 0.158); board(st, PW, PH, 860, (x, W, H) => { x.fillStyle = '#fffef8'; x.fillRect(0, 0, W, H); fit(x, '있었던 일 기록', W / 2, H * 0.09, H * 0.085, 800, '#23303a', W * 0.9); ROWS.forEach((t, i) => { const y = H * (0.255 + i * 0.158); x.fillStyle = '#e6eef6'; x.fillRect(W * 0.03, y - H * 0.066, W * 0.21, H * 0.132); fit(x, t, W * 0.135, y, H * 0.055, 800, '#2f5f9e', W * 0.19); x.strokeStyle = '#9fb0ba'; x.lineWidth = 3; x.setLineDash([10, 8]); x.strokeRect(W * 0.25, y - H * 0.066, W * 0.72, H * 0.132); x.setLineDash([]); }); }, { at: [PAPER[0], PAPER[1] + 0.0012, PAPER[2]], rot: [-HALF, 0, 0] });
  const where = shuffle([[-0.38, 0.03], [-0.38, 0.14], [-0.38, 0.25], [0.38, 0.06], [0.38, 0.19]]); const cards = NOTE.map((t, i) => cardPart(st, { text: i === 3 ? '머리를 때리고\n심부름을 시켰다' : t, w: 0.27, h: 0.061, edge: '#e0a21e', back: '#fff7d6' }, { flat: true, at: [where[i][0], H0 + 0.002, where[i][1]], rot: [0, (i % 2 ? -1 : 1) * 0.05, 0], floor: H0, carry: { lift: 0.04, ry: 0 }, min: 120 }));
  for (let i = 0; i < 5; i++) { if (i === 0 || i === 2 || i === 4) st.step(i / 2); const at = [PAPER[0] + PW * 0.11, PAPER[1] + 0.0025, rowZ(i)]; const z = st.xy(at); st.allow('card'); if (!i) st.guide('drag', cards[0], z); await choose(st, { right: cards[i], wrongs: cards.slice(i + 1).map((p, k) => ({ piece: p, msg: `${WHY[i + 1 + k]}. 지금은 <b>${ROWS[i]}</b> 칸이에요` })), to: { ...z, seat: { at, rx: 0, ry: 0, rz: 0, r: 0 } }, r: 120, zone: [190, 36], hint: ASK[i] }); cards[i].lock(); sfx.snap(); await sleep(200); }
  sfx.great(); const c = st.xy(PAPER); st.sparkle(c.x, c.y, 12); st.hint('<em>날짜, 장소, 사람, 한 일</em>을 적어 두면 회사가 조사할 때 큰 도움이 돼요'); await sleep(1900); void anim;
  await st.result({ head: '자세히 적었어요! 📝', rows: ROWS.map((r, i) => [r, NOTE[i]]).concat([['실수', `${st.mistakes}번`]]), quality: score(st) }); await st.close(); return { quality: score(st) };
}
