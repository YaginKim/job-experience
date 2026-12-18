// 어린이 서가 정리: 기울어진 그림책을 눌러 바로 세우기 → 바닥에 떨어진 그림책을 빈칸에 꽂기
// → '유' 표시가 없는 어른 책을 찾아 북트럭으로(그림책을 고르면 실수).
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, shuffle, score } from './common.js';
import { room, spineSvg, shelfSvg, cartSvg, BOOK_COLORS } from './library.js';

export const STEPS = ['기울어진 그림책 바로 세우기', '바닥에 떨어진 그림책 빈칸에 꽂기', '어린이 서가에 맞지 않는 책 찾기'];
const TITLES = ['아기 곰의 소풍', '달님과 토끼', '비 오는 날', '꼬마 기차', '숲속 음악회', '양말 도둑', '하품하는 고래', '엄마 오리', '별 따는 아이', '빨간 우산', '눈사람 친구', '용감한 생쥐', '꿈꾸는 거북', '구름 놀이터', '감자 삼 형제', '부엉이 학교'];
const X0 = 620;
const Y0 = 250;
const ROW = 220;
const N = 8;
const SW = 80;
const CART = { x: 1480, y: 760 };
const sx = i => X0 + 45 + i * SW;

export async function run(task) {
  const st = openStage({ title: `🧸 ${task.name}`, sheet: '어린이 서가 정리 순서', steps: STEPS });
  const shelf = shelfSvg({ x0: X0, y0: Y0, w: N * SW + 10, rows: 2, rowH: ROW, label: '어린이 서가 (유아·그림책)' });
  const titles = shuffle(TITLES);
  let t = 0;
  // two rows of 8 slots, one gap per row, one adult book somewhere
  const rows = [0, 1].map((r) => {
    const gap = 1 + Math.floor(Math.random() * (N - 2));
    return Array.from({ length: N }, (_, i) => (i === gap ? null : { r, i }));
  });
  const all = rows.flat().filter(Boolean);
  const adult = all[Math.floor(Math.random() * all.length)];
  const tiltKeys = new Set(shuffle(all.filter(b => b !== adult)).slice(0, 4).map(b => `${b.r}-${b.i}`));
  const isTilted = b => tiltKeys.has(`${b.r}-${b.i}`);
  st.scene.innerHTML = `
    ${room()}
    ${shelf.svg}
    <g transform="translate(${CART.x} ${CART.y})">${cartSvg('lkCart', { w: 200 })}</g>
    <g id="lkBooks"></g>`;
  const $ = s => st.scene.querySelector(s);
  const layer = $('#lkBooks');
  const books = all.map((b, k) => {
    const isAdult = b === adult;
    const num = isAdult ? '330' : `유 ${[813, 808, 811, 818][k % 4]}`;
    layer.insertAdjacentHTML('beforeend', spineSvg(`lkB${k}`, isAdult
      ? { w: 52, h: 200, color: '#6b7680', label: num, title: '경제 첫걸음', obj: '' }
      : { w: 66, h: 150, color: BOOK_COLORS[k % BOOK_COLORS.length], label: num, title: titles[t++], obj: '' }));
    const p = new Piece(layer.lastElementChild, sx(b.i), shelf.boards[b.r]);
    return { ...b, p, isAdult, num };
  });
  const gaps = rows.map((row, r) => ({ r, i: row.findIndex(x => x === null) }));
  const floor = gaps.map((g, k) => {
    layer.insertAdjacentHTML('beforeend', spineSvg(`lkF${k}`, { w: 66, h: 150, color: BOOK_COLORS[(k + 5) % BOOK_COLORS.length], label: '유 813', title: titles[t++], obj: 'floor' }));
    return new Piece(layer.lastElementChild, k ? 1240 : 580, 762).set({ r: k ? 88 : -88, s: 0.9 });
  });
  for (const b of books) if (isTilted(b)) b.p.set({ r: (Math.random() < 0.5 ? -1 : 1) * (24 + Math.random() * 10) });

  // ---------------------------------------------------------------- 1) 바로 세우기
  st.step(0); st.allow('tilt');
  st.hint('<em>기울어진 그림책</em>을 눌러 바로 세워요 <small>4권</small>');
  const tb = books.filter(isTilted);
  tb.forEach(b => b.p.el.setAttribute('data-obj', 'tilt'));
  st.guide('tap', { x: tb[0].p.x, y: tb[0].p.y - 80 });
  await Promise.all(tb.map(async (b) => {
    await st.tap(b.p.el);
    st.stopGuide();
    b.p.el.removeAttribute('data-obj');
    await b.p.to({ r: 0 }, 220, ease.back); sfx.snap();
  }));
  sfx.ok();

  // ---------------------------------------------------------------- 2) 떨어진 책
  st.step(1); st.allow('floor');
  st.hint('바닥에 떨어진 <em>그림책</em>을 서가의 <em>빈칸</em>에 꽂아요');
  const gapZones = gaps.map(g => ({ x: sx(g.i), y: shelf.boards[g.r] - 75, r: 85 }));
  gaps.forEach((g, k) => st.zone(`gap${k}`, sx(g.i), shelf.boards[g.r] - 75, 36, 76));
  st.guide('drag', { x: floor[0].x, y: floor[0].y - 30 }, gapZones[0]);
  await Promise.all(floor.map(async (p) => {
    const z = await st.drag(p, { zones: gapZones, anchor: () => { const a = (p.r * Math.PI) / 180; return { x: p.x + 75 * p.s * Math.sin(a), y: p.y - 75 * p.s * Math.cos(a) }; } });
    st.stopGuide();
    gapZones[z].used = true; st.zone(`gap${z}`);
    p.el.removeAttribute('data-obj');
    await p.to({ x: sx(gaps[z].i), y: shelf.boards[gaps[z].r], r: 0, s: 1 }, 220, ease.out); sfx.snap();
  }));
  sfx.ok();

  // ---------------------------------------------------------------- 3) 어른 책 찾기
  st.step(2); st.allow('book');
  st.hint('어린이 서가에 <em>맞지 않는 책</em>이 한 권 섞여 있어요. 찾아서 눌러요 <small>청구기호를 잘 봐요</small>');
  books.forEach(b => b.p.el.setAttribute('data-obj', 'book'));
  floor.forEach(p => p.el.setAttribute('data-obj', 'book'));
  await new Promise((res) => {
    const onPick = (isAdult, num) => (e) => {
      e.preventDefault();
      if (!isAdult) { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">이 책은 <b>${num}</b>, 앞에 <b>유</b>(유아)가 붙은 그림책이에요. 여기 있는 게 맞아요</span>`, 2200); return; }
      res();
    };
    books.forEach(b => b.p.el.addEventListener('pointerdown', onPick(b.isAdult, b.num)));
    floor.forEach(p => p.el.addEventListener('pointerdown', onPick(false, '유 813')));
  });
  books.forEach(b => b.p.el.removeAttribute('data-obj'));
  floor.forEach(p => p.el.removeAttribute('data-obj'));
  sfx.ok();
  const ab = books.find(b => b.isAdult);
  st.floatText(ab.p.x, ab.p.y - 230, '330 = 사회과학 (어른 책)');
  await sleep(500);
  await ab.p.to({ y: ab.p.y - 60 }, 200);
  await ab.p.hop(CART.x, CART.y - 200, 600, 80);
  await ab.p.to({ s: 0.8 }, 120); sfx.thud();
  st.floatText(CART.x, CART.y - 430, '북트럭에 실었어요');
  sfx.great();
  await sleep(1000);

  await st.result({
    head: '어린이 서가 정리 끝! 🧸',
    rows: [['바로 세운 책', '4권'], ['다시 꽂은 책', `${floor.length}권`], ['찾아낸 어른 책', '「경제 첫걸음」 330'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
