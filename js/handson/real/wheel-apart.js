// 휠체어 분해하기 (사실적인 화면): 브레이크 잠그기 → 방석과 발판 떼기 → 스패너로 너트 풀기 → 큰 바퀴 빼기.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/wheel-apart.js';
import { choose, place, score } from '../kits/common.js';
import { A, BASE, HALF, LAY, P, PI, WC, brake, glove, need, on, planeX, pull, turning, twoTools, workTable } from './lib/ward.js';

const TB = [1.12, 0.6, 0.12]; const AX = on(-WC.axle[0], WC.axle[1], WC.axle[2]); const NUT = [AX[0] - 0.046, AX[1], AX[2]];
export const setup = { icon: '🔧', sheet: '분해하는 순서', steps: STEPS, view: { eye: [0.42, 1.62, 1.72], look: [0.3, 0.72, 0.02], fov: 54, table: TB[1], wall: 0.1, clear: true, room: [-1.6, -1.2, 1.8, 2.2], center: [0.2, 0.6, 0.1], ext: 1.5 } };

export async function run(task, st) {
  const V = st.view; st.put(g => P.wheelchair(g, { fine: true, skip: ['left', 'feet', 'cushion', 'brakes'] }), BASE); st.put(workTable(1.0, 0.8, TB[1]), [TB[0], 0, TB[2]]); st.put(g => P.tray(g, 0.26, 0.2), [TB[0] + 0.26, TB[1], TB[2] - 0.25]);
  const wheel = st.part({ geo: g => P.wheel(g, { fine: true }), at: AX, rot: [0, PI, 0], hit: false }); const nut = st.part({ geo: P.nut, at: NUT, rot: [0, PI, 0], hit: false });
  const cushion = st.part({ geo: g => P.cushion(g, true), at: on(0, WC.seat, -0.005), obj: 'piece', min: 160, floor: TB[1], wall: 0.05, carry: { lift: 0.32 } }); const feet = [-1, 1].map(s => st.part({ geo: g => P.footrest(g, s, { fine: true }), at: on(s * WC.foot[0], WC.foot[1], WC.foot[2]), obj: 'piece', min: 120, floor: TB[1], wall: 0.2, carry: { lift: 0.3 } }));
  // ---------------------------------------------------------------- 1) 브레이크
  st.step(0); const bs = [-1, 1].map(s => brake(st, s, on(s * 0.25, WC.brake[1], WC.brake[2]))); let n = 0; for (const b of bs) { b.lock(); } for (const b of bs) { b.unlock('brake'); st.scene.appendChild(b.el); st.allow('brake'); st.hint(`휠체어가 굴러가지 않게 양쪽 빨간 <em>브레이크</em>를 눌러 잠가요 ${need(n, 2)}`); st.guide('tap', b); await st.tap(b.el); st.stopGuide(); b.set2(true); b.lock(); sfx.snap(); st.floatText(b.x, b.y - 60, '찰칵!'); n++; await sleep(200); }
  // ---------------------------------------------------------------- 2) 방석, 발판
  st.step(1); const c1 = st.spot([TB[0] - 0.16, TB[1] + 0.002, TB[2] + 0.12]); st.allow('piece'); st.guide('drag', cushion, c1); await choose(st, { right: cushion, wrongs: feet.map(p => ({ piece: p, msg: '<b>방석</b>부터 떼요. 방석을 치우면 아래가 잘 보여요' })), to: c1, r: 190, zone: [130, 70], hint: '먼저 <em>방석</em>을 들어 옆 작업대에 놓아요 <small>휠체어를 소독하려면 부품을 하나씩 떼요</small>' }); cushion.lock(); sfx.thud(); await sleep(200);
  n = 0; for (const [i, f] of feet.entries()) { st.scene.appendChild(f.el); const to = st.spot([TB[0] + 0.14 + i * 0.31, TB[1] + 0.016, TB[2] - 0.02], [-HALF, 0, 0]); st.allow('piece'); await place(st, f, { to, r: 180, zone: [90, 60], hint: `<em>발판</em>을 위로 들어 빼요 ${need(n, 2)}<small>빨간 단추를 누르고 들어 올려요</small>` }); f.lock(); sfx.clink(); n++; await sleep(150); }
  // ---------------------------------------------------------------- 3) 너트
  st.step(2); await st.aim({ eye: [-1.72, 1.1, 0.78], look: [-0.3, 0.52, 0.16], fov: 50, table: 0.32, wall: -0.1 }, 750); const tools = twoTools(st, { path: planeX(st, NUT[0] - 0.03, 0.33) }); const seat = { at: [NUT[0] - 0.007, NUT[1], NUT[2]], rx: 0, ry: 0, rz: HALF, r: 0 }; const np = st.xy(NUT); st.allow('tool'); st.guide('drag', tools.spanner, np);
  await choose(st, { right: tools.spanner, wrongs: [{ piece: tools.driver, msg: '드라이버는 <b>나사</b>에 써요. 여섯 모서리 <b>너트</b>는 스패너로 풀어요' }], to: { ...np, seat }, r: 130, zone: [46, 46], hint: '큰 바퀴 가운데의 <em>너트</em>를 풀 도구를 골라 끼워요 <small>너트는 여섯 모서리예요</small>' });
  st.allow('tool'); st.hint('스패너를 <em>꾹 누르고</em> 있으면 너트가 풀려요 <small>왼쪽으로 돌리면 풀리고, 오른쪽으로 돌리면 조여요</small>'); st.guide('tap', { x: np.x, y: np.y }); st.zone('hold', np.x, np.y, 44, 44); await turning(st, tools.spanner, 1900, (k) => { const a = -(k * 5 % 1) * 1.05; tools.spanner.set({ rx: a, at: [NUT[0] - 0.007 - 0.02 * k, NUT[1], NUT[2]] }); nut.set({ rx: -k * 5.2, at: [NUT[0] - 0.02 * k, NUT[1], NUT[2]] }); }); st.zone('hold');
  tools.spanner.lock(); await tools.spanner.to({ ...LAY.spanner }, 340); await nut.hop([-0.6, BASE[1] + 0.002, 0.14], 420, 0.12, { rz: HALF }); sfx.clink(); await sleep(150);
  // ---------------------------------------------------------------- 4) 바퀴
  st.step(3); const hand = glove(st, 1); const out = [AX[0] - 0.34, AX[1] + 0.04, AX[2]]; await pull(st, { from: [AX[0] - 0.02, AX[1] + 0.27, AX[2]], to: [out[0], out[1] + 0.27, out[2]], obj: 'wheel', min: 190, zone: [90, 70], hand, hint: '큰 <em>바퀴</em>를 두 손으로 잡고 <em>바깥쪽으로 곧게</em> 빼요', step: (k) => { wheel.set({ at: [AX[0] - 0.34 * k, AX[1] + 0.04 * k, AX[2]] }); } }); sfx.thud(); await anim(500, (k) => { wheel.set({ at: [out[0] - 0.12 * k, out[1] - 0.31 * k + 0.0, out[2] + 0.62 * k], ry: PI + 0.25 * k }); }); sfx.great(); const e = st.xy(AX); st.sparkle(e.x, e.y, 9); st.floatText(e.x, e.y - 120, '분해 완료!'); await sleep(900); void A; void V;
  await st.result({ head: '분해를 마쳤어요! 🔧', rows: [['뗀 순서', '방석 → 발판 → 너트 → 큰 바퀴'], ['너트 도구', '스패너'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
