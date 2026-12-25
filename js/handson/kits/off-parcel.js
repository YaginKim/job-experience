// 과학실 택배 확인: 커터칼로 테이프를 따라 긋기 → 상자 열기 → 물품을 물품 목록의 알맞은 줄에 대기(틀리면 실수)
// → 줄마다 수량이 맞는지 '맞음/부족' 표시하기(비커가 1개 모자라요, 틀리면 실수) → 확인 서명하기.
import { openStage, Piece, sfx, sleep, ease, clamp } from '../stage.js';
import { OUT, rub, shuffle, score } from './common.js';
import { office, desk, INK } from './office.js';

const STEPS = ['커터칼로 테이프 자르기', '상자 열기', '물품을 목록 줄에 대 보기', '수량이 맞는지 표시하기', '확인 서명하기'];
const BOX = { x: 760, y: 520, w: 440, h: 300 };
const TAPE = { x: BOX.x, y0: BOX.y - BOX.h / 2, y1: BOX.y + BOX.h / 2 };
const CUTTER = { x: 330, y: 490 };
const LIST = { x0: 1060, y0: 210, w: 510 };
const ROW = i => LIST.y0 + 96 + i * 84;
const ITEMS = [
  { k: 'beaker', name: '비커', want: 6, got: 5 },
  { k: 'tube', name: '시험관', want: 10, got: 10 },
  { k: 'lamp', name: '알코올램프', want: 2, got: 2 },
  { k: 'goggle', name: '보안경', want: 4, got: 4 },
];
const ICON = {
  beaker: '<path d="M-14 -22V8Q-14 22 0 22Q14 22 14 8V-22" fill="#d9eef8" stroke="#4a3b33" stroke-width="3"/><path d="M-14 0H14" stroke="#6fb3d9" stroke-width="10"/>',
  tube: '<rect x="-6" y="-26" width="12" height="46" rx="6" fill="#d9eef8" stroke="#4a3b33" stroke-width="3"/>',
  lamp: '<path d="M-16 20Q-20 -4 0 -6Q20 -4 16 20Z" fill="#d9eef8" stroke="#4a3b33" stroke-width="3"/><rect x="-4" y="-18" width="8" height="12" fill="#a3773f"/><path d="M0 -20q-6 -8 0 -16q6 8 0 16" fill="#f0a830"/>',
  goggle: '<rect x="-24" y="-10" width="22" height="18" rx="7" fill="#bfe1f2" stroke="#4a3b33" stroke-width="3"/><rect x="2" y="-10" width="22" height="18" rx="7" fill="#bfe1f2" stroke="#4a3b33" stroke-width="3"/><path d="M-2 -2H2" stroke="#4a3b33" stroke-width="3"/>',
};
const GROUP_AT = [{ x: BOX.x - 110, y: BOX.y - 60 }, { x: BOX.x + 110, y: BOX.y - 60 }, { x: BOX.x - 110, y: BOX.y + 70 }, { x: BOX.x + 110, y: BOX.y + 70 }];

const groupSvg = (id, it) => {
  const n = it.got; const cols = Math.min(5, n);
  return `<g id="${id}" data-obj="item"><rect x="-96" y="-56" width="192" height="112" rx="10" fill="#fff" opacity=".9" stroke="#c9b48a" stroke-width="3"/>
    ${Array.from({ length: n }, (_, i) => `<g transform="translate(${-72 + (i % cols) * 36} ${n > cols ? -18 + Math.floor(i / cols) * 40 : 0}) scale(.8)">${ICON[it.k]}</g>`).join('')}
    <text y="${n > cols ? 48 : 46}" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}">${it.name}</text></g>`;
};

