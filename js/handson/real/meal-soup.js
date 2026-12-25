// 국 끓이기 (사실적인 화면): 방열 장갑 → 큰 주걱으로 국솥을 3바퀴 젓기(멈추면 눌어붙어요) → 넘치려 하면 불 줄이기. 순서와 점수는 ../kits/meal-soup.js와 같아요.
import { sfx, sleep, clamp, anim, lerp } from '../stage.js';
import { STEPS } from '../kits/meal-soup.js';
import { score } from '../kits/common.js';
import { KETTLE, M, kettleR, knob } from '../../world/real/meal-props.js';
import { seeded } from '../../world/real/geo.js';
import { T, grip, mitt, myHand, shovel } from '../../world/real/meal-tools.js';
import { disc } from '../../world/real/cafe-tools.js';
import { follow, puff } from './lib/cafe.js';
import { FONT, HALF, arm, board, suds, draw } from './lib/meal.js';

const TURNS = 3; const L = KETTLE.level; const HANDS = [0, 1.0, 0.66]; const MITTS = [0.6, 1.005, 0.06]; const STAND = { at: [-0.68, 0.17, 0.44], rx: -0.12, ry: 0, rz: 0.05 }; const K = KETTLE.knob; const LEAN = 0.52; const END = [0.36, L + 0.56, 0.4];
export const setup = { icon: '🍲', sheet: '국 끓이기 순서', steps: STEPS, view: { eye: [0.02, 1.86, 1.42], look: [0.02, 0.83, 0.18], fov: 51, table: 0.97, wall: 0.3, clear: true, room: [-0.8, 0.45, 0.8, 2.0], center: [0, 0.9, 0.1], ext: 1.15 } };

