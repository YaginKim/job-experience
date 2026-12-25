// 종이상자 만들기 (사실적인 화면): 인쇄된 종이판 옮기기 → 선 따라 접기 → 접착제 → 덮어 누르기 → 쌓기 → 크기대로 정리 → 청소.
import { sfx, sleep, anim, ease } from '../stage.js';
import { STEPS } from '../kits/fac-box.js';
import { place, score } from '../kits/common.js';
import { BLANK, FLAT, WIDE, K, blank, blankPile, flatPile, glueBrush, gluePot, handBrush, leftWall, midWalls, rightWall, scrap } from '../../world/real/box-parts.js';
import { draw } from './stage3.js';
import { bar, hullOf, scatter, sweep, clearNear } from './lib/wash.js';
import { board, fit, myHand, arm, pull, sort, T as SKIN } from './lib/shop.js';
import { surf, Geo } from '../../world/real/geo.js';

const T = 0.82; const HALF = Math.PI / 2; const PI = Math.PI; const { t, s, l, h, tab } = BLANK; const ZC = 0.09; const C1 = -0.28; const C2 = C1 + l + s; const MID = C1 + (l + s) / 2; const TOP = T + t;
const VIEW = { eye: [0.0, 1.98, 1.42], look: [0.0, 0.83, 0.1], fov: 45, table: T, wall: -0.42 }; const PILE = [0.68, 0.0]; const DONE = [-0.7, 0.05]; const SLEEVE = surf('#2f4662', 0.9);
export const setup = { icon: '📦', sheet: '종이상자 만드는 순서', steps: STEPS, view: { ...VIEW, clear: true, room: [-1.0, 0.45, 1.0, 2.2], center: [0, 0.9, 0.1], ext: 1.1 } };

const logo = (x, W, H) => { x.fillStyle = '#b98e5f'; x.fillRect(0, 0, W, H); const ink = '#27475f'; fit(x, '튼튼 상자', W / 2, H * 0.34, H * 0.26, 800, ink, W * 0.8); x.strokeStyle = ink; x.lineWidth = H * 0.022; x.strokeRect(W * 0.07, H * 0.1, W * 0.86, H * 0.8); fit(x, '↑ 위   깨지지 않게 조심', W / 2, H * 0.7, H * 0.13, 700, ink, W * 0.78); };
const side = (x, W, H) => { x.fillStyle = '#b98e5f'; x.fillRect(0, 0, W, H); const ink = '#27475f'; fit(x, '♻', W / 2, H * 0.4, H * 0.42, 700, ink, W * 0.8); fit(x, '종이', W / 2, H * 0.78, H * 0.16, 800, ink, W * 0.8); };

