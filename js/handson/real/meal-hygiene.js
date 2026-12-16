// 위생 준비 (사실적인 화면): 시계·반지 빼기 → 위생복·위생모 → 비누로 30초 손 씻고 물 잠그기 → 소독 → 장갑. 순서와 점수는 ../kits/meal-hygiene.js와 같아요.
import { draw as drawn } from './stage3.js';
import { sfx, sleep, anim, lerp, ease } from '../stage.js';
import { STEPS } from '../kits/meal-hygiene.js';
import { rub, score } from '../kits/common.js';
import { WASH, M, gown, washLever } from '../../world/real/meal-props.js';
import { T, STAND, clothesStand, valuables, watch, ring, myHand, capItem, gloveBox, timerBody } from '../../world/real/meal-tools.js';
import { seeded } from '../../world/real/geo.js';
import { pillow } from '../../world/real/cafe-props.js';
import { FONT, HALF, board, film, reflection, suds, tapWater } from './lib/meal.js';

const R = [0.94, 0, 0.64]; const at = p => p.map((v, i) => v + R[i]); // the clothes stand
const HANDS = [[0.2, 1.16, 1.04], [0.42, 1.16, 1.04]]; const BOWL = [0, 0.9, 0.1]; const BOX = [0.68, 1.0, -0.13]; const GLASS = [-0.345, 0.285, 1.315, 1.905];
const DRESS = { table: 1, wall: 0.4, eye: [0.3, 1.5, 1.95], look: [0.32, 1.42, 0], fov: 46 }; const SINK = { table: 0.86, wall: 0.1, eye: [0.06, 1.5, 0.68], look: [0.06, 1.0, 0.0], fov: 58 };
export const setup = { icon: '🧼', sheet: '위생 준비 순서', steps: STEPS, view: { eye: [0.46, 1.62, 1.62], look: [0.5, 1.12, 0.84], fov: 48, table: 1, wall: 0.8, clear: true, room: [-0.5, 0.5, 0.75, 1.9], center: [0.35, 0.95, 0.45], ext: 1.25 } };

