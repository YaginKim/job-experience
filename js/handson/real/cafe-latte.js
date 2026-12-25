// 카페라테 만들기 (사실적인 화면). 우유 붓기 → 에스프레소(lib/bar.js) → 스팀 → 붓기 → 픽업대. 순서와 점수는 ../kits/cafe-latte.js와 같아요.
import { NS, sfx, anim, sleep, clamp, lerp, ease } from '../stage.js';
import { extractPenalty } from '../kits/bar.js';
import { STEPS } from '../kits/cafe-latte.js';
import { place, rub } from '../kits/common.js';
import { BAR } from '../../world/real/cafe-props.js';
import { carton, cloth, clothOn, valve, coaster } from '../../world/real/cafe-tools.js';
import { draw } from './stage3.js';
import { C, follow, tiltPour, stream, puff, makePitcher } from './lib/cafe.js';
import { buildBar, BAR_VIEW } from './lib/bar.js';

const T = BAR.T; const RAD = Math.PI / 180;
const TIP = [0.076, T + 0.15, 0.192]; const VALVE = [0.07, T + 0.452, 0.196]; const REST = [0.2, T, 0.24]; const TOWEL = [0.335, T, 0.26]; const CARTON = [0.45, T, 0.25]; const PARK = [0.215, T, -0.09]; const STEAM_X = 0.088;
const CUP = [0.15, T, 0.2]; const PIT = [0.335, T, 0.225]; const PICK = [0.47, T, 0.245];
const MILK_LINE = 0.45; const FOAM_TO = 0.6; const MIX_TO = 0.9; const STAGE = (FOAM_TO - MILK_LINE) / 2; const TILT = 28;
const STEAM_VIEW = { ...BAR_VIEW, eye: [-0.1, 1.42, 1.25], look: [-0.1, 1.1, 0.15], fov: 34 }; const MILK_VIEW = { ...BAR_VIEW, eye: [0.08, 1.36, 1.02], look: [0.08, 1.06, 0.2], fov: 37 }; const POUR_VIEW = { ...BAR_VIEW, eye: [0.15, 1.42, 0.85], look: [0.15, 0.995, 0.2], fov: 34 }; const TOP_VIEW = { ...BAR_VIEW, eye: [0.15, 1.36, 0.47], look: [0.15, 0.98, 0.2], fov: 26 };
export const setup = { icon: '☕', sheet: '주문서 · 따뜻한 카페라테 1잔', steps: STEPS, view: MILK_VIEW };

