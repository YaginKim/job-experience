// 주문 실수 항의 응대 (사실적인 화면): 테이블에서 대화 → 잘못 나온 음료 치우기 → 카운터에서 아이스 아메리카노 다시 만들기 → 테이블에 드리기. 순서와 점수는 ../kits/cafe-complaint.js와 같아요.
import { sfx, anim, sleep, lerp, ease } from '../stage.js';
import { STEPS } from '../kits/cafe-complaint.js';
import { say, ask, place, score } from '../kits/common.js';
import { serveTray, K } from '../../world/real/cafe-props.js';
import { iceBin, scoop, cubes, jug, domeLid, straw } from '../../world/real/cafe-tools.js';
import { surf, MAT, seeded } from '../../world/real/geo.js';
import { draw } from './stage3.js';
import { C, makeCup, makeGuest, liquid, stream, rain, puff } from './lib/cafe.js';
import { livePerson, plain } from './lib/people.js';

const T = 0.74; const GUEST = [-0.1, T, -0.37]; const HOT = [-0.1, T, -0.19]; const TRAY = [0.2, T, 0.1]; const SERVE = [-0.1, T, -0.17];
const CT = 0.94; const BIN = [-0.3, CT, 0.06]; const CUP = [0.02, CT, 0.08]; const JUG = [0.26, CT, 0.06]; const SHOT = [0.43, CT, 0.08]; const LID = [0.58, CT + 0.006, 0.08];
const TABLE_VIEW = { eye: [0.02, 1.5, 1.02], look: [0.02, 1.0, -0.2], fov: 49, table: T, wall: -0.1, clear: true, room: [-0.7, 0.3, 0.6, 1.5], center: [-0.1, 0.95, -0.1], ext: 0.95 };
const MAKE_VIEW = { eye: [0.12, 1.55, 1.06], look: [0.12, 1.06, 0.05], fov: 42, table: CT, wall: 0.08, clear: true, room: [-0.8, 0.3, 0.9, 1.4], center: [0.1, 1.05, 0], ext: 0.85 };
export const setup = { icon: '🧊', sheet: '항의 응대 순서', steps: STEPS, view: TABLE_VIEW };
const SEAT = [0.45, -0.34]; // the height of the chair, how far from the table
const LOOK = { sweater: surf('#c08a3e', 0.95, 0, MAT.FABRIC), hair: surf('#2b211d', 0.5), mask: null, top: 0.43 };

const TUM = { r0: 0.031, r1: 0.043, h: 0.12 }; const at = k => lerp(TUM.r0, TUM.r1, k); const N = 24;
/** A see-through takeaway cup that is filled with ice, water and coffee, with its lid. */
function tumbler(st, pos, o = {}) {
  const V = st.view; const p = st.part({ at: pos, obj: 'cup', carry: { lift: 0.05 }, ...o }); const r = seeded(12); const ice = []; const D = { water: [], coffee: [] };
  for (let i = 0; i < 13; i++) { const a = i * 2.4; const y = 0.018 + Math.floor(i / 2.6) * 0.0185; const q = at(y / TUM.h) - 0.0165; const m = V.mesh(draw(g => g.box(0.024, 0.022, 0.024, 0, -0.011, 0, C.ice, { bev: 0.004 })), { parent: p.node, at: [Math.cos(a) * q * 0.8, y, Math.sin(a) * q * 0.8], rot: [(r() - 0.5) * 1.5, r() * 6, (r() - 0.5) * 1.5] }); m.visible = false; ice.push(m); }
  for (const [k, c, a, s] of [['water', C.water, 0.3, 0.955], ['coffee', surf('#3a1d0e', 0.1), 0.94, 0.962]]) for (let i = 1; i <= N; i++) { const l = i / N * 0.88; const m = V.mesh(draw(g => { g.lathe([[TUM.r0 * s, 0.004], [at(l) * s, TUM.h * l]], 0, 0, 0, c, { seg: 34 }); g.lathe([[at(l) * s, TUM.h * l], [0, TUM.h * l]], 0, 0, 0, c, { seg: 34 }); }), { parent: p.node, alpha: a, order: k === 'water' ? 8 : 9 }); m.visible = false; D[k].push(m); }
  const wall = draw(g => { g.lathe([[0, 0.002], [TUM.r0 - 0.002, 0.002], [TUM.r0, 0], [TUM.r1, TUM.h - 0.003], [TUM.r1 + 0.0022, TUM.h - 0.001], [TUM.r1 + 0.001, TUM.h + 0.0015], [TUM.r1 - 0.001, TUM.h]], 0, 0, 0, C.clear, { seg: 40 }); }); V.mesh(wall, { parent: p.node, alpha: 0.15, order: 11 }); p.box = wall.bounds(); p.apply();
  const line = V.mesh(draw(g => g.at(0, TUM.h * 0.72, 0, () => g.ring(at(0.72) + 0.0006, 0.0007, 0, 0, 0, C.lineRed, { seg: 40, side: 6 }), 0, Math.PI / 2)), { parent: p.node }); line.renderOrder = 12;
  const lid = V.group(p.node); lid.position.y = TUM.h; V.mesh(draw(domeLid), { parent: lid, alpha: 0.5, order: 13 }); const st1 = V.mesh(draw(straw), { parent: lid }); lid.visible = false; st1.visible = false;
  p.ice = (n) => { ice.forEach((m, i) => { m.visible = i < n; }); }; p.fill = (l, tint = 0) => { const i = Math.round(l / 0.88 * N) - 1; D.water.forEach((m, j) => { m.visible = j === i && tint < 0.98; }); D.coffee.forEach((m, j) => { m.visible = j === i && tint > 0.01; m.material.uniforms.uAlpha.value = 0.94 * tint; }); p.l = l; };
  p.cap = () => { lid.visible = true; }; p.straw = v => { st1.visible = true; st1.position.y = 0.12 * (1 - v); }; p.full = () => { p.ice(13); p.fill(0.84, 1); p.cap(); p.straw(1); return p; }; return p;
}

