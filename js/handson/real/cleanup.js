// 작업장 정리 (사실적인 화면): 바닥의 자투리 분리수거 → 공구를 그림자 자리에 걸기 → 빗자루로 쓸기.
import { sfx, sleep, ease } from '../stage.js';
import { rub, shuffle, score } from '../kits/common.js';
import { STEPS, SCRAPS } from '../kits/fac-cleanup.js';
import { bin, scraps as models, driver, wrench, scissors, pegboard, broom, crumbs } from '../../world/real/task-props.js';
import { S } from '../../world/real/workshop-props.js';
import { surf, MAT } from '../../world/real/geo.js';
import { draw, paper, FONT } from './stage3.js';

const HALF = Math.PI / 2; const KEYS = ['blade', 'bottle', 'screw', 'wire', 'card', 'paper', 'tape', 'rag'];
const BINS = [['플라스틱', '#2c5ea3'], ['금속', '#71797f'], ['종이', '#3d8a4c'], ['일반 쓰레기', '#3c3e41']].map(([name, color], i) => ({ name, color, at: [-0.2 + i * 0.52, 0, 0.02] }));
const SPOTS = [[-0.3, 0.38], [0.2, 0.36], [0.7, 0.38], [1.2, 0.36], [-0.06, 0.66], [0.45, 0.68], [0.96, 0.66], [1.5, 0.64]];
const BOARD = [0.58, 1.04, -0.26]; const HOOK = { driver: [-0.22, 0.16], wrench: [0.0, 0.16], scissors: [0.22, 0.1] };
const TOOLS = [ // hang: where the origin sits on the board; floor: lying on the ground
  { key: 'driver', name: '드라이버', shape: driver, hang: [-0.22, -0.07], mid: [0, 0.11], floor: [[0.1, 0.022, 0.64], [-HALF, 0, 1.2]] },
  { key: 'wrench', name: '렌치', shape: wrench, hang: [0, 0.05], mid: [0, 0], floor: [[0.72, 0.012, 0.7], [-HALF, 0, 0.9]] },
  { key: 'scissors', name: '가위', shape: scissors, hang: [0.22, 0.02], mid: [0, 0], floor: [[1.3, 0.012, 0.62], [-HALF, 0, -0.8]] },
];
const MATTING = { ...surf('#4d555a', 0.85), t: MAT.RUBBER }; // rubber floor mat that marks the recycling corner
export const setup = { icon: '🧹', sheet: '정리 순서', steps: STEPS, view: { eye: [0.46, 2.02, 2.42], look: [0.46, 0.39, 0.1], fov: 43, table: 0, wall: 0.3, gone: true, turn: true, slide: [-0.95, 2.0], room: [-1.1, -0.6, 2.2, 2.9], center: [0.6, 0.5, 0.3], ext: 1.6 } };
const name = b => (x, w, h) => { x.fillStyle = '#f4f2ea'; x.fillRect(0, 0, w, h); x.fillStyle = b.color; x.textAlign = 'center'; x.font = FONT(b.name.length > 4 ? 66 : 84, 800); x.fillText(b.name, w / 2, h / 2 + 28); };
const shadowOf = (fn) => { const g = draw(fn); const c = surf('#4a3a26', 0.9).c; for (let i = 0; i < g.c.length; i++) { g.c[i] = c[i % 3]; g.m[i] = i % 3 === 1 ? 0.9 : 0; } return g; };

