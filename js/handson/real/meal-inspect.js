// 식재료 검수 (사실적인 화면): 탐침 온도계로 냉장 식품 재기 → 판단 → 검수표에 도장 → 반품 카트. 순서와 점수는 ../kits/meal-inspect.js와 같아요.
import { sfx, sleep, ease } from '../stage.js';
import { STEPS } from '../kits/meal-inspect.js';
import { ask, say, score } from '../kits/common.js';
import { M } from '../../world/real/meal-props.js';
import { T, inkPad, milkCrate, onionBox, porkBox, probe, stamp, trolley } from '../../world/real/meal-tools.js';
import { FONT, HALF, board } from './lib/meal.js';

const Y = 0.86; const CART = [1.28, 0, 0.12]; const CH = 0.74;
const ITEMS = [{ key: 'milk', name: '우유', at: [-0.44, Y, -0.16], temp: 3.2, cold: true, geo: milkCrate, top: 0.13 }, { key: 'pork', name: '돼지고기', at: [0.05, Y, -0.16], temp: 12.4, cold: true, geo: porkBox, top: 0.11 }, { key: 'onion', name: '양파', at: [0.54, Y, -0.16], cold: false, geo: onionBox, top: 0.13 }];
const PROBE = { at: [0.82, Y + 0.018, 0.27], rx: 0, ry: 0.12, rz: HALF }; const STAMPS = { ok: [0.22, Y, 0.24], back: [0.36, Y, 0.24] };
const SHEET = { at: [-0.22, Y + 0.05, 0.22], w: 0.5, h: 0.25, a: 0.34 }; // lying clipboard, its far edge raised by a
const PX = 1000; const PH = PX * SHEET.h / SHEET.w; const COL = [0.15, 0.4, 0.62, 0.85]; const ROW = { milk: 0.5, pork: 0.82 };
export const setup = { icon: '🌡', sheet: '검수 순서', steps: STEPS, view: { eye: [0.4, 1.62, 1.32], look: [0.4, 0.89, 0.0], fov: 50, table: Y, wall: -0.3, clear: true, room: [-1.1, 0.42, 1.7, 1.9], center: [0.3, 0.9, 0], ext: 1.15 } };

function paint(x, w, h, s = {}) {
  x.fillStyle = '#fdfdfb'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d5fa8'; x.fillRect(0, 0, w, h * 0.17); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(h * 0.12, 800); x.fillText('식재료 검수표  ·  냉장 식품 5℃ 이하', w / 2, h * 0.09);
  x.fillStyle = '#e8eef4'; x.fillRect(0, h * 0.17, w, h * 0.17); x.fillStyle = '#2f3a44'; x.font = FONT(h * 0.1, 700); ['품목', '보관', '온도', '판정'].forEach((t, i) => x.fillText(t, w * COL[i], h * 0.26)); x.strokeStyle = '#9aa8b5'; x.lineWidth = 3; for (const y of [0.34, 0.66, 0.985]) { x.beginPath(); x.moveTo(0, h * y); x.lineTo(w, h * y); x.stroke(); } for (const u of [0.28, 0.52, 0.71]) { x.beginPath(); x.moveTo(w * u, h * 0.17); x.lineTo(w * u, h); x.stroke(); }
  for (const it of ITEMS.slice(0, 2)) {
    const y = h * ROW[it.key]; x.fillStyle = '#20262c'; x.font = FONT(h * 0.13, 800); x.fillText(it.name, w * COL[0], y); x.font = FONT(h * 0.11, 600); x.fillText('냉장', w * COL[1], y); if (s[it.key]) { x.fillStyle = it.temp > 5 ? '#c0392b' : '#2e8f55'; x.font = FONT(h * 0.15, 800); x.fillText(`${it.temp.toFixed(1)}℃`, w * COL[2], y); }
    if (s[`${it.key}Mark`]) { const ok = it.key === 'milk'; x.save(); x.translate(w * COL[3], y); x.rotate(-0.12); x.strokeStyle = x.fillStyle = ok ? '#1f8a4c' : '#c0302a'; x.lineWidth = 8; x.strokeRect(-w * 0.1, -h * 0.12, w * 0.2, h * 0.24); x.font = FONT(h * 0.17, 900); x.fillText(ok ? '합격' : '반품', 0, h * 0.01); x.restore(); }
  }
}
const onSheet = (u, v) => { const a = SHEET.a; const q = (0.5 - v) * SHEET.h; return [SHEET.at[0] + (u - 0.5) * SHEET.w, SHEET.at[1] + q * Math.sin(a), SHEET.at[2] - q * Math.cos(a)]; };

