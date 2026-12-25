// 학부모 전화 응대: 울리는 전화 받기 → 대답 고르기(관리자 선택지) → 학부모님 말을 듣고 전화 메모지에
// 거신 분·연락처·용건 고르기(틀리면 실수) → 다시 읽어 드리기 → 전화 끊기 → 메모를 담임 선생님 칸에 꽂기.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, ask, say, shuffle, score } from './common.js';
import { office, desk, phoneSvg, INK } from './office.js';

const STEPS = ['전화 받기', '대답 고르기', '전화 메모 쓰기', '다시 읽어 드리고 끊기', '메모를 담임 선생님 칸에 꽂기'];
const FORM = { x0: 540, y0: 290, w: 580 };
const PHONE = { x: 1390, y: 650 };
const FIELDS = [
  { k: 'who', label: '거신 분', right: '김하늘 어머니', wrongs: ['김하늘 아버지', '김하린 어머니'] },
  { k: 'tel', label: '연락처', right: '010-2486-1357', wrongs: ['010-2468-1357', '010-2486-1375'] },
  { k: 'why', label: '용건', right: '체험학습 준비물 문의', wrongs: ['급식 메뉴 문의', '결석 알림'] },
];
const SAYS = '저는 2학년 3반 김하늘 엄마예요. 번호는 010-2486-1357이고요, 내일 체험학습 준비물을 여쭤보고 싶어요.';
const RACK = [{ k: '2학년 1반', x: 1250 }, { k: '2학년 3반', x: 1380 }, { k: '3학년 2반', x: 1510 }];
const RACK_Y = 470;

