// 불량 검사 (사실적인 화면): 진짜 돋보기로 완성품 3대의 나사를 살펴보고, 표시 → 분리 → 보고해요.
import { sfx, sleep, ease } from '../stage.js';
import { ask, say, place, score } from '../kits/common.js';
import { STEPS } from '../kits/fac-inspect.js';
import { FAN, wholeFan, screw, magnifier, rejectTray, radio } from '../../world/real/task-props.js';
import { S } from '../../world/real/workshop-props.js';
import { paper, FONT } from './stage3.js';

const T = 0.85; const HALF = Math.PI / 2; const FX = [-0.4, -0.09, 0.22]; const FZ = -0.04; const TRAY = [0.46, T, 0.06]; const R = 0.056; const ZOOM = 2.6;
export const setup = { icon: '🔍', sheet: '불량 검사 순서', steps: STEPS, view: { eye: [-0.17, 1.38, 1.28], look: [-0.17, 1.03, 0], fov: 44, table: T, wall: 0.28, clear: true, room: [-0.9, 0.4, 0.9, 1.7], center: [0, 1, 0.1], ext: 0.8 } };

const sticker = (x, w, h) => { x.fillStyle = '#d3281d'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 12; x.strokeRect(16, 16, w - 32, h - 32); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = FONT(130, 800); x.fillText('불량', w / 2, h / 2 + 46); };
const tag = (t, bg, fg) => (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.textAlign = 'center'; x.font = FONT(h * 0.62, 800); x.fillText(t, w / 2, h * 0.73); };