export async function run(task, st) {
  // ---------------------------------------------------------------- 1) the guest at table 3
  const table = async () => { st.put(g => serveTray(g, 0.4, 0.28), TRAY); const live = await livePerson(st, 'wind', [GUEST[0], 0, SEAT[1]], 0, { sit: SEAT[0], arms: 'table', lamp: 1.35 }); if (live) { live.smile(0, 10); return live; } const g = plain(st, makeGuest(st, LOOK, GUEST)); g.show(); return g; }; const hotCup = (pos) => { const c = makeCup(st, { at: pos, obj: 'drink', plate: true, turn: 0.4, carry: { lift: 0.05 } }); c.fill(0.86, {}); return c; };
  let guest = await table(); const hot = hotCup(HOT); let warm = 0; const steam = st.view.onTick((dt) => { warm += dt; if (warm > 0.7) { warm = 0; puff(st, [hot.p[0], hot.p[1] + 0.08, hot.p[2]], 1, { size: 0.5, up: 70, spread: 14 }); } });
  st.step(0); st.allow(); st.hint('3번 테이블 손님이 화가 났어요'); await sleep(500); guest.react('no'); guest.speak(2600); await ask(st, task.choice, { onWrong: () => guest.react('no') }); guest.react('yes'); guest.tell('…네, 그럼 빨리 다시 부탁해요. 아이스 아메리카노요.'); await sleep(1500);

  // ---------------------------------------------------------------- 2) the wrong drink
  st.step(1); st.allow('drink'); await place(st, hot, { to: st.spot([TRAY[0], T + 0.008, TRAY[2]]), r: 125, zone: [130, 60], hint: '<em>잘못 나온 음료</em>를 <em>쟁반</em>에 담아 가져가요' }); sfx.clink(); hot.lock(); say(st, ''); st.toast('바로 새로 만들어요!', 1000); await sleep(900); steam();

  // ---------------------------------------------------------------- 3) ice
  if (!(await st.move(st.propOf('cafecounter') || task.prop, MAKE_VIEW))) throw new Error('no counter'); const V = st.view; st.put(iceBin, BIN); const cup = tumbler(st, CUP); cup.lock(); cup.ice(0); const top = CT + TUM.h;
  const SC = [BIN[0] + 0.02, CT + 0.13, BIN[2] + 0.02]; const sc = st.part({ geo: scoop, at: SC, rot: [0, -0.35, 0.12], obj: 'scoop', carry: { lift: 0.14, ry: 0, rz: 0 } }); const load = V.mesh(draw(cubes(4, 6)), { parent: sc.node, at: [-0.005, -0.022, 0] }); load.rotation.z = 1.2; load.position.set(0.035, -0.005, 0);
  const jg = st.part({ geo: g => g.box(0.11, 0.17, 0.1, 0.01, 0, 0, C.water, { bev: 0 }), at: JUG, obj: 'jug', carry: { lift: 0.08 }, tag: '물' }); jg.node.children[0].visible = false; const wet = V.mesh(draw(g => g.lathe([[0.046, 0.004], [0.041, 0.06], [0.0405, 0.12], [0, 0.12]], 0, 0, 0, C.water, { seg: 32 })), { parent: jg.node, alpha: 0.34, order: 8 }); V.mesh(draw(jug), { parent: jg.node, alpha: 0.26, order: 10 });
  const sh = st.part({ geo: g => g.lathe([[0.026, 0], [0.029, 0.066]], 0, 0, 0, C.clear, { seg: 30 }), at: SHOT, obj: 'shot', carry: { lift: 0.1 }, tag: '샷 2잔' }); sh.node.children[0].visible = false; V.mesh(draw(g => { g.lathe([[0, 0.003], [0.024, 0.003], [0.026, 0], [0.029, 0.066], [0.027, 0.066], [0.0245, 0.007]], 0, 0, 0, C.clear, { seg: 34 }); }), { parent: sh.node, alpha: 0.2, order: 10 }); const dose = liquid(st, sh.node, { r: [0.0242, 0.0268], y: [0.006, 0.064], color: C.crema, body: C.coffee }); dose.set(0.66);
  const ld = st.part({ at: LID, obj: 'lid', carry: { lift: 0.1 }, tag: '뚜껑', box: [-0.045, -0.006, -0.045, 0.045, 0.012, 0.045] }); V.mesh(draw(domeLid), { parent: ld.node, alpha: 0.6, order: 10 }); ld.apply();
  const above = (dx, dy) => st.xy([CUP[0] + dx, top + dy, CUP[2]]); const box = draw(g => g.box(0.024, 0.022, 0.024, 0, -0.011, 0, C.ice, { bev: 0.004 })); void box;
  st.step(2); st.allow('scoop'); await place(st, sc, { to: above(0.04, 0.08), r: 120, zone: [84, 56], hint: '<em>얼음 스쿱</em>으로 얼음을 떠서 컵에 담아요<small>손으로 얼음을 만지지 않아요</small>', snap: false }); sc.lock(); await sc.to({ at: [CUP[0] + 0.05, top + 0.095, CUP[2]], ry: 0, rz: 0, r: -48 }, 280); load.visible = false; const drop = rain(st, g => g.box(0.024, 0.022, 0.024, 0, -0.011, 0, C.ice, { bev: 0.004 }), 5);
  { let heard = 0; await anim(1150, (t, k) => { const n = Math.round(13 * k); cup.ice(n); drop.to([CUP[0], top + 0.07, CUP[2]], CT + 0.02 + 0.08 * k, 0.012); if (n >= heard + 3) { heard = n; sfx.clink(); } }); drop.off(); cup.ice(13); } await sc.to({ at: SC, ry: -0.35, rz: 0.12, r: 0 }, 420, ease.io); load.visible = true;

  // ---------------------------------------------------------------- 4) water, 5) coffee
  st.step(3); st.allow('jug'); await place(st, jg, { to: above(0.12, 0.06), r: 125, zone: [84, 60], hint: '<em>물</em>을 컵에 부어요<small>빨간 선까지</small>', snap: false }); jg.lock(); await jg.to({ at: [CUP[0] + 0.2, top + 0.05, CUP[2]], r: -70 }, 320, ease.io); let snd = sfx.pour(); const run1 = stream(st, C.water, 0.0036);
  await anim(1500, (t, k) => { cup.fill(0.72 * k); wet.scale.y = 1 - 0.55 * k; run1.to([CUP[0] + 0.011, top + 0.043, CUP[2]], CT + TUM.h * cup.l); }); run1.off(); snd.stop(); await jg.to({ at: JUG, r: 0 }, 460, ease.io); sfx.ok();
  st.step(4); st.allow('shot'); await place(st, sh, { to: above(0.06, 0.06), r: 120, zone: [80, 56], hint: '<em>에스프레소 샷</em>을 컵에 부어요', snap: false }); sh.lock(); await sh.to({ at: [CUP[0] + 0.078, top + 0.044, CUP[2]], r: -62 }, 280, ease.io); dose.set(0); snd = sfx.pour(); const run2 = stream(st, C.coffee, 0.0028);
  await anim(1300, (t, k) => { cup.fill(lerp(0.72, 0.84, k), k); sh.set({ at: [CUP[0] + 0.078, top + 0.044, CUP[2]], r: -62 - 22 * k }); run2.to([CUP[0] + 0.002, top + 0.034, CUP[2]], CT + TUM.h * cup.l); }); run2.off(); snd.stop(); cup.fill(0.84, 1); await sh.to({ at: SHOT, r: 0 }, 460, ease.io);

  // ---------------------------------------------------------------- 6) lid and straw
  st.step(5); st.allow('lid'); await place(st, ld, { to: st.spot([CUP[0], top, CUP[2]]), r: 90, zone: [72, 34], hint: '<em>뚜껑</em>을 컵 위에 덮어요' }); ld.remove(); cup.cap(); sfx.snap(); await anim(420, t => cup.straw(t), ease.out); sfx.tap(); const e = above(0, 0.12); st.floatText(e.x, e.y, '아이스 아메리카노!'); st.sparkle(e.x, e.y + 60); await sleep(1100);

  // ---------------------------------------------------------------- 7) back to the guest
  if (!(await st.move(task.prop, TABLE_VIEW))) throw new Error('no table'); guest = await table(); const good = tumbler(st, [TRAY[0], T + 0.008, TRAY[2]]).full(); st.step(6); st.allow('cup'); say(st, ''); await place(st, good, { to: st.spot(SERVE), r: 130, zone: [100, 46], hint: '새로 만든 <em>아이스 아메리카노</em>를 손님 앞에 놓아요' });
  sfx.clink(); good.lock(); guest.react('yes'); guest.tell('빨리 바꿔 주셔서 고마워요. 아까는 화내서 미안해요.'); sfx.great(); await sleep(2400); say(st, ''); void K;
  await st.result({ head: '항의 응대 끝! 🧊', rows: [['한 일', '사과하고 아이스 아메리카노를 새로 만들어 드렸어요'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
