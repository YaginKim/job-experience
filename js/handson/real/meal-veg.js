// 채소 손질 (사실적인 화면): 물에 넣고 문질러 씻기 → 점선 따라 당근 썰기 → 바트에 담기. 순서와 점수는 ../kits/meal-veg.js와 같아요.
import { sfx, sleep, clamp, ease } from '../stage.js';
import { STEPS } from '../kits/meal-veg.js';
import { rub, score } from '../kits/common.js';
import { M, bowl, crate, pan } from '../../world/real/meal-props.js';
import { T, CARROT, blot, board, cabbage, carrotPiece, grip, knife, potato } from '../../world/real/meal-tools.js';
import { seeded } from '../../world/real/geo.js';
import { disc } from '../../world/real/cafe-tools.js';
import { arm, film } from './lib/meal.js';
import { draw } from './stage3.js';

const Y = 0.86; const BASIN = [-0.14, Y, -0.04]; const LEVEL = Y + 0.125; const BOARD = [0.42, Y, 0.1]; const TOP = Y + 0.018; const BAT = [0.8, Y + 0.085, -0.17]; const KNIFE = { at: [0.72, Y + 0.018, 0.22], rx: 0, ry: 0.1, rz: 1.5 }; const CUT = 0.028;
export const setup = { icon: '🥕', sheet: '채소 손질 순서', steps: STEPS, view: { eye: [0.14, 1.62, 1.05], look: [0.14, 0.9, 0.0], fov: 50, table: Y, wall: -0.2, clear: true, room: [-1.1, 0.42, 1.2, 1.7], center: [0.1, 0.9, 0], ext: 1.0 } };
const VEG = [{ k: 'carrot', name: '당근', at: [-0.52, Y + 0.03, 0.27], ry: 0.25, mud: [[-0.1, 0.4, 0.019], [-0.03, -0.5, 0.016], [0.03, 0.2, 0.018], [0.09, -0.2, 0.013], [-0.06, 1.3, 0.014]], r: x => 0.0275 * (1 - 0.42 * ((x + 0.135) / 0.27) ** 1.4) }, { k: 'potato', name: '감자', at: [-0.66, Y + 0.037, 0.1], ry: 0.5, geo: potato }, { k: 'cabbage', name: '양배추', at: [-0.62, Y + 0.075, -0.16], ry: 0.4, geo: cabbage }];

