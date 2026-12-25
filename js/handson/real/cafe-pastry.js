// 디저트 진열 (사실적인 화면): 문 열기 → 날짜 지난 것 버리기 → 새 디저트 놓기(선입선출) → 문 닫기. 순서와 점수는 ../kits/cafe-pastry.js와 같아요.
import { NS, sfx, sleep, ease, lerp, clamp } from '../stage.js';
import { STEPS } from '../kits/cafe-pastry.js';
import { choose, score, shuffle } from '../kits/common.js';
import { K, FOOD, CASE, plate, priceTag, serveTray } from '../../world/real/cafe-props.js';
import { C, discardBin } from '../../world/real/cafe-tools.js';
import { draw, FONT, paper } from './stage3.js';

const TODAY = { m: 5, d: 15 }; const KINDS = { cake: '케이크', cookie: '쿠키', muffin: '머핀' }; const COL = { cake: 0.1, cookie: 0.29, muffin: 0.48 }; const ROW = { front: -0.115, back: 0.085 }; const Y = CASE.shelf; const CT = 0.94; const BIN = [0.83, CT, 0.07]; const X = 0.3;
export const setup = { icon: '🍰', sheet: '진열 순서', steps: STEPS, view: { eye: [X, 1.62, 1.12], look: [X, 0.89, 0.05], fov: 41, table: Y, wall: ROW.front, clear: true, also: ['cafecounter'], room: [-0.7, 0.3, 1.2, 1.4], center: [0.3, 1, 0], ext: 1 } };

const shape = { cake(g) { plate(g, 0.062); g.at(0, 0.008, 0, () => FOOD.cake(g), Math.PI); }, cookie(g) { plate(g, 0.06); for (let n = 0; n < 3; n++) g.at(0.004 * n, 0.008 + 0.013 * n, 0, () => FOOD.cookie(g), n); }, muffin(g) { plate(g, 0.055); g.at(0, 0.008, 0, () => FOOD.muffin(g)); } };

