// 청구기호 순서로 책 꽂기: 북트럭의 책을 청구기호가 작은 것부터 서가 빈칸에 꽂기(순서가 틀리면 실수)
// → 북엔드를 끝에 세우기. 책 목록은 관리자 화면의 '순서 단계'(예: "411 재미있는 수학")를 그대로 써요.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, shuffle, score } from './common.js';
import { room, spineSvg, shelfSvg, cartSvg, callOf, BOOK_COLORS } from './library.js';

const FALLBACK = ['411 재미있는 수학', '470 식물의 세계', '512 우리 몸의 비밀', '595 집에서 하는 과학 요리', '641 맛있는 요리책'];
export const STEPS = ['청구기호가 작은 책부터 왼쪽에 꽂기', '북엔드로 책이 쓰러지지 않게 받치기'];
const X0 = 560;
const Y0 = 200;
const ROW = 320;
const BOARD = Y0 + ROW;
const SLOT = 72;
const CART = { x: 1350, y: 760 };

export async function run(task) {
  const lines = (task.sequence?.steps?.length >= 2 ? task.sequence.steps : FALLBACK).slice(0, 7);
  const books = lines.map(callOf).sort((a, b) => (parseFloat(a.num) || 0) - (parseFloat(b.num) || 0))
    .map((b, i) => ({ ...b, color: BOOK_COLORS[(i * 3) % BOOK_COLORS.length] }));
  const n = books.length;
  const w = 110 + n * SLOT + 120;
  const prefix = (books[0].num || '0')[0];
  const shelf = shelfSvg({ x0: X0, y0: Y0, w, rows: 1, rowH: ROW, label: `서가 ${prefix}00 ~` });
  const slotX = i => X0 + 110 + i * SLOT + SLOT / 2;
  const endX = slotX(n) + 6;
  const st = openStage({ title: `📚 ${task.name}`, sheet: '서가 정리 순서', steps: STEPS });
  const cartW = Math.max(380, n * 66 + 40);
  const spots = shuffle(books.map((_, i) => i)).map((b, k) => ({ b, x: CART.x - (n - 1) * 33 + k * 66, y: CART.y - 200 }));
  st.scene.innerHTML = `
    ${room()}
    ${shelf.svg}
    <g transform="translate(${X0 + 50} ${BOARD})">${spineSvg('lsOld', { w: 58, h: 240, color: '#8a6238', label: `${prefix}00`, title: '먼저 꽂힌 책', obj: '', hit: false })}</g>
    ${books.map((_, i) => `<rect class="ls-gap" x="${slotX(i) - SLOT / 2 + 4}" y="${BOARD - 250}" width="${SLOT - 8}" height="250" rx="6" fill="#fff" opacity=".08" stroke="#fff" stroke-dasharray="8 8" stroke-opacity=".35"/>`).join('')}
    <g transform="translate(${CART.x} ${CART.y})">${cartSvg('lsCart', { w: cartW })}</g>
    <g id="lsEnd" data-obj="bookend"><rect x="-40" y="-150" width="80" height="160" fill="#fff" opacity=".01"/><path d="M-6 0V-140H10V-12H40V0Z" fill="#5f7080" ${OUT}/></g>
    <g id="lsBooks"></g>`;
  const $ = s => st.scene.querySelector(s);
  const layer = $('#lsBooks');
  const pieces = books.map((b, i) => {
    layer.insertAdjacentHTML('beforeend', spineSvg(`lsB${i}`, { w: 58, h: 230, color: b.color, label: b.num, title: b.title }));
    const sp = spots.find(s => s.b === i);
    const p = new Piece(layer.lastElementChild, sp.x, sp.y).set({ s: 0.8 });
    p.home = sp; return p;
  });
  const bookend = new Piece($('#lsEnd'), CART.x + cartW / 2 - 30, CART.y - 60);
  bookend.el.style.display = 'none';

  // ---------------------------------------------------------------- 1) 순서대로 꽂기
  st.step(0); st.allow('book');
  st.hint('북트럭의 책 중에서 <em>청구기호가 가장 작은 책</em>을 서가 왼쪽 빈칸부터 꽂아요');
  let next = 0;
  const shelfZones = [{ x: (slotX(0) + slotX(n - 1)) / 2, y: BOARD - 115, r: Math.max(170, (n * SLOT) / 2 + 30) }];
  st.zone('slot', slotX(0), BOARD - 120, SLOT / 2 + 10, 130);
  const sp0 = pieces[0].home;
  st.guide('drag', { x: sp0.x, y: sp0.y - 90 }, { x: slotX(0), y: BOARD - 110 });
  await Promise.all(pieces.map(async (p, i) => {
    for (;;) {
      await st.drag(p, { zones: shelfZones });
      st.stopGuide();
      if (i === next) break;
      st.addMistake(); sfx.no();
      st.toast(`<span class="hs-warn"><b>${books[i].num}</b>보다 번호가 작은 <b>${books[next].num}</b>이(가) 아직 북트럭에 있어요. 작은 번호부터!</span>`, 2400);
      await p.to({ x: p.home.x, y: p.home.y, r: 0, s: 0.8 }, 320, ease.back);
    }
    p.el.removeAttribute('data-obj');
    const at = next; next += 1;
    if (next < n) st.zone('slot', slotX(next), BOARD - 120, SLOT / 2 + 10, 130);
    await p.to({ x: slotX(at), y: BOARD, r: 0, s: 1 }, 220, ease.out);
    sfx.snap();
    st.floatText(slotX(at), BOARD - 270, books[at].num);
  }));
  st.zone('slot');
  st.scene.querySelectorAll('.ls-gap').forEach(g => g.remove());
  sfx.ok();

  // ---------------------------------------------------------------- 2) 북엔드
  st.step(1); st.allow('bookend');
  bookend.el.style.display = '';
  await bookend.hop(bookend.x, bookend.y, 400, 40);
  st.hint('마지막 책 옆에 <em>북엔드</em>를 세워서 책이 쓰러지지 않게 해요');
  st.zone('end', endX + 20, BOARD - 70, 50, 80);
  st.guide('drag', { x: bookend.x, y: bookend.y - 70 }, { x: endX + 20, y: BOARD - 70 });
  await st.drag(bookend, { zones: [{ x: endX + 10, y: BOARD - 10, r: 110 }] });
  st.stopGuide(); st.zone('end');
  bookend.el.removeAttribute('data-obj');
  await bookend.to({ x: endX, y: BOARD }, 160); sfx.clink();
  for (let i = 0; i < n; i++) { st.sparkle?.(slotX(i), BOARD - 200); await sleep(90); }
  sfx.great();
  await sleep(700);

  await st.result({
    head: '서가 정리 끝! 📚',
    rows: [['꽂은 순서', books.map(b => b.num).join(' → ')], ['북엔드', '세웠어요'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