export async function run(task, st) {
  const V = st.view; const under = (parent, paint, x, w, d) => board(st, w, d, 420, paint, { parent, at: [x, -t - 0.0009, 0], rot: [HALF, 0, PI], rough: 0.8 }); const hand = arm(st, g => myHand(g, 1, SKIN.skin, SLEEVE, 1.04, 1.5), [0.62, 1.02, 1.35], [0, 0.012, 0.07]); hand.off = () => { hand.visible = false; };
  const pile = st.put(g => blankPile(g, 9), [PILE[0], T, PILE[1]], [0, HALF, 0]); const done = st.put(g => flatPile(g, 4), [DONE[0], T, DONE[1]]); const pot = st.put(gluePot, [0.36, T, -0.3]); const brush0 = st.put(g => g.at(0, 0.012, 0, () => glueBrush(g), 0, 1.45), [0.24, T, -0.32], [0, 0.3, 0]);
  // the sheet as it lies on the pile: printed side up; it is turned over on the way
  const x0 = -WIDE / 2 + tab + s; const net = st.part({ geo: blank, at: [PILE[0], T + 0.052 + 0.0002, PILE[1]], rot: [0, HALF, PI], obj: 'net', tag: '인쇄된 종이판', min: 150, wall: 0.1, carry: { lift: 0.14, ry: 0 } }); under(net.node, side, x0 - s / 2, s * 0.8, h * 0.8); under(net.node, logo, x0 + l + s + l / 2, l * 0.9, h * 0.8);

  // ---------------------------------------------------------------- 1) 종이판 옮기기
  const seat = [C1 - x0, TOP, ZC]; st.step(0); st.allow('net'); await place(st, net, { to: { ...st.xy(seat) }, r: 200, zone: [230, 84], snap: false, hint: '<em>인쇄된 종이판</em>을 한 장 들어 작업대 가운데로 옮겨요 <small>글자가 아래로 가게 뒤집어 놓아요</small>' }); net.lock(); net.label('');
  await net.to({ at: [seat[0], TOP + 0.24, ZC], ry: 0, rz: PI, r: 0 }, 260); await net.to({ at: [seat[0], TOP + 0.24, ZC], rz: 0 }, 480, ease.io); await net.to({ at: seat }, 240); sfx.tap(); net.hide();
  V.mesh(draw(midWalls), { at: [C1, TOP, ZC] }).name = 'mid'; const left = V.group(); left.position.set(C1, TOP, ZC); V.mesh(draw(leftWall), { parent: left }); under(left, side, -s / 2, s * 0.8, h * 0.8); const right = V.group(); right.position.set(C2, TOP, ZC); V.mesh(draw(rightWall), { parent: right }); under(right, logo, l / 2, l * 0.9, h * 0.8); const mid = V.root.children.find(m => m.name === 'mid'); const turnL = (k) => { left.rotation.z = -k * PI; }; const turnR = (k) => { right.rotation.z = k * (PI - 0.012); right.position.y = TOP + k * 0.0012; };
  const fold = (q, c, w, dir, hint, step) => pull(st, { from: [c + dir * w, TOP, ZC + 0.02], to: [c - dir * w, TOP + 0.01, ZC + 0.02], arc: w * 0.9, obj: q, hand, min: 150, zone: [44, 74], sound: 'tap', hint, step });

  // ---------------------------------------------------------------- 2) 선 따라 접기
  const NEAR = { eye: [MID + 0.05, 1.6, 0.82], look: [MID + 0.05, 0.82, ZC + 0.02], fov: 45, table: T, wall: -0.42 }; st.step(1); await st.aim(NEAR, 700); await fold('fold', C2, l * 0.92, 1, '진한 줄이 <em>접는 선</em>이에요. 오른쪽 종이를 <em>선을 따라</em> 접었다 펴요 <small>미리 접어 두면 반듯하게 붙어요</small>', turnR); hand.off(); await sleep(250); await anim(520, k => turnR(1 - k), ease.io); sfx.tap();
  await fold('fold', C1, s + tab * 0.5, -1, '이번에는 왼쪽 종이를 <em>선을 따라</em> 안쪽으로 접어요', turnL); hand.off(); await sleep(150);
  const press = async (at, box, ms, hint, over) => { const p = st.part({ at, box, obj: 'press', min: 150 }); st.scene.appendChild(p.el); st.allow('press'); st.hint(hint); st.zone('press', p.x, p.y, 60, 72); st.guide('tap', p); let told = -1; await st.hold(p.el, ms, (k, down, edge) => { if (edge === 'start') { st.stopGuide(); sfx.pick(); hand.reach([at[0], at[1] + 0.004, at[2]]); } if (edge === 'stop') hand.off(); const n = Math.round(k * 10); if (n !== told) { told = n; if (k > 0) st.root.querySelector('.hs-hint-text').innerHTML = `${over} ${bar(k)}`; } }); st.stopGuide(); st.zone('press'); p.remove(); hand.off(); sfx.snap(); await sleep(200); };
  await press([C1 + 0.012, TOP + t, ZC], [-0.03, -0.005, -0.09, 0.03, 0.01, 0.09], 1300, '접은 자리를 손으로 <em>꾹 눌러</em> 선을 살려요 <small>누르고 있어요</small>', '접은 자리를 <em>꾹</em> 누르고 있어요');

  // ---------------------------------------------------------------- 3) 접착제
  const TX = C1 + s + tab / 2; const TY = TOP + t * 0.82; st.step(2); pot.visible = true; brush0.visible = false; await st.aim({ eye: [TX + 0.03, 1.42, 0.68], look: [TX + 0.02, 0.83, ZC + 0.012], fov: 40, table: T, wall: -0.42 }, 750);
  const N = 16; const L = h - 0.026; const blobs = Array.from({ length: N }, (_, i) => { const z = ZC - L / 2 + L * (i + 0.5) / N; const m = V.mesh(draw(g => g.skin((u, v) => { const a = u * 2 * PI; const r = (0.0085 + 0.0022 * Math.sin(a * 3 + i * 1.7)) * v; return [Math.cos(a) * r * 1.35, 0.0024 * (1 - v * v), -Math.sin(a) * r]; }, 18, 4, K.glue, { two: true })), { at: [TX, TY + 0.0006, z] }); m.visible = false; return { z, m }; });
  const plane = hullOf([{ geo: draw(g => g.patch([TX - 0.16, TY, ZC + 0.16], [0.32, 0, 0], [0, 0, -0.32], K.kraft, { max: 3 })) }]); const tip = '<em>겹치는 좁은 날개</em>에 접착제를 <em>빈틈없이</em> 발라요'; st.hint(`${tip} <small>꼼꼼히 발라야 상자가 터지지 않아요</small>`); st.guide('drag', st.xy([TX, TY, ZC - L / 2]), st.xy([TX, TY, ZC + L / 2])); st.scene.querySelectorAll('.zz').forEach(e => e.remove()); let told = -1;
  const tool = await sweep(st, { hull: plane, geo: glueBrush, kind: 'cloth', off: 0.001, from: [TX + 0.07, TY + 0.03, ZC - 0.06], work(q) { if (Math.abs(q.p[0] - TX) < 0.034) for (const b of blobs) if (!b.m.visible && Math.abs(b.z - q.p[2]) < 0.016) b.m.visible = true; const k = blobs.filter(b => b.m.visible).length / N; const n = Math.round(k * N); if (n !== told) { told = n; st.root.querySelector('.hs-hint-text').innerHTML = `${tip} ${bar(k)}`; } return k; } }); st.stopGuide(); tool.remove(); brush0.visible = true; await sleep(250);

  // ---------------------------------------------------------------- 4) 덮어서 누르기
  st.step(3); await st.aim(NEAR, 700); await fold('fold', C2, l * 0.92, 1, '접착제가 마르기 전에 오른쪽 종이를 <em>덮어요</em>', turnR); hand.off(); blobs.forEach((b) => { b.m.visible = false; }); await sleep(150); await press([TX, TOP + t + 0.003, ZC], [-0.03, -0.005, -0.09, 0.03, 0.01, 0.09], 2400, '붙은 자리를 손바닥으로 <em>꾹 눌러요</em> <small>떨어지지 않게 잠깐 누르고 있어요</small>', '접착제가 붙을 때까지 <em>꾹</em>'); const c = st.xy([MID, T, ZC]); st.sparkle(c.x, c.y); st.floatText(c.x, c.y - 120, '상자 하나 완성!'); await sleep(500);

  // ---------------------------------------------------------------- 5) 쌓기
  mid.visible = left.visible = right.visible = false; const one = st.part({ geo: g => flatPile(g, 1), at: [MID, T, ZC], obj: 'one', tag: '완성한 상자', min: 170, wall: 0.0, carry: { lift: 0.12 } }); board(st, l * 0.9, h * 0.8, 420, logo, { parent: one.node, at: [FLAT.w / 2 - l / 2, 0.0104, 0], rot: [-HALF, 0, 0], rough: 0.8 }); st.step(4); await st.aim(VIEW, 700); st.allow('one'); const top = [DONE[0], T + 4 * 0.0098, DONE[1]]; await place(st, one, { to: { ...st.xy(top), seat: { at: top, rx: 0, ry: 0, rz: 0, r: 0 } }, r: 170, zone: [120, 78], hint: '<em>완성한 상자</em>를 옆에 쌓인 상자 위에 <em>반듯하게</em> 쌓아요' }); one.lock(); one.label(''); sfx.thud(); await sleep(500);

  // ---------------------------------------------------------------- 6) 크기대로 정리하기
  st.step(5); st.view.dim?.(1); one.hide(); pile.visible = done.visible = pot.visible = brush0.visible = false; const say = (text, x, color) => board(st, 0.3, 0.11, 460, (q, W, H) => { q.fillStyle = color; q.fillRect(0, 0, W, H); fit(q, text, W / 2, H * 0.54, H * 0.6, 800, '#fff', W * 0.88); }, { at: [x, T + 0.07, -0.38], rot: [-0.35, 0, 0], rough: 0.5 }); say('← 작은 상자', -0.66, '#2f7d5a'); say('큰 상자 →', 0.66, '#2c5ea3');
  const SM = 0.56; const items = [[0.2, -0.16, SM], [-0.17, -0.12, 0.92], [-0.22, 0.24, SM], [0.18, 0.22, 0.92]].map(([x, z, k], i) => { const p = st.part({ geo: g => flatPile(g, 6, k, true, i + 3), at: [x, T, z], rot: [0, (i % 2 ? 1 : -1) * 0.06, 0], obj: 'bundle', min: 130, wall: 0.0, carry: { lift: 0.12, ry: 0 } }); p.big = k > 0.7; return p; });
  st.allow('bundle'); st.hint('사람들이 다니기 편하게 정리해요. <em>작은 상자는 왼쪽</em>, <em>큰 상자는 오른쪽</em>에 놓아요'); const spots = [{ at: [-0.66, T, 0.06], r: 210, zone: [120, 96] }, { at: [0.66, T, 0.06], r: 210, zone: [120, 96] }]; const n = [0, 0]; st.guide('drag', items[0], st.xy(spots[0].at));
  await Promise.all(items.map(async (p) => { const w = p.big ? 1 : 0; await sort(st, p, spots, w, () => (p.big ? '이건 <b>큰</b> 상자예요. <b>오른쪽</b>으로 가요' : '이건 <b>작은</b> 상자예요. <b>왼쪽</b>으로 가요'), { show: false }); const y = T + n[w]++ * 0.0605; await p.to({ at: [spots[w].at[0], y, spots[w].at[2]], ry: 0, r: 0 }, 260); sfx.thud(); })); await sleep(350);

  // ---------------------------------------------------------------- 7) 청소
  st.step(6); const flat = hullOf([{ geo: draw(g => g.patch([-0.88, T, 0.44], [1.76, 0, 0], [0, 0, -0.88], K.kraft, { max: 3 })) }]); const bits = scatter(st, flat, [[-0.36, T - 0.01, -0.2, 0.36, T + 0.01, 0.34]], 14, (node, r, i) => V.mesh(draw(g => scrap(g, i + 2)), { parent: node }), 7); const clean = '<em>작업한 자리</em>에 남은 종이 조각을 쓸어요'; st.hint(`${clean} <small>누른 채 이리저리 쓸어요</small>`); st.guide('drag', st.xy([-0.3, T, 0.1]), st.xy([0.3, T, 0.1])); let seen = -1;
  const broom = await sweep(st, { hull: flat, geo: handBrush, kind: 'cloth', off: 0.001, from: [0.2, T + 0.05, 0.33], rest: () => bits.find(o => o.left > 0)?.p, work(q, dt) { const k = clearNear(bits, q.p, 0.1, dt * 9); const v = Math.round(k * 14); if (v !== seen) { seen = v; st.root.querySelector('.hs-hint-text').innerHTML = `${clean} ${bar(k)}`; } return k; } }); st.stopGuide(); broom.remove(); void Geo;
  sfx.great(); const e = st.xy([0, T, 0.05]); st.sparkle(e.x, e.y, 12); st.floatText(e.x, e.y - 140, '깨끗하게 정리했어요!'); await sleep(1000);
  await st.result({ head: '종이상자를 완성했어요! 📦', rows: [['만드는 순서', '접기 → 접착제 → 꾹 누르기 → 쌓기'], ['정리', '작은 상자는 왼쪽, 큰 상자는 오른쪽'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
