// 출고 적재: 무거운 상자 드는 자세 고르기 → 무거운 상자는 팔레트 아래층, 가벼운 상자는 위층
// (가벼운 상자를 아래에 두면 실수) → 랩을 감아 고정.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, ask, say, rub, shuffle, score } from './common.js';
import { workshop, boxSvg } from './factory.js';

export const STEPS = ['무거운 상자 드는 자세 고르기', '무거운 상자를 아래층에 쌓기', '가벼운 상자를 위층에 쌓기', '랩을 감아 고정하기'];
const FLOOR = 756;
const PAL = { x: 780, top: 702 };
const SLOTS = [{ x: 685, y: PAL.top }, { x: 875, y: PAL.top }, { x: 685, y: PAL.top - 130 }, { x: 875, y: PAL.top - 130 }];
const STAGE = [{ x: 1150, y: FLOOR }, { x: 1370, y: FLOOR }, { x: 1150, y: 500 }, { x: 1370, y: 500 }];
const WRAP = { x: 1500, y: 250 };
const STACK = { x: 780, y: 590 };
const BOXES = [
  { kg: 20, heavy: true, w: 180, h: 130 },
  { kg: 18, heavy: true, w: 180, h: 130 },
  { kg: 5, heavy: false, w: 160, h: 100 },
  { kg: 3, heavy: false, w: 160, h: 100 },
];
export const POSTURE = {
  question: '"무거운 상자를 들 때는 어떻게 해야 할까요?"',
  options: [
    { text: '무릎을 굽혀 몸을 낮추고, 상자를 몸에 붙여 다리 힘으로 든다', correct: true, feedback: '맞아요! 허리 대신 다리 힘으로 들어야 허리를 다치지 않아요.' },
    { text: '다리는 편 채로 허리만 숙여서 번쩍 든다', feedback: '허리만 숙여 들면 허리를 크게 다칠 수 있어요.' },
    { text: '빨리 끝내려고 상자 두 개를 한꺼번에 든다', feedback: '겹쳐 들면 앞이 안 보이고 떨어뜨리기 쉬워요.' },
    { text: '상자를 발로 차서 밀어 옮긴다', feedback: '상자 안 제품이 망가질 수 있어요.' },
  ],
};