export async function run(task, st) {
  const V = st.view;
  // the soup: a surface that turns while it is stirred, with tofu, radish and spring onion in it
  const soup = V.group(); soup.position.y = L; const top = V.mesh(draw(g => disc(g, M.soup)), { parent: soup }); const size = (y) => { soup.position.y = y; const r = kettleR(y) - 0.002; top.scale.set(r, 1, r); }; size(L); const bits = V.mesh(draw((g) => { const r = seeded(9); for (let i = 0; i < 46; i++) { const t = r() * 6.28; const q = Math.sqrt(r()) * 0.36; g.at(Math.cos(t) * q, -0.006, Math.sin(t) * q, () => (i % 3 === 0 ? g.lathe([[0, 0.005], [0.013, 0.005], [0.013, 0.01], [0.007, 0.01]], 0, 0, 0, T.leaf, { seg: 12 }) : g.box(0.03, 0.013, i % 3 === 1 ? 0.028 : 0.02, 0, 0, 0, i % 3 === 1 ? T.tofu : T.orange, { bev: 0.003 })), r() * 3, (r() - 0.5) * 0.2); } }), { parent: soup });
  const rf = seeded(31); const froth = suds(st, soup, 190, () => { const a = rf() * 6.28; const q = 0.425 * Math.sqrt(1 - 0.75 * rf() ** 1.6); return [Math.cos(a) * q, 0.002, Math.sin(a) * q, 0.01 + 0.03 * rf() ** 2]; }); let boil = 0.7; let next = 0; V.onTick((dt, t) => { bits.position.y = Math.sin(t * 0.004) * 0.002; if (t > next) { next = t + 900 / (0.4 + boil); puff(st, [(Math.random() - 0.5) * 0.5, L + 0.1, (Math.random() - 0.5) * 0.3], 2, { size: 1.1, up: 150, spread: 60 }); } });
  // a small screen on the housing tells how it is going
  V.mesh(draw(g => { g.cyl(0.012, 0.16, 0, 0.97, 0, M.tube, { seg: 12 }); g.box(0.38, 0.2, 0.014, 0, 1.12, -0.014, M.steelDk, { bev: 0.004 }); }), { at: [0.6, 0, -0.12], rot: [0, -0.25, 0] }); const screen = board(st, 0.36, 0.18, 720, (x, w, h, n = 0, burn = 0.25) => { x.fillStyle = '#14212b'; x.fillRect(0, 0, w, h); x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = FONT(h * 0.24, 800); x.fillStyle = '#fff'; x.fillText('젓기', w * 0.06, h * 0.27); x.textAlign = 'right'; x.fillStyle = '#7cd0ff'; x.fillText(`${n} / ${TURNS}바퀴`, w * 0.94, h * 0.27); x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = FONT(h * 0.18, 700); x.fillText('눌어붙음', w * 0.06, h * 0.62); x.fillStyle = '#34444f'; x.fillRect(w * 0.06, h * 0.76, w * 0.88, h * 0.13); x.fillStyle = burn > 0.7 ? '#ff5a4a' : burn > 0.4 ? '#ffb545' : '#4fd08a'; x.fillRect(w * 0.06, h * 0.76, w * 0.88 * Math.max(0.04, burn), h * 0.13); }, { at: [0.602, 1.22, -0.1235], rot: [0, -0.25, 0], rough: 0.25 });
  let shown = ''; const tell = (n, b) => { const k = `${n}|${Math.round(b * 40)}`; if (k !== shown) { shown = k; screen.redraw(n, b); } };
  board(st, 0.12, 0.03, 420, (x, w, h) => { x.fillStyle = '#23292e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = FONT(h * 0.7, 800); x.textBaseline = 'middle'; x.textAlign = 'center'; ['약', '중', '강'].forEach((t, i) => x.fillText(t, w * (0.16 + i * 0.34), h * 0.54)); }, { at: [K[0], K[1] + 0.056, 0.2592] }); const dial = st.part({ geo: g => knob(g, 0, 0, 0, M.red, 0.03), at: [K[0], K[1], 0.259], rot: [0, 0, -0.95], obj: 'knob', min: 120 });

  const paddle = st.part({ geo: shovel, at: STAND.at, rot: [STAND.rx, 0, STAND.rz], obj: 'ladle', min: 100 }); const hands = [-1, 1].map(s => st.put(g => myHand(g, s), [s * 0.15, HANDS[1], HANDS[2]], [0.3, -s * 0.14, 0]));
  const gl = st.part({ geo: g => { for (const s of [-1, 1]) g.at(s * 0.062, 0, 0, () => mitt(g, s), -s * 0.08); }, at: MITTS, obj: 'glove', wall: 0.5, carry: { lift: 0.1 }, min: 110 });

  // ---------------------------------------------------------------- 1) 장갑
  st.step(0); st.allow('glove'); st.hint('국솥은 아주 뜨거워요. 먼저 <em>방열 장갑</em>을 손에 껴요'); const h = st.xy([0, HANDS[1], HANDS[2] - 0.08]); st.zone('hands', h.x, h.y, 190, 80); st.guide('drag', gl, h); await st.drag(gl, { zones: [{ ...h, r: 190 }] }); st.stopGuide(); st.zone('hands'); gl.lock(); await gl.to({ at: [0, HANDS[1] + 0.03, HANDS[2] - 0.02], rx: 0.3 }, 200); gl.remove(); sfx.snap();
  hands.forEach((m) => { m.visible = false; }); const worn = [-1, 1].map(s => st.put(g => mitt(g, s, T.gown), [s * 0.15, HANDS[1], HANDS[2]], [0.3, -s * 0.14, 0])); const fists = [-1, 1].map(s => arm(st, g => grip(g, s, T.mitt, T.gown, { f: 1.3, cuff: T.mittDk }), [0.16 + s * 0.4, 1.16, 1.5], [0, 0.02, 0.058])); let held = false; const at = st.v3.clone();
  const hold = (on) => { held = on; worn.forEach((m) => { m.visible = !on; }); if (!on) fists.forEach((m) => { m.visible = false; }); }; V.onTick(() => { if (held) fists.forEach((m, i) => { const h = i ? 0.68 : 0.47; at.set(0, h * Math.cos(LEAN), h * Math.sin(LEAN)); paddle.node.updateMatrix(); at.applyMatrix4(paddle.node.matrix); m.reach([at.x, at.y, at.z]); }); });
  /** The end of the handle stays in front of the cook while the blade goes round. */
  const pose = (x, y, z) => { const dx = END[0] - x; const dy = END[1] - y; const dz = END[2] - z; return { at: [x, y, z], rx: Math.atan2(Math.hypot(dx, dz), dy) - LEAN, ry: Math.atan2(dx, dz), rz: 0 }; };

  // ---------------------------------------------------------------- 2) 젓기
  st.step(1); st.allow('ladle'); st.hint('<em>주걱</em>을 국솥에 넣고 <em>빙글빙글 원을 그리며</em> 저어요. 멈추면 바닥에 눌어붙어요!'); const c = st.xy([0, L, 0]); st.guide('drag', st.xy([STAND.at[0], 0.7, STAND.at[2]]), st.xy([0.22, L, 0]));
  let gauge = 0.25; let turned = 0; let moved = 0; let burns = 0; let started = false; let dip = 0;
  await new Promise((res) => {
    let g = null; let last = null; let inPot = false; let done = false; st.help(() => ({ kind: 'turn', from: paddle, a: c, b: { x: c.x + 130, y: c.y } }));
    const off = follow(st, paddle.el, {
      down(p) { g = { x: p.x, y: p.y, dx: p.x - paddle.x, dy: p.y - paddle.y }; started = true; moved = performance.now(); st.stopGuide(); sfx.pick(); hold(true); },
      move(p) {
        if (!g || done) return; g.dx *= 0.86; g.dy *= 0.86; const q = st.lens.fold(p.x - g.dx, p.y - g.dy, { floor: L, wall: -9 }); let [x, , z] = q; const d = Math.hypot(x, z);
        if (!inPot && d > 0.5) { const t = clamp((d - 0.5) / 0.4, 0, 1); const w = pose(x, lerp(1.06, STAND.at[1] + 0.25, t), z); paddle.set({ ...w, rx: lerp(w.rx, STAND.rx, t), ry: w.ry * (1 - t) }); return; }
        if (!inPot) { inPot = true; sfx.clink(); } const m = Math.min(1, 0.27 / (d || 1)); x *= m; z *= m; dip = 1; paddle.set(pose(x, L + 0.015, z));
        if (Math.hypot(x, z) > 0.06) { const a = Math.atan2(x, z); if (last !== null) { let da = a - last; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; if (Math.abs(da) > 0.004) { turned += Math.abs(da); moved = performance.now(); bits.rotation.y += da * 0.45; } } last = a; tell(Math.min(TURNS, Math.floor(turned / (2 * Math.PI))), gauge); if (turned >= TURNS * 2 * Math.PI) { done = true; off(); stop(); res(); } }
      },
      up() { g = null; last = null; if (!inPot && !done) { hold(false); paddle.to({ ...STAND }, 260); } },
    });
    const stop = V.onTick((ms) => { if (done) return; const dt = Math.min(0.1, ms); const stirring = !started || performance.now() - moved < 250; gauge = clamp(gauge + (stirring ? -0.35 : 0.12) * dt, 0, 1); if (gauge >= 1) { burns += 1; st.addMistake(); sfx.no(); st.toast('<span class="hs-warn">바닥에 <b>눌어붙었어요</b>! 멈추지 말고 계속 저어요</span>', 1800); gauge = 0.55; } tell(Math.min(TURNS, Math.floor(turned / (2 * Math.PI))), gauge); });
  }); void dip; paddle.lock(); tell(TURNS, 0); sfx.ok(); st.floatText(c.x, c.y - 150, '잘 저었어요!'); await paddle.to({ at: [-0.3, 1.1, 0.35], rz: 0 }, 260); hold(false); await paddle.to({ ...STAND }, 300);

  // ---------------------------------------------------------------- 3) 불 줄이기
  st.step(2); st.allow('knob'); st.hint('부글부글! 국이 <em>넘치려 해요</em>. 빨리 <em>불 조절</em>을 눌러 약불로 줄여요'); st.guide('tap', dial); let late = false; let k = 0; boil = 2.2; const show = () => { size(lerp(L, KETTLE.rim - 0.02, k)); froth.set(k); };
  const grow = V.onTick((ms) => { k = Math.min(1, k + Math.min(0.1, ms) * 0.25); show(); if (k >= 1 && !late) { late = true; st.addMistake(); sfx.no(); st.toast('<span class="hs-warn">국이 넘쳤어요! 넘치면 <b>화상</b> 위험이 있어요. 어서 불을 줄여요</span>', 2000); } });
  await st.tap(dial.el); grow(); st.stopGuide(); dial.lock(); sfx.tap(); boil = 0.5; await dial.to({ rz: 0.95 }, 300); const k0 = k; await anim(900, (t) => { k = k0 * (1 - t); show(); });
  sfx.great(); st.sparkle(c.x, c.y); st.floatText(c.x, c.y - 170, '보글보글 알맞게 끓어요!'); await sleep(1000); void HALF;
  await st.result({ head: '국 끓이기 보조 끝! 🍲', rows: [['젓기', `${TURNS}바퀴${burns ? ` (눌어붙음 ${burns}번)` : ''}`], ['불 조절', late ? '넘친 뒤에 줄였어요' : '넘치기 전에 약불로'], ['안전', '방열 장갑 착용'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
