// 청구기호 순서로 책 꽂기 (사실적인 화면): 서가 앞에 북트럭을 세워 두고, 청구기호가 작은 책부터 서가 빈자리 왼쪽에 꽂기
// (순서가 틀리면 실수) → 마지막 책 옆에 북엔드 세우기. 책 목록과 점수는 ../kits/lib-shelve.js와 같아요.
import { sfx, sleep, ease } from '../stage.js';
import { STEPS } from '../kits/lib-shelve.js';
import { callOf } from '../kits/library.js';
import { shuffle, score } from '../kits/common.js';
import { cart, bookRow, STACK } from '../../world/real/lib-props.js';
import { bookEnd } from '../../world/real/lib-tools.js';
import { book, board, fit, SPINE_COLORS, DARK } from './lib/lib.js';

const FALLBACK = ['411 재미있는 수학', '470 식물의 세계', '512 우리 몸의 비밀', '595 집에서 하는 과학 요리', '641 맛있는 요리책'];
const Y = STACK.levels[2]; const ROOM = STACK.levels[3] - Y - 0.02; const FZ = STACK.D / 2 - 0.012; const X0 = -0.42; const BW = 0.05;
const CART = [0.36, 0, 0.7]; const CR = -0.06; const TOP = 0.86; const TILT = 0.12;
const WIDE = { eye: [-0.12, 1.46, 1.62], look: [0.08, 0.86, 0.4], fov: 56 }; // a wider look once the books are in: the cart, the book end on it and the row (the next stack starts at z 1.85)
export const setup = { icon: '📚', sheet: '서가 정리 순서', steps: STEPS, view: { eye: [-0.1, 1.25, 1.6], look: [-0.1, 0.95, 0.5], fov: 30, table: 0.5, wall: 0.5, clear: true, room: [-1.2, 0.3, 1.4, 1.8], center: [0, 0.9, 0.5], ext: 1.3 } };

export async function run(task, st) {
  const lines = (task.sequence?.steps?.length >= 2 ? task.sequence.steps : FALLBACK).slice(0, 7);
  const books = lines.map(callOf).sort((a, b) => (parseFloat(a.num) || 0) - (parseFloat(b.num) || 0)).map((b, i) => ({ ...b, color: SPINE_COLORS[(i * 5 + 2) % SPINE_COLORS.length] }));
  const n = books.length; const prefix = (books[0].num || '0')[0];
  // the row being worked on: books already there on the left, the gap, and the right half full
  st.put(g => { bookRow(g, -STACK.L / 2 + 0.06, X0 - 0.004, Y, FZ, ROOM, 77, { deep: 0.19, gaps: 0, lean: 0, full: 1 }); bookRow(g, 0.011, STACK.L / 2 - 0.04, Y, FZ, ROOM, 78, { deep: 0.19, gaps: 0.1, lean: 0, full: 0.97 }); }, [0, 0, 0]);
  board(st, 0.12, 0.02, 320, (x, w, h) => { x.fillStyle = DARK; x.fillRect(0, 0, w, h); fit(x, `${prefix}00 ~`, w / 2, h / 2, h * 0.7, 900, '#fff', w * 0.9); }, { at: [X0 - 0.12, Y - 0.011, STACK.D / 2 + 0.0042], rough: 0.5 });
  st.put(g => cart(g, false), CART, [0, CR, 0]);
  const cx = (k) => -0.345 + k * Math.min(0.07, 0.36 / n); const order = shuffle(books.map((_, i) => i));
  const onCart = (k) => { const c = Math.cos(CR); const s = Math.sin(CR); const lx = cx(k); return [CART[0] + lx * c, TOP, CART[2] - lx * s]; };
  const pieces = books.map((b, i) => { const k = order.indexOf(i); const p = book(st, { title: b.title, call: `${b.num} ${b.title[0]}${(i % 7) + 1}`, color: b.color, w: BW, h: 0.26, d: 0.17, big: true }, { at: onCart(k), rot: [TILT, CR, 0], obj: 'book', min: 80, carry: { lift: 0.1, rx: 0, ry: 0 } }); p.home = onCart(k); return p; });
  const end = st.part({ geo: bookEnd, at: [CART[0] + 0.28, TOP + 0.008, CART[2] + 0.02], rot: [0, -1.1, 0], obj: 'bookend', min: 120, carry: { lift: 0.08, ry: -0.5 } }); end.lock();
  const slotX = i => X0 + BW / 2 + 0.002 + i * (BW + 0.002);

  // ---------------------------------------------------------------- 1) 작은 번호부터
  st.step(0); st.allow('book'); st.hint('북트럭의 책 중에서 <em>청구기호가 가장 작은 책</em>을 서가 빈자리 <em>왼쪽부터</em> 꽂아요');
  const mid = st.xy([slotX((n - 1) / 2), Y + 0.12, FZ]); const zones = [{ ...mid, r: 200 }]; let next = 0;
  const mark = () => { if (next >= n) return st.zone('slot'); const q = st.xy([slotX(next), Y + 0.12, FZ]); st.zone('slot', q.x, q.y, 32, 80); }; mark();
  st.guide('drag', pieces[0], st.xy([slotX(0), Y + 0.12, FZ]));
  await Promise.all(pieces.map(async (p, i) => {
    for (;;) {
      await st.drag(p, { zones, right: () => (i === next ? 0 : -1), slow: true }); st.stopGuide(); if (i === next) break;
      st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn"><b>${books[i].num}</b>보다 번호가 작은 <b>${books[next].num}</b>이(가) 아직 북트럭에 있어요. 작은 번호부터!</span>`, 2400);
      await p.to({ at: p.home, rx: TILT, ry: CR, rz: 0 }, 320, ease.back);
    }
    p.lock(); const at = next; next += 1; mark();
    await p.to({ at: [slotX(at), Y + 0.03, FZ + 0.08], rx: 0, ry: 0, rz: 0 }, 200, ease.out); await p.to({ at: [slotX(at), Y, FZ] }, 140); sfx.snap();
    const q = st.xy([slotX(at), Y + 0.28, FZ]); st.floatText(q.x, q.y, books[at].num);
  }));
  st.zone('slot'); sfx.ok();
  // ---------------------------------------------------------------- 2) 북엔드
  st.step(1); st.allow(); await sleep(400); await st.aim(WIDE, 1100); end.unlock('bookend'); st.allow('bookend'); st.hint('마지막 책 옆에 <em>북엔드</em>를 세워서 책이 쓰러지지 않게 해요');
  const ex = slotX(n - 1) + BW / 2 + 0.004; const e = st.xy([ex + 0.04, Y + 0.08, FZ - 0.06]); st.zone('end', e.x, e.y, 50, 70); st.guide('drag', end, e);
  await st.drag(end, { zones: [{ ...e, r: 130 }] }); st.stopGuide(); st.zone('end'); end.lock();
  await end.to({ at: [ex, Y + 0.002, FZ - 0.04], rx: 0, ry: 0, rz: 0 }, 220, ease.out); sfx.clink();
  for (let i = 0; i < n; i++) { const q = st.xy([slotX(i), Y + 0.2, FZ]); st.sparkle?.(q.x, q.y); await sleep(90); }
  sfx.great(); await sleep(700);
  await st.result({ head: '서가 정리 끝! 📚', rows: [['꽂은 순서', books.map(b => b.num).join(' → ')], ['북엔드', '세웠어요'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
