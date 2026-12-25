// 배식대 준비 (사실적인 화면): 소독제 뿌리고 닦기 → 보온 스위치 → 음식 통을 이름표 칸에 → 배식 도구. 순서와 점수는 ../kits/meal-serveprep.js와 같아요.
import { sfx, sleep, clamp, ease, anim } from '../stage.js';
import { STEPS } from '../kits/meal-serveprep.js';
import { rub, score, shuffle } from '../kits/common.js';
import { SERVE, SWITCH, foodPan, heatSwitch } from '../../world/real/meal-props.js';
import { T, blot, ladle, ragCloth, ricePaddle, sprayBottle, tongs, trolley } from '../../world/real/meal-tools.js';
import { pillow } from '../../world/real/cafe-props.js';
import { puff } from './lib/cafe.js';
import { card, film } from './lib/meal.js';

const D = SERVE.T; const CART = [0, 0, 1.06]; const CH = 0.6; const PH = 0.15; const WELLS = ['rice', 'soup', 'kimchi', 'meat'].map((k, i) => ({ k, l: ['밥', '국', '김치', '불고기'][i], at: [SERVE.wells[i], D, SERVE.wz] }));
const PLACES = [[-0.68, -0.2], [-0.68, 0.22], [-0.12, -0.2], [-0.12, 0.22]].map(([x, z]) => [x, CH + PH + 0.002, CART[2] + z]); const SPRAY = { at: [0.83, CH, 0.9], rx: 0, ry: 0.5, rz: 0 }; const RAG = [0.8, CH, 1.24]; const bench = i => ({ at: [0.28 + i * 0.12, CH + 0.03, 0.86], rx: 1.05, ry: 0, rz: 0 });
const TOOLS = [{ k: 'paddle', geo: ricePaddle, for: ['rice'] }, { k: 'ladle', geo: ladle, for: ['soup'] }, { k: 'tongs', geo: tongs, for: ['kimchi', 'meat'] }, { k: 'tongs2', geo: tongs, for: ['kimchi', 'meat'] }];
const WHY = { paddle: '<b>주걱</b>은 밥을 푸는 도구예요', ladle: '<b>국자</b>는 국을 뜨는 도구예요', tongs: '<b>집게</b>는 반찬을 집는 도구예요', tongs2: '<b>집게</b>는 반찬을 집는 도구예요' };
export const setup = { icon: '🍱', sheet: '배식대 준비 순서', steps: STEPS, view: { eye: [0, 1.98, 2.2], look: [0, 0.68, 0.46], fov: 51, table: CH, wall: 0.1, clear: true, room: [-1.5, 0.5, 1.5, 2.5], center: [0, 0.8, 0.5], ext: 1.5 } };

