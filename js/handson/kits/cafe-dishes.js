// 설거지: 그릇마다 개수대에 넣기 → 수세미로 문지르기 → 물을 틀어 헹구기 → 건조대에 올리기.
import { openStage, Piece, sfx, sleep, anim, lerp, ease } from '../stage.js';
import { barDefs, backdrop, OUT, rub, score, mug, mugDefs, steelPitcher } from './common.js';

export const STEPS = [
  '컵 1 씻기 (넣기 → 문지르기 → 헹구기 → 건조대)',
  '컵 2 씻기',
  '스팀 피처 씻기 (우유 자국까지 꼼꼼히)',
];
const SINK = { x: 960, y: 690 };          // 개수대 바닥 가운데
const SPOUT = { x: 960, y: 372 };
const LEVER = { x: 1124, y: 430 };
const SPONGE = { x: 1185, y: 590 };
const RACK = [{ x: 575, y: 590 }, { x: 665, y: 590 }, { x: 755, y: 590 }];
const DIRTY = [{ x: 1290, y: 598 }, { x: 1410, y: 598 }, { x: 1520, y: 598 }];

const suds = [[-30, -60], [0, -76], [26, -54], [-14, -36], [20, -24], [-36, -16], [8, -96], [34, -86]]
  .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${12 + (i % 3) * 4}" fill="#fff" stroke="#d5e3ec" stroke-width="2"/>`).join('');

