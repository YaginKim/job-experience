// 선풍기 조립 (사실적인 화면): 진짜 작업대 위에서 부품을 집어 설계도 순서대로 끼우고 나사를 조여요.
import { sfx, anim, ease } from '../stage.js';
import { choose, place, score } from '../kits/common.js';
import { STEPS } from '../kits/fac-assemble.js';
import { paper, FONT } from './stage3.js';
import { FAN, parts, screw, driver, clipboard, C } from '../../world/real/task-props.js';

const T = 0.85; const HALF = Math.PI / 2;
const A = [0, T, 0.03];                                  // the fan being built: middle of its base
const up = (p, y) => [p[0], p[1] + y, p[2]];
const MID = up(A, FAN.mid);
const PARTS = [
  { key: 'base', name: '받침대', at: [0.31, T, 0.25], rot: [0, 0.5, 0], to: A, r: 105 },
  { key: 'pole', name: '기둥', at: [0.19, T + 0.0135, 0.055], rot: [0, -0.12, -HALF], to: up(A, FAN.pole), r: 125 },
  { key: 'motor', name: '모터 몸체', at: [0.53, T + 0.086, 0.2], rot: [-HALF, 0.5, 0], to: MID, r: 105 },
  { key: 'blade', name: '날개', at: [0.4, T - 0.022, -0.17], rot: [-HALF, 0.3, 0], to: MID, r: 105 },
  { key: 'guard', name: '안전망', at: [0.68, T, -0.14], rot: [-HALF, 0, 0], to: MID, r: 105 },
];

export const setup = { icon: '🔩', sheet: '설계도 순서', steps: STEPS, view: { eye: [-0.09, 1.52, 1.2], look: [-0.09, 1.03, 0], fov: 45, table: T, wall: 0.1, clear: true, room: [-0.8, 0.45, 1, 1.5], center: [0.1, 1, 0], ext: 0.95 } };

export function blueprint(x, w, h) {
  x.fillStyle = '#eef2f3'; x.fillRect(0, 0, w, h); x.fillStyle = '#24598f'; x.fillRect(0, 0, w, 74); x.fillStyle = '#fff'; x.font = FONT(42, 800); x.textAlign = 'center'; x.fillText('선풍기 설계도', w / 2, 52);
  ['받침대', '기둥', '모터 몸체', '날개', '안전망'].forEach((n, i) => {
    const y = 150 + i * 112; x.fillStyle = '#24598f'; x.beginPath(); x.arc(48, y, 27, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = FONT(34, 800); x.textAlign = 'center'; x.fillText(i + 1, 48, y + 12); x.fillStyle = '#1f2a33'; x.textAlign = 'left'; x.font = FONT(40, 700); x.fillText(n, 196, y + 14);
    x.strokeStyle = '#24598f'; x.lineWidth = 4; x.save(); x.translate(132, y); x.beginPath();
    if (i === 0) { x.ellipse(0, 12, 40, 11, 0, 0, 7); x.moveTo(-8, 4); x.lineTo(-8, -12); x.lineTo(8, -12); x.lineTo(8, 4); } else if (i === 1) x.rect(-6, -42, 12, 84); else if (i === 2) { x.arc(0, -6, 27, 0, 7); x.moveTo(-8, 22); x.lineTo(-8, 38); x.lineTo(8, 38); x.lineTo(8, 22); } else if (i === 3) for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(a - 0.5) * 44, Math.sin(a - 0.5) * 44, Math.cos(a) * 40, Math.sin(a) * 40); x.quadraticCurveTo(Math.cos(a + 0.5) * 30, Math.sin(a + 0.5) * 30, 0, 0); } else { x.arc(0, 0, 41, 0, 7); for (let k = 0; k < 12; k++) { const a = k * 0.5236; x.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); x.lineTo(Math.cos(a) * 41, Math.sin(a) * 41); } } x.stroke(); x.restore();
    if (i < 4) { x.fillStyle = '#8ea2b3'; x.beginPath(); x.moveTo(38, y + 42); x.lineTo(58, y + 42); x.lineTo(48, y + 62); x.fill(); }
  });
  x.fillStyle = '#51606c'; x.font = FONT(27, 600); x.textAlign = 'center'; x.fillText('나사: 받침대 1개, 안전망 1개', w / 2, h - 24);
}

/** Blades that blur when they turn fast. Returns turn(radians, speed 0..1). */
export function spinner(st, part, mesh) {
  const haze = [0.3, 0.22].map((a, i) => part.add(g => g.skin((u, v) => { const q = -u * 6.2832; const r = 0.026 + v * 0.1; return [Math.cos(q) * r, Math.sin(q) * r, 0.04 + i * 0.012]; }, 48, 4, { ...C.lens, c: [0.28, 0.55, 0.75], r: 0.5 }, { two: true }), { alpha: a, loose: true }));
  const show = (k) => { const fast = k > 0.55; mesh.visible = !fast || k < 0.8; haze.forEach((h) => { h.visible = fast; }); }; show(0);
  return (a, k) => { mesh.rotation.z = a; show(k); };
}

