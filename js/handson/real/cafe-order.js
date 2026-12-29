// 첫 손님 주문 받기 (사실적인 화면): 대화 → 포스기 → 카드 결제 → 카드 돌려드리기 → 진동벨. 순서와 점수는 ../kits/cafe-order.js와 같아요.
import { sfx, anim, sleep, ease } from '../stage.js';
import { STEPS } from '../kits/cafe-order.js';
import { say, ask, place, score } from '../kits/common.js';
import { pager, K } from '../../world/real/cafe-props.js';
import { payCard } from '../../world/real/cafe-tools.js';
import { surf, MAT } from '../../world/real/geo.js';
import { FONT } from './stage3.js';
import { HALF } from './lib/cafe.js';
import { COUNTER_VIEW, CT, HANDS, READER, PAGER, TILL, dressCounter, onTill, counterGuest } from './lib/counter.js';

const MENU = [{ name: '아메리카노', price: 4000 }, { name: '카페라테', price: 4500 }, { name: '바닐라라테', price: 5000 }, { name: '녹차라테', price: 5000 }, { name: '레몬에이드', price: 5500, ice: true }, { name: '아이스티', price: 4000, ice: true }];
const WANT = [{ name: '카페라테', temp: 'HOT' }, { name: '아메리카노', temp: 'ICE' }]; const won = n => `${n.toLocaleString('ko-KR')}원`;
const tile = i => [40 + (i % 2) * 290, 112 + Math.floor(i / 2) * 192, 272, 172]; const PAY = [632, 566, 276, 112];
const TILL_VIEW = { ...COUNTER_VIEW, eye: [TILL[0] - 0.075, 1.43, 0.64], look: [TILL[0] - 0.075, 1.105, -0.04], fov: 31 }; const PAY_VIEW = { ...COUNTER_VIEW, eye: [0.2, 1.56, 0.95], look: [0.2, 1.19, -0.08], fov: 46 };
export const setup = { icon: '🧾', sheet: '손님 응대 순서', steps: STEPS, view: COUNTER_VIEW };