export async function run(task, st) {
  const V = st.view; const d = Math.floor(Math.random() * 3); const kind = Math.random() < 0.5 ? 'base' : 'guard';
  const spots = { base: [FAN.screwBase, [0, 0, 0]], guard: [[FAN.screwGuard[0], FAN.mid + FAN.screwGuard[1], FAN.screwGuard[2]], [HALF, 0, 0]] };
  const fans = FX.map((x, i) => {
    const p = st.part({ geo: g => wholeFan(g), at: [x, T, FZ], rot: [0, 0, 0], carry: { lift: 0.05 } }); p.lock();
    for (const k of ['base', 'guard']) { const [at, rot] = spots[k]; const bad = i === d && k === kind; const up = bad ? 0.0135 : 0; p.add(g => screw(g, 1.15), { at: k === 'base' ? [at[0], at[1] + up, at[2]] : [at[0], at[1], at[2] + up], rot: bad ? [rot[0] + 0.12, 0, 0.3] : rot, loose: true }); }
    st.put(paper(0.1, 0.034), [x, T + 0.018, FZ + 0.2], [-0.75, 0, 0], { paper: V.sheet(300, 102, tag(`${i + 1}번`, '#f4f2ea', '#1f2a33')) }); return p;
  });
  const fan = fans[d]; const at = spots[kind][0]; const DEF = st.xy([FX[d] + at[0], T + at[1] + (kind === 'base' ? 0.013 : 0), FZ + at[2]]);
  st.put(g => rejectTray(g, 0.25, 0.32), TRAY); st.put(paper(0.2, 0.05), [TRAY[0], T + 0.034, TRAY[2] + 0.1642], [0, 0, 0], { paper: V.sheet(400, 100, tag('불량품 칸', '#f4f2ea', '#c0271f')) });
  const RADIO = [-0.5, T, 0.2]; const ra = st.part({ geo: radio, at: RADIO, rot: [0, 0.35, 0], obj: 'radio', tag: '' });
  const SP = { at: [-0.02, T + 0.0035, 0.27], rot: [-HALF, 0, 0] }; st.put(g => g.box(0.12, 0.002, 0.085, 0, 0, 0, S.paper, { bev: 0 }), [SP.at[0], T, SP.at[2]]);
  const stick = st.part({ at: SP.at, rot: SP.rot, obj: 'sticker', carry: { rx: -0.1, lift: 0.04 }, wall: 0.2 }); stick.add(paper(0.085, 0.052), { paper: V.sheet(340, 208, sticker) });
  const LENS = { at: [0.24, T + 0.0095, 0.26], rx: -HALF, ry: 0, rz: 0.3 };
  const lens = st.part({ geo: g => magnifier(g, R), at: LENS.at, rot: [LENS.rx, 0, LENS.rz], obj: 'lens' }); V.glass(R, lens.node); V.zoomOn(false);

  // ---------------------------------------------------------------- 1) 돋보기
  st.step(0); st.allow('lens'); st.hint('<em>돋보기</em>를 끌고 다니며 제품 3대를 꼼꼼히 살펴요<small>나사가 덜 조여진 곳을 찾아요</small>'); st.guide('drag', lens, st.xy([FX[0], T + 0.12, 0.1]));
  await new Promise((res) => {
    const el = lens.el; let g = null; let dwell = 0; let last = 0; let done = false; st.help(() => ({ kind: 'drag', a: () => ({ x: lens.x, y: lens.y }), b: { x: DEF.x, y: DEF.y + (last ? 0 : 60) }, slow: true }));
    const near = () => { const e = st.xy([lens.p[0] + R, lens.p[1], lens.p[2]]); V.zoomAt(lens.x, lens.y, Math.abs(e.x - lens.x) / ZOOM); };
    const tick = V.onTick((dt) => { if (g && Math.hypot(lens.x - DEF.x, lens.y - DEF.y) < 34) dwell += dt; else dwell = Math.max(0, dwell - dt); if (dwell > 0.4 && !done) { done = true; off(); res(); } });
    const dn = (e) => { if (done) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } const p = st.point(e); g = { dx: p.x - lens.x, dy: p.y - lens.y }; if (!last) { g.dy += 60; last = 1; } sfx.pick(); st.stopGuide(); lens.to({ rx: 0, rz: 0 }, 220); V.zoomOn(true); near(); };
    const mv = (e) => { if (!g || done) return; const p = st.point(e); lens.set({ x: Math.max(545, Math.min(1560, p.x - g.dx)), y: Math.max(150, Math.min(690, p.y - g.dy)) }); near(); };
    const up = () => { g = null; };
    const off = () => { tick(); el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
  sfx.ok(); const red = { c: [0.8, 0.02, 0.015], r: 0.5, m: 0, t: 0 }; fan.add(g => g.ring(0.021, 0.0022, 0, 0, 0, red, { seg: 36, side: 8 }), { at: [at[0], at[1] + (kind === 'base' ? 0.012 : 0), at[2] + 0.018], loose: true });
  st.floatText(DEF.x, DEF.y - 110, `${d + 1}번 나사가 덜 조여졌어요!`, '#c0392b'); await sleep(1700); V.zoomOn(false); await lens.to(LENS, 450, ease.io); lens.lock();

  // ---------------------------------------------------------------- 2) 대답
  st.step(1); st.allow(); st.hint('불량품을 찾았어요. <em>어떻게 할까요?</em>'); await ask(st, task.choice, { who: '상황' }); say(st, '');

  // ---------------------------------------------------------------- 3) 스티커
  st.step(2); st.allow('sticker'); const front = i => [FX[i], T + FAN.mid, FZ + 0.111];
  await place(st, stick, { to: st.spot(front(d), [-0.08, 0, 0.07]), r: 105, zone: [100, 100], hint: `<em>불량 스티커</em>를 <em>${d + 1}번</em> 제품에 붙여요<small>다른 사람이 모르고 쓰지 않게 표시해요</small>`,
    wrong: FX.map((_, i) => (i === d ? null : { ...st.xy(front(i)), r: 105, msg: `${i + 1}번은 정상 제품이에요. 불량은 ${d + 1}번이에요` })).filter(Boolean) });
  sfx.snap(); stick.attach(fan, [0, FAN.mid, 0.111], [-0.08, 0, 0.07]);

  // ---------------------------------------------------------------- 4) 불량품 칸
  st.step(3); lens.hide(); fan.unlock('fan'); st.allow('fan'); st.scene.appendChild(fan.el);
  await place(st, fan, { to: st.spot([TRAY[0], T + 0.007, TRAY[2] - 0.01], [0, -0.2, 0]), r: 130, zone: [120, 56], hint: '불량품을 빨간 <em>불량품 칸</em>으로 옮겨 따로 두어요<small>정상품과 섞이지 않게!</small>' }); sfx.thud(); fan.lock();

  // ---------------------------------------------------------------- 5) 보고
  st.step(4); st.allow('radio'); st.hint('<em>무전기</em>를 눌러 반장님께 불량을 알려요'); st.guide('tap', { x: ra.x, y: ra.y - 60 }); await st.tap(ra.el); st.stopGuide(); sfx.chirp();
  ra.hop([RADIO[0] + 0.1, T + 0.13, 0.42], 420, 0.03, { ry: 0.1 }); say(st, `${d + 1}번 제품 ${kind === 'base' ? '받침대' : '안전망'} 나사가 덜 조여져서 불량품 칸에 두었습니다.`, '나'); await sleep(2200);
  say(st, '보고 고마워요! 같은 작업대에서 만든 제품의 나사도 다시 확인할게요.', '반장님'); sfx.great(); await sleep(2600); say(st, '');

  await st.result({ head: '불량 검사 끝! 🔍', rows: [['찾은 불량', `${d + 1}번 제품 · ${kind === 'base' ? '받침대' : '안전망'} 나사 덜 조임`], ['한 일', '표시 → 분리 → 보고'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}