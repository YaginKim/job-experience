// 작업장 정리: 자투리를 플라스틱·금속·종이·일반 쓰레기 통에 나눠 버리기(틀리면 실수)
// → 공구를 공구판의 같은 모양 자리에 걸기 → 빗자루로 바닥 쓸기.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, rub, shuffle, score } from './common.js';
import { workshop, driverSvg } from './factory.js';

export const STEPS = ['자투리 분리수거하기', '공구를 공구판 제자리에 걸기', '빗자루로 바닥 쓸기'];
const BINS = [
  { name: '플라스틱', color: '#3f7fbf', x: 700 },
  { name: '금속', color: '#7d8892', x: 900 },
  { name: '종이', color: '#4f9a5a', x: 1100 },
  { name: '일반 쓰레기', color: '#4a4a4a', x: 1300 },
];
const BIN_Y = 560;
const SPOTS = [[600, 250], [790, 215], [980, 250], [1170, 215], [1360, 250], [1520, 215], [700, 430], [1440, 430]];
export const SCRAPS = [
  { name: '부러진 날개', bin: 0, why: '선풍기 날개는 플라스틱이에요', art: '<path d="M-44 22C-22 -40 30 -52 46 -22C22 -20 2 0 -10 32Z" fill="#8fd0f0" stroke="#3f6f8a" stroke-width="4"/><path d="M-10 32L-4 18L8 26" fill="none" stroke="#3f6f8a" stroke-width="3"/>' },
  { name: '페트병', bin: 0, why: '페트병은 플라스틱이에요. 뚜껑과 라벨도 플라스틱!', art: '<path d="M-10 -50H10V-38Q24 -30 24 -14V40Q24 48 16 48H-16Q-24 48 -24 40V-14Q-24 -30 -10 -38Z" fill="#dff3ff" stroke="#6aa9d1" stroke-width="4"/><rect x="-12" y="-58" width="24" height="12" rx="3" fill="#3f7fbf"/><rect x="-24" y="0" width="48" height="18" fill="#9fd7b0"/>' },
  { name: '휜 나사', bin: 1, why: '나사는 쇠로 만든 금속이에요', art: '<g transform="rotate(-30)"><ellipse cx="-34" rx="10" ry="18" fill="#c7ced4" stroke="#4a3b33" stroke-width="3"/><path d="M-26 0Q0 -6 10 8T40 10" fill="none" stroke="#9aa4ad" stroke-width="10" stroke-linecap="round"/><path d="M-14 -6l4 10M-2 -4l4 10M10 2l4 10M22 6l4 10" stroke="#6b7680" stroke-width="3"/></g>' },
  { name: '철사 조각', bin: 1, why: '철사는 금속이에요', art: '<path d="M-46 10Q-30 -30 -10 0T26 -6T48 -20" fill="none" stroke="#7d8892" stroke-width="7" stroke-linecap="round"/>' },
  { name: '상자 조각', bin: 2, why: '골판지 상자는 종이예요', art: '<path d="M-44 -30L40 -38L46 30L-38 36Z" fill="#d7a96d" stroke="#8a6238" stroke-width="4"/><path d="M-30 -10L34 -16M-28 10L36 4" stroke="#b9823e" stroke-width="3"/>' },
  { name: '구겨진 종이', bin: 2, why: '버리는 설명서 종이는 종이로 모아요', art: '<path d="M-36 -20L-14 -38L12 -28L36 -36L40 -6L30 18L38 36L8 40L-18 32L-40 38L-34 10Z" fill="#fbfbf7" stroke="#9aa3ab" stroke-width="4"/><path d="M-20 -14L4 0L-6 20M12 -18L18 10" stroke="#c9ced3" stroke-width="3" fill="none"/>' },
  { name: '테이프 뭉치', bin: 3, why: '테이프는 재활용이 안 돼서 일반 쓰레기예요', art: '<circle r="32" fill="#e9d3a8" stroke="#b39461" stroke-width="4"/><path d="M-24 -10Q0 -28 22 -8M-26 10Q0 -6 26 12M-14 26Q4 14 18 26" stroke="#b39461" stroke-width="3" fill="none"/>' },
  { name: '기름 걸레', bin: 3, why: '기름이 묻은 걸레는 재활용이 안 돼서 일반 쓰레기예요', art: '<path d="M-42 -24Q-10 -40 40 -26Q48 0 38 28Q0 40 -40 26Q-50 0 -42 -24Z" fill="#c8cdd1" stroke="#7d8892" stroke-width="4"/><ellipse cx="-10" cy="-4" rx="16" ry="10" fill="#4a4a4a" opacity=".55"/><ellipse cx="18" cy="12" rx="10" ry="7" fill="#4a4a4a" opacity=".5"/>' },
];
const wrench = (fill, stroke) => `<path d="M-12 -70A26 26 0 1 1 12 -70V-50H-12Z" fill="none"/><path d="M-11 -46V60Q-11 70 0 70Q11 70 11 60V-46L22 -60Q28 -82 10 -94L4 -72H-4L-10 -94Q-28 -82 -22 -60Z" fill="${fill}" stroke="${stroke}" stroke-width="4"/>`;
const scissors = (fill, stroke) => `<path d="M-6 -10L-14 -90L0 -10ZM6 -10L14 -90L0 -10Z" fill="#c7ced4" stroke="${stroke}" stroke-width="3"/><circle cx="-18" cy="22" r="20" fill="none" stroke="${fill}" stroke-width="10"/><circle cx="18" cy="22" r="20" fill="none" stroke="${fill}" stroke-width="10"/><circle cy="-8" r="5" fill="${stroke}"/>`;
const TOOLS = [
  { key: 'driver', name: '드라이버', hole: { x: 850, y: 400 }, home: { x: 600, y: 478, r: 90 } },
  { key: 'wrench', name: '렌치', hole: { x: 965, y: 310 }, home: { x: 1250, y: 420, r: 70 } },
  { key: 'scissors', name: '가위', hole: { x: 1075, y: 320 }, home: { x: 1450, y: 430, r: -60 } },
];
const DUST = { x: 1490, y: 700 };
const BROOM = { x: 1490, y: 330 };

