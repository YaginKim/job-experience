// 방문객 안내: 대답 고르기(관리자 선택지) → 신분증을 방문객 기록부에 대어 이름 적기 → 방문 목적 고르기(틀리면 실수)
// → 신분증은 보관함에 맡아 두기 → 방문증을 방문객에게 걸어 드리기. 나갈 때 방문증과 신분증을 바꿔 드려요.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, ask, say, setMood, personSvg, shuffle, score } from './common.js';
import { office, desk, windowCounter, INK } from './office.js';

const STEPS = ['대답 고르기', '신분증 확인하고 기록부에 적기', '방문 목적 적기', '신분증 보관함에 맡기', '방문증 걸어 드리기'];
const CY = 600;
const VIS = { x: 1080, y: CY };
const BOOK = { x0: 590, y0: 370, w: 330, h: 224 };
const ID = { x: 1080, y: CY - 30 };
const SAFE = { x: 330, y: 610 };
const BADGE = { x: 1420, y: CY - 40 };
const PURPOSE = { right: '자녀 물건 전달', wrongs: ['시설 공사 점검', '학교 설명회 참석'] };

export async function run(task) {
  const st = openStage({ title: `🪪 ${task.name}`, sheet: '방문객 안내 순서', steps: STEPS });
  const chips = shuffle([PURPOSE.right, ...PURPOSE.wrongs]);
  const by = i => BOOK.y0 + 66 + i * 32;
  st.scene.innerHTML = `
    ${office()}
    <g id="ovVisitor"></g>
    ${windowCounter(560, 1580, CY)}
    ${desk(170, 500, 680)}
    <g transform="translate(${SAFE.x} ${SAFE.y})"><rect x="-90" y="-60" width="180" height="130" rx="10" fill="#5f7080" ${OUT}/><rect x="-60" y="-34" width="120" height="16" rx="6" fill="#2f3a44"/>
      <circle cx="56" cy="30" r="12" fill="#d9a33b" ${OUT}/><text y="40" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">신분증 보관함</text></g>
    <g id="ovBook"><rect x="${BOOK.x0}" y="${BOOK.y0}" width="${BOOK.w}" height="${BOOK.h}" rx="6" fill="#fff" ${OUT}/>
      <rect x="${BOOK.x0}" y="${BOOK.y0}" width="${BOOK.w}" height="40" rx="6" fill="#3f7d4e"/><text x="${BOOK.x0 + BOOK.w / 2}" y="${BOOK.y0 + 28}" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">방문객 기록부</text>
      ${['방문 시간: 9시 50분', '이름:', '관계:', '방문 목적:', '방문증 번호: 07'].map((l, i) => `<text x="${BOOK.x0 + 16}" y="${by(i)}" font-size="16" font-weight="800" fill="${INK}">${l}</text>`).join('')}
      <text id="ovName" x="${BOOK.x0 + 70}" y="${by(1)}" font-size="17" font-weight="900" fill="#2f6aa5"></text>
      <text id="ovRel" x="${BOOK.x0 + 70}" y="${by(2)}" font-size="16" font-weight="900" fill="#2f6aa5"></text>
      <text id="ovWhy" x="${BOOK.x0 + 104}" y="${by(3)}" font-size="16" font-weight="900" fill="#2f6aa5"></text></g>
    <g id="ovChips" style="display:none">${chips.map((c, j) => `<g id="ovC${j}" data-v="${c}"><rect x="${BOOK.x0 + j * 160 - 4}" y="${BOOK.y0 + BOOK.h + 10}" width="152" height="46" rx="8" fill="#fff" ${OUT}/>
      <text x="${BOOK.x0 + j * 160 + 72}" y="${BOOK.y0 + BOOK.h + 40}" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}">${c}</text></g>`).join('')}</g>
    <g id="ovId" style="display:none"><rect x="-74" y="-48" width="148" height="96" fill="#fff" opacity=".01"/><rect x="-66" y="-40" width="132" height="84" rx="8" fill="#e8f1fa" ${OUT}/>
      <rect x="-56" y="-28" width="40" height="52" rx="4" fill="#c9d1d8"/><circle cx="-36" cy="-10" r="11" fill="#9aa7b2"/>
      <text x="22" y="-10" text-anchor="middle" font-size="13" font-weight="800" fill="#6b7680">신분증</text><text x="22" y="14" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}">이준호</text></g>
    <g id="ovBadge"><rect x="-56" y="-90" width="112" height="170" fill="#fff" opacity=".01"/>
      <path d="M-34 -80L0 -10L34 -80" fill="none" stroke="#2f6aa5" stroke-width="8"/>
      <rect x="-44" y="-14" width="88" height="80" rx="8" fill="#fff" ${OUT}/><rect x="-44" y="-14" width="88" height="26" rx="8" fill="#e2463a"/>
      <text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">방문증</text><text y="50" text-anchor="middle" font-size="26" font-weight="900" fill="${INK}">07</text></g>`;
  const $ = s => st.scene.querySelector(s);
  $('#ovVisitor').innerHTML = `<g>${personSvg('ovV', { shirt: '#5f7080', hair: '#2b211b' })}</g>`;
  const vis = new Piece($('#ovVisitor').firstElementChild, 1750, VIS.y + 40).set({ s: 0.95 });
  const badge = new Piece($('#ovBadge'), BADGE.x, BADGE.y);
  setMood(st, 'ovV', 'normal');
  await vis.to({ x: VIS.x }, 700, ease.out);

  // ---------------------------------------------------------------- 1) 대답
  st.step(0); st.allow();
  st.hint('처음 보는 방문객이에요. 뭐라고 <em>대답</em>할까요?');
  await ask(st, task.choice, { who: '방문객' });
  setMood(st, 'ovV', 'happy');
  say(st, '아, 네! 여기 신분증이요. 3학년 2반 이지훈 아빠예요. 아이가 체육복을 두고 갔대요.', '방문객');

  // ---------------------------------------------------------------- 2) 신분증 → 기록부
  st.step(1); st.allow('id');
  const idEl = $('#ovId'); idEl.style.display = ''; idEl.setAttribute('data-obj', 'id');
  const idp = new Piece(idEl, ID.x, ID.y);
  st.hint('방문객의 <em>신분증</em>을 <em>방문객 기록부</em>로 가져가 이름을 적어요');
  st.zone('book', BOOK.x0 + BOOK.w / 2, BOOK.y0 + BOOK.h / 2, BOOK.w / 2, BOOK.h / 2);
  st.guide('drag', ID, { x: BOOK.x0 + BOOK.w / 2, y: BOOK.y0 + 110 });
  await st.drag(idp, { zones: [{ x: BOOK.x0 + BOOK.w / 2, y: BOOK.y0 + BOOK.h / 2, r: 170 }] });
  st.stopGuide(); st.zone('book');
  idEl.removeAttribute('data-obj');
  await idp.to({ x: BOOK.x0 + BOOK.w - 70, y: BOOK.y0 + 100, s: 0.8 }, 160);
  sfx.ok();
  $('#ovName').textContent = '이준호';
  $('#ovRel').textContent = '3학년 2반 이지훈 보호자';

  // ---------------------------------------------------------------- 3) 목적
  st.step(2); st.allow('why');
  $('#ovChips').style.display = '';
  chips.forEach((_, j) => $(`#ovC${j}`).setAttribute('data-obj', 'why'));
  st.hint('방문객 말을 보고 <em>방문 목적</em>을 골라 적어요');
  await new Promise((res) => {
    chips.forEach((c, j) => {
      const el = $(`#ovC${j}`);
      if (c === PURPOSE.right) st.want({ el, slow: true }); el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (el.dataset.obj !== 'why') return;
        if (c !== PURPOSE.right) { st.addMistake(); sfx.no(); el.querySelector('rect').setAttribute('fill', '#fde3df'); st.toast('<span class="hs-warn">방문객이 뭐라고 했는지 다시 봐요. <b>체육복</b>을 전해 주러 왔어요</span>', 1800); return; }
        sfx.ok(); $('#ovWhy').textContent = c; res();
      });
    });
  });
  chips.forEach((_, j) => $(`#ovC${j}`).removeAttribute('data-obj'));
  $('#ovChips').style.display = 'none';

  // ---------------------------------------------------------------- 4) 신분증 보관
  st.step(3); st.allow('id');
  idEl.setAttribute('data-obj', 'id');
  say(st, '');
  st.hint('<em>신분증</em>은 방문이 끝날 때까지 <em>신분증 보관함</em>에 맡아 둬요');
  st.guide('drag', { x: idp.x, y: idp.y }, SAFE);
  await st.drag(idp, { zones: [{ x: SAFE.x, y: SAFE.y, r: 110 }] });
  st.stopGuide();
  idEl.removeAttribute('data-obj');
  await idp.to({ x: SAFE.x, y: SAFE.y - 30, s: 0.3 }, 200); idEl.style.display = 'none'; sfx.clink();

  // ---------------------------------------------------------------- 5) 방문증
  st.step(4); st.allow('badge');
  $('#ovBadge').setAttribute('data-obj', 'badge');
  const NECK = { x: VIS.x, y: VIS.y - 150 };
  st.hint('<em>방문증</em>을 방문객에게 걸어 드려요 <small>학교 안에서 방문증을 걸고 다녀요</small>');
  st.zone('neck', NECK.x, NECK.y, 70, 70);
  st.guide('drag', BADGE, NECK);
  await st.drag(badge, { zones: [{ ...NECK, r: 130 }] });
  st.stopGuide(); st.zone('neck');
  $('#ovBadge').removeAttribute('data-obj');
  await badge.to({ x: NECK.x, y: NECK.y + 10, s: 0.8 }, 160); sfx.snap();
  say(st, '감사합니다! 다녀올게요.', '방문객');
  await sleep(1400);
  say(st, '3학년 교실은 3층이에요. 나가실 때 방문증을 주시면 신분증을 돌려드릴게요.', '나');
  await sleep(2200);
  say(st, '');
  await Promise.all([vis.to({ x: -200 }, 900, ease.io), badge.to({ x: -200 }, 900, ease.io)]);
  sfx.great();

  await st.result({
    head: '방문객 안내 끝! 🪪',
    rows: [['방문객', '이준호 (3학년 2반 이지훈 보호자)'], ['방문 목적', PURPOSE.right], ['신분증', '보관함에 맡아 두기'], ['방문증', '07번 걸어 드리기'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
