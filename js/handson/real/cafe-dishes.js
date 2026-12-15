// 설거지 (사실적인 화면): 그릇마다 개수대에 넣기 → 문지르기 → 헹구기 → 건조대. 순서와 점수는 ../kits/cafe-dishes.js와 같아요.
import { sfx, sleep, anim, clamp, lerp, ease } from '../stage.js';
import { STEPS } from '../kits/cafe-dishes.js';
import { rub, score } from '../kits/common.js';
import { K, SINK, PITCHER, cup, drink, pitcher, dishRack, spongePad, pillow } from '../../world/real/cafe-props.js';
import { C, column } from '../../world/real/cafe-tools.js';
import { seeded, surf } from '../../world/real/geo.js';
import { draw } from './stage3.js';

const T = SINK.T; const BOWL = [-0.22, 0.742, -0.035]; const TAP = [-0.22, T + 0.255, -0.07]; const SPONGE = [0.035, T, 0.235]; const RACK = [0.36, T, -0.02]; const DIRTY = [[0.16, T, 0.235], [0.295, T, 0.235], [0.435, T, 0.235]]; const DRY = [-0.12, -0.005, 0.12]; const DRIED = surf('#7a4522', 0.6);
export const setup = { icon: '🫧', sheet: '설거지 순서', steps: STEPS, view: { eye: [-0.03, 1.66, 0.88], look: [-0.03, 0.9, 0.06], fov: 41, table: T, wall: 0, clear: true, room: [-0.7, 0.35, 0.8, 1.4], center: [0, 0.95, 0], ext: 0.8 } };