export async function run(task) {
  const st = openStage({ title: `📦 ${task.name}`, sheet: '택배 확인 순서', steps: STEPS });
  const order = shuffle(ITEMS.map((_, i) => i));
  st.scene.innerHTML = `
    ${office()}
    ${desk(170, 1580, 700)}
    <g id="opcList"><rect x="${LIST.x0}" y="${LIST.y0}" width="${LIST.w}" height="${96 + ITEMS.length * 84 + 80}" rx="8" fill="#fff" ${OUT}/>
      <text x="${LIST.x0 + LIST.w / 2}" y="${LIST.y0 + 36}" text-anchor="middle" font-size="21" font-weight="900" fill="${INK}">📋 과학실 물품 목록</text>
      <text x="${LIST.x0 + 70}" y="${LIST.y0 + 70}" font-size="14" font-weight="800" fill="#6b7680">물품 · 주문 수량</text><text x="${LIST.x0 + 290}" y="${LIST.y0 + 70}" text-anchor="middle" font-size="14" font-weight="800" fill="#6b7680">들어온 수</text>
      ${ITEMS.map((it, i) => `<g id="opcR${i}"><rect x="${LIST.x0 + 10}" y="${ROW(i) - 36}" width="${LIST.w - 20}" height="72" rx="6" fill="#f4f6f8"/>
        <text x="${LIST.x0 + 82}" y="${ROW(i) + 7}" font-size="19" font-weight="900" fill="${INK}">${it.name} ${it.want}개</text>
        <text class="got" x="${LIST.x0 + 290}" y="${ROW(i) + 8}" text-anchor="middle" font-size="20" font-weight="900" fill="#2f6aa5"></text>
        <g class="judge" style="display:none">${['맞음', '부족'].map((l, j) => `<g class="jb" data-v="${l}"><rect x="${LIST.x0 + 340 + j * 80}" y="${ROW(i) - 22}" width="72" height="44" rx="8" fill="${j ? '#fde3df' : '#dff3e6'}" ${OUT}/><text x="${LIST.x0 + 376 + j * 80}" y="${ROW(i) + 7}" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}">${l}</text></g>`).join('')}</g>
        <text class="mark" x="${LIST.x0 + 420}" y="${ROW(i) + 9}" text-anchor="middle" font-size="20" font-weight="900"></text></g>`).join('')}
      <g id="opcSign"><text x="${LIST.x0 + 20}" y="${ROW(ITEMS.length) - 4}" font-size="17" font-weight="800" fill="${INK}">확인한 사람:</text>
        <rect id="opcSignBox" x="${LIST.x0 + 140}" y="${ROW(ITEMS.length) - 34}" width="200" height="46" rx="6" fill="#fff" stroke="#9aa3ab" stroke-width="3" stroke-dasharray="8 6"/>
        <text id="opcSignTxt" x="${LIST.x0 + 240}" y="${ROW(ITEMS.length) - 3}" text-anchor="middle" font-size="22" font-weight="900" fill="#2f6aa5" font-style="italic"></text></g></g>
    <g id="opcBox"><rect x="${BOX.x - BOX.w / 2}" y="${BOX.y - BOX.h / 2}" width="${BOX.w}" height="${BOX.h}" rx="6" fill="#a3773f" ${OUT}/>
      <rect x="${BOX.x - BOX.w / 2 + 16}" y="${BOX.y - BOX.h / 2 + 16}" width="${BOX.w - 32}" height="${BOX.h - 32}" fill="#8a6238"/>
      <g id="opcItems" style="display:none"></g>
      <g id="opcFlaps"><rect x="${BOX.x - BOX.w / 2}" y="${BOX.y - BOX.h / 2}" width="${BOX.w / 2}" height="${BOX.h}" fill="#c9a06a" ${OUT}/><rect x="${BOX.x}" y="${BOX.y - BOX.h / 2}" width="${BOX.w / 2}" height="${BOX.h}" fill="#c9a06a" ${OUT}/>
        <rect x="${BOX.x - 150}" y="${BOX.y - 50}" width="120" height="80" rx="4" fill="#fff" ${OUT}/><text x="${BOX.x - 90}" y="${BOX.y - 18}" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}">과학실</text><text x="${BOX.x - 90}" y="${BOX.y + 8}" text-anchor="middle" font-size="12" font-weight="800" fill="#6b7680">깨지기 쉬움</text>
        <rect x="${TAPE.x - 22}" y="${TAPE.y0}" width="44" height="${BOX.h}" fill="#e8d9a8" opacity=".95"/>
        <path id="opcCut" d="M${TAPE.x} ${TAPE.y0}V${TAPE.y0}" stroke="#5a4030" stroke-width="5"/></g></g>
    <g id="opcCutter" data-obj="cutter"><g transform="translate(0 118)"><rect x="-30" y="-110" width="60" height="150" fill="#fff" opacity=".01"/>
      <rect x="-16" y="-90" width="32" height="110" rx="8" fill="#f0a830" ${OUT}/><path d="M-10 -90L0 -118L10 -90Z" fill="#c9d1d8" ${OUT}/><rect x="-6" y="-60" width="12" height="40" rx="4" fill="#2f3a44"/></g></g>`;
  const $ = s => st.scene.querySelector(s);
  const cutter = new Piece($('#opcCutter'), CUTTER.x, CUTTER.y);

  // ---------------------------------------------------------------- 1) 테이프
  st.step(0); st.allow('cutter');
  st.hint('<em>커터칼</em>로 상자 가운데 <em>테이프</em>를 위아래로 따라 그어요 <small>조심조심, 칼날은 밖을 보게!</small>');
  st.guide('drag', CUTTER, { x: TAPE.x, y: TAPE.y0 + 40 });
  let reach = 0;
  await rub(st, cutter, {
    at: () => ({ x: TAPE.x, y: clamp(cutter.y, TAPE.y0, TAPE.y1) }),
    r: 46, need: 520,
    progress: (k) => { reach = Math.max(reach, k); $('#opcCut').setAttribute('d', `M${TAPE.x} ${TAPE.y0}V${TAPE.y0 + BOX.h * reach}`); },
    home: CUTTER,
  });
  st.stopGuide(); $('#opcCutter').removeAttribute('data-obj');
  await cutter.to({ ...CUTTER }, 260);
  sfx.ok();

  // ---------------------------------------------------------------- 2) 열기
  st.step(1); st.allow('box');
  const flaps = $('#opcFlaps'); flaps.setAttribute('data-obj', 'box');
  st.hint('<em>상자</em>를 눌러 열어요');
  st.guide('tap', BOX);
  await st.tap(flaps); st.stopGuide();
  flaps.removeAttribute('data-obj'); sfx.pour(220);
  for (let k = 0; k <= 8; k++) { flaps.setAttribute('opacity', (1 - k / 8).toFixed(2)); await sleep(25); }
  flaps.style.display = 'none';
  const itemsL = $('#opcItems'); itemsL.style.display = '';

  // ---------------------------------------------------------------- 3) 목록에 대기
  st.step(2); st.allow('item');
  st.hint('물품을 하나씩 꺼내 <em>목록의 같은 이름 줄</em>에 대 보아요');
  const rowZones = ITEMS.map((_, i) => ({ x: LIST.x0 + 160, y: ROW(i), r: 80 }));
  const pieces = order.map((idx, j) => {
    itemsL.insertAdjacentHTML('beforeend', groupSvg(`opcG${idx}`, ITEMS[idx]));
    return { idx, p: new Piece($(`#opcG${idx}`), GROUP_AT[j].x, GROUP_AT[j].y), home: GROUP_AT[j] };
  });
  st.guide('drag', pieces[0].home, rowZones[pieces[0].idx]);
  await Promise.all(pieces.map(async ({ idx, p, home }) => {
    for (;;) {
      const z = await st.drag(p, { zones: rowZones, right: idx });
      st.stopGuide();
      if (z === idx) break;
      st.addMistake(); sfx.no();
      st.toast(`<span class="hs-warn">이건 <b>${ITEMS[idx].name}</b>예요. 목록에서 <b>${ITEMS[idx].name}</b> 줄을 찾아요</span>`, 1800);
      await p.to({ ...home }, 300, ease.back);
    }
    rowZones[idx] = { ...rowZones[idx], used: true };
    p.el.removeAttribute('data-obj');
    await p.to({ x: LIST.x0 + 40, y: ROW(idx), s: 0.32 }, 200); sfx.snap();
    $(`#opcR${idx} .got`).textContent = `${ITEMS[idx].got}개`;
  }));

  // ---------------------------------------------------------------- 4) 맞음/부족
  st.step(3); st.allow('judge');
  st.hint('<em>주문 수량</em>과 <em>들어온 수</em>를 비교해서 <em>맞음</em> 또는 <em>부족</em>을 눌러요');
  let short = 0;
  await Promise.all(ITEMS.map((it, i) => new Promise((res) => {
    const row = $(`#opcR${i}`);
    row.querySelector('.judge').style.display = '';
    row.querySelectorAll('.jb').forEach((b) => {
      b.setAttribute('data-obj', 'judge');
      if ((b.dataset.v === '맞음') === (it.got >= it.want)) st.want({ el: b, slow: true }); b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (b.dataset.obj !== 'judge') return;
        const ok = (b.dataset.v === '맞음') === (it.got >= it.want);
        if (!ok) { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn"><b>${it.name}</b>: 주문 <b>${it.want}개</b>, 들어온 수 <b>${it.got}개</b>예요. 다시 비교해 봐요</span>`, 1900); return; }
        sfx.ok();
        row.querySelectorAll('.jb').forEach(x => x.removeAttribute('data-obj'));
        row.querySelector('.judge').style.display = 'none';
        const m = row.querySelector('.mark');
        if (it.got >= it.want) { m.textContent = '✔ 맞음'; m.setAttribute('fill', '#2e7d4f'); } else { short += it.want - it.got; m.textContent = `✖ ${it.want - it.got}개 부족`; m.setAttribute('fill', '#c0392b'); }
        res();
      });
    });
  })));

  // ---------------------------------------------------------------- 5) 서명
  st.step(4); st.allow('sign');
  const sb = $('#opcSignBox'); sb.setAttribute('data-obj', 'sign');
  st.hint('다 확인했어요. <em>확인한 사람</em> 칸을 눌러 서명해요 <small>부족한 물품은 과학 선생님께 알려요</small>');
  st.guide('tap', { x: LIST.x0 + 240, y: ROW(ITEMS.length) - 10 });
  await st.tap(sb); st.stopGuide();
  sb.removeAttribute('data-obj');
  $('#opcSignTxt').textContent = '행정도우미 ✍';
  sfx.great(); st.floatText(LIST.x0 + LIST.w / 2, LIST.y0 - 10, '확인 완료!');
  await sleep(1000);

  await st.result({
    head: '과학실 택배 확인 끝! 📦',
    rows: [['확인한 물품', `${ITEMS.length}가지`], ['부족한 물품', short ? `비커 ${short}개 (과학 선생님께 알리기)` : '없음'], ['서명', '확인한 사람 칸에 서명'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
