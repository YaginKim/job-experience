// 재고 확인: 냉장고 문 열기 → 개수를 세어 재고표에 적기 → 기준보다 모자란 것에 '주문' 표시 → 문 닫기.
import { openStage, sfx, sleep, anim } from '../stage.js';
import { OUT, score } from './common.js';

export const STEPS = [
  '냉장고 문 열기',
  '하나씩 세어 재고표에 개수 적기',
  '기준보다 모자란 것에 \'주문\' 표시하기',
  '냉장고 문 닫기',
];
const ITEMS = [
  { key: 'milk', name: '우유', base: 6, color: '#3d7bd6' },
  { key: 'soy', name: '두유', base: 2, color: '#8bb35a' },
  { key: 'cream', name: '생크림', base: 1, color: '#e58fa8' },
  { key: 'syrup', name: '바닐라 시럽', base: 2, color: '#c9a25a' },
];
// what is really in the fridge (x, shelf bottom y)
const STOCK = [
  ['milk', 620, 300], ['milk', 690, 300], ['milk', 760, 300], ['soy', 870, 300], ['soy', 940, 300],
  ['cream', 620, 480], ['cream', 690, 480], ['syrup', 880, 480],
  ['milk', 640, 660],
];
const F = { x: 560, y: 130, w: 440, h: 620 };
const SH = { x: 1060, y: 130 };
const rowY = i => SH.y + 160 + i * 96;

const thing = (key, x, y) => {
  const it = ITEMS.find(i => i.key === key);
  if (key === 'syrup') return `<g><rect x="${x - 22}" y="${y - 120}" width="44" height="120" rx="12" fill="${it.color}" ${OUT}/><rect x="${x - 10}" y="${y - 150}" width="20" height="32" rx="4" fill="#3b3634"/><rect x="${x - 22}" y="${y - 84}" width="44" height="36" fill="#fff"/><text x="${x}" y="${y - 60}" text-anchor="middle" font-size="12" font-weight="900" fill="#7b5a3c">바닐라</text></g>`;
  return `<g><path d="M${x - 28} ${y}V${y - 96}L${x - 20} ${y - 116}H${x + 20}L${x + 28} ${y - 96}V${y}Z" fill="#fdfdfb" ${OUT}/><rect x="${x - 28}" y="${y - 76}" width="56" height="38" fill="${it.color}"/>
    <text x="${x}" y="${y - 51}" text-anchor="middle" font-size="${it.name.length > 2 ? 11 : 14}" font-weight="900" fill="#fff">${it.name}</text></g>`;
};

