// 재료 계량 (사실적인 화면): 빈 그릇을 올리고 0을 맞춘 다음, 저울 숫자를 읽으며 스쿱으로 더하거나 덜어요.
import { sfx, sleep, clamp, lerp } from '../stage.js';
import { STEPS } from '../kits/bread-weigh.js';
import { place, score, josa } from '../kits/common.js';
import { RECIPE } from '../../world/real/bakery-layout.js';
import { B, FONT, P, SCALE, TOP, board, draw, follow, heapIn, powder, tellHint } from './lib/bakery.js';

const S = [0.16, TOP, 0.1]; const PLATE = [S[0], TOP + SCALE.top, S[2] - 0.01]; const JARS = { flour: [-0.5, TOP, -0.08], sugar: [-0.33, TOP, -0.12], cocoa: [-0.16, TOP, -0.16] }; const REST = { at: [-0.3, TOP + 0.036, 0.2], rx: 0, ry: 0.5, rz: 0 }; const FULL = { flour: 105, sugar: 65, cocoa: 45 }; const DONE = [[0.58, TOP, -0.12], [0.62, TOP, 0.16], [0.4, TOP, -0.2]]; const OK = 5;
const SURF = { flour: B.flour, sugar: B.sugar, cocoa: B.cocoa };
export const setup = { icon: '⚖️', sheet: '계량 순서', steps: STEPS, view: { eye: [0.02, 1.56, 1.02], look: [0.02, 0.94, 0.02], fov: 43, table: TOP, wall: 0.02, clear: true, room: [-0.8, 0.42, 0.8, 1.9], center: [0, 0.95, 0], ext: 0.95 } };