export async function run(task) {
  const st = openStage({ title: `🚚 ${task.name}`, sheet: '적재 순서', steps: STEPS });
  const homes = shuffle(STAGE);
  const boxes = BOXES.map((b, i) => ({ ...b, home: homes[i] }));
  st.scene.innerHTML = `
    ${workshop()}
    <g id="plCart"><rect x="1040" y="500" width="460" height="16" fill="#6b7782" ${OUT}/><path d="M1050 516V${FLOOR}M1490 516V${FLOOR}" stroke="#6b7782" stroke-width="12"/>
      <text x="1270" y="290" text-anchor="middle" font-size="22" font-weight="900" fill="#2f3a44">출고할 상자</text></g>
    <g id="plPallet">
      ${[0, 1, 2].map(i => `<rect x="${570 + i * 190}" y="${PAL.top + 20}" width="40" height="${FLOOR - PAL.top - 20}" fill="#a3773f" ${OUT}/>`).join('')}
      <rect x="565" y="${PAL.top}" width="430" height="22" rx="4" fill="#c99a62" ${OUT}/>
      <text x="${PAL.x}" y="${FLOOR + 40}" text-anchor="middle" font-size="20" font-weight="900" fill="#2f3a44">팔레트</text>
    </g>
    ${SLOTS.map((s, i) => `<rect id="plSlot${i}" x="${s.x - 90}" y="${s.y - 130}" width="180" height="130" rx="8" fill="none" stroke="#7d8892" stroke-width="4" stroke-dasharray="12 8" opacity="${i < 2 ? 0.8 : 0}"/>`).join('')}
    ${boxes.map((b, i) => boxSvg(`plBox${i}`, { w: b.w, h: b.h, label: `${b.kg}kg`, sub: b.heavy ? '무거움' : '가벼움' })).join('')}
    <g id="plWrap" opacity="0" pointer-events="none"><rect x="590" y="${PAL.top - 236}" width="380" height="240" rx="10" fill="#dff3ff" opacity=".45"/>
      ${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M590 ${PAL.top - 220 + i * 34}L970 ${PAL.top - 236 + i * 34 + 22}" stroke="#bfe3f7" stroke-width="5" opacity=".9"/>`).join('')}</g>
    <g id="plRoll" data-obj="wrap"><rect x="-26" y="-70" width="52" height="140" rx="12" fill="#e8f6ff" ${OUT}/><rect x="-10" y="-84" width="20" height="168" rx="6" fill="#9aa4ad" ${OUT}/>
      <text y="104" text-anchor="middle" font-size="17" font-weight="900" fill="#2f3a44">랩</text></g>`;
  const $ = s => st.scene.querySelector(s);
  const pieces = boxes.map((b, i) => new Piece($(`#plBox${i}`), b.home.x, b.home.y));
  const roll = new Piece($('#plRoll'), WRAP.x, WRAP.y);

  // ---------------------------------------------------------------- 1) 자세
  st.step(0); st.allow();
  st.hint('상자를 옮기기 전에 <em>안전하게 드는 자세</em>부터 알아봐요');
  await ask(st, POSTURE, { who: '반장님' });
  say(st, '');

  // ---------------------------------------------------------------- 2·3) 쌓기
  st.step(1); st.allow('box');
  st.hint('<em>무거운 상자</em>부터 팔레트 <em>아래층</em>에 놓아요<small>무릎을 굽혀, 상자를 몸에 붙여서!</small>');
  const zones = SLOTS.map((s, i) => ({ x: s.x, y: s.y, r: 95, used: i >= 2 }));
  const first = boxes.findIndex(b => b.heavy);
  st.guide('drag', { x: boxes[first].home.x, y: boxes[first].home.y - 60 }, { x: SLOTS[0].x, y: SLOTS[0].y - 60 });
  let placed = 0;
  await Promise.all(pieces.map(async (p, i) => {
    const b = boxes[i];
    for (;;) {
      const z = await st.drag(p, {
        zones,
        wrongDrop: (at) => { if (zones[0].used && zones[1].used) return false; if (SLOTS.slice(2).some(s => Math.hypot(at.x - s.x, at.y - s.y) < 95)) st.toast('<span class="hs-warn">아래층부터 채워요</span>', 1200); return false; },
      });
      st.stopGuide();
      if (z < 2 && !b.heavy) {
        st.addMistake(); sfx.no();
        st.toast(`<span class="hs-warn">가벼운 상자를 아래에 두면 위에 올린 무거운 상자에 찌그러져요. <b>무거운 상자</b>부터 아래층에!</span>`, 2400);
        await p.to({ ...b.home, r: 0 }, 360, ease.back);
        continue;
      }
      zones[z].used = true;
      await p.to({ x: SLOTS[z].x, y: SLOTS[z].y, r: 0 }, 160, ease.out);
      sfx.thud(); p.el.removeAttribute('data-obj');
      $(`#plSlot${z}`).setAttribute('opacity', '0');
      placed += 1;
      if (placed === 2) {
        zones[2].used = false; zones[3].used = false;
        $('#plSlot2').setAttribute('opacity', '.8'); $('#plSlot3').setAttribute('opacity', '.8');
        st.step(2);
        st.hint('이제 <em>가벼운 상자</em>를 <em>위층</em>에 올려요');
      }
      return;
    }
  }));
  sfx.ok();

  // ---------------------------------------------------------------- 4) 랩
  st.step(3); st.allow('wrap');
  st.hint('<em>랩</em>을 상자 더미에 대고 이리저리 움직여 <em>감아요</em><small>옮길 때 상자가 떨어지지 않게!</small>');
  st.zone('wrap', STACK.x, STACK.y, 190, 120);
  st.guide('drag', WRAP, STACK);
  await rub(st, roll, { at: () => STACK, r: 210, need: 1300, progress: k => $('#plWrap').setAttribute('opacity', k.toFixed(2)) });
  st.zone('wrap'); st.stopGuide();
  sfx.great(); st.sparkle(STACK.x, STACK.y); st.floatText(STACK.x, STACK.y - 160, '출고 준비 끝!');
  await sleep(1000);

  await st.result({
    head: '출고 적재 끝! 🚚',
    rows: [['아래층', '20kg · 18kg (무거운 상자)'], ['위층', '5kg · 3kg (가벼운 상자)'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
