// 재고 확인 (사실적인 화면): 냉장고 문 열기 → 세어서 재고표에 적기 → 모자란 것 '주문' 표시 → 문 닫기. 순서와 점수는 ../kits/cafe-stock.js와 같아요.
import { sfx, sleep, ease } from '../stage.js';
import { STEPS } from '../kits/cafe-stock.js';
import { score } from '../kits/common.js';
import { FRIDGE, fridgeDoor, K } from '../../world/real/cafe-props.js';
import { carton, CARTON } from '../../world/real/cafe-tools.js';
import { surf } from '../../world/real/geo.js';
import { draw, paper, FONT } from './stage3.js';

const ITEMS = [{ key: 'milk', name: '우유', base: 6 }, { key: 'soy', name: '두유', base: 2 }, { key: 'cream', name: '생크림', base: 1 }, { key: 'syrup', name: '바닐라 시럽', base: 2 }]; const [LOW, MID, TOP] = FRIDGE.shelves;
const STOCK = [['milk', -0.27, TOP], ['milk', -0.17, TOP], ['milk', -0.07, TOP], ['soy', 0.12, TOP], ['soy', 0.22, TOP], ['cream', -0.22, MID], ['cream', -0.11, MID], ['syrup', 0.16, MID], ['milk', -0.12, LOW]];
export const setup = { icon: '📋', sheet: '재고 확인 순서', steps: STEPS, view: { eye: [0.13, 1.42, 1.95], look: [0.13, 1.02, 0], fov: 44.5, table: 0, wall: 0.3, clear: true, room: [-0.8, 0.4, 1.1, 2.1], center: [0.1, 1.0, 0.4], ext: 1.3 } };

const syrup = (g) => { const a = surf('#a8651f', 0.12); g.lathe([[0, 0], [0.032, 0], [0.036, 0.004], [0.036, 0.15], [0.03, 0.175], [0.014, 0.195], [0.0135, 0.215]], 0, 0, 0, a, { seg: 34 }); g.cyl(0.0165, 0.02, 0, 0.212, 0, K.dark, { seg: 26 }); g.cyl(0.005, 0.03, 0, 0.232, 0, K.dark, { seg: 14 }); g.tube([[0, 0.262, 0], [-0.012, 0.268, 0.006], [-0.034, 0.262, 0.018]], 0.0048, K.dark, { seg: 10 }); };
const W = 1000; const H = 1240; const rowY = i => 430 + i * 178; const GO = [270, 1100, 460, 110];