export async function run(task, st) {
  const V = st.view; st.put(board, BOARD); st.put(g => bowl(g, 0.25, 0.16), BASIN); const water = film(st, g => disc(g, T.water), 0.45, { at: [BASIN[0], LEVEL, BASIN[2]] }); water.scale.set(0.225, 1, 0.225); const silt = film(st, g => disc(g, T.mud), 0, { at: [BASIN[0], LEVEL - 0.02, BASIN[2]] }); silt.scale.set(0.2, 1, 0.2); silt.visible = false; st.put(g => pan(g, 0.4, 0.3, 0.085, M.steel), BAT); let dirty = 0;
  st.put(g => crate(g, 0.36, 0.26, 0.04, M.bin), [-0.63, Y - 0.001, -0.05]); // the veg crate's low tray
  const veg = VEG.map((v, i) => {
    const p = st.part({ at: v.at, rot: [0, v.ry, 0], obj: 'veg', wall: 0.0, carry: { lift: 0.12 }, min: 96 }); const r = seeded(11 + i); const pieces = [];
    if (v.k === 'carrot') for (let n = 0; n <= CARROT.cuts.length; n++) pieces.push(p.add(carrotPiece(n))); else p.add(v.geo);
    const mud = []; const spot = (x, y, z, nx, ny, nz, s) => { const m = film(st, blot(T.mud, 3 + mud.length, 0.25), 0.92, { parent: p.node, at: [x, y, z] }); m.quaternion.setFromUnitVectors(st.up, m.position.clone().set(nx, ny, nz).normalize()); m.scale.set(s, s * 0.5, s); m.k = r(); mud.push(m); };
    if (v.mud) for (const [x, a, s] of v.mud) { const R = v.r(x) * 0.985; spot(x, Math.cos(a) * R, Math.sin(a) * R, 0, Math.cos(a), Math.sin(a), s); } else { const [A, B, C] = v.k === 'potato' ? [0.052, 0.036, 0.039] : [0.093, 0.078, 0.093]; for (let n = 0; n < 9; n++) { const a = r() * 6.28; const b = 0.15 + r() * 1.25; const d = [Math.sin(a) * Math.sin(b), Math.cos(b), Math.cos(a) * Math.sin(b)]; spot(d[0] * A, d[1] * B, d[2] * C, d[0] / A, d[1] / B, d[2] / C, (v.k === 'potato' ? 0.013 : 0.02) * (0.7 + r() * 0.6)); } }
    return { ...v, p, pieces, clean(k) { mud.forEach(m => m.set(clamp((1 - k) * 1.8 - m.k * 0.8, 0, 1))); } };
  }); const carrot = veg[0];
  const blade = st.part({ geo: knife, at: KNIFE.at, rot: [0, KNIFE.ry, KNIFE.rz], obj: 'knife', wall: -0.1, carry: { lift: 0.05, rz: 0, ry: 0 }, min: 110 });

  // ---------------------------------------------------------------- 1) 씻기
  st.step(0); st.allow('veg'); const ASK = '<em>채소</em>를 하나씩 <em>물 그릇</em>에 넣고, 흙이 없어질 때까지 <em>문질러</em> 씻어요'; st.hint(ASK); const z = st.xy([BASIN[0], LEVEL, BASIN[2]]); st.zone('basin', z.x, z.y, 130, 70); st.guide('drag', veg[1].p, z); let busy = false;
  const rest = { potato: [0.75, Y + 0.047, -0.17], cabbage: [0.87, Y + 0.085, -0.2], carrot: [BOARD[0], TOP + CUT, BOARD[2] - 0.02] }; // washed: two wait in the tray, the carrot goes on the board
  await Promise.all(veg.map(async (v) => {
    const { p } = v; await st.drag(p, { zones: [{ ...z, r: 150 }], cancel: () => busy }); busy = true; st.stopGuide(); st.zone('basin'); const low = LEVEL - (v.k === 'cabbage' ? 0.0 : 0.012); await p.to({ at: [BASIN[0], low, BASIN[2]], ry: v.k === 'carrot' ? 0.2 : v.ry }, 200); const run = sfx.pour(500); void run; st.scene.appendChild(p.el);
    st.hint(`<em>${v.name}</em>${v.k === 'carrot' ? '을' : '를'} 물속에서 <em>문질러</em> 흙을 씻어요`); p.path = (x, y) => { const q = st.lens.fold(x, y, { floor: low, wall: -9 }); const dx = q[0] - BASIN[0]; const dz = q[2] - BASIN[2]; const d = Math.hypot(dx, dz) || 1; const m = Math.min(d, v.k === 'potato' ? 0.12 : 0.07) / d; return [BASIN[0] + dx * m, low, BASIN[2] + dz * m]; };
    const from = dirty; await rub(st, p, { at: () => z, r: 170, need: 380, keepOn: true, progress: (k) => { v.clean(k); dirty = from + k * 0.1; silt.full = dirty; silt.set(1); p.set({ rx: Math.sin(k * 14) * 0.5 }); water.scale.set(0.225 + Math.sin(k * 40) * 0.002, 1, 0.225); } });
    v.clean(1); p.path = null; p.lock(); const up = [BASIN[0], LEVEL + 0.12, BASIN[2]]; await p.to({ at: up, r: 0, rx: 0 }, 200); await p.hop(rest[v.k], 420, 0.06, { ry: v.k === 'carrot' ? 0 : 0.7, rx: 0 }); sfx.tap(); busy = false; if (veg.some(o => o.p.el.hasAttribute('data-obj'))) { st.hint(ASK); st.zone('basin', z.x, z.y, 130, 70); }
  })); st.zone('basin');

  // ---------------------------------------------------------------- 2) 썰기
  st.step(1); st.allow('knife'); st.hint('<em>칼</em>의 손잡이를 잡고 <em>점선</em>에 대고 위아래로 썰어요 <small>당근을 누르는 손은 고양이 손!</small>'); const C = carrot.p; const cz = BOARD[2] - 0.02; const lines = CARROT.cuts.map(x => st.put(g => { for (let i = -3; i < 5; i++) { const a = i * 0.34; const R = carrot.r(x) + 0.0012; g.at(0, Math.cos(a) * R, Math.sin(a) * R, () => g.box(0.0026, 0.001, 0.0062, 0, 0, 0, M.white, { bev: 0 }), 0, a); } }, [BOARD[0] + x, TOP + CUT, cz]));
  const hold = arm(st, g => grip(g, -1, T.nitrile, T.gown), [-0.12, 1.36, 1.3], [0, 0, 0]);
  for (let i = CARROT.cuts.length - 1; i >= 0; i--) { // from the tip towards the hand that holds it
    const x = BOARD[0] + CARROT.cuts[i]; const at = st.xy([x, TOP + CUT * 1.6, cz]); st.zone('cut', at.x, at.y, 26, 46); if (i === CARROT.cuts.length - 1) st.guide('drag', st.xy([KNIFE.at[0], KNIFE.at[1], KNIFE.at[2] + 0.15]), at); hold.reach([x - 0.055, TOP + CUT * 2 + 0.018, cz + 0.035]); let low = 1;
    blade.path = (px, py, p) => { if (Math.hypot(px - at.x, py - at.y) < 62) return [x + 0.002, TOP + 0.001 + 0.052 * low * (0.45 + 0.55 * Math.abs(Math.sin(py * 0.06))), cz + 0.02]; const q = st.lens.fold(px, py, { wall: p.wz ?? -0.1, floor: Y + p.lift }); return q; };
    await rub(st, blade, { at: () => at, r: 60, need: 160, keepOn: true, progress: (k) => { low = 1 - k; blade.set({ r: 0 }); } }); st.stopGuide(); st.zone('cut'); lines[i].visible = false; sfx.snap(); carrot.pieces.slice(i + 1).forEach((m) => { m.position.x += 0.004; }); carrot.pieces[i + 1].rotation.x = 0.1 * (i % 2 ? 1 : -1); blade.path = null; await blade.to({ at: [x + 0.05, TOP + 0.1, cz + 0.03], r: 0 }, 160);
    await blade.to({ ...KNIFE, r: 0 }, 220, ease.io);
  } blade.lock(); hold.visible = false;

  // ---------------------------------------------------------------- 3) 바트
  st.step(2); C.wall = 0.0; C.unlock('carrot'); st.scene.appendChild(C.el); st.allow('carrot'); st.hint('썬 <em>당근</em>을 <em>바트</em>에 담아요'); const b = st.xy([BAT[0], BAT[1], BAT[2]]); st.zone('bat', b.x, b.y, 120, 60); st.guide('drag', C, b); await st.drag(C, { zones: [{ ...b, r: 150 }] }); st.stopGuide(); st.zone('bat'); C.lock(); await C.to({ at: [BAT[0] - 0.02, BAT[1] + 0.06, BAT[2] + 0.05], ry: 0.04 }, 220); await C.to({ at: [BAT[0] - 0.02, Y + 0.037, BAT[2] + 0.062] }, 180, ease.io);
  carrot.pieces.forEach((m, i) => { m.rotation.y = (i % 2 ? 1 : -1) * 0.1; }); sfx.thud(); sfx.great(); st.sparkle(b.x, b.y); st.floatText(b.x, b.y - 110, '손질 끝!'); await sleep(1000); void V; void draw;
  await st.result({ head: '채소 손질 끝! 🥕', rows: [['씻은 채소', '당근, 감자, 양배추'], ['썬 채소', `당근 ${CARROT.cuts.length + 1}토막`], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
