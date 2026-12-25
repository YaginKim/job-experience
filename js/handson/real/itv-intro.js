// 30초 자기소개 만들기 (사실적인 화면): 문장 띠를 순서대로 붙이고, 시간을 재며 말해 봐요.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/itv-intro.js';
import { choose, score, shuffle } from '../kits/common.js';
import { P, board, cardPart, words } from './lib/corp.js';

const B = P.INTRO; const Z = 0.014; const LX = -0.42; const RX = 0.42; const SW = 0.78; const SH = 0.125; const Y = i => B.y + 0.8 - i * 0.165;
const LINES = ['안녕하십니까?', '저는 김하늘입니다.', '사무보조 일에 지원했습니다.', '저는 정리를 꼼꼼하게 잘합니다.', '열심히 배우겠습니다. 감사합니다!']; const TIP = ['가장 먼저 <em>인사</em>를 해요', '다음은 내 <em>이름</em>이에요', '어떤 <em>일</em>에 지원했는지 말해요', '내가 <em>잘하는 것</em>을 말해요', '마지막은 <em>다짐과 감사 인사</em>예요']; const WHAT = ['인사', '이름', '지원한 일', '잘하는 것', '마무리'];
export const setup = { icon: '🗣️', sheet: '자기소개 만드는 순서', steps: STEPS, view: { eye: [0, 1.5, 1.62], look: [0, 1.42, 0], fov: 56, table: 0.9, wall: 0.03, clear: true, room: [-1.2, 0.2, 1.2, 2.2], center: [0, 1.4, 0.1], ext: 1.2 } };

export async function run(task, st) {
  for (let i = 0; i < 5; i++) board(st, SW, SH, 760, (x, W, H) => { x.fillStyle = '#eef3f7'; x.fillRect(0, 0, W, H); x.strokeStyle = '#9fb0ba'; x.lineWidth = 5; x.setLineDash([16, 12]); x.strokeRect(3, 3, W - 6, H - 6); x.setLineDash([]); x.fillStyle = '#2f5f9e'; x.beginPath(); x.arc(H * 0.55, H / 2, H * 0.33, 0, 7); x.fill(); words(x, String(i + 1), H * 0.55, H * 0.53, H, H * 0.5, '#fff'); words(x, WHAT[i], W * 0.56, H * 0.52, W * 0.7, H * 0.48, '#9fb0ba'); }, { at: [LX, Y(i), Z], rough: 0.5 });
  const pos = shuffle([0, 1, 2, 3, 4]); const cards = LINES.map((t, i) => cardPart(st, { text: t, w: SW, h: SH, back: '#fff7d6', edge: '#e0a21e' }, { at: [RX, Y(pos[i]), Z], wall: 0.05, floor: 0.6, carry: { lift: 0 }, min: 120 }));
  for (let i = 0; i < 5; i++) { if (i === 0) st.step(0); if (i === 2) st.step(1); if (i === 4) st.step(2); const at = [LX, Y(i), Z + 0.004]; const z = st.xy(at); st.allow('card'); if (!i) st.guide('drag', cards[0], z); await choose(st, { right: cards[i], wrongs: cards.slice(i + 1).map((p, k) => ({ piece: p, msg: `그건 <b>${WHAT[i + 1 + k]}</b> 문장이에요. 지금은 <b>${WHAT[i]}</b> 차례예요` })), to: { ...z, seat: { at, rx: 0, ry: 0, rz: 0, r: 0 } }, r: 150, zone: [200, 40], hint: `${TIP[i]} <small>알맞은 문장을 왼쪽 ${i + 1}번 자리에 붙여요</small>` }); cards[i].lock(); sfx.snap(); await sleep(180); }
  // ---------------------------------------------------------------- 말하기
  st.step(3); let k = 0; let on = -1; const clock = board(st, 0.62, 0.34, 640, (x, W, H) => { x.fillStyle = '#26364f'; x.fillRect(0, 0, W, H); words(x, `${Math.round(k * 30)}초`, W / 2, H * 0.4, W * 0.8, H * 0.6, '#fff'); x.fillStyle = '#3d5273'; x.fillRect(W * 0.08, H * 0.76, W * 0.84, H * 0.12); x.fillStyle = '#7cf0a0'; x.fillRect(W * 0.08, H * 0.76, W * 0.84 * k, H * 0.12); }, { at: [RX, B.y + 0.62, Z] }); const mic = cardPart(st, { text: '꾹 누르고\n소리 내어 말하기', emoji: '🎤', w: 0.5, h: 0.3, back: '#eaf6ef', edge: '#2f8a62' }, { at: [RX, B.y + 0.24, Z], obj: 'mic', min: 220 }); st.allow('mic'); st.hint('<em>마이크를 누르고</em> 문장을 소리 내어 읽어요. 색이 바뀌는 문장을 따라 읽으면 돼요'); st.guide('tap', mic);
  await st.hold(mic.el, 11000, (q, down, edge) => { if (edge === 'start') { st.stopGuide(); sfx.pick(); } const r = Math.round(q * 30); if (r !== Math.round(k * 30) || q === 1) { k = q; clock.redraw(); } const n = down ? Math.min(4, Math.floor(q * 5)) : -1; if (n !== on) { on = n; cards.forEach((c, i) => c.face.redraw(i === n)); if (n >= 0) sfx.chirp(); } }); cards.forEach(c => c.face.redraw(false)); sfx.great(); st.sparkle(800, 400, 12); st.floatText(800, 330, '또박또박 잘했어요!'); await sleep(1100); void anim;
  await st.result({ head: '자기소개를 완성했어요! 🗣️', rows: [['순서', '인사 → 이름 → 지원한 일 → 잘하는 것 → 마무리'], ['연습', '집에서 하루에 한 번씩 거울 보고 말하기'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