export async function run(task, st) {
  const V = st.view; st.put(P.scaleBody, S); const lcd = board(st, SCALE.lw, SCALE.lh, 560, (x, w, h, v = 0, c = '#17261c') => { x.fillStyle = '#b8d3b4'; x.fillRect(0, 0, w, h); x.fillStyle = c; x.textBaseline = 'middle'; x.textAlign = 'right'; x.font = FONT(h * 0.82, 800); x.fillText(String(v), w * 0.8, h * 0.55); x.font = FONT(h * 0.42, 800); x.fillText('g', w * 0.93, h * 0.66); }, { at: [S[0] + SCALE.lcd[0], S[1] + SCALE.lcd[1], S[2] + SCALE.lcd[2]], rough: 0.25 });
  let shown = null; const show = (v) => { const r = Math.round(v); if (r !== shown) lcd.redraw(shown = r); }; show(0); const zero = st.press([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [S[0] + SCALE.btn[0] + a * 0.02, S[1] + SCALE.btn[1] + b * 0.018, S[2] + SCALE.btn[2] + 0.004]), 'zero', { min: 92 });
  board(st, 0.034, 0.028, 120, (x, w, h) => { x.fillStyle = '#2a5f93'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = FONT(h * 0.62, 800); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('0', w / 2, h * 0.56); }, { at: [S[0] + SCALE.btn[0], S[1] + SCALE.btn[1], S[2] + SCALE.btn[2] + 0.0035] });
  // what the recipe asks for, on a small stand behind the scale
  const memo = board(st, 0.24, 0.12, 560, (x, w, h, i = -1) => { x.fillStyle = '#fff8ea'; x.fillRect(0, 0, w, h); RECIPE.weigh.forEach(([, n, g], k) => { const y = h * (0.2 + k * 0.3); if (k === i) { x.fillStyle = '#ffd98a'; x.fillRect(w * 0.03, y - h * 0.14, w * 0.94, h * 0.28); } x.fillStyle = '#2c211a'; x.textBaseline = 'middle'; x.font = FONT(h * 0.2, 800); x.textAlign = 'left'; x.fillText(n, w * 0.07, y); x.textAlign = 'right'; x.fillStyle = '#c23a2c'; x.fillText(`${g} g`, w * 0.93, y); }); }, { at: [0.2, TOP + 0.3, -0.27], rot: [-0.2, 0, 0] }); st.put(g => g.box(0.256, 0.136, 0.008, 0, -0.068, -0.0052, B.wood, { bev: 0.002 }), [0.2, TOP + 0.3, -0.27], [-0.2, 0, 0]); st.put(g => { g.box(0.02, 0.29, 0.01, 0, 0, -0.018, B.woodDk, { bev: 0.002 }); g.box(0.12, 0.01, 0.08, 0, 0, -0.01, B.woodDk, { bev: 0.002 }); }, [0.2, TOP, -0.27]);
  const jars = Object.entries(JARS).map(([k, at]) => { const p = st.part({ geo: g => P.jar(g, k, SURF[k], { open: true, r: 0.072, h: 0.15 }), at, obj: 'jar', hit: false }); return { k, at, p, n: RECIPE.weigh.find(w => w[0] === k)[1] }; });
  const bowls = RECIPE.weigh.map(([k], i) => { const g = V.group(); g.position.set(...(i ? [DONE[i][0], TOP, DONE[i][2]] : [0.55, TOP, 0.02])); V.mesh(draw(q => P.bowl(q, 0.105, 0.075, P.M.steelLt)), { parent: g }); return { g, heap: heapIn(st, g, SURF[k], { r: 0.068, h: 0.046, y: 0.027, seed: i + 3 }) }; }); bowls.forEach((q, i) => { q.g.position.set(0.56, TOP + i * 0.026, 0.04); });
  const scoop = st.part({ geo: P.scoop, at: REST.at, rot: [0, REST.ry, 0], obj: 'scoop', wall: 0.06, carry: { lift: 0.16, ry: 0 }, min: 120 }); const loads = Object.fromEntries(Object.keys(JARS).map(k => { const m = V.mesh(draw(P.load(SURF[k])), { parent: scoop.node }); m.visible = false; return [k, m]; })); const falls = Object.fromEntries(Object.keys(JARS).map(k => [k, powder(st, SURF[k], 30, k === 'sugar' ? 0.0028 : 0.0036)]));
  let less = 0;

  for (const [i, [k, name, want]] of RECIPE.weigh.entries()) {
    const q = bowls[i]; const from = [q.g.position.x, q.g.position.y, q.g.position.z];
    st.step(i ? i + 1 : 0); memo.redraw(i); // ---- empty bowl on the scale, then zero
    const mv = st.part({ at: from, obj: 'bowl', box: [-0.11, 0, -0.11, 0.11, 0.08, 0.11], min: 130, wall: 0.08, carry: { lift: 0.14 } }); mv.node.add(q.g); q.g.position.set(0, 0, 0); st.allow('bowl'); await place(st, mv, { to: st.spot(PLATE), r: 130, zone: [110, 56], hint: i ? `${['', '이번에는 <em>설탕</em>이에요.', '마지막은 <em>코코아가루</em>예요.'][i]} 새 <em>그릇</em>을 저울에 올려요` : '먼저 빈 <em>그릇</em>을 저울 위에 올려요' }); mv.lock(); sfx.clink(); show(92); await sleep(450);
    st.allow('zero'); st.hint('저울이 그릇 무게 <em>92 g</em>을 가리켜요. 파란 <em>0 단추</em>를 눌러 0으로 맞춰요 <small>그래야 재료 무게만 잴 수 있어요</small>'); st.guide('tap', zero); await st.tap(zero.el); st.stopGuide(); show(0); sfx.tap(); await sleep(300);
    if (!i) st.step(1); let g = 0; let load = 0; const jar = jars.find(j => j.k === k); const say = () => tellHint(st, `${name} <em>${want} g</em> · 지금 <em>${Math.round(g)} g</em> ${g > want + OK ? '— 너무 많아요!' : g >= want - OK ? '— 딱 좋아요! 손을 떼요' : g > want - 25 ? '— 거의 다 됐어요. 조금씩!' : ''}`);
    for (;;) {
      st.allow('scoop'); st.scene.appendChild(scoop.el);
      if (g > want + OK) { // too much: take some out
        less += 1; st.hint(`${Math.round(g - want)} g 많아요. 빈 <em>스쿱</em>을 그릇에 넣어 <em>조금 덜어요</em>`); const to = st.xy([PLATE[0], PLATE[1] + 0.05, PLATE[2]]); st.zone('b', to.x, to.y, 90, 50); st.guide('drag', scoop, to); await st.drag(scoop, { zones: [{ ...to, r: 130 }] }); st.stopGuide(); st.zone('b'); const out = clamp(g - want + (Math.random() - 0.5) * 4, 3, 40); g -= out; q.heap.set(g / want * 0.9); show(g); loads[k].visible = true; loads[k].scale.setScalar(clamp(out / 40, 0.35, 0.8)); sfx.tap(); await scoop.to({ at: [PLATE[0] - 0.1, PLATE[1] + 0.2, PLATE[2]] }, 260); await scoop.hop([jar.at[0], TOP + 0.24, jar.at[2]], 380, 0.05); falls[k].to([jar.at[0], TOP + 0.23, jar.at[2]], TOP + 0.12, 0.015); await scoop.to({ rz: 1.6 }, 220); await sleep(200); falls[k].off(); loads[k].visible = false; await scoop.to({ ...REST }, 340); continue;
      }
      if (g >= want - OK) break;
      if (load < 1) { // fill the scoop at the right jar
        st.hint(`<em>스쿱</em>으로 <em>${name}</em>${josa(name, '을/를')} 떠요 <small>이름표를 잘 봐요</small>`); const zs = jars.map(j => ({ ...st.xy([j.at[0], TOP + 0.16, j.at[2]]), r: 80, k: j.k })); const z0 = zs.find(z => z.k === k); st.zone('j', z0.x, z0.y, 70, 42); st.guide('drag', scoop, z0);
        for (;;) { const z = await st.drag(scoop, { zones: zs, right: zs.indexOf(z0) }); st.stopGuide(); if (zs[z].k === k) break; st.addMistake(); sfx.no(); const o = jars.find(j => j.k === zs[z].k); st.toast(`<span class="hs-warn">이건 <b>${o.n}</b>${josa(o.n, '이에요/예요')}. 지금은 <b>${name}</b> 차례예요</span>`, 1900); await scoop.to({ ...REST }, 300); }
        st.zone('j'); scoop.held = false; scoop.run += 1; await scoop.to({ at: [jar.at[0], TOP + 0.13, jar.at[2]], ry: 0, rx: -0.4 }, 160); sfx.tap(); load = FULL[k]; loads[k].visible = true; loads[k].scale.setScalar(1); await scoop.to({ at: [jar.at[0] + 0.03, TOP + 0.25, jar.at[2] + 0.03], rx: 0 }, 220);
      }
      // pour: it runs while the scoop is held over the bowl, slower near the goal
      st.hint(`스쿱을 <em>그릇 위</em>로 가져가 누르고 있으면 쏟아져요. <em>${want} g</em>이 되면 손을 떼요`); const over2 = st.xy([PLATE[0], PLATE[1] + 0.17, PLATE[2]]); st.zone('b', over2.x, over2.y + 30, 96, 60); st.guide('drag', scoop, over2);
      await new Promise((res) => {
        let hold = null; let done = false; let last = 0; let snd = null; const quiet = () => { snd?.stop(); snd = null; };
        const off = follow(st, scoop.el, { down(p) { if (done) return; hold = { dx: p.x - scoop.x, dy: p.y - scoop.y }; st.stopGuide(); sfx.pick(); scoop.held = true; }, move(p) { if (hold && !done) scoop.set({ x: clamp(p.x - hold.dx, 60, 1540), y: clamp(p.y - hold.dy, 60, 840) }); }, up() { hold = null; quiet(); falls[k].off(); if (!done && (g >= want - OK || load < 1)) fin(); } });
        scoop.wall = 0.09; scoop.lift = 0.2; const tick = V.onTick((ms) => {
          if (done) return; const dt = Math.min(0.05, ms); const on = hold && load > 0 && Math.abs(scoop.p[0] - PLATE[0]) < 0.13 && scoop.p[1] > PLATE[1] + 0.02; scoop.rz = lerp(scoop.rz, on ? 0.95 : 0, Math.min(1, dt * 7)); scoop.rx = lerp(scoop.rx, on ? 0.1 : 0, Math.min(1, dt * 7)); scoop.apply();
          if (on && scoop.rz > 0.55) { const slow = clamp((want - g) / 30, 0.16, 1); const d = Math.min(load, 46 * slow * dt); load -= d; g += d; q.heap.set(clamp(g / want * 0.9, 0, 1.2)); loads[k].scale.setScalar(clamp(0.45 + load / FULL[k] * 0.55, 0.45, 1)); loads[k].visible = load > 0.5; falls[k].to([scoop.p[0] - 0.02, scoop.p[1] - 0.01, scoop.p[2]], PLATE[1] + 0.03, 0.014 + slow * 0.01); snd ??= sfx.pour(); if (performance.now() - last > 120) { last = performance.now(); show(g); say(); } if (load <= 0.01) { quiet(); falls[k].off(); } } else { quiet(); falls[k].off(); }
          if (load <= 0.01 && !done) { load = 0; if (g < want - OK) fin(); }
        });
        const fin = () => { if (done) return; done = true; quiet(); falls[k].off(); off(); tick(); show(g); scoop.held = false; scoop.wall = 0.06; res(); };
      });
      st.zone('b'); if (load > 0 && g >= want - OK) { load = 0; await scoop.hop([jar.at[0], TOP + 0.22, jar.at[2]], 320, 0.05); loads[k].visible = false; } await scoop.to({ ...REST }, 300); loads[k].visible = false;
    }
    show(g); const c = st.xy(PLATE); sfx.ok(); st.sparkle(c.x, c.y - 40); st.floatText(c.x, c.y - 120, `${name} ${Math.round(g)} g!`); await sleep(700); const [dx, dy, dz] = DONE[i]; await mv.hop([dx, dy, dz], 480, 0.12); show(-92); await sleep(150); show(0); scoop.set({ ...REST });
  }
  memo.redraw(-1); sfx.great(); const c = st.xy(PLATE); st.floatText(c.x, c.y - 130, '정확하게 쟀어요!'); await sleep(900);
  await st.result({ head: '재료 계량 끝! ⚖️', rows: [...RECIPE.weigh.map(([, n, g]) => [n, `${g} g`]), ['덜어낸 횟수', less ? `${less}번 (더하고 빼며 맞췄어요)` : '없음'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
