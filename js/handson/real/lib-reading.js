// 열람실 정리 (사실적인 화면): 열람 테이블에 두고 간 물건을 알맞은 곳에(책 → 북트럭, 쓰레기 → 쓰레기통, 필통 → 분실물함; 틀리면 실수)
// → 행주로 얼룩 닦기 → 빠져나온 의자 밀어 넣기. 순서와 점수는 ../kits/lib-reading.js와 같아요.
import { sfx, sleep, ease } from '../stage.js';
import { STEPS } from '../kits/lib-reading.js';
import { shuffle, rub, score } from '../kits/common.js';
import { cart, chair, cube, L } from '../../world/real/lib-props.js';
import { paperCup } from '../../world/real/cafe-props.js';
import { wasteBin, ragCloth } from '../../world/real/meal-tools.js';
import { lostBox, pencilCase, wrapper } from '../../world/real/lib-tools.js';
import { book, board, fit, SPINE_COLORS, DARK } from './lib/lib.js';
import { film } from './lib/meal.js';

const T = 0.73; const CART = [1.38, 0, 0.62]; const BIN = [-1.42, 0, 0.3]; const LOST = [-1.3, 0, 1.02]; const SPILL = [0.22, T + 0.0012, -0.05];
const DEST = { cart: { at: [CART[0], 1.0, CART[2]], name: '북트럭' }, bin: { at: [BIN[0], 0.56, BIN[2]], name: '쓰레기통' }, lost: { at: [LOST[0], 0.6, LOST[2]], name: '분실물함' } };
const WHY = { cart: '책은 <b>북트럭</b>에 모아 두면 사서가 제자리에 다시 꽂아요', bin: '<b>쓰레기</b>는 쓰레기통에 버려요', lost: '누군가 잃어버린 물건이에요. 주인이 찾으러 올 수 있게 <b>분실물함</b>에!' };
export const setup = { icon: '🪑', sheet: '열람실 정리 순서', steps: STEPS, view: { eye: [0.0, 1.95, 2.05], look: [0.0, 0.5, 0.35], fov: 58, table: 0.73, wall: 0.35, clear: true, room: [-1.9, -1.3, 1.9, 2.8], center: [0, 0.7, 0.5], ext: 1.8 } };

