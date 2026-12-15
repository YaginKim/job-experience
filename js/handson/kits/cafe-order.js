// 첫 손님 주문 받기: 손님 말에 대답(관리자가 고친 선택지 그대로) → 포스기에 주문 입력(HOT/ICE)
// → 결제(카드를 단말기에) → 카드 돌려드리기 → 진동벨 드리기.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { barDefs, backdrop, OUT, personSvg, setMood, say, ask, place, score } from './common.js';

export const STEPS = [
  '손님 말을 듣고 대답하기',
  '포스기에 주문 입력하기 (HOT / ICE 확인)',
  '결제 버튼 → 카드를 단말기에 꽂기',
  '카드 돌려드리기',
  '진동벨 드리기',
];

const MENU = [
  { name: '아메리카노', price: 4000 }, { name: '카페라테', price: 4500 },
  { name: '바닐라라테', price: 5000 }, { name: '녹차라테', price: 5000 },
  { name: '레몬에이드', price: 5500, ice: true }, { name: '아이스티', price: 4000, ice: true },
];
const WANT = [{ name: '카페라테', temp: 'HOT' }, { name: '아메리카노', temp: 'ICE' }];
const ME = { x: 1250, y: 560 };         // 손님
const POS = { x: 560, y: 150, w: 470, h: 370 };
const READER = { x: 1090, y: 540 };      // 카드 단말기
const BELL = { x: 930, y: 586 };
const won = n => `${n.toLocaleString('ko-KR')}원`;