export async function run(task, st) {
  const V = st.view; st.put(dishRack, RACK); const M = { r: 0.042, h: 0.082 };
  const shapes = [{ geo: g => cup(g, M.r, M.h, K.white), ...M, dirt: DRIED, a: 0.34, left: DRIED }, { geo: g => cup(g, M.r, M.h, K.sageCup), ...M, dirt: DRIED, a: 0.36, left: DRIED }, { geo: pitcher, r: PITCHER.r, h: PITCHER.h, dirt: C.milk, a: 0.55, left: C.milk }];
  const items = shapes.map((s, i) => {
    const p = st.part({ geo: s.geo, at: DIRTY[i], rot: [0, 0.5, 0], obj: 'dish', wall: 0.06, carry: { lift: 0.05 }, min: 92 }); const r = seeded(7 + i);
    const film = V.mesh(draw(s.geo), { parent: p.node, alpha: s.a }); film.material = V.mesh(draw(g => pillow(g, 0.001, 0.001, 0.001, 0, 0, 0, s.dirt)), { parent: p.node, alpha: s.a }).material; film.scale.set(1.02, 1.006, 1.02); film.visible = false;
    // dried-on rings and runs, then foam all over
    const rest = []; const put = (f) => { rest.push(V.mesh(draw(f), { parent: p.node, alpha: 0.75 })); }; put(g => drink(g, s.r, s.h, 0.08, s.left, s.left)); for (let k = 0; k < 9; k++) { const a = -0.9 + r() * 2.4; const y = s.h * (0.35 + r() * 0.55); const R = s.r * (i === 2 ? 0.97 : lerp(0.72, 1.0, y / s.h)) + 0.0006; const l = 0.01 + r() * 0.022; put(g => g.skin((u, v) => { const b = a + (u - 0.5) * 0.16 * Math.sin(Math.min(1, v + 0.25) * 2.6); const w = y - (v - 0.2) * l; const q = i === 2 ? R : s.r * lerp(0.72, 1.0, clamp(w / s.h, 0, 1)) + 0.0006; return [Math.sin(b) * q, w, Math.cos(b) * q]; }, 6, 8, s.left, { two: true })); }
    const foam = V.group(p.node); for (let k = 0; k < 40; k++) { const a = r() * 6.28; const y = s.h * (0.1 + r() * 0.95); const R = s.r * (i === 2 ? 0.96 : lerp(0.68, 1, y / s.h)) + 0.002; const d = 0.009 + r() * 0.016; V.mesh(draw(g => pillow(g, d, d, d, 0, -d / 2, 0, C.foam, { e: 1, nu: 10, nv: 8 })), { parent: foam, at: [Math.sin(a) * R, y, Math.cos(a) * R] }); } foam.visible = false;
    return { p, s, dirty(k) { rest.forEach((m, j) => { m.visible = k > j / rest.length * 0.8; m.material.uniforms.uAlpha.value = 0.75 * Math.min(1, k * 1.6); }); }, suds(k) { foam.visible = k > 0.01; foam.children.forEach((m, j) => { m.scale.setScalar(Math.max(0.001, clamp(k * 1.8 - (j % 10) * 0.08, 0, 1))); }); } };
  });
  const sponge = st.part({ geo: spongePad, at: SPONGE, obj: 'sponge', wall: 0.05, carry: { lift: 0.06, rx: 0.9 }, min: 90 }); const lever = st.press([[-0.235, T + 0.03], [-0.115, T + 0.03], [-0.115, T + 0.1], [-0.235, T + 0.1]].map(([x, y]) => [x, y, -0.235]), 'faucet', { min: 92 });
  const water = V.mesh(draw(column(C.water)), { alpha: 0.5 }); water.visible = false; const drops = Array.from({ length: 12 }, () => { const m = V.mesh(draw(g => pillow(g, 0.006, 0.006, 0.006, 0, 0, 0, C.water, { e: 1, nu: 8, nv: 6 })), { alpha: 0.6 }); m.visible = false; return m; });
  const run = (top, k) => { const on = k > 0; water.visible = on; if (on) { const y = lerp(TAP[1], top, Math.min(1, k * 8)); water.position.set(TAP[0], y, TAP[2]); const w = 0.0062 + Math.sin(k * 90) * 0.0003; water.scale.set(w, TAP[1] - y, w); } drops.forEach((m, i) => { const q = (k * 9 + i / 12) % 1; const a = i * 2.4; m.visible = on && k > 0.12; m.position.set(TAP[0] + Math.sin(a) * 0.07 * q, top + 0.05 * q - 0.16 * q * q, TAP[2] + Math.cos(a) * 0.06 * q); }); };
  items.forEach(o => o.p.lock());

  for (const [i, it] of items.entries()) {
    const { p, s } = it; st.step(i); p.unlock('dish'); st.allow('dish'); st.scene.appendChild(p.el); st.hint(`${i === 2 ? '<em>스팀 피처</em>를' : `<em>컵 ${i + 1}</em>${i ? '를' : '을'}`} <em>개수대</em>에 넣어요`); const z = st.xy(BOWL); st.zone('sink', z.x, z.y - 20, 130, 74); st.guide('drag', p, z);
    await st.drag(p, { zones: [{ ...z, r: 140 }] }); st.stopGuide(); st.zone('sink'); sfx.clink(); p.lock(); await p.to({ at: BOWL, rx: 0.42, ry: 0.5 }, 260); const c = st.xy([BOWL[0], BOWL[1] + 0.05, BOWL[2] + 0.04]);
    st.allow('sponge'); st.scene.appendChild(sponge.el); st.hint(`<em>수세미</em>로 ${i === 2 ? '<em>우유 자국</em>' : '<em>커피 자국</em>'}을 박박 문질러요`); st.guide('drag', sponge, c); await rub(st, sponge, { at: () => c, r: 100, need: i === 2 ? 900 : 650, home: { at: SPONGE, rx: 0, ry: 0, rz: 0 }, progress: (k) => { it.dirty(1 - k); it.suds(k); } }); st.floatText(c.x, c.y - 120, '뽀득뽀득!');
    st.allow('faucet'); st.hint('<em>수도 손잡이</em>를 눌러 물로 <em>거품을 헹궈요</em>'); st.guide('tap', lever); await st.tap(lever.el); st.stopGuide(); const snd = sfx.pour(); const y = BOWL[1] + s.h * 0.75; await anim(1900, (t, k) => { run(y, Math.max(0.001, k)); it.suds(1 - k); }); snd.stop(); run(0, 0); it.suds(0); sfx.tap(); st.floatText(c.x, c.y - 120, '깨끗!');
    p.unlock('dish'); st.allow('dish'); st.scene.appendChild(p.el); st.hint('씻은 그릇을 <em>건조대</em>에 올려요'); const at = [RACK[0] + DRY[i], T + 0.024 + s.h, RACK[2] - 0.03]; const r = st.xy([at[0], T + 0.07, at[2]]); st.zone('rack', r.x, r.y, 62, 56); st.guide('drag', p, r);
    await st.drag(p, { zones: [{ ...r, r: 110 }] }); st.stopGuide(); st.zone('rack'); p.lock(); await p.to({ at: [at[0], at[1] + 0.03, at[2]], rx: Math.PI, ry: 0.3 }, 340, ease.io); await p.to({ at }, 120); sfx.clink(); await sleep(250);
  }
  sfx.great(); const e = st.xy([RACK[0], T + 0.1, RACK[2]]); st.sparkle(e.x, e.y); await sleep(700);
  await st.result({ head: '설거지 끝! 🫧', rows: [['씻은 그릇', '컵 2 · 스팀 피처 1'], ['순서', '넣기 → 문지르기 → 헹구기 → 건조대'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
