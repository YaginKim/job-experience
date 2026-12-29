// 알레르기 손님 응대 (사실적인 화면): 카운터에서 대화 → 머신 앞에서 깨끗한 피처·두유·스팀·붓기·스티커 → 카운터에서 드리기. 순서와 점수는 ../kits/cafe-allergy.js와 같아요.
import { sfx, anim, sleep, lerp, ease } from '../stage.js';
import { STEPS } from '../kits/cafe-allergy.js';
import { say, ask, place, choose, score } from '../kits/common.js';
import { BAR } from '../../world/real/cafe-props.js';
import { carton, valve } from '../../world/real/cafe-tools.js';
import { surf, MAT } from '../../world/real/geo.js';
import { draw, paper, FONT } from './stage3.js';
import { C, PITCHER, makePitcher, makeCup, stream, puff } from './lib/cafe.js';
import { BAR_VIEW, dressBar, ringAt } from './lib/bar.js';
import { COUNTER_VIEW, CT, HANDS, dressCounter, counterGuest } from './lib/counter.js';

const T = BAR.T; const TIP = [0.076, T + 0.15, 0.192]; const VALVE = [0.07, T + 0.452, 0.196]; const UNDER = [0.088, T, TIP[2]]; const CUP = [0.17, T, 0.215]; const RAD = Math.PI / 180;
const BREW_VIEW = { ...BAR_VIEW, eye: [0.14, 1.46, 1.28], look: [0.14, 1.12, 0.15], fov: 36.5 }; const POUR_VIEW = { ...BAR_VIEW, eye: [0.21, 1.42, 0.92], look: [0.21, 1.0, 0.2], fov: 36 };
export const setup = { icon: '🥛', sheet: '알레르기 손님 응대', steps: STEPS, view: COUNTER_VIEW };

