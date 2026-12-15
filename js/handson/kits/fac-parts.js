// 부품 챙기기: 작업지시서 읽기 → 선반 칸에서 부품을 수량대로 바구니에 담기
// (큰 볼트·빨간 날개는 다른 모델 부품, 더 담으면 실수) → 지시서에 확인 도장.
import { openStage, Piece, sfx, sleep, ease, anim } from '../stage.js';
import { OUT, shuffle, score } from './common.js';
import { workshop, part, screw } from './factory.js';

export const STEPS = ['작업지시서 읽기', '부품을 수량대로 바구니에 담기', '작업지시서에 확인 도장 찍기'];
const CELLS = [[620, 290], [780, 290], [940, 290], [1100, 290], [620, 560], [780, 560], [940, 560], [1100, 560]];
const BASKET = { x: 1400, y: 640 };
const SHEET = { x: 1270, y: 90, w: 290, h: 400 };
export const BINS = [
  { key: 'base', name: '받침대', need: 1, art: `<g transform="translate(0 28) scale(.5)">${part.base()}</g>` },
  { key: 'pole', name: '기둥', need: 1, art: `<g transform="translate(0 58) scale(.45)">${part.pole()}</g>` },
  { key: 'motor', name: '모터', need: 1, art: `<g transform="translate(0 -10) scale(.7)">${part.motor()}</g>` },
  { key: 'blade', name: '날개 (하늘색)', need: 1, art: `<g transform="scale(.48)">${part.blade()}</g>` },
  { key: 'guard', name: '안전망', need: 1, art: `<g transform="scale(.42)">${part.guard()}</g>` },
  { key: 'screw', name: '나사', need: 4, art: `<g transform="scale(2.4)">${screw()}</g>` },
  { key: 'bolt', name: '큰 볼트', need: 0, msg: '큰 볼트는 이 선풍기에 쓰지 않아요. 작업지시서를 다시 봐요', art: `<polygon points="${[0, 1, 2, 3, 4, 5].map(i => `${(30 * Math.cos(i * Math.PI / 3)).toFixed(1)},${(30 * Math.sin(i * Math.PI / 3)).toFixed(1)}`).join(' ')}" fill="#8a96a0" ${OUT}/><circle r="11" fill="#5f6b75"/>` },
  { key: 'red', name: '날개 (빨간색)', need: 0, msg: '작업지시서에는 하늘색 날개예요. 색이 다른 날개는 다른 모델 부품이에요', art: `<g transform="scale(.48)">${part.blade('#f29a8e')}</g>` },
];
const ORDER = BINS.filter(b => b.need);

