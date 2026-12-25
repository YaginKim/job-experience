// 냉장·냉동 나누어 넣기 (사실적인 화면): 유리문 열기 → 음료는 냉장, 얼린 것은 냉동 → 문을 꼭 닫기.
import { sfx, sleep } from '../stage.js';
import { STEPS } from '../kits/conv-cold.js';
import { score, shuffle } from '../kits/common.js';
import { P, D, draw, goodPart, nameOf, need, note, paw, pull, sort, workTable } from './lib/store.js';
import { puff } from './lib/cafe.js';

const C = P.COOL; const TH = 0.84; const TZ = 1.46; const OPEN = 1.45; const BAY = [1, 2]; const COLD = ['d4', 'd1', 'k1']; const KEYS = ['d4', 'i1', 'd1', 'i3', 'k1', 'i4'];
export const setup = { icon: '🧊', sheet: '냉장·냉동 나누는 순서', steps: STEPS, view: { eye: [0.3, 1.82, 2.28], look: [0.3, 0.98, 0.62], fov: 66, table: TH, wall: 0.55, clear: true, room: [-1.2, 0.5, 1.9, 3.4], center: [0.4, 1.0, 0.8], ext: 1.7 } };

export async function run(task, st) {
  const V = st.view; st.put((g) => { C.x.forEach((x, i) => g.at(x, 0, 0, () => P.bayGoods(g, (i === 2 ? P.FROZEN : P.DRINKS.map((l, k) => P.DRINKS[(k + i * 2) % 5])).map((l, k) => (i && k === 2 ? null : l)), i + 2))); g.at(...P.doorAt(0), () => P.coolDoor(g)); }); const doors = BAY.map((b) => { const d = V.group(); d.position.set(...P.doorAt(b)); V.mesh(draw(P.coolDoor), { parent: d }); const m = V.mesh(P.coolPane(), { parent: d, alpha: 0.2 }); m.renderOrder = 12; return d; });
  st.put(workTable(1.7, 0.42, TH), [0.35, 0, TZ]); note(st, 0.42, 0.15, [['냉장', 0.5, '#fff'], ['차갑게', 0.34, '#fff']], { back: '#2f6fb8', at: [C.x[1] - 0.02, 1.9, C.front + 0.07] }); note(st, 0.42, 0.15, [['냉동', 0.5, '#fff'], ['꽁꽁 얼려요', 0.34, '#fff']], { back: '#5aa9d6', at: [C.x[2], 1.9, C.front + 0.07] });
  const hand = paw(st, 1, D.black); const w = C.door - 0.02; const way = (b, k) => { const [x, , z] = P.doorAt(b); const a = k * OPEN; return [x + w * Math.cos(a), 1.0, z + 0.05 + w * Math.sin(a)]; };
  // ---------------------------------------------------------------- 1) 열기
  st.step(0); for (const [i, b] of BAY.entries()) { await pull(st, { from: way(b, 0), to: way(b, 1), way: k => way(b, k), hand, obj: 'handle', min: 120, zone: [60, 60], hint: `손잡이를 잡고 <em>${i ? '냉동' : '냉장'}고 문</em>을 열어요 ${need(i, 2)}<small>오래 열어 두면 물건이 녹아요</small>`, step: (k) => { doors[i].rotation.y = -k * OPEN; } }); puff(st, [C.x[b], 1.0, C.front + 0.1], 6, { size: 1.6, up: -30, spread: 240 }); }
  // ---------------------------------------------------------------- 2) 나누기
  st.step(1); const items = shuffle(KEYS).map((k, i) => goodPart(st, k, [-0.32 + i * 0.27, TH + 0.001, TZ + 0.02], { min: 120, wall: 0.7, floor: TH, carry: { lift: 0.05 } })); const count = [0, 0]; const zones = [{ at: [C.x[1], 1.25, C.front], r: 175, zone: [125, 150] }, { at: [C.x[2], 1.25, C.front], r: 175, zone: [125, 150] }]; zones.forEach((z, i) => { const q = st.xy(z.at); st.zone(`c${i}`, q.x, q.y, ...z.zone); }); let n = 0; const say = () => st.hint(`<em>차갑게 마시는 것</em>은 냉장, <em>얼려 두는 것</em>은 냉동에 넣어요 ${need(n, 6)}`); say(); st.allow('good');
  await Promise.all(items.map(async (p) => { const right = COLD.includes(p.key) ? 0 : 1; await sort(st, p, zones, right, () => (right ? `<b>${nameOf(p.key)}</b>${p.key === 'i4' || p.key === 'i1' ? '은' : '는'} 냉장고에 두면 <b>녹아요</b>. 냉동에 넣어요` : `<b>${nameOf(p.key)}</b>${p.key === 'd1' ? '은' : '는'} 얼면 <b>병이 부풀어 터질 수</b> 있어요. 냉장에 넣어요`), { show: false }); const c = count[right]++; await p.to({ at: [C.x[right + 1] - 0.2 + c * 0.2, C.y[2] + 0.002, C.front - 0.02], rx: 0, ry: 0, rz: 0, r: 0 }, 320); sfx.clink(); n += 1; say(); })); zones.forEach((_, i) => st.zone(`c${i}`)); sfx.ok(); await sleep(300);
  // ---------------------------------------------------------------- 3) 닫기
  st.step(2); for (const [i, b] of [...BAY.entries()].reverse()) await pull(st, { from: way(b, 1), to: way(b, 0), way: k => way(b, 1 - k), hand, obj: 'handle', min: 120, zone: [60, 60], sound: 'thud', hint: `차가운 공기가 새지 않게 <em>${i ? '냉동' : '냉장'}고 문</em>을 꼭 닫아요 ${need(1 - i, 2)}`, step: (k) => { doors[i].rotation.y = -(1 - k) * OPEN; } }); sfx.great(); await sleep(500);
  await st.result({ head: '차가운 곳에 잘 나눠 넣었어요! 🧊', rows: [['냉장', COLD.map(nameOf).join(', ')], ['냉동', ['i1', 'i3', 'i4'].map(nameOf).join(', ')], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
