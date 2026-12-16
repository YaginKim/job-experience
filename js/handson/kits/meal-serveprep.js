// 배식대 준비: 소독제를 뿌리고 행주로 닦기 → 보온 스위치 켜기 → 음식 통을 이름표 칸에 넣기(틀리면 실수)
// → 배식 도구를 알맞은 음식 통에 놓기(주걱→밥, 국자→국, 집게→반찬). 순서를 건너뛰면 실수예요.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, rub, shuffle, score } from './common.js';
import { kitchen, binSvg, STEEL, STEEL_D } from './kitchen.js';

export const STEPS = ['소독제 뿌리고 행주로 닦기', '보온 스위치 켜기', '음식 통을 이름표 칸에 넣기', '배식 도구 놓기'];
const TOP = 520;
const WELLS = [{ k: 'rice', l: '밥', x: 700 }, { k: 'soup', l: '국', x: 920 }, { k: 'kimchi', l: '김치', x: 1140 }, { k: 'meat', l: '불고기', x: 1360 }];
const SPRAY = { x: 1500, y: 320 };
const CLOTH = { x: 1500, y: 450 };
const SWITCH = { x: 1500, y: 640 };
const TOOLS = [
  { k: 'paddle', name: '주걱', for: ['rice'], svg: '<rect x="-70" y="-7" width="110" height="14" rx="7" fill="#e8e0cc" stroke="#8a7a5a" stroke-width="3"/><ellipse cx="62" rx="30" ry="22" fill="#f4efe2" stroke="#8a7a5a" stroke-width="3"/>' },
  { k: 'ladle', name: '국자', for: ['soup'], svg: `<rect x="-70" y="-6" width="120" height="12" rx="6" fill="${STEEL_D}" ${OUT}/><circle cx="66" r="26" fill="${STEEL}" ${OUT}/>` },
  { k: 'tongs', name: '집게', for: ['kimchi', 'meat'], svg: `<path d="M-70 -8L60 -16M-70 8L60 16" stroke="#3b4a57" stroke-width="10" stroke-linecap="round"/><path d="M-70 -8Q-84 0 -70 8" stroke="#3b4a57" stroke-width="10" fill="none"/>` },
  { k: 'tongs2', name: '집게', for: ['kimchi', 'meat'], svg: `<path d="M-70 -8L60 -16M-70 8L60 16" stroke="#3b4a57" stroke-width="10" stroke-linecap="round"/><path d="M-70 -8Q-84 0 -70 8" stroke="#3b4a57" stroke-width="10" fill="none"/>` },
];
const WHY = { paddle: '<b>주걱</b>은 밥을 푸는 도구예요', ladle: '<b>국자</b>는 국을 뜨는 도구예요', tongs: '<b>집게</b>는 반찬을 집는 도구예요', tongs2: '<b>집게</b>는 반찬을 집는 도구예요' };