export async function run(task) {
  const st = openStage({ title: `🧾 ${task.name}`, sheet: '손님 응대 순서', steps: STEPS });
  st.defs.innerHTML = barDefs;
  const tiles = MENU.map((m, i) => {
    const x = POS.x + 22 + (i % 2) * 148; const y = POS.y + 58 + Math.floor(i / 2) * 92;
    return `<g class="tile" data-obj="pos" data-i="${i}"><rect x="${x}" y="${y}" width="136" height="80" rx="12" fill="#fff7ec" stroke="#e1cdb3" stroke-width="3"/>
      <text x="${x + 68}" y="${y + 35}" text-anchor="middle" font-size="20" font-weight="800" fill="#4a3b33">${m.name}</text>
      <text x="${x + 68}" y="${y + 62}" text-anchor="middle" font-size="16" font-weight="700" fill="#a07a58">${won(m.price)}</text></g>`;
  }).join('');
  st.scene.innerHTML = `${backdrop()}
    <g id="coGuest" style="display:none">${personSvg('coMe', { shirt: '#7fb3a6', hair: '#4a3324', long: true })}</g>
    <rect y="540" width="1600" height="72" fill="url(#esTop)"/><rect y="540" width="1600" height="4" fill="#f4e7d3"/>
    <rect y="612" width="1600" height="288" fill="url(#esFront)"/><path d="M0 612H1600" stroke="#8c6545" stroke-width="4"/>
    <rect x="${POS.x + POS.w / 2 - 30}" y="${POS.y + POS.h}" width="60" height="30" fill="#59626a" ${OUT}/>
    <rect x="${POS.x + POS.w / 2 - 90}" y="${POS.y + POS.h + 26}" width="180" height="16" rx="6" fill="#3b3634" ${OUT}/>
    <rect x="${POS.x - 12}" y="${POS.y - 12}" width="${POS.w + 24}" height="${POS.h + 24}" rx="22" fill="#2e2a29" ${OUT}/>
    <rect x="${POS.x}" y="${POS.y}" width="${POS.w}" height="${POS.h}" rx="10" fill="#fdfbf7"/>
    <rect x="${POS.x}" y="${POS.y}" width="${POS.w}" height="42" rx="10" fill="#7b5a3c"/>
    <text x="${POS.x + 18}" y="${POS.y + 29}" font-size="20" font-weight="800" fill="#fff">POS · 주문</text>
    ${tiles}
    <rect x="${POS.x + 318}" y="${POS.y + 58}" width="138" height="200" rx="10" fill="#f3ede4"/>
    <text x="${POS.x + 387}" y="${POS.y + 84}" text-anchor="middle" font-size="16" font-weight="800" fill="#7b6a5d">주문 내역</text>
    <g id="coList"></g>
    <text id="coTotal" x="${POS.x + 387}" y="${POS.y + 286}" text-anchor="middle" font-size="22" font-weight="900" fill="#3b2b22">0원</text>
    <g id="coPay" data-obj="pay"><rect x="${POS.x + 318}" y="${POS.y + 300}" width="138" height="56" rx="12" fill="#c9c2b8"/>
      <text x="${POS.x + 387}" y="${POS.y + 336}" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">결제</text></g>
    <g id="coTemp"></g>
    <g id="coReader">
      <rect x="${READER.x - 50}" y="${READER.y - 120}" width="100" height="124" rx="14" fill="#3b3634" ${OUT}/>
      <rect x="${READER.x - 36}" y="${READER.y - 106}" width="72" height="42" rx="6" fill="#bfe8c9"/>
      <text id="coReaderTxt" x="${READER.x}" y="${READER.y - 79}" text-anchor="middle" font-size="13" font-weight="800" fill="#24543a">대기</text>
      <rect x="${READER.x - 34}" y="${READER.y - 18}" width="68" height="8" rx="3" fill="#111"/>
      <text x="${READER.x}" y="${READER.y + 26}" text-anchor="middle" font-size="14" font-weight="800" fill="#7b5a3c">카드 단말기</text>
      <rect id="coSlip" x="${READER.x - 26}" y="${READER.y - 120}" width="52" height="0" fill="#fff" stroke="#ccc"/>
    </g>
    <g id="coBell" data-obj="buzzer"><rect x="-34" y="-30" width="68" height="60" rx="16" fill="#e2634d" ${OUT}/><circle r="13" fill="#ffd3c9"/><text y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#7b5a3c">진동벨</text></g>
    <g id="coCard" data-obj="card" style="display:none"><rect x="-44" y="-28" width="88" height="56" rx="8" fill="#3d7bd6" ${OUT}/><rect x="-30" y="-12" width="20" height="15" rx="3" fill="#f3d27a"/><path d="M-30 14H30" stroke="#cfe0ff" stroke-width="4"/></g>`;
  const $ = s => st.scene.querySelector(s);
  const guest = new Piece($('#coGuest'), 1800, ME.y);
  const bell = new Piece($('#coBell'), BELL.x, BELL.y);
  const card = new Piece($('#coCard'), ME.x - 60, 430);
  setMood(st, 'coMe', 'normal');

  // ---------------------------------------------------------------- 1) 대화
  st.step(0); st.allow();
  st.hint('손님이 와요');
  await sleep(400); sfx.clink(); setTimeout(() => sfx.clink(), 160);
  $('#coGuest').style.display = '';
  await guest.to({ x: ME.x }, 700, ease.out);
  say(st, '안녕하세요~');
  await sleep(900);
  await ask(st, task.choice, { onWrong: () => setMood(st, 'coMe', 'worried') });
  setMood(st, 'coMe', 'happy');
  say(st, '그럼… 따뜻한 카페라테 한 잔이랑, 아이스 아메리카노 한 잔 주세요!');

  // ---------------------------------------------------------------- 2) 포스기
  st.step(1); st.allow('pos');
  st.hint('<em>포스기</em>에서 손님이 말한 메뉴를 눌러요<small>따뜻한 것은 HOT, 차가운 것은 ICE</small>');
  st.guide('tap', { x: POS.x + 90 + 148, y: POS.y + 98 });
  const want = [...WANT]; const lines = []; let total = 0;
  await new Promise((res) => {
    const temp = $('#coTemp');
    const add = (m, t) => {
      const k = want.findIndex(w => w.name === m.name && w.temp === t);
      if (k < 0) {
        st.addMistake(); sfx.no(); setMood(st, 'coMe', 'worried');
        const w = want.find(x => x.name === m.name);
        say(st, w ? `앗, ${m.name}는 ${w.temp === 'HOT' ? '따뜻한' : '아이스'} 걸로요!` : `음? ${m.name}는 안 시켰어요~`);
        return;
      }
      want.splice(k, 1); sfx.tap(); lines.push({ ...m, t }); total += m.price; setMood(st, 'coMe', 'happy');
      $('#coList').innerHTML = lines.map((l, i) => `<text x="${POS.x + 330}" y="${POS.y + 118 + i * 46}" font-size="16" font-weight="800" fill="#3b2b22">${l.name}</text>
        <text x="${POS.x + 330}" y="${POS.y + 138 + i * 46}" font-size="14" font-weight="700" fill="${l.t === 'HOT' ? '#d64b3a' : '#3d7bd6'}">${l.t} · 1잔</text>`).join('');
      $('#coTotal').textContent = won(total);
      if (!want.length) { off(); res(); }
    };
    const onTap = (e) => {
      const tb = e.target.closest('[data-temp]');
      if (tb) { e.preventDefault(); const m = MENU[+tb.dataset.i]; temp.innerHTML = ''; add(m, tb.dataset.temp); return; }
      const tile = e.target.closest('.tile'); if (!tile) return;
      e.preventDefault(); st.stopGuide();
      const i = +tile.dataset.i; const m = MENU[i];
      if (m.ice) { temp.innerHTML = ''; add(m, 'ICE'); return; }
      const r = tile.querySelector('rect'); const x = +r.getAttribute('x'); const y = +r.getAttribute('y');
      temp.innerHTML = `<rect x="${x - 6}" y="${y - 6}" width="148" height="92" rx="14" fill="#fff" stroke="#7b5a3c" stroke-width="3"/>
        <g data-obj="pos" data-temp="HOT" data-i="${i}"><rect x="${x}" y="${y}" width="64" height="80" rx="10" fill="#ffe1da"/><text x="${x + 32}" y="${y + 48}" text-anchor="middle" font-size="20" font-weight="900" fill="#d64b3a">HOT</text></g>
        <g data-obj="pos" data-temp="ICE" data-i="${i}"><rect x="${x + 72}" y="${y}" width="64" height="80" rx="10" fill="#dbe9ff"/><text x="${x + 104}" y="${y + 48}" text-anchor="middle" font-size="20" font-weight="900" fill="#3d7bd6">ICE</text></g>`;
      sfx.tap();
    };
    const off = () => st.scene.removeEventListener('pointerdown', onTap);
    st.scene.addEventListener('pointerdown', onTap);
  });
  st.stopGuide(); sfx.ok();
  $('#coPay rect').setAttribute('fill', '#2e9b5c');

  // ---------------------------------------------------------------- 3) 결제
  st.step(2); st.allow('pay');
  st.hint(`주문이 맞아요! <em>결제</em> 버튼을 눌러요<small>합계 ${won(total)}</small>`);
  st.guide('tap', { x: POS.x + 387, y: POS.y + 328 });
  await st.tap($('#coPay'));
  st.stopGuide();
  say(st, `${won(total)}입니다~ 카드 받을게요.`, '나');
  $('#coReaderTxt').textContent = '카드를 넣어 주세요';
  $('#coReaderTxt').setAttribute('font-size', '10');
  await sleep(900);
  say(st, '여기요!');
  $('#coCard').style.display = ''; card.set({ s: 0.3 });
  await card.to({ x: ME.x - 120, y: 590, s: 1 }, 420, ease.out);
  st.allow('card');
  await place(st, card, { to: { x: READER.x, y: READER.y - 34 }, r: 80, zone: [56, 40], hint: '<em>카드</em>를 <em>단말기</em> 아래 칸에 꽂아요' });
  card.set({ r: 0 });
  await card.to({ y: READER.y - 14 }, 160); sfx.snap();
  $('#coReaderTxt').textContent = '결제 중…';
  await sleep(700); sfx.ok();
  $('#coReaderTxt').textContent = '결제 완료';
  $('#coReaderTxt').setAttribute('font-size', '13');
  await (async () => { for (let i = 1; i <= 10; i++) { $('#coSlip').setAttribute('y', READER.y - 120 - i * 7); $('#coSlip').setAttribute('height', i * 7); await sleep(30); } })();

  // ---------------------------------------------------------------- 4) 카드 돌려드리기
  st.step(3); st.allow('card');
  await card.to({ y: READER.y - 40 }, 160);
  await place(st, card, { to: { x: ME.x, y: 430 }, r: 150, zone: [110, 80], hint: '결제가 끝났어요. <em>카드</em>를 <em>손님께</em> 돌려드려요', snap: false });
  await card.to({ s: 0.2 }, 200); $('#coCard').style.display = 'none';
  say(st, '감사합니다~');

  // ---------------------------------------------------------------- 5) 진동벨
  st.step(4); st.allow('buzzer');
  await place(st, bell, { to: { x: ME.x, y: 430 }, r: 150, zone: [110, 80], hint: '<em>진동벨</em>을 손님께 드려요<small>음료가 나오면 진동벨이 울린다고 말씀드려요</small>', snap: false });
  await bell.to({ s: 0.2 }, 200); $('#coBell').style.display = 'none';
  say(st, '음료 나오면 진동벨이 울려요. 잠시만 기다려 주세요!', '나');
  await sleep(1300);
  setMood(st, 'coMe', 'happy'); say(st, '네, 고마워요!'); sfx.great();
  await sleep(1200); say(st, '');

  await st.result({
    head: '주문 받기 끝! 🧾',
    rows: [['받은 주문', 'HOT 카페라테 1 · ICE 아메리카노 1'], ['합계', won(total)], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