export async function run(task, st) {
  const V = st.view; const { lens } = st;
  // things are carried over the shelf, and higher up beside the case, where the counter is
  let over = { wall: BIN[2], floor: CT + 0.2 }; const path = (x, y, p) => { const a = lens.fold(x, y, { wall: ROW.front, floor: Y + p.lift }); const b = lens.fold(x, y, { wall: over.wall, floor: over.floor + p.lift }); const t = clamp((a[0] - 0.56) / 0.1, 0, 1); return a.map((v, i) => lerp(v, b[i], t)); };
  const food = (f, at) => {
    const p = st.part({ geo: shape[f.kind], at, obj: 'food', path, carry: { lift: 0.05 }, min: 70, pad: 2 }); const tag = V.sheet(230, 92, (x, w, h) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, w, h); x.fillStyle = '#b4553a'; x.fillRect(0, 0, w, 10); x.fillStyle = '#2d211a'; x.textAlign = 'center'; x.font = FONT(64, 900); x.fillText(`~${f.m}/${f.d}`, w / 2, 76); });
    p.add(g => { g.rod([0.03, 0.006, 0.048], [0.004, 0.108, 0.03], 0.0011, K.steel, { seg: 6 }); g.at(0, 0.11, 0.03, () => g.box(0.094, 0.04, 0.0014, 0, -0.02, -0.0012, K.paper, { bev: 0 }), 0, -0.42); }, {}); p.add(paper(0.092, 0.0368), { paper: tag, at: [0, 0.11, 0.0302], rot: [-0.42, 0, 0] }); return p;
  };
  const inCase = [{ kind: 'cake', m: 5, d: 16, row: 'front' }, { kind: 'cookie', m: 5, d: 14, row: 'front', old: true }, { kind: 'muffin', m: 5, d: 17, row: 'front' }];
  const fresh = shuffle([{ kind: 'cake', m: 5, d: 18, want: 'back' }, { kind: 'cookie', m: 5, d: 18, want: 'back' }, { kind: 'cookie', m: 5, d: 16, want: 'front' }, { kind: 'muffin', m: 5, d: 19, want: 'back' }]);

  // the rest of the case: goods on the left, price tags for the guests, names of the places for the staff
  for (let i = 0; i < 4; i++) st.put(g => { plate(g, 0.065); g.at(0, 0.008, 0, () => FOOD.croissant(g), i); }, [-0.46 + (i % 2) * 0.19, Y, i < 2 ? -0.11 : 0.08]); const doily = draw(g => g.lathe([[0.073, 0], [0.072, 0.0012], [0, 0.0012]], 0, 0, 0, K.paper, { seg: 36 }));
  Object.keys(KINDS).forEach((k, i) => {
    st.put(g => priceTag(g, i), [COL[k], Y, -0.225]); for (const r of Object.values(ROW)) st.put(doily, [COL[k], Y + 0.0004, r]); const s = V.sheet(300, 80, (x, w, h) => { x.fillStyle = '#4b382b'; x.fillRect(0, 0, w, h); x.fillStyle = '#fbf1de'; x.textAlign = 'center'; x.font = FONT(52, 800); x.fillText(KINDS[k], w / 2, 58); }); st.put(paper(0.12, 0.032), [COL[k], Y + 0.012, 0.235], [-0.7, 0, 0], { paper: s });
  });
  const cal = V.sheet(280, 240, (x, w, h) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, w, h); x.fillStyle = '#b4553a'; x.fillRect(0, 0, w, 70); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = FONT(46, 800); x.fillText('오늘', w / 2, 52); x.fillStyle = '#2d211a'; x.font = FONT(64, 900); x.fillText(`${TODAY.m}월 ${TODAY.d}일`, w / 2, 178); });
  const top = CASE.top + 0.006; st.put(g => { g.at(0, 0.004, 0, () => g.box(0.15, 0.13, 0.004, 0, 0, -0.003, K.kraft, { bev: 0.001 }), 0, -0.3); g.at(0, 0.004, -0.085, () => g.box(0.15, 0.13, 0.003, 0, 0, 0, K.kraft, { bev: 0.001 }), 0, 0.3); }, [0.5, top, 0.02]); st.put(paper(0.146, 0.125), [0.5, top + 0.067, 0.0005], [-0.3, 0, 0], { paper: cal });
  const note = (t, at) => { const e = document.createElementNS(NS, 'text'); e.setAttribute('class', 'hs-tag'); e.setAttribute('style', 'text-anchor:middle;pointer-events:none'); e.textContent = t; const p = st.xy(at); e.setAttribute('x', p.x); e.setAttribute('y', p.y); st.fx.appendChild(e); }; note('앞줄 (손님 쪽)', [-0.06, Y, ROW.front]); note('뒷줄', [-0.06, Y, ROW.back]);
  // sliding doors at the back: the right one opens
  const frame = (g) => { const h = CASE.top - CASE.base - 0.04; for (const q of [-1, 1]) g.box(0.018, h, 0.009, q * 0.283, 0, 0, K.brass, { bev: 0.001 }); for (const q of [0, h - 0.016]) g.box(0.566, 0.016, 0.009, 0, q, 0, K.brass, { bev: 0.001 }); g.box(0.014, 0.13, 0.014, -0.262, h * 0.42, 0.009, K.walnut, { bev: 0.003 }); }; const pane = g => g.box(0.55, CASE.top - CASE.base - 0.07, 0.004, 0, 0.015, 0, C.glass, { bev: 0 });
  st.put(frame, [-0.29, CASE.base + 0.03, 0.262]); st.put(pane, [-0.29, CASE.base + 0.03, 0.262], [0, 0, 0], { alpha: 0.12 }); const SHUT = [0.29, CASE.base + 0.03, 0.274]; const OPEN = [-0.27, CASE.base + 0.03, 0.274]; const door = st.part({ geo: frame, at: SHUT, obj: 'door' }); V.mesh(draw(pane), { parent: door.node, alpha: 0.13 }); const grip = () => st.xy([door.p[0] - 0.262, door.p[1] + 0.35, door.p[2]]);

  const bin = st.put(discardBin, BIN); const binTag = V.sheet(240, 110, (x, w, h) => { x.fillStyle = '#f6ecdc'; x.fillRect(0, 0, w, h); x.fillStyle = '#8d3b2f'; x.textAlign = 'center'; x.font = FONT(76, 900); x.fillText('폐기', w / 2, 82); }); const binLabel = st.put(paper(0.15, 0.069), [BIN[0], CT + 0.1, BIN[2] + 0.1145], [0, 0, 0], { paper: binTag });
  const caseP = inCase.map(f => ({ f, p: food(f, [COL[f.kind], Y + 0.0016, ROW[f.row]]) }));

  st.step(0); st.allow('door'); st.scene.appendChild(door.el); st.hint('진열장 <em>유리문 손잡이</em>를 눌러 열어요'); st.guide('tap', grip()); await st.tap(door.el); st.stopGuide(); sfx.snap(); await door.to({ at: OPEN }, 520, ease.io); st.scene.insertBefore(door.el, st.scene.firstChild);

  st.step(1); st.allow('food'); const old = caseP.find(c => c.f.old); await choose(st, { right: old.p, to: st.spot([BIN[0], CT + 0.21, BIN[2]]), r: 105, zone: [110, 60], wrongs: caseP.filter(c => !c.f.old).map(c => ({ piece: c.p, msg: `아직 괜찮아요! ~${c.f.m}/${c.f.d}까지예요 (오늘 ${TODAY.m}/${TODAY.d})` })), hint: `<em>날짜가 지난 디저트</em>를 찾아 <em>폐기</em> 통에 버려요<small>오늘은 ${TODAY.m}월 ${TODAY.d}일이에요</small>` });
  await old.p.to({ at: [BIN[0], CT + 0.02, BIN[2]] }, 260, ease.io); sfx.thud(); const b = st.xy([BIN[0], CT + 0.22, BIN[2]]); st.floatText(b.x, b.y - 40, '폐기!'); await sleep(500); old.p.remove(); bin.visible = binLabel.visible = false;

  st.step(2); caseP.forEach(c => c.p.lock()); const TR = [0.875, CT, 0.07]; over = { wall: ROW.front, floor: CT + 0.012 }; st.put(g => serveTray(g, 0.42, 0.33), TR); const newP = fresh.map((f, i) => ({ f, p: food(f, [[0.765, 0.95, 0.772, 0.95][i], CT + 0.009, TR[2] + (i < 2 ? -0.085 : 0.08)]) }));
  st.hint('새 디저트를 <em>같은 종류 칸</em>에 놓아요<small>날짜가 <em>빠른 것은 앞줄</em>(손님 쪽), 늦은 것은 뒷줄 — 먼저 온 것부터 팔아요</small>');
  const taken = new Set(caseP.filter(c => !c.f.old).map(c => `${c.f.kind}-${c.f.row}`)); const zones = []; for (const k of Object.keys(COL)) for (const r of Object.keys(ROW)) { const at = [COL[k], Y + 0.0016, ROW[r]]; zones.push({ ...st.xy(at), at, r: 56, k, row: r, get used() { return taken.has(`${k}-${r}`); } }); } st.guide('drag', newP[0].p, zones.find(z => z.k === fresh[0].kind && z.row === fresh[0].want));
  await Promise.all(newP.map(async (n) => {
    const home = n.p.home();
    for (;;) {
      const z = zones[await st.drag(n.p, { zones, right: zones.findIndex(q => q.k === n.f.kind && q.row === n.f.want) })]; st.stopGuide(); if (z.k === n.f.kind && z.row === n.f.want) { taken.add(`${z.k}-${z.row}`); sfx.clink(); await n.p.to({ at: z.at }, 180); n.p.lock(); return; }
      st.addMistake(); sfx.no(); const name = KINDS[n.f.kind]; st.toast(`<span class="hs-warn">${z.k !== n.f.kind ? `${name}는 ${name} 칸에 놓아요` : n.f.want === 'back' ? `앞줄에는 날짜가 더 빠른 ${name}를 놓아요. 먼저 팔아야 하니까요` : `이 ${name}가 날짜가 더 빨라요(~${n.f.m}/${n.f.d}). 앞줄에 놓아요`}</span>`, 2000); await n.p.to(home, 340, ease.back);
    }
  })); sfx.ok(); const m = st.xy([COL.cookie, Y + 0.25, 0]); st.floatText(m.x, m.y, '진열 끝!');

  st.step(3); st.allow('door'); st.scene.appendChild(door.el); st.hint('<em>유리문</em>을 눌러 닫아요<small>문을 열어 두면 디저트가 마르고 먼지가 들어가요</small>'); st.guide('tap', st.xy([OPEN[0] + 0.1, OPEN[1] + 0.3, OPEN[2]])); await st.tap(door.el); st.stopGuide(); await door.to({ at: SHUT }, 520, ease.io); sfx.snap(); sfx.great(); st.sparkle(m.x, m.y + 60); await sleep(800);
  await st.result({ head: '디저트 진열 끝! 🍰', rows: [['버린 것', '날짜 지난 쿠키 1개'], ['진열 방법', '날짜가 빠른 것은 앞줄 (선입선출)'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
