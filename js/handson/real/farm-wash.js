// 새싹 씻기 (사실적인 화면): 물에 담그기 → 흔들어 껍질 떼기 → 껍질 걷기 → 건져서 물 털기 → 예냉실로.
import { STEPS } from '../kits/farm-wash.js';
import { sfx, sleep, anim } from '../stage.js';
import { place, score } from '../kits/common.js';
import { F, P, bar, clearNear, counter, draw, hullOf, quiz, rain, say, scatter, shake, surf, sweep } from './lib/farm.js';

const S = P.SINK; const Y = S.water; const MID = [(S.x0 + S.x1) / 2, Y, 0]; const SIDE = [0.5, S.h, 0.02];
export const setup = { icon: '🚿', sheet: '새싹 씻는 순서', steps: STEPS, view: { eye: [-0.02, 1.8, 1.36], look: [-0.02, 0.8, 0.0], fov: 50, table: S.h, wall: -0.1, clear: true, room: [-1.1, 0.45, 1.1, 2.2], center: [0, 0.9, 0.1], ext: 1.1 } };

export async function run(task, st) {
  const V = st.view; const water = V.mesh(draw(g => P.sinkWater(g))); V.onTick((dt, t) => { water.position.y = Math.sin(t * 1.7) * 0.0012; });
  const tray = st.part({ geo: (g) => { P.basket(g, 0.42, 0.34, 0.15, F.red); P.sprouts(g, 0.38, 0.3, 0.16, { seed: 8, n: 170 }); }, at: SIDE, obj: 'tray', tag: '새싹', min: 180, wall: 0.1, carry: { lift: 0.14 } });
  // ---------------------------------------------------------------- 1) 담그기
  st.step(0); st.allow('tray'); await place(st, tray, { to: st.xy(MID), r: 200, zone: [190, 104], snap: false, hint: '선반에서 자란 <em>새싹</em>을 깨끗한 물에 담가요' }); tray.lock(); await tray.to({ at: [MID[0], S.h + 0.1, 0], r: 0 }, 240); sfx.thud(); tray.hide(); const mat = st.part({ geo: g => P.sprouts(g, 0.7, 0.54, 0.04, { seed: 9, n: 460, green: 0.8, disc: true }), at: [MID[0], Y - 0.02, 0], obj: 'mat', min: 240 }); mat.lock(); await anim(420, (k) => { mat.node.scale.set(0.6 + 0.4 * k, 1, 0.6 + 0.4 * k); });
  // ---------------------------------------------------------------- 2) 흔들기
  st.step(1); const hull = hullOf([{ geo: draw(g => g.patch([S.x0 + 0.02, Y + 0.012, S.z1 - 0.02], [S.x1 - S.x0 - 0.04, 0, 0], [0, 0, S.z0 - S.z1 + 0.04], F.white, { max: 3 })) }]); const husk = scatter(st, hull, [[S.x0 + 0.06, Y, S.z0 + 0.06, S.x1 - 0.06, Y + 0.02, S.z1 - 0.06]], 20, (node, r, i) => V.mesh(draw((q) => { const c = surf(['#b98a4a', '#8a6238', '#d1ad77'][i % 3], 0.7); for (let k = 0; k < 9; k++) q.at((r() - 0.5) * 0.075, 0.004, (r() - 0.5) * 0.06, () => q.skin((u, v) => { const a = u * 6.283; return [Math.cos(a) * 0.0065 * v, 0.003 * (1 - v), -Math.sin(a) * 0.0045 * v]; }, 8, 2, c, { two: true }), r() * 6); }), { parent: node }), 6); husk.forEach((h) => { h.node.visible = false; });
  await shake(st, mat, { tip: '새싹을 물속에서 <em>좌우로 살살</em> 흔들어요', small: '껍질이 떨어져 물 위로 떠올라요', dir: 'x', way: 2600, amp: 0.05, onMove: (k, x) => { water.rotation.z = x * 0.006; husk.forEach((h, i) => { if (k > (i + 1) / 21) h.node.visible = true; }); } }); water.rotation.z = 0; husk.forEach((h) => { h.node.visible = true; }); sfx.ok(); await sleep(250);
  // ---------------------------------------------------------------- 3) 껍질 걷기
  st.step(2); const tip = '떠오른 <em>껍질</em>을 뜰채로 걷어 내요'; const tell = counter(st, tip); st.hint(`${tip} <small>누른 채 물 위를 훑어요</small>`); st.guide('drag', st.xy([MID[0] - 0.25, Y, 0]), st.xy([MID[0] + 0.25, Y, 0.05])); const net = await sweep(st, { hull, geo: P.skimmer, kind: 'cloth', off: 0.006, from: [0.4, Y + 0.12, 0.3], rest: () => husk.find(o => o.left > 0)?.p, work(h, dt) { const k = clearNear(husk, h.p, 0.11, dt * 17) / 0.94; tell(k); return k; } }); st.stopGuide(); net.remove(); husk.forEach((h) => { h.node.visible = false; }); await sleep(250);
  // ---------------------------------------------------------------- 4) 건져서 물 털기
  st.step(3); const empty = st.put(g => P.basket(g, 0.44, 0.36, 0.17), SIDE); mat.unlock('mat'); mat.wall = 0.0; mat.carry = { lift: 0.16 }; st.scene.appendChild(mat.el); st.allow('mat'); await place(st, mat, { to: st.xy([SIDE[0], S.h + 0.1, SIDE[2]]), r: 180, zone: [140, 90], snap: false, hint: '깨끗해진 새싹을 건져 <em>초록 바구니</em>에 담아요' }); mat.lock(); mat.hide(); const bk = st.part({ geo: (g) => { P.basket(g, 0.44, 0.36, 0.17); P.sprouts(g, 0.4, 0.32, 0.17, { seed: 11, n: 260, green: 0.85 }); }, at: SIDE, obj: 'shake', tag: '', min: 200 }); empty.visible = false; await bk.hop([MID[0], S.h + 0.12, 0.02], 480, 0.16); const drops = rain(st, q => q.lathe([[0, 0], [0.004, 0.004], [0.0028, 0.011], [0, 0.015]], 0, 0, 0, surf('#d3e4e8', 0.03), { seg: 7, sharp: false }), 30); let off = 0; const stop = V.onTick(() => { if (performance.now() < off) drops.to([bk.p[0], bk.p[1] - 0.01, bk.p[2]], Y, 0.18); else drops.off(); });
  await shake(st, bk, { tip: '바구니를 <em>위아래로 탈탈</em> 털어 물기를 빼요', small: '물기가 많으면 금방 상해요', dir: 'y', way: 2300, amp: 0.09, onMove: () => { off = performance.now() + 260; } }); stop(); drops.off(); sfx.ok(); await bk.hop([SIDE[0], S.h + 0.004, SIDE[2]], 460, 0.14); await sleep(200);
  // ---------------------------------------------------------------- 5) 예냉실
  st.step(4); await quiz(st, '농장장님', '"다 씻었네요! 새싹을 포장하기 전에 어디에 둘까요?"', [['시원한 예냉실에 넣어 둔다', true, '맞아요! 4℃로 시원하게 두면 싱싱함이 오래가요.'], ['햇볕이 잘 드는 온실 바닥에 둔다', false, '따뜻한 곳에서는 새싹이 금방 시들고 상해요.'], ['뚜껑을 덮어 아무 데나 둔다', false, '새싹은 차갑게 보관해야 하는 음식이에요.']]); say(st, ''); void bar;
  sfx.great(); const e = st.xy(SIDE); st.sparkle(e.x, e.y - 40, 12); await sleep(600);
  await st.result({ head: '새싹을 깨끗이 씻었어요! 🚿', rows: [['걷어 낸 것', '씨앗 껍질'], ['두는 곳', '예냉실 4℃'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
