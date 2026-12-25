// 도구 준비하기 (사실적인 화면): 하는 일을 읽고 도구 벽에서 알맞은 도구를 골라 쟁반에 담아요.
import { sfx, sleep } from '../stage.js';
import { STEPS } from '../kits/wheel-tools.js';
import { score } from '../kits/common.js';
import { P, HALF, fit, board, need, warn } from './lib/ward.js';

const B = P.BENCH; const TRAY = [-0.1, B.h, 0.06];
const JOB = { driver: ['드라이버', '나사를 돌려요'], spanner: ['스패너', '너트를 조이고 풀어요'], steam: ['스팀 건', '뜨거운 김으로 씻어요'], brush: ['붓', '틈새 먼지를 털어요'], cloth: ['손걸레', '물기를 닦아요'] };
const NO = { hammer: '망치는 <b>못을 박을 때</b> 써요. 휠체어를 두드리면 찌그러져요', scissors: '가위는 <b>자를 때</b> 써요. 오늘은 자를 것이 없어요' };
export const setup = { icon: '🧰', sheet: '도구 준비하는 순서', steps: STEPS, view: { eye: [0.0, 1.6, 1.24], look: [0.0, 1.3, -0.2], fov: 62, table: B.h, wall: 0.0, clear: true, room: [-1.2, 0.3, 1.2, 2.0], center: [0, 1.1, 0], ext: 1.2 } };

export async function run(task, st) {
  const V = st.view; st.put(g => P.tray(g, 0.62, 0.32), TRAY); const got = [];
  const sheet = board(st, 0.34, 0.4, 620, (x, W, H) => { x.fillStyle = '#fffef8'; x.fillRect(0, 0, W, H); x.fillStyle = '#2f8a62'; x.fillRect(0, 0, W, H * 0.16); fit(x, '필요한 도구', W / 2, H * 0.085, H * 0.095, 800, '#fff', W * 0.9); Object.entries(JOB).forEach(([k, [n]], i) => { const y = H * (0.25 + i * 0.155); x.strokeStyle = '#2f8a62'; x.lineWidth = 5; x.strokeRect(W * 0.08, y - H * 0.045, H * 0.09, H * 0.09); if (got.includes(k)) { fit(x, '✓', W * 0.08 + H * 0.045, y, H * 0.12, 800, '#2f8a62', W); } fit(x, n, W * 0.3, y + H * 0.005, H * 0.1, 700, '#23303a', W * 0.62, 'left'); }); }, { at: [0.72, B.h + 0.2, 0.1], rot: [-0.22, -0.18, 0] }); st.put(g => { g.box(0.36, 0.42, 0.012, 0, -0.21, -0.008, P.A.wood, { bev: 0.003 }); g.box(0.36, 0.02, 0.09, 0, -0.215, -0.03, P.A.wood, { bev: 0.003 }); }, [0.72, B.h + 0.2, 0.1], [-0.22, -0.18, 0]);
  const parts = {}; for (const [k, [x, y]] of Object.entries(P.PEGS)) parts[k] = st.part({ geo: P.hungTool[k], at: [x, y, B.z], obj: 'tool', min: 108, wall: 0.05, carry: { lift: 0.02 } }); parts.steam = st.part({ geo: g => g.at(0, 0.035, -0.2, () => P.steamGun(g), 0, 0, HALF), at: [-0.68, B.h + 0.006, 0.08], rot: [0, 0.5, 0], obj: 'tool', min: 120, carry: { lift: 0.05 } });
  for (const [k, p] of Object.entries(parts)) { p.key = k; p.rest = p.home(); } const LAY = { driver: { at: [TRAY[0] - 0.24, B.h + 0.024, 0.14], rx: -HALF, ry: 0, rz: 0 }, spanner: { at: [TRAY[0] - 0.16, B.h + 0.012, 0.13], rx: -HALF, ry: PI2(), rz: 0 }, steam: { at: [TRAY[0] + 0.06, B.h + 0.012, 0.1], rx: 0, ry: 0.0, rz: 0 }, brush: { at: [TRAY[0] + 0.14, B.h + 0.022, 0.0], rx: -HALF + 0.05, ry: 0, rz: 0 }, cloth: { at: [TRAY[0] + 0.23, B.h + 0.012, -0.08], rx: HALF * 0.98, ry: 0, rz: 0 } };
  const z = st.xy([TRAY[0], B.h + 0.02, TRAY[2]]); const mid = p => st.xy([p.p[0] + (p.box[0] + p.box[3]) / 2, p.p[1] + (p.box[1] + p.box[4]) / 2, p.p[2]]);
  const take = async (keys, tell) => { while (keys.length) { st.allow('tool'); tell(keys); st.zone('tray', z.x, z.y, 190, 70); st.guide('drag', mid(parts[keys[0]]), z); let over = false; const left = Object.values(parts).filter(p => !p.done); let won = null;
    await new Promise((res) => { left.forEach(async (p) => { for (;;) { await st.drag(p, { zones: [{ ...z, r: 230 }], anchor: () => mid(p), cancel: () => over, right: keys.includes(p.key) ? 0 : -1, slow: true }); if (over) return; if (keys.includes(p.key)) { over = true; won = p; res(); return; } const [n, u] = JOB[p.key] || []; warn(st, NO[p.key] || `${n}${n === '스팀 건' ? '은' : n === '붓' ? '은' : '는'} <b>${u}</b>. 지금 찾는 도구가 아니에요`, 2600); await p.to({ ...p.rest, r: 0 }, 340); } }); });
    st.stopGuide(); st.zone('tray'); won.done = true; won.lock(); await won.to({ ...LAY[won.key], r: 0 }, 260); sfx.clink(); got.push(won.key); sheet.redraw(); st.floatText(z.x, z.y - 80, `${JOB[won.key][0]}!`); keys.splice(keys.indexOf(won.key), 1); await sleep(200); } };
  st.step(0); await take(['driver'], () => st.hint('<em>나사를 돌리는 도구</em>를 찾아 쟁반에 담아요 <small>끝이 십자 모양이에요</small>'));
  st.step(1); await take(['spanner'], () => st.hint('육각 <em>너트를 조이고 푸는 도구</em>를 찾아요 <small>끝이 벌어진 쇠 도구예요</small>'));
  st.step(2); await take(['steam', 'brush', 'cloth'], k => st.hint(`이제 <em>씻고 닦는 도구</em> 세 가지를 담아요 ${need(3 - k.length, 3)}<small>스팀 건, 붓, 손걸레</small>`));
  sfx.great(); st.sparkle(z.x, z.y, 10); await sleep(900); void V;
  await st.result({ head: '도구를 모두 챙겼어요! 🧰', rows: Object.values(JOB).map(([n, u]) => [n, u]).concat([['실수', `${st.mistakes}번`]]), quality: score(st) }); await st.close(); return { quality: score(st) };
}
function PI2() { return 0; }