export async function run(task) {
  const st = openStage({ title: `🧹 ${task.name}`, sheet: '정리 순서', steps: STEPS });
  const spots = shuffle(SPOTS);
  const scraps = SCRAPS.map((s, i) => ({ ...s, home: { x: spots[i][0], y: spots[i][1] } }));
  st.scene.innerHTML = `
    ${workshop()}
    <g id="clBoard" opacity="0"><rect x="780" y="150" width="380" height="300" rx="10" fill="#d9b989" ${OUT}/>
      ${Array.from({ length: 9 }, (_, r) => Array.from({ length: 11 }, (_, c) => `<circle cx="${805 + c * 33}" cy="${172 + r * 32}" r="4" fill="#a8865a"/>`).join('')).join('')}
      <text x="970" y="140" text-anchor="middle" font-size="22" font-weight="900" fill="#2f3a44">공구판</text>
      <g opacity=".5" stroke-dasharray="8 6">
        <g transform="translate(${TOOLS[0].hole.x} ${TOOLS[0].hole.y})"><rect x="-6" y="-96" width="12" height="92" fill="none" stroke="#5a4636" stroke-width="4"/><rect x="-18" y="-182" width="36" height="90" rx="12" fill="none" stroke="#5a4636" stroke-width="4"/></g>
        <g transform="translate(${TOOLS[1].hole.x} ${TOOLS[1].hole.y})">${wrench('none', '#5a4636')}</g>
        <g transform="translate(${TOOLS[2].hole.x} ${TOOLS[2].hole.y})">${scissors('#5a4636', '#5a4636').replace(/fill="#c7ced4"/g, 'fill="none"')}</g>
      </g></g>
    <g id="clDust">${[[0, 0], [24, -6], [-22, -4], [40, 4], [-40, 6], [10, -14], [-8, 8], [30, -16]].map(([x, y], i) => `<circle cx="${DUST.x + x}" cy="${DUST.y + y}" r="${7 + (i % 3) * 3}" fill="#8f8a80" opacity=".8"/>`).join('')}
      <path d="M${DUST.x - 60} ${DUST.y + 12}Q${DUST.x} ${DUST.y - 16} ${DUST.x + 60} ${DUST.y + 12}" fill="#a39d92" opacity=".6"/></g>
    ${BINS.map((b, i) => `<g transform="translate(${b.x} ${BIN_Y})"><path d="M-82 0H82L70 196H-70Z" fill="${b.color}" ${OUT}/><rect x="-90" y="-14" width="180" height="20" rx="6" fill="${b.color}" ${OUT}/>
      <rect x="-62" y="60" width="124" height="44" rx="8" fill="#fff"/><text y="${b.name.length > 4 ? 89 : 92}" text-anchor="middle" font-size="${b.name.length > 4 ? 19 : 24}" font-weight="900" fill="${b.color}">${b.name}</text></g>`).join('')}
    ${scraps.map((s, i) => `<g id="clS${i}" data-obj="scrap"><rect x="-60" y="-56" width="120" height="132" fill="#fff" opacity=".01"/>${s.art}<text y="70" text-anchor="middle" font-size="16" font-weight="900" fill="#2f3a44">${s.name}</text></g>`).join('')}
    ${driverSvg('clT-driver', 'tool')}
    <g id="clT-wrench" data-obj="tool"><rect x="-34" y="-96" width="68" height="170" rx="20" fill="#fff" opacity=".01"/>${wrench('#9aa4ad', '#4a3b33')}</g>
    <g id="clT-scissors" data-obj="tool"><rect x="-34" y="-96" width="68" height="170" rx="20" fill="#fff" opacity=".01"/>${scissors('#e2463a', '#4a3b33')}</g>
    <g id="clBroom" data-obj="broom"><rect x="-7" y="-210" width="14" height="196" rx="6" fill="#a3773f" ${OUT}/><path d="M-56 24L-38 -18H38L56 24Z" fill="#e0b84a" ${OUT}/><path d="M-40 -10V20M-20 -12V22M0 -12V22M20 -12V22M40 -10V20" stroke="#c39a2a" stroke-width="3"/>
      <text y="56" text-anchor="middle" font-size="16" font-weight="900" fill="#2f3a44">빗자루</text></g>`;
  const $ = s => st.scene.querySelector(s);
  const pieces = scraps.map((s, i) => new Piece($(`#clS${i}`), s.home.x, s.home.y));
  const tools = TOOLS.map(t => new Piece($(`#clT-${t.key}`), t.home.x, t.home.y).set({ r: t.home.r }));
  const broom = new Piece($('#clBroom'), BROOM.x, BROOM.y);
  broom.el.style.display = 'none';
  tools.forEach(p => { p.el.style.display = 'none'; });

  // ---------------------------------------------------------------- 1) 분리수거
  st.step(0); st.allow('scrap');
  st.hint('자투리를 하나씩 끌어 <em>알맞은 통</em>에 버려요<small>무엇으로 만들어졌는지 생각해 봐요</small>');
  const zones = BINS.map(b => ({ x: b.x, y: BIN_Y + 30, r: 100 }));
  st.guide('drag', scraps[0].home, zones[scraps[0].bin]);
  await Promise.all(pieces.map(async (p, i) => {
    const s = scraps[i];
    for (;;) {
      const z = await st.drag(p, { zones });
      st.stopGuide();
      if (z !== s.bin) {
        st.addMistake(); sfx.no();
        st.toast(`<span class="hs-warn"><b>${s.name}</b>은(는) <b>${BINS[s.bin].name}</b> 통이에요. ${s.why}</span>`, 2400);
        await p.to({ ...s.home, r: 0 }, 360, ease.back);
        continue;
      }
      p.el.removeAttribute('data-obj'); sfx.pick();
      await p.to({ x: BINS[z].x, y: BIN_Y - 10, s: 0.5 }, 160);
      await p.to({ y: BIN_Y + 40, s: 0.2 }, 200, ease.io);
      p.el.remove();
      return;
    }
  }));
  sfx.ok(); st.floatText(1000, 480, '분리수거 끝!');
  await sleep(500);

  // ---------------------------------------------------------------- 2) 공구
  st.step(1); st.allow('tool');
  tools.forEach(p => { p.el.style.display = ''; });
  const board = $('#clBoard');
  for (let k = 1; k <= 6; k++) { board.setAttribute('opacity', (k / 6).toFixed(2)); await sleep(40); }
  st.hint('바닥에 있는 <em>공구</em>를 공구판의 <em>같은 모양 자리</em>에 걸어요<small>다음 사람이 바로 찾을 수 있게!</small>');
  const holes = TOOLS.map(t => ({ x: t.hole.x, y: t.hole.y - (t.key === 'driver' ? 90 : 0), r: 80 }));
  const anchorOf = (i) => () => (TOOLS[i].key === 'driver' ? { x: tools[i].x + Math.sin(tools[i].r * Math.PI / 180) * 90, y: tools[i].y - Math.cos(tools[i].r * Math.PI / 180) * 90 } : { x: tools[i].x, y: tools[i].y });
  st.guide('drag', { x: TOOLS[1].home.x, y: TOOLS[1].home.y }, TOOLS[1].hole);
  await Promise.all(tools.map(async (p, i) => {
    for (;;) {
      const z = await st.drag(p, { zones: holes, anchor: anchorOf(i) });
      st.stopGuide();
      if (z !== i) { sfx.no(); st.toast('<span class="hs-warn">모양이 맞는 자리에 걸어요</span>', 1200); await p.to({ ...TOOLS[i].home }, 320, ease.back); continue; }
      holes[z].used = true;
      await p.to({ ...TOOLS[i].hole, r: 0 }, 180, ease.out);
      sfx.snap(); p.el.removeAttribute('data-obj');
      return;
    }
  }));

  // ---------------------------------------------------------------- 3) 바닥 쓸기
  st.step(2); st.allow('broom');
  broom.el.style.display = '';
  st.hint('<em>빗자루</em>로 바닥의 <em>먼지</em>를 쓸어요');
  st.zone('dust', DUST.x, DUST.y, 80, 40);
  st.guide('drag', BROOM, DUST);
  await rub(st, broom, { at: () => DUST, r: 110, need: 800, progress: k => $('#clDust').setAttribute('opacity', (1 - k).toFixed(2)) });
  st.zone('dust'); st.stopGuide();
  sfx.great(); st.sparkle(DUST.x, DUST.y); st.floatText(1000, 480, '작업장이 깨끗해졌어요!');
  await sleep(1000);

  await st.result({
    head: '작업장 정리 끝! 🧹',
    rows: [['분리수거', '플라스틱 2 · 금속 2 · 종이 2 · 일반 2'], ['제자리에 건 공구', '드라이버 · 렌치 · 가위'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
