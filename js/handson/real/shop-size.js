// 섞인 사이즈 정리 (사실적인 화면): 옷걸이 목의 사이즈를 보고, 다른 자리에 걸린 옷 4벌을 제자리로 옮겨 걸기.
import { sfx, sleep, anim, ease } from '../stage.js';
import { STEPS } from '../kits/shop-size.js';
import { score } from '../kits/common.js';
import { P, SIZES, isIt, need, sizeCard, warn } from './lib/shop.js';

const R = P.RAIL; const SEC = [-0.83, -0.28, 0.28, 0.83]; const Y = R.y + 0.0125; const TURN = Math.PI / 2 - 0.95;
/** what hangs where: section → sizes from left to right */ const LAY = [[0, 2, 0], [1, 1, 3], [2, 0, 2], [3, 1, 3]];
export const setup = { icon: '🔤', sheet: '사이즈 정리하는 순서', steps: STEPS, view: { eye: [0.0, 1.6, 1.86], look: [0, 1.34, 0.05], fov: 48, table: 0.4, wall: 0.3, clear: true, room: [-1.3, 0.35, 1.3, 2.4], center: [0, 1.2, 0.1], ext: 1.4 } };
/** What the finger can take hold of: the shirt as it looks, with the size label above the shoulders. A plain box would lie over the label of the next shirt. */
const tab = (x, y) => [x * Math.cos(TURN), y, x * Math.sin(TURN) + 0.045]; const OUTLINE = [[-0.24, -0.78, 0], [-0.29, -0.7, 0], [-0.25, -0.25, 0], [-0.215, -0.11, 0], tab(-0.07, -0.105), tab(-0.07, 0.02), tab(0.07, 0.02), tab(0.07, -0.105), [0.215, -0.11, 0], [0.25, -0.25, 0], [0.29, -0.7, 0], [0.24, -0.78, 0]];
/** The four places, side by side from divider to divider, and where shirts hang in one (three, or four close together). */
const LEFT = -0.265; const WIDE = 0.55; const SPOTS = [-0.13, 0.015, 0.16]; const TIGHT = [-0.15, -0.04, 0.07, 0.18];

