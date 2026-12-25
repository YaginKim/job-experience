// 스팀 세차기 준비 (사실적인 화면): 물 밸브 → 전원 → 압력 5바 확인 → 물통에 대고 시험 분사.
import { sfx, sleep, anim, ease } from '../stage.js';
import { FONT } from './stage3.js';
import { STEPS } from '../kits/wash-steamer.js';
import { place, say, score } from '../kits/common.js';
import { P, board, draw, film, put, steamer } from './lib/wash.js';
import { T } from '../../world/real/meal-tools.js';

const S = P.STEAMER; const Z = S.face; const PAIL = [0.74, 0, 0.36]; const MATE = [-1.25, 0, -0.75];
export const setup = { icon: '♨️', sheet: '기계 준비 순서', steps: STEPS, view: { eye: [0.1, 1.42, 2.0], look: [0.08, 0.72, 0.1], fov: 48, table: 0.02, wall: 0.55, clear: true, room: [-1.5, 0.5, 1.5, 2.2], center: [0.1, 0.6, 0.4], ext: 1.4 } };

export async function run(task, st) {
  const V = st.view; const steam = steamer(st); const mate = put(st, { gloves: true }, MATE, 0.55); st.put(g => P.bucket(g, 0.17, 0.3, P.M.bucket, 0.35), PAIL);
  const press = (x, y, w, h, obj, min = 90) => st.press([[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]].map(([a, b]) => [a, b, Z + 0.02]), obj, { min });
  // the dial, the switch and the green lamp
  const [gx, gy] = S.gauge; st.put(g => g.at(0, 0, 0, () => { g.lathe([[0.078, 0], [0.078, 0.02], [0.07, 0.026], [0.066, 0.02], [0, 0.02]], 0, 0, 0, P.M.bright, { seg: 44 }); g.lathe([[0.0655, 0.0205], [0, 0.0205]], 0, 0, 0, P.M.white, { seg: 40 }); }, 0, Math.PI / 2), [gx, gy, Z]);
  const dial = board(st, 0.093, 0.093, 460, (x, w, h, b = 0) => { x.fillStyle = '#eceeec'; x.fillRect(0, 0, w, h); const c = w / 2; const A = v => (-225 + v / 8 * 270) * Math.PI / 180; x.lineWidth = 34; for (const [a, e, k] of [[0, 4.5, '#e3b11c'], [4.5, 6, '#2c9a58'], [6, 8, '#c23a2c']]) { x.strokeStyle = k; x.beginPath(); x.arc(c, c, w * 0.42, A(a), A(e)); x.stroke(); } x.fillStyle = '#1d2b30'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(w * 0.13, 800); for (const v of [0, 2, 5, 8]) x.fillText(String(v), c + Math.cos(A(v)) * w * 0.29, c + Math.sin(A(v)) * w * 0.29); x.font = FONT(w * 0.1, 700); x.fillText('바', c, c + w * 0.2); x.strokeStyle = '#c23a2c'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(c - Math.cos(A(b)) * w * 0.08, c - Math.sin(A(b)) * w * 0.08); x.lineTo(c + Math.cos(A(b)) * w * 0.36, c + Math.sin(A(b)) * w * 0.36); x.stroke(); x.fillStyle = '#1d2b30'; x.beginPath(); x.arc(c, c, 16, 0, 7); x.fill(); }, { at: [gx, gy, Z + 0.0216], rough: 0.3 });
  const lampOn = st.put(g => g.lathe([[0.022, 0], [0.022, 0.004], [0, 0.007]], 0, 0, 0, P.M.pilot, { seg: 24 }), [S.start[0], S.start[1], Z + 0.017], [Math.PI / 2, 0, 0]); lampOn.visible = false; const knob = st.put(g => g.box(0.04, 0.04, 0.012, 0, -0.02, 0, P.M.red, { bev: 0.003 }), [S.power[0] - 0.024, S.power[1], Z + 0.01]);
  const valve = st.part({ geo: g => P.valveWheel(g, 0, 0, 0), at: [S.valve[0], S.valve[1], Z], obj: 'valve', min: 120, tag: '물 밸브' }); const gun = st.part({ geo: g => g.at(0, 0, 0, () => P.steamGun(g)), at: [S.hook[0] + 0.02, S.hook[1] + 0.0, S.hook[2] - 0.28], rot: [0, 0, 0], obj: 'gun', tag: '스팀 건', wall: 0.55, floor: 0.36, carry: { lift: 0.05, rx: -1.15, ry: 0 }, min: 120 });

  st.step(0); st.allow('valve'); st.hint('파란 <em>물 밸브</em>를 눌러 물을 열어요 <small>물이 있어야 스팀을 만들 수 있어요</small>'); st.guide('tap', valve); await st.tap(valve.el); st.stopGuide(); valve.lock(); sfx.pour(1100); await valve.to({ rz: -4.2 }, 1000, ease.io); sfx.ok();
  const power = press(S.power[0], S.power[1], 0.06, 0.035, 'power'); st.step(1); st.allow('power'); st.hint('빨간 <em>전원 스위치</em>를 눌러 켜요'); st.guide('tap', power); await st.tap(power.el); st.stopGuide(); power.on(false); knob.position.x += 0.05; sfx.snap(); lampOn.visible = true;

  // ---------------------------------------------------------------- 압력
  st.step(2); await st.aim({ eye: [0.1, 1.02, 1.12], look: [0.04, 0.78, Z], fov: 40, table: 0.02, wall: 0.55 }, 700); let bar = 0; const heat = V.onTick((dt) => { bar = Math.min(5.3, bar + Math.min(dt, 0.1) * 0.85); dial.redraw(bar); }); const pump = sfx.pump(); const eye = press(gx, gy, 0.075, 0.075, 'dial', 150); st.allow('dial'); st.hint('압력이 올라가요. 바늘이 <em>초록색(5바)</em>에 오면 <em>압력계</em>를 눌러 확인해요'); st.guide('tap', eye); st.help(() => (bar >= 4.5 ? eye : false));
  await new Promise((ok) => { eye.el.addEventListener('pointerdown', function f(e) { e.preventDefault(); if (bar < 4.5) { st.addMistake(); sfx.no(); st.toast('<span class="hs-warn">아직 바늘이 <b>노란색</b>이에요. <b>초록색</b>이 될 때까지 기다려요</span>', 1800); return; } eye.el.removeEventListener('pointerdown', f); ok(); }); }); st.stopGuide(); heat(); pump.stop(); eye.on(false); sfx.ok(); const c = st.xy([gx, gy + 0.09, Z]); st.floatText(c.x, c.y, '5바 확인!'); await sleep(600);

  // ---------------------------------------------------------------- 시험 분사
  st.step(3); await st.aim(setup.view, 650); st.scene.appendChild(gun.el); st.allow('gun'); const t = st.xy([PAIL[0], 0.42, PAIL[2]]); const m = st.xy([MATE[0], 1.05, MATE[2]]);
  await place(st, gun, { to: { x: t.x, y: t.y }, r: 130, zone: [110, 60], hint: '<em>스팀 건</em>을 바닥 <em>물통</em>으로 가져가 시험 분사해요 <small>스팀은 사람 쪽으로 절대 향하지 않아요</small>', wrong: [{ x: m.x, y: m.y, r: 190, msg: '<b>사람 쪽</b>으로 향하면 크게 다쳐요! <b>물통</b> 쪽으로요' }], snap: false }); gun.lock(); gun.label(''); await gun.to({ at: [PAIL[0], 0.44, PAIL[2]], rx: -1.3, ry: 0, rz: 0, r: 0 }, 220);
  const hold = st.press([[PAIL[0] - 0.2, 0.3, PAIL[2]], [PAIL[0] + 0.2, 0.3, PAIL[2]], [PAIL[0] + 0.2, 1.0, PAIL[2]], [PAIL[0] - 0.2, 1.0, PAIL[2]]], 'hold', { min: 160 }); st.allow('hold'); st.hint('스팀 건을 <em>꾹 눌러</em> 스팀이 잘 나오는지 봐요'); st.guide('tap', hold); let snd = null; let on = false; const jet = V.onTick((dt) => { if (on) steam.jet([PAIL[0], 0.43, PAIL[2]], { p: [PAIL[0], 0.12, PAIL[2]], n: [0, 1, 0] }, Math.min(dt, 0.05), 1.2); });
  await st.hold(hold.el, 1500, (k, d) => { on = d && k < 1; if (on) { snd ??= sfx.steam(); st.stopGuide(); } else { snd?.stop(); snd = null; } }); jet(); snd?.stop(); hold.on(false); mate.react('yes'); say(st, '스팀이 아주 잘 나오네요. 준비 완료!', '동료'); sfx.great(); await sleep(1500); say(st, '');
  void draw; void film; void T; void anim; await st.result({ head: '스팀 준비 끝! ♨️', rows: [['순서', '물 → 전원 → 압력 → 시험 분사'], ['압력', '5바 (초록색)'], ['시험 분사', '사람이 없는 물통 쪽으로'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
