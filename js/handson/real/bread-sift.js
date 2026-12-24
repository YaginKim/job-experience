// 가루 체 치기 (사실적인 화면): 체를 그릇에 걸치고 → 가루를 붓고 → 좌우로 흔들어 내리고 → 남은 덩어리를 부숴요.
import { sfx, sleep, anim, clamp, lerp } from '../stage.js';
import { STEPS } from '../kits/bread-sift.js';
import { place, score } from '../kits/common.js';
import { B, BOWL, P, SIEVE, TOP, bar, draw, follow, heapIn, powder, puff, tellHint } from './lib/bakery.js';

const C = [0.04, TOP, 0.05]; const REST = [-0.52, TOP, 0.08]; const ON = [C[0], TOP + BOWL.h + 0.004, C[2]]; const SMALL = { flour: [0.42, TOP, -0.12], cocoa: [0.52, TOP, 0.12] }; const SPAT = { at: [-0.4, TOP + 0.012, 0.27], rx: 1.5, ry: 1.9, rz: 0 };
export const setup = { icon: '🌫️', sheet: '체 치는 순서', steps: STEPS, view: { eye: [0.02, 1.6, 0.92], look: [0.02, 0.91, 0.05], fov: 42, table: TOP, wall: 0.05, clear: true, room: [-0.8, 0.42, 0.8, 1.9], center: [0, 0.95, 0.05], ext: 0.95 } };