export async function run(task, st) {
  st.put(g => g.at(0, Y, R.z, () => SEC.forEach((x, i) => P.divider(g, x + LEFT, i)))); SEC.forEach((x, i) => sizeCard(st, i, [x, R.y + 0.16, R.z + 0.02], { w: 0.2, h: 0.11, rot: [0, 0, 0] })); const dye = ['bluestripe', 'white', 'beigecheck', 'navy'];
  const all = LAY.flatMap((row, s) => row.map((size, k) => {
    const p = st.part({ geo: g => P.hung(g, { kind: 'shirt', dye: dye[size], lite: 'mid', seed: s * 3 + k }), at: [SEC[s] + SPOTS[k], Y, R.z], rot: [0, TURN, 0], obj: 'shirt', outline: OUTLINE, wall: R.z + 0.34, floor: 0.4, carry: { ry: 0.15 } });
    p.box = [-0.2, -0.72, -0.05, 0.2, 0, 0.05]; p.apply(); sizeCard(st, size, [0.0, -0.05, 0.045], { w: 0.072, h: 0.072, rot: [0, -TURN, 0], num: false, parent: p.node }); return Object.assign(p, { size, sec: s });
  }));
  const wrong = all.filter(p => p.size !== p.sec); let n = 0; const row = s => all.filter(p => p.sec === s).sort((a, b) => a.p[0] - b.p[0]);
  /** the shirt further right hangs in front, for the eye and for the finger */ const order = () => [...all].sort((a, b) => a.p[0] - b.p[0]).forEach(p => st.scene.appendChild(p.el));
  // ---------------------------------------------------------------- 1) 견주어 보기
  st.step(0); st.allow('shirt'); st.hint('옷에 붙은 <em>글자</em>와 위에 걸린 <em>자리 글자</em>를 견주어 봐요. 서로 다른 옷이 <em>4벌</em> 있어요'); await sleep(1500);
  // ---------------------------------------------------------------- 2) 옮겨 걸기: 네 자리를 옅은 칸으로 모두 보여 주고, 어느 칸인지는 학생이 골라요
  st.step(1); const tell = () => st.hint(`<em>잘못 걸린 옷</em>을 끌어다 같은 글자 <em>칸</em>에 놓아요 ${need(n, wrong.length)}<small>S 파랑 · M 초록 · L 노랑 · XL 빨강</small>`); tell();
  const zones = SEC.map((x, i) => { const c = [[x + LEFT, 0.235], [x + LEFT + WIDE, 0.235], [x + LEFT + WIDE, -0.8], [x + LEFT, -0.8]].map(([a, b], k) => st.xy([a + (k === 0 || k === 3 ? 0.009 : -0.009), R.y + b, R.z])); const from = i ? st.xy([x + LEFT, Y, R.z]).x : -Infinity; const to = i < 3 ? st.xy([x + LEFT + WIDE, Y, R.z]).x : Infinity; return { ...st.xy([x, Y, R.z]), c, has: at => at.x >= from && at.x < to }; });
  const show = (at) => zones.forEach((z, i) => st.area(`size${i}`, z.c, !!at && z.has(at))); show();
  st.guide('drag', wrong[0], st.endOf(wrong[0], zones[wrong[0].size]));
  await new Promise((res) => {
    all.forEach(async (p) => {
      const settled = () => p.el.addEventListener('pointerdown', () => { if (!p.told) { p.told = true; st.toast(`<span class="hs-warn">이 옷은 이미 <b>${SIZES[p.size][0]}</b> 자리에 잘 걸려 있어요</span>`, 1500); } });
      if (p.size === p.sec) { settled(); return; }
      for (;;) {
        const home = { ...p.home(), r: 0, rx: 0, ry: TURN, rz: 0 }; const x0 = p.x; const i = await st.drag(p, { zones, right: p.size, slow: true, move: (q, at) => show(at && q) }); st.stopGuide(); show(); if (i === p.size) break;
        if (i !== p.sec) warn(st, `여기는 <b>${SIZES[i][0]}</b> 자리예요. 옷에 적힌 <b>${SIZES[p.size][0]}</b>${p.size === 2 || p.size === 1 ? '을' : '를'} 찾아요`);
        else if (Math.abs(p.x - x0) > 40) st.toast(`<span class="hs-warn">여기는 옷이 원래 걸려 있던 <b>${SIZES[i][0]}</b> 자리예요. 이 옷은 <b>${SIZES[p.size][0]}</b>${isIt(p.size)}</span>`, 2200);
        await p.to(home, 340, ease.back);
      }
      const there = row(p.size); p.sec = p.size; const spots = there.length > 2 ? TIGHT : SPOTS; const free = spots.length > 3 ? null : SPOTS.map(d => SEC[p.size] + d).sort((a, b) => Math.min(...there.map(q => Math.abs(q.p[0] - b))) - Math.min(...there.map(q => Math.abs(q.p[0] - a))))[0];
      if (!free) there.forEach((q, k) => q.held || q.to({ at: [SEC[p.size] + TIGHT[k], Y, R.z] }, 300));
      await p.to({ at: [free ?? SEC[p.size] + TIGHT[3], Y, R.z], rx: 0, ry: TURN, rz: 0, r: 0 }, 320); if (!all.some(q => q.held)) order(); settled(); p.told = false;
      sfx.clink(); n += 1; tell(); anim(500, (_, t) => { p.node.rotation.z = Math.sin(t * 14) * 0.05 * (1 - t); }); if (n === wrong.length) res();
    });
  });
  st.clearZones();
  // ---------------------------------------------------------------- 3) 간격 맞추기
  st.step(2); st.hint('이제 옷 사이를 <em>같은 간격</em>으로 맞춰요. 옷을 하나 눌러 봐요'); await Promise.resolve(); const any = st.press([[-1.1, 0.95], [1.1, 0.95], [1.1, 1.66], [-1.1, 1.66]].map(([x, y]) => [x, y, R.z + 0.2]), 'even', { min: 200 }); st.scene.appendChild(any.el); st.allow('even'); st.guide('tap', { x: 800, y: 470 }); await st.tap(any.el); st.stopGuide(); any.remove(); sfx.pick(); await Promise.all(SEC.flatMap((x, s) => { const g = all.filter(p => p.size === s).sort((a, b) => a.p[0] - b.p[0]); const w = 0.42 / Math.max(1, g.length); return g.map((p, i) => p.to({ at: [x - 0.21 + w * (i + 0.5) + 0.02, Y, R.z], ry: TURN }, 520)); })); sfx.great(); await sleep(700);
  await st.result({ head: '사이즈를 모두 맞췄어요! 🔤', rows: [['옮긴 옷', `${wrong.length}벌`], ['사이즈 순서', 'S → M → L → XL'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