const GUEST = { sweater: surf('#b98aa8', 0.95, 0, MAT.FABRIC), hair: surf('#2f2420', 0.55), mask: null };
/** The round sticker that tells everybody what is inside. */
const label = st => st.view.sheet(300, 150, (x, w, h) => { x.fillStyle = '#6f9a44'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f4f8e8'; x.lineWidth = 8; x.strokeRect(12, 12, w - 24, h - 24); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = FONT(88, 900); x.fillText('두유', w / 2, 106); });
/** on the side of the cup, leaning like its wall */
const ON_CUP = { at: [0, 0.034, 0.0478], rot: [0.28, 0, 0] };

export async function run(task, st) {
  // ---------------------------------------------------------------- 1) the conversation
  dressCounter(st); let guest = await counterGuest(st, 'tweed', GUEST); st.step(0); st.allow(); st.hint('손님이 와요'); await sleep(350); await guest.come(-0.9, 1000); guest.speak(2600);
  await ask(st, task.choice, { onWrong: () => guest.react('no') }); guest.react('yes'); guest.tell('다행이다… 그럼 두유 라테로 주세요. 꼭 깨끗하게 부탁해요!'); await sleep(2300); say(st, '');

  // ---------------------------------------------------------------- 2) a clean pitcher
  const bar = st.propOf('espresso'); const there = await st.move(bar || task.prop, BREW_VIEW); if (!there) throw new Error('no bar'); const V = st.view; dressBar(st); const swap = Math.random() < 0.5; const A = [0.235, T, 0.225]; const B = [0.385, T, 0.225];
  const lever = V.group(); lever.position.set(...VALVE); V.mesh(draw(valve), { parent: lever }); const setValve = (on) => { const a = lever.rotation.z; anim(180, (t) => { lever.rotation.z = lerp(a, on ? -Math.PI / 2 : 0, t); }); };
  const used = makePitcher(st, { at: swap ? B : A, rot: [0, 0.4, 0], tag: '우유 쓴 피처' }); used.show(0.16, 0.05); const clean = makePitcher(st, { at: swap ? A : B, rot: [0, 0.4, 0], color: C.soy, tag: '씻어 둔 피처' });
  for (const [a, y, l] of [[0.1, 0.098, 0.05], [0.5, 0.1, 0.028], [-0.35, 0.099, 0.036], [0.85, 0.1, 0.02]]) used.add(g => g.skin((u, v) => { const b = a + (u - 0.5) * (0.13 + 0.05 * Math.sin(v * 3)); const q = y - v * l; const r = lerp(PITCHER.r, PITCHER.r * 0.83, q / PITCHER.h) + 0.0016; return [Math.sin(b) * r, q, Math.cos(b) * r]; }, 6, 10, C.foam, { two: true }));
  st.step(1); st.allow('pitcher');
  await choose(st, { right: clean, to: st.spot(UNDER), r: 92, zone: [76, 50], wrongs: [{ piece: used, msg: '우유가 묻은 피처예요! 남은 우유 때문에 알레르기가 생길 수 있어요 (교차 오염)' }], hint: '<em>깨끗한 피처</em>를 골라 스팀 노즐 아래에 놓아요<small>우유를 쓰던 도구는 쓰면 안 돼요</small>' });
  sfx.clink(); const over = st.xy([UNDER[0], T + 0.17, UNDER[2]]); st.floatText(over.x, over.y - 60, '깨끗한 피처!'); clean.label(''); clean.lock(); await used.to({ at: [0.95, T, 0.225] }, 520, ease.io); used.remove();

  // ---------------------------------------------------------------- 3) soy
  st.step(2); const mk = (sheet, at) => { const p = st.part({ geo: g => carton(g, sheet), at, rot: [0, 0.15, 0], obj: 'carton', wall: UNDER[2] + 0.03, carry: { lift: 0.05, ry: 0 } }); p.s = 0.2; p.to({ s: 1 }, 260, ease.back); return p; }; const milk = mk('carton', swap ? [0.5, T, 0.22] : [0.37, T, 0.22]); const soy = mk('soy', swap ? [0.37, T, 0.22] : [0.5, T, 0.22]); await sleep(280); st.allow('carton');
  const up = [UNDER[0] + 0.205, T + 0.262, UNDER[2] + 0.022];
  await choose(st, { right: soy, to: { ...st.xy([UNDER[0] + 0.08, T + 0.2, up[2]]), seat: { at: [up[0] - 0.06, up[1] - 0.06, up[2]] } }, r: 130, zone: [90, 64], wrongs: [{ piece: milk, msg: '그건 우유예요! 손님은 우유 알레르기가 있어요' }], hint: '<em>두유</em>를 피처 위로 가져가 부어요' });
  soy.lock(); clean.ghost(true); await soy.to({ at: up, r: -115, ry: 0 }, 420, ease.io); const fall = stream(st, C.soy, 0.0042); let snd = sfx.pour(); await anim(1500, (t, k) => { clean.show(0.48 * k); fall.to([UNDER[0] + 0.026, T + 0.145, up[2]], T + clean.Y(clean.L)); }); fall.off(); snd.stop(); clean.show(0.48);
  await soy.to({ at: [0.5, T, 0.22], r: 0 }, 460, ease.io); clean.ghost(false); st.floatText(over.x, over.y - 60, '두유 준비!'); milk.lock(); await Promise.all([soy.to({ at: [0.98, T, 0.22] }, 480, ease.io), milk.to({ at: [1.1, T, 0.22] }, 480, ease.io)]); soy.remove(); milk.remove();

  // ---------------------------------------------------------------- 4) steam
  st.step(3); await clean.to({ at: [UNDER[0], TIP[1] - clean.Y(0.48) + 0.014, UNDER[2]] }, 360, ease.io); const knob = st.press([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [VALVE[0] + a * 0.035, VALVE[1] + 0.012 + b * 0.045, VALVE[2] + 0.02]), 'knob', { min: 100 }); st.allow('knob'); st.hint('<em>스팀 밸브</em>를 <em>꾹 누르고</em> 있어요<small>초록 원이 다 찰 때까지 두유를 데워요</small>'); st.guide('tap', knob); const ring = ringAt(st, [VALVE[0], VALVE[1] + 0.012, VALVE[2] + 0.02], 56);
  let s = null; let last = 0; await st.hold(knob.el, 2600, (p, down, edge) => { ring.set(p); if (edge === 'start') { s = sfx.steam(); st.stopGuide(); setValve(true); } if (edge === 'stop') { s?.stop(); s = null; setValve(false); } clean.show(0.48 + p * 0.14, 0.1 * p); clean.level(down ? Math.sin(p * 60) * 0.06 : 0); if (down && performance.now() - last > 190) { last = performance.now(); puff(st, [UNDER[0], T + 0.19, UNDER[2]], 2, { size: 0.8, up: 90, spread: 40 }); } });
  s?.stop(); setValve(false); ring.remove(); knob.remove(); clean.level(0); sfx.ok(); st.floatText(over.x, over.y - 60, '따뜻해요!'); await sleep(300);

  // ---------------------------------------------------------------- 5) into the cup
  st.step(4); const cup = makeCup(st, { at: [CUP[0], CUP[1], CUP[2]], obj: 'cup', turn: 0.5 }); cup.fill(0.28, { milk: 0 }); cup.lock(); await Promise.all([st.aim(POUR_VIEW, 800), clean.hop([0.365, T, 0.215], 800, 0.05, { ry: 0 })]); clean.unlock('pitcher'); st.allow('pitcher');
  const S = [CUP[0] + 0.02, T + cup.rim + 0.045, CUP[2]]; await place(st, clean, { to: st.xy([CUP[0] + 0.06, T + cup.rim + 0.05, CUP[2]]), r: 125, zone: [90, 60], hint: '에스프레소가 담긴 잔에 <em>피처</em>를 가져가 두유를 부어요', snap: false }); clean.lock(); clean.held = false; clean.run = (clean.run || 0) + 1;
  { const a = clean.spout(); await anim(320, t => clean.pourAt(a.map((v, i) => lerp(v, S[i], t)), 50 * RAD * t), ease.io); } snd = sfx.pour(); const white = stream(st, C.soy, 0.0036);
  await anim(2100, (t, k) => { clean.pourAt(S, lerp(50, 96, Math.sqrt(k)) * RAD); cup.fill(lerp(0.28, 0.94, k), { milk: k, art: k > 0.55 ? (k - 0.55) / 0.45 * 0.8 : 0 }); clean.L = lerp(0.6, 0.06, k); const p = clean.spout(); white.to([p[0] - 0.002, p[1], p[2]], T + cup.top.y); }); white.off(); snd.stop();
  { const a = clean.spout(); await anim(300, t => clean.pourAt([a[0] + 0.1 * t, a[1] + 0.05 * t, a[2]], 96 * RAD * (1 - t)), ease.io); } await clean.hop([0.42, T, 0.2], 380, 0.03, { rz: 0 });

  // ---------------------------------------------------------------- 6) sticker
  st.step(5); const pic = label(st); const sticker = st.part({ at: [0.285, T + 0.002, 0.265], rot: [-1.45, 0, 0], obj: 'sticker', wall: CUP[2] + 0.06, carry: { rx: -0.2, lift: 0.05 }, min: 100 }); sticker.add(paper(0.048, 0.024), { paper: pic }); sticker.add(g => g.box(0.052, 0.028, 0.0006, 0, -0.014, -0.0008, surf('#f2eee4', 0.6), { bev: 0 })); st.allow('sticker');
  const face = [CUP[0] + ON_CUP.at[0], T + ON_CUP.at[1], CUP[2] + ON_CUP.at[2]]; await place(st, sticker, { to: st.spot(face, ON_CUP.rot), r: 84, zone: [62, 40], hint: "<em>'두유' 스티커</em>를 잔에 붙여요<small>다른 직원도 알 수 있게 표시해요</small>" }); sfx.snap(); sticker.lock(); st.sparkle(sticker.x, sticker.y); await sleep(900);

  // ---------------------------------------------------------------- 7) to the guest
  if (!(await st.move(task.prop, COUNTER_VIEW))) throw new Error('no counter'); dressCounter(st); guest = await counterGuest(st, 'tweed', GUEST); guest.show(); const mine = makeCup(st, { at: [-0.2, CT, 0.16], obj: 'cup', turn: 0.5, carry: { lift: 0.05 } }); mine.fill(0.94, { milk: 1, art: 0.8 }); st.view.mesh(paper(0.048, 0.024), { parent: mine.node, paper: label(st), ...ON_CUP });
  st.step(6); st.allow('cup'); guest.pose('take', 600); await place(st, mine, { to: st.spot([HANDS[0], CT + 0.018, HANDS[2]]), r: 130, zone: [100, 46], hint: '<em>잔</em>을 손님 앞에 놓아 드려요' }); sfx.clink(); mine.lock(); guest.react('yes'); guest.tell('두유로, 깨끗한 피처로 만들어 주셨네요. 정말 고마워요!'); sfx.great(); await sleep(2200); say(st, '');
  await st.result({ head: '알레르기 손님 응대 끝! 🥛', rows: [['만든 음료', '두유 라테 (깨끗한 피처)'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
