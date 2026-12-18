// 반납 도서 처리: 반납함의 책을 하나씩 스캐너에 대고(삑) → 상태를 살펴
// 깨끗한 책은 북트럭, 찢어지거나 젖은 책은 수선함으로(틀리면 실수) → 빈 반납함 확인.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, shuffle, score } from './common.js';
import { room, coverSvg, cartSvg, scannerSvg, BOOK_COLORS } from './library.js';

export const STEPS = ['책을 스캐너에 대기 (삑!)', '책 상태를 살펴 북트럭 또는 수선함에 놓기', '반납함이 비었는지 확인하기'];
const DESK = 620;
const BOX = { x: 640, y: DESK };
const SCAN = { x: 900, y: 606 };
const LOOK = { x: 900, y: 488 };
const REPAIR = { x: 1185, y: DESK };
const CART = { x: 1450, y: 760 };
const TITLES = ['공룡 대백과', '과학 실험 100', '우리 동네 지도', '동시 모음', '세계 음식 여행', '바다 생물 도감'];

export async function run(task) {
  const st = openStage({ title: `📥 ${task.name}`, sheet: '반납 처리 순서', steps: STEPS });
  const titles = shuffle(TITLES).slice(0, 5);
  const bad = shuffle([0, 1, 2, 3, 4]).slice(0, 2);
  const kinds = shuffle(['tear', 'wet']);
  const books = titles.map((t, i) => ({ title: t, color: BOOK_COLORS[i % BOOK_COLORS.length], damage: bad.includes(i) ? kinds[bad.indexOf(i)] : null }));
  st.scene.innerHTML = `
    ${room()}
    <g transform="translate(${CART.x} ${CART.y})">${cartSvg('lrCart', { w: 280 })}</g>
    <rect x="530" y="${DESK}" width="880" height="24" rx="6" fill="#a3773f" ${OUT}/><rect x="545" y="${DESK + 24}" width="850" height="${760 - DESK - 24}" fill="#8a6238" ${OUT}/>
    <g id="lrMon"><rect x="770" y="280" width="260" height="160" rx="12" fill="#2f3a44" ${OUT}/><rect x="784" y="294" width="232" height="120" rx="6" fill="#dff3ff"/>
      <text x="900" y="330" text-anchor="middle" font-size="18" font-weight="900" fill="#2f6aa5">반납 처리</text>
      <text id="lrMonT" x="900" y="366" text-anchor="middle" font-size="17" font-weight="800" fill="#2f3a44">책을 스캐너에 대 주세요</text>
      <text id="lrMonC" x="900" y="396" text-anchor="middle" font-size="15" font-weight="800" fill="#6b7680"></text>
      <rect x="880" y="440" width="40" height="30" fill="#2f3a44"/></g>
    <g transform="translate(${SCAN.x} ${SCAN.y})">${scannerSvg('lrScan')}</g>
    <g id="lrRepair" transform="translate(${REPAIR.x} ${REPAIR.y})"><path d="M-90 -110H90V0H-90Z" fill="#e8a33b" ${OUT}/><rect x="-60" y="-80" width="120" height="40" rx="6" fill="#fff"/>
      <text y="-52" text-anchor="middle" font-size="22" font-weight="900" fill="#c0392b">수선함</text><text y="-14" text-anchor="middle" font-size="13" font-weight="800" fill="#6b4a26">찢어짐 · 젖음 · 낙서</text></g>
    <g id="lrBox" transform="translate(${BOX.x} ${BOX.y})"><rect x="-100" y="-150" width="200" height="150" rx="8" fill="#3f7fbf" ${OUT}/>
      <rect x="-70" y="-136" width="140" height="18" rx="6" fill="#1f4e7a"/><text y="-80" text-anchor="middle" font-size="24" font-weight="900" fill="#fff">반납함</text>
      <text id="lrLeft" y="-46" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">남은 책 5권</text></g>
    <g id="lrBooks"></g>`;
  const $ = s => st.scene.querySelector(s);
  const layer = $('#lrBooks');
  const win = $('#lrScan .scan-win');
  let cartN = 0; let repairN = 0;

  for (let i = 0; i < books.length; i++) {
    const b = books[i];
    layer.insertAdjacentHTML('beforeend', coverSvg(`lrB${i}`, { title: b.title, color: b.color, damage: b.damage }));
    const p = new Piece(layer.lastElementChild, BOX.x, BOX.y - 150).set({ s: 0.2 });
    await p.to({ y: BOX.y - 230, s: 0.75 }, 300, ease.back);
    $('#lrLeft').textContent = `남은 책 ${books.length - i - 1}권`;

    // ------------------------------------------------ scan
    st.step(0); st.allow('book');
    st.hint(`반납함에서 나온 <em>책</em>을 <em>스캐너</em>에 대요 <small>${i + 1} / ${books.length}권</small>`);
    st.zone('scan', SCAN.x, SCAN.y - 40, 80, 50);
    if (i === 0) st.guide('drag', { x: BOX.x, y: BOX.y - 230 }, { x: SCAN.x, y: SCAN.y - 50 });
    await st.drag(p, { zones: [{ x: SCAN.x, y: SCAN.y - 50, r: 110 }] });
    st.stopGuide(); st.zone('scan');
    await p.to({ x: SCAN.x, y: SCAN.y - 50, r: 0 }, 140);
    win.setAttribute('fill', '#3cb371'); sfx.chirp(); setTimeout(() => sfx.chirp(), 90);
    $('#lrMonT').textContent = `「${b.title}」 반납 완료 ✔`; $('#lrMonC').textContent = `${new Date().getMonth() + 1}월 ${new Date().getDate()}일 반납`;
    await sleep(350); win.setAttribute('fill', '#e2463a');
    await p.to({ ...LOOK, s: 1.15 }, 300, ease.out);

    // ------------------------------------------------ look and sort
    st.step(1);
    st.hint('책의 <em>앞뒤를 잘 살펴요</em>. 깨끗하면 <em>북트럭</em>, 찢어지거나 젖었으면 <em>수선함</em>');
    st.zone('cart', CART.x, CART.y - 210, 130, 40); st.zone('rep', REPAIR.x, REPAIR.y - 60, 90, 60);
    for (;;) {
      const z = await st.drag(p, { zones: [{ x: CART.x, y: CART.y - 230, r: 150 }, { x: REPAIR.x, y: REPAIR.y - 70, r: 120 }] });
      const toRepair = z === 1;
      if (toRepair !== !!b.damage) {
        st.addMistake(); sfx.no();
        st.toast(`<span class="hs-warn">${b.damage ? `이 책은 ${b.damage === 'tear' ? '찢어졌어요' : '물에 젖었어요'}. 다음 사람이 빌리기 전에 <b>수선함</b>으로!` : '이 책은 깨끗해요. 바로 빌려줄 수 있게 <b>북트럭</b>으로!'}</span>`, 2200);
        await p.to({ ...LOOK, r: 0 }, 320, ease.back);
        continue;
      }
      break;
    }
    st.zone('cart'); st.zone('rep');
    p.el.removeAttribute('data-obj');
    if (b.damage) { repairN += 1; await p.to({ x: REPAIR.x, y: REPAIR.y - 60, s: 0.4, r: 0 }, 200); await p.to({ y: REPAIR.y - 20, s: 0.1 }, 180); p.el.remove(); }
    else { await p.to({ x: CART.x - 100 + cartN * 50, y: CART.y - 250, s: 0.5, r: -4 }, 220); cartN += 1; }
    sfx.snap();
    $('#lrMonT').textContent = '책을 스캐너에 대 주세요'; $('#lrMonC').textContent = '';
  }

  // ---------------------------------------------------------------- 3) 반납함 확인
  st.step(2); st.allow();
  st.hint('<em>반납함</em>을 눌러 남은 책이 없는지 확인해요');
  st.guide('tap', { x: BOX.x, y: BOX.y - 80 });
  await st.tap($('#lrBox'));
  st.stopGuide(); sfx.great();
  st.floatText(BOX.x, BOX.y - 190, '반납함이 비었어요!');
  await sleep(900);

  await st.result({
    head: '반납 도서 처리 끝! 📥',
    rows: [['처리한 책', `${books.length}권`], ['북트럭', `${cartN}권 (다시 꽂을 책)`], ['수선함', `${repairN}권 (찢어짐·젖음)`], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