export async function run(task, st) {
  const V = st.view; st.put(g => trolley(g, 1.96, 0.94, CH), CART); WELLS.forEach(w => card(st, w.l, 0.2, 0.066, [w.at[0], D + 0.036, SERVE.wz - SERVE.gd / 2 - 0.04])); const cut = st.put(g => heatSwitch(g, false)); const lit = st.put(g => heatSwitch(g, true)); lit.visible = false;
  const DIRT = [[-1.2, 0, 0.05], [-0.62, 0.14, 0.05], [-0.62, -0.06, 0.035], [0.02, 0.2, 0.05], [0.0, -0.02, 0.04], [0.62, 0.1, 0.055], [1.21, 0.12, 0.05], [-0.95, 0.325, 0.045], [0.35, 0.33, 0.05], [0.95, 0.325, 0.04]]; const dirt = DIRT.map(([x, z, s], i) => { const m = film(st, blot(T.grease, 20 + i, 0.3), 0.78, { at: [x, D + 0.0012, z] }); m.scale.set(Math.abs(z) > 0.3 ? s * 2 : s * 0.7, s * 0.3, Math.abs(z) > 0.3 ? s * 0.5 : s); m.base = [x, z]; return m; });
  const mist = [-0.85, 0, 0.85].map((cx, j) => { const m = film(st, g => { for (let i = 0; i < 46; i++) { const x = cx + (((i * 0.618 + j * 0.3) % 1) - 0.5) * 0.9; const onRim = i % 2; const bar = [-1.23, -0.62, 0, 0.62, 1.23].reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)); pillow(g, 0.007, 0.003, 0.007, onRim ? x : bar + (((i * 7) % 9) / 9 - 0.5) * 0.06, D + 0.0005, onRim ? (i % 4 === 1 ? 0.326 : -0.15) + (((i * 5) % 7) / 7 - 0.5) * 0.03 : -0.12 + ((i * 0.37) % 1) * 0.42, T.water, { e: 1, nu: 8, nv: 5 }); } }, 0.85); m.set(0); return m; });
  const spray = st.part({ geo: sprayBottle, at: SPRAY.at, rot: [0, SPRAY.ry, 0], obj: 'spray', wall: 0.2, carry: { lift: 0.1, ry: 0 }, min: 100 }); const rag = st.part({ geo: g => ragCloth(g), at: RAG, obj: 'cloth', min: 110, carry: { lift: 0.02 } });
  const seat = shuffle(PLACES); const bins = WELLS.map((w, i) => ({ ...w, home: { at: seat[i], rx: 0, ry: 0, rz: 0 }, p: st.part({ geo: g => foodPan(g, w.k), at: seat[i], obj: 'bin', wall: 0.1, carry: { lift: 0.18 } }) })); const tools = TOOLS.map((t, i) => ({ ...t, home: bench(i), p: st.part({ geo: t.geo, at: bench(i).at, rot: [bench(i).rx, 0, 0], obj: 'tool', wall: 0.05, carry: { lift: 0.18, rx: 0 }, min: 92 }) }));

  // ---------------------------------------------------------------- 1) 소독·닦기
  st.step(0); st.allow('spray'); st.hint('<em>소독제</em>를 배식대 위로 가져가 뿌려요'); const mid = st.xy([0, D, 0.1]); st.zone('top', mid.x, mid.y, 480, 70); st.guide('drag', st.xy([SPRAY.at[0], CH + 0.1, SPRAY.at[2]]), mid); await st.drag(spray, { zones: [{ ...mid, r: 420 }], anchor: () => ({ x: mid.x + (spray.x - mid.x) * 0.6, y: spray.y }) }); st.stopGuide(); st.zone('top');
  for (let i = 0; i < 3; i++) { await spray.to({ at: [-0.72 + i * 0.85, D + 0.2, 0.2], ry: 0, rz: 0.3 }, 260); sfx.steam(160); puff(st, [-0.87 + i * 0.85, D + 0.2, 0.15], 3, { size: 0.7, up: -60, spread: 50 }); await anim(170, t => mist[i].set(t)); } await spray.to({ ...SPRAY }, 340); spray.lock();
  st.allow('cloth'); st.hint('<em>행주</em>로 배식대를 구석구석 <em>문질러</em> 닦아요'); st.guide('drag', rag, st.xy([-0.2, D, 0.2])); rag.path = (x, y) => { const q = st.lens.fold(x, y, { floor: D + 0.003, wall: -0.12 }); return q[2] > 0.5 ? st.lens.fold(x, y, { floor: CH + 0.03, wall: 0.45 }) : [clamp(q[0], -1.2, 1.2), D + 0.003, clamp(q[2], -0.1, 0.3)]; }; const left = new Set(dirt);
  await rub(st, rag, { at: () => (rag.p[1] > D - 0.01 ? { x: rag.x, y: rag.y } : st.xy([clamp(rag.p[0], -1.2, 1.2), D, 0.15])), r: 80, need: 2000, progress: (k) => { for (const m of left) if (Math.hypot(m.base[0] - rag.p[0], m.base[1] - rag.p[2]) < 0.17 && k > 0.12) { left.delete(m); m.gone = k; } dirt.forEach(m => m.set(m.gone != null ? clamp(1 - (k - m.gone) * 6, 0, 1) : clamp((1 - k) * 2.2, 0, 1))); mist.forEach(m => m.set(1 - k)); } }); dirt.forEach(m => m.set(0)); mist.forEach(m => m.set(0));
  st.stopGuide(); rag.path = null; rag.lock(); sfx.ok(); st.sparkle(mid.x - 250, mid.y); st.sparkle(mid.x + 250, mid.y); await rag.hop(RAG, 420, 0.1);

  // ---------------------------------------------------------------- 2) 보온
  st.step(1); const s = SWITCH; const sw = st.press([[-0.04, -0.05], [0.04, -0.05], [0.04, 0.07], [-0.04, 0.07]].map(([x, y]) => [s[0] + x, s[1] + y, s[2]]), 'switch', { min: 110 }); st.allow('switch'); st.hint('<em>보온 스위치</em>를 눌러 켜요 <small>음식이 식지 않게 해요</small>'); st.guide('tap', sw); await st.tap(sw.el); st.stopGuide(); sfx.tap(); cut.visible = false; lit.visible = true; sw.on(false); let next = 0; V.onTick((dt, t) => { if (t > next) { next = t + 520; puff(st, [SERVE.wells[Math.floor(Math.random() * 4)] + (Math.random() - 0.5) * 0.2, D + 0.02, 0.1], 1, { size: 0.8, up: 90, spread: 30 }); } });

  // ---------------------------------------------------------------- 3) 음식 통
  st.step(2); st.allow('bin'); st.hint('카트의 <em>음식 통</em>을 <em>이름표</em>가 같은 칸에 넣어요'); const wells = WELLS.map(w => ({ ...st.xy(w.at), r: 120 })); st.guide('drag', bins[0].p, wells[0]);
  await Promise.all(bins.map(async (b, i) => {
    for (;;) { const z = await st.drag(b.p, { zones: wells, right: i }); st.stopGuide(); if (z === i) break; st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">이 칸은 <b>${WELLS[z].l}</b> 자리예요. <b>${b.l}</b> 통은 <b>${b.l}</b> 이름표 칸에!</span>`, 2000); await b.p.to(b.home, 340, ease.back); }
    wells[i].used = true; b.p.lock(); await b.p.to({ at: [b.at[0], D + 0.06, b.at[2]] }, 180); await b.p.to({ at: [b.at[0], D + 0.0015, b.at[2]] }, 150, ease.io); sfx.clink();
  }));

  // ---------------------------------------------------------------- 4) 도구
  st.step(3); st.allow('tool'); st.hint('<em>배식 도구</em>를 알맞은 음식 통에 놓아요 <small>주걱, 국자, 집게</small>'); const spots = WELLS.map(w => ({ ...st.xy([w.at[0], D + 0.02, w.at[2]]), r: 115, k: w.k })); st.guide('drag', tools[1].p, spots[1]);
  await Promise.all(tools.map(async (t) => {
    let z; for (;;) { z = await st.drag(t.p, { zones: spots, right: () => spots.findIndex(q => !q.used && t.for.includes(q.k)) }); st.stopGuide(); if (t.for.includes(spots[z].k)) { spots[z].used = true; break; } st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${WHY[t.k]}. ${WELLS[z].l}에는 다른 도구가 맞아요</span>`, 2000); await t.p.to(t.home, 320, ease.back); }
    t.p.lock(); const w = WELLS[z].at; await t.p.to({ at: [w[0] + 0.05, D + (z === 1 ? -0.03 : -0.02), w[2] + 0.02], rx: 0.12, ry: 0.35 }, 220); sfx.clink();
  }));
  sfx.great(); const c = st.xy([0, D + 0.3, 0]); st.floatText(c.x, c.y, '배식 준비 완료!'); await sleep(1100);
  await st.result({ head: '배식대 준비 끝! 🍱', rows: [['소독', '뿌리고 닦기'], ['보온', '켜짐'], ['음식 통', '밥 · 국 · 김치 · 불고기'], ['도구', '주걱 · 국자 · 집게 2개'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
