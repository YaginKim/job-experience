// 채소 손질: 상자의 채소를 하나씩 물 그릇에 넣고 문질러 흙 씻기(씻기 전에 칼을 만지면 실수)
// → 당근을 도마 위 점선을 따라 칼로 썰기 → 썬 당근을 바트에 담기.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, rub, score, josa } from './common.js';
import { kitchen, counter, STEEL, STEEL_D } from './kitchen.js';

export const STEPS = ['채소를 물에 넣고 문질러 씻기', '도마 위 점선을 따라 당근 썰기', '썬 당근을 바트에 담기'];
const TOP = 600;
const BASIN = { x: 760, y: 600 };
const BOARD = { x: 1110, y: 588 };
const BAT = { x: 1450, y: 600 };
const KNIFE = { x: 1110, y: 440 };
const CUTS = [-90, -30, 30, 90];
const dirt = (pts) => `<g class="dirt">${pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7a5a3a" opacity=".75"/>`).join('')}</g>`;
const VEG = {
  carrot: { name: '당근', home: { x: 330, y: 560 }, svg: () => `<rect x="-160" y="-40" width="320" height="80" fill="#fff" opacity=".01"/>
    <path d="M-150 -6Q-170 -40 -190 -30M-150 -2Q-176 0 -196 -14M-150 2Q-170 30 -186 34" stroke="#4f9a5a" stroke-width="9" stroke-linecap="round" fill="none"/>
    ${[0, 1, 2, 3, 4].map(i => `<g class="seg" data-i="${i}"><path d="M${-150 + i * 60} -26H${-90 + i * 60}V26H${-150 + i * 60}Z" fill="#f07c2a"/></g>`).join('')}
    <path class="tip" d="M150 -26Q174 -10 182 0Q174 10 150 26" fill="#f07c2a"/>
    <path d="M-150 -26H150Q174 -10 182 0Q174 10 150 26H-150Q-160 0 -150 -26Z" fill="none" ${OUT}/>
    ${dirt([[-100, -8, 9], [-20, 10, 7], [60, -6, 10], [120, 8, 6]])}` },
  potato: { name: '감자', home: { x: 250, y: 650 }, svg: () => `<ellipse rx="64" ry="48" fill="#d6b27a" ${OUT}/><circle cx="-20" cy="-10" r="4" fill="#9a7a4a"/><circle cx="18" cy="12" r="4" fill="#9a7a4a"/>
    ${dirt([[-30, 10, 12], [24, -18, 10], [6, 24, 8]])}` },
  cabbage: { name: '양배추', home: { x: 420, y: 650 }, svg: () => `<circle r="62" fill="#9fd07a" ${OUT}/><path d="M0 -60Q-30 0 0 60M0 -60Q30 0 0 60M-58 -10Q0 -30 58 -10" stroke="#6fae4f" stroke-width="5" fill="none"/>
    ${dirt([[-30, 20, 12], [26, 26, 9], [-10, -34, 8]])}` },
};

export async function run(task) {
  const st = openStage({ title: `🥕 ${task.name}`, sheet: '채소 손질 순서', steps: STEPS });
  st.scene.innerHTML = `
    ${kitchen()}
    <g transform="translate(330 760)"><rect x="-150" y="-120" width="300" height="120" rx="8" fill="#c9a06a" ${OUT}/><path d="M-150 -80H150M-150 -40H150" stroke="#a3773f" stroke-width="5"/>
      <text y="-12" text-anchor="middle" font-size="18" font-weight="900" fill="#6b4a26">흙 묻은 채소</text></g>
    ${counter(560, 1580, TOP)}
    <g transform="translate(${BASIN.x} ${BASIN.y})"><path d="M-130 -60Q-126 10 -90 10H90Q126 10 130 -60Z" fill="${STEEL}" ${OUT}/><ellipse cy="-60" rx="130" ry="24" fill="#9fd4f0" ${OUT}/>
      <text y="-90" text-anchor="middle" font-size="18" font-weight="900" fill="#2f6aa5">물 그릇</text></g>
    <g transform="translate(${BOARD.x} ${BOARD.y})"><rect x="-200" y="-14" width="400" height="26" rx="8" fill="#e0c08a" ${OUT}/>
      <text y="44" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">도마</text></g>
    <g transform="translate(${BAT.x} ${BAT.y})"><path d="M-110 -40H110L98 0H-98Z" fill="${STEEL}" ${OUT}/><text y="30" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">바트</text></g>
    <g id="mvVeg"></g>
    <g id="mvLines" style="display:none;pointer-events:none">${CUTS.map((x, i) => `<path id="mvL${i}" d="M${BOARD.x + x} ${BOARD.y - 64}V${BOARD.y - 8}" stroke="#2f6aa5" stroke-width="4" stroke-dasharray="8 6"/>`).join('')}</g>
    <g id="mvKnife" data-obj="knife"><rect x="-40" y="-190" width="80" height="200" fill="#fff" opacity=".01"/>
      <path d="M-4 0L-16 -10V-110H14V-6Z" fill="#dfe5ea" ${OUT}/><rect x="-14" y="-186" width="28" height="80" rx="8" fill="#2f3a44" ${OUT}/></g>`;
  const $ = s => st.scene.querySelector(s);
  const layer = $('#mvVeg');
  const veg = Object.entries(VEG).map(([k, v]) => {
    layer.insertAdjacentHTML('beforeend', `<g id="mv-${k}" data-obj="veg">${v.svg()}</g>`);
    return { k, ...v, p: new Piece(layer.lastElementChild, v.home.x, v.home.y).set({ s: k === 'carrot' ? 0.55 : 0.8 }) };
  });
  const knife = new Piece($('#mvKnife'), 1500, 420).set({ r: 0 });

  // ---------------------------------------------------------------- 1) 씻기
  st.step(0); st.allow('veg');
  st.hint('<em>채소</em>를 하나씩 <em>물 그릇</em>에 넣고, 흙이 없어질 때까지 <em>문질러</em> 씻어요');
  st.guide('drag', veg[1].home, { x: BASIN.x, y: BASIN.y - 60 });
  let busy = false;
  const spots = { potato: { x: BAT.x - 50, y: BAT.y - 60 }, cabbage: { x: BAT.x + 50, y: BAT.y - 66 }, carrot: { x: BOARD.x, y: BOARD.y - 40 } };
  await Promise.all(veg.map(async (v) => {
    await st.drag(v.p, { zones: [{ x: BASIN.x, y: BASIN.y - 60, r: 130 }], cancel: () => busy });
    busy = true; st.stopGuide();
    await v.p.to({ x: BASIN.x, y: BASIN.y - 64 }, 160); sfx.pour(500);
    st.hint(`<em>${v.name}</em>${josa(v.name, '을/를')} 물속에서 <em>문질러</em> 흙을 씻어요`);
    const d = v.p.el.querySelector('.dirt');
    await rub(st, v.p, { at: () => ({ x: BASIN.x, y: BASIN.y - 64 }), r: 120, need: 380, keepOn: true, progress: k => d.setAttribute('opacity', (1 - k).toFixed(2)) });
    d.remove(); sfx.ok();
    v.p.el.removeAttribute('data-obj');
    await v.p.to({ ...spots[v.k], r: 0, s: v.k === 'carrot' ? 1 : 0.6 }, 320, ease.out);
    busy = false;
    st.hint('<em>채소</em>를 하나씩 <em>물 그릇</em>에 넣고, 흙이 없어질 때까지 <em>문질러</em> 씻어요');
  }));

  // ---------------------------------------------------------------- 2) 썰기
  st.step(1); st.allow('knife');
  $('#mvLines').style.display = '';
  const carrot = veg.find(v => v.k === 'carrot');
  await knife.to({ ...KNIFE }, 300, ease.out);
  st.hint('<em>칼</em>의 손잡이를 잡고 <em>점선</em>에 대고 위아래로 썰어요 <small>당근을 누르는 손은 고양이 손!</small>');
  const segs = [...carrot.p.el.querySelectorAll('.seg')];
  for (let i = 0; i < CUTS.length; i++) {
    const at = { x: BOARD.x + CUTS[i], y: BOARD.y - 20 };
    st.zone('cut', at.x, at.y - 20, 30, 40);
    if (i === 0) st.guide('drag', KNIFE, at);
    await rub(st, knife, { at: () => at, r: 48, need: 160, home: { ...KNIFE } });
    st.stopGuide(); st.zone('cut');
    $(`#mvL${i}`).remove(); sfx.snap();
    segs.slice(i + 1).forEach(s => s.setAttribute('transform', `translate(${(i + 1) * 9} 0)`));
    carrot.p.el.querySelector('.tip').setAttribute('transform', `translate(${(i + 1) * 9} 0)`);
  }
  carrot.p.el.querySelector('path[fill="none"]')?.remove();
  knife.el.removeAttribute('data-obj');
  await knife.to({ x: 1500, y: 420 }, 260);

  // ---------------------------------------------------------------- 3) 바트
  st.step(2); st.allow('carrot');
  carrot.p.el.setAttribute('data-obj', 'carrot');
  st.hint('썬 <em>당근</em>을 <em>바트</em>에 담아요');
  st.zone('bat', BAT.x, BAT.y - 40, 100, 40);
  st.guide('drag', { x: BOARD.x, y: BOARD.y - 40 }, { x: BAT.x, y: BAT.y - 40 });
  await st.drag(carrot.p, { zones: [{ x: BAT.x, y: BAT.y - 40, r: 140 }] });
  st.stopGuide(); st.zone('bat');
  carrot.p.el.removeAttribute('data-obj');
  await carrot.p.to({ x: BAT.x, y: BAT.y - 30, s: 0.55 }, 200); sfx.snap();
  sfx.great(); st.floatText(BAT.x, BAT.y - 160, '손질 끝!');
  await sleep(1000);

  await st.result({
    head: '채소 손질 끝! 🥕',
    rows: [['씻은 채소', '당근, 감자, 양배추'], ['썬 채소', `당근 ${CUTS.length + 1}토막`], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