export async function run(task) {
  const st = openStage({ title: `🧺 ${task.name}`, sheet: '부품 챙기는 순서', steps: STEPS });
  const cells = shuffle(CELLS);
  const bins = BINS.map((b, i) => ({ ...b, x: cells[i][0], y: cells[i][1], got: 0, n: 0 }));
  st.scene.innerHTML = `
    ${workshop()}
    <rect x="530" y="170" width="660" height="560" rx="10" fill="#8d9aa6" ${OUT}/>
    ${[380, 650].map(y => `<rect x="536" y="${y}" width="648" height="18" fill="#6b7782" ${OUT}/>`).join('')}
    ${bins.map(b => `<g transform="translate(${b.x} ${b.y})"><path d="M-70 -40H70L62 80H-62Z" fill="#3f7fbf" ${OUT}/><path d="M-62 20H62" stroke="#2f6aa5" stroke-width="5"/>
      <rect x="-56" y="42" width="112" height="28" rx="5" fill="#fff"/><text y="63" text-anchor="middle" font-size="${b.name.length > 4 ? 15 : 19}" font-weight="900" fill="#2f3a44">${b.name}</text></g>`).join('')}
    <g id="fpBasket" transform="translate(${BASKET.x} ${BASKET.y})">
      <path d="M-140 -70H140L118 80H-118Z" fill="#d9a35b" ${OUT}/>
      ${[-40, -5, 30].map(y => `<path d="M-132 ${y}H132" stroke="#b9823e" stroke-width="5"/>`).join('')}
      <path d="M-100 -70Q0 -170 100 -70" fill="none" stroke="#b9823e" stroke-width="10"/>
      <text y="112" text-anchor="middle" font-size="20" font-weight="900" fill="#2f3a44">부품 바구니</text>
    </g>
    <g id="fpSheet" data-obj="sheet">
      <rect x="${SHEET.x}" y="${SHEET.y}" width="${SHEET.w}" height="${SHEET.h}" rx="14" fill="#7d5a3c" ${OUT}/>
      <rect x="${SHEET.x + 16}" y="${SHEET.y + 30}" width="${SHEET.w - 32}" height="${SHEET.h - 46}" rx="6" fill="#fff"/>
      <rect x="${SHEET.x + SHEET.w / 2 - 40}" y="${SHEET.y - 12}" width="80" height="32" rx="8" fill="#c7ced4" ${OUT}/>
      <text x="${SHEET.x + SHEET.w / 2}" y="${SHEET.y + 66}" text-anchor="middle" font-size="22" font-weight="900" fill="#2f3a44">작업지시서</text>
      <text x="${SHEET.x + SHEET.w / 2}" y="${SHEET.y + 90}" text-anchor="middle" font-size="14" font-weight="700" fill="#6b7680">선풍기 1대 (하늘색 모델)</text>
      ${ORDER.map((b, i) => `<g class="row" id="fpRow-${b.key}"><text x="${SHEET.x + 32}" y="${SHEET.y + 128 + i * 36}" font-size="19" font-weight="800" fill="#2f3a44">${b.name}</text>
        <text class="cnt" x="${SHEET.x + SHEET.w - 34}" y="${SHEET.y + 128 + i * 36}" text-anchor="end" font-size="19" font-weight="900" fill="#c0392b">0 / ${b.need}</text></g>`).join('')}
      <g id="fpStamp" data-obj="stamp" style="display:none"><rect x="${SHEET.x + 70}" y="${SHEET.y + 340}" width="150" height="44" rx="8" fill="#fff6d6" stroke="#d8b64a" stroke-width="3" stroke-dasharray="8 6"/>
        <text x="${SHEET.x + 145}" y="${SHEET.y + 368}" text-anchor="middle" font-size="16" font-weight="800" fill="#a08326" class="stamp-hint">눌러서 도장</text></g>
    </g>
    <g id="fpItems"></g>`;
  const $ = s => st.scene.querySelector(s);
  const layer = $('#fpItems');
  const spawn = (b) => {
    layer.insertAdjacentHTML('beforeend', `<g id="fp-${b.key}-${b.n++}" data-obj="part"><rect x="-66" y="-66" width="132" height="132" fill="#fff" opacity=".01"/>${b.art}</g>`);
    return new Piece(layer.lastElementChild, b.x, b.y);
  };

  // ---------------------------------------------------------------- 1) 지시서
  st.step(0); st.allow('sheet');
  st.hint('먼저 <em>작업지시서</em>를 눌러 무엇을 몇 개 챙길지 읽어요');
  st.guide('tap', { x: SHEET.x + SHEET.w / 2, y: SHEET.y + 180 });
  await st.tap($('#fpSheet'));
  st.stopGuide(); $('#fpSheet').removeAttribute('data-obj');
  for (const r of st.scene.querySelectorAll('#fpSheet .row')) {
    r.setAttribute('fill-opacity', '1');
    await anim(160, k => r.setAttribute('transform', `translate(${(Math.sin(k * Math.PI) * 10).toFixed(1)} 0)`));
  }

  // ---------------------------------------------------------------- 2) 담기
  st.step(1); st.allow('part');
  st.hint('지시서를 보며 부품을 <em>수량대로</em> 바구니에 담아요<small>나사는 4개! 비슷하지만 다른 부품도 있어요</small>');
  const first = bins.find(b => b.key === 'base');
  st.guide('drag', first, BASKET);
  let over = false;
  await new Promise((res) => {
    const finished = () => ORDER.every(o => bins.find(b => b.key === o.key).got >= o.need);
    for (const b of bins) {
      (async () => {
        let p = spawn(b);
        for (;;) {
          await st.drag(p, { zones: [{ x: BASKET.x, y: BASKET.y - 20, r: 160 }], cancel: () => over });
          if (over) return;
          st.stopGuide();
          const why = !b.need ? b.msg : b.got >= b.need ? `<b>${b.name}</b>은(는) ${b.need}개만 필요해요. 남는 부품은 선반에 그대로 둬요` : '';
          if (why) {
            st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${why}</span>`, 2200);
            await p.to({ x: b.x, y: b.y, r: 0 }, 360, ease.back);
            continue;
          }
          b.got += 1; sfx.clink();
          const cnt = $(`#fpRow-${b.key} .cnt`); cnt.textContent = b.got >= b.need ? `✔ ${b.got} / ${b.need}` : `${b.got} / ${b.need}`;
          if (b.got >= b.need) cnt.setAttribute('fill', '#2e9e5b');
          p.el.removeAttribute('data-obj');
          p.to({ x: BASKET.x - 90 + Math.random() * 180, y: BASKET.y - 40 + Math.random() * 50, s: 0.6, r: Math.random() * 40 - 20 }, 220);
          if (finished()) { res(); return; }
          p = spawn(b);
        }
      })();
    }
  });
  over = true; sfx.ok();
  st.floatText(BASKET.x, BASKET.y - 120, '다 챙겼어요!');
  await sleep(600);

  // ---------------------------------------------------------------- 3) 확인 도장
  st.step(2); st.allow('stamp');
  $('#fpStamp').style.display = '';
  st.hint('빠진 것이 없는지 확인했으면 지시서에 <em>확인 도장</em>을 찍어요');
  st.guide('tap', { x: SHEET.x + 145, y: SHEET.y + 362 });
  await st.tap($('#fpStamp'));
  st.stopGuide(); $('#fpStamp .stamp-hint').remove();
  $('#fpStamp').insertAdjacentHTML('beforeend', `<g transform="translate(${SHEET.x + 145} ${SHEET.y + 362}) rotate(-12)"><circle r="30" fill="none" stroke="#d64b3a" stroke-width="5"/><text y="8" text-anchor="middle" font-size="20" font-weight="900" fill="#d64b3a">확인</text></g>`);
  sfx.thud(); await sleep(200); sfx.great();
  st.sparkle(SHEET.x + 145, SHEET.y + 362);
  await sleep(900);

  await st.result({
    head: '부품 챙기기 끝! 🧺',
    rows: [['챙긴 부품', '받침대·기둥·모터·날개·안전망 1개씩, 나사 4개'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
