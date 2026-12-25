// 반납 도서 처리 (사실적인 화면): 반납함 앞 작업대에서 책을 하나씩 스캐너에 대고(삑) → 표지를 살펴
// 깨끗하면 북트럭, 찢어지거나 젖었으면 수선함 → 반납함이 비었는지 확인. 순서와 점수는 ../kits/lib-return.js와 같아요.
import { sfx, sleep, ease } from '../stage.js';
import { STEPS } from '../kits/lib-return.js';
import { shuffle, score } from '../kits/common.js';
import { cart, L } from '../../world/real/lib-props.js';
import { bookBin, handScanner, repairBox, screenFrame, SCREEN } from '../../world/real/lib-tools.js';
import { book, screen, fit, board, HALF, DARK, SPINE_COLORS } from './lib/lib.js';

const T = 0.74; const TZ = 0.78; const BIN = [-0.3, T, TZ]; const SCAN = [0.06, T, TZ - 0.05]; const MON = [0.3, T, TZ - 0.17]; const REP = [0.33, T, TZ + 0.08]; const CART = [0.98, 0, 1.02]; const CR = -0.62; const onCart = (lx, y, lz = 0) => [CART[0] + lx * Math.cos(CR) + lz * Math.sin(CR), y, CART[2] - lx * Math.sin(CR) + lz * Math.cos(CR)]; const LOOK = [-0.16, 1.07, 1.3];
const TITLES = ['공룡 대백과', '과학 실험 100', '우리 동네 지도', '동시 모음', '세계 음식 여행', '바다 생물 도감'];
export const setup = { icon: '📥', sheet: '반납 처리 순서', steps: STEPS, view: { eye: [0.3, 1.58, 1.95], look: [0.34, 0.82, 0.62], fov: 56, table: T, wall: TZ, room: [-0.8, 0.3, 1.6, 2.3], center: [0.3, 0.8, 0.8], ext: 1.4 } };

