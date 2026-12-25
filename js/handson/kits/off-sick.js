// 아픈 학생 도와주기: 대답 고르기(관리자 선택지) → 학생 말을 듣고 보건실 이용증의 반·증상 고르기(틀리면 실수)
// → 이용증을 학생에게 건네 보건실로 안내 → 내선 번호표에서 담임 선생님을 찾아 전화로 알리기(틀리면 실수).
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, ask, say, setMood, personSvg, shuffle, score } from './common.js';
import { office, desk, windowCounter, phoneSvg, INK } from './office.js';

const STEPS = ['대답 고르기', '보건실 이용증 쓰기', '이용증 건네고 보건실로 안내하기', '담임 선생님께 알리기'];
const CY = 600;
const KID = { x: 1130, y: CY + 70 };
const PASS = { x0: 590, y0: 360, w: 330, h: 226 };
const FIELDS = [
  { k: 'cls', label: '반 · 이름', right: '2학년 3반 박서준', wrongs: ['2학년 1반 박서준', '3학년 3반 박서준'] },
  { k: 'sym', label: '증상', right: '두통', wrongs: ['복통', '넘어져 다침'] },
];
const EXT = [{ k: '교무실', n: '100' }, { k: '보건실', n: '110' }, { k: '2학년 1반 담임', n: '201' }, { k: '2학년 3반 담임', n: '203' }];
const EXT_OK = 3;
const EXT_POS = { x0: 170, y0: 350, w: 330 };
const PHONE = { x: 330, y: 668 };

