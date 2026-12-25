// 발판 세척 (사실적인 화면): 먼지 털기 → 스팀 → 물기 닦기 → 건조대에 걸기.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/wash-mat.js';
import { place, score } from '../kits/common.js';
import { P, T, bar, blot, clearNear, draw, dustPatch, film, hullOf, scatter, steamer, sweep, tray } from './lib/wash.js';
import { floorMat } from '../../world/real/wash-car.js';
import { surf } from '../../world/real/geo.js';

const SAND = surf('#8b7d68', 0.95); const GRIME = surf('#5b4a37', 0.8); const R = P.RACK; const LAY = [-0.12, R.T + 0.003, 0.02]; const AT = [0.8, 0, 0.6];
export const setup = { icon: '⬛', sheet: '발판 씻는 순서', steps: STEPS, view: { eye: [0.14, 1.72, 1.55], look: [0.08, 0.98, -0.05], fov: 50, table: R.T, wall: R.railZ + 0.05, clear: true, room: [-1.1, 0.4, 1.4, 1.9], center: [0, 0.9, 0.1], ext: 1.2 } };
const TOOLS = [{ key: 'gun', geo: g => g.at(0, 0.05, -0.16, () => P.steamGun(g)), x: -0.12, ry: 0.5, tag: '스팀 건' }, { key: 'cloth', geo: g => P.towel(g, 0, 0.17, 0.13), x: 0.13, tag: '걸레' }];