export async function run(task, st) {
  const V = st.view; const state = {}; const tilt = [-(HALF - SHEET.a), 0, 0]; st.put(g => { g.box(SHEET.w + 0.03, SHEET.h + 0.05, 0.006, 0, -SHEET.h / 2 - 0.015, -0.005, T.wood, { bev: 0.002 }); g.box(0.11, 0.028, 0.014, 0, SHEET.h / 2 - 0.006, 0.003, M.bright, { bev: 0.004 }); }, SHEET.at, tilt); const list = board(st, SHEET.w, SHEET.h, PX, paint, { at: SHEET.at, rot: tilt }); const redraw = () => list.redraw(state); void PH;
  st.put(g => trolley(g, 0.58, 0.5, CH), CART); board(st, 0.34, 0.1, 600, (x, w, h) => { x.fillStyle = '#c0302a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(h * 0.62, 800); x.fillText('반품 카트', w / 2, h * 0.54); }, { at: [CART[0], CH - 0.07, CART[2] + 0.262] }); st.put(inkPad, [0.5, Y, 0.27]);
  const goods = ITEMS.map(it => ({ ...it, p: st.part({ geo: it.geo, at: it.at, wall: 0.1, carry: { lift: 0.08 } }) })); goods.forEach(g => g.p.lock());
  const stick = st.part({ geo: probe, at: PROBE.at, rot: [0, PROBE.ry, PROBE.rz], obj: 'probe', wall: -0.1, carry: { lift: 0.16, rz: 0, ry: 0 }, min: 90 }); const lcd = board(st, 0.106, 0.056, 420, (x, w, h, t = '--.-', c = '#7cf0a0') => { x.fillStyle = '#0f1c18'; x.fillRect(0, 0, w, h); x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(h * 0.56, 800); x.fillText(t, w / 2, h * 0.54); }, { parent: stick.node, at: [0, 0.213, 0.0162], rough: 0.15 });
  const show = (t, c) => lcd.redraw(t) || (lcd.shown = [t, c]); const pads = { ok: T.green, back: T.red }; const stamps = Object.fromEntries(['ok', 'back'].map(k => [k, st.part({ geo: stamp(pads[k]), at: STAMPS[k], obj: 'stamp', wall: 0.2, carry: { lift: 0.05 }, min: 84 })])); for (const [k, t] of [['ok', '합격'], ['back', '반품']]) board(st, 0.07, 0.034, 220, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = k === 'ok' ? '#1f8a4c' : '#c0302a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(h * 0.82, 900); x.fillText(t, w / 2, h * 0.55); }, { parent: stamps[k].node, at: [0, 0.0125, 0.037], rot: [-0.75, 0, 0] });

  // ---------------------------------------------------------------- 1) 온도 재기
  st.step(0); st.allow('probe'); st.hint('<em>탐침 온도계</em>를 <em>냉장 식품</em> 상자에 꽂아 온도를 재요 <small>우유, 돼지고기</small>'); const tip = it => [it.at[0] + (it.key === 'milk' ? 0.026 : 0), it.at[1] + it.top, it.at[2] + 0.03]; const zones = goods.map(it => ({ ...st.xy(tip(it)), r: 95 })); const done = new Set(); st.guide('drag', stick, zones[0]);
  while (done.size < 2) {
    const z = await st.drag(stick, { zones, right: () => goods.findIndex(q => q.cold && !done.has(q.key)) }); st.stopGuide(); const it = goods[z]; if (!it.cold) { st.toast('<span class="hs-warn"><b>양파</b>는 상온 채소예요. 온도는 <b>냉장 식품</b>만 재면 돼요</span>', 1800); await stick.to({ ...PROBE }, 300, ease.back); continue; }
    const [x, y, zz] = tip(it); await stick.to({ at: [x, y + 0.05, zz], rx: 0, ry: 0, rz: 0 }, 180); await stick.to({ at: [x, y - 0.06, zz] }, 200); sfx.tap(); const bad = it.temp > 5; for (let k = 0; k <= 12; k++) { show(`${((it.temp * k) / 12).toFixed(1)}℃`); await sleep(50); } (bad ? sfx.no : sfx.chirp)(); st.floatText(st.xy([x, y + 0.3, zz]).x, st.xy([x, y + 0.3, zz]).y, `${it.temp.toFixed(1)}℃`, bad ? '#c0392b' : '#2e7d4f'); state[it.key] = true; redraw(); zones[z].used = true; done.add(it.key); await sleep(900);
    await stick.to({ at: [x, y + 0.08, zz] }, 160); await stick.to({ ...PROBE }, 320, ease.io); show('--.-');
  } stick.lock();

  // ---------------------------------------------------------------- 2) 판단
  st.step(1); st.allow(); st.hint('돼지고기가 <em>12.4℃</em>예요. 기준은 <em>5℃ 이하</em>! 어떻게 할까요?'); await ask(st, task.choice, { who: '상황' }); await sleep(1400); say(st, '');

  // ---------------------------------------------------------------- 3) 도장
  st.step(2); st.allow('stamp'); st.hint('검수표 <em>판정</em> 칸에 도장을 찍어요. 기준에 맞으면 <em>합격</em>, 아니면 <em>반품</em>'); const rows = ['milk', 'pork'].map(k => ({ ...st.xy(onSheet(COL[3], ROW[k])), r: 46, k })); const want = { milk: 'ok', pork: 'back' }; st.guide('drag', stamps.back, rows[1]); st.zone('r0', rows[0].x, rows[0].y, 44, 22); st.zone('r1', rows[1].x, rows[1].y, 44, 22);
  await Promise.all(['ok', 'back'].map(async (kind) => {
    const p = stamps[kind]; const home = { at: STAMPS[kind], rx: 0, ry: 0, rz: 0 };
    for (;;) {
      const z = await st.drag(p, { zones: rows, right: rows.findIndex(q => want[q.k] === kind) }); st.stopGuide(); const row = rows[z].k;
      if (want[row] !== kind) { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${row === 'milk' ? '우유는 3.2℃라 기준(5℃ 이하)에 맞아요 → <b>합격</b>' : '돼지고기는 12.4℃라 기준을 넘었어요 → <b>반품</b>'}</span>`, 2200); await p.to(home, 300, ease.back); continue; }
      rows[z].used = true; const c = onSheet(COL[3], ROW[row]); await p.to({ at: [c[0], c[1] + 0.03, c[2]], rx: SHEET.a }, 130); await p.to({ at: c }, 90); sfx.thud(); state[`${row}Mark`] = true; redraw(); st.zone(`r${z}`); p.lock(); await sleep(160); await p.to({ at: [c[0], c[1] + 0.06, c[2]] }, 150); await p.to(home, 260, ease.io); return;
    }
  }));

  // ---------------------------------------------------------------- 4) 반품 카트
  st.step(3); const pork = goods[1].p; pork.unlock('pork'); st.scene.appendChild(pork.el); st.allow('pork'); st.hint('반품할 <em>돼지고기</em> 상자를 <em>반품 카트</em>에 실어요'); const to = [CART[0], CH, CART[2]]; const c = st.xy([to[0], to[1] + 0.06, to[2]]); st.zone('cart', c.x, c.y, 120, 60); st.guide('drag', st.xy([goods[1].at[0], Y + 0.08, goods[1].at[2]]), c);
  await st.drag(pork, { zones: [{ ...c, r: 160 }] }); st.stopGuide(); st.zone('cart'); pork.lock(); await pork.hop(to, 380, 0.1); sfx.thud(); st.floatText(c.x - 60, c.y - 190, '영양사 선생님께 반품 보고!'); sfx.great(); st.sparkle(c.x, c.y); await sleep(1100); void V;
  await st.result({ head: '식재료 검수 끝! 🌡', rows: [['우유', '3.2℃ → 합격'], ['돼지고기', '12.4℃ → 반품'], ['양파', '상온 채소 (온도 안 잼)'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