export async function run(task) {
  const st = openStage({ title: `🤒 ${task.name}`, sheet: '아픈 학생 돕기 순서', steps: STEPS });
  const chipsOf = FIELDS.map(f => shuffle([f.right, ...f.wrongs]));
  const py = i => PASS.y0 + 80 + i * 70;
  st.scene.innerHTML = `
    ${office()}
    <g id="osKid"></g>
    ${windowCounter(560, 1580, CY)}
    ${desk(150, 520, 700)}
    <g id="osExt"><rect x="${EXT_POS.x0}" y="${EXT_POS.y0}" width="${EXT_POS.w}" height="${50 + EXT.length * 46}" rx="8" fill="#fff" ${OUT}/>
      <text x="${EXT_POS.x0 + EXT_POS.w / 2}" y="${EXT_POS.y0 + 32}" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">☎ 내선 번호표</text>
      ${EXT.map((e, i) => `<g id="osE${i}"><rect x="${EXT_POS.x0 + 10}" y="${EXT_POS.y0 + 44 + i * 46}" width="${EXT_POS.w - 20}" height="40" rx="6" fill="#f4f6f8"/>
        <text x="${EXT_POS.x0 + 24}" y="${EXT_POS.y0 + 71 + i * 46}" font-size="17" font-weight="800" fill="${INK}">${e.k}</text>
        <text x="${EXT_POS.x0 + EXT_POS.w - 24}" y="${EXT_POS.y0 + 71 + i * 46}" text-anchor="end" font-size="18" font-weight="900" fill="#2f6aa5">${e.n}</text></g>`).join('')}</g>
    <g transform="translate(${PHONE.x} ${PHONE.y}) scale(.8)">${phoneSvg('osPhone')}</g>
    <g id="osPass"><g transform="translate(${-PASS.x0 - PASS.w / 2} ${-PASS.y0 - PASS.h / 2})"><rect x="${PASS.x0}" y="${PASS.y0}" width="${PASS.w}" height="${PASS.h}" rx="8" fill="#fff" ${OUT}/>
      <rect x="${PASS.x0}" y="${PASS.y0}" width="${PASS.w}" height="42" rx="8" fill="#3cb371"/><text x="${PASS.x0 + PASS.w / 2}" y="${PASS.y0 + 29}" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">✚ 보건실 이용증</text>
      ${FIELDS.map((f, i) => `<text x="${PASS.x0 + 14}" y="${py(i)}" font-size="16" font-weight="800" fill="${INK}">${f.label}:</text><text id="osV-${f.k}" x="${PASS.x0 + 100}" y="${py(i)}" font-size="17" font-weight="900" fill="#2f6aa5"></text>`).join('')}
      <text x="${PASS.x0 + 14}" y="${py(2)}" font-size="16" font-weight="800" fill="${INK}">보낸 곳: 행정실 (10시 20분)</text></g></g>
    <g id="osChips"></g>`;
  const $ = s => st.scene.querySelector(s);
  $('#osKid').innerHTML = `<g>${personSvg('osK', { shirt: '#7a9cc6', hair: '#2b211b' })}</g>`;
  const kid = new Piece($('#osKid').firstElementChild, 1750, KID.y).set({ s: 0.8 });
  setMood(st, 'osK', 'worried');
  await kid.to({ x: KID.x }, 700, ease.out);

  // ---------------------------------------------------------------- 1) 대답
  st.step(0); st.allow();
  st.hint('학생이 아파 보여요. 뭐라고 <em>대답</em>할까요?');
  await ask(st, task.choice, { who: '학생' });
  say(st, '2학년 3반 박서준이에요… 아침부터 머리가 계속 아팠어요.', '학생');

  // ---------------------------------------------------------------- 2) 이용증
  st.step(1); st.allow('chip');
  st.hint('학생 말을 보고 <em>보건실 이용증</em>의 빈칸을 골라 채워요');
  const chipsL = $('#osChips');
  for (let i = 0; i < FIELDS.length; i++) {
    const f = FIELDS[i];
    chipsL.innerHTML = chipsOf[i].map((c, j) => `<g id="osC${j}" data-obj="chip"><rect x="${PASS.x0 - 40 + j * 180}" y="${PASS.y0 + PASS.h + 12}" width="172" height="48" rx="8" fill="#fff" ${OUT}/>
      <text x="${PASS.x0 + 46 + j * 180}" y="${PASS.y0 + PASS.h + 43}" text-anchor="middle" font-size="${c.length > 7 ? 16 : 19}" font-weight="900" fill="${INK}">${c}</text></g>`).join('');
    st.hint(`학생 말을 보고 <em>${f.label}</em>을(를) 골라요`);
    await new Promise((res) => {
      chipsOf[i].forEach((c, j) => {
        const el = $(`#osC${j}`);
        if (c === f.right) st.want({ el, slow: true }); el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (el.dataset.obj !== 'chip') return;
          if (c !== f.right) { st.addMistake(); sfx.no(); el.querySelector('rect').setAttribute('fill', '#fde3df'); st.toast(`<span class="hs-warn">학생이 한 말을 다시 봐요. <b>${f.label}</b>이 달라요</span>`, 1600); return; }
          sfx.ok(); $(`#osV-${f.k}`).textContent = c; res();
        });
      });
    });
  }
  chipsL.innerHTML = '';

  // ---------------------------------------------------------------- 3) 건네기
  st.step(2); st.allow('pass');
  const passEl = $('#osPass'); passEl.setAttribute('data-obj', 'pass');
  const PC = { x: PASS.x0 + PASS.w / 2, y: PASS.y0 + PASS.h / 2 };
  const pass = new Piece(passEl, PC.x, PC.y);
  const HANDS = { x: KID.x, y: KID.y - 160 };
  st.hint('<em>이용증</em>을 학생에게 건네요');
  st.zone('kid', HANDS.x, HANDS.y, 80, 80);
  st.guide('drag', PC, HANDS);
  await st.drag(pass, { zones: [{ x: HANDS.x, y: HANDS.y, r: 150 }] });
  st.stopGuide(); st.zone('kid');
  passEl.removeAttribute('data-obj');
  await pass.to({ x: HANDS.x, y: HANDS.y + 60, s: 0.4 }, 200);
  passEl.style.display = 'none'; sfx.snap();
  say(st, '보건실은 1층 복도 끝이에요. 같이 가 줄게요. 담임 선생님께도 알려 드릴게요.', '나');
  setMood(st, 'osK', 'normal');
  await sleep(2400);
  say(st, '고맙습니다…', '학생');
  await sleep(900);
  say(st, '');
  await kid.to({ x: -300 }, 900, ease.io);

  // ---------------------------------------------------------------- 4) 담임 선생님께 알리기
  st.step(3); st.allow('ext');
  EXT.forEach((_, i) => $(`#osE${i}`).setAttribute('data-obj', 'ext'));
  st.hint('<em>내선 번호표</em>에서 학생의 <em>담임 선생님</em> 번호를 찾아 눌러요');
  await new Promise((res) => {
    EXT.forEach((e, i) => {
      const el = $(`#osE${i}`);
      if (i === EXT_OK) st.want({ el, slow: true }); el.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        if (el.dataset.obj !== 'ext') return;
        if (i !== EXT_OK) {
          st.addMistake(); sfx.no(); el.querySelector('rect').setAttribute('fill', '#fde3df');
          st.toast(`<span class="hs-warn"><b>${e.k}</b>이에요. 박서준은 <b>2학년 3반</b>이에요. 담임 선생님께 알려요</span>`, 1900);
          return;
        }
        res();
      });
    });
  });
  EXT.forEach((_, i) => $(`#osE${i}`).removeAttribute('data-obj'));
  $(`#osE${EXT_OK} rect`).setAttribute('fill', '#dff3e6');
  for (const d of EXT[EXT_OK].n) { sfx.tap(); st.floatText(PHONE.x + 80, PHONE.y - 60, d, '#2f6aa5'); await sleep(260); }
  say(st, '선생님, 2학년 3반 박서준 학생이 머리가 아파서 보건실에 갔어요.', '나');
  await sleep(2200);
  say(st, '알려 줘서 고마워요! 바로 가 볼게요.', '담임 선생님');
  sfx.great();
  await sleep(1600);
  say(st, '');

  await st.result({
    head: '아픈 학생 돕기 끝! 🤒',
    rows: [['학생', '2학년 3반 박서준 (두통)'], ['안내', '보건실 이용증 주고 보건실로'], ['알림', '2학년 3반 담임 선생님 (203)'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
