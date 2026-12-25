// 패닝하기 (사실적인 화면): 틀 8개 놓기 → 짤주머니로 70%만 담기 → 철판을 쳐서 공기 빼기.
import { sfx, sleep, anim, clamp, lerp, ease } from '../stage.js';
import { STEPS } from '../kits/bread-pan.js';
import { score } from '../kits/common.js';
import { surf } from '../../world/real/geo.js';
import { B, CUP, CUPS, P, TOP, cup, draw, follow } from './lib/bakery.js';

const S = [0.03, TOP, 0.06]; const PILE = [-0.52, TOP, 0.0]; const REST = { at: [0.5, TOP + 0.1, 0.1], rz: 1.25, rx: 0, ry: 0.3 }; const GOOD = [0.56, 0.86]; const RATE = 0.4;
export const setup = { icon: '🧁', sheet: '패닝 순서', steps: STEPS, view: { eye: [0.0, 1.5, 0.74], look: [0.0, 0.88, 0.07], fov: 48, table: TOP, wall: 0.05, clear: true, room: [-0.8, 0.42, 0.8, 1.9], center: [0, 0.9, 0.05], ext: 0.85 } };

export async function run(task, st) {
  const V = st.view; const tray = V.group(); tray.position.set(...S); V.mesh(draw(q => P.sheetPan(q)), { parent: tray }); const pile = CUPS.map((_, i) => st.put(g => P.foilCup(g), [PILE[0], TOP + i * 0.011, PILE[2]]));
  st.put(g => { P.bowl(g, 0.115, 0.085, P.M.steelLt); g.skin((u, v) => { const a = u * 2 * Math.PI; const b = (1 - v) * 0.098; return [Math.sin(a) * b, 0.056 + 0.004 * Math.sin(b * 60 + a), Math.cos(a) * b]; }, 34, 9, B.batter); }, [0.55, TOP, -0.2]);

  // ---------------------------------------------------------------- 1) 틀 놓기
  st.step(0); const cups = []; const marks = CUPS.map(([x, z], i) => { const p = [S[0] + x, S[1] + 0.004, S[2] + z]; const m = V.mesh(draw(g => g.at(0, 0, 0, () => g.ring(CUP.r0 + 0.004, 0.0012, 0, 0, 0, surf('#e9c36b', 0.5), { seg: 36, side: 5 }), 0, Math.PI / 2)), { at: p }); return { i, p, m, s: st.press([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [p[0] + a * 0.045, p[1], p[2] + b * 0.045]), 'spot', { min: 80 }) }; });
  st.allow('spot'); const say = () => st.hint(`철판의 노란 동그라미를 눌러 <em>틀</em>을 하나씩 놓아요 <span class="hs-need">${cups.filter(Boolean).length} / 8</span><small>사이를 띄워야 열이 골고루 닿아요</small>`); say(); st.guide('tap', marks[0].s);
  await Promise.all(marks.map(async (k) => { await st.tap(k.s.el); st.stopGuide(); k.s.on(false); k.m.visible = false; const f = pile.pop(); const a = f.position.toArray(); await anim(330, (t) => { f.position.set(lerp(a[0], k.p[0], t), lerp(a[1], k.p[1], t) + Math.sin(t * Math.PI) * 0.1, lerp(a[2], k.p[2], t)); }, ease.io); f.visible = false; cups[k.i] = cup(st, tray, [CUPS[k.i][0], 0.0035, CUPS[k.i][1]], k.i + 1); sfx.clink(); say(); }));
  sfx.ok(); await sleep(300);

  // ---------------------------------------------------------------- 2) 짜기
  st.step(1); const lines = cups.map((c) => { const m = V.mesh(draw(g => g.at(0, 0, 0, () => g.ring(lerp(CUP.r0, CUP.r1, 0.7) - 0.003, 0.0009, 0, 0, 0, surf('#e9a53b', 0.5), { seg: 40, side: 5 }), 0, Math.PI / 2)), { parent: c.node, at: [0, CUP.h * 0.7 + 0.003, 0] }); return m; });
  const bags = [0, 0.33, 0.66, 1].map(k => draw(P.pipingBag(k))); const bag = st.part({ geo: bags[0], at: REST.at, rot: [0, REST.ry, REST.rz], obj: 'bag', min: 150, box: [-0.05, 0.02, -0.05, 0.05, 0.3, 0.05] }); const skins = [bag.node.children[0], ...bags.slice(1).map(g => { const m = V.mesh(g, { parent: bag.node }); m.visible = false; return m; })]; const HY = TOP + 0.062; let over = 0;
  const worm = V.mesh(draw(g => g.lathe([[1, 0], [1, 1]], 0, 0, 0, B.batter, { seg: 16 }))); worm.visible = false; const full = cups.map(() => 0); const spilt = new Set(); const state = c => (c < GOOD[0] ? 0 : c <= GOOD[1] ? 1 : 2);
  st.allow('bag'); const tell = () => st.hint(`<em>짤주머니</em>를 틀 위에 대고 누르고 있으면 반죽이 나와요. <em>노란 줄(70%)</em>까지만! <span class="hs-need">${full.filter(f => f >= GOOD[0]).length} / 8</span><small>구우면 부풀어 오르니까 가득 담지 않아요</small>`); tell(); const first = st.xy([S[0] + CUPS[0][0], HY, S[2] + CUPS[0][1]]); st.zone('c', first.x, first.y + 20, 60, 40); st.guide('drag', bag, first);
  await new Promise((res) => {
    st.help(() => { const i = full.findIndex(f => f < GOOD[0]); if (i < 0) return false; const c = st.xy([S[0] + CUPS[i][0], HY, S[2] + CUPS[i][1]]); return { kind: 'drag', a: bag, b: { x: c.x, y: c.y - 110 } }; }); // held by the bag, its tip is lower
    let g = null; let done = false; let snd = null; const quiet = () => { snd?.stop(); snd = null; worm.visible = false; }; const at = [...REST.at];
    const off = follow(st, bag.el, { down(p) { if (done) return; g = { x: p.x, y: p.y, dx: null }; sfx.pick(); st.stopGuide(); bag.run = (bag.run || 0) + 1; const s = st.xy([at[0], HY, at[2]]); g.dx = p.x - s.x; g.dy = p.y - s.y; }, move(p) { if (g) { g.x = p.x; g.y = p.y; } }, up() { if (!g) return; g = null; quiet(); if (full.every(f => f >= GOOD[0])) fin(); } });
    const tick = V.onTick((ms) => {
      if (done) return; const dt = Math.min(0.05, ms);
      if (g) { g.dx *= 0.93; g.dy = lerp(g.dy, -110, 0.07); const q = st.lens.fold(g.x - g.dx, g.y - g.dy, { floor: HY, wall: -9 }); const k = 1 - Math.exp(-dt * 18); at[0] += (clamp(q[0], -0.6, 0.6) - at[0]) * k; at[1] += (HY - at[1]) * k; at[2] += (clamp(q[2], -0.2, 0.32) - at[2]) * k; bag.set({ at: [...at], rz: lerp(bag.rz, 0.12, k), ry: lerp(bag.ry, 0, k), rx: lerp(bag.rx, 0.16, k) }); }
      let hit = -1; if (g && bag.rz < 0.4 && at[1] < HY + 0.012) cups.forEach((c, i) => { if (Math.hypot(S[0] + CUPS[i][0] - at[0], S[2] + CUPS[i][1] - at[2]) < 0.034) hit = i; });
      if (hit < 0) { quiet(); return; } st.zone('c'); const was = state(full[hit]); full[hit] = Math.min(1.06, full[hit] + RATE * dt); cups[hit].set(Math.min(1.02, full[hit])); const now = state(full[hit]); const c = cups[hit]; worm.visible = true; const y0 = S[1] + 0.006 + Math.min(1, full[hit]) * CUP.h; worm.position.set(at[0], y0, at[2]); worm.scale.set(0.005, Math.max(0.001, at[1] - y0), 0.005); snd ??= sfx.pump(); void c;
      const sum = full.reduce((a, f) => a + f, 0) / 5.6; const s = Math.min(3, Math.floor(sum * 3.4)); skins.forEach((m, i) => { m.visible = i === s; });
      if (now !== was) { const p = st.xy([S[0] + CUPS[hit][0], HY + 0.02, S[2] + CUPS[hit][1]]); if (now === 1) { sfx.ok(); lines[hit].visible = false; st.floatText(p.x, p.y - 20, '딱 좋아요!'); tell(); if (full.every(f => f >= GOOD[0])) { quiet(); fin(); } } else if (!spilt.has(hit)) { spilt.add(hit); over += 1; st.addMistake(); sfx.no(); st.toast('<span class="hs-warn">너무 많아요! 구우면 <b>넘쳐요</b>. 다음 틀로 옮겨요</span>', 1700); } }
    });
    const fin = () => { if (done) return; done = true; quiet(); off(); tick(); st.zone('c'); st.stopGuide(); res(); };
  });
  bag.lock(); await bag.to({ ...REST }, 420); await anim(260, () => {}); for (const i of spilt) { full[i] = 0.8; cups[i].set(0.8); } if (spilt.size) { st.toast('넘친 반죽은 숟가락으로 덜어 냈어요', 1300); await sleep(900); }

  // ---------------------------------------------------------------- 3) 톡톡
  st.step(2); const hand = st.press([[-0.29, -0.19], [0.29, -0.19], [0.29, 0.19], [-0.29, 0.19]].map(([x, z]) => [S[0] + x, S[1] + 0.03, S[2] + z]), 'tray'); st.scene.appendChild(hand.el); st.allow('tray'); for (let i = 0; i < 3; i++) { st.hint(`<em>철판</em>을 눌러 작업대에 톡톡 쳐요 <span class="hs-need">${i} / 3</span><small>반죽 속 큰 공기 방울이 빠져요</small>`); if (!i) st.guide('tap', hand); await st.tap(hand.el); st.stopGuide(); await anim(200, (_, t) => { tray.position.y = S[1] + Math.sin(t * Math.PI) * 0.03; }); sfx.thud(); }
  const c = st.xy(S); sfx.great(); st.sparkle(c.x, c.y, 10); st.floatText(c.x, c.y - 170, '패닝 완성!'); await sleep(900);
  await st.result({ head: '패닝 끝! 🧁', rows: [['틀', '8개'], ['담은 양', '틀의 70%쯤'], ['넘친 틀', over ? `${over}개 (덜어 냈어요)` : '없음'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