export async function run(task) {
  const st = openStage({ title: `🫧 ${task.name}`, sheet: '설거지 순서', steps: STEPS });
  st.defs.innerHTML = barDefs + mugDefs;
  const dish = (id, inner, dirt) => `<g id="${id}" data-obj="dish">${inner}<g class="dirt">${dirt}</g><g class="suds" opacity="0">${suds}</g></g>`;
  const mugDirt = '<ellipse cx="-8" cy="-60" rx="30" ry="12" fill="#8a5530" opacity=".55"/><path d="M-40 -88Q-10 -80 30 -90" stroke="#6b3f26" stroke-width="7" opacity=".6" fill="none"/><circle cx="20" cy="-30" r="7" fill="#8a5530" opacity=".5"/>';
  const pitDirt = '<path d="M-36 -110Q-20 -98 -4 -110T28 -108M-38 -70Q-22 -60 -6 -72T30 -66" stroke="#fffdf4" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-30 -40Q-10 -30 20 -44" stroke="#efe6cf" stroke-width="7" fill="none" stroke-linecap="round"/>';
  st.scene.innerHTML = `${backdrop()}
    <path d="M${SINK.x - 190} 540H${SINK.x + 190}V${SINK.y + 10}Q${SINK.x + 190} ${SINK.y + 30} ${SINK.x + 170} ${SINK.y + 30}H${SINK.x - 170}Q${SINK.x - 190} ${SINK.y + 30} ${SINK.x - 190} ${SINK.y + 10}Z" fill="url(#esChromeV)" ${OUT}/>
    <path d="M${SINK.x - 170} 556H${SINK.x + 170}V${SINK.y}H${SINK.x - 170}Z" fill="#c3ccd3" opacity=".6"/>
    <ellipse cx="${SINK.x}" cy="${SINK.y + 4}" rx="18" ry="6" fill="#59626a"/>
    <path d="M1124 540V320Q1124 290 1094 290H1000Q${SPOUT.x} 290 ${SPOUT.x} 330V${SPOUT.y}" stroke="#4a3b33" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M1124 540V320Q1124 290 1094 290H1000Q${SPOUT.x} 290 ${SPOUT.x} 330V${SPOUT.y}" stroke="#d7dee3" stroke-width="22" fill="none" stroke-linecap="round"/>
    <g id="dsLever" data-obj="faucet"><rect x="${LEVER.x - 10}" y="${LEVER.y - 70}" width="20" height="70" rx="9" fill="#3b3634" ${OUT}/><circle cx="${LEVER.x}" cy="${LEVER.y}" r="16" fill="url(#esChrome)" ${OUT}/>
      <text x="${LEVER.x + 30}" y="${LEVER.y - 30}" font-size="16" font-weight="900" fill="#5f6b73">물</text></g>
    <path id="dsWater" d="" stroke="#bfe3f7" stroke-width="18" stroke-linecap="round" opacity=".85" fill="none"/>
    <g><rect x="530" y="470" width="270" height="120" rx="8" fill="none" stroke="#9aa3ab" stroke-width="6"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${548 + i * 38} 470V590" stroke="#b7bec4" stroke-width="4"/>`).join('')}
      <text x="665" y="636" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">건조대</text></g>
    <rect x="1230" y="560" width="350" height="44" rx="12" fill="#9fc3d8" opacity=".55" ${OUT}/>
    <text x="1405" y="636" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">씻을 그릇</text>
    ${dish('dsA', mug('dsAm', { obj: '', fill: '#6b3f26', level: 0.08 }), mugDirt)}
    ${dish('dsB', mug('dsBm', { obj: '', fill: '#e8dccb', level: 0.06 }), mugDirt)}
    ${dish('dsC', steelPitcher('dsCp', { obj: '' }), pitDirt)}
    <g id="dsSponge" data-obj="sponge"><rect x="-44" y="-30" width="88" height="30" rx="8" fill="#f3d36b" ${OUT}/><rect x="-44" y="-44" width="88" height="16" rx="6" fill="#3f9a5d" ${OUT}/></g>
    <text x="${SPONGE.x}" y="${SPONGE.y + 30}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">수세미</text>`;
  const $ = s => st.scene.querySelector(s);
  const items = ['dsA', 'dsB', 'dsC'].map((id, i) => ({ id, p: new Piece($(`#${id}`), DIRTY[i].x, DIRTY[i].y) }));
  const sponge = new Piece($('#dsSponge'), SPONGE.x, SPONGE.y);
  const water = $('#dsWater');

  for (const [i, it] of items.entries()) {
    const el = $(`#${it.id}`);
    st.step(i);
    // a) 개수대에 넣기
    st.allow('dish');
    st.hint(`${i === 2 ? '<em>스팀 피처</em>를' : `<em>컵 ${i + 1}</em>${i ? '를' : '을'}`} <em>개수대</em>에 넣어요`);
    st.zone('sink', SINK.x, SINK.y - 60, 120, 70);
    st.guide('drag', { x: it.p.x, y: it.p.y - 50 }, { x: SINK.x, y: SINK.y - 50 });
    // only this dish moves now
    items.forEach((o, k) => { if (k > i) o.p.el.removeAttribute('data-obj'); });
    await st.drag(it.p, { zones: [{ x: SINK.x, y: SINK.y, r: 140 }] });
    st.stopGuide(); st.zone('sink'); sfx.clink();
    await it.p.to({ x: SINK.x, y: SINK.y, r: 0 }, 180);
    el.removeAttribute('data-obj');

    // b) 문지르기
    st.allow('sponge');
    st.hint(`<em>수세미</em>로 ${i === 2 ? '<em>우유 자국</em>' : '<em>커피 자국</em>'}을 박박 문질러요`);
    st.guide('drag', SPONGE, { x: SINK.x, y: SINK.y - 60 });
    const dirt = el.querySelector('.dirt'); const sd = el.querySelector('.suds');
    await rub(st, sponge, { at: () => ({ x: SINK.x, y: SINK.y - 60 }), r: 100, need: i === 2 ? 900 : 650, home: SPONGE,
      progress: (k) => { dirt.setAttribute('opacity', (1 - k).toFixed(2)); sd.setAttribute('opacity', Math.min(1, k * 1.5).toFixed(2)); } });
    st.floatText(SINK.x, SINK.y - 170, '뽀득뽀득!');

    // c) 헹구기
    st.allow('faucet');
    st.hint('<em>수도 손잡이</em>를 눌러 물로 <em>거품을 헹궈요</em>');
    st.guide('tap', LEVER);
    await st.tap($('#dsLever'));
    st.stopGuide();
    $('#dsLever rect').setAttribute('transform', `rotate(-35 ${LEVER.x} ${LEVER.y})`);
    const snd = sfx.pour();
    await anim(1500, (k) => {
      water.setAttribute('d', `M${SPOUT.x} ${SPOUT.y + 4}L${SPOUT.x} ${lerp(SPOUT.y + 4, SINK.y - 110, Math.min(1, k * 5))}`);
      sd.setAttribute('opacity', (1 - k).toFixed(2));
    });
    snd.stop(); water.setAttribute('d', ''); $('#dsLever rect').removeAttribute('transform'); sfx.tap();
    st.floatText(SINK.x, SINK.y - 170, '깨끗!');

    // d) 건조대
    el.setAttribute('data-obj', 'dish'); st.allow('dish');
    st.hint('씻은 그릇을 <em>건조대</em>에 올려요');
    st.zone('rack', RACK[i].x, RACK[i].y - 40, 50, 50);
    st.guide('drag', { x: SINK.x, y: SINK.y - 60 }, { x: RACK[i].x, y: RACK[i].y - 60 });
    await st.drag(it.p, { zones: [{ x: RACK[i].x, y: RACK[i].y, r: 110 }] });
    st.stopGuide(); st.zone('rack'); sfx.clink();
    await it.p.to({ x: RACK[i].x, y: RACK[i].y, s: 0.7 }, 180, ease.out);
    el.removeAttribute('data-obj');
    items.forEach((o, k) => { if (k > i) o.p.el.setAttribute('data-obj', 'dish'); });
    await sleep(250);
  }
  sfx.great(); st.sparkle(665, 520);

  await st.result({
    head: '설거지 끝! 🫧',
    rows: [['씻은 그릇', '컵 2 · 스팀 피처 1'], ['순서', '넣기 → 문지르기 → 헹구기 → 건조대'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
