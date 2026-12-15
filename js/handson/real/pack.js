// 제품 포장 (사실적인 화면): 상자를 세우고 선풍기·완충재·설명서를 넣은 뒤 날개를 닫아 테이프와 라벨을 붙여요.
import { sfx, sleep, anim, ease } from '../stage.js';
import { place, score } from '../kits/common.js';
import { STEPS } from '../kits/fac-pack.js';
import { BOX, boxBody, flap, flatBox, foamBlock, tapeGun, booklet, wholeFan, C } from '../../world/real/task-props.js';
import { draw, paper, FONT } from './stage3.js';

const T = 0.82; const HALF = Math.PI / 2; const B = [0.0, T, -0.04]; const { w, h, d } = BOX; const TOP = T + h; const FZ = B[2] + d / 2;
export const setup = { icon: '📦', sheet: '포장 순서', steps: STEPS, view: { eye: [0.11, 1.98, 1.36], look: [0.11, 1.0, -0.02], fov: 43, table: T, wall: FZ + 0.16, clear: true, room: [-0.8, 0.45, 1.1, 1.8], center: [0.15, 1, 0], ext: 0.95 } };

const cover = (x, W, H) => { x.fillStyle = '#f6f5f0'; x.fillRect(0, 0, W, H); x.fillStyle = '#24598f'; x.fillRect(0, 0, W, 150); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = FONT(56, 800); x.fillText('사용 설명서', W / 2, 96); x.strokeStyle = '#24598f'; x.lineWidth = 6; x.beginPath(); x.arc(W / 2, 320, 92, 0, 7); x.stroke(); for (let i = 0; i < 12; i++) { const a = i * 0.5236; x.beginPath(); x.moveTo(W / 2, 320); x.lineTo(W / 2 + Math.cos(a) * 92, 320 + Math.sin(a) * 92); x.lineWidth = 3; x.stroke(); } x.fillStyle = '#24598f'; x.fillRect(W / 2 - 7, 412, 14, 64); x.fillRect(W / 2 - 60, 474, 120, 14); };
const label = (x, W, H) => { x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, W, H); x.strokeStyle = '#1f2a33'; x.lineWidth = 5; x.strokeRect(8, 8, W - 16, H - 16); x.fillStyle = '#1f2a33'; x.textAlign = 'center'; x.font = FONT(62, 800); x.fillText('선풍기 1대', W / 2, 92); let q = 46; for (let i = 0; q < W - 50; i++) { const k = 4 + ((i * 7) % 5) * 3; x.fillRect(q, 126, k, 110); q += k + 5 + ((i * 5) % 3) * 4; } x.font = FONT(28, 600); x.fillText('조립 작업장', W / 2, 280); };
const spotArt = (x, W, H) => { x.fillStyle = '#b98e5f'; x.fillRect(0, 0, W, H); x.strokeStyle = '#5f4326'; x.setLineDash([22, 14]); x.lineWidth = 7; x.strokeRect(10, 10, W - 20, H - 20); x.fillStyle = '#5f4326'; x.textAlign = 'center'; x.font = FONT(50, 700); x.fillText('라벨 자리', W / 2, H / 2 + 18); };

