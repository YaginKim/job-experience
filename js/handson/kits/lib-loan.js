// 대출 창구 응대: 이용자 카드를 스캐너에 대기 → 화면에 '대출 정지' → 학생 부탁에 대답 고르기(관리자 선택지)
// → [대출] 대신 [예약] 누르기 → 예약 쪽지와 카드를 돌려드리기.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, ask, say, setMood, personSvg, score } from './common.js';
import { room, scannerSvg } from './library.js';

export const STEPS = ['이용자 카드를 스캐너에 대기', '화면을 보고 학생에게 대답하기', '화면에서 알맞은 버튼 누르기', '예약 쪽지와 카드 돌려드리기'];
const DESK = 620;
const SCAN = { x: 820, y: 606 };
const MON = { x: 820, y: 370 };
const KID = { x: 1270, y: 660 };
const CARD = { x: 1130, y: 560 };
const HAND = { x: 1180, y: 540 };
const BOOK = '마법 학교 1';

export async function run(task) {
  const st = openStage({ title: `🪪 ${task.name}`, sheet: '대출 창구 순서', steps: STEPS });
  const d = new Date(); const until = new Date(d.getTime() + 3 * 86400000);
  const md = x => `${x.getMonth() + 1}월 ${x.getDate()}일`;
  st.scene.innerHTML = `
    ${room()}
    <g transform="translate(${KID.x} ${KID.y})">${personSvg('llKid', { shirt: '#f0a830', hair: '#2b211b', long: true })}</g>
    <rect x="530" y="${DESK}" width="1060" height="24" rx="6" fill="#a3773f" ${OUT}/><rect x="545" y="${DESK + 24}" width="1030" height="${760 - DESK - 24}" fill="#8a6238" ${OUT}/>
    <g id="llMon"><rect x="${MON.x - 160}" y="${MON.y - 110}" width="320" height="210" rx="12" fill="#2f3a44" ${OUT}/><rect x="${MON.x - 146}" y="${MON.y - 96}" width="292" height="170" rx="6" fill="#dff3ff"/>
      <rect x="${MON.x - 20}" y="${MON.y + 100}" width="40" height="${DESK - MON.y - 100}" fill="#2f3a44"/>
      <text x="${MON.x}" y="${MON.y - 62}" text-anchor="middle" font-size="18" font-weight="900" fill="#2f6aa5">대출 · 반납</text>
      <g id="llScr"><text x="${MON.x}" y="${MON.y - 10}" text-anchor="middle" font-size="17" font-weight="800" fill="#2f3a44">이용자 카드를 대 주세요</text></g></g>
    <g transform="translate(${SCAN.x} ${SCAN.y})">${scannerSvg('llScan')}</g>
    <g id="llBookOnDesk" transform="translate(1040 ${DESK})"><rect x="-60" y="-26" width="120" height="26" rx="4" fill="#7a5aa5" ${OUT}/><text y="-8" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">${BOOK}</text></g>
    <g id="llCard" data-obj="card"><rect x="-56" y="-36" width="112" height="72" rx="10" fill="#fff" ${OUT}/><rect x="-56" y="-36" width="112" height="22" rx="10" fill="#2f6aa5"/>
      <text y="-19" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">도서관 이용증</text><circle cx="-30" cy="10" r="14" fill="#f2c9a5"/><path d="M-6 2H40M-6 18H30" stroke="#9aa3ab" stroke-width="5"/>
      <path d="M-44 30V24M-40 30V24M-34 30V24" stroke="#2f3a44" stroke-width="2"/></g>
    <g id="llSlip" style="display:none"><rect x="-70" y="-50" width="140" height="100" rx="4" fill="#fff" ${OUT}/>
      <text y="-24" text-anchor="middle" font-size="15" font-weight="900" fill="#2f3a44">예약 안내</text>
      <text y="0" text-anchor="middle" font-size="13" font-weight="800" fill="#2f3a44">「${BOOK}」</text>
      <text y="22" text-anchor="middle" font-size="12" font-weight="800" fill="#c0392b">${md(until)}부터 대출 가능</text>
      <text y="40" text-anchor="middle" font-size="11" font-weight="700" fill="#6b7680">오늘은 열람실 이용 OK</text></g>`;
  const $ = s => st.scene.querySelector(s);
  setMood(st, 'llKid', 'normal');
  const card = new Piece($('#llCard'), CARD.x, CARD.y).set({ r: -8 });
  const scr = $('#llScr');

  // ---------------------------------------------------------------- 1) 카드
  st.step(0); st.allow('card');
  say(st, `안녕하세요! 「${BOOK}」 빌리고 싶어요.`, '학생');
  st.hint('학생이 내민 <em>이용자 카드</em>를 <em>스캐너</em>에 대요');
  st.zone('scan', SCAN.x, SCAN.y - 40, 80, 50);
  st.guide('drag', CARD, { x: SCAN.x, y: SCAN.y - 50 });
  await st.drag(card, { zones: [{ x: SCAN.x, y: SCAN.y - 50, r: 110 }] });
  st.stopGuide(); st.zone('scan');
  await card.to({ x: SCAN.x, y: SCAN.y - 52, r: 0 }, 140); sfx.chirp();
  card.el.removeAttribute('data-obj');
  await sleep(250); sfx.no();
  scr.innerHTML = `<text x="${MON.x}" y="${MON.y - 24}" text-anchor="middle" font-size="22" font-weight="900" fill="#c0392b">⚠ 대출 정지</text>
    <text x="${MON.x}" y="${MON.y + 6}" text-anchor="middle" font-size="15" font-weight="800" fill="#2f3a44">연체 3일 · ${md(until)}까지</text>
    <text x="${MON.x}" y="${MON.y + 30}" text-anchor="middle" font-size="14" font-weight="800" fill="#6b7680">빌릴 수 없어요</text>`;
  await sleep(900);

  // ---------------------------------------------------------------- 2) 대답
  st.step(1); st.allow();
  st.hint('화면을 보니 <em>대출 정지</em>예요. 학생에게 뭐라고 할까요?');
  setMood(st, 'llKid', 'worried');
  await ask(st, task.choice, { who: '학생' });
  say(st, '그럼… 예약은 할 수 있어요?', '학생');

  // ---------------------------------------------------------------- 3) 예약 버튼
  st.step(2); st.allow('btn');
  scr.innerHTML += `<g id="llLoan" data-obj="btn"><rect x="${MON.x - 130}" y="${MON.y + 40}" width="120" height="30" rx="8" fill="#b7c2cb"/><text x="${MON.x - 70}" y="${MON.y + 61}" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">대출</text></g>
    <g id="llRes" data-obj="btn"><rect x="${MON.x + 10}" y="${MON.y + 40}" width="120" height="30" rx="8" fill="#2f6aa5"/><text x="${MON.x + 70}" y="${MON.y + 61}" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">예약</text></g>`;
  st.hint(`학생이 「${BOOK}」를 나중에 빌릴 수 있게 화면에서 알맞은 <em>버튼</em>을 눌러요`);
  st.guide('tap', { x: MON.x + 70, y: MON.y + 55 });
  await new Promise((res) => {
    $('#llLoan').addEventListener('pointerdown', (e) => {
      e.preventDefault(); st.addMistake(); sfx.no();
      st.toast('<span class="hs-warn">대출 정지 중이라 <b>대출</b>은 안 돼요. 정지가 풀리면 빌릴 수 있게 <b>예약</b>해요</span>', 2200);
    });
    $('#llRes').addEventListener('pointerdown', (e) => { e.preventDefault(); sfx.tap(); res(); }, { once: true });
  });
  st.stopGuide(); sfx.ok();
  scr.innerHTML = `<text x="${MON.x}" y="${MON.y - 14}" text-anchor="middle" font-size="20" font-weight="900" fill="#2e9e5b">예약 완료 ✔</text>
    <text x="${MON.x}" y="${MON.y + 16}" text-anchor="middle" font-size="15" font-weight="800" fill="#2f3a44">「${BOOK}」 ${md(until)}부터</text>`;
  const slip = new Piece($('#llSlip'), 620, DESK - 10).set({ s: 0.2 });
  slip.el.style.display = '';
  await slip.to({ x: 640, y: DESK - 70, s: 1 }, 400, ease.back);
  slip.el.setAttribute('data-obj', 'give'); card.el.setAttribute('data-obj', 'give');

  // ---------------------------------------------------------------- 4) 돌려드리기
  st.step(3); st.allow('give');
  st.hint('<em>예약 쪽지</em>와 <em>이용자 카드</em>를 학생에게 돌려드려요');
  st.zone('kid', HAND.x, HAND.y, 90, 60);
  st.guide('drag', { x: 640, y: DESK - 70 }, HAND);
  await Promise.all([slip, card].map(async (p) => {
    await st.drag(p, { zones: [{ x: HAND.x, y: HAND.y, r: 150 }] });
    st.stopGuide(); p.el.removeAttribute('data-obj'); sfx.snap();
    await p.to({ x: HAND.x + (p === card ? 50 : -10), y: HAND.y + 20, s: 0.5, r: p === card ? 10 : -6 }, 200);
  }));
  st.zone('kid');
  setMood(st, 'llKid', 'happy');
  say(st, '알겠어요! 오늘은 열람실에서 읽고, 정지가 풀리면 빌리러 올게요.', '학생');
  sfx.great();
  await sleep(2200);
  say(st, '');

  await st.result({
    head: '대출 창구 응대 끝! 🪪',
    rows: [['확인한 것', '연체로 대출 정지 (3일)'], ['도와드린 것', `「${BOOK}」 예약, 열람실 안내`], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
