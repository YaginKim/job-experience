// 서류 날짜순 정리: 책상에 흩어진 서류를 날짜가 빠른 것부터 바인더에 철하기(더 빠른 서류가 남았는데 철하면 실수)
// → 바인더 덮기 → 서류 캐비닛의 알맞은 서랍에 넣기. 서류 목록은 업무의 '순서 단계'(철할 순서)를 써요.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, shuffle, score } from './common.js';
import { office, desk, paperSvg, INK } from './office.js';

const FALLBACK = ['3월 2일 입학식 계획', '4월 15일 현장체험학습 안내', '5월 8일 어버이날 행사', '6월 3일 학부모 상담 주간', '7월 18일 여름방학 안내'];
const STEPS = ['날짜가 가장 빠른 서류 찾기', '날짜순으로 바인더에 철하기', '바인더 덮기', '캐비닛 서랍에 넣기'];
const BINDER = { x: 340, y: 570 };
const SPOTS = [{ x: 650, y: 400 }, { x: 830, y: 400 }, { x: 1010, y: 400 }, { x: 740, y: 610 }, { x: 920, y: 610 }, { x: 1100, y: 610 }, { x: 830, y: 820 }];
const CAB = { x: 1400, y0: 250 };
const DRAWERS = ['2024 지난 서류', '2025 학교 행사', '2025 예산 · 회계'];
const DRAWER_OK = 1;

/** "3월 2일 입학식 계획" → { date: '3월 2일', name: '입학식 계획' } */
const split = s => { const m = String(s).match(/^\s*(\d{1,2}\s*월\s*\d{1,2}\s*일|\d{1,2}[./-]\d{1,2})\s*(.*)$/); return m ? { date: m[1], name: m[2] || '' } : { date: '', name: String(s) }; };