export async function run(task) {
  const st = openStage({ title: `🍱 ${task.name}`, sheet: '배식대 준비 순서', steps: STEPS });
  const binSpots = shuffle([{ x: 250, y: 470 }, { x: 410, y: 470 }, { x: 250, y: 610 }, { x: 410, y: 610 }]);
  st.scene.innerHTML = `
    ${kitchen()}
    <rect x="170" y="${760 - 80}" width="320" height="16" rx="6" fill="${STEEL_D}" ${OUT}/><text x="330" y="${760 - 20}" text-anchor="middle" font-size="16" font-weight="900" fill="#2f3a44">음식 운반 카트</text>
    <path d="M600 380H1440" stroke="#b9d8ea" stroke-width="10"/><path d="M600 380V${TOP}M1440 380V${TOP}" stroke="${STEEL_D}" stroke-width="8"/>
    ${WELLS.map(w => `<rect x="${w.x - 48}" y="400" width="96" height="34" rx="8" fill="#fff" ${OUT}/><text x="${w.x}" y="424" text-anchor="middle" font-size="19" font-weight="900" fill="#2f3a44">${w.l}</text>`).join('')}
    <rect x="560" y="${TOP}" width="1000" height="44" rx="6" fill="${STEEL}" ${OUT}/>
    ${WELLS.map(w => `<ellipse cx="${w.x}" cy="${TOP + 22}" rx="86" ry="16" fill="#5f6d78"/>`).join('')}
    <rect x="575" y="${TOP + 44}" width="970" height="${760 - TOP - 44}" fill="${STEEL_D}" ${OUT}/>
    <g id="spSteam" style="display:none;pointer-events:none">${WELLS.map(w => `<path d="M${w.x - 20} ${TOP + 6}q-10 -20 0 -40t0 -40M${w.x + 20} ${TOP + 6}q10 -20 0 -40t0 -40" stroke="#fff" stroke-width="6" fill="none" opacity=".8"/>`).join('')}</g>
    <g id="spDirt">${[[660, 0], [820, 8], [1010, -4], [1220, 6], [1420, 0], [760, 14], [1300, 12]].map(([x, y]) => `<ellipse cx="${x}" cy="${TOP + 14 + y}" rx="22" ry="7" fill="#b07a3a" opacity=".7"/>`).join('')}</g>
    <g id="spMist" opacity="0" style="pointer-events:none">${Array.from({ length: 24 }, (_, i) => `<circle cx="${600 + ((i * 89) % 920)}" cy="${TOP + 6 + ((i * 13) % 26)}" r="5" fill="#9fd4f0"/>`).join('')}</g>
    <g id="spSwitch" transform="translate(${SWITCH.x} ${SWITCH.y})"><rect x="-56" y="-56" width="112" height="112" rx="12" fill="#fff" ${OUT}/>
      <rect x="-20" y="-34" width="40" height="56" rx="8" fill="#5f6d78"/><rect id="spLever" x="-14" y="-28" width="28" height="24" rx="5" fill="#fff"/>
      <circle id="spLamp" cy="36" r="9" fill="#9aa3ab"/><text y="-64" text-anchor="middle" font-size="16" font-weight="900" fill="#2f3a44">보온</text></g>
    <g id="spSpray" data-obj="spray"><rect x="-50" y="-80" width="100" height="160" fill="#fff" opacity=".01"/>
      <rect x="-28" y="-20" width="56" height="90" rx="12" fill="#6fb3d9" ${OUT}/><path d="M-14 -20V-46H30V-34H6V-20Z" fill="#2f6aa5" ${OUT}/><path d="M-14 -40L-40 -10" stroke="#2f6aa5" stroke-width="8"/>
      <text y="34" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">소독제</text></g>
    <g id="spCloth"><rect x="-56" y="-30" width="112" height="60" fill="#fff" opacity=".01"/><rect x="-50" y="-24" width="100" height="44" rx="10" fill="#f0a830" ${OUT}/><path d="M-36 -12H36M-36 4H36" stroke="#fff" stroke-width="3" opacity=".6"/></g>
    <g id="spBins"></g><g id="spTools"></g>`;
  const $ = s => st.scene.querySelector(s);
  const spray = new Piece($('#spSpray'), SPRAY.x, SPRAY.y);
  const cloth = new Piece($('#spCloth'), CLOTH.x, CLOTH.y);
  const bins = WELLS.map((w, i) => {
    $('#spBins').insertAdjacentHTML('beforeend', binSvg(`spB-${w.k}`, { label: w.l, food: w.k, w: 140 }));
    return { ...w, p: new Piece($('#spBins').lastElementChild, binSpots[i].x, binSpots[i].y).set({ s: 0.9 }) };
  });
  const tools = TOOLS.map((t, i) => {
    $('#spTools').insertAdjacentHTML('beforeend', `<g id="spT-${t.k}"><rect x="-90" y="-30" width="190" height="60" fill="#fff" opacity=".01"/>${t.svg}</g>`);
    return { ...t, p: new Piece($('#spTools').lastElementChild, 680 + i * 200, 700) };
  });
  bins.forEach(b => b.p.el.setAttribute('data-obj', 'bin'));
  tools.forEach(t => t.p.el.setAttribute('data-obj', 'tool'));
  $('#spSwitch').setAttribute('data-obj', 'switch');
  $('#spCloth').setAttribute('data-obj', 'cloth');

  // ---------------------------------------------------------------- 1) 소독·닦기
  st.step(0); st.allow('spray');
  st.hint('<em>소독제</em>를 배식대 위로 가져가 뿌려요');
  st.zone('top', 1060, TOP + 10, 380, 30);
  st.guide('drag', SPRAY, { x: 1060, y: TOP - 40 });
  await st.drag(spray, { zones: [{ x: 1060, y: TOP - 60, r: 300 }] });
  st.stopGuide(); st.zone('top');
  for (let i = 0; i < 3; i++) { await spray.to({ x: 760 + i * 300, y: TOP - 90, r: -10 }, 220); sfx.steam(160); $('#spMist').setAttribute('opacity', ((i + 1) / 3).toFixed(2)); }
  await spray.to({ ...SPRAY, r: 0 }, 300);
  spray.el.removeAttribute('data-obj');
  st.allow('cloth');
  st.hint('<em>행주</em>로 배식대를 구석구석 <em>문질러</em> 닦아요');
  st.guide('drag', CLOTH, { x: 1000, y: TOP + 10 });
  const dirt = $('#spDirt'); const mist = $('#spMist');
  await rub(st, cloth, { at: () => ({ x: Math.max(620, Math.min(1500, cloth.x)), y: TOP + 14 }), r: 70, need: 1100, progress: k => { dirt.setAttribute('opacity', (1 - k).toFixed(2)); mist.setAttribute('opacity', (1 - k).toFixed(2)); } });
  st.stopGuide(); cloth.el.removeAttribute('data-obj');
  sfx.ok();

  // ---------------------------------------------------------------- 2) 보온
  st.step(1); st.allow('switch');
  st.hint('<em>보온 스위치</em>를 눌러 켜요 <small>음식이 식지 않게 해요</small>');
  st.guide('tap', SWITCH);
  await st.tap($('#spSwitch'));
  st.stopGuide(); sfx.tap();
  $('#spSwitch').removeAttribute('data-obj');
  $('#spLever').setAttribute('y', '-8'); $('#spLamp').setAttribute('fill', '#e2463a');
  $('#spSteam').style.display = '';

  // ---------------------------------------------------------------- 3) 음식 통
  st.step(2); st.allow('bin');
  st.hint('카트의 <em>음식 통</em>을 <em>이름표</em>가 같은 칸에 넣어요');
  const wellZones = WELLS.map(w => ({ x: w.x, y: TOP, r: 90 }));
  st.guide('drag', { x: bins[0].p.x, y: bins[0].p.y + 30 }, { x: WELLS[0].x, y: TOP });
  await Promise.all(bins.map(async (b, i) => {
    for (;;) {
      const z = await st.drag(b.p, { zones: wellZones, anchor: () => ({ x: b.p.x, y: b.p.y + 20 }) });
      st.stopGuide();
      if (z === i) break;
      st.addMistake(); sfx.no();
      st.toast(`<span class="hs-warn">이 칸은 <b>${WELLS[z].l}</b> 자리예요. <b>${b.l}</b> 통은 <b>${b.l}</b> 이름표 칸에!</span>`, 2000);
      await b.p.to({ ...binSpots[i], s: 0.9 }, 300, ease.back);
    }
    wellZones[i] = { ...wellZones[i], used: true };
    b.p.el.removeAttribute('data-obj');
    await b.p.to({ x: b.x, y: TOP - 6, s: 1 }, 200); sfx.clink();
  }));

  // ---------------------------------------------------------------- 4) 도구
  st.step(3); st.allow('tool');
  st.hint('<em>배식 도구</em>를 알맞은 음식 통에 놓아요 <small>주걱, 국자, 집게</small>');
  const toolZones = WELLS.map(w => ({ x: w.x, y: TOP + 10, r: 85, k: w.k }));
  st.guide('drag', { x: tools[1].p.x, y: tools[1].p.y }, { x: WELLS[1].x, y: TOP });
  await Promise.all(tools.map(async (t) => {
    let z;
    for (;;) {
      z = await st.drag(t.p, { zones: toolZones });
      st.stopGuide();
      if (t.for.includes(toolZones[z].k)) { toolZones[z].used = true; break; }
      st.addMistake(); sfx.no();
      st.toast(`<span class="hs-warn">${WHY[t.k]}. ${WELLS[z].l}에는 다른 도구가 맞아요</span>`, 2000);
      await t.p.to({ x: 680 + TOOLS.findIndex(x => x.k === t.k) * 200, y: 700, r: 0 }, 300, ease.back);
    }
    t.p.el.removeAttribute('data-obj');
    await t.p.to({ x: toolZones[z].x + 30, y: TOP - 40, r: -60 }, 200); sfx.clink();
  }));
  sfx.great(); st.floatText(1060, 330, '배식 준비 완료!');
  await sleep(1000);

  await st.result({
    head: '배식대 준비 끝! 🍱',
    rows: [['소독', '뿌리고 닦기'], ['보온', '켜짐'], ['음식 통', '밥 · 국 · 김치 · 불고기'], ['도구', '주걱 · 국자 · 집게 2개'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