export async function run(task, st) {
  const V = st.view; const steam = steamer(st); st.put(g => P.hungMat(g, R.spots[0])); const t = tray(st, AT, TOOLS, { w: 0.5, d: 0.4, h: 0.8 }); const mat = st.part({ geo: g => floorMat(g), at: LAY, rot: [0, Math.PI / 2, 0], obj: 'mat', min: 160, carry: { lift: 0.1 } }); const hull = hullOf([{ geo: draw(g => g.at(LAY[0], LAY[1], LAY[2], () => floorMat(g), Math.PI / 2)) }, { geo: draw(g => g.box(3, 0.01, 1.4, 0, R.T - 0.012, 0, P.M.steel, { bev: 0 })) }]);
  const top = [LAY[0] - 0.28, LAY[1], LAY[2] - 0.2, LAY[0] + 0.28, LAY[1] + 0.02, LAY[2] + 0.2]; const loose = scatter(st, hull, [top], 26, dustPatch(st, 0.045, SAND, 0.6), 5); const stuck = scatter(st, hull, [top], 24, dustPatch(st, 0.055, GRIME, 0.75), 15); const all = V.group(); for (const o of [...loose, ...stuck]) V.root.attach(o.node); void all;

  // ---------------------------------------------------------------- 1) 털기
  st.step(0); const dirt = [...loose, ...stuck].map(o => ({ o, y: o.node.position.y })); const lift = (k) => { mat.set({ at: [LAY[0], LAY[1] + k, LAY[2]] }); dirt.forEach(({ o, y }) => { o.node.position.y = y + k; }); }; st.allow('mat'); st.guide('tap', mat);
  for (let i = 0; i < 4; i++) { st.hint(`<em>발판</em>을 눌러 탁탁 털어요 <span class="hs-need">${i} / 4</span>`); await st.tap(mat.el); st.stopGuide(); await anim(150, k => lift(0.2 * k)); await anim(110, k => lift(0.2 * (1 - k)), q => q * q); sfx.thud(); for (let n = 0; n < 16; n++) steam.puff([LAY[0] + (Math.random() - 0.5) * 0.6, LAY[1] + 0.03, LAY[2] + (Math.random() - 0.5) * 0.4], [(Math.random() - 0.5) * 0.7, 0.25, 0.3 * Math.random()], { size: 0.07, grow: 0.26, life: 1.1, alpha: 0.1 }); loose.forEach((o, n) => { if (n % 4 === i) { o.node.visible = false; o.left = 0; } else o.m.set(1 - (i + 1) * 0.2); }); } mat.lock();

  // ---------------------------------------------------------------- 2) 스팀
  const work = async (i, key, hint, tip, o) => { st.step(i); await t.pick(key, hint, { cloth: '걸레질은 <b>스팀으로 때를 녹인 다음</b>이에요', gun: '스팀은 다 뿌렸어요. 이제 물기를 닦아요' }); st.hint(`${tip} <small>발판을 누른 채 문질러요</small>`); st.guide('drag', st.xy([LAY[0] - 0.2, LAY[1], LAY[2] - 0.1]), st.xy([LAY[0] + 0.22, LAY[1], LAY[2] + 0.12])); let shown = -1; const r = await sweep(st, { hull, from: [AT[0], 1.0, AT[2]], ...o, work(h, dt, m) { const k = o.work(h, dt, m) / 0.86; const q = Math.round(k * 20); if (q !== shown) { shown = q; st.root.querySelector('.hs-hint-text').innerHTML = `${tip} ${bar(k)}`; } return k; } }); st.stopGuide(); r.remove(); t.back(key); };
  const drops = scatter(st, hull, [top], 40, (node, r, i) => { const m = film(st, blot(T.water, 40 + i, 0.2), 0.5, { parent: node }); const s = 0.012 + r() * 0.03; m.scale.set(s, 1.2, s * 0.8); m.set(0); return m; }, 33); drops.forEach((d) => { d.node.visible = true; });
  await work(1, 'gun', '<em>스팀 건</em>을 골라요', '눌어붙은 <em>때</em>를 스팀으로 녹이고 세균도 없애요', { geo: P.steamGun, kind: 'gun', off: 0.18, hose: { to: [1.3, 2.7, -0.1], s: P.M.hoseRed }, sound: 'steam', rest: () => stuck.find(o => o.left > 0)?.p, work: (h, dt, { tip }) => { steam.jet(tip, h, dt, 0.8); for (const d of drops) if (Math.hypot(d.p[0] - h.p[0], d.p[2] - h.p[2]) < 0.1) d.m.set(1); return clearNear(stuck, h.p, 0.13, dt * 8); } }); stuck.forEach((o) => { o.node.visible = false; }); drops.forEach(d => d.m.set(1));
  // ---------------------------------------------------------------- 3) 물기
  await work(2, 'cloth', '<em>걸레</em>를 골라요', '발판의 <em>물기</em>를 닦아요', { geo: g => P.wiper(g, 0, 0.2, 0.16), kind: 'cloth', off: 0.004, rest: () => drops.find(o => o.left > 0)?.p, work: (h, dt) => clearNear(drops, h.p, 0.13, dt * 12) }); drops.forEach((d) => { d.node.visible = false; });
  // ---------------------------------------------------------------- 4) 걸기
  st.step(3); st.scene.appendChild(mat.el); mat.unlock('mat'); st.allow('mat'); const at = [R.spots[1], R.rail - 0.36, R.railZ + 0.012]; const q = st.xy(at); await place(st, mat, { to: { x: q.x, y: q.y, seat: { at, rx: Math.PI / 2, ry: 0, rz: 0, r: 0 } }, r: 150, zone: [105, 130], hint: '<em>발판</em>을 뒤쪽 <em>건조대</em>에 걸어 말려요 <small>젖은 채로 차에 깔면 냄새가 나요</small>', from: st.xy(LAY) }); mat.lock(); sfx.clink(); await sleep(250);
  sfx.great(); st.sparkle(q.x, q.y, 9); st.floatText(q.x, q.y - 150, '잘 마르겠어요!'); await sleep(1000);
  await st.result({ head: '발판 세척 끝! ⬛', rows: [['순서', '털기 → 스팀 → 닦기 → 걸기'], ['스팀의 좋은 점', '때와 세균을 함께 없애요'], ['마무리', '바짝 말린 다음 차에 깔아요'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
