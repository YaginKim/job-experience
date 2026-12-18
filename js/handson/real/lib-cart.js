// 북트럭 분류 (사실적인 화면): 반납 바구니에서 책을 한 권씩 꺼내 청구기호 첫 숫자를 보고,
// 북트럭 맨 위 칸의 같은 분류 자리(000 총류, 100 철학 …)에 세우기. 분류와 점수는 ../kits/lib-cart.js와 같아요.
import { sfx, sleep, ease } from '../stage.js';
import { STEPS } from '../kits/lib-cart.js';
import { callOf } from '../kits/library.js';
import { shuffle, score } from '../kits/common.js';
import { CART, L } from '../../world/real/lib-props.js';
import { bookBin } from '../../world/real/lib-tools.js';
import { book, board, fit, SPINE_COLORS, DARK } from './lib/lib.js';

const FALLBACK = ['000 총류', '100 철학', '300 사회과학', '500 기술과학', '800 문학'];
const POOL = { 0: ['어린이 백과사전', '신문 읽는 법', '도서관 이야기'], 1: ['생각하는 철학', '마음 이야기', '나를 아는 법'], 2: ['세계의 종교', '신화 이야기'], 3: ['경제 첫걸음', '우리 사회 규칙', '세계의 직업'], 4: ['재미있는 수학', '별자리 여행', '식물의 세계'], 5: ['로봇 만들기', '집에서 하는 요리', '우리 몸의 비밀'], 6: ['그림 그리기', '축구 교실', '음악 이야기'], 7: ['한글 맞춤법', '영어 첫걸음'], 8: ['어린 왕자', '동시 모음', '옛날 이야기'], 9: ['한국사 이야기', '세계 여행', '지도 읽기'] };
const TOP = CART.tiers[2] + 0.02; const TILT = CART.tilt; const BIN = [-0.74, 0.47, 0.12]; const SHOW = [-0.44, 0.98, 0.7]; const POSE = { rx: -0.25, ry: 0.37, rz: 0 }; // held up in front of the eyes, leaning back a little so the label faces them
export const setup = { icon: '🛒', sheet: '북트럭 분류 순서', steps: STEPS, view: { eye: [-0.17, 1.5, 1.4], look: [-0.17, 0.9, 0.2], fov: 39, table: 0.6, wall: 0.25, clear: true, room: [-1.3, -0.4, 1.0, 1.9], center: [-0.2, 0.8, 0.3], ext: 1.3 } };