export async function run(task, st) {
  const V = st.view; st.put(g => g.box(2.36, 0.004, 1.16, 0, 0, 0, MATTING, { bev: 0.001, max: 0.2 }), [0.6, 0, 0.28]); for (const b of BINS) { st.put(g => bin(g, surf(b.color, 0.42)), b.at); st.put(paper(0.24, 0.085), [b.at[0], 0.4, b.at[2] + 0.1735], [-0.055, 0, 0], { paper: V.sheet(420, 148, name(b)) }); }
  st.put((g) => { pegboard(g, 0.74, 0.46, Object.values(HOOK)); for (const s of [-1, 1]) { g.box(0.03, 1.02, 0.03, s * 0.382, -1.06, -0.03, S.steel); g.box(0.04, 0.03, 0.34, s * 0.382, -1.06, 0.02, S.steel); } }, BOARD);
  for (const t of TOOLS) { const m = st.put(shadowOf(t.shape), [BOARD[0] + t.hang[0], BOARD[1] + t.hang[1], BOARD[2] + 0.001]); m.scale.set(1.12, 1.06, 0.04); }
  const dust = [0, 1, 2, 3].map(i => st.put(crumbs(i, 4), [1.18 + (i % 2) * 0.1 - 0.05, 0.004, 0.6 + (i >> 1) * 0.08])); const spots = shuffle(SPOTS);
  const items = SCRAPS.map((s, i) => { const p = st.part({ geo: models[KEYS[i]], at: [spots[i][0], 0.005, spots[i][1]], rot: [0, (i * 1.7) % 1.4 - 0.7, 0], obj: 'scrap', tag: s.name, min: 112, carry: { lift: 0.1 } }); p.s = 1.3; p.apply(); return { ...s, piece: p, home: p.home() }; });
  const tools = TOOLS.map(t => st.part({ geo: t.shape, at: t.floor[0], rot: t.floor[1], obj: 'tool', min: 110, wall: BOARD[2] + 0.1, carry: { rx: 0, ry: 0, rz: 0, lift: 0.08 } }).hide());
  const BR = { at: [1.72, 0.002, 0.3], rx: 0, ry: -0.5, rz: 0 }; const br = st.part({ geo: broom, at: BR.at, rot: [0, BR.ry, 0], obj: 'broom', wall: -0.1, carry: { lift: 0.004 }, box: null }).hide();

  // ---------------------------------------------------------------- 1) 분리수거
  st.step(0); st.allow('scrap'); st.hint('자투리를 하나씩 끌어 <em>알맞은 통</em>에 버려요<small>무엇으로 만들어졌는지 생각해 봐요</small>'); const zones = BINS.map(b => ({ ...st.xy([b.at[0], 0.6, b.at[2]]), r: 100 })); st.guide('drag', items[0].piece, zones[0]);
  await Promise.all(items.map(async (s) => {
    const p = s.piece;
    for (;;) {
      const z = await st.drag(p, { zones, right: s.bin }); st.stopGuide();
      if (z !== s.bin) { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn"><b>${s.name}</b>은(는) <b>${BINS[s.bin].name}</b> 통이에요. ${s.why}</span>`, 2400); await p.to(s.home, 420, ease.back); continue; }
      p.lock(); p.tag.remove(); p.tag = null; const [x, , y] = BINS[z].at; await p.to({ at: [x, 0.66, y], s: 1 }, 170); await p.to({ at: [x, 0.2, y], rx: 1, rz: 0.8, s: 0.9 }, 260, t => t * t); sfx.pick(); p.hide(); return;
    }
  }));
  sfx.ok(); const c = st.xy([0.6, 0.75, 0]); st.floatText(c.x, c.y, '분리수거 끝!'); await sleep(500);

  // ---------------------------------------------------------------- 2) 공구
  st.step(1); tools.forEach(p => p.hide(false)); st.allow('tool'); st.hint('바닥에 있는 <em>공구</em>를 공구판의 <em>같은 모양 자리</em>에 걸어요<small>다음 사람이 바로 찾을 수 있게!</small>');
  const hang = TOOLS.map(t => [BOARD[0] + t.hang[0], BOARD[1] + t.hang[1], BOARD[2] + 0.024]); const holes = TOOLS.map((t, i) => ({ ...st.xy([hang[i][0] + t.mid[0], hang[i][1] + t.mid[1], hang[i][2]]), r: 62 }));
  const anchor = i => () => { const p = tools[i]; return st.xy([p.p[0], p.p[1] + TOOLS[i].mid[1], p.p[2]]); }; st.guide('drag', tools[1], holes[1]);
  await Promise.all(tools.map(async (p, i) => {
    const home = p.home(); for (;;) { const z = await st.drag(p, { zones: holes, anchor: anchor(i), right: i }); st.stopGuide(); if (z !== i) { sfx.no(); st.toast('<span class="hs-warn">모양이 맞는 자리에 걸어요</span>', 1200); await p.to(home, 380, ease.back); continue; } holes[z].used = true; p.lock(); await p.to({ at: hang[i], rx: 0, ry: 0, rz: 0 }, 240); sfx.snap(); return; }
  }));

  // ---------------------------------------------------------------- 3) 바닥 쓸기
  st.step(2); br.hide(false); st.allow('broom'); st.hint('<em>빗자루</em>로 바닥의 <em>먼지</em>를 쓸어요'); const D = st.xy([1.18, 0, 0.66]); st.zone('dust', D.x, D.y, 150, 62); st.guide('drag', br, D); let gone = 0;
  await rub(st, br, { at: () => D, r: 150, need: 900, progress: (k) => { dust.forEach((m, i) => { m.position.x -= 0.0016; m.scale.setScalar(1 - 0.35 * k); m.visible = k < (i + 1) / 4; }); if (Math.floor(k * 4) > gone) { gone = Math.floor(k * 4); sfx.pick(); } } });
  st.zone('dust'); st.stopGuide(); br.lock(); sfx.great(); st.sparkle(D.x, D.y); st.floatText(c.x, c.y, '작업장이 깨끗해졌어요!'); await sleep(1000);

  await st.result({ head: '작업장 정리 끝! 🧹', rows: [['분리수거', '플라스틱 2 · 금속 2 · 종이 2 · 일반 2'], ['제자리에 건 공구', '드라이버 · 렌치 · 가위'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}