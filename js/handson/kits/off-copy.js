// 가정통신문 복사: 덮개 열기 → 원본을 유리판 모서리에 맞춰 올리기 → 덮개 닫기 → 용지 A4·단면 고르기
// (원래 B4·양면으로 되어 있어요) → 숫자판으로 28 누르고 시작(다른 숫자면 실수) → 나온 장수를 세고 2학년 3반 칸에 넣기.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, score } from './common.js';
import { office, desk, paperSvg, stackSvg, INK } from './office.js';

const STEPS = ['덮개 열고 원본을 모서리에 맞춰 올리기', '덮개 닫기', '용지 A4 · 단면 고르기', '매수 28 누르고 시작', '장수 세고 2학년 3반 칸에 넣기'];
const NEED = 28;
const GLASS = { x0: 600, y0: 250, w: 300, h: 230 };
const CORNER = { x: GLASS.x0 + 8 + 75, y: GLASS.y0 + 8 + 100 };
const ORIG = { x: 330, y: 560 };
const PANEL = { x0: 950, y0: 230 };
const OUTP = { x: 750, y: 690 };
const BINS = [{ k: '2-1', x: 1325 }, { k: '2-3', x: 1430 }, { k: '3-2', x: 1535 }];
const BIN_Y = 600;

export async function run(task) {
  const st = openStage({ title: `🖨 ${task.name}`, sheet: '복사 순서', steps: STEPS });
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '←'];
  st.scene.innerHTML = `
    ${office()}
    ${desk(170, 500, 640)}
    ${desk(1265, 1595, 660)}
    ${BINS.map(b => `<g transform="translate(${b.x} ${BIN_Y})"><path d="M-48 -40H48L42 60H-42Z" fill="#7a9cc6" ${OUT}/><rect x="-38" y="-30" width="76" height="62" rx="6" fill="#fff"/><text y="-8" text-anchor="middle" font-size="15" font-weight="900" fill="#6b7680">${b.k[0]}학년</text><text y="22" text-anchor="middle" font-size="24" font-weight="900" fill="${INK}">${b.k[2]}반</text></g>`).join('')}
    <text x="1430" y="${BIN_Y - 60}" text-anchor="middle" font-size="18" font-weight="900" fill="#6b7680">학급별 배부함</text>
    <rect x="560" y="200" width="680" height="560" rx="16" fill="#e8ebee" ${OUT}/>
    <rect x="570" y="560" width="660" height="190" rx="10" fill="#d4d9de"/>
    <path d="M600 620H900" stroke="#9aa3ab" stroke-width="8"/>
    <rect x="${GLASS.x0}" y="${GLASS.y0}" width="${GLASS.w}" height="${GLASS.h}" fill="#bfe1f2" ${OUT}/>
    <path d="M${GLASS.x0 + 4} ${GLASS.y0 + 40}V${GLASS.y0 + 4}H${GLASS.x0 + 40}" stroke="#e2463a" stroke-width="8" fill="none"/>
    <text x="${GLASS.x0 + 52}" y="${GLASS.y0 + 30}" font-size="15" font-weight="900" fill="#e2463a">◤ 여기에 맞춰요</text>
    <g id="ocOrigLayer"></g>
    <g id="ocLid" data-obj="lid"><rect x="${GLASS.x0 - 16}" y="${GLASS.y0 - 16}" width="${GLASS.w + 32}" height="${GLASS.h + 32}" rx="10" fill="#cfd5db" ${OUT}/>
      <rect x="${GLASS.x0 + GLASS.w / 2 - 60}" y="${GLASS.y0 + GLASS.h - 6}" width="120" height="20" rx="8" fill="#8e9ba6"/>
      <text x="${GLASS.x0 + GLASS.w / 2}" y="${GLASS.y0 + GLASS.h / 2 + 8}" text-anchor="middle" font-size="22" font-weight="900" fill="#6b7680">덮개</text></g>
    <g transform="translate(${PANEL.x0} ${PANEL.y0})"><rect width="250" height="320" rx="12" fill="#3b4a57" ${OUT}/>
      <rect x="14" y="14" width="222" height="58" rx="6" fill="#203040"/>
      <text id="ocDisp" x="125" y="40" text-anchor="middle" font-size="17" font-weight="900" fill="#9fd4f0">B4 · 양면</text>
      <text id="ocNum" x="125" y="64" text-anchor="middle" font-size="20" font-weight="900" fill="#7cf0a0">매수 1</text>
      ${[['A4', 'size', 16, 84], ['B4', 'size', 70, 84], ['단면', 'side', 132, 84], ['양면', 'side', 186, 84]].map(([l, o, x, y]) => `<g id="ocB-${l}" data-obj="${o}"><rect x="${x}" y="${y}" width="50" height="40" rx="7" fill="#5f6d78" ${OUT}/><text x="${x + 25}" y="${y + 27}" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">${l}</text></g>`).join('')}
      ${keys.map((k, i) => `<g id="ocK-${i}" data-obj="key" data-k="${k}"><rect x="${22 + (i % 3) * 56}" y="${134 + Math.floor(i / 3) * 44}" width="48" height="38" rx="7" fill="${k === 'C' ? '#c8553d' : '#e8ebee'}" ${OUT}/><text x="${46 + (i % 3) * 56}" y="${160 + Math.floor(i / 3) * 44}" text-anchor="middle" font-size="18" font-weight="900" fill="${k === 'C' ? '#fff' : INK}">${k}</text></g>`).join('')}
    </g>
    <g id="ocStart" data-obj="start" transform="translate(${PANEL.x0 + 125} ${PANEL.y0 + 360})"><rect x="-110" y="-26" width="220" height="52" rx="12" fill="#2e9e5b" ${OUT}/><text y="9" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">시작</text></g>
    <text x="${OUTP.x}" y="740" text-anchor="middle" font-size="16" font-weight="900" fill="#6b7680">나오는 곳</text>
    <g id="ocOut"></g>`;
  const $ = s => st.scene.querySelector(s);
  $('#ocOrigLayer').innerHTML = paperSvg('ocOrig', { title: '가정통신문', lines: ['현장체험학습', '안내', '', 'A4 · 1쪽'], obj: 'orig' });
  const orig = new Piece($('#ocOrig'), ORIG.x, ORIG.y).set({ s: 0.9 });
  const lid = $('#ocLid');
  const lidOpen = async (open) => {
    sfx.clink();
    for (let k = 0; k <= 8; k++) { const t = open ? k / 8 : 1 - k / 8; lid.setAttribute('transform', `translate(0 ${GLASS.y0 - 16}) scale(1 ${1 - 0.86 * t}) translate(0 ${-(GLASS.y0 - 16)})`); await sleep(22); }
  };

  // ---------------------------------------------------------------- 1) 덮개 열고 원본
  st.step(0); st.allow('lid');
  st.hint('복사기 <em>덮개</em>를 눌러 열어요');
  st.guide('tap', { x: GLASS.x0 + GLASS.w / 2, y: GLASS.y0 + GLASS.h / 2 });
  await st.tap(lid); st.stopGuide();
  await lidOpen(true);
  lid.removeAttribute('data-obj');
  st.allow('orig');
  st.hint('<em>원본</em>을 유리판의 <em>빨간 모서리</em>에 맞춰 엎어 놓아요');
  st.zone('corner', CORNER.x, CORNER.y, 75, 100);
  st.guide('drag', ORIG, CORNER);
  for (;;) {
    const z = await st.drag(orig, { zones: [{ ...CORNER, r: 55 }, { x: GLASS.x0 + GLASS.w / 2, y: GLASS.y0 + GLASS.h / 2, r: 190 }], right: 0, slow: false });
    st.stopGuide();
    if (z === 0) break;
    st.addMistake(); sfx.no();
    st.toast('<span class="hs-warn">모서리에 맞추지 않으면 복사본이 <b>삐뚤게</b>나와요. 빨간 모서리에 딱 맞춰요</span>', 1900);
    await orig.to({ ...ORIG, s: 0.9 }, 300, ease.back);
  }
  st.zone('corner');
  orig.el.removeAttribute('data-obj');
  await orig.to({ ...CORNER, s: 1 }, 140); sfx.snap();

  // ---------------------------------------------------------------- 2) 덮개 닫기
  st.step(1); st.allow('lid');
  st.scene.insertAdjacentHTML('beforeend', `<rect id="ocLidHit" data-obj="lid" x="${GLASS.x0 - 16}" y="${GLASS.y0 - 16}" width="${GLASS.w + 32}" height="${GLASS.h + 32}" fill="#fff" opacity=".01"/>`);
  st.hint('<em>덮개</em>를 눌러 닫아요 <small>빛이 새지 않게요</small>');
  st.guide('tap', { x: GLASS.x0 + GLASS.w / 2, y: GLASS.y0 + 10 });
  await st.tap($('#ocLidHit')); st.stopGuide();
  $('#ocLidHit').remove();
  await lidOpen(false);
  $('#ocOrigLayer').style.display = 'none';

  // ---------------------------------------------------------------- 3) 용지
  st.step(2); st.allow('size', 'side');
  st.hint('화면을 봐요. 원본은 <em>A4</em> 한 면이에요. <em>A4</em>와 <em>단면</em>을 골라요');
  const set = { size: 'B4', side: '양면' }; let liveSet = true; st.help(() => ({ kind: 'tap', a: $(set.size !== 'A4' ? '#ocB-A4' : '#ocB-단면'), slow: true }));
  const paint = () => {
    $('#ocDisp').textContent = `${set.size} · ${set.side}`;
    ['A4', 'B4', '단면', '양면'].forEach(l => $(`#ocB-${l} rect`).setAttribute('fill', l === set.size || l === set.side ? '#2f6aa5' : '#5f6d78'));
  };
  paint();
  await new Promise((res) => {
    ['A4', 'B4', '단면', '양면'].forEach((l) => {
      $(`#ocB-${l}`).addEventListener('pointerdown', function h(e) {
        e.preventDefault();
        if (!liveSet) return;
        if (l === 'B4' || l === '양면') { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">원본은 <b>A4 한 면</b>이에요. ${l === 'B4' ? 'B4는 더 큰 종이예요' : '양면은 종이 앞뒤에 찍어요'}</span>`, 1800); return; }
        sfx.tap();
        if (l === 'A4') set.size = 'A4'; else set.side = '단면';
        paint();
        if (set.size === 'A4' && set.side === '단면') res();
      });
    });
  });
  liveSet = false;
  ['A4', 'B4', '단면', '양면'].forEach(l => $(`#ocB-${l}`).removeAttribute('data-obj'));
  sfx.ok();

  // ---------------------------------------------------------------- 4) 매수·시작
  st.step(3); st.allow('key', 'start');
  st.hint(`숫자판으로 <em>${NEED}</em>을 눌러 매수를 맞추고 <em>시작</em>을 눌러요 <small>2학년 3반은 ${NEED}명이에요</small>`);
  let num = ''; let liveNum = true; st.help(() => { const w = String(NEED); const k = num === w ? null : w.startsWith(num) ? w[num.length] : 'C'; return { kind: 'tap', a: k ? [...st.scene.querySelectorAll('[data-obj="key"]')].find(q => q.dataset.k === k) : $('#ocStart'), slow: true }; });
  const showNum = () => { $('#ocNum').textContent = `매수 ${num || '1'}`; };
  st.scene.querySelectorAll('[data-obj="key"]').forEach((el) => {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!liveNum) return;
      const k = el.dataset.k;
      sfx.tap();
      if (k === 'C') num = ''; else if (k === '←') num = num.slice(0, -1); else if (num.length < 3) num = (num + k).replace(/^0+/, '');
      showNum();
    });
  });
  for (;;) {
    await st.tap($('#ocStart'));
    if (Number(num) === NEED) break;
    st.addMistake(); sfx.no();
    st.toast(`<span class="hs-warn">매수가 <b>${num || 1}장</b>이에요. 2학년 3반은 <b>${NEED}명</b>이에요. <b>C</b>로 지우고 다시 눌러요</span>`, 2000);
  }
  liveNum = false;
  st.scene.querySelectorAll('[data-obj="key"], #ocStart').forEach(el => el.removeAttribute('data-obj'));
  const outL = $('#ocOut');
  const motor = sfx.grind();
  for (let i = 1; i <= NEED; i++) {
    outL.innerHTML = stackSvg('ocStack', { n: Math.ceil(i / 2) + 1, w: 170 });
    outL.firstElementChild.setAttribute('transform', `translate(${OUTP.x} ${OUTP.y})`);
    $('#ocNum').textContent = `복사 중 ${i} / ${NEED}`;
    await sleep(70);
  }
  motor.stop(); $('#ocNum').textContent = `완료 ${NEED}장`;

  // ---------------------------------------------------------------- 5) 세기·배부함
  st.step(4); st.allow('stack');
  const stackEl = $('#ocStack');
  stackEl.setAttribute('data-obj', 'stack');
  st.hint('복사본을 눌러 <em>장수를 세어</em> 봐요');
  st.guide('tap', { x: OUTP.x, y: OUTP.y - 30 });
  await st.tap(stackEl); st.stopGuide();
  for (let i = 4; i <= NEED; i += 4) { st.floatText(OUTP.x + 120, OUTP.y - 40, `${i}`); sfx.tap(); await sleep(150); }
  st.floatText(OUTP.x, OUTP.y - 90, `${NEED}장 맞아요!`);
  sfx.ok(); await sleep(500);
  const stack = new Piece(stackEl, OUTP.x, OUTP.y);
  st.hint('복사본을 <em>2학년 3반</em> 배부함에 넣어요');
  st.guide('drag', { x: OUTP.x, y: OUTP.y - 30 }, { x: BINS[1].x, y: BIN_Y });
  for (;;) {
    const z = await st.drag(stack, { zones: BINS.map(b => ({ x: b.x, y: BIN_Y + 20, r: 80 })), right: BINS.findIndex(b => b.k === '2-3') });
    st.stopGuide();
    if (BINS[z].k === '2-3') break;
    st.addMistake(); sfx.no();
    st.toast(`<span class="hs-warn">여기는 <b>${BINS[z].k[0]}학년 ${BINS[z].k[2]}반</b>이에요. <b>2학년 3반</b> 칸을 찾아요</span>`, 1800);
    await stack.to({ ...OUTP }, 300, ease.back);
  }
  stackEl.removeAttribute('data-obj');
  await stack.to({ x: BINS[1].x, y: BIN_Y + 10, s: 0.7 }, 160); sfx.snap();
  sfx.great(); st.sparkle(BINS[1].x, BIN_Y);
  await sleep(900);

  await st.result({
    head: '가정통신문 복사 끝! 🖨',
    rows: [['용지', 'A4 · 단면'], ['매수', `${NEED}장 (2학년 3반)`], ['원본', '모서리에 맞춰 올리기'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
