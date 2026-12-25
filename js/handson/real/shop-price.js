// 새 옷에 가격표 달기 (사실적인 화면): 가격 목록을 보고 옷 종류에 맞는 가격표를 고르기 → 옷 라벨에 대기 → 택 총으로 톡 달기. 세 벌을 해요.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/shop-price.js';
import { score, shuffle } from '../kits/common.js';
import { P, S, PRICES, board, draw, fit, need, priceFace, sort } from './lib/shop.js';

const H = P.DESK.h; const AT = [-0.42, 0, 0.42].map(x => [x, H + 0.001, -0.02]); const LABEL = [0.085, 0.045, 0.1];
export const setup = { icon: '🏷️', sheet: '가격표 다는 순서', steps: STEPS, view: { eye: [0, 1.55, 0.86], look: [0, 0.9, 0.02], fov: 50, table: H, wall: -0.34, clear: true, room: [-1.0, 0.35, 1.0, 1.7], center: [0, 0.92, 0], ext: 1.0 } };

export async function run(task, st) {
  const cloth = { tee: g => P.folded(g, 'pink', { w: 0.28, d: 0.33, h: 0.03, top: true, art: 'g3', fine: true }), shirt: (g) => { P.folded(g, 'bluestripe', { w: 0.28, d: 0.36, h: 0.036, fine: true }); const c = P.S.cream; for (const s of [-1, 1]) g.at(s * 0.036, 0.038, -0.128, () => g.box(0.07, 0.008, 0.036, 0, 0, 0, c, { bev: 0.003 }), s * 0.62); g.box(0.022, 0.0016, 0.28, 0, 0.0362, 0.03, c, { bev: 0 }); for (let i = 0; i < 5; i++) g.cyl(0.0052, 0.0022, 0, 0.0374, -0.08 + i * 0.055, S.tag, { seg: 14 }); }, pants: (g) => { P.folded(g, 'denim', { w: 0.24, d: 0.36, h: 0.042, fine: true }); g.box(0.236, 0.008, 0.036, 0, 0.04, -0.158, P.S.felt, { bev: 0.003 }); g.cyl(0.008, 0.003, 0, 0.048, -0.158, S.rail, { seg: 18 }); } };
  const list = shuffle(PRICES); list.forEach(([k], i) => { st.put(cloth[k], AT[i]); st.put(g => P.careLabel(g), [AT[i][0] + LABEL[0], H + LABEL[1], AT[i][2] + LABEL[2]], [-1.35, 0, 0]); });
  board(st, 0.62, 0.2, 900, (x, w, h) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, w, h); x.fillStyle = '#27324c'; x.fillRect(0, 0, w, h * 0.24); fit(x, '오늘 들어온 옷 가격', w / 2, h * 0.13, h * 0.16, 800, '#fff', w * 0.9); PRICES.forEach(([, n, p], i) => { const y = h * (0.39 + i * 0.23); fit(x, n, w * 0.06, y, h * 0.17, 700, '#26272c', w * 0.5, 'left'); fit(x, `${p.toLocaleString('ko-KR')}원`, w * 0.94, y, h * 0.19, 800, '#c5473c', w * 0.44, 'right'); }); }, { at: [0, H + 0.125, -0.3], rot: [-0.12, 0, 0], rough: 0.6 }); st.put(g => g.box(0.66, 0.014, 0.05, 0, 0, 0, S.oak, { bev: 0.004 }), [0, H, -0.29]);
  const order = shuffle(PRICES); const cards = order.map(([k, , p], i) => { const c = st.part({ geo: g => P.priceCard(g), at: [-0.2 + i * 0.2, H + 0.0015, 0.265], rot: [-Math.PI / 2, 0, 0], obj: 'card', carry: { lift: 0.09, rx: -0.75 }, wall: 0.0, min: 96 }); priceFace(st, c.node, p); c.kind = k; return c.set({ s: 1.3 }); });
  const gun = st.part({ geo: g => P.tagGunFlat(g), at: [0.62, H, 0.2], rot: [0, 0.6, 0], obj: 'gun', min: 130, carry: { lift: 0.08 } }); let n = 0;
  for (const [i, [k, name]] of list.entries()) {
    // ---------------------------------------------------------------- 1) 고르기, 2) 라벨에 대기
    st.step(0); const me = cards.find(c => c.kind === k); const at = [AT[i][0] + LABEL[0], H + LABEL[1] + 0.012, AT[i][2] + LABEL[2] + 0.05]; const z = st.xy(at); const left = cards.filter(c => !c.done); st.allow('card'); st.hint(`이 옷은 <em>${name}</em>예요. 가격 목록을 보고 <em>알맞은 가격표</em>를 옷 라벨에 대요 ${need(n, 3)}`.replace('티셔츠</em>예요', '티셔츠</em>예요').replace('바지</em>예요', '바지</em>예요')); st.zone('lab', z.x, z.y, 62, 48); st.guide('drag', n ? left[0] : me, z);
    const homes = left.map(c => ({ ...c.home(), r: 0 })); await new Promise((res) => { let over = false; left.forEach(async (c, q) => { for (;;) { await st.drag(c, { zones: [{ ...z, r: 120 }], cancel: () => over, right: c === me ? 0 : -1, slow: true }); if (over) return; if (c === me) { over = true; res(); return; } const p = PRICES.find(v => v[0] === c.kind); st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${p[2].toLocaleString('ko-KR')}원은 <b>${p[1]}</b> 가격이에요. 목록에서 <b>${name}</b>${name.endsWith('지') ? '를' : name === '셔츠' ? '를' : '를'} 찾아봐요</span>`, 2400); await c.to(homes[q], 320); } }); });
    st.zone('lab'); st.stopGuide(); me.done = true; me.lock(); st.step(1); await me.to({ at, rx: -1.25, ry: 0.12, rz: 0, r: 0 }, 220); sfx.tap();
    // ---------------------------------------------------------------- 3) 톡
    st.step(2); st.scene.appendChild(gun.el); st.allow('gun'); st.hint('<em>택 총</em>을 가져와 라벨에 대요. 바늘이 뾰족하니 <em>손이 닿지 않게</em> 조심! <small>놓으면 "톡" 하고 달려요</small>'); const home = { ...gun.home(), r: 0 }; const nz = st.xy([at[0], at[1] + 0.02, at[2] - 0.05]); st.zone('gun', nz.x, nz.y, 54, 40); st.guide('drag', gun, nz); await st.drag(gun, { zones: [{ ...nz, r: 130 }] }); st.stopGuide(); st.zone('gun'); gun.lock();
    await gun.to({ at: [at[0] + 0.02, H + 0.03, at[2] + 0.1], rx: -0.5, ry: 0, rz: 0, r: 0 }, 220); await anim(120, (t) => { gun.node.position.z = at[2] + 0.1 - 0.012 * t; }); sfx.snap(); st.put(draw(g => g.tube([[0, 0, 0], [0.004, 0.012, 0.014], [0, 0.004, 0.03]], 0.0007, S.white, { seg: 5, steps: 5 })), [at[0], at[1] - 0.004, at[2] - 0.045]); n += 1; const c = st.xy(at); st.floatText(c.x, c.y - 50, '톡!'); await sleep(260); await gun.to(home, 320); gun.unlock('gun');
  }
  sfx.great(); await sleep(500); void sort;
  await st.result({ head: '가격표를 모두 달았어요! 🏷️', rows: [...PRICES.map(([, a, p]) => [a, `${p.toLocaleString('ko-KR')}원`]), ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
