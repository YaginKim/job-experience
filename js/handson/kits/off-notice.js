// 공지 게시: 지난달 급식 메뉴표의 자석 떼기 → 지난 공지를 이면지함에 넣기 → 새 메뉴표와 행사 공지를
// 이름표 자리에 붙이기(자리가 틀리면 실수) → 자석으로 네 모서리 고정하기. 순서를 건너뛰면 실수예요.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, score } from './common.js';
import { office, desk, paperSvg, INK } from './office.js';

const STEPS = ['지난 공지 자석 떼기', '지난 공지 이면지함에 넣기', '새 공지를 알맞은 자리에 붙이기', '자석으로 고정하기'];
const BOARD = { x0: 560, y0: 120, w: 860, h: 470 };
const SPOT = [{ k: 'menu', label: '이번 달 급식', x: 780, y: 375 }, { k: 'event', label: '학교 행사', x: 1200, y: 375 }];
const PW = 240; const PH = 300;
const corners = s => [{ x: s.x - PW / 2 + 24, y: s.y - PH / 2 + 22 }, { x: s.x + PW / 2 - 24, y: s.y - PH / 2 + 22 }];
const RECYCLE = { x: 330, y: 640 };
const TRAY = { x: 1500, y: 650 };
const NEW = [{ k: 'menu', title: '12월 급식 메뉴', lines: ['월 카레라이스', '화 비빔밥', '수 짜장면', '목 김치볶음밥', '금 떡국'], x: 790, y: 650 },
  { k: 'event', title: '겨울방학 안내', lines: ['방학식: 12월 31일', '개학: 2월 2일', '방과후 교실 안내', '안전 수칙 지키기'], x: 1120, y: 650 }];
const magSvg = (id, obj) => `<g id="${id}" data-obj="${obj}"><circle r="26" fill="#fff" opacity=".01"/><circle r="17" fill="#e2463a" ${OUT}/><circle cx="-5" cy="-5" r="5" fill="#fff" opacity=".6"/></g>`;