export async function run(task) {
  const st = openStage({ title: `📋 ${task.name}`, sheet: '재고 확인 순서', steps: STEPS });
  const real = Object.fromEntries(ITEMS.map(i => [i.key, STOCK.filter(s => s[0] === i.key).length]));
  const count = Object.fromEntries(ITEMS.map(i => [i.key, 0]));
  const tick = Object.fromEntries(ITEMS.map(i => [i.key, false]));
  st.scene.innerHTML = `
    <rect width="1600" height="900" fill="#ece6dc"/><rect y="770" width="1600" height="130" fill="#d8cdbd"/>
    <rect x="${F.x - 14}" y="${F.y - 14}" width="${F.w + 28}" height="${F.h + 28}" rx="22" fill="#dfe6ea" ${OUT}/>
    <rect x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}" rx="10" fill="#f4fbff"/>
    ${[300, 480, 660].map(y => `<rect x="${F.x}" y="${y}" width="${F.w}" height="10" fill="#cfe0ea" stroke="#b5c8d4" stroke-width="2"/>`).join('')}
    ${STOCK.map(([k, x, y]) => thing(k, x, y)).join('')}
    <g id="skDoor" data-obj="fridge"><rect x="${F.x - 14}" y="${F.y - 14}" width="${F.w + 28}" height="${F.h + 28}" rx="22" fill="#e9eef1" ${OUT}/>
      <rect x="${F.x + F.w - 50}" y="${F.y + 200}" width="18" height="200" rx="9" fill="#8d99a1" ${OUT}/>
      <text x="${F.x + F.w / 2 - 20}" y="${F.y + 120}" text-anchor="middle" font-size="26" font-weight="900" fill="#a5b1b9">냉장고</text>
      <text x="${F.x + F.w / 2 - 20}" y="${F.y + 156}" text-anchor="middle" font-size="18" font-weight="800" fill="#b8c2c9">3℃</text></g>
    <rect x="${SH.x}" y="${SH.y}" width="500" height="620" rx="18" fill="#c79d6b" ${OUT}/>
    <rect x="${SH.x + 20}" y="${SH.y + 26}" width="460" height="574" rx="8" fill="#fffdf6"/>
    <rect x="${SH.x + 200}" y="${SH.y - 12}" width="100" height="40" rx="10" fill="#8d99a1" ${OUT}/>
    <text x="${SH.x + 250}" y="${SH.y + 78}" text-anchor="middle" font-size="28" font-weight="900" fill="#3b2b22">재고표</text>
    <g font-size="17" font-weight="800" fill="#a07a58"><text x="${SH.x + 40}" y="${SH.y + 122}">품목</text><text x="${SH.x + 196}" y="${SH.y + 122}">기준</text><text x="${SH.x + 300}" y="${SH.y + 122}" text-anchor="middle">지금 개수</text><text x="${SH.x + 438}" y="${SH.y + 122}" text-anchor="middle">주문</text></g>
    ${ITEMS.map((it, i) => `<g class="skRow" data-k="${it.key}">
      <rect class="skBg" x="${SH.x + 28}" y="${rowY(i) - 42}" width="444" height="80" rx="10" fill="transparent"/>
      <text x="${SH.x + 40}" y="${rowY(i) + 6}" font-size="21" font-weight="900" fill="#3b2b22">${it.name}</text>
      <text x="${SH.x + 210}" y="${rowY(i) + 6}" text-anchor="middle" font-size="21" font-weight="800" fill="#7b6a5d">${it.base}</text>
      <g data-obj="sheet" data-act="minus" data-k="${it.key}"><circle cx="${SH.x + 252}" cy="${rowY(i)}" r="22" fill="#efe6d8" ${OUT}/><text x="${SH.x + 252}" y="${rowY(i) + 9}" text-anchor="middle" font-size="28" font-weight="900" fill="#7b5a3c">−</text></g>
      <text class="skN" x="${SH.x + 300}" y="${rowY(i) + 10}" text-anchor="middle" font-size="30" font-weight="900" fill="#2c5ea8">0</text>
      <g data-obj="sheet" data-act="plus" data-k="${it.key}"><circle cx="${SH.x + 348}" cy="${rowY(i)}" r="22" fill="#efe6d8" ${OUT}/><text x="${SH.x + 348}" y="${rowY(i) + 9}" text-anchor="middle" font-size="28" font-weight="900" fill="#7b5a3c">+</text></g>
      <g data-obj="sheet" data-act="tick" data-k="${it.key}"><rect x="${SH.x + 418}" y="${rowY(i) - 20}" width="40" height="40" rx="8" fill="#fff" ${OUT}/><path class="skV" d="M${SH.x + 426} ${rowY(i)}l9 10l17 -20" stroke="#d64b3a" stroke-width="6" fill="none" stroke-linecap="round" style="display:none"/></g>
    </g>`).join('')}
    <g id="skDone" data-obj="sheet" data-act="done"><rect x="${SH.x + 130}" y="${SH.y + 530}" width="240" height="58" rx="14" fill="#2e9b5c"/>
      <text x="${SH.x + 250}" y="${SH.y + 568}" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">다 적었어요</text></g>`;
  const $ = s => st.scene.querySelector(s);
  const draw = () => {
    for (const it of ITEMS) {
      const row = st.scene.querySelector(`.skRow[data-k="${it.key}"]`);
      row.querySelector('.skN').textContent = count[it.key];
      row.querySelector('.skV').style.display = tick[it.key] ? '' : 'none';
    }
  };
  const flash = (keys, color) => {
    for (const k of keys) {
      const bg = st.scene.querySelector(`.skRow[data-k="${k}"] .skBg`);
      bg.setAttribute('fill', color);
      setTimeout(() => bg.setAttribute('fill', 'transparent'), 1600);
    }
  };

  // ---------------------------------------------------------------- 1) 문 열기
  st.step(0); st.allow('fridge');
  st.hint('<em>냉장고 손잡이</em>를 눌러 문을 열어요');
  st.guide('tap', { x: F.x + F.w - 41, y: F.y + 300 });
  await st.tap($('#skDoor'));
  st.stopGuide(); sfx.snap();
  const door = $('#skDoor');
  await anim(380, t => door.setAttribute('transform', `translate(${F.x - 14} 0) scale(${1 - 0.9 * t} 1) translate(${-(F.x - 14)} 0)`));
  door.removeAttribute('data-obj');

  // ---------------------------------------------------------------- 2~3) 재고표
  let phase = 'count';
  st.step(1); st.allow('sheet');
  st.hint('냉장고 안을 <em>칸마다 꼼꼼히</em> 세어서 <em>+ −</em>로 재고표에 적어요<small>다 적으면 <em>다 적었어요</em>를 눌러요</small>');
  st.guide('tap', { x: SH.x + 348, y: rowY(0) });
  await new Promise((res) => {
    const onTap = async (e) => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      e.preventDefault(); st.stopGuide();
      const k = b.dataset.k; const act = b.dataset.act;
      if (act === 'plus') { count[k] = Math.min(20, count[k] + 1); sfx.tap(); }
      if (act === 'minus') { count[k] = Math.max(0, count[k] - 1); sfx.tap(); }
      if (act === 'tick') {
        if (phase === 'count') { st.toast('먼저 <em>개수</em>부터 다 적어요', 1200); return; }
        tick[k] = !tick[k]; sfx.tap();
      }
      draw();
      if (act !== 'done') return;
      if (phase === 'count') {
        const bad = ITEMS.filter(i => count[i.key] !== real[i.key]).map(i => i.key);
        if (bad.length) {
          st.addMistake(); sfx.no(); flash(bad, 'rgba(214,75,58,.18)');
          st.toast(`<span class="hs-warn">${bad.map(k => ITEMS.find(i => i.key === k).name).join(', ')} 개수가 달라요. 다시 세어 봐요</span><br><small>아래 칸에 숨어 있는 것도 있어요</small>`, 2200);
          return;
        }
        sfx.ok(); flash(ITEMS.map(i => i.key), 'rgba(46,155,92,.15)');
        phase = 'tick'; st.step(2);
        st.hint('<em>기준</em>보다 <em>모자란</em> 품목에 <em>주문</em> 칸을 체크해요<small>다 하면 <em>다 적었어요</em>를 눌러요</small>');
        return;
      }
      const wrongT = ITEMS.filter(i => tick[i.key] !== (real[i.key] < i.base)).map(i => i.key);
      if (wrongT.length) {
        st.addMistake(); sfx.no(); flash(wrongT, 'rgba(214,75,58,.18)');
        st.toast('<span class="hs-warn">주문 표시를 다시 확인해요</span><br><small>지금 개수가 기준보다 적으면 주문해요</small>', 2200);
        return;
      }
      sfx.ok(); st.scene.removeEventListener('pointerdown', onTap); res();
    };
    st.scene.addEventListener('pointerdown', onTap);
  });
  st.floatText(SH.x + 250, SH.y + 40, '재고표 완성!');

  // ---------------------------------------------------------------- 4) 문 닫기
  st.step(3);
  door.setAttribute('data-obj', 'fridge'); st.allow('fridge');
  st.hint('<em>냉장고 문</em>을 눌러 닫아요<small>문을 오래 열어 두면 우유가 상해요</small>');
  st.guide('tap', { x: F.x + 10, y: F.y + 300 });
  await st.tap(door);
  st.stopGuide();
  await anim(380, t => door.setAttribute('transform', `translate(${F.x - 14} 0) scale(${0.1 + 0.9 * t} 1) translate(${-(F.x - 14)} 0)`));
  door.removeAttribute('transform'); sfx.thud(); sfx.great();
  await sleep(500);

  const order = ITEMS.filter(i => real[i.key] < i.base).map(i => `${i.name} ${i.base - real[i.key]}개`).join(', ');
  await st.result({
    head: '재고 확인 끝! 📋',
    rows: [['주문할 것', order], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