export async function run(task, st) {
  // chairs: four tucked in, two left pulled out on this side
  for (const a of [-0.6, 0, 0.6]) st.put(g => chair(g, a, -0.62, 0));
  st.put(g => chair(g, 0, 0.62, Math.PI));
  const outs = [{ home: [-0.6, 0, 0.62], out: [-0.72, 0, 1.08], r: 0.35 }, { home: [0.6, 0, 0.62], out: [0.76, 0, 1.12], r: -0.4 }];
  const chairs = outs.map(c => st.part({ geo: g => chair(g, 0, 0, 0), at: c.out, rot: [0, Math.PI + c.r, 0], obj: 'chair', min: 120, floor: 0, wall: 0.9 })); chairs.forEach(c => c.lock());
  st.put(g => cart(g, false), CART, [0, -0.7, 0]); st.put(g => wasteBin(g, -1), BIN); board(st, 0.24, 0.06, 360, (x, w, h) => { x.fillStyle = '#5b6168'; x.fillRect(0, 0, w, h); fit(x, '쓰레기', w / 2, h / 2, h * 0.62, 900, '#fff', w * 0.9); }, { at: [BIN[0] + 0.077, 0.38, BIN[2] + 0.172], rot: [0, 0.42, 0], rough: 0.5 }); st.put(g => { cube(g, 0, 0, 0.42, 0.42, L.feltDk); g.at(0, 0.42, 0, () => lostBox(g)); }, LOST, [0, 0.3, 0]);
  board(st, 0.3, 0.07, 400, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); fit(x, '분실물함', w / 2, h / 2, h * 0.62, 900, '#b3261e', w * 0.9); }, { at: [LOST[0] + Math.sin(0.3) * 0.131, 0.74, LOST[2] + Math.cos(0.3) * 0.131], rot: [0, 0.3, 0], rough: 0.6 });
  board(st, 0.3, 0.06, 400, (x, w, h) => { x.fillStyle = DARK; x.fillRect(0, 0, w, h); fit(x, '북트럭', w / 2, h / 2, h * 0.62, 900, '#fff', w * 0.9); }, { at: [CART[0] - Math.sin(0.7) * 0.0, 1.08, CART[2] + 0.0], rot: [0, -0.7, 0], rough: 0.6 });
  const spill = film(st, g => g.skin((u, v) => { const a = u * 2 * Math.PI; const R = 0.1 * (1 + 0.18 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 7)) * v; return [Math.cos(a) * R * 1.4, 0, Math.sin(a) * R]; }, 40, 3, { c: [0.24, 0.12, 0.05], r: 0.15, m: 0, t: 0 }), 0.6, { at: SPILL });

  // ---------------------------------------------------------------- 1) 두고 간 물건
  const xs = shuffle([-0.72, -0.4, -0.08, 0.5, 0.8]); const zs = [0.15, -0.12, 0.2, 0.05, -0.18];
  const items = [
    { to: 'cart', make: at => book(st, { title: '하늘을 나는 법', call: '', color: SPINE_COLORS[2], w: 0.026, h: 0.24, d: 0.17 }, { at, rot: [0, 0.4, Math.PI / 2], obj: 'item', min: 80, carry: { lift: 0.06 } }), y: 0.014 },
    { to: 'cart', make: at => book(st, { title: '지구 탐험', call: '', color: SPINE_COLORS[5], w: 0.03, h: 0.25, d: 0.18 }, { at, rot: [0, -0.3, Math.PI / 2], obj: 'item', min: 80, carry: { lift: 0.06 } }), y: 0.016 },
    { to: 'bin', make: at => st.part({ geo: g => paperCup(g, { lid: false }), at, obj: 'item', min: 70, carry: { lift: 0.06 } }), y: 0 },
    { to: 'bin', make: at => st.part({ geo: wrapper, at, obj: 'item', min: 70, carry: { lift: 0.06 } }), y: 0 },
    { to: 'lost', make: at => st.part({ geo: pencilCase, at, rot: [0, 0.5, 0], obj: 'item', min: 80, carry: { lift: 0.06 } }), y: 0 },
  ];
  const parts = items.map((it, i) => { const at = [xs[i], T + it.y, zs[i]]; const p = it.make(at); p.home = at; return p; });
  st.step(0); st.allow('item'); st.hint('테이블에 남은 물건을 <em>북트럭</em>, <em>쓰레기통</em>, <em>분실물함</em> 중 알맞은 곳에 놓아요');
  const keys = ['cart', 'bin', 'lost']; const zones = keys.map(k => st.xy(DEST[k].at)); const gap = Math.min(...zones.flatMap((a, i) => zones.slice(i + 1).map(b => Math.hypot(a.x - b.x, a.y - b.y)))); zones.forEach(z => { z.r = Math.min(120, gap * 0.48); }); keys.forEach((k, i) => st.zone(k, zones[i].x, zones[i].y, 70, 50));
  const counts = { cart: 0, bin: 0, lost: 0 }; st.guide('drag', parts[0], zones[0]);
  await Promise.all(parts.map(async (p, i) => {
    const it = items[i];
    for (;;) { const z = await st.drag(p, { zones, right: keys.indexOf(it.to) }); st.stopGuide(); if (keys[z] === it.to) break; st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${DEST[keys[z]].name}이 아니에요. ${WHY[it.to]}</span>`, 2400); await p.to({ at: p.home }, 320, ease.back); }
    p.lock(); sfx.snap(); const n = counts[it.to]++;
    if (it.to === 'cart') { const c = Math.cos(-0.7); const s = Math.sin(-0.7); const lx = -0.2 + n * 0.12; await p.to({ at: [CART[0] + lx * c, 0.88, CART[2] - lx * s], rx: 0, ry: -0.7 + 0.1, rz: Math.PI / 2 }, 260); }
    else { const d = it.to === 'bin' ? BIN : LOST; await p.to({ at: [d[0], it.to === 'bin' ? 0.62 : 0.72, d[2]] }, 200); await p.to({ at: [d[0] + (n - 0.5) * 0.06, it.to === 'bin' ? 0.32 : 0.45, d[2]] }, 220); if (it.to === 'bin') p.hide(); }
  }));
  keys.forEach(k => st.zone(k)); sfx.ok();
  // ---------------------------------------------------------------- 2) 얼룩
  st.step(1); const rag = st.part({ geo: g => ragCloth(g), at: [-0.3, T + 0.004, 0.32], obj: 'cloth', min: 90, carry: { lift: 0.02 } }); st.allow('cloth');
  st.hint('<em>행주</em>로 책상의 <em>얼룩</em>을 문질러 닦아요'); const sp = st.xy(SPILL); st.zone('spill', sp.x, sp.y, 80, 34); st.guide('drag', rag, sp);
  await rub(st, rag, { at: () => st.xy(SPILL), r: 110, need: 700, progress: k => spill.set(1 - k) }); spill.set(0); st.zone('spill'); st.stopGuide(); st.sparkle?.(sp.x, sp.y - 20); rag.lock(); await rag.to({ at: [-0.3, T + 0.004, 0.32] }, 260);
  // ---------------------------------------------------------------- 3) 의자
  st.step(2); st.allow('chair'); st.hint('빠져나온 <em>의자</em>를 책상 쪽으로 <em>밀어 넣어요</em>');
  const first = st.xy([outs[0].home[0], 0.6, outs[0].home[2]]); st.guide('drag', chairs[0], first);
  await Promise.all(chairs.map(async (c, i) => {
    c.unlock('chair'); const h = st.xy([outs[i].home[0], 0.5, outs[i].home[2]]); st.zone(`ch${i}`, h.x, h.y, 70, 60);
    await st.drag(c, { zones: [{ ...h, r: 110 }] }); st.stopGuide(); st.zone(`ch${i}`); c.lock(); sfx.thud(); await c.to({ at: outs[i].home, rx: 0, ry: Math.PI, rz: 0 }, 220, ease.out);
  }));
  sfx.great(); const q = st.xy([0, 1.25, 0]); st.floatText(q.x, q.y, '다음 사람이 쓰기 좋아졌어요!'); await sleep(1000);
  await st.result({ head: '열람실 정리 끝! 🪑', rows: [['북트럭', `책 ${counts.cart}권`], ['쓰레기통', `${counts.bin}개`], ['분실물함', `필통 ${counts.lost}개`], ['책상·의자', '닦고 밀어 넣었어요'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