export async function run(task, st) {
  // the work table in front of the return box, with the bin of returned books, the scanner, its screen, the mending box and the cart
  st.put((g) => { g.box(1.06, 0.03, 0.58, 0, T - 0.03, 0, L.oakLt, { bev: 0.006 }); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(0.04, T - 0.03, 0.04, a * 0.49, 0, b * 0.25, L.dark, { bev: 0.004 }); g.box(0.98, 0.04, 0.5, 0, T - 0.08, 0, L.dark, { bev: 0.003 }); }, [0, 0, TZ]);
  st.put(g => bookBin(g), BIN); st.put(handScanner, SCAN); st.put(g => repairBox(g), REP); const cartM = st.put(g => cart(g, false), CART, [0, CR, 0]);
  board(st, 0.2, 0.06, 360, (x, W, H) => { x.fillStyle = '#d8a63a'; x.fillRect(0, 0, W, H); fit(x, '수선함', W / 2, H / 2, H * 0.7, 900, '#2a2a28', W * 0.9); }, { at: [REP[0], T + 0.13, REP[2] + 0.142], rough: 0.5 });
  board(st, 0.5, 0.07, 600, (x, W, H) => { x.fillStyle = '#3f7d47'; x.fillRect(0, 0, W, H); fit(x, '북트럭 · 다시 꽂을 책', W / 2, H / 2, H * 0.6, 800, '#fff', W * 0.9); }, { parent: cartM, at: [0, 1.0, 0.232], rough: 0.5 });
  st.put(g => screenFrame(g, 0.3, 0.19), MON, [0, -0.25, 0]); const mon = screen(st, 0.3, 0.19, 480, (x, W, H, s = {}) => { x.fillStyle = '#eef3ee'; x.fillRect(0, 0, W, H); x.fillStyle = DARK; x.fillRect(0, 0, W, H * 0.18); fit(x, '반납 처리', W * 0.05, H * 0.09, H * 0.1, 800, '#fff', W * 0.6, 'left'); fit(x, s.t || '책을 스캐너에 대 주세요', W / 2, H * 0.5, H * 0.11, 800, '#21302a', W * 0.9); fit(x, s.c || '', W / 2, H * 0.72, H * 0.08, 700, '#4b6a52', W * 0.9); }, { at: [MON[0] + Math.sin(-0.25) * 0.0, MON[1] + SCREEN.y - 0.06, MON[2] + 0.0005], rot: [0, -0.25, 0] });
  const show = (t, c) => mon.redraw({ t, c });

  const titles = shuffle(TITLES).slice(0, 5); const bad = shuffle([0, 1, 2, 3, 4]).slice(0, 2); const kinds = shuffle(['tear', 'wet']);
  const books = titles.map((t, i) => book(st, { title: t, call: '', color: SPINE_COLORS[(i * 5) % SPINE_COLORS.length], w: 0.028, h: 0.25, d: 0.18, damage: bad.includes(i) ? kinds[bad.indexOf(i)] : null }, { at: [BIN[0] - 0.12 + i * 0.05, T + 0.195, BIN[2] + 0.1], rot: [-HALF, 0, 0], obj: 'book', min: 90, carry: { lift: 0.12, rx: -0.2, ry: -HALF } }));
  books.forEach(b => b.lock()); let cartN = 0; let repairN = 0; const now = new Date();

  for (let i = 0; i < books.length; i++) {
    const p = books[i]; const b = p.info; await p.to({ at: [BIN[0], T + 0.22, BIN[2] + 0.02], rx: 0, ry: -HALF, rz: 0 }, 360, ease.out); p.unlock('book');
    // ---------------------------------------------------------------- scan
    st.step(0); st.allow('book'); st.hint(`반납함에서 꺼낸 <em>책</em>을 <em>스캐너</em>에 대요 <small>${i + 1} / ${books.length}권</small>`);
    const sc = st.xy([SCAN[0], T + 0.16, SCAN[2] + 0.1]); st.zone('scan', sc.x, sc.y, 70, 50); if (i === 0) st.guide('drag', p, sc);
    await st.drag(p, { zones: [{ ...sc, r: 120 }] }); st.stopGuide(); st.zone('scan'); p.lock();
    await p.to({ at: [SCAN[0], T + 0.1, SCAN[2] + 0.12], rx: 0, ry: -HALF, rz: 0 }, 160); sfx.chirp(); setTimeout(() => sfx.chirp(), 90); show(`「${b.title}」 반납 완료 ✔`, `${now.getMonth() + 1}월 ${now.getDate()}일 반납`);
    await sleep(380); await p.to({ at: LOOK, rx: 0.12, ry: -HALF, rz: 0 }, 380, ease.out);
    // ---------------------------------------------------------------- look and sort
    st.step(1); p.unlock('book'); st.hint('책 <em>표지를 잘 살펴요</em>. 깨끗하면 <em>북트럭</em>, 찢어지거나 젖었으면 <em>수선함</em>');
    const c = st.xy(onCart(0, 0.95)); const r = st.xy([REP[0], T + 0.14, REP[2]]); st.zone('cart', c.x, c.y, 110, 60); st.zone('rep', r.x, r.y, 80, 50);
    for (;;) {
      const z = await st.drag(p, { zones: [{ ...c, r: 150 }, { ...r, r: 120 }], right: b.damage ? 1 : 0 }); const toRepair = z === 1;
      if (toRepair !== !!b.damage) { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${b.damage ? `이 책은 ${b.damage === 'tear' ? '표지가 찢어졌어요' : '물에 젖었어요'}. 다음 사람이 빌리기 전에 <b>수선함</b>으로!` : '이 책은 깨끗해요. 바로 빌려줄 수 있게 <b>북트럭</b>으로!'}</span>`, 2300); await p.to({ at: LOOK, rx: 0.12, ry: -HALF, rz: 0 }, 320, ease.back); continue; }
      break;
    }
    st.zone('cart'); st.zone('rep'); p.lock();
    if (b.damage) { await p.to({ at: [REP[0] - 0.08 + repairN * 0.08, T + 0.2, REP[2] + 0.1], rx: -HALF, ry: 0, rz: 0.15 }, 260); repairN += 1; }
    else { await p.to({ at: onCart(-0.36 + cartN * 0.04, 0.862), rx: 0.12, ry: CR, rz: 0 }, 260); cartN += 1; }
    sfx.snap(); show('책을 스캐너에 대 주세요', `처리한 책 ${i + 1}권`);
  }

  // ---------------------------------------------------------------- 3) 반납함 확인
  st.step(2); const box = st.press([[-0.3, 0.2, 0.27], [0.3, 0.2, 0.27], [0.3, 1.0, 0.27], [-0.3, 1.0, 0.27]], 'box', { min: 120 }); st.allow('box');
  st.hint('<em>반납함</em>을 눌러 남은 책이 없는지 확인해요'); st.guide('tap', box); await st.tap(box.el); st.stopGuide(); sfx.great();
  const q = st.xy([0, 1.15, 0.3]); st.floatText(q.x, q.y, '반납함이 비었어요!'); await sleep(900);
  await st.result({ head: '반납 도서 처리 끝! 📥', rows: [['처리한 책', `${books.length}권`], ['북트럭', `${cartN}권 (다시 꽂을 책)`], ['수선함', `${repairN}권 (찢어짐·젖음)`], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