export async function run(task, st) {
  const lines = (task.sequence?.steps?.length >= 2 ? task.sequence.steps : FALLBACK).slice(0, 6);
  const cats = lines.map(s => { const c = callOf(s); return { label: c.title, num: c.num, d: Number((c.num || '0')[0]) }; }); const k = cats.length;
  const inner = CART.w - 0.08; const colW = inner / k; const colX = i => -inner / 2 + colW * (i + 0.5);
  const total = Math.max(6, Math.min(8, k + 3)); const used = {};
  const list = shuffle(Array.from({ length: total }, (_, i) => i % k)).map((ci, i) => { const d = cats[ci].d; const pool = POOL[d] || ['책']; used[d] = (used[d] || 0) + 1; const num = String(d * 100 + 10 + Math.floor(Math.random() * 89)).padStart(3, '0'); const title = pool[(used[d] - 1) % pool.length]; return { ci, num, title, color: SPINE_COLORS[(i * 7 + 1) % SPINE_COLORS.length] }; });
  // dividers and labels on the top tier, a basket of returned books on a little stool
  st.put((g) => { g.at(0, CART.tiers[2], 0, () => { for (let i = 1; i < k; i++) g.box(0.004, 0.16, CART.d - 0.06, -inner / 2 + colW * i, 0.02, 0, L.dark, { bev: 0.001 }); }, 0, TILT); }, [0, 0, 0]);
  cats.forEach((c, i) => board(st, colW - 0.012, 0.05, 300, (x, w, h) => { x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, w, h); x.fillStyle = DARK; x.fillRect(0, 0, w * 0.36, h); fit(x, c.num, w * 0.18, h / 2, h * 0.62, 900, '#fff', w * 0.32); fit(x, c.label, w * 0.68, h / 2, h * 0.5, 800, '#21302a', w * 0.6); }, { at: [colX(i), CART.tiers[2] - 0.006 - Math.sin(TILT) * CART.d / 2, CART.d / 2 - 0.004], rot: [-TILT, 0, 0], rough: 0.5 }));
  st.put((g) => { g.cyl(0.17, 0.3, 0, 0, 0, L.dark, { seg: 20 }); g.cyl(0.19, 0.03, 0, 0.3, 0, L.oak, { seg: 24 }); g.at(0, 0.33, 0, () => bookBin(g, 0.42, 0.3, 0.14)); }, [BIN[0], 0, BIN[2]], [0, 0.4, 0]);
  const left = board(st, 0.1, 0.04, 220, (x, w, h, n = total) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); fit(x, `반납된 책 ${n}권`, w / 2, h / 2, h * 0.6, 900, '#21302a', w * 0.9); }, { at: [BIN[0] + 0.152 * Math.sin(0.4), 0.4, BIN[2] + 0.152 * Math.cos(0.4)], rot: [0, 0.4, 0], rough: 0.5 });
  const fill = cats.map(() => 0);

  for (let i = 0; i < list.length; i++) {
    const b = list[i]; const p = book(st, { title: b.title, call: `${b.num} ${b.title[0]}${(i % 5) + 1}`, color: b.color, w: 0.045, h: 0.23, d: 0.17, big: true }, { at: [BIN[0], BIN[1] + 0.2, BIN[2]], rot: [-Math.PI / 2, 0.4, 0], obj: 'book', min: 80, carry: { lift: 0.08 } }); p.lock();
    await p.to({ at: SHOW, ...POSE }, 420, ease.out); left.redraw(list.length - i - 1); p.unlock('book');
    st.step(0); st.allow('book'); st.hint(`청구기호 <em>${b.num}</em>의 <em>첫 숫자</em>는? 같은 숫자로 시작하는 칸에 세워요 <small>${i + 1} / ${list.length}</small>`);
    const zs = cats.map((_, c) => st.xy([colX(c), TOP + 0.1, 0])); const zr = Math.min(90, Math.abs(zs[1].x - zs[0].x) * 0.48); zs.forEach(z => { z.r = zr; }); if (i === 0) st.guide('drag', p, zs[b.ci]);
    for (;;) {
      const z = await st.drag(p, { zones: zs }); st.stopGuide(); st.step(1); if (z === b.ci) break;
      st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn"><b>${b.num}</b>은(는) <b>${b.num[0]}</b>(으)로 시작해요 → <b>${cats[b.ci].num} ${cats[b.ci].label}</b> 칸이에요</span>`, 2400);
      await p.to({ at: SHOW, ...POSE }, 320, ease.back);
    }
    p.lock(); const s = fill[b.ci]++; const x = colX(b.ci) - colW / 2 + 0.032 + s * 0.047; const z = 0.02;
    await p.to({ at: [x, TOP - Math.sin(TILT) * z + 0.002, z], rx: TILT, ry: 0, rz: s > 2 ? -0.18 : 0 }, 220, ease.out); sfx.snap();
  }
  sfx.great(); const q = st.xy([0, TOP + 0.35, 0]); st.floatText(q.x, q.y, '분류 끝! 이제 서가로 가져가요'); await sleep(1100);
  await st.result({ head: '북트럭 분류 끝! 🛒', rows: [['분류한 책', `${list.length}권`], ...cats.map((c, ci) => [`${c.num} ${c.label}`, `${fill[ci]}권`]).filter((_, ci) => fill[ci]), ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
