// 바퀴 닦기 (사실적인 화면): 스팀 → 회색 걸레 → 타이어 광택제 → 솔로 휠 틈새 5곳.
import { sfx, sleep, clamp } from '../stage.js';
import { STEPS } from '../kits/wash-wheel.js';
import { rub, score } from '../kits/common.js';
import { P, DIRT, WET, WAX, bar, carHull, film, flecks, settle, share, sight, steamer, sweep, tray } from './lib/wash.js';
import { CAR } from '../../world/real/wash-car.js';
import { surf } from '../../world/real/geo.js';

const C = [CAR.wx + 0.1, CAR.r, CAR.zf]; const near = p => Math.hypot(p[1] - C[1], p[2] - C[2]); const AT = [1.32, 0, 2.02]; const RY = 0.95;
export const setup = { icon: '🛞', sheet: '바퀴 닦는 순서', steps: STEPS, view: { eye: [2.22, 0.92, 2.28], look: [0.98, 0.33, 1.42], fov: 42, table: 0.34, wall: 1.3, room: [1.0, 0.4, 3.0, 3.0], center: [1.0, 0.35, 1.5], ext: 1.2 } };
const TOOLS = [{ key: 'gun', geo: g => g.at(0, 0.06, -0.2, () => P.steamGun(g)), x: -0.24, tag: '스팀 건' }, { key: 'grey', geo: g => P.towel(g, 2, 0.15, 0.12), x: -0.07, z: 0.05, tag: '바퀴' }, { key: 'blue', geo: g => P.towel(g, 0, 0.15, 0.12), x: 0.1, z: 0.05, tag: '물기' }, { key: 'shine', geo: g => g.box(0.1, 0.04, 0.07, 0, 0, 0, P.M.sponge, { bev: 0.012 }), x: 0.24, z: 0.05, tag: '광택제' }, { key: 'brush', geo: g => P.detailBrush(g), x: 0.02, z: -0.17, ry: 0.5, tag: '작은 솔' }];
const WHY = { gun: '스팀은 다 뿌렸어요', grey: '회색 걸레는 <b>스팀을 뿌린 다음</b>에 써요', blue: '파란 걸레는 <b>차 몸</b>에만 써요. 바퀴에 쓰면 더러워져요', shine: '광택제는 <b>물기를 닦은 다음</b> 발라요', brush: '솔은 <b>마지막</b>에 틈새를 닦을 때 써요' };