export async function run(task, st) {
  const V = st.view;
  const flat = st.part({ geo: flatBox, at: [-0.16, T, 0.02], obj: 'net' });
  const box = V.group(); box.position.set(...B); V.mesh(draw(g => boxBody(g)), { parent: box }); const mark = V.mesh(paper(0.15, 0.1), { parent: box, paper: V.sheet(450, 300, spotArt), at: [0, 0.2, d / 2 + 0.0012] }); box.visible = false;
  const F = [-1, 1].map((s) => { const p = st.part({ geo: g => flap(g, w / 2 - 0.001, d), at: [B[0] + s * w / 2, TOP, B[2]], rot: [0, s > 0 ? Math.PI : 0, 2.35], obj: 'flap' }); return p.lock().hide(); });
  const fan = st.part({ geo: g => wholeFan(g), at: [0.39, T, -0.06], rot: [0, -0.25, 0], obj: 'fan', carry: { lift: 0.08, ry: 0 } });
  const foams = [[0.59, T, -0.2, 0.1], [0.7, T, -0.2, 0.05]].map(([x, y, z, r], i) => st.part({ geo: foamBlock, at: [x, y, z], rot: [0, i ? r : r, 0], obj: 'foam', carry: { lift: 0.06, ry: 0 } }));
  const manual = st.part({ geo: g => booklet(g), at: [0.33, T, 0.25], rot: [0, 0.2, 0], obj: 'manual', carry: { rx: 0.5, ry: 0, lift: 0.1 } }); manual.add(paper(0.149, 0.209), { paper: V.sheet(400, 560, cover), at: [0, 0.0052, 0], rot: [-HALF, 0, 0], loose: true });
  const lab = st.part({ at: [0.52, T + 0.002, 0.28], rot: [-HALF, 0, 0.15], obj: 'label', carry: { rx: -0.2, rz: 0, lift: 0.06 } }); lab.add(paper(0.14, 0.092), { paper: V.sheet(456, 300, label) });
  const GUN = { at: [0.69, T, 0.2], rx: 0, ry: 0.5, rz: 0 };
  // along the top of the box first, then down its front
  const path = (x, y, p) => { const a = st.lens.fold(x, y, { floor: TOP + 0.004, wall: -9 }); const z = Math.max(B[2] - d / 2, a[2]); if (z <= FZ) { p.rx = 0; return [B[0], TOP + 0.004, z]; } const q = st.lens.fold(x, y, { floor: -9, wall: FZ }); const k = Math.min(TOP, Math.max(T + 0.3, q[1])); p.rx = HALF * Math.min(1, (TOP - k) / 0.03); return [B[0], k, FZ + 0.004]; };
  const gun = st.part({ geo: tapeGun, at: GUN.at, rot: [0, GUN.ry, 0], obj: 'tape' });
  const strips = [draw(g => g.box(0.048, 0.0007, 1, 0, 0, 0.5, C.tape, { bev: 0 })), draw(g => g.box(0.048, 1, 0.0007, 0, -1, 0, C.tape, { bev: 0 }))].map((g, i) => { const m = st.put(g, i ? [B[0], TOP, FZ + 0.001] : [B[0], TOP + 0.0006, B[2] - d / 2]); m.visible = false; return m; });

  // ---------------------------------------------------------------- 1) 상자 세우기
  st.step(0); st.allow('net'); st.hint('<em>펼친 상자</em>를 눌러 상자 모양으로 접어요'); st.guide('tap', flat); await st.tap(flat.el); st.stopGuide(); sfx.pick(); flat.hide(); box.visible = true; F.forEach(p => p.hide(false));
  await anim(620, (k) => { box.scale.set(1 + 0.5 * (1 - k), Math.max(0.02, k), 1 + 0.15 * (1 - k)); F.forEach((p, i) => p.set({ at: [B[0] + (i ? 1 : -1) * w / 2 * box.scale.x, T + h * box.scale.y, B[2]], rz: 2.35 + 0.8 * (1 - k) })); }, ease.back); sfx.snap();

  // ---------------------------------------------------------------- 2) 선풍기
  const into = async (p, at, o = {}) => { p.lock(); await p.to({ at: [at[0], TOP + 0.02, at[2]], rx: 0, ry: 0, rz: 0, ...o }, 260); await p.to({ at }, 380, ease.io); };
  const over = st.spot([B[0], TOP + 0.03, B[2] + 0.02]);
  st.step(1); st.allow('fan'); await place(st, fan, { to: over, r: 190, zone: [170, 90], snap: false, hint: '<em>선풍기</em>를 상자 안 가운데에 넣어요' }); await into(fan, [B[0], T + 0.006, B[2]]); sfx.thud();

  // ---------------------------------------------------------------- 3) 완충재
  st.step(2); st.allow('foam'); st.hint('<em>완충재</em>를 선풍기 <em>양옆</em>에 끼워요<small>옮길 때 흔들려 깨지지 않게!</small>');
  const zones = [-1, 1].map(s => ({ ...st.xy([B[0] + s * 0.176, TOP, B[2] + 0.02]), r: 100, s })); zones.forEach((z, i) => st.zone(`f${i}`, z.x, z.y, 42, 74)); st.guide('drag', foams[0], zones[1]);
  await Promise.all(foams.map(async (p) => { const i = await st.drag(p, { zones }); zones[i].used = true; st.zone(`f${i}`); st.stopGuide(); const { s } = zones[i]; await into(p, [B[0] + s * 0.176, T + 0.006, B[2]], { ry: s > 0 ? 0 : Math.PI }); sfx.snap(); }));

  // ---------------------------------------------------------------- 4) 설명서
  st.step(3); st.allow('manual'); await place(st, manual, { to: over, r: 170, zone: [110, 70], snap: false, hint: '<em>설명서</em>를 선풍기 위에 넣어요' }); manual.lock(); await manual.to({ at: [B[0] + 0.01, TOP - 0.014, B[2]], rx: 0.02, ry: 0.12, rz: 0 }, 420, ease.io); sfx.snap();

  // ---------------------------------------------------------------- 5) 날개 닫기 + 테이프
  st.step(4); F[0].unlock('flap'); F[1].unlock('flap'); st.allow('flap'); st.hint('상자 <em>날개 두 개</em>를 눌러 닫아요'); const mid = s => st.xy([B[0] + s * (w / 2 + 0.07), TOP + 0.08, B[2]]); st.guide('tap', mid(-1));
  await Promise.all(F.map(async (p, i) => { await st.tap(p.el); st.stopGuide(); p.lock(); sfx.pick(); await p.to({ rz: i ? 0.004 : 0 }, 420, ease.io); sfx.thud(); }));
  st.allow('tape'); gun.lift = 0; await gun.hop([B[0], TOP + 0.004, B[2] - d / 2], 560, 0.2, { ry: 0 }); gun.unlock('tape'); gun.path = path; gun.carry = {};
  const roll = () => { const z = gun.p[2] - (B[2] - d / 2); strips[0].visible = z > 0.01; strips[0].scale.z = Math.max(0.01, Math.min(d, z)); const y = TOP - gun.p[1]; strips[1].visible = y > 0.004; strips[1].scale.y = Math.max(0.004, y); };
  const end = st.xy([B[0], TOP - 0.1, FZ]); st.hint('<em>테이프</em>를 날개가 만나는 줄을 따라 <em>앞쪽 아래까지</em> 끌어 붙여요'); st.zone('tape', end.x, end.y, 40, 32); st.guide('drag', gun, end);
  await st.drag(gun, { zones: [{ ...end, r: 62 }], move: roll }); st.stopGuide(); st.zone('tape'); gun.set({ ...end }); roll(); sfx.ok(); gun.path = null; gun.lock(); await gun.hop([GUN.at[0], T, GUN.at[2]], 560, 0.16, { rx: 0, ry: GUN.ry });

  // ---------------------------------------------------------------- 6) 라벨
  st.step(5); st.allow('label'); await place(st, lab, { to: st.spot([B[0], T + 0.2, FZ + 0.003]), r: 100, zone: [88, 58], hint: '<em>라벨</em>을 상자 앞면 점선 칸에 붙여요' }); mark.visible = false; lab.lock();
  sfx.great(); const c = st.xy([B[0], T + 0.3, FZ]); st.sparkle(c.x, c.y); st.floatText(c.x, c.y - 200, '포장 완성!'); await sleep(1100);

  await st.result({ head: '제품 포장 끝! 📦', rows: [['포장 순서', '접기 → 제품 → 완충재 → 설명서 → 테이프 → 라벨'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}