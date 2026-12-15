// 디저트 진열 (위에서 본 진열장): 문 열기 → 날짜 지난 것 버리기 → 새 디저트를 날짜 보고 놓기
// (먼저 들어온 것, 날짜가 빠른 것을 손님 쪽 앞줄에: 선입선출) → 문 닫기.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, choose, score, shuffle } from './common.js';

const TODAY = { m: 5, d: 15 };
export const STEPS = [
  '진열장 문 열기',
  `날짜 지난 디저트 버리기 (오늘 ${TODAY.m}월 ${TODAY.d}일)`,
  '새 디저트 놓기 (날짜가 빠른 것은 앞줄)',
  '진열장 문 닫기',
];
const KINDS = { cake: '케이크', cookie: '쿠키', muffin: '머핀' };
const COL = { cake: 720, cookie: 960, muffin: 1200 };
const ROW = { front: 310, back: 510 };
const BIN = { x: 1470, y: 712 };
const TRAY_X = 1470; const TRAY_Y = [205, 320, 435, 550];
const DOOR_Y = 640;

const icon = (kind) => ({
  cake: '<path d="M-42 30L0 -42L42 30Z" fill="#fbe7c6" stroke="#4a3b33" stroke-width="3" stroke-linejoin="round"/><path d="M-30 10L30 10" stroke="#fff" stroke-width="8"/><circle cy="-6" r="10" fill="#e2634d" stroke="#4a3b33" stroke-width="2"/>',
  cookie: '<circle r="38" fill="#d9a35b" stroke="#4a3b33" stroke-width="3"/>' + [[-14, -12], [12, -16], [0, 8], [-18, 16], [18, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#5a3a22"/>`).join(''),
  muffin: '<circle r="42" fill="#f2d8b8" stroke="#4a3b33" stroke-width="3"/><circle r="31" fill="#9b6a43"/><circle cx="-8" cy="-6" r="4" fill="#5a3a22"/><circle cx="10" cy="4" r="4" fill="#5a3a22"/>',
}[kind]);
const food = (id, f) => `<g id="${id}" data-obj="food">${icon(f.kind)}
  <rect x="-40" y="44" width="80" height="28" rx="6" fill="#fff" ${OUT}/><text y="65" text-anchor="middle" font-size="18" font-weight="900" fill="#3b2b22">~${f.m}/${f.d}</text></g>`;

export async function run(task) {
  const st = openStage({ title: `🍰 ${task.name}`, sheet: '진열 순서', steps: STEPS });
  const inCase = [
    { kind: 'cake', m: 5, d: 16, row: 'front' },
    { kind: 'cookie', m: 5, d: 14, row: 'front', old: true },
    { kind: 'muffin', m: 5, d: 17, row: 'front' },
  ];
  const fresh = shuffle([
    { kind: 'cake', m: 5, d: 18, want: 'back' },
    { kind: 'cookie', m: 5, d: 18, want: 'back' },
    { kind: 'cookie', m: 5, d: 16, want: 'front' },
    { kind: 'muffin', m: 5, d: 19, want: 'back' },
  ]);
  const slot = (k, r) => `<circle cx="${COL[k]}" cy="${ROW[r]}" r="66" fill="#fff" stroke="#d8cbb8" stroke-width="3" stroke-dasharray="10 8"/>`;
  st.scene.innerHTML = `
    <rect width="1600" height="900" fill="#efe7da"/>
    <rect x="560" y="150" width="800" height="500" rx="18" fill="#f9f6f0" stroke="#bfae96" stroke-width="10"/>
    <rect x="560" y="150" width="800" height="54" rx="14" fill="#e6dccc"/>
    <text x="960" y="186" text-anchor="middle" font-size="22" font-weight="900" fill="#7b5a3c">▲ 손님 쪽 · 앞줄</text>
    <text x="960" y="${DOOR_Y - 18}" text-anchor="middle" font-size="18" font-weight="800" fill="#a08a72">뒷줄 · 직원 쪽 ▼</text>
    ${Object.keys(COL).map(k => `${slot(k, 'front')}${slot(k, 'back')}<text x="${COL[k]}" y="${ROW.front + 116}" text-anchor="middle" font-size="18" font-weight="900" fill="#a07a58">${KINDS[k]}</text>`).join('')}
    <g id="psCase">${inCase.map((f, i) => food(`psIn${i}`, f)).join('')}</g>
    <g id="psDoor" data-obj="door"><rect x="570" y="${DOOR_Y - 6}" width="780" height="26" rx="8" fill="#cfe4ee" fill-opacity=".85" ${OUT}/>
      <rect x="930" y="${DOOR_Y - 2}" width="60" height="18" rx="6" fill="#8d99a1" ${OUT}/><text x="960" y="${DOOR_Y + 52}" text-anchor="middle" font-size="16" font-weight="800" fill="#7b5a3c">유리문</text></g>
    <rect x="${TRAY_X - 90}" y="140" width="180" height="480" rx="20" fill="#d9c3a2" ${OUT}/>
    <text x="${TRAY_X}" y="132" text-anchor="middle" font-size="18" font-weight="900" fill="#7b5a3c">새로 온 디저트</text>
    <g id="psTray">${fresh.map((f, i) => food(`psNew${i}`, f)).join('')}</g>
    <g><path d="M${BIN.x - 52} ${BIN.y - 50}H${BIN.x + 52}L${BIN.x + 42} ${BIN.y + 44}H${BIN.x - 42}Z" fill="#8d99a1" ${OUT}/>
      <rect x="${BIN.x - 60}" y="${BIN.y - 62}" width="120" height="16" rx="6" fill="#6c757d" ${OUT}/>
      <text x="${BIN.x}" y="${BIN.y + 6}" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">폐기</text></g>
    <g><rect x="1010" y="40" width="190" height="66" rx="12" fill="#fff" ${OUT}/><rect x="1010" y="40" width="190" height="22" rx="10" fill="#e2634d"/>
      <text x="1105" y="94" text-anchor="middle" font-size="22" font-weight="900" fill="#3b2b22">오늘 ${TODAY.m}월 ${TODAY.d}일</text></g>`;
  const $ = s => st.scene.querySelector(s);
  const door = new Piece($('#psDoor'), 0, 0);
  const caseP = inCase.map((f, i) => ({ f, p: new Piece($(`#psIn${i}`), COL[f.kind], ROW[f.row]) }));
  const newP = fresh.map((f, i) => ({ f, p: new Piece($(`#psNew${i}`), TRAY_X, TRAY_Y[i]) }));
  newP.forEach(n => n.p.set({ s: 0.85 }));

  // ---------------------------------------------------------------- 1) 문
  st.step(0); st.allow('door');
  st.hint('진열장 <em>유리문 손잡이</em>를 눌러 열어요');
  st.guide('tap', { x: 960, y: DOOR_Y + 6 });
  await st.tap($('#psDoor'));
  st.stopGuide(); sfx.snap();
  await door.to({ x: 380 }, 420, ease.out);

  // ---------------------------------------------------------------- 2) 버리기
  st.step(1); st.allow('food');
  const old = caseP.find(c => c.f.old);
  await choose(st, {
    right: old.p, to: { x: BIN.x, y: BIN.y - 40 }, r: 100, zone: [70, 50],
    wrongs: caseP.filter(c => !c.f.old).map(c => ({ piece: c.p, msg: `아직 괜찮아요! ~${c.f.m}/${c.f.d}까지예요 (오늘 ${TODAY.m}/${TODAY.d})` })),
    hint: `<em>날짜가 지난 디저트</em>를 찾아 <em>폐기</em> 통에 버려요<small>오늘은 ${TODAY.m}월 ${TODAY.d}일이에요</small>`,
  });
  await old.p.to({ s: 0.1, y: BIN.y }, 260); old.p.el.style.display = 'none'; sfx.thud();
  st.floatText(BIN.x, BIN.y - 110, '폐기!');

  // ---------------------------------------------------------------- 3) 새 디저트
  st.step(2);
  // 앞줄에 남은 것은 이제 움직이지 않아요
  caseP.forEach(c => c.p.el.removeAttribute('data-obj'));
  st.hint('새 디저트를 <em>같은 종류 칸</em>에 놓아요<small>날짜가 <em>빠른 것은 앞줄</em>(손님 쪽), 늦은 것은 뒷줄 — 먼저 온 것부터 팔아요</small>');
  st.guide('drag', { x: TRAY_X, y: TRAY_Y[0] }, { x: COL[fresh[0].kind], y: ROW[fresh[0].want] });
  const taken = new Set(caseP.filter(c => !c.f.old).map(c => `${c.f.kind}-${c.f.row}`));
  const zones = [];
  for (const k of Object.keys(COL)) for (const r of Object.keys(ROW)) zones.push({ x: COL[k], y: ROW[r], r: 70, k, row: r, get used() { return taken.has(`${k}-${r}`); } });
  await Promise.all(newP.map(async (n) => {
    const home = { x: n.p.x, y: n.p.y };
    for (;;) {
      const i = await st.drag(n.p, { zones });
      st.stopGuide();
      const z = zones[i];
      if (z.k === n.f.kind && z.row === n.f.want) { taken.add(`${z.k}-${z.row}`); sfx.clink(); await n.p.to({ x: z.x, y: z.y, s: 1 }, 160); n.p.el.removeAttribute('data-obj'); return; }
      st.addMistake(); sfx.no();
      let msg;
      if (z.k !== n.f.kind) msg = `${KINDS[n.f.kind]}는 ${KINDS[n.f.kind]} 칸에 놓아요`;
      else if (n.f.want === 'back') msg = `앞줄에는 날짜가 더 빠른 ${KINDS[n.f.kind]}를 놓아요. 먼저 팔아야 하니까요`;
      else msg = `이 ${KINDS[n.f.kind]}가 날짜가 더 빨라요(~${n.f.m}/${n.f.d}). 앞줄에 놓아요`;
      st.toast(`<span class="hs-warn">${msg}</span>`, 2000);
      await n.p.to(home, 320, ease.back);
    }
  }));
  sfx.ok(); st.floatText(960, 120, '진열 끝!');

  // ---------------------------------------------------------------- 4) 문 닫기
  st.step(3); st.allow('door');
  st.hint('<em>유리문</em>을 눌러 닫아요<small>문을 열어 두면 디저트가 마르고 먼지가 들어가요</small>');
  st.guide('tap', { x: 960 + 380, y: DOOR_Y + 6 });
  await st.tap($('#psDoor'));
  st.stopGuide(); await door.to({ x: 0 }, 420, ease.out); sfx.snap();
  sfx.great(); st.sparkle(960, 400); await sleep(600);

  await st.result({
    head: '디저트 진열 끝! 🍰',
    rows: [['버린 것', '날짜 지난 쿠키 1개'], ['진열 방법', '날짜가 빠른 것은 앞줄 (선입선출)'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
