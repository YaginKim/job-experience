// 급한 추가 주문 (사실적인 화면): 옆자리 동료가 밀어 준 몸체에 날개 → 안전망을 끼워 완성품 칸에 놓아요. 중간에 나사 통을 건네요.
import { sfx, sleep, ease, anim } from '../stage.js';
import { say, place, score } from '../kits/common.js';
import { STEPS } from '../kits/fac-rush.js';
import { FAN, parts, wholeFan, partsBin, binPile, arm } from '../../world/real/task-props.js';
import { S } from '../../world/real/workshop-props.js';
import { draw, paper, FONT } from './stage3.js';

const T = 0.85; const HALF = Math.PI / 2; const LIMIT = 90; const SPOT = [0.0, T, 0.04]; const FROM = [-0.62, T, 0.04]; const DONE = [0.3, 0.52, 0.74].map(x => [x, T, -0.2]);
const BLADES = [0.43, T, 0.24]; const GUARDS = [0.72, T, 0.2]; const TUB = [0.21, T, 0.29]; const MATE = [-0.36, T, 0.22]; const REST = [-0.95, T + 0.12, 0.1];
export const setup = { icon: '⏱️', sheet: '추가 주문 3대', steps: STEPS, view: { eye: [0.12, 1.52, 1.22], look: [0.12, 1.03, 0], fov: 45, table: T, wall: 0.2, clear: true, room: [-0.8, 0.45, 1.1, 1.6], center: [0.15, 1, 0.05], ext: 1 } };
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export async function run(task, st) {
  const V = st.view; const MID = [SPOT[0], SPOT[1] + FAN.mid, SPOT[2]];
  st.put(g => g.box(0.72, 0.003, 0.3, 0, 0, 0, { ...S.green, c: [0.06, 0.32, 0.16] }, { bev: 0.001 }), [0.52, T, -0.2]); st.put(paper(0.17, 0.042), [0.52, T + 0.004, -0.07], [-HALF, 0, 0], { paper: V.sheet(400, 100, (x, w, h) => { x.fillStyle = '#1d5f3a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = FONT(64, 800); x.fillText('완성품 칸', w / 2, 72); }) });
  // clock on the panel
  let left = LIMIT; const face = V.sheet(400, 170, (x, w, h) => { x.fillStyle = '#0a0c0d'; x.fillRect(0, 0, w, h); x.fillStyle = '#7d8a90'; x.textAlign = 'center'; x.font = FONT(30, 700); x.fillText('남은 시간', w / 2, 42); x.fillStyle = left < 15 ? '#ff5a48' : '#ffd66b'; x.font = FONT(104, 800); x.fillText(fmt(left), w / 2, 140); });
  st.put(g => g.box(0.25, 0.12, 0.04, 0, -0.06, -0.021, S.black, { bev: 0.006 }), [0.36, 1.35, -0.335]); st.put(g => g.patch([-0.115, -0.049, 0], [0.23, 0, 0], [0, 0.098, 0], { c: [0.6, 0.6, 0.6], r: 0.2, m: 1, t: 6 }, { max: 0.5, rect: [0, 0, 1, 1] }), [0.36, 1.35, -0.3335], [0, 0, 0], { paper: face });
  const mate = [st.put(g => arm(g, 1), REST), st.put(g => arm(g, -1), [REST[0], REST[1], REST[2] + 0.2])]; const reach = (at, ms) => { const a = mate.map(m => m.position.toArray()); return anim(ms, (k) => mate.forEach((m, i) => { const q = [at[0], at[1], at[2] + (i ? 0.13 : -0.13) * (at.w ?? 1)]; m.position.set(...a[i].map((c, j) => c + (q[j] - c) * k)); m.rotation.y = i ? 0.16 : -0.16; }), ease.io); };
  const tub = st.part({ geo: (g) => { partsBin(g, S.blue); binPile.screw(g); }, at: TUB, obj: 'screws', carry: { lift: 0.05 } }); tub.node.scale.setScalar(0.62); tub.s = 0.62; tub.apply(); tub.lock();
  const pile = (shape, at, gap, rot) => [0, 1, 2].map(i => st.part({ geo: shape, at: [at[0] + (i % 2) * 0.008, at[1] + (2 - i) * gap, at[2]], rot: [rot, i * 0.4, 0], carry: { rx: 0, ry: 0, lift: 0.03 } }).lock());
  const guards = pile(parts.guard, GUARDS, 0.034, -HALF); const blades = pile(parts.blade, [BLADES[0], T - 0.022, BLADES[2]], 0.026, -HALF);

  const t0 = performance.now(); let late = false; let stop = false; let used = 0; let shown = -1;
  const off = V.onTick(() => { if (stop) return; used = (performance.now() - t0) / 1000; left = Math.max(0, LIMIT - used); if (Math.floor(left) !== shown) { shown = Math.floor(left); face.redraw(); } if (left <= 0 && !late) { late = true; sfx.no(); st.toast('<span class="hs-warn">시간이 지났어요! 그래도 끝까지 마무리해요</span>', 1800); } });

  const make = async (k) => {
    const unit = st.part({ geo: g => wholeFan(g, 3), at: FROM, carry: { lift: 0.06 } }); unit.lock(); const hands = at => Object.assign([at[0] - 0.015, T + 0.03, at[2]], { w: 0.85 });
    if (k === 0) say(st, '몸체 넘겨요! 날개랑 안전망 부탁해요.', '동료'); await reach(hands(FROM), 160); sfx.pick(); await Promise.all([unit.to({ at: SPOT }, 620, ease.io), reach(hands(SPOT), 620)]); reach(REST, 520);
    const blade = blades[k].unlock('blade'); const guard = guards[k].unlock('guard'); st.allow('blade');
    await place(st, blade, { to: st.spot(MID), r: 110, zone: [90, 90], hint: '<em>날개</em>를 몸체의 모터 앞에 끼워요' }); sfx.snap(); blade.attach(unit, [0, FAN.mid, 0]);
    st.allow('guard'); await place(st, guard, { to: st.spot(MID), r: 110, zone: [100, 100], hint: '<em>안전망</em>으로 날개를 덮어요' }); sfx.snap(); guard.attach(unit, [0, FAN.mid, 0]); const m = st.xy(MID); st.floatText(m.x, m.y - 170, `${k + 1}대째 완성!`);
    unit.box = [-0.14, 0, -0.1, 0.14, 0.47, 0.1]; unit.apply(); st.scene.appendChild(unit.el); unit.unlock('fan'); st.allow('fan');
    await place(st, unit, { to: st.xy([0.52, T + 0.02, -0.2]), r: 190, zone: [215, 60], snap: false, hint: '완성한 선풍기를 초록 <em>완성품 칸</em>에 놓아요' }); unit.lock(); await unit.to({ at: DONE[k], rx: 0, ry: -0.1, rz: 0 }, 280); sfx.thud();
  };

  st.step(0); await make(0); say(st, '');

  st.step(1); tub.unlock('screws'); st.scene.appendChild(tub.el); st.allow('screws'); say(st, '앗, 나사가 다 떨어졌어요! 옆에 있는 나사 통 좀 건네줄래요?', '동료'); reach(Object.assign([-0.5, T + 0.04, 0.22], { w: 0.8 }), 600);
  await place(st, tub, { to: st.spot(MATE, [0, 0, 0], { s: 0.62 }), r: 130, zone: [90, 56], hint: '동료가 도움을 부탁해요. <em>나사 통</em>을 동료 앞에 건네줘요' }); sfx.ok(); tub.lock(); say(st, '고마워요! 덕분에 계속 넘겨줄 수 있어요.', '동료');
  reach(Object.assign([-1.05, T + 0.05, 0.22], { w: 0.8 }), 700); await tub.to({ at: [-0.91, T, 0.22] }, 700, ease.io); tub.hide(); await sleep(300); say(st, '');

  st.step(2); await make(1); st.step(3); await make(2); stop = true; off();
  sfx.great(); const c = st.xy([0.52, T + 0.3, -0.2]); st.sparkle(c.x, c.y); say(st, late ? '조금 늦었지만 끝까지 해냈어요. 수고했어요!' : '시간 안에 해냈어요! 같이 하니까 빠르네요.', '동료'); await sleep(1600); say(st, '');

  const extra = late ? 0.2 : 0;
  await st.result({ head: '급한 추가 주문 끝! ⏱️', rows: [['만든 선풍기', '3대'], ['걸린 시간', `${fmt(used)} (제한 ${fmt(LIMIT)})${late ? ' · 시간 초과' : ''}`], ['협업', '동료가 몸체 · 나는 날개와 안전망, 나사 통 건네기'], ['실수', `${st.mistakes}번`]], quality: score(st, extra) });
  await st.close(); return { quality: score(st, extra) };
}