export async function run(task, st) {
  const V = st.view; const big = V.group(); big.position.set(...C); const sc = BOWL.r + 0.012; V.mesh(draw(q => P.bowl(q, sc, BOWL.h, P.M.steelLt)), { parent: big }); const below = heapIn(st, big, B.flour, { r: 0.106, h: 0.05, y: 0.036 }); const below2 = heapIn(st, big, B.cocoa, { r: 0.112, h: 0.055, y: 0.037, seed: 6 });
  const sieve = st.part({ geo: g => { P.sieve(g); for (const s of [-1, 1]) g.box(0.05, 0.004, 0.022, s * (SIEVE.r + 0.024), SIEVE.h - 0.012, 0, P.M.bright, { bev: 0.0015 }); }, at: REST, obj: 'sieve', wall: 0.06, carry: { lift: 0.13 }, min: 130 }); const top = heapIn(st, sieve.node, B.flour, { r: 0.092, h: 0.034, y: 0.0065, seed: 8 }); const top2 = heapIn(st, sieve.node, B.cocoa, { r: 0.07, h: 0.03, y: 0.024, seed: 9 }); const mixed = heapIn(st, sieve.node, { ...B.cocoa, c: B.cocoa.c.map((v, i) => v * 0.45 + B.flour.c[i] * 0.4) }, { r: 0.093, h: 0.036, y: 0.0065, seed: 12 });
  const bowls = Object.fromEntries(Object.entries(SMALL).map(([k, at]) => { const p = st.part({ geo: g => P.bowl(g, 0.105, 0.075, P.M.steelLt), at, obj: k, wall: 0.0, carry: { lift: 0.17 }, min: 130 }); p.heap = heapIn(st, p.node, B[k], { r: 0.068, h: 0.046, y: 0.027, seed: 4 }).set(k === 'flour' ? 0.95 : 0.4); return [k, p]; })); const fall = { flour: powder(st, B.flour, 40, 0.004), cocoa: powder(st, B.cocoa, 34, 0.004) }; const spat = st.part({ geo: g => P.spatula(g), at: SPAT.at, rot: [SPAT.rx, SPAT.ry, 0], obj: 'spatula', min: 110 });

  st.step(0); st.allow('sieve'); await place(st, sieve, { to: st.spot(ON), r: 140, zone: [150, 80], hint: '<em>체</em>를 큰 그릇 위에 걸쳐 놓아요 <small>체는 가루를 곱게 걸러 주는 도구예요</small>' }); sfx.clink(); sieve.lock();
  st.step(1); const over = st.xy([ON[0], ON[1] + 0.13, ON[2]]);
  for (const [k, n, h] of [['flour', '밀가루', top], ['cocoa', '코코아가루', top2]]) {
    const p = bowls[k]; const home = SMALL[k]; st.allow(k); st.hint(`재어 둔 <em>${n}</em>${k === 'flour' ? '를' : '도'} 체에 부어요`); st.zone('s', over.x, over.y + 40, 130, 70); st.guide('drag', p, over); await st.drag(p, { zones: [{ ...over, r: 170 }] }); st.stopGuide(); st.zone('s'); p.lock(); await p.to({ at: [ON[0] + 0.13, ON[1] + 0.17, ON[2]] }, 220); await p.to({ rz: 1.9 }, 380); const snd = sfx.pour(); const full = p.heap.k;
    await anim(900, (t) => { fall[k].to([ON[0] + 0.05, ON[1] + 0.16, ON[2]], ON[1] + 0.02, 0.03); p.heap.set(full * (1 - t)); h.set(t); }, t => t); snd.stop(); fall[k].off(); puff(st, [ON[0], ON[1] + 0.05, ON[2]], 4, { size: 0.9, up: 60, spread: 90 }); await p.to({ rz: 0 }, 260); await p.hop(home, 380, 0.06);
  }
  // ---------------------------------------------------------------- shaking
  st.step(2); st.allow('sieve'); sieve.unlock('sieve'); st.scene.appendChild(sieve.el); const tip = '체를 잡고 <em>좌우로 톡톡 흔들어</em> 가루를 내려요'; st.hint(`${tip} <small>너무 멀리 들면 쏟아져요</small>`); const c = st.xy(ON); st.guide('drag', { x: c.x - 60, y: c.y }, { x: c.x + 60, y: c.y }); const dust = { flour: powder(st, B.flour, 46, 0.0024), cocoa: powder(st, B.cocoa, 34, 0.0024) }; let done = 0; let mix = 0;
  await new Promise((res) => {
    let g = null; let last = 0; let mv = 0; let shown = -1; const off = follow(st, sieve.el, { down(p) { g = { x: p.x }; last = p.x; st.stopGuide(); }, move(p) { if (!g) return; mv += Math.abs(p.x - last); last = p.x; sieve.set({ at: [ON[0] + clamp((p.x - g.x) * 0.0009, -0.035, 0.035), ON[1], ON[2]] }); }, up() { g = null; } });
    const tick = V.onTick((ms) => {
      const dt = Math.min(0.05, ms); const v = Math.min(1, mv / 26); mv *= Math.exp(-dt * 14); if (!g) sieve.set({ at: [lerp(sieve.p[0], ON[0], Math.min(1, dt * 12)), ON[1], ON[2]] });
      if (v > 0.12) { done = Math.min(1, done + dt * 0.21 * v); mix = Math.min(1, done * 4); top2.set(1 - mix); top.set(mix < 1 ? 1 : 0); mixed.set(mix < 1 ? 0 : Math.max(0.05, 1 - done)); if (mix >= 1) top.mesh.visible = false; dust.flour.to([sieve.p[0], ON[1] + 0.004, ON[2]], TOP + 0.03, 0.085); dust.cocoa.to([sieve.p[0], ON[1] + 0.004, ON[2]], TOP + 0.03, 0.07); below.set(Math.min(0.9, done)); below2.set(done * 0.95); if (Math.random() < dt * 7) sfx.chirp(); } else { dust.flour.off(); dust.cocoa.off(); }
      const q = Math.round(done * 20); if (q !== shown) { shown = q; tellHint(st, `${tip} ${bar(done)}`); } if (done >= 1) { tick(); off(); dust.flour.off(); dust.cocoa.off(); res(); }
    });
  });
  sieve.lock(); mixed.set(0); await sieve.to({ at: ON }, 160); sfx.ok(); await sleep(250);

  // ---------------------------------------------------------------- lumps
  st.step(3); const lumps = [[-0.045, 0.02], [0.03, -0.035], [0.045, 0.04]].map(([x, z], i) => { const m = V.mesh(draw(g => g.at(0, 0, 0, () => P.mound(B.cocoa, 20 + i)(g))), { parent: sieve.node, at: [x, 0.0065, z] }); m.scale.set(0.014, 0.013, 0.013); return { m, at: [ON[0] + x, ON[1] + 0.012, ON[2] + z] }; });
  for (const [i, l] of lumps.entries()) { st.allow('spatula'); st.scene.appendChild(spat.el); await place(st, spat, { to: st.spot([l.at[0], l.at[1] + 0.004, l.at[2]], [-0.55, 0.2, 0]), r: 90, zone: [48, 34], hint: `체에 <em>덩어리</em>가 남았어요. <em>주걱</em>으로 눌러 부숴요 <span class="hs-need">${i} / 3</span>` }); await anim(260, t => { l.m.scale.set(0.014 + t * 0.008, 0.013 * (1 - t * 0.9), 0.013 + t * 0.008); spat.set({ at: [l.at[0] + Math.sin(t * 9) * 0.006, l.at[1] - 0.006 * t, l.at[2]] }); }); l.m.visible = false; sfx.tap(); dust.cocoa.to(l.at, TOP + 0.05, 0.012); await sleep(260); dust.cocoa.off(); await spat.to({ at: [l.at[0], l.at[1] + 0.05, l.at[2]] }, 160); }
  spat.lock(); await spat.to({ ...SPAT }, 320); sfx.great(); st.sparkle(c.x, c.y, 8); st.floatText(c.x, c.y - 130, '곱고 부드러운 가루!'); await sleep(900);
  await st.result({ head: '가루 체 치기 끝! 🌫️', rows: [['섞은 가루', '밀가루 200 g + 코코아가루 40 g'], ['까닭', '덩어리가 없어지고 공기가 들어가 폭신해져요'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
