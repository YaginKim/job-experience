// 식판 세척 (사실적인 화면): 잔반 털기 → 애벌 세척 → 세척기에 꽂기(3개) → 시작 → 헹굼 온도 80℃ 확인. 순서와 점수는 ../kits/meal-dish.js와 같아요.
import { draw as drawn } from './stage3.js';
import { sfx, sleep, anim, clamp, ease } from '../stage.js';
import { STEPS } from '../kits/meal-dish.js';
import { rub, score } from '../kits/common.js';
import { DISH, M, TRAY_Y, dishHood, mealTray, sprayGun } from '../../world/real/meal-props.js';
import { T, blot, leftovers, pegBasket, trolley, wasteBin } from '../../world/real/meal-tools.js';
import { puff } from './lib/cafe.js';
import { FONT, HALF, board, card, film } from './lib/meal.js';

const BIN = [-1.2, 0, 0.3]; const CART = [-1.78, 0, 0.3]; const CH = 0.72; const SINK = { at: [-0.36, DISH.T + 0.012, 0.02], rx: 0.16, ry: 0, rz: 0 }; const GUN = { at: DISH.gun, rx: 0, ry: 0, rz: 0 }; const PILE = i => ({ at: [CART[0], CH + i * 0.03, CART[2]], rx: 0, ry: 0.05 * (i - 1), rz: 0 }); const SLOT = i => ({ at: [DISH.x - 0.13 + i * 0.125, DISH.base + 0.246, DISH.z], rx: 0, ry: 0, rz: HALF - 0.12 }); const UP = 0.46;
const WHY = ['먼저 <b>잔반통</b>에 남은 음식을 털어요', '<b>애벌 세척</b>으로 먼저 헹궈야 세척기가 깨끗하게 씻어요', '<b>세척기</b>에 넣을 차례예요']; const P = DISH.panel; const PW = 0.5; const PHH = 0.25;
export const setup = { icon: '🍽', sheet: '식판 세척 순서', steps: STEPS, view: { eye: [-0.66, 1.98, 1.86], look: [-0.66, 0.84, 0.1], fov: 52, table: DISH.T, wall: 0, clear: true, room: [-2.3, 0.42, 1.0, 2.2], center: [-0.6, 0.9, 0.1], ext: 1.6 } };