export async function run(task, st) {
  const V = st.view; const { skin } = V; skin.finish(); const steam = steamer(st); const t = tray(st, AT, TOOLS, { w: 0.7, d: 0.46, h: 0.37, ry: RY });
  for (const i of skin.region(p => near(p) < 0.4 && p[0] > 0.6)) { skin.v[i * 3] = 0.85; skin.v[i * 3 + 1] = 0; skin.v[i * 3 + 2] = 0; skin.put(i); } skin.dirty = true; // brake dust and mud came back while driving in
  const gaps = Array.from({ length: 5 }, (_, i) => { const a = i * 2 * Math.PI / 5 + Math.PI / 5; const p = [C[0] - 0.045, C[1] + Math.cos(a) * 0.135, C[2] + Math.sin(a) * 0.135]; const g = V.group(); g.position.set(...p); g.rotation.set(0, 0, -Math.PI / 2); const m = film(st, flecks(surf('#4a443c', 0.95), 20 + i), 0.72, { parent: g }); m.scale.set(0.05, 0.2, 0.05); return { p, m }; });
  const work = async (i, key, hint, tip, o) => { st.step(i); await t.pick(key, hint, WHY); const list = sight(st, o.where); st.hint(`${tip} <small>바퀴를 누른 채 빙글빙글 돌려요</small>`); st.guide('drag', st.xy([C[0], C[1] + 0.2, C[2] - 0.15]), st.xy([C[0], C[1] - 0.18, C[2] + 0.18])); let shown = -1; const r = await sweep(st, { hull: carHull(), from: [AT[0], 0.5, AT[2]], ...o, rest: () => skin.undone(list, o.ch, o.ok), work(h, dt, m) { o.work(h, dt, m); const k = share(skin, list, o.ch, o.ok) / o.goal; const q = Math.round(k * 20); if (q !== shown) { shown = q; st.root.querySelector('.hs-hint-text').innerHTML = `${tip} ${bar(k)}`; } return k; } }); st.stopGuide(); r.remove(); t.back(key); };
  await work(0, 'gun', '먼저 <em>스팀 건</em>을 골라요', '바퀴의 <em>흙먼지</em>를 스팀으로 녹여요', { geo: P.steamGun, kind: 'gun', off: 0.2, hose: { to: [1.5, 2.6, 0.4], s: P.M.hoseRed }, sound: 'steam', where: p => near(p) < 0.345 && p[0] > 0.7, ch: DIRT, ok: v => v < 0.2, goal: 0.78, work: (h, dt, { tip }) => { steam.jet(tip, h, dt, 0.8); skin.brush(h.p, 0.13, (v, o, k) => { v[o] = Math.max(0, v[o] - dt * 7 * k); v[o + 1] = Math.min(1, v[o + 1] + dt * 7 * k); }); } });
  const round = p => near(p) < 0.42 && p[0] > 0.6; await settle(skin, round, (v, o, k) => { v[o] -= v[o] * k; v[o + 1] += (0.9 - v[o + 1]) * k; }, 350);
  await work(1, 'grey', '바퀴에는 <em>회색 걸레</em>를 써요. 골라 볼까요?', '바퀴의 <em>물기</em>를 닦아요', { geo: g => P.wiper(g, 2, 0.17, 0.14), kind: 'cloth', off: 0.006, where: p => near(p) < 0.345 && p[0] > 0.7, ch: WET, ok: v => v < 0.25, goal: 0.76, work: (h, dt) => skin.brush(h.p, 0.11, (v, o, k) => { v[o + 1] = Math.max(0, v[o + 1] - dt * 15 * k); }) });
  await settle(skin, round, (v, o, k) => { v[o + 1] -= v[o + 1] * k; }, 350);
  const rubber = p => near(p) > 0.245 && near(p) < 0.345 && p[0] > 0.7; await work(2, 'shine', '<em>광택제</em> 묻힌 스펀지를 골라요', '검은 <em>타이어</em>를 따라 광택제를 발라요', { geo: g => g.box(0.09, 0.035, 0.06, 0, 0, 0, P.M.sponge, { bev: 0.012 }), kind: 'cloth', off: 0.004, where: rubber, ch: WAX, ok: v => v > 0.5, goal: 0.76, work: (h, dt) => skin.brush(h.p, 0.1, (v, o, k) => { const r = Math.hypot(skin.pos[o + 1] - C[1], skin.pos[o + 2] - C[2]); if (r > 0.24 && r < 0.35) v[o + 2] = Math.min(1, v[o + 2] + dt * 15 * k); }) });
  await settle(skin, rubber, (v, o, k) => { v[o + 2] += (1 - v[o + 2]) * k; }, 350);

  // ---------------------------------------------------------------- 휠 틈새
  st.step(3); await t.pick('brush', '이제 <em>작은 솔</em>을 골라요', { ...WHY, grey: '걸레는 틈새에 <b>들어가지 않아요</b>. 솔을 써요', shine: '광택제는 다 발랐어요' }); await st.aim({ eye: [1.95, 0.62, 1.72], look: [0.9, 0.335, 1.24], fov: 36, table: 0.34, wall: 1.3 }, 600);
  const b = st.part({ geo: P.detailBrush, at: [1.12, 0.3, 1.5], rot: [0, 1.25, 0], obj: 'brush2', min: 130 }); b.path = (x, y) => { const h = carHull().hit(st.lens.eye, st.lens.ray(x, y)); return h ? [Math.max(h.p[0], C[0] - 0.05) + 0.01, h.p[1], h.p[2]] : b.p; };
  for (const [i, g] of gaps.entries()) { st.scene.appendChild(b.el); st.allow('brush2'); const p = st.xy(g.p); st.hint(`<em>솔</em>로 휠 <em>틈새</em>를 문질러요. 빈틈없이! <span class="hs-need">${i} / 5</span>`); st.zone('gap', p.x, p.y, 58, 58); if (!i) st.guide('drag', b, p); await rub(st, b, { at: () => p, r: 105, need: 260, keepOn: true, snap: true, progress: k => g.m.set(clamp(1 - k, 0, 1)) }); g.m.set(0); st.zone('gap'); st.stopGuide(); st.sparkle(p.x, p.y, 4); }
  b.lock(); b.hide(); await st.aim(setup.view, 600); sfx.great(); const c = st.xy(C); st.sparkle(c.x, c.y, 10); st.floatText(c.x, c.y - 170, '빈틈없이 깨끗해요!'); await sleep(1100);
  await st.result({ head: '바퀴 닦기 끝! 🛞', rows: [['순서', '스팀 → 닦기 → 광택제 → 틈새'], ['회색 걸레', '바퀴 전용'], ['휠 틈새', '5곳'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