export async function run(task) {
  const st = openStage({ title: `☎ ${task.name}`, sheet: '전화 응대 순서', steps: STEPS });
  const fy = i => FORM.y0 + 110 + i * 92;
  const chipsOf = FIELDS.map(f => shuffle([f.right, ...f.wrongs]));
  st.scene.innerHTML = `
    ${office()}
    ${desk(520, 1580, 700)}
    <g id="opForm"><rect x="${FORM.x0}" y="${FORM.y0}" width="${FORM.w}" height="${110 + FIELDS.length * 92 + 70}" rx="8" fill="#fff8c8" ${OUT}/>
      <text x="${FORM.x0 + FORM.w / 2}" y="${FORM.y0 + 38}" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}">📝 전화 메모</text>
      <text x="${FORM.x0 + 20}" y="${FORM.y0 + 76}" font-size="17" font-weight="800" fill="${INK}">받는 분: 2학년 3반 담임 선생님</text>
      ${FIELDS.map((f, i) => `<text x="${FORM.x0 + 20}" y="${fy(i)}" font-size="17" font-weight="800" fill="${INK}">${f.label}:</text>
        <text id="opV-${f.k}" x="${FORM.x0 + 110}" y="${fy(i)}" font-size="18" font-weight="900" fill="#2f6aa5"></text>
        <path d="M${FORM.x0 + 106} ${fy(i) + 6}H${FORM.x0 + FORM.w - 20}" stroke="#c9b48a" stroke-width="2"/>
        ${chipsOf[i].map((c, j) => `<g id="opC-${f.k}-${j}" class="chip" data-v="${c}"><rect x="${FORM.x0 + 12 + j * 188}" y="${fy(i) + 16}" width="180" height="44" rx="8" fill="#fff" ${OUT}/>
          <text x="${FORM.x0 + 102 + j * 188}" y="${fy(i) + 45}" text-anchor="middle" font-size="${c.length > 9 ? 16 : 19}" font-weight="800" fill="${INK}">${c}</text></g>`).join('')}`).join('')}
      <g id="opRead" style="display:none"><rect x="${FORM.x0 + FORM.w / 2 - 110}" y="${fy(FIELDS.length) - 20}" width="220" height="46" rx="10" fill="#2f6aa5" ${OUT}/>
        <text x="${FORM.x0 + FORM.w / 2}" y="${fy(FIELDS.length) + 10}" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">🔁 다시 읽어 드리기</text></g>
    </g>
    <rect x="${RACK[0].x - 80}" y="${RACK_Y - 60}" width="${RACK[2].x - RACK[0].x + 160}" height="130" rx="10" fill="#8a6238" ${OUT}/>
    <text x="${RACK[1].x}" y="${RACK_Y - 72}" text-anchor="middle" font-size="17" font-weight="900" fill="#6b7680">선생님 메모 꽂이</text>
    ${RACK.map(r => `<rect x="${r.x - 58}" y="${RACK_Y - 46}" width="116" height="100" rx="6" fill="#5a4030"/><rect x="${r.x - 54}" y="${RACK_Y + 22}" width="108" height="26" rx="5" fill="#fff"/><text x="${r.x}" y="${RACK_Y + 41}" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}">${r.k}</text>`).join('')}
    <g transform="translate(${PHONE.x} ${PHONE.y})">${phoneSvg('opPhone', { obj: 'phone' })}</g>
    <g id="opRing" style="pointer-events:none">${[0, 1, 2].map(i => `<path d="M${PHONE.x + 130 + i * 18} ${PHONE.y - 90 - i * 10}q16 30 0 60" stroke="#e2463a" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}</g>
    <g id="opNote"></g>`;
  const $ = s => st.scene.querySelector(s);
  const hand = $('#opPhoneHand');
  const handP = new Piece(hand, 0, 0);

  // ---------------------------------------------------------------- 1) 받기
  st.step(0); st.allow('phone');
  st.hint('따르릉! <em>수화기</em>를 눌러 전화를 받아요');
  let ringing = true;
  (async () => { while (ringing) { sfx.chirp?.(); $('#opRing').style.opacity = $('#opRing').style.opacity === '0' ? '1' : '0'; await sleep(420); } $('#opRing').style.display = 'none'; })();
  st.guide('tap', { x: PHONE.x, y: PHONE.y - 60 });
  await st.tap(hand); st.stopGuide();
  ringing = false;
  hand.removeAttribute('data-obj');
  await handP.to({ x: 0, y: -80, r: -8 }, 260, ease.out);
  say(st, '여보세요, ○○초등학교 행정실이지요?', '학부모');
  await sleep(1500);

  // ---------------------------------------------------------------- 2) 대답
  st.step(1); st.allow();
  st.hint('학부모님 말을 잘 듣고 <em>대답</em>을 골라요');
  await ask(st, task.choice, { who: '학부모' });

  // ---------------------------------------------------------------- 3) 메모
  st.step(2); st.allow('chip');
  say(st, SAYS, '학부모');
  st.hint('학부모님 말을 보며 <em>전화 메모</em>의 빈칸을 골라 채워요');
  st.scene.querySelectorAll('.chip').forEach(c => c.setAttribute('data-obj', 'chip'));
  await new Promise((res) => {
    let left = FIELDS.length;
    FIELDS.forEach((f, i) => {
      chipsOf[i].forEach((v, j) => {
        const el = $(`#opC-${f.k}-${j}`);
        if (v === f.right) st.want({ el, slow: true }); el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (el.dataset.obj !== 'chip') return;
          if (v !== f.right) { st.addMistake(); sfx.no(); el.querySelector('rect').setAttribute('fill', '#fde3df'); st.toast(`<span class="hs-warn">학부모님 말을 다시 봐요. <b>${f.label}</b>이 달라요</span>`, 1600); return; }
          sfx.ok(); $(`#opV-${f.k}`).textContent = v;
          chipsOf[i].forEach((_, q) => { const c = $(`#opC-${f.k}-${q}`); c.removeAttribute('data-obj'); c.style.display = 'none'; });
          left -= 1; if (!left) res();
        });
      });
    });
  });

  // ---------------------------------------------------------------- 4) 다시 읽기·끊기
  st.step(3); st.allow('read');
  const rd = $('#opRead'); rd.style.display = ''; rd.setAttribute('data-obj', 'read');
  st.hint('메모한 내용을 <em>다시 읽어 드려서</em> 맞는지 확인해요');
  st.guide('tap', { x: FORM.x0 + FORM.w / 2, y: fy(FIELDS.length) });
  await st.tap(rd); st.stopGuide();
  rd.removeAttribute('data-obj'); rd.style.display = 'none';
  say(st, `${FIELDS.map(f => $(`#opV-${f.k}`).textContent).join(', ')} — 맞으시지요?`, '나');
  await sleep(1800);
  say(st, '네, 맞아요. 선생님께 꼭 전해 주세요. 감사합니다!', '학부모');
  st.allow('phone'); hand.setAttribute('data-obj', 'phone');
  st.hint('인사하고 <em>수화기</em>를 내려놓아요');
  await st.tap(hand);
  hand.removeAttribute('data-obj');
  await handP.to({ x: 0, y: 0, r: 0 }, 220); sfx.clink();
  say(st, '');

  // ---------------------------------------------------------------- 5) 메모 전달
  st.step(4); st.allow('note');
  const form = $('#opForm');
  for (let k = 0; k <= 8; k++) { form.setAttribute('opacity', (1 - k / 10).toFixed(2)); await sleep(20); }
  $('#opNote').innerHTML = `<g id="opN" data-obj="note"><rect x="-70" y="-56" width="140" height="112" fill="#fff" opacity=".01"/><rect x="-62" y="-48" width="124" height="96" rx="4" fill="#fff38a" ${OUT}/>
    <text y="-16" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}">2-3 담임 선생님</text><text y="10" text-anchor="middle" font-size="13" font-weight="800" fill="#5f6b75">김하늘 어머니</text><text y="30" text-anchor="middle" font-size="12" font-weight="800" fill="#5f6b75">준비물 문의</text></g>`;
  const NOTE = { x: FORM.x0 + FORM.w / 2, y: 600 };
  const note = new Piece($('#opN'), NOTE.x, NOTE.y);
  st.hint('메모를 <em>2학년 3반</em> 담임 선생님 칸에 꽂아요');
  st.guide('drag', NOTE, { x: RACK[1].x, y: RACK_Y });
  for (;;) {
    const z = await st.drag(note, { zones: RACK.map(r => ({ x: r.x, y: RACK_Y, r: 70 })), right: 1 });
    st.stopGuide();
    if (z === 1) break;
    st.addMistake(); sfx.no();
    st.toast(`<span class="hs-warn">여기는 <b>${RACK[z].k}</b> 칸이에요. 받는 분은 <b>2학년 3반</b> 담임 선생님이에요</span>`, 1900);
    await note.to({ ...NOTE }, 300, ease.back);
  }
  $('#opN').removeAttribute('data-obj');
  await note.to({ x: RACK[1].x, y: RACK_Y - 10, s: 0.75 }, 160); sfx.snap();
  sfx.great(); st.sparkle(RACK[1].x, RACK_Y - 20);
  await sleep(900);

  await st.result({
    head: '전화 응대 끝! ☎',
    rows: [['거신 분', '김하늘 어머니'], ['연락처', '010-2486-1357'], ['용건', '체험학습 준비물 문의'], ['전달', '2학년 3반 담임 선생님 칸'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
