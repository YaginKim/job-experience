// 대기실에서 기다리기 (사실적인 화면): 알맞은 시각에 도착 → 접수하기 → 휴대전화 끄기 → 바르게 기다리기.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/itv-wait.js';
import { score } from '../kits/common.js';
import { P, WHO, ask, board, quiz, say, smartphone, tapOne, ui, visitor } from './lib/corp.js';
import { someone } from './lib/people.js';

const H0 = P.RECEPT.h + 0.005; const NAME = '안내 직원'; const V = { eye: [0.0, 1.5, 1.42], look: [0.0, 1.2, -0.2], fov: 52 };
export const setup = { icon: '🪑', sheet: '대기실에서 할 일', steps: STEPS, view: { ...V, table: H0, wall: 0, clear: true, room: [-1.2, 0.4, 1.2, 2.2], center: [0, 1.1, 0], ext: 1.2 } };
const TIMES = [[9, 40, true], [10, 0, false], [10, 20, false]];

export async function run(task, st) {
  const lady = await someone(st, 'beige', [0.1, 0, -0.22], 0, {}, () => visitor(st, g => P.standing(g, { ...WHO.desk, k: 0.96, reach: 0.02 }), [0.1, 0, -0.22]));
  // ---------------------------------------------------------------- 1) 시각
  st.step(0); const cards = TIMES.map(([h, m, ok], i) => { const p = st.part({ geo: g => g.box(0.24, 0.3, 0.006, 0, -0.15, -0.004, P.O.white, { bev: 0.002 }), at: [-0.42 + i * 0.3, H0 + 0.15, 0.3], rot: [-0.24, 0, 0], obj: 'time', min: 150 }); board(st, 0.23, 0.29, 400, (x, W, H) => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); const c = W / 2; const y = W * 0.5; const r = W * 0.42; x.strokeStyle = '#23303a'; x.lineWidth = 8; x.beginPath(); x.arc(c, y, r, 0, 7); x.stroke(); x.fillStyle = '#23303a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${W * 0.1}px Pretendard, "Malgun Gothic", sans-serif`; for (let q = 1; q <= 12; q++) x.fillText(String(q), c + Math.sin(q * Math.PI / 6) * r * 0.8, y - Math.cos(q * Math.PI / 6) * r * 0.8); const hand = (a, l, w2, k) => { x.strokeStyle = k; x.lineWidth = w2; x.lineCap = 'round'; x.beginPath(); x.moveTo(c, y); x.lineTo(c + Math.sin(a) * l, y - Math.cos(a) * l); x.stroke(); }; hand((h % 12 + m / 60) * Math.PI / 6, r * 0.48, 13, '#23303a'); hand(m * Math.PI / 30, r * 0.68, 8, '#c8322a'); x.font = `800 ${W * 0.135}px Pretendard, "Malgun Gothic", sans-serif`; x.fillStyle = '#2f5f9e'; x.fillText(`${h}시 ${m ? `${m}분` : ''}`, c, H * 0.91); }, { parent: p.node, at: [0, 0, 0.0028], rough: 0.5 }); return { p, ok, why: i === 1 ? '딱 10시에 오면 <b>숨이 차고 늦을 수</b> 있어요. 조금 일찍 와요' : '면접 시간이 <b>지났어요!</b> 늦으면 면접을 볼 수 없어요' }; }); st.hint('면접은 <em>10시</em>예요. 회사에 <em>몇 시</em>에 도착하면 좋을까요?'); await tapOne(st, cards, 'time'); st.floatText(cards[0].p.x, cards[0].p.y - 150, '20분 먼저 도착!'); sfx.ok(); await sleep(900); cards.forEach(c => c.p.remove());
  // ---------------------------------------------------------------- 2) 접수
  st.step(1); st.hint('안내 직원에게 <em>인사하고 이름</em>을 말해요'); await ask(st, task.choice, { who: NAME, onWrong: () => lady.react('no') }); lady.react('yes'); lady.tell('네, 김하늘 님! 저기 의자에 앉아서 기다려 주세요.', NAME); await sleep(2100); say(st, '');
  // ---------------------------------------------------------------- 3) 휴대전화
  st.step(2); const ph = smartphone(st, [0.0, H0 + 0.052, 0.24], 0.72, (x, W, H, s) => { if (s.off) { x.fillStyle = '#0b0d10'; x.fillRect(0, 0, W, H); return; } ui.bar(x, W, H, '면접 전에 할 일'); [['🔌 전원 끄기', '#2f8a62'], ['🔔 벨소리 크게', '#5a6a75'], ['🎮 게임하기', '#5a6a75']].forEach(([t, c], i) => ui.key(x, W, H, 0.5, 0.3 + i * 0.22, 0.86, 0.17, t, c)); }, { off: false }); st.put(g => g.box(0.05, 0.05, 0.05, 0, 0, 0, P.O.dark, { bev: 0.006 }), [0, H0, 0.21]); await st.aim(ph.near(), 750); st.hint('면접 중에 소리가 나면 안 돼요. <em>휴대전화</em>를 어떻게 할까요?'); await ph.press([{ u: 0.5, v: 0.3, w: 0.86, h: 0.17, ok: true }, { u: 0.5, v: 0.52, w: 0.86, h: 0.17, why: '면접 중에 <b>벨이 울리면</b> 모두 깜짝 놀라요' }, { u: 0.5, v: 0.74, w: 0.86, h: 0.17, why: '대기실에서도 면접관이 <b>보고 있을 수</b> 있어요' }]); ph.show({ off: true }); sfx.clink(); await sleep(700); await st.aim(V, 600);
  // ---------------------------------------------------------------- 4) 기다리기
  st.step(3); st.hint('대기실도 <em>면접장</em>이에요. 어떻게 기다릴까요?'); await quiz(st, '나', '"내 차례가 될 때까지…"', [['바르게 앉아 자기소개를 마음속으로 연습한다', true, '맞아요! 대기실에서도 바른 태도가 중요해요.'], ['큰 소리로 노래를 부른다', false, '다른 지원자에게 방해가 돼요. 조용히 기다려요.'], ['여기저기 돌아다니며 문을 열어 본다', false, '이름을 부를 때 자리에 없으면 안 돼요.']]); lady.react('yes'); lady.tell('김하늘 님, 들어가실게요!', NAME); sfx.great(); st.sparkle(800, 420, 12); await sleep(1900); say(st, ''); void anim;
  await st.result({ head: '예의 바르게 기다렸어요! 🪑', rows: [['도착한 시각', '면접 20분 전'], ['접수할 때', '인사, 시간, 이름 말하기'], ['휴대전화', '전원 끄기'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