export async function run(task, st) {
  st.put(g => clipboard(g, 0.215, 0.31), [-0.28, T + 0.2, -0.24], [-0.16, 0.14, 0]); st.put(paper(0.215, 0.31), [-0.28, T + 0.2, -0.24], [-0.16, 0.14, 0], { paper: st.view.sheet(512, 740, blueprint) });
  const mesh = {}; const P = Object.fromEntries(PARTS.map((p) => { const t = st.part({ at: p.at, rot: p.rot, obj: 'part', carry: { rx: 0, ry: 0, rz: 0, lift: 0.02 } }); mesh[p.key] = t.add(parts[p.key]); return [p.key, t]; }));
  const DH = { at: [-0.33, T + 0.0172, 0.3], rx: 0, ry: -0.25, rz: -HALF };
  const dr = st.part({ at: DH.at, rot: [DH.rx, DH.ry, DH.rz], obj: 'driver', carry: { rx: 0.35, ry: 0, rz: 0, lift: 0.03 }, wall: 0.16 }); const bit = dr.add(driver);

  const put = async (i, hint) => {
    const p = PARTS[i]; const to = st.spot(p.to); st.allow('part'); st.guide('drag', P[p.key], to);
    await choose(st, { right: P[p.key], wrongs: PARTS.slice(i + 1).map(q => ({ piece: P[q.key], msg: `설계도를 봐요! 지금은 <b>${p.name}</b> 차례예요` })), to, r: p.r, hint, zone: [i > 1 ? 90 : 80, i > 1 ? 90 : 46] });
    P[p.key].lock(); sfx.snap(); st.floatText(to.x + 190, to.y - 30, `${p.name} 끼움!`);
  };
  const tighten = async (at, rx, hold) => {
    st.allow('driver'); const sc = st.part({ at, rot: [rx, 0, 0], hit: false }); const head = sc.add(g => screw(g, 1.15)); const out = (k) => { head.position.y = 0.014 * k; head.rotation.z = 0.2 * k; }; out(1); sfx.clink();
    const tip = 0.007; const n = [0, Math.cos(rx), Math.sin(rx)]; const on = k => at.map((v, i) => v + n[i] * (tip + 0.014 * k)); const to = st.spot(on(1), [hold, 0, 0]);
    await place(st, dr, { to, r: 75, hint: '<em>드라이버</em>를 끌어다 반짝이는 <em>나사</em>에 대요', zone: [34, 34] });
    st.hint('<em>드라이버를 꾹 누르고</em> 있으면 나사가 조여져요'); st.zone('hold', to.x, to.y, 34, 34); st.guide('tap', { x: dr.x, y: dr.y - (rx ? -60 : 90) });
    let turn = null;
    await st.hold(dr.el, 1500, (k, down, edge) => { if (edge === 'start') { turn = sfx.grind(); st.stopGuide(); } if (edge === 'stop') { turn?.stop(); turn = null; } if (down) { bit.rotation.y = -k * 26; head.rotation.y = -k * 26; out(1 - k); dr.set({ at: on(1 - k) }); } });
    out(0); st.zone('hold'); sfx.snap(); st.sparkle(to.x, to.y, 5); st.floatText(to.x + 70, to.y - 30, '꽉!'); await dr.to(DH, 420, ease.io);
  };

  // ---------------------------------------------------------------- 1~5) 조립
  st.step(0); await put(0, '설계도 1번! <em>받침대</em>를 작업대 가운데에 놓아요');
  st.step(1); await put(1, '설계도 2번! <em>기둥</em>을 받침대 위에 꽂아요'); await tighten(A.map((v, i) => v + FAN.screwBase[i]), 0, 0.3);
  st.step(2); await put(2, '설계도 3번! <em>모터 몸체</em>를 기둥 꼭대기에 끼워요');
  st.step(3); await put(3, '설계도 4번! <em>날개</em>를 모터 앞에 끼워요');
  st.step(4); await put(4, '설계도 5번! <em>안전망</em>으로 날개를 덮어요'); await tighten(MID.map((v, i) => v + FAN.screwGuard[i]), HALF, HALF + 0.3);

  // ---------------------------------------------------------------- 6) 시험
  st.step(5); st.allow(); st.hint('받침대의 초록 <em>전원 버튼</em>을 눌러 잘 돌아가는지 시험해요');
  const b = A.map((v, i) => v + FAN.button[i]); const btn = st.part({ at: b, box: [-0.012, 0, -0.012, 0.012, 0.008, 0.012], min: 76 }); st.zone('btn', btn.x, btn.y, 26, 20); st.guide('tap', btn);
  await st.tap(btn.el); st.stopGuide(); st.zone('btn');
  const turn = spinner(st, P.blade, mesh.blade); const wind = sfx.pump(); let a = 0; let v = 0; let goal = 1;
  const off = st.view.onTick((dt) => { v += (goal - v) * (1 - Math.exp(-dt * (goal ? 1.8 : 1.1))); a -= dt * (2 + v * 46); turn(a, v); });
  await anim(2600, () => {}); sfx.great(); const m = st.xy(MID); st.sparkle(m.x, m.y); st.floatText(m.x, m.y - 190, '바람이 잘 나와요!'); await anim(1300, () => {});
  goal = 0; wind.stop();

  await st.result({ head: '선풍기 조립 끝! 🔩', rows: [['조립 순서', '받침대 → 기둥 → 모터 → 날개 → 안전망'], ['조인 나사', '2개'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  off(); await st.close();
  return { quality: score(st) };
}