export async function run(task) {
  const lines = (task.sequence?.steps?.length >= 2 ? task.sequence.steps : FALLBACK).slice(0, 6);
  const docs = lines.map((l, i) => ({ i, ...split(l) }));
  const st = openStage({ title: `🗂 ${task.name}`, sheet: '서류 정리 순서', steps: STEPS });
  const spots = shuffle(SPOTS.slice(0, docs.length));
  st.scene.innerHTML = `
    ${office()}
    ${desk(170, 1200, 700)}
    <g id="ofBinder" transform="translate(${BINDER.x} ${BINDER.y})"><rect x="-150" y="-170" width="300" height="340" rx="10" fill="#2f6aa5" ${OUT}/>
      <rect x="-130" y="-156" width="270" height="312" rx="4" fill="#f4f6f8"/>
      ${[-110, -30, 50, 120].map(y => `<circle cx="-112" cy="${y}" r="10" fill="none" stroke="#8e9ba6" stroke-width="6"/>`).join('')}
      <g id="ofFiled"></g>
      <g id="ofCover" style="display:none"><rect x="-150" y="-170" width="300" height="340" rx="10" fill="#2f6aa5" ${OUT}/>
        <rect x="-90" y="-60" width="180" height="70" rx="6" fill="#fff"/><text y="-30" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">2025</text><text y="-6" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">학교 행사</text></g></g>
    <text x="${BINDER.x}" y="${BINDER.y - 190}" text-anchor="middle" font-size="17" font-weight="900" fill="#6b7680" id="ofCount">바인더</text>
    <g id="ofCab"><rect x="${CAB.x - 150}" y="${CAB.y0}" width="300" height="${760 - CAB.y0}" rx="8" fill="#8e9ba6" ${OUT}/>
      ${DRAWERS.map((d, i) => `<g id="ofD${i}"><rect x="${CAB.x - 132}" y="${CAB.y0 + 20 + i * 165}" width="264" height="148" rx="6" fill="#c9d1d8" ${OUT}/>
        <rect x="${CAB.x - 90}" y="${CAB.y0 + 40 + i * 165}" width="180" height="40" rx="5" fill="#fff" ${OUT}/><text x="${CAB.x}" y="${CAB.y0 + 67 + i * 165}" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}">${d}</text>
        <rect x="${CAB.x - 40}" y="${CAB.y0 + 110 + i * 165}" width="80" height="14" rx="7" fill="#5f6d78"/></g>`).join('')}</g>
    <g id="ofDocs"></g>`;
  const $ = s => st.scene.querySelector(s);
  const pieces = docs.map((d, k) => {
    $('#ofDocs').insertAdjacentHTML('beforeend', paperSvg(`ofP${d.i}`, { w: 160, h: 190, title: d.date || d.name, lines: d.date ? [d.name.slice(0, 9), d.name.slice(9, 18)].filter(Boolean) : [], obj: 'doc', fs: 22 }));
    return new Piece($(`#ofP${d.i}`), spots[k].x, spots[k].y).set({ s: 0.9, r: (k % 2 ? 4 : -3) });
  });

  // ---------------------------------------------------------------- 1~2) 철하기
  st.step(0); st.allow('doc');
  st.hint('서류의 <em>날짜</em>를 읽고, <em>가장 빠른 날짜</em>부터 바인더에 철해요');
  st.zone('binder', BINDER.x, BINDER.y, 130, 150);
  let next = 0; let wrongs = 0;
  let finish; const done = new Promise(r => { finish = r; });
  pieces.forEach((p, k) => {
    const d = docs[k];
    const home = { x: p.x, y: p.y, s: 0.9, r: p.r };
    (async () => {
      for (;;) {
        await st.drag(p, { zones: [{ x: BINDER.x, y: BINDER.y, r: 170 }], right: () => (d.i === next ? 0 : -1), slow: true });
        if (d.i !== next) {
          st.addMistake(); wrongs += 1; sfx.no();
          const want = docs.find(x => x.i === next);
          st.toast(`<span class="hs-warn"><b>${d.date || d.name}</b>보다 날짜가 <b>더 빠른 서류</b>가 남아 있어요${want?.date ? ` (${want.date})` : ''}</span>`, 2000);
          await p.to(home, 300, ease.back);
          continue;
        }
        break;
      }
      p.el.removeAttribute('data-obj');
      st.step(1);
      $('#ofDocs').removeChild(p.el);
      $('#ofFiled').appendChild(p.el);
      p.set({ x: 14, y: -60 + next * 28, s: 0.72, r: 0 });
      sfx.clink();
      next += 1;
      $('#ofCount').textContent = `철한 서류 ${next} / ${docs.length}`;
      if (next >= docs.length) finish();
    })();
  });
  await done;
  st.zone('binder');

  // ---------------------------------------------------------------- 3) 덮기
  st.step(2); st.allow('binder');
  const binderEl = $('#ofBinder');
  binderEl.setAttribute('data-obj', 'binder');
  st.hint('다 철했어요. <em>바인더</em>를 눌러 덮어요');
  st.guide('tap', BINDER);
  await st.tap(binderEl); st.stopGuide();
  $('#ofCover').style.display = ''; sfx.snap();

  // ---------------------------------------------------------------- 4) 캐비닛
  st.step(3);
  st.hint('바인더를 서류 캐비닛의 <em>알맞은 서랍</em>에 넣어요');
  const bp = new Piece(binderEl, BINDER.x, BINDER.y);
  const dz = DRAWERS.map((_, i) => ({ x: CAB.x, y: CAB.y0 + 94 + i * 165, r: 120 }));
  st.guide('drag', BINDER, dz[DRAWER_OK]);
  for (;;) {
    const z = await st.drag(bp, { zones: dz, right: DRAWER_OK });
    st.stopGuide();
    if (z === DRAWER_OK) break;
    st.addMistake(); sfx.no();
    st.toast(`<span class="hs-warn">여기는 <b>${DRAWERS[z]}</b> 서랍이에요. 이 바인더는 <b>2025 학교 행사</b>예요</span>`, 1900);
    await bp.to({ ...BINDER }, 300, ease.back);
  }
  binderEl.removeAttribute('data-obj');
  await bp.to({ x: CAB.x, y: dz[DRAWER_OK].y, s: 0.3 }, 220);
  binderEl.style.display = 'none'; sfx.thud();
  $(`#ofD${DRAWER_OK} rect`).setAttribute('fill', '#dfe9f2');
  sfx.great(); st.sparkle(CAB.x, dz[DRAWER_OK].y);
  await sleep(900);

  await st.result({
    head: '서류 정리 끝! 🗂',
    rows: [['철한 서류', `${docs.length}장 (날짜순)`], ['순서 바로잡기', `${wrongs}번`], ['보관', '2025 학교 행사 서랍'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