export async function run(task, st) {
  const V = st.view; const real = Object.fromEntries(ITEMS.map(i => [i.key, STOCK.filter(s => s[0] === i.key).length])); const count = Object.fromEntries(ITEMS.map(i => [i.key, 0])); const tick = Object.fromEntries(ITEMS.map(i => [i.key, false]));
  // ---------------------------------------------------------------- what is in the fridge
  const tag = (a, b, c) => V.sheet(240, 330, (x, w, h) => { x.fillStyle = '#fdf6f2'; x.fillRect(0, 0, w, h); x.fillStyle = c; x.fillRect(0, 0, w, 104); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = FONT(64, 900); x.fillText(a, w / 2, 76); x.fillStyle = c; x.font = FONT(42, 800); x.fillText(b, w / 2, 290); x.beginPath(); for (const [p, q, r] of [[90, 190, 34], [130, 172, 40], [160, 198, 30]]) { x.moveTo(p + r, q); x.arc(p, q, r, 0, 7); } x.globalAlpha = 0.35; x.fill(); x.globalAlpha = 1; });
  const creamTag = tag('생크림', '500 ml', '#b8506e'); const syrupTag = V.sheet(300, 260, (x, w, h) => { x.fillStyle = '#fbf3e2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a5a22'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#5d3a14'; x.textAlign = 'center'; x.font = FONT(72, 900); x.fillText('바닐라', w / 2, 118); x.font = FONT(56, 800); x.fillText('시럽', w / 2, 200); });
  const geo = { milk: draw(g => carton(g, 'carton')), soy: draw(g => carton(g, 'soy')), cream: draw(g => carton(g, null, surf('#f7ebe6', 0.4))), syrup: draw(syrup) }; const goods = STOCK.map(([k, x, y], i) => { const at = [x, y, 0.1 - (i % 2) * 0.012]; const ry = Math.sin(i * 5) * 0.09; const n = V.group(); n.position.set(...at); n.rotation.y = ry; V.mesh(geo[k], { parent: n }); if (k === 'cream') { n.scale.set(0.92, 0.8, 0.92); V.mesh(paper(0.072, 0.1), { parent: n, paper: creamTag, at: [0, 0.135, CARTON.w / 2 + 0.0008] }); } if (k === 'syrup') V.mesh(paper(0.056, 0.0485), { parent: n, paper: syrupTag, at: [0, 0.085, 0.0372] }); return n; }); void goods;
  const hinge = [-0.4, 0, FRIDGE.hinge]; const door = st.part({ at: hinge, obj: 'fridge', pad: 0 }); door.add(fridgeDoor, { at: [0.4, 0, 0] }); const badge = V.sheet(360, 140, (x, w, h) => { x.fillStyle = '#12201c'; x.fillRect(0, 0, w, h); x.fillStyle = '#9fe8c0'; x.textAlign = 'center'; x.font = FONT(84, 800); x.fillText('3 ℃', w / 2, 100); }); V.mesh(paper(0.12, 0.047), { parent: door.node, paper: badge, at: [0.4, 1.62, 0.0462] });

  // ---------------------------------------------------------------- the clipboard in the hand
  const Z = 1.22; const mid = st.lens.fold(1256, 432, { wall: Z, floor: -9 }); const lo = st.lens.fold(1256, 832, { wall: Z, floor: -9 }); const ph = Math.abs(mid[1] - lo[1]) * 1.66; const pw = ph * W / H; const tilt = -0.2; let rowsOn = {};
  const form = V.sheet(W, H, (x) => {
    x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.fillStyle = '#33261d'; x.font = FONT(86, 900); x.fillText('재고표', W / 2, 190); x.fillStyle = '#8a6748'; x.font = FONT(48, 800); x.textAlign = 'left'; x.fillText('품목', 56, 310); x.textAlign = 'center'; x.fillText('기준', 400, 310); x.fillText('지금 개수', 628, 310); x.fillText('주문', 890, 310); x.fillStyle = '#c9b497'; x.fillRect(44, 334, W - 88, 5);
    ITEMS.forEach((it, i) => { const y = rowY(i); if (rowsOn[it.key]) { x.fillStyle = rowsOn[it.key]; x.fillRect(44, y - 84, W - 88, 168); } x.fillStyle = '#e4d8c4'; x.fillRect(44, y + 86, W - 88, 3); x.textAlign = 'left'; x.fillStyle = '#2e2119'; if (it.name.length > 4) { x.font = FONT(54, 900); x.fillText('바닐라', 56, y - 8); x.fillText('시럽', 56, y + 54); } else { x.font = FONT(62, 900); x.fillText(it.name, 56, y + 22); } x.textAlign = 'center'; x.fillStyle = '#6d5a4b'; x.font = FONT(62, 800); x.fillText(it.base, 400, y + 22);
      for (const [c, s] of [[520, '−'], [736, '+']]) { x.fillStyle = '#7a5234'; x.beginPath(); x.arc(c, y, 52, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = FONT(84, 900); x.fillText(s, c, y + 30); } x.fillStyle = '#1f559b'; x.font = FONT(88, 900); x.fillText(count[it.key], 628, y + 32); x.strokeStyle = '#4a382c'; x.lineWidth = 8; x.strokeRect(846, y - 44, 88, 88); if (tick[it.key]) { x.strokeStyle = '#cf3f2c'; x.lineWidth = 17; x.lineCap = 'round'; x.beginPath(); x.moveTo(862, y); x.lineTo(884, y + 26); x.lineTo(930, y - 44); x.stroke(); } });
    x.fillStyle = '#23834b'; x.beginPath(); x.roundRect(...GO, 30); x.fill(); x.fillStyle = '#fff'; x.font = FONT(58, 900); x.fillText('다 적었어요', W / 2, GO[1] + 75);
  });
  const board = V.group(); board.position.set(...mid); board.rotation.x = tilt; V.mesh(draw((g) => { g.box(pw + 0.02, ph + 0.026, 0.004, 0, -ph / 2 - 0.013, -0.005, K.oak, { bev: 0.0015 }); g.box(0.08, 0.02, 0.008, 0, ph / 2 - 0.013, 0.001, K.steel, { bev: 0.003 }); g.cyl(0.006, 0.01, 0, ph / 2 + 0.004, 0.002, K.chrome, { seg: 18 }); }), { parent: board }); V.mesh(paper(pw, ph), { parent: board, paper: form });
  const on = (a, b, w, h) => [[a, b], [a + w, b], [a + w, b + h], [a, b + h]].map(([p, q]) => { const u = (p / W - 0.5) * pw; const v = (0.5 - q / H) * ph; return [mid[0] + u, mid[1] + v * Math.cos(tilt), mid[2] + v * Math.sin(tilt)]; }); const flash = (keys, c) => { const mine = rowsOn = Object.fromEntries(keys.map(k => [k, c])); form.redraw(); setTimeout(() => { if (rowsOn === mine) { rowsOn = {}; form.redraw(); } }, 1600); };

  // ---------------------------------------------------------------- 1) open
  st.step(0); st.allow('fridge'); st.hint('<em>냉장고 손잡이</em>를 눌러 문을 열어요'); st.guide('tap', st.xy([0.33, 1.1, 0.38])); await st.tap(door.el); st.stopGuide(); door.lock(); sfx.snap(); await door.to({ ry: -1.95 }, 900, ease.io);

  // ---------------------------------------------------------------- 2-3) count and mark
  let phase = 'count'; let nowTick = null; st.step(1); st.allow('sheet'); st.hint('냉장고 안을 <em>칸마다 꼼꼼히</em> 세어서 <em>+ −</em>로 재고표에 적어요<small>다 적으면 <em>다 적었어요</em>를 눌러요</small>'); const spots = [];
  await new Promise((res) => {
    const act = (what, k) => {
      st.stopGuide(); if (what === 'plus') { count[k] = Math.min(20, count[k] + 1); sfx.tap(); } if (what === 'minus') { count[k] = Math.max(0, count[k] - 1); sfx.tap(); } if (what === 'tick') { if (phase === 'count') { st.toast('먼저 <em>개수</em>부터 다 적어요', 1200); return; } tick[k] = !tick[k]; sfx.tap(); } form.redraw(); if (what !== 'done') return;
      if (phase === 'count') {
        const bad = ITEMS.filter(i => count[i.key] !== real[i.key]).map(i => i.key); if (bad.length) { st.addMistake(); sfx.no(); flash(bad, 'rgba(214,75,58,.22)'); st.toast(`<span class="hs-warn">${bad.map(b => ITEMS.find(i => i.key === b).name).join(', ')} 개수가 달라요. 다시 세어 봐요</span><br><small>아래 칸에 숨어 있는 것도 있어요</small>`, 2200); return; }
        sfx.ok(); flash(ITEMS.map(i => i.key), 'rgba(46,155,92,.18)'); phase = 'tick'; st.step(2); nowTick(); st.hint('<em>기준</em>보다 <em>모자란</em> 품목에 <em>주문</em> 칸을 체크해요<small>다 하면 <em>다 적었어요</em>를 눌러요</small>'); return;
      }
      const off = ITEMS.filter(i => tick[i.key] !== (real[i.key] < i.base)).map(i => i.key); if (off.length) { st.addMistake(); sfx.no(); flash(off, 'rgba(214,75,58,.22)'); st.toast('<span class="hs-warn">주문 표시를 다시 확인해요</span><br><small>지금 개수가 기준보다 적으면 주문해요</small>', 2200); return; } sfx.ok(); res();
    };
    const add = (q, what, k) => { const s = st.press(on(...q), 'sheet', { min: 56, pad: 2 }); s.act = what; s.k = k; s.el.addEventListener('pointerdown', (e) => { e.preventDefault(); act(what, k); }); spots.push(s); }; ITEMS.forEach((it, i) => { const y = rowY(i); add([462, y - 62, 116, 124], 'minus', it.key); add([678, y - 62, 116, 124], 'plus', it.key); add([824, y - 62, 132, 124], 'tick', it.key); }); add(GO, 'done'); st.guide('tap', spots[1]); const at = (what, k) => ({ kind: 'tap', a: spots.find(s => s.act === what && (!k || s.k === k)), slow: true }); const helper = () => { if (phase === 'count') { const i = ITEMS.find(q => count[q.key] !== real[q.key]); return i ? at(count[i.key] < real[i.key] ? 'plus' : 'minus', i.key) : at('done'); } const i = ITEMS.find(q => tick[q.key] !== (real[q.key] < q.base)); return i ? at('tick', i.key) : at('done'); }; st.help(helper); nowTick = () => st.help(helper);
  });
  spots.forEach(s => s.remove()); const e = st.xy(mid); st.floatText(e.x, e.y - 260, '재고표 완성!');

  // ---------------------------------------------------------------- 4) close
  st.step(3); door.unlock('fridge'); st.allow('fridge'); st.hint('<em>냉장고 문</em>을 눌러 닫아요<small>문을 오래 열어 두면 우유가 상해요</small>'); const c = Math.cos(door.ry); const s = Math.sin(door.ry); st.guide('tap', st.xy([hinge[0] + 0.55 * c, 1.1, hinge[2] - 0.55 * s])); await st.tap(door.el); st.stopGuide(); await door.to({ ry: 0 }, 800, ease.io); sfx.thud(); sfx.great(); await sleep(500);
  const order = ITEMS.filter(i => real[i.key] < i.base).map(i => `${i.name} ${i.base - real[i.key]}개`).join(', ');
  await st.result({ head: '재고 확인 끝! 📋', rows: [['주문할 것', order], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
