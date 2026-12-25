// 새 옷에 가격표 달기 (사실적인 화면): 펼쳐 놓은 옷을 보고 가격 목록에서 알맞은 가격표를 고르기 → 옷 라벨에 대기 → 택 총으로 톡 달기. 세 벌을 한 벌씩 해요.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/shop-price.js';
import { score, shuffle } from '../kits/common.js';
import { P, S, PRICES, board, draw, fit, need, priceFace } from './lib/shop.js';
import { layOut } from './lib/flatwear.js';

const H = P.DESK.h; const MID = [-0.27, H + 0.001, 0.0];
/** What tells the garment from the others. */
const LOOK = { tee: '소매가 <em>짧아요</em>', shirt: '<em>깃</em>과 <em>단추</em>가 있어요', pants: '<em>다리</em>가 두 갈래예요' };
export const setup = { icon: '🏷️', sheet: '가격표 다는 순서', steps: STEPS, view: { eye: [0, 1.6, 0.72], look: [0, 0.87, 0.02], fov: 46, table: H, wall: -0.34, clear: true, room: [-1.0, 0.35, 1.0, 1.7], center: [0, 0.92, 0], ext: 1.0 } };

export async function run(task, st) {
  board(st, 0.6, 0.215, 900, (x, w, h) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, w, h); x.fillStyle = '#27324c'; x.fillRect(0, 0, w, h * 0.24); fit(x, '오늘 들어온 옷 가격', w / 2, h * 0.13, h * 0.16, 800, '#fff', w * 0.9); PRICES.forEach(([, n, p], i) => { const y = h * (0.39 + i * 0.23); fit(x, n, w * 0.06, y, h * 0.17, 700, '#26272c', w * 0.5, 'left'); fit(x, `${p.toLocaleString('ko-KR')}원`, w * 0.94, y, h * 0.19, 800, '#c5473c', w * 0.44, 'right'); }); }, { at: [0.44, H + 0.13, -0.29], rot: [-0.12, 0, 0], rough: 0.6 }); st.put(g => g.box(0.62, 0.014, 0.05, 0, 0, 0, S.oak, { bev: 0.004 }), [0.44, H, -0.28]);
  const order = shuffle(PRICES); const cards = order.map(([k, , p], i) => { const c = st.part({ geo: g => P.priceCard(g), at: [0.27 + i * 0.17, H + 0.0015, -0.045], rot: [-Math.PI / 2, 0, 0], obj: 'card', carry: { lift: 0.09, rx: -0.75 }, wall: 0.0, min: 96 }); priceFace(st, c.node, p); c.kind = k; return c.set({ s: 1.9 }); });
  const gun = st.part({ geo: g => P.tagGunFlat(g), at: [0.44, H, 0.2], rot: [0, 0.6, 0], obj: 'gun', min: 130, carry: { lift: 0.08 } }); let n = 0;
  const slide = (node, a, b, also) => anim(520, (t) => { node.position.x = a + (b - a) * t; also?.(node.position.x - MID[0]); });
  for (const [k, name] of shuffle(PRICES)) {
    st.step(0); const wear = layOut(st, k, MID); if (n) await slide(wear.node, MID[0] - 1.5, MID[0]); const L = wear.label.map((v, i) => v + MID[i]);
    // ---------------------------------------------------------------- 1) 고르기, 2) 라벨에 대기
    const me = cards.find(c => c.kind === k); const at = [L[0], L[1] + 0.009, L[2] + 0.056]; const z = st.xy([L[0], L[1], L[2] + 0.02]); const left = cards.filter(c => !c.done); st.allow('card'); st.hint(`이 옷은 <em>${name}</em>예요. ${LOOK[k]}. <em>${name}</em> 가격표를 골라 옷 라벨에 대요 ${need(n, 3)}`); st.zone('lab', z.x, z.y, 62, 48); st.guide('drag', n ? left[0] : me, z);
    const homes = left.map(c => ({ ...c.home(), r: 0 })); await new Promise((res) => { let over = false; left.forEach(async (c, q) => { for (;;) { await st.drag(c, { zones: [{ ...z, r: 120 }], cancel: () => over, right: c === me ? 0 : -1, slow: true }); if (over) return; if (c === me) { over = true; res(); return; } const p = PRICES.find(v => v[0] === c.kind); st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${p[2].toLocaleString('ko-KR')}원은 <b>${p[1]}</b> 가격이에요. 목록에서 <b>${name}</b>를 찾아봐요</span>`, 2400); await c.to(homes[q], 320); } }); });
    st.zone('lab'); st.stopGuide(); me.done = true; me.lock(); st.step(1); await me.to({ at, rx: -1.45, ry: 0.08, rz: 0, r: 0, s: 1.4 }, 220); sfx.tap();
    // ---------------------------------------------------------------- 3) 톡
    st.step(2); st.scene.appendChild(gun.el); st.allow('gun'); st.hint('<em>택 총</em>을 가져와 라벨에 대요. 바늘이 뾰족하니 <em>손이 닿지 않게</em> 조심! <small>놓으면 "톡" 하고 달려요</small>'); const home = { ...gun.home(), r: 0 }; const nz = st.xy(L); st.zone('gun', nz.x, nz.y, 54, 40); st.guide('drag', gun, nz); await st.drag(gun, { zones: [{ ...nz, r: 130 }] }); st.stopGuide(); st.zone('gun'); gun.lock();
    await gun.to({ at: [L[0] + 0.02, H + 0.03, L[2] + 0.15], rx: -0.5, ry: 0, rz: 0, r: 0 }, 220); await anim(120, (t) => { gun.node.position.z = L[2] + 0.15 - 0.012 * t; }); sfx.snap(); st.view.mesh(draw(g => g.tube([[0, 0, 0], [0.004, 0.01, 0.008], [0, 0.007, 0.019]], 0.0008, S.white, { seg: 6, steps: 6 })), { parent: wear.node, at: wear.label }); n += 1; const c = st.xy(at); st.floatText(c.x, c.y - 50, '톡!'); await sleep(260); await gun.to(home, 320); gun.unlock('gun'); await sleep(450);
    if (n < 3) { await slide(wear.node, MID[0], MID[0] - 1.5, (d) => { me.set({ at: [at[0] + d, at[1], at[2]] }); }); wear.node.visible = false; me.remove(); }
  }
  sfx.great(); await sleep(500);
  await st.result({ head: '가격표를 모두 달았어요! 🏷️', rows: [...PRICES.map(([, a, p]) => [a, `${p.toLocaleString('ko-KR')}원`]), ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