export async function run(task, st) {
  const V = st.view; const bar = buildBar(st, { cups: 'latte', on: true, beans: 0.9, dial: 3, puck: true, steps: { grind: 1, tamp: 2, mount: 3, brew: 4 } }); const { rec } = bar; const R = { milkRedo: 0, mix: 'ok', spills: 0 }; bar.clearFront(); bar.lid().lock();
  const pit = makePitcher(st, { at: REST }); pit.mark(MILK_LINE, C.lineRed).mark(FOAM_TO, C.lineRed).mark(MIX_TO, C.lineGreen); pit.ghost(true);
  // the names of the three lines, beside the pitcher
  const names = [[MILK_LINE, '코 선', '#ff8a76'], [FOAM_TO, '거품', '#ff8a76'], [MIX_TO, '90%', '#7be39a']].map(([L, t, c]) => { const e = document.createElementNS(NS, 'text'); e.setAttribute('class', 'hs-tag'); e.setAttribute('style', `fill:${c};text-anchor:end;pointer-events:none`); e.textContent = t; st.fx.appendChild(e); return [L, e]; });
  const nameTags = (on) => { for (const [, e] of names) e.style.display = on ? '' : 'none'; }; V.onTick(() => { if (names[0][1].style.display === 'none') return; for (const [L, e] of names) { const p = st.xy([pit.p[0] - 0.053, pit.p[1] + pit.Y(L), pit.p[2]]); e.setAttribute('x', p.x); e.setAttribute('y', p.y + (L === MILK_LINE ? 16 : L === FOAM_TO ? 1 : 7)); } });
  // steam valve, towel, what sticks to the tip
  const lever = V.group(); lever.position.set(...VALVE); V.mesh(draw(valve), { parent: lever }); const setValve = (on) => { const a = lever.rotation.z; anim(180, (t) => { lever.rotation.z = lerp(a, on ? -Math.PI / 2 : 0, t); }); };
  const knob = st.press([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [VALVE[0] + a * 0.035, VALVE[1] + 0.012 + b * 0.045, VALVE[2] + 0.02]), 'knob', { min: 90 });
  const rest = st.put(g => { g.lathe([[0.0082, -0.013], [0.0088, -0.004], [0.0072, 0.006]], 0, 0, 0, C.milk, { seg: 18, sharp: false }); for (const [x, y, r] of [[0.006, 0.02, 0.003], [-0.004, 0.034, 0.0025], [0.003, 0.05, 0.002]]) g.lathe([[0, -r], [r, 0], [0, r]], x, y, 0.006, C.milk, { seg: 10, sharp: false }); }, TIP); rest.visible = false;
  const towel = st.part({ at: TOWEL, rot: [0, 0.15, 0], obj: 'towel', wall: TIP[2], carry: { rx: 0.5, ry: 0 } }); const flat = towel.add(cloth); const wrap = towel.add(clothOn, { loose: true }); wrap.visible = false; towel.hide(); const tipXY = () => st.xy(TIP);
  V.onTick(() => { if (!towel.node.visible) return; const p = tipXY(); const on = Math.hypot(towel.x - p.x, towel.y - p.y) < 72; if (on === wrap.visible) return; wrap.visible = on; flat.visible = !on; if (on) towel.set({ rx: 0, ry: 0 }); });
  const towelHome = { at: TOWEL, rx: 0, ry: 0.15, rz: 0, r: 0 };

  // ---------------------------------------------------------------- 1) milk up to the line
  st.step(0); st.allow('carton'); await pourMilk(); st.toast('이제 <em>에스프레소</em>를 내려요', 1200); nameTags(false); pit.ghost(false); pit.lock();
  await Promise.all([pit.hop(PARK, 600, 0.06), st.aim(BAR_VIEW, 800)]); bar.front();

  // ---------------------------------------------------------------- 2-5) espresso
  await bar.shot(true); while (!(await bar.brew())) await bar.shot(true); const cup = bar.cups[0];

  // ---------------------------------------------------------------- 6-8) steam
  st.step(5); st.allow(); st.toast('이제 <em>스팀 노즐</em>로 우유를 데워요', 1300); bar.clearFront(); await Promise.all([pit.hop(REST, 600, 0.06), st.aim(STEAM_VIEW, 800)]); pit.unlock('pitcher'); towel.hide(false); await sleep(300); st.allow('towel');
  await place(st, towel, { to: st.spot(TIP), r: 80, zone: [60, 60], hint: '<em>젖은 행주</em>로 <em>노즐 끝</em>을 가려요' }); sfx.pick(); st.allow('knob'); st.hint('행주로 가린 채 <em>스팀 밸브</em>를 눌러 노즐 물기를 <em>\'칙\'</em> 빼요'); await purge(); await towel.to(towelHome, 420, ease.io);
  st.step(6); await steamMilk();
  st.step(7); st.allow('towel'); st.hint('<em>젖은 행주</em>를 노즐로 가져가 <em>바로 문질러</em> 닦아요<small>노즐 끝에서 왔다 갔다 문질러요</small>'); { const p = tipXY(); st.zone('tip', p.x, p.y, 60, 60); st.guide('drag', towel, p); st.scene.appendChild(towel.el); await rub(st, towel, { at: tipXY, r: 72, need: 380, home: towelHome, keepOn: true }); rest.visible = false; st.zone('tip'); st.sparkle(p.x, p.y); st.floatText(p.x, p.y - 70, '뽀득!'); await towel.to({ at: TIP, rx: 0, ry: 0, r: 0 }, 160); }
  st.allow('knob'); st.hint('행주로 가린 채 <em>스팀 밸브</em>를 눌러 남은 우유를 <em>\'칙\'</em> 빼요'); await purge(); await towel.to(towelHome, 420, ease.io);

  // ---------------------------------------------------------------- 9) pour, 10) hand out
  st.step(8); st.allow(); st.toast('이제 <em>잔에 우유</em>를 부어요', 1200); await towel.to({ s: 0.1 }, 200); towel.remove(); cup.slot = -1; await Promise.all([st.aim(POUR_VIEW, 900), pit.hop(PIT, 700, 0.06), cup.hop([CUP[0], CUP[1], CUP[2]], 900, 0.1)]); await pourLatte();
  st.step(9); st.allow('cup'); st.put(coaster, PICK); await place(st, cup, { to: st.spot([PICK[0], T + 0.004, PICK[2]]), r: 120, zone: [120, 60], hint: '<em>잔</em>을 <em>픽업대 받침</em> 위에 올려요' }); sfx.clink(); const e = st.xy(PICK); st.sparkle(e.x, e.y - 60); sfx.great(); await st.toast('<span class="big" style="background:#2c8a4a">카페라테 완성!</span>따뜻한 카페라테 나왔습니다', 1800);

  const quality = clamp(1 - st.mistakes * 0.08 - extractPenalty(rec.judge) - rec.fails.length * 0.15 - R.milkRedo * 0.05 - (R.mix === 'ok' ? 0 : 0.1) - R.spills * 0.1, 0.4, 1);
  await st.result({ head: '카페라테 완성! ☕', rows: [
    ['에스프레소 추출', `${rec.sec}초 <span class="tag" style="background:${rec.judge.c}">${rec.judge.t}</span>${rec.fails.length ? ` · 다시 추출 ${rec.fails.length}번` : ''}`],
    ['우유 양', R.milkRedo ? `코 선에 맞췄어요 (덜어 낸 것 ${R.milkRedo}번)` : '코 선에 딱 맞췄어요'],
    ['스티밍', { ok: '90%에서 껐어요', early: '조금 일찍 껐어요 (덜 데워졌어요)', late: '늦게 껐어요 (넘칠 뻔했어요)' }[R.mix]],
    ['우유 붓기', R.spills ? `흘린 것 ${R.spills}번` : '흘리지 않고 예쁘게 부었어요'], ['순서 실수', `${st.mistakes}번`],
  ], quality });
  await st.close(); return { quality };

  async function pourMilk() {
    const Z = REST[2]; const box = st.part({ geo: g => carton(g), at: CARTON, obj: 'carton', wall: Z, carry: { lift: 0.02 } }); const stand = [REST[0] + 0.14, T, Z]; const M = [REST[0] + 0.006, T + 0.168, Z]; const pitX = st.xy(REST).x; const reach = st.xy(stand).x - pitX + 16; const beside = st.xy([stand[0], T + 0.1, Z]); const top = st.xy([REST[0], T + 0.1, Z]);
    const come = '<em>우유팩</em>을 스팀 피처 <em>가까이</em> 가져가요<small>가까이 대면 저절로 붓기 시작해요</small>'; const more = '<em>왼쪽으로 조금씩</em> 밀면 더 기울어져서 우유가 많이 나와요<small>우유가 <em>코 선</em>까지 오면 손을 떼요</small>';
    st.hint(come); st.zone('carton', beside.x, beside.y, 84, 84); st.guide('drag', box, beside); const s = stream(st, C.milk, 0.0042); let cue = false;
    await tiltPour(st, box, {
      near: p => p.x - pitX < reach, stand, mouth: (a) => { const c = Math.cos(a); const n = Math.sin(a); return [M[0] + 0.03 * c + 0.212 * n, M[1] + 0.03 * n - 0.212 * c, Z]; },
      docked() { st.zone('carton'); if (pit.L < 0.02) st.hint(more); st.guide('drag', { x: top.x + 190, y: top.y - 70 }, { x: top.x + 20, y: top.y - 70 }); },
      tick(dt, k) { if (!k) { s.off(); return; } pit.show(Math.min(0.62, pit.L + dt * lerp(0.04, 0.17, k))); s.to([M[0], M[1], Z], T + pit.Y(pit.L), lerp(0.5, 1.25, k)); if (!cue && pit.L >= MILK_LINE - 0.02) { cue = true; sfx.tap(); st.hint('<em>코 선</em>이에요! 지금 <em>손을 떼요</em>'); } },
      release() {
        const { L } = pit; cue = false; if (L < MILK_LINE - 0.035) { st.hint(`우유팩을 잡고 <em>조금 더</em> 부어요 <em>(코 선까지)</em><small>왼쪽으로 밀면 더 기울어져요</small>`); return false; }
        if (L > MILK_LINE + 0.05) { R.milkRedo += 1; st.addMistake(); sfx.no(); st.hint('너무 많아요! 조금 덜어 냈어요. <em>다시 코 선까지</em> 맞춰요'); anim(600, t => pit.show(lerp(L, MILK_LINE - 0.09, t))); return false; }
        sfx.ok(); st.floatText(top.x, top.y - 60, '코 선 딱!'); return true;
      } }); await box.to({ at: stand, rz: 0 }, 420, ease.io); await box.to({ s: 0.1 }, 200); box.remove();
  }

  async function purge() { st.guide('tap', knob); await st.tap(knob.el); st.stopGuide(); setValve(true); const s = sfx.steam(); puff(st, TIP, 8); await sleep(650); s.stop(); setValve(false); const p = tipXY(); st.floatText(p.x, p.y - 90, '칙!'); await sleep(250); }

  async function steamMilk() {
    st.allow('pitcher'); pit.ghost(true); nameTags(true); const y0 = TIP[1] - pit.Y(pit.L) + 0.005;
    await place(st, pit, { to: st.spot([STEAM_X, y0, TIP[2]]), r: 120, zone: [80, 60], hint: '<em>피처</em>를 노즐 아래로 가져가 노즐 끝이 <em>살짝 잠기게</em> 해요' });
    st.allow('knob'); st.hint('<em>스팀 밸브</em>를 눌러 스팀을 켜요'); st.guide('tap', knob); await st.tap(knob.el); st.stopGuide(); setValve(true); const snd = sfx.steam(); st.allow('pitcher', 'knob');
    const depth = () => pit.p[1] + pit.Y(pit.L) - TIP[1]; let phase = 'stretch'; let k = 0; let waiting = false; let cue = false; let late = false; let chirp = 0; let mist = 0; const side = dy => { const p = st.xy([pit.p[0] + 0.05, pit.p[1] + 0.05, pit.p[2]]); return { x: p.x, y: p.y + dy }; };
    const hintStage = () => st.hint(`치익~ <em>거품</em>이 올라와요 <em>(${k + 1}/2)</em><small>피처는 그대로 들고 있어요</small>`); hintStage();
    await new Promise((res) => {
      let g = null; let over = false; const per = 1 / (st.xy([0, T, 0.19]).y - st.xy([0, T + 1 / 10, 0.19]).y) / 10; // metres a pixel
      const off = follow(st, pit.el, { down(p) { g = { y: p.y, h: pit.p[1] }; }, move(p) { if (!g || over) return; const y = clamp(g.h - (p.y - g.y) * per * 0.5, TIP[1] - pit.Y(pit.L) + 0.0005, TIP[1] - 0.013); pit.set({ at: [STEAM_X, y, TIP[2]] }); }, up() { g = null; } });
      const tap = (e) => { e.preventDefault(); if (over) return; if (phase !== 'roll') { st.toast('아직이에요! 먼저 <em>거품</em>을 만들고 <em>90%</em>까지 섞어요', 1400); return; } if (pit.L < MIX_TO - 0.04) R.mix = 'early'; end(); }; knob.el.addEventListener('pointerdown', tap); st.help(() => { // how far the pitcher still has to go down or up for this moment
      const d = depth(); if (phase === 'roll' && cue) return knob; const deep = phase !== 'stretch'; if (deep ? phase === 'roll' && d >= 0.013 : !waiting && d >= 0.0003 && d <= 0.0125) return false; const dy = (d - (deep ? 0.025 : 0.004)) / (per * 0.5); return { kind: 'drag', a: side(0), b: side(dy < 0 ? Math.min(-30, dy) : Math.max(30, dy)) }; });
      const end = () => { over = true; off(); stop(); knob.el.removeEventListener('pointerdown', tap); st.help(null); snd.stop(); setValve(false); sfx.tap(); st.stopGuide(); pit.level(0); res(); };
      const stop = V.onTick((ms, now) => {
        const dt = Math.min(0.05, ms); const d = depth(); mist += dt; if (mist > 0.55) { mist = 0; puff(st, [pit.p[0], pit.p[1] + 0.11, pit.p[2]], 1, { size: 0.55, up: 70, spread: 26 }); }
        if (phase === 'stretch') {
          if (!waiting && d >= 0.0003 && d <= 0.0125) { pit.show(pit.L + dt * 0.034, pit.L + dt * 0.034 - MILK_LINE + 0.01); chirp += dt; if (chirp > 0.3) { chirp = 0; sfx.chirp(); bubble(); } if (pit.L >= MILK_LINE + STAGE * (k + 1)) { waiting = true; sfx.tap(); st.hint(`거품이 올라왔어요! <em>피처를 살짝 내려요</em> <em>(${k + 1}/2)</em><small>노즐 끝이 다시 우유 표면 바로 아래에 오게</small>`); st.guide('drag', side(-10), side(40)); } }
          if (waiting && d <= 0.0055) { waiting = false; k += 1; sfx.ok(); st.stopGuide(); const p = side(-120); st.floatText(p.x + 40, p.y, '좋아요!'); if (k >= 2) { phase = 'raise'; st.hint('이제 <em>피처를 위로 올려</em> 노즐을 <em>깊이</em> 잠가요'); st.guide('drag', side(10), side(-70)); } else hintStage(); }
        } else if (phase === 'raise') { if (d >= 0.02) { phase = 'roll'; st.stopGuide(); sfx.ok(); st.hint(`우유가 빙글빙글 섞여요. <em>${Math.round(MIX_TO * 100)}%</em> 선에 오면 스팀 밸브를 눌러 <em>꺼요</em>`); } } else {
          if (d >= 0.013) { pit.show(Math.min(1.02, pit.L + dt * 0.06)); pit.level(Math.sin(now * 0.011) * 0.07); }
          if (!cue && pit.L >= MIX_TO) { cue = true; sfx.tap(); st.hint(`<em>${Math.round(MIX_TO * 100)}%</em>예요! <em>스팀 밸브</em>를 눌러 꺼요`); st.guide('tap', knob); } if (!late && pit.L >= 0.97) { late = true; sfx.no(); st.hint('넘치기 전에 <em>얼른 꺼요!</em>'); }
          if (pit.L >= 1) { R.mix = 'late'; R.spills += 1; st.toast('<span class="hs-warn">우유가 넘쳤어요!</span>', 1400); end(); return; } if (pit.L >= 0.95) R.mix = 'late';
        }
      });
    });
    if (R.mix === 'early') st.toast('조금 일찍 껐어요. 다음엔 <em>90%</em>까지 기다려요', 1500); rest.visible = true; await pit.hop(REST, 520, 0.02); sfx.clink(); pit.ghost(false); nameTags(false);
  }
  function bubble() { const c = document.createElementNS(NS, 'circle'); c.setAttribute('fill', '#fff'); c.setAttribute('stroke', '#e3ddd2'); c.style.pointerEvents = 'none'; st.fx.appendChild(c); const p = st.xy([TIP[0] + (Math.random() - 0.5) * 0.03, pit.p[1] + pit.Y(pit.L), TIP[2] + 0.02]); anim(500, (k) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y - 18 * k); c.setAttribute('r', 3 + 4 * k); c.setAttribute('opacity', 1 - k); }).then(() => c.remove()); }

  async function pourLatte() {
    const { r, h } = { r: 0.052, h: 0.064 }; let theta = 0; let k = cup.k; let milk = 0; let art = 0; let n = 0; const base = r * 0.6;
    const drawCup = (paint = true) => { // the drink stays level, so in a tilted cup its surface is an oval that lies towards the low side
      const a = theta * RAD; cup.rz = -a; cup.p = [CUP[0], T + base * Math.sin(a), CUP[2]]; cup.fill(k, paint && n++ % 3 === 0 ? { milk, art } : undefined); const { node } = cup.top; const Q = lerp(r * 0.62, r * 0.955, k); const t = Math.tan(a) * 0.33; const right = Q / (1 - t); const left = Q / (1 + t); const s = (right - left) / 2; node.position.x = s; node.position.y = cup.top.y + s * Math.tan(a); node.scale.set((right + left) / 2 / Q / Math.cos(a) * 0.985, 1, 1); node.rotation.z = a; Object.assign(cup, st.xy(cup.p)); cup.apply();
    };
    const local = (x, y) => { const a = -theta * RAD; return [cup.p[0] + x * Math.cos(a) - y * Math.sin(a), cup.p[1] + x * Math.sin(a) + y * Math.cos(a), CUP[2]]; }; const rim = () => local(r * 0.955, h * 0.95); const level = () => { const Y = cup.top.y; return local(0, Y)[1]; }; const s = stream(st, C.milk, 0.0034); const deg = () => pit.rz / RAD; const tip = (S, d) => pit.pourAt(S, d * RAD); const flow = () => { const p = pit.spout(); s.to([p[0] - 0.002, p[1] - 0.002, p[2]], level(), 1); };
    const green = V.mesh(draw(g => g.at(0, 0, 0, () => g.ring(0.0062, 0.0018, 0, 0, 0, C.green, { seg: 28, side: 8 }), -Math.PI / 2)), { parent: cup.bowl, at: [r * 0.9, h * 0.93, 0] }); green.visible = false; drawCup();

    st.allow('pitcher'); st.hint('피처를 잡고 <em>동그랗게 3바퀴</em> 돌려요<small>스월링: 우유와 거품을 골고루 섞어요</small>'); const mid = st.xy([PIT[0], T + 0.05, PIT[2]]); st.guide('turn', mid, { x: mid.x + 70, y: mid.y });
    await new Promise((res) => {
      let last = null; let total = 0; let turns = 0; let done = false;
      const off = follow(st, pit.el, { down() { last = null; sfx.pick(); st.stopGuide(); }, up() {}, move(p) {
        if (done) return; const a = Math.atan2(p.y - mid.y, p.x - mid.x); const d = Math.min(40, Math.hypot(p.x - mid.x, p.y - mid.y)); pit.set({ at: [PIT[0] + Math.cos(a) * d * 0.0005, T, PIT[2] + Math.sin(a) * d * 0.0005] });
        if (last != null && d > 12) { let da = a - last; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2; total += Math.abs(da); pit.level(Math.sin(total * 2) * 0.12); const q = Math.floor(total / (Math.PI * 2 * 0.9)); if (q > turns) { turns = q; sfx.tap(); st.floatText(mid.x, mid.y - 130, `${Math.min(3, q)}바퀴`); } if (turns >= 3) { done = true; off(); sfx.ok(); pit.level(0); pit.to({ at: PIT }, 200).then(res); } } last = a;
      } });
    });

    st.allow('cup'); st.hint('<em>잔을 톡</em> 눌러서 기울여요'); st.guide('tap', { x: cup.x, y: cup.y - 60 }); await st.tap(cup.el); st.stopGuide(); sfx.pick(); await anim(420, (t) => { theta = TILT * t; drawCup(); }, ease.io); green.visible = true;
    const HIGH = [CUP[0] + 0.014, T + 0.168, CUP[2]]; { const a = pit.spout(); await anim(480, t => tip(a.map((v, i) => lerp(v, HIGH[i], t)), 36 * t), ease.io); }
    st.allow('pitcher'); st.scene.appendChild(pit.el); st.hint('<em>높은 곳</em>에서 피처를 <em>꾹 누르고</em> 잔 가운데에 부어요<small>우유가 <em>초록 동그라미</em>에 닿으면 손을 떼요</small>'); const hand = () => { const b = pit.p; const p = st.xy([b[0] + Math.sin(-pit.rz) * 0.05, b[1] + Math.cos(pit.rz) * 0.05, b[2]]); return p; }; st.guide('tap', hand()); const K0 = k; const FULL = 0.5;
    await pressPour({
      frame(dt, down) { const f = clamp((k - K0) / (FULL - K0), 0, 1); tip(HIGH, lerp(deg(), down ? lerp(48, 62, f) : 36, Math.min(1, dt * 10))); if (down && deg() > 44) { k += dt * 0.1; milk = f * 0.6; pit.L = Math.max(0.05, pit.L - dt * 0.1); flow(); } else s.off(); drawCup(); if (k > FULL + 0.065) { R.spills += 1; sfx.no(); const p = st.xy(rim()); st.floatText(p.x + 30, p.y - 20, '조금 흘렀어요', '#d64b3a'); k = FULL; drawCup(); return true; } return false; },
      release() { if (k < FULL - 0.045) { st.hint('조금 더 부어요<small>우유가 <em>초록 동그라미</em>에 닿을 때까지</small>'); return false; } sfx.ok(); const p = st.xy(rim()); st.floatText(p.x, p.y - 60, '좋아요!'); return true; },
    }); s.off(); tip(HIGH, 36); green.visible = false; k = FULL; drawCup();

    const near = () => { const p = rim(); return [p[0] + 0.002, p[1] + 0.012, p[2]]; }; const nz = st.xy(near()); st.hint('피처를 <em>아래로 내려</em> 피처 코를 <em>잔 가까이</em> 대요'); st.zone('near', nz.x, nz.y, 46, 34); st.guide('drag', st.xy(pit.spout()), nz); await st.drag(pit, { zones: [{ ...nz, r: 70 }], anchor: () => st.xy(pit.spout()) }); st.stopGuide(); st.zone('near'); pit.held = false; pit.run = (pit.run || 0) + 1;
    { const a = pit.spout(); await anim(200, t => tip(a.map((v, i) => lerp(v, near()[i], t)), lerp(36, 60, t))); }
    st.hint('<em>꾹 누르고</em> 부어요. 잔이 <em>서서히</em> 서요<small>잔이 똑바로 서고 가득 차면 손을 떼요</small>'); st.guide('hold', hand()); let p = 0; const CENTER = [CUP[0] + 0.006, T + h + 0.024, CUP[2]];
    await pressPour({
      frame(dt, down) { if (down) p += dt / 3.4; const f = clamp(p, 0, 1); theta = TILT * (1 - f); k = lerp(FULL, 0.97, Math.min(p, 1.06)); const q = ease.io(f); const a = near(); tip(a.map((v, i) => lerp(v, CENTER[i], q)), lerp(deg(), down ? lerp(66, 98, Math.sqrt(f)) : lerp(58, 90, Math.sqrt(f)), Math.min(1, dt * 12))); if (down) { art = f; milk = 0.6 + 0.4 * f; pit.L = Math.max(0.04, pit.L - dt * 0.12); flow(); } else s.off(); drawCup(); if (p >= 1.08) { R.spills += 1; sfx.no(); const e = st.xy([CUP[0], T + h, CUP[2]]); st.floatText(e.x, e.y - 60, '넘쳤어요! 가득 차면 손을 떼요', '#d64b3a'); return true; } return false; },
      release() { if (p < 0.93) { st.hint('조금 더 부어요<small>잔이 <em>똑바로 설 때까지</em></small>'); return false; } return true; },
    }); s.off(); theta = 0; n = 0; art = Math.min(1, p); drawCup(); st.allow(); { const a = pit.spout(); const d = deg(); await anim(300, t => tip([a[0] + 0.1 * t, a[1] + 0.06 * t, a[2]], d * (1 - t)), ease.io); } await Promise.all([pit.hop([0.275, T, 0.03], 420, 0.04, { rz: 0 }), st.aim(TOP_VIEW, 700)]); pit.level(0);
    const e = st.xy([CUP[0], T + h, CUP[2]]); if (!R.spills) { sfx.great(); st.sparkle(e.x, e.y); st.floatText(e.x, e.y - 170, '예쁜 하얀 원!'); } await sleep(1300); await st.aim(POUR_VIEW, 600);
  }

  /** Hold on the pitcher to pour. frame(dt, down) → true ends (spilt); release() → true ends. */
  function pressPour({ frame, release }) {
    return new Promise((res) => {
      let down = false; let done = false; let snd = null; const hush = () => { snd?.stop(); snd = null; }; const end = () => { done = true; hush(); off(); stop(); st.stopGuide(); res(); };
      const off = follow(st, pit.el, { down() { if (done) return; down = true; st.stopGuide(); snd = sfx.pour(); }, up() { if (done) return; down = false; hush(); if (release()) end(); } }); const stop = V.onTick((dt) => { if (!done && frame(Math.min(0.05, dt), down)) end(); });
    });
  }
}