export async function run(task, st) {
  const V = st.view; st.put(clothesStand, R); st.put(valuables, at(STAND.tray)); st.put(g => { g.box(0.3, 0.012, 0.16, 0, -0.012, 0, M.steel, { bev: 0.003 }); for (const a of [-1, 1]) g.box(0.012, 0.09, 0.12, a * 0.11, -0.1, -0.02, M.tube, { bev: 0.002 }); }, BOX);
  board(st, 0.2, 0.05, 400, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d4f8f'; x.font = FONT(h * 0.62, 800); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('개인 사물함', w / 2, h * 0.54); }, { at: at([STAND.tray[0], STAND.tray[1] + 0.036, STAND.tray[2] + 0.1042]) });
  const self = (o) => { const m = reflection(st, { gown: false, cap: false, ...o }, GLASS, WASH.mirror ? -0.232 : 0); return m; }; const looks = { plain: self({}), gown: self({ gown: true }), cap: self({ cap: true }), both: self({ gown: true, cap: true }) }; const look = (k) => { for (const [n, m] of Object.entries(looks)) m.visible = n === k; }; look('plain');

  // ---------------------------------------------------------------- 1) 시계·반지
  const sweater = { ...T.gown, c: [0.04, 0.08, 0.14] }; const mine = [-1, 1].map((s, i) => st.put(g => myHand(g, s, T.skin, sweater), HANDS[i], [0.12, s * -0.12, 0]));
  const jewels = [{ geo: watch, at: [HANDS[0][0], HANDS[0][1] - 0.001, HANDS[0][2] + 0.01], rot: [0.12, 0.12, 0], to: [-0.06, 0.04, 0.0], lay: [0, 0.5, 0] }, { geo: ring, at: [HANDS[1][0] + 0.0142, HANDS[1][1] + 0.0125, HANDS[1][2] - 0.103], rot: [0.12, -0.12, 0], to: [0.07, 0.022, 0.02], lay: [HALF, 0, 0] }].map(j => ({ ...j, p: st.part({ geo: j.geo, at: j.at, rot: j.rot, obj: 'jewel', min: 90 }) }));
  st.step(0); st.allow('jewel'); st.hint('<em>시계</em>와 <em>반지</em>를 눌러 빼서 사물함에 넣어요 <small>틈에 세균이 숨어요</small>'); st.guide('tap', jewels[0].p);
  await Promise.all(jewels.map(async ({ p, to, lay }) => { await st.tap(p.el); st.stopGuide(); p.lock(); const [x, y, z] = at(STAND.tray); await p.to({ at: [p.p[0], p.p[1] + 0.05, p.p[2] - 0.1] }, 220); await p.hop([x + to[0], y + to[1], z + to[2]], 520, 0.14, { rx: lay[0], ry: lay[1], rz: lay[2] }); sfx.clink(); })); await sleep(300);

  // ---------------------------------------------------------------- 2) 위생복·위생모 (거울 속 나에게)
  mine.forEach((m) => { m.visible = false; }); st.step(1); const wear = new Set();
  const items = [{ k: 'gown', geo: g => gown(g, T.gown), at: at(STAND.gown), to: [-0.03, 1.42, -0.1], zone: [120, 130], box: null, rise: -0.28 }, { k: 'cap', geo: capItem, at: at(STAND.cap), to: [-0.03, 1.72, -0.1], zone: [80, 60], rise: 0.04 }].map(o => ({ ...o, p: st.part({ geo: o.geo, at: o.at, obj: o.k, wall: 0.45, carry: { lift: 0 }, min: 120 }) }));
  await st.aim(DRESS, 800); st.allow('gown', 'cap'); st.hint('걸이에 있는 <em>위생복</em>과 <em>위생모</em>를 끌어다 <em>거울 속 나</em>에게 입혀요'); const mid = st.xy([-0.03, 1.6, -0.23]); st.zone('me', mid.x, mid.y, 135, 150); st.guide('drag', st.xy([items[0].at[0], 1.35, items[0].at[2]]), mid);
  await Promise.all(items.map(async (o) => {
    await st.drag(o.p, { zones: [{ ...mid, r: 190 }], anchor: () => st.xy([o.p.p[0], o.p.p[1] + o.rise, o.p.p[2]]) }); st.stopGuide(); o.p.lock(); await o.p.to({ at: [-0.03, o.k === 'gown' ? 1.62 : 1.72, -0.12], s: 0.5 }, 260); o.p.remove(); wear.add(o.k); look(wear.size > 1 ? 'both' : o.k); sfx.snap();
  })); st.zone('me'); sfx.ok(); await sleep(600);

  // ---------------------------------------------------------------- 3) 손 씻기
  const hands = st.part({ at: [...BOWL], rot: [0.16, 0, 0], obj: 'hands', hit: true, box: [-0.15, -0.05, -0.2, 0.15, 0.06, 0.08] }); hands.path = () => [...BOWL]; const bare = []; const gloved = []; const side = [-1, 1].map((s) => { const g = V.group(hands.node); g.position.x = s * 0.058; bare.push(V.mesh(drawn(q => myHand(q, s)), { parent: g })); gloved.push(V.mesh(drawn(q => myHand(q, s, T.nitrile, T.gown, 1.1)), { parent: g })); return g; }); gloved.forEach((m) => { m.visible = false; });
  const lather = side.map((g, k) => { const r = seeded(21 + k); return suds(st, g, 95, () => { const z = 0.015 - r() * 0.18; const w = z < -0.1 ? 0.038 : 0.042; const a = (r() * 2 - 1) * 1.75; return [Math.sin(a) * w, 0.002 + Math.cos(a) * 0.022, z, 0.009 + r() ** 2 * 0.02]; }); }); const foam = { set: k => lather.forEach(l => l.set(k)) };
  const lever = st.part({ geo: washLever, at: [WASH.lever[0], WASH.lever[1] + 0.024, WASH.lever[2]], obj: 'tap', min: 110 }); const water = tapWater(st, WASH.tap); const button = k => st.press([[-0.07, -0.08], [0.07, -0.08], [0.07, 0.15], [-0.07, 0.15]].map(([x, y]) => [WASH[k][0] + x, WASH[k][1] + y, -0.13]), k === 'soap' ? 'soap' : 'san', { min: 100 }); const soap = button('soap'); const san = button('sanit');
  const clock = V.group(); clock.position.set(-0.36, 0.885, -0.2); clock.rotation.x = -0.25; V.mesh(drawn(timerBody), { parent: clock }); const face = board(st, 0.166, 0.058, 420, (x, w, h, s = 0) => { x.fillStyle = '#10201a'; x.fillRect(0, 0, w, h); x.fillStyle = s >= 30 ? '#7cf0a0' : '#ffd58a'; x.font = FONT(h * 0.72, 800); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(`${s}초`, w / 2, h * 0.54); }, { parent: clock, at: [0, 0.0425, 0.0162], rough: 0.2 }); clock.visible = false;
  const nit = st.part({ geo: g => { for (const s of [-1, 1]) g.at(s * 0.03, 0.006 * s, 0.06, () => myHand(g, s, T.nitrile, null, 0.95), s * 0.2); }, at: [BOX[0], BOX[1] + 0.135, BOX[2] + 0.03], rot: [0.35, 0, 0], obj: 'glove', wall: 0.0, carry: { lift: 0.08 } }); nit.hide(); st.put(gloveBox, BOX);
  hands.node.visible = true; st.step(2); await st.aim(SINK, 900);
  // the student opens and closes the tap; the sound belongs to the water and stops with it
  let flow = null; const faucet = async (on, msg) => { st.allow('tap'); st.hint(msg); st.guide('tap', lever); await st.tap(lever.el); st.stopGuide(); st.allow(); if (on) { flow = sfx.pour(); water.on(BOWL[1] + 0.02); } else { flow?.stop(); flow = null; water.off(); } await lever.to({ rz: on ? 0.32 : 0, ry: on ? -0.5 : 0 }, 180); };
  await faucet(true, '손을 씻어요. 먼저 <em>수도 손잡이</em>를 눌러 물을 틀어요'); await turnHands(side, 1100);
  await faucet(false, '손을 적셨어요. <em>수도 손잡이</em>를 다시 눌러 물을 <em>잠가요</em> <small>비누칠할 때는 물을 아껴요</small>'); await sleep(250);
  st.allow('soap'); st.hint('<em>비누</em>를 눌러 손에 묻혀요'); st.guide('tap', soap); await st.tap(soap.el); st.stopGuide(); st.allow(); sfx.pump(220); const blob = film(st, g => pillow(g, 0.018, 0.018, 0.018, 0, 0, 0, T.foam, { e: 1, nu: 12, nv: 8 }), 0.95); await anim(420, (t) => { blob.position.set(lerp(WASH.soap[0], 0.06, t), lerp(WASH.soap[1] - 0.08, BOWL[1] + 0.03, t) + Math.sin(t * 3.14) * 0.05, lerp(-0.16, BOWL[2] - 0.06, t)); }); blob.visible = false; foam.set(0.25);
  st.allow('hands'); clock.visible = true; face.redraw(0); st.hint('손을 <em>문질러</em> 거품을 내요. 손바닥, 손등, 손가락 사이까지 <em>30초 이상</em>! <small>시계가 빨리 흘러가요</small>'); const c = st.xy([BOWL[0], BOWL[1], BOWL[2] - 0.06]); st.zone('rub', c.x, c.y, 170, 100); st.guide('tap', c); let was = -1;
  await rub(st, hands, { at: () => c, r: 260, need: 1500, progress: (k) => { hands.set({ r: 0 }); const s = Math.round(k * 30); if (s !== was) face.redraw(was = s); foam.set(0.25 + k * 0.75); const a = Math.sin(k * 62); side[0].position.set(-0.058 + 0.026 + a * 0.012, 0.016, a * 0.04); side[1].position.set(0.058 - 0.026 - a * 0.012, -0.012, -a * 0.04); side[0].rotation.y = -0.3 - a * 0.12; side[1].rotation.y = 0.3 + a * 0.12; } });
  st.zone('rub'); st.stopGuide(); await apart(side);
  await faucet(true, '30초 넘게 씻었어요! <em>수도 손잡이</em>를 눌러 거품을 헹궈요'); await Promise.all([anim(1300, t => foam.set(1 - t)), turnHands(side, 1300)]); clock.visible = false;
  await faucet(false, '깨끗해졌어요! <em>수도 손잡이</em>를 다시 눌러 물을 꼭 <em>잠가요</em>'); sfx.ok(); st.floatText(lever.x, lever.y - 60, '물을 잠갔어요!'); lever.lock(); await sleep(500);

  // ---------------------------------------------------------------- 4) 소독
  st.step(3); st.allow('san'); st.hint('<em>손 소독제</em>를 눌러 손을 소독해요'); st.guide('tap', san); await st.tap(san.el); st.stopGuide(); st.allow(); sfx.steam(350);
  const mist = film(st, g => { for (let i = 0; i < 26; i++) { const a = i * 2.4; const q = Math.sqrt(i / 26) * 0.07; pillow(g, 0.007, 0.007, 0.007, Math.cos(a) * q, Math.sin(a) * q * 0.5, Math.sin(a) * q, T.water, { e: 1, nu: 8, nv: 6 }); } }, 0.8); await anim(420, (t) => { mist.position.set(lerp(WASH.sanit[0], 0, t), lerp(WASH.sanit[1] - 0.07, BOWL[1] + 0.03, t), lerp(-0.15, BOWL[2] - 0.06, t)); mist.scale.setScalar(0.3 + t); }); mist.visible = false; for (const s of [-1, 1]) st.sparkle(c.x + s * 70, c.y); await turnHands(side, 700);

  // ---------------------------------------------------------------- 5) 장갑
  st.step(4); nit.hide(false); st.allow('glove'); st.hint('<em>위생 장갑</em>을 끌어다 손에 껴요'); st.zone('hands', c.x, c.y, 150, 90); st.guide('drag', nit, c); await st.drag(nit, { zones: [{ ...c, r: 170 }] }); st.stopGuide(); st.zone('hands'); nit.lock(); await nit.to({ at: [0, BOWL[1] + 0.04, BOWL[2]] }, 200); nit.remove(); bare.forEach((m) => { m.visible = false; }); gloved.forEach((m) => { m.visible = true; }); sfx.snap(); await turnHands(side, 700);
  sfx.great(); st.sparkle(c.x, c.y); st.floatText(c.x, c.y - 170, '위생 준비 끝!'); await sleep(900);
  await st.result({ head: '위생 준비 끝! 🧼', rows: [['뺀 것', '시계, 반지'], ['입은 것', '위생복, 위생모, 위생 장갑'], ['손 씻기', '비누로 30초 + 물 잠그기 + 소독'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
/** both hands turn over once under the water */
const turnHands = (side, ms) => anim(ms, (_, t) => { const a = Math.sin(t * Math.PI); side.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.z = a * s * 1.5; g.position.set(s * (0.058 - a * 0.014), a * 0.012, Math.sin(t * 12) * 0.012); g.rotation.y = 0; }); });
const apart = side => Promise.all(side.map((g, i) => { const p = g.position.clone(); const r = g.rotation.y; const s = i ? 1 : -1; return anim(250, (t) => { g.position.set(lerp(p.x, s * 0.058, t), lerp(p.y, 0, t), lerp(p.z, 0, t)); g.rotation.y = r * (1 - t); }, ease.io); }));
