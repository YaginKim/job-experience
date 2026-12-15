// 테이블 정리 (위에서 본 테이블): 컵·접시·휴지를 쟁반에 → 행주로 얼룩과 부스러기 닦기 → 의자 밀어 넣기.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, rub, score } from './common.js';

export const STEPS = [
  '컵·접시·휴지를 쟁반에 담기',
  '행주로 커피 얼룩 닦기',
  '행주로 부스러기 닦기',
  '의자 밀어 넣기',
];
const T = { x: 960, y: 420, r: 250 };
const TRAY = { x: 1440, y: 230 };
const TOWEL = { x: 1440, y: 620 };
const STAIN = { x: 880, y: 440 };
const CRUMB = { x: 1070, y: 510 };
const CHAIRS = [{ from: { x: 610, y: 400 }, to: { x: 700, y: 410 }, rot: -90 }, { from: { x: 1300, y: 460 }, to: { x: 1215, y: 440 }, rot: 90 }];

const chair = id => `<g id="${id}" data-obj="chair"><rect x="-58" y="-58" width="116" height="116" rx="26" fill="#8c6545" ${OUT}/><rect x="-46" y="-46" width="92" height="92" rx="20" fill="#a37a56"/>
  <rect x="-62" y="-74" width="124" height="22" rx="10" fill="#6b4c36" ${OUT}/></g>`;

