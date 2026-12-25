// 서류 묶기와 낱장 정리 (사무보조원): 1쪽 위에 2쪽을 맞춰 2장씩 묶고(3부), 묶여 있던 서류는 심을 빼서 한 장씩 비닐에 넣어요.
import { openStage, Piece, sfx, sleep, anim } from '../stage.js';
import { OUT, choose, place, score, shuffle } from './common.js';
import { office, desk, paperSvg, INK } from './office.js';

const STEPS = ['1쪽 뒤에 2쪽 맞추기', '왼쪽 위를 스테이플러로 묶기', '묶인 서류의 심 빼기', '한 장씩 비닐에 넣기'];
const MID = { x: 800, y: 430 }; const DONE = i => ({ x: 1330 + i * 16, y: 380 + i * 18 }); const COLORS = [['회의', '#eaf3fb'], ['예산', '#fdf3df'], ['행사', '#e9f6ea']];

export async function run(task) {
  const st = openStage({ title: `📎 ${task.name}`, sheet: '서류 정리 순서', steps: STEPS });
  st.scene.innerHTML = `
    ${office({ floor: 820 })}${desk(150, 1540, 640, 820)}<rect x="1200" y="250" width="290" height="350" rx="12" fill="#cfd8df" ${OUT}/><text x="1345" y="284" text-anchor="middle" font-size="21" font-weight="900" fill="${INK}" id="osBoard">다 묶은 서류</text>
    <rect x="640" y="200" width="320" height="410" rx="10" fill="#6f8f7c" ${OUT}/><text x="800" y="232" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">작업판</text><g id="osWork"></g><g id="osDone"></g><g id="osNew"></g>
    <g id="osStapler" data-obj="stapler"><rect x="-100" y="-64" width="200" height="118" fill="#fff" opacity=".01"/><path d="M-84 36H88V52H-84Z" fill="#2f3a44" ${OUT}/><path d="M-84 -2Q-86 -30 -56 -32L84 -14V14L-70 22Z" fill="#c0392b" ${OUT}/><path d="M-78 22L-78 36" stroke="#8e9ba6" stroke-width="8"/><text y="82" text-anchor="middle" font-size="20" font-weight="900" fill="${INK}">스테이플러</text></g>
    <g id="osPull" data-obj="puller"><rect x="-70" y="-60" width="140" height="112" fill="#fff" opacity=".01"/><path d="M-46 -30Q0 -54 46 -30L40 -2Q0 -20 -40 -2Z" fill="#3b4a57" ${OUT}/><path d="M-36 0L-20 34L-10 6ZM36 0L20 34L10 6Z" fill="#c9d1d8" ${OUT}/><text y="74" text-anchor="middle" font-size="20" font-weight="900" fill="${INK}">심 제거기</text></g>`;
  const $ = s => st.scene.querySelector(s); const stapler = new Piece($('#osStapler'), 380, 688); const puller = new Piece($('#osPull'), 1240, 688); const corner = { x: MID.x - 62, y: MID.y - 100 };
  const staple = (x, y) => `<g transform="translate(${x} ${y}) rotate(-35)"><rect x="-17" y="-3.5" width="34" height="7" rx="3" fill="#7d8a95" stroke="#3b4a57" stroke-width="2"/></g>`; let mixed = 0;

  for (let n = 0; n < 3; n++) { // three sets: take 2쪽, not another 1쪽
    st.step(0); $('#osWork').innerHTML = paperSvg('osA', { w: 180, h: 250, title: '안내문', tag: '1쪽', tagColor: '#2d6cb5' }); new Piece($('#osA'), MID.x, MID.y); const right = Math.random() < 0.5 ? 0 : 1; $('#osNew').innerHTML = [0, 1].map(i => paperSvg(`osN${i}`, { w: 150, h: 208, title: '안내문', tag: i === right ? '2쪽' : '1쪽', tagColor: i === right ? '#2e9e5b' : '#2d6cb5', obj: `page${i}` })).join('');
    const ps = [0, 1].map(i => new Piece($(`#osN${i}`), 270 + i * 190, 430)); st.allow('page0', 'page1'); if (n === 0) st.guide('drag', ps[right], MID);
    await choose(st, { right: ps[right], wrongs: [{ piece: ps[1 - right], msg: '1쪽이 두 장이에요. 1쪽 뒤에는 <b>2쪽</b>이 와야 해요' }], to: { ...MID }, r: 140, zone: [110, 140], hint: `<em>1쪽</em> 뒤에 <em>2쪽</em>을 맞춰 놓아요 <small>${n + 1} / 3부</small>` });
    $(`#osN${1 - right}`).remove(); $(`#osN${right}`).removeAttribute('data-obj'); await ps[right].to({ x: MID.x + 6, y: MID.y + 6, s: 1.2 }, 140); $('#osWork').insertBefore($(`#osN${right}`), $('#osWork').firstChild); sfx.snap();
    st.step(1); st.allow('stapler'); await place(st, stapler, { to: { x: corner.x + 60, y: corner.y }, r: 95, zone: [60, 44], hint: '<em>스테이플러</em>로 종이 <em>왼쪽 위</em>를 묶어요', from: { x: stapler.x, y: stapler.y } }); await stapler.to({ s: 0.94 }, 80); sfx.snap(); await stapler.to({ s: 1 }, 80); $('#osWork').insertAdjacentHTML('beforeend', staple(corner.x, corner.y)); await stapler.to({ x: 380, y: 688 }, 260);
    const d = DONE(n); const g = $('#osWork'); await anim(320, (k) => { g.setAttribute('transform', `translate(${(d.x - MID.x * 0.8) * k} ${(d.y + 50 - MID.y * 0.8) * k}) scale(${1 - 0.2 * k})`); }); $('#osDone').insertAdjacentHTML('beforeend', `<g transform="translate(${d.x} ${d.y + 50}) scale(.8)">${paperSvg('', { w: 180, h: 250, title: '안내문', tag: '1·2쪽', tagColor: '#4a5661' })}${staple(-62, -100)}</g>`); g.innerHTML = ''; g.setAttribute('transform', '');
  }

  // ---------------------------------------------------------------- 낱장 정리
  st.step(2); $('#osNew').innerHTML = ''; $('#osDone').innerHTML = ''; const order = shuffle(COLORS); $('#osWork').innerHTML = `${order.map(([t, c], i) => paperSvg(`osS${i}`, { w: 170, h: 236, title: `${t} 서류`, fill: c, obj: `sheet${i}` })).reverse().join('')}<g id="osPin">${staple(corner.x, corner.y)}</g>`; const sheets = order.map((_, i) => new Piece($(`#osS${i}`), MID.x + i * 7, MID.y + i * 6)); st.allow('puller'); await place(st, puller, { to: { x: corner.x, y: corner.y - 8 }, r: 95, zone: [52, 40], hint: '이번에는 묶여 있는 서류예요. <em>심 제거기</em>로 <em>심</em>을 빼요 <small>손으로 빼면 다칠 수 있어요</small>', from: { x: puller.x, y: puller.y } }); sfx.snap(); $('#osPin').remove(); await puller.to({ x: 1240, y: 688 }, 260);
  st.step(3); $('#osBoard').textContent = '낱장 비닐'; $('#osDone').innerHTML = COLORS.map(([t], i) => `<g><rect x="${1216 + (i % 2) * 134}" y="${300 + Math.floor(i / 2) * 150}" width="124" height="138" rx="8" fill="#e8f4fb" opacity=".85" ${OUT}/><text x="${1278 + (i % 2) * 134}" y="${426 + Math.floor(i / 2) * 150}" text-anchor="middle" font-size="19" font-weight="900" fill="${INK}">${t}</text></g>`).join(''); const zones = COLORS.map((_, i) => ({ x: 1278 + (i % 2) * 134, y: 366 + Math.floor(i / 2) * 150, r: 66 }));
  for (let i = 0; i < sheets.length; i++) {
    const p = sheets[i]; const goal = COLORS.findIndex(([t]) => t === order[i][0]); st.allow(`sheet${i}`); st.hint(`<em>${order[i][0]} 서류</em>를 <em>${order[i][0]}</em> 비닐에 한 장만 넣어요 <small>${i + 1} / 3</small>`); if (i === 0) st.guide('drag', p, zones[goal]);
    for (;;) { const z = await st.drag(p, { zones, right: goal }); st.stopGuide(); if (z === goal) break; mixed += 1; st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">여기는 <b>${COLORS[z][0]}</b> 비닐이에요. 서류의 제목을 다시 봐요</span>`, 1800); await p.to({ x: MID.x + i * 7, y: MID.y + i * 6 }, 280); } p.el.removeAttribute('data-obj'); await p.to({ ...zones[goal], s: 0.46 }, 170); sfx.snap();
  }
  sfx.great(); st.floatText(1345, 220, '한 장씩 정리 완료!'); await sleep(900);
  await st.result({ head: '서류 정리 끝! 📎', rows: [['묶은 서류', '2장씩 3부'], ['낱장으로 정리', '3장'], ['잘못 넣은 서류', `${mixed}번`], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
