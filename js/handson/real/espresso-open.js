// 커피 머신 오픈 준비 (사실적인 화면): 전원 → 예열 → 원두 통 채우기 → 분쇄도 → 테스트 샷 → 맛 보기. 샷은 lib/bar.js에 있어요.
import { sfx, anim, sleep, clamp, lerp, ease } from '../stage.js';
import { GRIND, extractPenalty } from '../kits/bar.js';
import { STEPS } from '../kits/espresso-open.js';
import { BAR, K, pillow } from '../../world/real/cafe-props.js';
import { beanBag, rocker, disc } from '../../world/real/cafe-tools.js';
import { draw, FONT } from './stage3.js';
import { C, pourBy, rain, puff, HALF } from './lib/cafe.js';
import { buildBar, BAR_VIEW, HOP_AT } from './lib/bar.js';

const T = BAR.T; const POWER = [-0.575, T + 0.425, 0.222]; const GAUGE = [0.0, T + 0.445, 0.224]; const BAG = [0.17, T + 0.14, 0.04];
export const setup = { icon: '☕', sheet: '오픈 준비 순서', steps: STEPS, view: BAR_VIEW };

export async function run(task, st) {
  const V = st.view; const bar = buildBar(st, { cups: 'demi', beans: 0.08, dial: 5, steps: { grind: 4, tamp: 5, mount: 6, brew: 7 } }); const { rec, cups } = bar;
  // power switch and pressure gauge
  const sw = [false, true].map(v => st.put(rocker(v), [POWER[0] + 0.025, POWER[1], POWER[2]])); sw[1].visible = false; const power = st.press([[-0.02, -0.03], [0.07, -0.03], [0.07, 0.03], [-0.02, 0.03]].map(([a, b]) => [POWER[0] + a, POWER[1] + b, POWER[2] + 0.01]), 'power', { min: 90 });
  const dialPic = V.sheet(256, 256, (x, w) => { const c = w / 2; x.fillStyle = '#f7f3ea'; x.fillRect(0, 0, w, w); x.lineWidth = 26; const arc = (a, b, s) => { x.strokeStyle = s; x.beginPath(); x.arc(c, c, 88, Math.PI * a, Math.PI * b); x.stroke(); }; arc(0.8, 1.75, '#d8cfc0'); arc(1.75, 2.05, '#35a35c'); arc(2.05, 2.2, '#d1503d'); x.fillStyle = '#3b2b22'; x.textAlign = 'center'; x.font = FONT(38, 800); x.fillText('bar', c, 200); });
  st.put(g => g.at(0, 0, 0, () => g.lathe([[0.034, 0], [0.034, 0.007], [0.029, 0.009], [0.029, 0.004], [0, 0.004]], 0, 0, 0, C.off, { seg: 36 }), 0, HALF), GAUGE); st.put(draw(g => g.at(0, 0, 0, () => disc(g), 0, 0)), [GAUGE[0], GAUGE[1], GAUGE[2] + 0.0046], [HALF, 0, 0], { paper: dialPic }).scale.setScalar(0.0285); const needle = V.group(); needle.position.set(GAUGE[0], GAUGE[1], GAUGE[2] + 0.0062); V.mesh(draw(g => g.box(0.0022, 0.027, 0.0008, 0, -0.004, 0, C.lineRed, { bev: 0 })), { parent: needle });
  const press = (k) => { needle.rotation.z = lerp(0.72, -1.72, k); }; press(0);

  st.step(0); st.allow('power'); st.hint('커피 머신의 <em>빨간 전원 버튼</em>을 눌러요'); st.guide('tap', power); await st.tap(power.el); st.stopGuide(); sfx.snap(); sw[0].visible = false; sw[1].visible = true; bar.power(true); st.floatText(power.x, power.y - 50, '켜졌어요!');

  st.step(1); st.allow(); st.hint('머신이 데워지는 중이에요. <em>압력 바늘이 초록 칸</em>에 올 때까지 기다려요'); const gz = st.xy(GAUGE); st.zone('gauge', gz.x, gz.y, 44, 44); const hum = sfx.pump(); await anim(4200, (t, raw) => { press(t * 0.82); bar.lcd(`예열 ${Math.round(raw * 100)}%`, '#ffe07a'); }, ease.io); hum.stop(); st.zone('gauge'); bar.lcd('준비 완료'); puff(st, [BAR.wand[0], T + 0.16, 0.2], 4, { size: 0.5 }); sfx.ok(); st.floatText(gz.x, gz.y - 60, '예열 끝!'); await sleep(500);

  st.step(2); st.allow('hopper'); st.hint('<em>원두 통</em>을 눌러 뚜껑을 열어요'); const lid = bar.lid(); const onTop = [...lid.p]; const tub = st.press([[-0.09, 0], [0.09, 0], [0.09, 0.2], [-0.09, 0.2]].map(([a, b]) => [HOP_AT[0] + a, HOP_AT[1] + b, 0.04]), 'hopper'); st.guide('tap', tub); await st.tap(tub.el); st.stopGuide(); await lid.hop([0.6, T, -0.08], 480, 0.1);
  const bag = st.part({ geo: beanBag, at: BAG, rot: [0, 0.12, 0], obj: 'bag', carry: { lift: 0.1, ry: 0 }, wall: 0.02 }); bag.s = 0.2; await bag.to({ s: 1 }, 300, ease.back); tub.on(false); const hz = st.xy([HOP_AT[0], HOP_AT[1] + 0.17, HOP_AT[2]]); st.allow('bag'); st.hint('<em>원두 봉투</em>를 원두 통 위로 가져가 기울여 부어요<small>가득 찰 때까지 그대로 들고 있어요</small>'); st.zone('hop', hz.x, hz.y, 76, 26); const over = st.xy([HOP_AT[0] - 0.1, HOP_AT[1] + 0.32, 0.02]); st.guide('drag', bag, over);
  const fall = rain(st, g => pillow(g, 0.0115, 0.0066, 0.0082, 0, -0.0033, 0, K.bean, { e: 1, nu: 9, nv: 6 }), 46); await pourBy(st, bag, { to: over, near: 130, tilt: 118, tick(dt, pours) { if (!pours) { fall.off(); return false; } bar.hop.set(bar.hop.beans + dt / 3.2); fall.to([HOP_AT[0] + 0.01, HOP_AT[1] + 0.22, HOP_AT[2] + 0.01], HOP_AT[1] + 0.15 * bar.hop.beans, 0.024); if (bar.hop.beans >= 1) { fall.off(); sfx.ok(); st.floatText(hz.x, hz.y - 60, '가득!'); return true; } return false; } });
  st.zone('hop'); await bag.to({ s: 0.1 }, 220); bag.remove(); st.hint('<em>원두 통 뚜껑</em>을 눌러 닫아요'); st.allow('hopper'); st.scene.appendChild(lid.el); st.guide('tap', lid); tub.on(true); await Promise.race([st.tap(lid.el), st.tap(tub.el)]); st.stopGuide(); tub.remove(); lid.lock(); await lid.hop(onTop, 420, 0.1); sfx.clink();

  st.step(3); await st.aim({ ...BAR_VIEW, eye: [0.2, 1.6, 0.95], look: [0.31, 1.2, 0.08], fov: 33 }, 600); st.allow('dial'); const minus = st.press(bar.dialAt(-1), 'dial', { min: 90 }); const plus = st.press(bar.dialAt(1), 'dial', { min: 90 }); st.hint(`그라인더 <em>분쇄도</em>를 메모대로 <em>${GRIND}</em>에 맞춰요<small>숫자가 작을수록 곱게 갈려요</small>`); st.guide('tap', minus); st.help(() => (bar.dial === GRIND ? false : bar.dial > GRIND ? minus : plus));
  await new Promise((res) => { const set = d => (e) => { e.preventDefault(); bar.setDial(clamp(bar.dial + d, 1, 9)); sfx.tap(); if (bar.dial === GRIND) { minus.remove(); plus.remove(); res(); } }; minus.el.addEventListener('pointerdown', set(-1)); plus.el.addEventListener('pointerdown', set(1)); });
  st.stopGuide(); sfx.ok(); const dz = st.xy(bar.DIAL); st.floatText(dz.x, dz.y - 70, `분쇄도 ${GRIND}!`); await sleep(600); await st.aim(BAR_VIEW, 600);

  await bar.shot(false); while (!(await bar.brew())) await bar.shot(true);

  st.step(8); st.allow('cup'); st.hint('<em>잔</em>을 눌러 맛을 봐요'); st.guide('tap', cups[0]); const hit = await Promise.race(cups.map(c => st.tap(c.el).then(() => c))); st.stopGuide(); await hit.to({ at: [-0.257, 1.5, 0.95], rx: 0.5 }, 620, ease.io); st.toast(`☕ ${rec.judge.taste}`, 1800); await sleep(1900);

  const quality = clamp(1 - st.mistakes * 0.08 - extractPenalty(rec.judge) - rec.fails.length * 0.15, 0.4, 1);
  await st.result({ head: '오픈 준비 끝! ☕', rows: [['테스트 샷 추출 시간', `${rec.sec}초 <span class="tag" style="background:${rec.judge.c}">${rec.judge.t}</span>`], ['다시 추출', rec.fails.length ? `${rec.fails.length}번 (${rec.fails.join(', ')})` : '없음'], ['순서 실수', `${st.mistakes}번`]], quality });
  await st.close(); return { quality };
}
