// 1350에 전화하기 (사실적인 화면): 수화기 들기 → 1350 누르기 → 무슨 일인지 말하기.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/rsp-1350.js';
import { score } from '../kits/common.js';
import { LABOUR } from '../../world/real/corp-layout.js';
import { HALF, P, ask, board, fit, follow, need, pull, say, warn } from './lib/corp.js';

const H0 = P.CALL.h; const TEL = [0.04, H0, 0.02]; const V = { eye: [0.02, 1.5, 1.16], look: [0.02, 1.27, -0.12], fov: 60 }; const NAME = '상담원';
export const setup = { icon: '📞', sheet: '전화로 신고하는 순서', steps: STEPS, view: { ...V, table: H0, wall: 0, clear: true, room: [-0.7, 0.2, 0.7, 1.6], center: [0, 1, 0], ext: 0.9 } };

export async function run(task, st) {
  st.put(P.telephone, TEL); const put = [TEL[0] + P.TEL.hand[0], TEL[1] + P.TEL.hand[1], TEL[2] + P.TEL.hand[2]]; const rec = st.part({ geo: P.receiver, at: put, hit: false }); let typed = ''; const lcd = board(st, 0.108, 0.0182, 420, (x, W, H) => { x.fillStyle = '#b9cdb4'; x.fillRect(0, 0, W, H); fit(x, typed || '번호를 누르세요', W / 2, H * 0.54, H * (typed ? 0.92 : 0.6), 800, '#1c2a1c', W * 0.95); }, { at: [TEL[0] + 0.034, TEL[1] + 0.0358, TEL[2] - 0.0347], rot: [-HALF, 0, 0], rough: 0.2 });
  st.step(0); await pull(st, { from: [put[0], put[1] + 0.03, put[2]], to: [put[0] - 0.12, put[1] + 0.3, put[2] + 0.12], obj: 'rec', min: 150, zone: [70, 60], sound: 'clink', hint: `포스터의 번호 <em>${LABOUR}</em>을 보고, <em>수화기</em>를 들어요`, step: (k) => { rec.set({ at: [put[0] - 0.12 * k, put[1] + 0.3 * k, put[2] + 0.12 * k], rz: 0.5 * k }); } });
  st.step(1); await st.aim({ eye: [TEL[0] + 0.03, H0 + 0.42, TEL[2] + 0.2], look: [TEL[0] + 0.03, H0 + 0.02, TEL[2] + 0.005], fov: 34 }, 700); const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']; const spot = (i) => { const u = (14 + (i % 3) * 126 + 59) / 400; const v = (88 + Math.floor(i / 3) * 52 + 22) / 300; return [TEL[0] + 0.034 + (u - 0.5) * 0.118, TEL[1] + 0.037, TEL[2] - 0.004 + (v - 0.5) * 0.0885]; }; const ps = KEYS.map((k, i) => { const [x, y, z] = spot(i); return { k, p: st.press([[-0.017, -0.0065], [0.017, -0.0065], [0.017, 0.0065], [-0.017, 0.0065]].map(([a, b]) => [x + a, y, z + b]), 'num', { min: 70 }) }; }); const tell = () => { st.hint(`번호를 차례로 눌러요 <em>${[...LABOUR].map((c, i) => (i < typed.length ? `<s>${c}</s>` : c)).join(' ')}</em> ${need(typed.length, 4)}`); st.guide('tap', ps.find(q => q.k === LABOUR[typed.length]).p); }; st.allow('num'); tell();
  await new Promise((res) => { const offs = ps.map(q => follow(st, q.p.el, { down() { if (q.k === LABOUR[typed.length]) { typed += q.k; sfx.chirp(); lcd.redraw(); if (typed.length === LABOUR.length) { offs.forEach(f => f()); res(); } else tell(); } else warn(st, `<b>${LABOUR[typed.length]}</b>을 눌러요. 순서는 ${[...LABOUR].join(' ')}이에요`, 1800); }, move() {}, up() {} }, { right: () => q.k === LABOUR[typed.length] })); }); st.stopGuide(); ps.forEach(q => q.p.remove()); st.hint('전화를 거는 중이에요…'); for (let i = 0; i < 2; i++) { sfx.clink(); await sleep(650); }
  st.step(2); await st.aim(V, 650); st.hint('차분하게 <em>무슨 일인지</em> 말해요. 적어 둔 종이를 보고 읽어도 돼요'); await ask(st, task.choice, { who: NAME }); say(st, '네, 잘 전화하셨어요. 가까운 고용노동청에 신고하는 방법을 알려 드릴게요.', NAME); sfx.great(); st.sparkle(800, 400, 12); await sleep(3000); say(st, ''); await rec.to({ at: put, rz: 0 }, 420); sfx.snap(); await sleep(250); void anim;
  await st.result({ head: '전화로 도움을 받았어요! 📞', rows: [['전화번호', `국번 없이 ${LABOUR}`], ['언제 전화하나요', '회사가 도와주지 않을 때'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
