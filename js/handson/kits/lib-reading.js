// 열람실 정리: 테이블에 남은 물건을 알맞은 곳으로(책 → 북트럭, 쓰레기 → 쓰레기통, 필통 → 분실물함; 틀리면 실수)
// → 행주로 얼룩 닦기 → 빠져나온 의자 밀어 넣기.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, shuffle, rub, score } from './common.js';
import { room, cartSvg, BOOK_COLORS } from './library.js';

export const STEPS = ['두고 간 물건을 알맞은 곳에 놓기', '행주로 책상 얼룩 닦기', '의자를 책상 안으로 밀어 넣기'];
const TOP = 600;
const TX0 = 640;
const TX1 = 1300;
const DEST = {
  cart: { x: 1470, y: 760, name: '북트럭', zone: { x: 1470, y: 600, r: 130 } },
  bin: { x: 250, y: 760, name: '쓰레기통', zone: { x: 250, y: 680, r: 100 } },
  lost: { x: 450, y: 760, name: '분실물함', zone: { x: 450, y: 690, r: 95 } },
};
const WHY = {
  cart: '책은 <b>북트럭</b>에 모아 두면 사서가 제자리에 다시 꽂아요',
  bin: '<b>쓰레기</b>는 쓰레기통에 버려요',
  lost: '누군가 잃어버린 물건이에요. 주인이 찾으러 올 수 있게 <b>분실물함</b>에!',
};
const ITEMS = [
  { id: 'bk1', to: 'cart', svg: c => `<rect x="-50" y="-16" width="100" height="16" rx="3" fill="${c}" ${OUT}/><rect x="-46" y="-32" width="92" height="16" rx="3" fill="${BOOK_COLORS[4]}" ${OUT}/>` },
  { id: 'bk2', to: 'cart', svg: c => `<rect x="-44" y="-62" width="88" height="62" rx="4" fill="${c}" ${OUT}/><rect x="-30" y="-50" width="60" height="18" rx="3" fill="#fff" opacity=".85"/>` },
  { id: 'cup', to: 'bin', svg: () => `<path d="M-20 -54H20L15 0H-15Z" fill="#fff" ${OUT}/><path d="M-19 -40H19" stroke="#c8553d" stroke-width="7"/>` },
  { id: 'wrap', to: 'bin', svg: () => `<path d="M-34 -6L-24 -26L-6 -20L8 -32L30 -22L34 -4L12 0L-12 -2Z" fill="#e8a33b" ${OUT}/><path d="M-14 -16L10 -18" stroke="#fff" stroke-width="4"/>` },
  { id: 'pcase', to: 'lost', svg: () => `<rect x="-48" y="-26" width="96" height="26" rx="12" fill="#7a5aa5" ${OUT}/><path d="M-40 -14H40" stroke="#f0d060" stroke-width="3"/><circle cx="42" cy="-14" r="5" fill="#f0d060"/>` },
];