export async function run(task) {
  const st = openStage({ title: `📌 ${task.name}`, sheet: '공지 게시 순서', steps: STEPS });
  st.scene.innerHTML = `
    ${office()}
    ${desk(560, 1600, 720)}
    <rect x="${BOARD.x0}" y="${BOARD.y0}" width="${BOARD.w}" height="${BOARD.h}" rx="10" fill="#e8ebee" stroke="#8e9ba6" stroke-width="14"/>
    <text x="${BOARD.x0 + BOARD.w / 2}" y="${BOARD.y0 - 14}" text-anchor="middle" font-size="20" font-weight="900" fill="${INK}">교무 게시판</text>
    ${SPOT.map(s => `<rect x="${s.x - PW / 2 - 10}" y="${s.y - PH / 2 - 10}" width="${PW + 20}" height="${PH + 20}" rx="8" fill="none" stroke="#9aa3ab" stroke-width="4" stroke-dasharray="12 8"/>
      <rect x="${s.x - 80}" y="${s.y + PH / 2 + 16}" width="160" height="34" rx="6" fill="#3f7d4e"/><text x="${s.x}" y="${s.y + PH / 2 + 40}" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">${s.label}</text>`).join('')}
    <g transform="translate(${RECYCLE.x} ${RECYCLE.y})"><path d="M-100 -60H100L90 50H-90Z" fill="#7cc4a0" ${OUT}/><text y="6" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">이면지함</text><g id="onRec"></g></g>
    <g transform="translate(${TRAY.x} ${TRAY.y})"><rect x="-98" y="-30" width="196" height="60" rx="10" fill="#5f6d78" ${OUT}/><text y="58" text-anchor="middle" font-size="16" font-weight="900" fill="#6b7680">자석 통</text></g>
    <g id="onOld"></g><g id="onNew"></g><g id="onMags"></g>`;
  const $ = s => st.scene.querySelector(s);
  const s0 = SPOT[0];
  $('#onOld').innerHTML = paperSvg('onO', { w: PW, h: PH, title: '11월 급식 메뉴', lines: ['월 미역국', '화 제육볶음', '수 잔치국수', '목 카레', '금 떡볶이'], fill: '#f4ecd8', tag: '지난달', tagColor: '#9aa3ab' });
  const old = new Piece($('#onO'), s0.x, s0.y);
  const oldMags = corners(s0).map((c, i) => { $('#onMags').insertAdjacentHTML('beforeend', magSvg(`onOM${i}`, 'oldmag')); return new Piece($(`#onOM${i}`), c.x, c.y); });
  const news = NEW.map((n) => { $('#onNew').insertAdjacentHTML('beforeend', paperSvg(`onN-${n.k}`, { w: PW, h: PH, title: n.title, lines: n.lines, obj: 'new' })); return { ...n, p: new Piece($(`#onN-${n.k}`), n.x, n.y).set({ s: 0.5 }) }; });
  let inTray = 0;
  const trayPos = i => ({ x: TRAY.x - 69 + i * 46, y: TRAY.y });

  // ---------------------------------------------------------------- 1) 자석 떼기
  st.step(0); st.allow('oldmag');
  st.hint('<em>12월</em>인데 <em>11월 급식 메뉴</em>가 붙어 있어요. <em>자석</em>을 눌러 떼요');
  st.guide('tap', corners(s0)[0]);
  await Promise.all(oldMags.map(async (m, i) => {
    await st.tap(m.el); st.stopGuide();
    m.el.removeAttribute('data-obj');
    const t = trayPos(inTray++);
    await m.hop(t.x, t.y, 420, 80); sfx.clink();
    void i;
  }));

  // ---------------------------------------------------------------- 2) 이면지함
  st.step(1); st.allow('old');
  $('#onO').setAttribute('data-obj', 'old');
  st.hint('지난 공지를 <em>이면지함</em>에 넣어요');
  st.guide('drag', s0, RECYCLE);
  await st.drag(old, { zones: [{ ...RECYCLE, r: 140 }] });
  st.stopGuide();
  $('#onO').removeAttribute('data-obj');
  await old.to({ x: RECYCLE.x, y: RECYCLE.y - 30, s: 0.25 }, 200); $('#onO').remove(); sfx.snap();

  // ---------------------------------------------------------------- 3) 새 공지
  st.step(2); st.allow('new');
  st.hint('새 공지를 게시판의 <em>이름표 자리</em>에 맞춰 붙여요');
  const spotZones = SPOT.map(s => ({ x: s.x, y: s.y, r: 150 }));
  st.guide('drag', NEW[0], SPOT[0]);
  await Promise.all(news.map(async (n) => {
    for (;;) {
      const z = await st.drag(n.p, { zones: spotZones, right: SPOT.findIndex(q => q.k === n.k) });
      st.stopGuide();
      if (SPOT[z].k === n.k) break;
      st.addMistake(); sfx.no();
      st.toast(`<span class="hs-warn">여기는 <b>${SPOT[z].label}</b> 자리예요. <b>${n.title}</b>은(는) <b>${SPOT.find(s => s.k === n.k).label}</b> 자리에!</span>`, 2000);
      await n.p.to({ x: n.x, y: n.y, s: 0.5 }, 300, ease.back);
    }
    const s = SPOT.find(x => x.k === n.k);
    spotZones[SPOT.indexOf(s)].used = true;
    n.p.el.removeAttribute('data-obj');
    await n.p.to({ x: s.x, y: s.y, s: 1 }, 220); sfx.snap();
  }));

  // ---------------------------------------------------------------- 4) 자석
  st.step(3); st.allow('mag');
  st.hint('<em>자석</em>으로 새 공지의 <em>위쪽 모서리</em>를 고정해요 <small>공지마다 2개씩</small>');
  const spots = SPOT.flatMap(s => corners(s));
  spots.forEach((c, i) => st.zone(`m${i}`, c.x, c.y, 26, 26));
  const magZones = spots.map(c => ({ ...c, r: 60 }));
  const mags = Array.from({ length: 4 }, (_, i) => {
    if (i < 2) { const m = oldMags[i]; m.el.setAttribute('data-obj', 'mag'); return m; }
    const t = trayPos(inTray++);
    $('#onMags').insertAdjacentHTML('beforeend', magSvg(`onM${i}`, 'mag'));
    return new Piece($(`#onM${i}`), t.x, t.y);
  });
  st.guide('drag', { x: mags[0].x, y: mags[0].y }, spots[0]);
  await Promise.all(mags.map(async (m) => {
    const z = await st.drag(m, { zones: magZones });
    st.stopGuide();
    magZones[z].used = true; st.zone(`m${z}`);
    m.el.removeAttribute('data-obj');
    await m.to({ x: spots[z].x, y: spots[z].y }, 120); sfx.clink();
  }));
  sfx.great(); st.floatText(BOARD.x0 + BOARD.w / 2, BOARD.y0 + 40, '게시 완료!');
  await sleep(1000);

  await st.result({
    head: '공지 게시 끝! 📌',
    rows: [['뗀 공지', '11월 급식 메뉴 → 이면지함'], ['붙인 공지', '12월 급식 메뉴, 겨울방학 안내'], ['고정', '자석 4개'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