export async function run(task, st) {
  const want = [...WANT]; const lines = []; let total = 0; let open = -1; let ready = false;
  const box = (x, a, b, w, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
  const { till, reader } = dressCounter(st, { screen(x, w, h) {
    x.fillStyle = '#f7f2ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#6d4a30'; x.fillRect(0, 0, w, 84); x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = FONT(38, 800); x.fillText('포딩 카페 · 주문', 36, 56); x.textAlign = 'center';
    MENU.forEach((m, i) => { const [a, b, c, d] = tile(i); box(x, a, b, c, d, 22, '#e3cfb3'); box(x, a + 4, b + 4, c - 8, d - 8, 19, '#fffaf1'); if (open === i) { box(x, a + 8, b + 8, c / 2 - 12, d - 16, 16, '#d9563f'); box(x, a + c / 2 + 4, b + 8, c / 2 - 12, d - 16, 16, '#3878c7'); x.fillStyle = '#fff'; x.font = FONT(46, 900); x.fillText('HOT', a + c / 4 + 2, b + d / 2 + 17); x.fillText('ICE', a + c * 0.75 - 2, b + d / 2 + 17); return; } x.fillStyle = '#42332a'; x.font = FONT(41, 800); x.fillText(m.name, a + c / 2, b + 78); x.fillStyle = '#9b7350'; x.font = FONT(33, 700); x.fillText(won(m.price), a + c / 2, b + 132); });
    box(x, 632, 112, 276, 374, 20, '#eee5d7'); x.fillStyle = '#75624f'; x.font = FONT(32, 800); x.fillText('주문 내역', 770, 160); x.textAlign = 'left'; lines.forEach((l, i) => { x.fillStyle = '#3b2b22'; x.font = FONT(36, 800); x.fillText(l.name, 654, 226 + i * 108); x.fillStyle = l.t === 'HOT' ? '#cf4632' : '#2f6cb8'; x.font = FONT(32, 700); x.fillText(`${l.t} · 1잔`, 654, 268 + i * 108); }); x.textAlign = 'center'; x.fillStyle = '#3b2b22'; x.font = FONT(46, 900); x.fillText(won(total), 770, 540); box(x, ...PAY, 22, ready ? '#2c9a58' : '#c3baad'); x.fillStyle = '#fff'; x.font = FONT(50, 900); x.fillText('결제', 770, 640);
  } });
  const guest = await counterGuest(st, 'fish', { long: true, hair: surf('#4a3021', 0.6), sweater: surf('#7fa394', 0.95, 0, MAT.FABRIC) }); const bell = st.part({ geo: pager, at: PAGER, obj: 'buzzer', carry: { lift: 0.05, rx: 0.35 } });

  st.step(0); st.allow(); st.hint('손님이 와요'); await sleep(400); sfx.clink(); setTimeout(() => sfx.clink(), 160); await guest.come(-0.9, 1100); guest.tell('안녕하세요~'); await guest.wave(); await sleep(200);
  await ask(st, task.choice, { onWrong: () => guest.react('no') }); guest.react('yes'); guest.tell('그럼… 따뜻한 카페라테 한 잔이랑, 아이스 아메리카노 한 잔 주세요!'); await sleep(1500);

  // the till
  st.step(1); await st.aim(TILL_VIEW, 750); st.allow('pos'); st.hint('<em>포스기</em>에서 손님이 말한 메뉴를 눌러요<small>따뜻한 것은 HOT, 차가운 것은 ICE</small>'); const spots = MENU.map((m, i) => st.press(onTill(...tile(i)), 'pos')); st.guide('tap', spots[1]);
  await new Promise((res) => {
    let pair = []; st.help(() => { const w = want[0]; if (!w) return false; const i = MENU.findIndex(m => m.name === w.name); return { kind: 'tap', a: (open === i && pair.find(p => p.temp === w.temp)) || spots[i], slow: true }; }); const shut = () => { pair.forEach(p => p.remove()); pair = []; open = -1; };
    const add = (m, t) => { shut(); const k = want.findIndex(w => w.name === m.name && w.temp === t); if (k < 0) { st.addMistake(); sfx.no(); guest.react('no'); const w = want.find(x => x.name === m.name); guest.tell(w ? `앗, ${m.name}는 ${w.temp === 'HOT' ? '따뜻한' : '아이스'} 걸로요!` : `음? ${m.name}는 안 시켰어요~`); till.redraw(); return; } want.splice(k, 1); sfx.tap(); lines.push({ ...m, t }); total += m.price; till.redraw(); if (!want.length) { spots.forEach(s => s.remove()); res(); } };
    spots.forEach((s, i) => s.el.addEventListener('pointerdown', (e) => { e.preventDefault(); st.stopGuide(); const m = MENU[i]; if (m.ice) { add(m, 'ICE'); return; } shut(); sfx.tap(); open = i; till.redraw(); const [a, b, c, d] = tile(i); pair = ['HOT', 'ICE'].map((t, j) => { const p = st.press(onTill(a + j * c / 2, b, c / 2, d), 'pos', { min: 40, pad: 0 }); p.temp = t; p.el.addEventListener('pointerdown', (q) => { q.preventDefault(); add(m, t); }); return p; }); }));
  });
  st.stopGuide(); sfx.ok(); ready = true; till.redraw();

  // paying
  st.step(2); const pay = st.press(onTill(...PAY), 'pay'); st.allow('pay'); st.hint(`주문이 맞아요! <em>결제</em> 버튼을 눌러요<small>합계 ${won(total)}</small>`); st.guide('tap', pay); await st.tap(pay.el); st.stopGuide(); pay.remove(); sfx.tap(); say(st, `${won(total)}입니다~ 카드 받을게요.`, '나'); reader('카드를\n넣어 주세요'); await Promise.all([st.aim(PAY_VIEW, 800), sleep(1100)]); guest.tell('여기요!'); guest.pose('take', 450);
  const card = st.part({ geo: payCard, at: [HANDS[0], HANDS[1] + 0.035, HANDS[2] + 0.045], rot: [0.5, 0.12, 0], obj: 'card', carry: { rx: 0.25, ry: 0, lift: 0.05 }, min: 96 }); card.s = 0.2; await card.to({ s: 1 }, 260, ease.back); const slot = [READER[0], READER[1] + 0.0135, READER[2] + 0.152];
  st.allow('card'); await place(st, card, { to: st.spot(slot, [0, HALF, 0]), r: 90, zone: [64, 44], hint: '<em>카드</em>를 <em>단말기</em> 아래 칸에 꽂아요' }); await card.to({ at: [slot[0], slot[1], READER[2] + 0.107] }, 200); sfx.snap(); reader('결제 중…'); await sleep(800); sfx.ok(); reader('결제 완료');
  const slip = st.put(g => { g.skin((u, v) => [(u - 0.5) * 0.05, v * 0.085, -0.02 * v * v], 4, 10, K.paper, { two: true }); for (let i = 0; i < 6; i++) g.box(i % 2 ? 0.026 : 0.038, 0.002, 0.0004, 0, 0.018 + i * 0.01, -0.02 * ((0.018 + i * 0.01) / 0.085) ** 2 + 0.0005, K.dark, { bev: 0 }); }, [READER[0], READER[1] + 0.034, READER[2] - 0.078]); slip.scale.y = 0.01; await anim(420, (t) => { slip.scale.y = t; });

  st.step(3); st.allow('card'); await card.to({ at: [slot[0], slot[1] + 0.004, slot[2]] }, 180); await place(st, card, { to: st.spot([HANDS[0], HANDS[1] + 0.02, HANDS[2]], [0.1, 0, 0]), r: 120, zone: [110, 60], hint: '결제가 끝났어요. <em>카드</em>를 <em>손님께</em> 돌려드려요' }); guest.tell('감사합니다~'); guest.react('yes'); await sleep(300); await card.to({ s: 0.1 }, 260); card.remove();
  st.step(4); await st.aim(COUNTER_VIEW, 700); st.allow('buzzer'); await place(st, bell, { to: st.spot([HANDS[0], HANDS[1] + 0.035, HANDS[2] + 0.035], [0.25, 0, 0]), r: 110, zone: [90, 46], hint: '<em>진동벨</em>을 손님께 드려요<small>음료가 나오면 진동벨이 울린다고 말씀드려요</small>' }); sfx.clink(); bell.lock(); say(st, '음료 나오면 진동벨이 울려요. 잠시만 기다려 주세요!', '나'); await sleep(1500); guest.tell('네, 고마워요!'); guest.pose('rest', 500); guest.wave(); sfx.great(); await sleep(1500); say(st, '');

  await st.result({ head: '주문 받기 끝! 🧾', rows: [['받은 주문', 'HOT 카페라테 1 · ICE 아메리카노 1'], ['합계', won(total)], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