export async function run(task, st) {
  const V = st.view; st.put(g => wasteBin(g, 0), BIN); st.put(g => trolley(g, 0.5, 0.42, CH), CART); card(st, '식판 수거대', 0.36, 0.08, [CART[0], CH - 0.06, CART[2] + 0.216], { rot: [0, 0, 0] }); card(st, '애벌 세척대', 0.34, 0.075, [-0.36, DISH.T - 0.05, 0.362], { rot: [0, 0, 0] }); st.put(pegBasket, [DISH.x, DISH.base + 0.026, DISH.z]);
  const hood = V.group(); hood.position.set(DISH.x, DISH.base + 0.005 + UP, DISH.z); V.mesh(drawn(g => dishHood(g)), { parent: hood }); const panel = board(st, PW, PHH, 1000, (x, w, h, o = {}) => {
    const { t = null, mode = '대기', k = 0, hot = false, lit = '' } = o; x.fillStyle = '#16232e'; x.fillRect(0, 0, w, h); x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#9fd4f0'; x.font = FONT(h * 0.12, 700); x.fillText('식기 세척기', w * 0.05, h * 0.14); x.fillStyle = '#fff'; x.font = FONT(h * 0.16, 800); x.fillText(mode, w * 0.05, h * 0.36); x.textAlign = 'right'; x.font = FONT(h * 0.32, 800); x.fillStyle = hot ? '#7cf0a0' : '#ffb35c'; x.fillText(t == null ? '--℃' : `${t}℃`, w * 0.95, h * 0.27); x.fillStyle = '#34444f'; x.fillRect(w * 0.05, h * 0.5, w * 0.9, h * 0.06); x.fillStyle = '#4fd08a'; x.fillRect(w * 0.05, h * 0.5, w * 0.9 * k, h * 0.06);
    for (const [u, name, c] of [[0.05, '시작', '#2e9e5b'], [0.53, '온도 확인', '#2f78c4']]) { x.fillStyle = c; x.globalAlpha = lit && lit !== name ? 0.45 : 1; x.beginPath(); x.roundRect(w * u, h * 0.64, w * 0.42, h * 0.28, h * 0.05); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = FONT(h * 0.17, 800); x.fillText(name, w * (u + 0.21), h * 0.79); x.globalAlpha = 1; }
  }, { at: [P[0], P[1], P[2] + 0.003], rough: 0.25 }); const button = (u, obj) => st.press([[u, 0.64], [u + 0.42, 0.64], [u + 0.42, 0.92], [u, 0.92]].map(([a, b]) => [P[0] + (a - 0.5) * PW, P[1] + (0.5 - b) * PHH, P[2]]), obj, { min: 90 }); const start = button(0.05, 'start'); const check = button(0.53, 'ok');

  const GRIME = [[-0.09, 0.06, 0.035], [-0.02, -0.07, 0.03], [0.06, 0.05, 0.04], [0.14, -0.08, 0.03], [0.02, 0.0, 0.02], [-0.16, -0.05, 0.022], [0.16, 0.08, 0.018]];
  const trays = [0, 1, 2].map((i) => { const h = PILE(i); const p = st.part({ geo: g => mealTray(g), at: h.at, rot: [0, h.ry, 0], obj: `tray${i}`, wall: -0.05, carry: { lift: 0.12 } }); p.rest = h; p.food = V.mesh(drawn(g => leftovers(g, i + 1)), { parent: p.node }); p.grime = GRIME.map(([x, z, s], n) => { const m = film(st, blot(T.grease, 30 + n + i * 9, 0.3), 0.6, { parent: p.node, at: [x, TRAY_Y + 0.0035, z] }); m.scale.set(s, s * 0.2, s * 0.7); return m; }); return p; }).reverse(); // the topmost first
  const gun = st.part({ geo: sprayGun, at: GUN.at, obj: 'hose', wall: 0.02, carry: { lift: 0 }, min: 100 }); const jet = film(st, g => { for (let i = 0; i < 17; i++) { const a = i * 2.4; const q = Math.sqrt(i / 17); g.rod([Math.cos(a) * q * 0.018, -0.15, Math.sin(a) * q * 0.018], [Math.cos(a) * q * 0.085, -0.4, Math.sin(a) * q * 0.07], 0.0016, T.water, { seg: 5, caps: false }); } }, 0.6, { parent: gun.node }); jet.visible = false; const hose = V.mesh(drawn(g => g.at(0, 0, 0, () => g.cyl(0.011, 1, 0, 0, 0, M.rubber, { seg: 14 }), 0, HALF))); const end = [GUN.at[0], GUN.at[1] + 0.026, GUN.at[2]]; const top = st.v3.clone(); V.onTick(() => { const [x, y, z] = gun.p; const d = Math.hypot(x - end[0], y + 0.02 - end[1], z - end[2]); hose.visible = d > 0.012; if (!hose.visible) return; hose.position.set(...end); hose.parent.updateWorldMatrix(true, false); hose.lookAt(hose.parent.localToWorld(top.set(x, y + 0.02, z))); hose.scale.z = d; }); V.onTick((dt, t) => { if (jet.visible) jet.rotation.y = t * 0.03; });
  const zones = [{ ...st.xy([BIN[0], 0.62, BIN[2]]), r: 135 }, { ...st.xy(SINK.at), r: 130 }, { ...st.xy([DISH.x, DISH.base + 0.14, 0.05]), r: 150 }];

  for (let i = 0; i < trays.length; i++) {
    const p = trays[i]; st.scene.appendChild(p.el); st.allow(`tray${i}`); p.el.setAttribute('data-obj', `tray${i}`);
    for (let stage = 0; stage < 3; stage++) {
      st.step(stage); st.hint([`<em>식판</em>을 <em>잔반통</em>으로 가져가 남은 음식을 털어요 <small>${i + 1} / ${trays.length}</small>`, '식판을 <em>애벌 세척대</em>에 놓아요', '헹군 식판을 <em>세척기</em> 칸에 꽂아요'][stage]); if (i === 0) st.guide('drag', p, zones[stage]);
      for (;;) { const z = await st.drag(p, { zones, right: stage, slow: false }); st.stopGuide(); if (z === stage) break; st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${WHY[stage]}</span>`, 2000); await p.to(stage === 0 ? p.rest : stage === 1 ? { at: [BIN[0], 0.82, BIN[2]], rx: 0, ry: 0, rz: 0 } : SINK, 320, ease.back); }
      if (stage === 0) { // tipped over the bin, the food slides off
        await p.to({ at: [BIN[0] + 0.07, 0.83, BIN[2]], rz: 1.05, rx: 0, ry: 0 }, 240); sfx.thud(); V.root.attach(p.food); const f = p.food.position.clone(); const r = p.food.rotation.clone(); await anim(340, (t) => { const e = t * t; p.food.position.set(f.x + (BIN[0] - f.x) * t, f.y + (0.315 + i * 0.018 - f.y) * e, f.z + (BIN[2] - f.z) * t); p.food.rotation.set(r.x * (1 - t), r.y + t * i * 1.9, r.z * (1 - t)); p.food.scale.setScalar(1 - 0.32 * t); }, v => v); await p.to({ rz: 0.8 }, 80); await p.to({ rz: 1.05 }, 80); await p.to({ at: [BIN[0], 0.82, BIN[2]], rz: 0 }, 200);
      } else if (stage === 1) {
        await p.to({ ...SINK }, 200); p.el.style.pointerEvents = 'none'; st.allow('hose'); st.hint('<em>물 호스</em>를 식판 위로 가져가 <em>문질러</em> 헹궈요'); const c = st.xy([SINK.at[0], SINK.at[1] + 0.2, SINK.at[2]]); const s = st.xy(SINK.at); st.zone('sink', s.x, s.y, 130, 70); if (i === 0) st.guide('drag', st.xy([GUN.at[0], GUN.at[1] - 0.08, GUN.at[2]]), s);
        gun.path = (x, y) => { const q = st.lens.fold(x, y, { floor: DISH.T + 0.38, wall: -0.02 }); return [clamp(q[0], -0.75, 0.1), clamp(q[1], DISH.T + 0.38, 1.4), clamp(q[2], -0.1, 0.2)]; }; let water = null; let idle = 0; const quiet = V.onTick(() => { if (water && performance.now() - idle > 420) { water.stop(); water = null; jet.visible = false; } }); void c;
        await rub(st, gun, { at: () => ({ x: st.xy([SINK.at[0], DISH.T + 0.38, 0.02]).x, y: st.xy([SINK.at[0], DISH.T + 0.38, 0.02]).y }), r: 170, need: 700, progress: (k) => { idle = performance.now(); water ??= sfx.pour(); jet.visible = true; p.grime.forEach((m, n) => m.set(clamp((1 - k) * 2 - (n % 4) * 0.25, 0, 1))); } });
        quiet(); water?.stop(); water = null; jet.visible = false; p.grime.forEach(m => m.set(0)); st.zone('sink'); st.stopGuide(); gun.path = null; await gun.to({ ...GUN, r: 0 }, 260, ease.io); p.el.style.pointerEvents = ''; st.allow(`tray${i}`);
      } else { p.lock(); const s = SLOT(i); await p.to({ at: [s.at[0], s.at[1] + 0.16, s.at[2] + 0.1], rx: 0, ry: 0, rz: s.rz }, 260); await p.to(s, 180, ease.io); sfx.clink(); }
    }
  } gun.lock();

  // ---------------------------------------------------------------- 4) 시작
  st.step(3); await st.aim({ table: DISH.T, wall: 0, eye: [0.34, 1.4, 1.4], look: [0.34, 0.8, 0.1], fov: 47 }, 700); st.allow('start'); panel.redraw({ lit: '시작' }); st.hint('세척기 <em>시작</em> 버튼을 눌러요'); st.guide('tap', start); await st.tap(start.el); st.stopGuide(); start.on(false); await anim(420, (t) => { hood.position.y = DISH.base + 0.005 + UP * (1 - t); }, ease.io); sfx.thud(); const motor = sfx.grind(); let next = 0; const steam = V.onTick((dt, t) => { if (t > next) { next = t + 420; puff(st, [DISH.x + (Math.random() - 0.5) * 0.5, DISH.base + 0.05, 0.3], 1, { size: 0.9, up: 130, spread: 50 }); } });
  for (let k = 0; k <= 20; k++) { panel.redraw({ mode: '세척 중', t: Math.round(50 + k / 2), k: k / 40, lit: '온도 확인' }); await sleep(70); }

  // ---------------------------------------------------------------- 5) 온도 확인
  st.step(4); st.allow('ok'); st.hint('헹굼 온도가 <em>80℃ 이상</em>이 되면 <em>온도 확인</em>을 눌러요 <small>뜨거운 물로 소독해요</small>'); let t = 60; let wait = 0; const heat = V.onTick((dt) => { wait += Math.min(dt, 0.1); if (wait < 0.18) return; wait = 0; if (t < 86) { t += 1; panel.redraw({ mode: '헹굼 (소독)', t, k: 0.5 + (t - 60) / 52, hot: t >= 80, lit: '온도 확인' }); } });
  st.help(() => (t >= 80 ? check : false)); await new Promise((res) => { check.el.addEventListener('pointerdown', function h(e) { e.preventDefault(); if (t < 80) { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">아직 <b>${t}℃</b>예요. <b>80℃ 이상</b>이 되어야 소독이 돼요. 조금 기다려요</span>`, 1800); return; } check.el.removeEventListener('pointerdown', h); res(); }); });
  heat(); motor.stop(); steam(); check.on(false); panel.redraw({ mode: '소독 완료 ✔', t, k: 1, hot: true }); await anim(500, (k) => { hood.position.y = DISH.base + 0.005 + UP * k; }, ease.io); puff(st, [DISH.x, DISH.base + 0.2, 0.2], 8, { size: 1.4 }); sfx.great(); const c = st.xy([DISH.x, DISH.base + 0.4, 0.2]); st.floatText(c.x, c.y, `${t}℃ 확인!`); await sleep(1100);
  await st.result({ head: '식판 세척 끝! 🍽', rows: [['씻은 식판', `${trays.length}개`], ['순서', '잔반 → 애벌 세척 → 세척기'], ['헹굼 온도', `${t}℃ (80℃ 이상 확인)`], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