export async function run(task) {
  const st = openStage({ title: `🧽 ${task.name}`, sheet: '테이블 정리 순서', steps: STEPS });
  const items = [
    { id: 'tbCup1', x: 860, y: 330, svg: '<circle r="44" fill="#fbfaf7" stroke="#4a3b33" stroke-width="3"/><circle r="34" fill="#6b3f26"/><rect x="40" y="-10" width="30" height="20" rx="9" fill="#fbfaf7" stroke="#4a3b33" stroke-width="3"/>' },
    { id: 'tbCup2', x: 1080, y: 320, svg: '<circle r="44" fill="#fbfaf7" stroke="#4a3b33" stroke-width="3"/><circle r="34" fill="#e8dccb"/><rect x="40" y="-10" width="30" height="20" rx="9" fill="#fbfaf7" stroke="#4a3b33" stroke-width="3"/>' },
    { id: 'tbPlate', x: 970, y: 560, svg: '<circle r="62" fill="#fff" stroke="#4a3b33" stroke-width="3"/><circle r="44" fill="none" stroke="#e5ddd2" stroke-width="3"/><path d="M-24 6l10 -6l6 10zM10 -14l8 4l-6 6z" fill="#d9a35b"/><path d="M-30 30L30 -30" stroke="#b9c4cc" stroke-width="7" stroke-linecap="round"/>' },
    { id: 'tbTissue', x: 800, y: 540, svg: '<path d="M-30 -20Q-10 -40 10 -26Q36 -30 30 0Q40 24 10 26Q-16 40 -30 18Q-44 0 -30 -20Z" fill="#fff" stroke="#9aa3ab" stroke-width="3"/><path d="M-14 -8Q0 4 12 -10M-10 12Q4 2 16 14" stroke="#c9ced3" stroke-width="3" fill="none"/>' },
  ];
  st.scene.innerHTML = `
    <rect width="1600" height="900" fill="#e9e1d4"/>
    <path d="M0 0H1600V900H0Z" fill="none"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<path d="M0 ${i * 110 + 40}H1600" stroke="#ddd3c3" stroke-width="3"/>`).join('')}
    ${CHAIRS.map((c, i) => chair(`tbChair${i}`)).join('')}
    <circle cx="${T.x}" cy="${T.y}" r="${T.r}" fill="#d9bd94" ${OUT}/><circle cx="${T.x}" cy="${T.y}" r="${T.r - 18}" fill="none" stroke="#cdae82" stroke-width="4"/>
    <text x="${T.x}" y="${T.y - T.r + 44}" text-anchor="middle" font-size="22" font-weight="900" fill="#b89668">2</text>
    <g id="tbStain"><ellipse cx="${STAIN.x}" cy="${STAIN.y}" rx="52" ry="38" fill="#8a5530" opacity=".55"/><circle cx="${STAIN.x + 40}" cy="${STAIN.y - 34}" r="9" fill="#8a5530" opacity=".5"/></g>
    <g id="tbCrumb">${[[0, 0], [22, 14], [-18, 18], [30, -12], [-26, -10], [8, 30], [-6, -24]].map(([x, y]) => `<circle cx="${CRUMB.x + x}" cy="${CRUMB.y + y}" r="${5 + (x * x) % 3}" fill="#c98f4a"/>`).join('')}</g>
    ${items.map(it => `<g id="${it.id}" data-obj="dish">${it.svg}</g>`).join('')}
    <g id="tbTray"><rect x="${TRAY.x - 130}" y="${TRAY.y - 100}" width="260" height="200" rx="26" fill="#6b4c36" ${OUT}/><rect x="${TRAY.x - 116}" y="${TRAY.y - 86}" width="232" height="172" rx="20" fill="#82604a"/>
      <text x="${TRAY.x}" y="${TRAY.y + 136}" text-anchor="middle" font-size="18" font-weight="900" fill="#7b5a3c">쟁반</text></g>
    <g id="tbTowel" data-obj="towel"><rect x="-64" y="-40" width="128" height="80" rx="16" fill="#9cc7e6" ${OUT}/><path d="M-52 -16H52M-52 0H52M-52 16H52" stroke="#7aaed4" stroke-width="4"/></g>
    <text x="${TOWEL.x}" y="${TOWEL.y + 74}" text-anchor="middle" font-size="16" font-weight="800" fill="#4b6d86">행주</text>`;
  const $ = s => st.scene.querySelector(s);
  // dishes above the tray in the drawing order
  const tray = $('#tbTray'); tray.parentNode.insertBefore(tray, $(`#${items[0].id}`));
  const pieces = items.map(it => new Piece($(`#${it.id}`), it.x, it.y));
  const towel = new Piece($('#tbTowel'), TOWEL.x, TOWEL.y);
  const chairs = CHAIRS.map((c, i) => new Piece($(`#tbChair${i}`), c.from.x, c.from.y).set({ r: c.rot }));

  // ---------------------------------------------------------------- 1) 쟁반
  st.step(0); st.allow('dish');
  st.hint('<em>컵·접시·휴지</em>를 하나씩 <em>쟁반</em>에 담아요');
  st.zone('tray', TRAY.x, TRAY.y, 120, 90);
  st.guide('drag', { x: items[0].x, y: items[0].y }, TRAY);
  const spots = [{ x: -60, y: -40 }, { x: 50, y: -40 }, { x: -40, y: 40 }, { x: 60, y: 46 }];
  let n = 0;
  await Promise.all(pieces.map(async (p) => {
    await st.drag(p, { zones: [{ x: TRAY.x, y: TRAY.y, r: 150 }] });
    st.stopGuide(); const s = spots[n++]; sfx.clink();
    await p.to({ x: TRAY.x + s.x, y: TRAY.y + s.y, s: 0.75 }, 180);
    p.el.removeAttribute('data-obj');
  }));
  st.zone('tray'); sfx.ok();

  // ---------------------------------------------------------------- 2) 얼룩
  st.step(1); st.allow('towel');
  st.hint('<em>행주</em>로 <em>커피 얼룩</em>을 박박 문질러 닦아요');
  st.zone('spot', STAIN.x, STAIN.y, 70, 54); st.guide('drag', TOWEL, STAIN);
  await rub(st, towel, { at: () => STAIN, r: 90, need: 700, progress: k => $('#tbStain').setAttribute('opacity', (1 - k).toFixed(2)) });
  st.zone('spot'); st.sparkle(STAIN.x, STAIN.y); st.floatText(STAIN.x, STAIN.y - 70, '깨끗!');
  await sleep(400);

  // ---------------------------------------------------------------- 3) 부스러기
  st.step(2); st.allow('towel');
  st.hint('<em>부스러기</em>도 행주로 닦아요');
  st.zone('spot', CRUMB.x, CRUMB.y, 64, 54); st.guide('drag', TOWEL, CRUMB);
  await rub(st, towel, { at: () => CRUMB, r: 90, need: 500, progress: k => $('#tbCrumb').setAttribute('opacity', (1 - k).toFixed(2)) });
  st.zone('spot'); st.sparkle(CRUMB.x, CRUMB.y); st.floatText(CRUMB.x, CRUMB.y - 70, '반짝!');
  await sleep(400);

  // ---------------------------------------------------------------- 4) 의자
  st.step(3); st.allow('chair');
  st.hint('빠져 있는 <em>의자</em>를 테이블 쪽으로 <em>밀어 넣어요</em>');
  CHAIRS.forEach((c, i) => st.zone(`ch${i}`, c.to.x, c.to.y, 66, 66));
  st.guide('drag', CHAIRS[0].from, CHAIRS[0].to);
  await Promise.all(chairs.map(async (p, i) => {
    await st.drag(p, { zones: [{ x: CHAIRS[i].to.x, y: CHAIRS[i].to.y, r: 80 }] });
    st.stopGuide(); st.zone(`ch${i}`); sfx.thud();
    await p.to({ ...CHAIRS[i].to, r: CHAIRS[i].rot }, 180, ease.out);
    p.el.removeAttribute('data-obj');
  }));
  sfx.great(); st.sparkle(T.x, T.y); st.floatText(T.x, T.y - 40, '다음 손님 맞을 준비 끝!');
  await sleep(900);

  await st.result({
    head: '2번 테이블 정리 끝! 🧽',
    rows: [['치운 것', '컵 2 · 접시 1 · 휴지 1'], ['닦은 곳', '커피 얼룩, 부스러기'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