export async function run(task) {
  const st = openStage({ title: `🪑 ${task.name}`, sheet: '열람실 정리 순서', steps: STEPS });
  const xs = shuffle([700, 820, 950, 1080, 1220]);
  const chairs = [{ home: 780, out: 565 }, { home: 1160, out: 1345 }];
  st.scene.innerHTML = `
    ${room()}
    <g transform="translate(${DEST.cart.x} ${DEST.cart.y})">${cartSvg('lrCart2', { w: 230 })}</g>
    <g transform="translate(${DEST.bin.x} ${DEST.bin.y})"><path d="M-60 -150H60L50 0H-50Z" fill="#5f7080" ${OUT}/><rect x="-70" y="-166" width="140" height="22" rx="6" fill="#3b4a57" ${OUT}/>
      <text y="-64" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">쓰레기통</text></g>
    <g transform="translate(${DEST.lost.x} ${DEST.lost.y})"><path d="M-80 -120H80V0H-80Z" fill="#e8a33b" ${OUT}/><rect x="-60" y="-96" width="120" height="40" rx="6" fill="#fff"/>
      <text y="-68" text-anchor="middle" font-size="20" font-weight="900" fill="#c0392b">분실물함</text></g>
    <g id="lrChairs">${chairs.map((c, i) => `<g id="lrCh${i}"><rect x="-50" y="-200" width="100" height="22" rx="8" fill="#a3773f" ${OUT}/>
      <rect x="-46" y="-110" width="92" height="20" rx="6" fill="#c48a4a" ${OUT}/><path d="M-40 -180V0M40 -180V0" stroke="#8a6238" stroke-width="10"/>
      <rect x="-60" y="-220" width="120" height="230" fill="#fff" opacity=".01"/></g>`).join('')}</g>
    <rect x="${TX0}" y="${TOP}" width="${TX1 - TX0}" height="26" rx="6" fill="#c48a4a" ${OUT}/>
    <path d="M${TX0 + 30} ${TOP + 26}V760M${TX1 - 30} ${TOP + 26}V760" stroke="#8a6238" stroke-width="18"/>
    <g id="lrSpill" opacity="1"><ellipse cx="1010" cy="${TOP + 6}" rx="62" ry="9" fill="#b05a2a" opacity=".55"/><ellipse cx="1040" cy="${TOP + 5}" rx="22" ry="5" fill="#b05a2a" opacity=".5"/></g>
    <g id="lrItems"></g>
    <g id="lrCloth" style="display:none"><rect x="-50" y="-34" width="100" height="44" rx="10" fill="#6fb3d9" ${OUT}/><path d="M-36 -24H36M-36 -10H36" stroke="#fff" stroke-width="3" opacity=".6"/></g>`;
  const $ = s => st.scene.querySelector(s);
  const layer = $('#lrItems');
  const chairP = chairs.map((c, i) => new Piece($(`#lrCh${i}`), c.out, 760).set({ r: i ? 6 : -6 }));

  // ---------------------------------------------------------------- 1) 물건 정리
  st.step(0); st.allow('item');
  st.hint('테이블에 남은 물건을 <em>북트럭</em>, <em>쓰레기통</em>, <em>분실물함</em> 중 알맞은 곳에 놓아요');
  const zones = [DEST.cart.zone, DEST.bin.zone, DEST.lost.zone];
  const keys = ['cart', 'bin', 'lost'];
  const counts = { cart: 0, bin: 0, lost: 0 };
  const pieces = ITEMS.map((it, i) => {
    layer.insertAdjacentHTML('beforeend', `<g id="lr-${it.id}" data-obj="item"><rect x="-56" y="-70" width="112" height="80" fill="#fff" opacity=".01"/>${it.svg(BOOK_COLORS[i])}</g>`);
    return new Piece(layer.lastElementChild, xs[i], TOP);
  });
  st.guide('drag', { x: pieces[0].x, y: TOP - 20 }, { x: DEST.cart.x, y: 600 });
  await Promise.all(pieces.map(async (p, i) => {
    const it = ITEMS[i];
    for (;;) {
      const z = await st.drag(p, { zones });
      st.stopGuide();
      if (keys[z] === it.to) break;
      st.addMistake(); sfx.no();
      st.toast(`<span class="hs-warn">${DEST[keys[z]].name}이 아니에요. ${WHY[it.to]}</span>`, 2400);
      await p.to({ x: xs[i], y: TOP, r: 0 }, 320, ease.back);
    }
    p.el.removeAttribute('data-obj'); sfx.snap();
    const d = DEST[it.to]; const n = counts[it.to]++;
    if (it.to === 'cart') await p.to({ x: d.x - 60 + n * 70, y: d.y - 200, s: 0.8 }, 220);
    else { await p.to({ x: d.x, y: d.y - (it.to === 'bin' ? 170 : 130), s: 0.7 }, 200); await p.to({ y: d.y - 60, s: 0.3 }, 160); p.el.remove(); }
  }));
  sfx.ok();

  // ---------------------------------------------------------------- 2) 얼룩 닦기
  st.step(1); st.allow('cloth');
  const clothEl = $('#lrCloth'); clothEl.style.display = ''; clothEl.setAttribute('data-obj', 'cloth');
  const cloth = new Piece(clothEl, 900, 470).set({ s: 0.4 });
  await cloth.to({ s: 1 }, 260, ease.back);
  st.hint('<em>행주</em>로 책상의 <em>얼룩</em>을 문질러 닦아요');
  const SP = { x: 1010, y: TOP - 4 };
  st.zone('spill', SP.x, SP.y, 80, 30);
  st.guide('drag', { x: 900, y: 460 }, SP);
  await rub(st, cloth, { at: () => SP, r: 110, need: 700, progress: k => $('#lrSpill').setAttribute('opacity', (1 - k).toFixed(2)) });
  st.zone('spill'); st.stopGuide();
  st.sparkle?.(SP.x, SP.y - 20);
  await cloth.to({ s: 0 }, 200); clothEl.remove();

  // ---------------------------------------------------------------- 3) 의자
  st.step(2); st.allow('chair');
  st.hint('빠져나온 <em>의자</em>를 책상 쪽으로 <em>밀어 넣어요</em>');
  chairP.forEach(p => p.el.setAttribute('data-obj', 'chair'));
  st.guide('drag', { x: chairs[0].out, y: 660 }, { x: chairs[0].home, y: 660 });
  await Promise.all(chairP.map(async (p, i) => {
    st.zone(`ch${i}`, chairs[i].home, 680, 60, 70);
    await st.drag(p, { zones: [{ x: chairs[i].home, y: 760, r: 70 }] });
    st.stopGuide(); st.zone(`ch${i}`);
    p.el.removeAttribute('data-obj'); sfx.thud();
    await p.to({ x: chairs[i].home, y: 760, r: 0 }, 180);
  }));
  sfx.great();
  st.floatText(970, 430, '다음 사람이 쓰기 좋아졌어요!');
  await sleep(1000);

  await st.result({
    head: '열람실 정리 끝! 🪑',
    rows: [['북트럭', `책 ${counts.cart}권`], ['쓰레기통', `${counts.bin}개`], ['분실물함', `필통 ${counts.lost}개`], ['책상·의자', '닦고 밀어 넣었어요'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
