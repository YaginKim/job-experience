// The coffee bar of 포딩 카페 at work: machine, grinder, portafilter, and the shot itself
// (갈기 → 탬핑 → 끼우기 → 추출). The rules (seconds, judging) come from the drawn bar, ../../kits/bar.js.
import { NS, anim, sleep, clamp, lerp, ease, sfx } from '../../stage.js';
import { place } from '../../kits/common.js';
import { SCALE, FLOW, RATE, judge } from '../../kits/bar.js';
import { draw, FONT } from '../stage3.js';
import { C, follow, stream, makeCup, HALF } from './cafe.js';
import { BAR, SPOUT, HOPPER, portafilter, wand, hopper, hopperLid, tampMat, tamper, knockBox, demi } from '../../../world/real/cafe-props.js';
import { surf } from '../../../world/real/geo.js';
import { beansIn, grounds, tamped, brush, knob, dialKnob, crumb } from '../../../world/real/cafe-tools.js';

const T = BAR.T; const GX = BAR.groups[0]; const HEAD = [GX, T + BAR.gy, BAR.gz]; const OUT = -0.95; // turned to the left = loose
const FORK = [BAR.grinder, T + 0.1505, 0.08]; const MAT = [0.2, T, 0.2]; const ON_MAT = [0.2, T + 0.073, 0.195]; const TAMPER = [0.095, T, 0.275]; const KNOCK = [0.62, T, 0.2]; const BRUSH = [0.5, T, 0.318]; const DIRT = [0.385, T, 0.225];
export const BAR_VIEW = { eye: [-0.2, 1.74, 1.38], look: [-0.2, 1.23, 0], fov: 39.5, table: T, wall: 0.2, clear: true, room: [-0.8, 0.4, 0.9, 1.4], center: [0.05, 1.1, 0.05], ext: 0.85 };
const SHOT_VIEW = { ...BAR_VIEW, eye: [-0.4, 1.55, 1.05], look: [-0.4, 1.25, 0.1], fov: 34 };
export const HOP_AT = [BAR.grinder, T + BAR.hopper, -0.03];

/** Wand, hopper, cups: what always stands on the bar. Used by every task at the machine. */
export function dressBar(st, { beans = 0.9, own = 0 } = {}) {
  st.put(portafilter, [BAR.groups[1], HEAD[1], HEAD[2]]); st.put(wand, [BAR.wand[0], T + BAR.wand[1], BAR.wand[2]]);
  for (let i = 0; i < 12; i++) { const a = i % 6; if (i < 6 || !own) st.put(g => g.at(0, 0.055, 0, () => demi(g), i, Math.PI), [-0.55 + a * 0.1, T + 0.518, i < 6 ? -0.15 : -0.03]); }
  st.put(g => hopper(g, surf('#a9794f', 0.08)), HOP_AT, [0, 0, 0], { alpha: 0.3 }); const levels = new Map(); let now = null;
  const api = { beans, set(k) { api.beans = clamp(k, 0.04, 1); const i = Math.round(api.beans * 14); if (!levels.has(i)) levels.set(i, st.put(beansIn(i / 14), HOP_AT)); if (now) now.visible = false; now = levels.get(i); now.visible = true; } }; api.set(beans); return api;
}

/** A thin ring that fills up around a point while something is held. */
export function ringAt(st, at, r = 34) {
  const p = st.xy(at); const c = 2 * Math.PI * r; const mk = (col, w, o) => { const e = document.createElementNS(NS, 'circle'); for (const [k, v] of Object.entries({ cx: p.x, cy: p.y, r, fill: 'none', stroke: col, 'stroke-width': w, opacity: o, 'stroke-linecap': 'round', transform: `rotate(-90 ${p.x} ${p.y})` })) e.setAttribute(k, v); e.style.pointerEvents = 'none'; st.fx.appendChild(e); return e; };
  const b = mk('#2a211b', 12, 0.45); const f = mk('#7fe0a0', 8, 1); f.setAttribute('stroke-dasharray', c); const set = (k) => { f.setAttribute('stroke-dashoffset', c * (1 - k)); }; set(0); return { set, remove() { b.remove(); f.remove(); } };
}

/** steps = which line of the order sheet each part of the shot is. cups = 'demi' (2) or 'latte' (1). */
export function buildBar(st, { cups: kind = 'demi', beans = 0.9, puck = false, on = false, dial = 3, steps }) {
  const V = st.view; const hop = dressBar(st, { beans, own: 1 }); const rec = { tries: 0, fails: [], sec: 0, judge: null };
  // the front panel
  let text = on ? '준비 완료' : ''; let col = '#b8ffd2'; const face = V.sheet(512, 150, (x, w, h) => { x.fillStyle = '#0c1110'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = col; x.font = FONT(text.length > 5 ? 74 : 104, 800); x.fillText(text, w / 2, text.length > 5 ? 102 : 112); });
  st.put(g => g.box(0.206, 0.066, 0.006, 0, -0.033, -0.004, C.off, { bev: 0.003 }), [BAR.machine, T + 0.438, 0.2235]); st.put(g => g.patch([-0.098, -0.0287, 0], [0.196, 0, 0], [0, 0.0574, 0], { c: [0.6, 0.6, 0.6], r: 0.2, m: 1, t: 6 }, { max: 0.5, rect: [0, 0, 1, 1] }), [BAR.machine, T + 0.438, 0.2275], [0, 0, 0], { paper: face });
  const lcd = (t, c = '#b8ffd2') => { if (t === text && c === col) return; text = t; col = c; face.redraw(); };
  const btnAt = i => [BAR.groups[i], T + 0.45, 0.224]; const lights = [0, 1].map(i => [false, true].map(v => st.put(knob(v), btnAt(i)))); const light = (i, v) => { lights[i][0].visible = !v; lights[i][1].visible = v; }; const power = (v) => { light(0, v); light(1, v); lcd(v ? text || '예열 중' : '', '#ffe07a'); }; light(0, on); light(1, on); if (on) lcd('준비 완료');
  const btn = st.press([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [btnAt(0)[0] + a * 0.02, btnAt(0)[1] + b * 0.02, 0.232]), 'brewBtn', { min: 84 });
  // grinder: its button and the grind-size panel
  const grindAt = [BAR.grinder, T + 0.252, 0.1115]; st.put(knob(false), grindAt); const gOn = st.put(knob(true), grindAt); gOn.visible = false; const gBtn = st.press([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [grindAt[0] + a * 0.02, grindAt[1] + b * 0.02, 0.12]), 'grindBtn', { min: 96 });
  const DIAL = [BAR.grinder, T + 0.314, 0.092]; const DR = [-0.35, 0, 0]; st.put(g => g.box(0.13, 0.05, 0.02, 0, -0.025, -0.0105, C.ground, { bev: 0.005 }), DIAL, DR);
  const dialFace = V.sheet(390, 150, (x, w, h) => { x.fillStyle = '#efe6d4'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = '#7a5a42'; x.font = FONT(30, 700); x.fillText('분쇄도', w / 2, 36); x.fillStyle = '#3b2014'; x.font = FONT(96, 800); x.fillText(dial, w / 2, 128); x.fillStyle = '#8a4a2a'; for (const [c, s] of [[62, '−'], [w - 62, '+']]) { x.beginPath(); x.arc(c, 78, 48, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.font = FONT(76, 800); x.fillText('−', 62, 104); x.fillText('+', w - 62, 104); }); st.put(draw(g => g.print(0.124, 0.0477, 0, 0, 0, [0, 0, 1, 1], 0.5)), DIAL, DR, { paper: dialFace });
  void dialKnob;
  // mat, tamper, knock box, brush
  const own = [st.put(tampMat, MAT), st.put(knockBox, KNOCK)]; const tam = st.part({ geo: tamper, at: TAMPER, obj: 'tamper', carry: { lift: 0.05 } }); const br = st.part({ geo: brush, at: BRUSH, obj: 'brush', carry: { lift: 0.01 }, wall: 0.31 });
  const PF = st.part({ geo: portafilter, at: HEAD, obj: 'pf', carry: { rx: 0, ry: 0, rz: 0, lift: 0.1 }, wall: 0.23, pad: 6 }); const heap = V.mesh(draw(grounds), { parent: PF.node }); const disc = V.mesh(draw(tamped), { parent: PF.node }); heap.visible = disc.visible = false;
  const load = (k, flat = false) => { disc.visible = flat; disc.position.y = -0.003; heap.visible = !flat && k > 0.01; heap.position.y = lerp(-0.019, 0.001, k); heap.scale.set(1, lerp(0.35, 1, k), 1); }; load(0, puck);
  // cups
  const n = kind === 'demi' ? 2 : 1; const REST = n === 2 ? [[-0.44, T + 0.516, 0.09], [-0.34, T + 0.516, 0.09]] : [[-0.36, T + 0.516, 0.08]]; const slotAt = n === 2 ? [[GX - 0.034, T + 0.136, 0.1], [GX + 0.034, T + 0.136, 0.1]] : [[GX, T + 0.136, 0.1]];
  const cups = REST.map(at => Object.assign(makeCup(st, { at, obj: 'cup', ...(n === 2 ? { r: 0.031, h: 0.055 } : {}), turn: n === 2 ? 0.6 : 0.5, wall: 0.24, carry: { lift: 0.12 }, min: n === 2 ? 70 : 84 }), { ml: 0, slot: -1, home0: at })); for (const c of cups) c.fill(0, {}); const full = n === 2 ? 52 : 270; const put = (c, ml) => { c.ml = ml; c.fill(ml / full); };
  const falls = [0, 1].map(() => [stream(st, C.coffee, 0.0017), stream(st, surf('#6b3a1a', 0.2), 0.0022)]); const cupUnder = i => cups.find(c => c.slot === (n === 1 ? 0 : i));
  const streams = (go, t = 0) => { for (const i of [0, 1]) { const [a, b] = falls[i]; if (!go) { a.off(); b.off(); continue; } const x = PF.p[0] + (i ? SPOUT : -SPOUT); const c = cupUnder(i); const y = c ? c.p[1] + c.top.y : T + 0.137; const late = t > FLOW + 8; (late ? a : b).off(); (late ? b : a).to([x, PF.p[1] - 0.059, PF.p[2]], y, t < FLOW + 2 ? 0.7 : 1 + Math.sin(t * 9 + i) * 0.1); } };

  /** Turns the handle: 'out' = to the left until it comes off, 'in' = to the right until it clicks. */
  function twist(dir) {
    return new Promise((res) => {
      const a0 = dir === 'out' ? 0 : OUT; const a1 = dir === 'out' ? OUT : 0; const low = [HEAD[0], HEAD[1] - 0.024, HEAD[2]]; PF.set({ at: dir === 'out' ? HEAD : low, ry: a0, rx: 0, rz: 0 });
      st.hint(dir === 'out' ? '포터필터 손잡이를 <em>왼쪽으로 돌려서</em> 빼요' : '손잡이를 <em>오른쪽으로 돌려서</em> 끼워요'); const end = a => st.xy([HEAD[0] + Math.sin(a) * 0.17, HEAD[1] - 0.04, HEAD[2] + Math.cos(a) * 0.17]); st.guide('drag', end(a0), end(a1));
      let g = null; let done = false; const turn = (k) => { PF.set({ at: [HEAD[0], HEAD[1] - 0.024 * (dir === 'out' ? k * 0.3 : 1 - k), HEAD[2]], ry: lerp(a0, a1, k) }); };
      const off = follow(st, PF.el, {
        down(p) { if (done) return; g = { x: p.x }; sfx.pick(); }, move(p) { if (!g || done) return; const k = clamp((p.x - g.x) / (dir === 'out' ? -150 : 150), 0, 1); g.k = k; turn(k); if (k >= 0.97) { done = true; off(); fin(); } },
        up() { if (!g || done) return; const k = g.k || 0; g = null; anim(220, (t) => { if (!done && !g) turn(k * (1 - t)); }); },
      });
      async function fin() { st.stopGuide(); sfx.snap(); const p = st.xy(HEAD); if (dir === 'out') { await PF.to({ at: [HEAD[0], HEAD[1] - 0.045, HEAD[2] + 0.03], ry: OUT }, 240); st.floatText(p.x, p.y - 60, '빠졌어요!'); } else { PF.set({ at: HEAD, ry: 0 }); st.floatText(p.x, p.y - 60, '딱!'); } res(); }
    });
  }
  const carry = (at, hint, rot = [0, 0, 0], zone = [80, 56]) => place(st, PF, { to: st.spot(at, rot), r: 120, zone, hint });

  async function shot(knock) {
    st.step(steps.grind); st.allow('pf'); await twist('out');
    if (knock) {
      await carry([KNOCK[0], T + 0.16, KNOCK[2]], '<em>포터필터</em>를 <em>넉박스</em>로 가져가 커피 찌꺼기를 털어요'); const up = [KNOCK[0], T + 0.165, KNOCK[2] + 0.01]; await PF.to({ at: up, rx: 0, ry: 0, rz: Math.PI }, 320, ease.io);
      for (let i = 0; i < 2; i++) { await PF.to({ at: [up[0], T + 0.112, up[2]] }, 110, ease.io); sfx.thud(); if (i) load(0); await PF.to({ at: up }, 130, ease.io); } const p = st.xy(up); st.floatText(p.x, p.y - 60, '톡톡!'); await PF.to({ rz: 0 }, 260, ease.io);
    }
    await carry(FORK, '<em>포터필터</em>를 <em>그라인더</em>에 걸어요'); sfx.snap(); st.allow('grindBtn');
    st.hint('그라인더의 <em>갈기 버튼</em>을 <em>꾹 누르고</em> 있어요<small>포터필터에 원두 가루가 가득 찰 때까지</small>'); st.guide('tap', gBtn); st.scene.appendChild(gBtn.el); const ring = ringAt(st, grindAt, 36); const start = hop.beans; const fall = stream(st, C.ground, 0.006); let snd = null; PF.shape.style.pointerEvents = 'none';
    await st.hold(gBtn.el, 2400, (p, down, edge) => { ring.set(p); load(p); gOn.visible = down; if (edge === 'start') { snd ||= sfx.grind(); st.stopGuide(); } if (edge === 'stop') { snd?.stop(); snd = null; } if (down) { fall.to([FORK[0] + (Math.random() - 0.5) * 0.003, T + 0.182, FORK[2]], FORK[1] - 0.012 + 0.02 * p, 0.8 + Math.random() * 0.4); hop.set(start - p * 0.1); } else fall.off(); });
    fall.off(); ring.remove(); gOn.visible = false; PF.shape.style.pointerEvents = ''; sfx.ok(); const f = st.xy(FORK); st.floatText(f.x, f.y - 40, '가득!'); spill();

    st.step(steps.tamp); st.allow('pf'); await carry(ON_MAT, '<em>포터필터</em>를 <em>탬핑 매트</em> 위에 올려요'); sfx.tap(); const top = ON_MAT[1] + 0.05; const end = ON_MAT[1] - 0.003; await tam.hop([ON_MAT[0], top, ON_MAT[2]], 460, 0.08);
    st.allow('tamper'); st.hint('<em>탬퍼</em>를 아래로 <em>꾹</em> 눌러요'); st.scene.appendChild(tam.el); const q = st.xy([ON_MAT[0], top + 0.05, ON_MAT[2]]); st.guide('drag', q, { x: q.x, y: q.y + 70 });
    await new Promise((res) => {
      const per = st.xy([ON_MAT[0], top - 0.1, ON_MAT[2]]).y - st.xy([ON_MAT[0], top, ON_MAT[2]]).y; let g = null; let best = 0; let done = false; const touch = ON_MAT[1] + 0.016;
      const off = follow(st, tam.el, {
        down(p) { if (!done) { g = { y: p.y, h: tam.p[1] }; sfx.pick(); st.stopGuide(); } },
        move(p) { if (!g || done) return; let y = g.h - (p.y - g.y) / per * 0.1; if (y < touch) y = touch - (touch - y) * 0.45; y = clamp(y, end, top + 0.03); best = Math.max(best, clamp((touch - y) / (touch - end), 0, 1)); if (best > 0) { heap.scale.set(1, 1 - best * 0.75, 1); heap.position.y = 0.001 - best * 0.005; } tam.set({ at: [ON_MAT[0], y, ON_MAT[2]] }); if (y <= end + 0.0006) { done = true; off(); fin(); } },
        up() { if (!g || done) return; g = null; tam.to({ at: [ON_MAT[0], top, ON_MAT[2]] }, 300, ease.back); },
      });
      async function fin() { sfx.thud(); load(0, true); st.floatText(q.x, q.y - 70, '꾹!'); await sleep(300); await tam.to({ at: [ON_MAT[0], top + 0.02, ON_MAT[2]] }, 200); await tam.hop(TAMPER, 420, 0.05); sfx.ok(); res(); }
    });

    st.step(steps.mount); st.allow('pf'); await carry([HEAD[0], HEAD[1] - 0.045, HEAD[2] + 0.03], '<em>포터필터</em>를 머신의 <em>왼쪽 그룹</em> 아래로 가져가요', [0, OUT, 0]); await twist('in');
  }

  // grounds that fell beside the grinder, swept up while the shot runs
  let dots = []; function spill() { const at = [[-0.06, -0.02], [-0.03, 0.03], [0.01, -0.03], [0.04, 0.025], [0.075, -0.01], [-0.075, 0.04], [0.02, 0.055], [0.06, 0.05]]; for (const d of dots) d.m.visible = false; dots = at.map(([x, z], i) => { const p = [DIRT[0] + x, T + 0.0004, DIRT[2] + z]; return { m: st.put(g => crumb(g, 60 + i, 16, 0.014, C.ground), p), p }; }); }

  function placeCups(ctl) {
    const free = () => cups.filter(c => c.slot < 0); const zones = slotAt.map((s, i) => { const p = st.xy([s[0], s[1] + 0.02, s[2]]); return { x: p.x, y: p.y, r: n === 2 ? 44 : 80, seat: s, get used() { return cups.some(c => c.slot === i); } }; });
    const show = () => { const c = free()[0]; const i = zones.findIndex(z => !z.used); if (c && i >= 0) st.guide('drag', c, zones[i]); const k = n - free().length; if (k >= n) return; st.hint(n === 2 ? `컵 워머의 <em>잔</em>을 내려서 추출구 아래에 받쳐요 <em>(${k}/2)</em>` : '컵 워머의 <em>라테 잔</em>을 내려서 추출구 아래에 받쳐요<small>추출구 2개가 모두 잔에 들어가게</small>'); };
    zones.forEach((z, i) => st.zone(`cup${i}`, z.x, z.y, n === 2 ? 27 : 50, 30)); show();
    return Promise.all(cups.map(async (c) => { const i = await new Promise((res) => { ctl.aborts.push(() => res(-1)); st.drag(c, { zones, cancel: () => !ctl.alive, anchor: () => { const p = st.xy([c.p[0], c.p[1] + 0.02, c.p[2]]); return p; } }).then(res); }); if (i < 0 || !ctl.alive) return; c.slot = i; st.zone(`cup${i}`); await c.to({ at: slotAt[i], rx: 0, rz: 0, r: 0 }, 160); sfx.clink(); show(); }));
  }
  function sweep(ctl) {
    return new Promise((res) => {
      if (!dots.length) { res(); return; } const z = st.xy(DIRT); st.hint('추출하는 동안 <em>붓</em>으로 그라인더 아래 <em>가루</em>를 쓸어요'); st.zone('dirt', z.x, z.y, 104, 44); st.guide('drag', br, z); let g = null; let done = false; const home = { at: BRUSH, rx: 0, ry: 0, rz: 0, r: 0 };
      const off = follow(st, br.el, {
        down(p) { if (done || !ctl.alive) return; g = { dx: p.x - br.x, dy: p.y - br.y }; sfx.pick(); st.stopGuide(); br.grab(); },
        move(p) { if (!g || done) return; br.set({ x: clamp(p.x - g.dx, 60, 1560), y: clamp(p.y - g.dy, 100, 840), ry: Math.sin(p.x / 24) * 0.12 }); for (const d of dots) if (!d.gone) { const q = st.xy(d.p); if (Math.hypot(q.x - br.x, q.y - br.y) < 46) { d.gone = true; const a = d.m.position.x; anim(260, (k) => { d.m.position.x = a - 0.05 * k; d.m.scale.setScalar(1 - k * 0.999); }).then(() => { d.m.visible = false; }); } } if (dots.every(d => d.gone)) { done = true; fin(); } },
        up() { if (!g || done) return; g = null; br.to(home, 360, ease.back); },
      });
      ctl.aborts.push(() => { if (!done) { done = true; off(); br.to(home, 300); res(); } });
      async function fin() { off(); dots = []; st.zone('dirt'); st.stopGuide(); st.sparkle(z.x, z.y); sfx.ok(); st.floatText(z.x, z.y - 50, '깨끗!'); await br.to(home, 380, ease.io); res(); }
    });
  }

  /** The seconds and their colours, above the machine while the shot runs. */
  function scale() {
    const p = st.xy([BAR.machine + 0.06, T + 0.66, 0]); const W = 460; const g = document.createElementNS(NS, 'g'); g.style.pointerEvents = 'none'; const px = s => p.x - W / 2 + s / 46 * W; const seg = (a, b, c) => `<rect x="${px(a)}" y="${p.y}" width="${px(b) - px(a)}" height="20" fill="${c}"/>`;
    g.innerHTML = `<rect x="${p.x - W / 2 - 8}" y="${p.y - 8}" width="${W + 16}" height="62" rx="14" fill="#241b15" opacity=".8"/>${seg(0, 20, '#b9635a')}${seg(20, 25, '#8fd39b')}${seg(25, 31, '#2c9a52')}${seg(31, 41, '#e3b04a')}${seg(41, 46, '#b9635a')}${[20, 25, 30, 40].map(s => `<text x="${px(s + (s === 30 ? 1 : s === 40 ? 1 : 0))}" y="${p.y + 44}" text-anchor="middle" font-size="20" font-weight="800" fill="#f6ead6">${s}초</text>`).join('')}<path d="M-11 -14H11L0 4Z" fill="#fff" stroke="#241b15" stroke-width="2"/>`; st.fx.appendChild(g); const m = g.lastChild; return { set: (s) => { m.setAttribute('transform', `translate(${px(Math.min(46, s))} ${p.y})`); }, remove: () => g.remove() };
  }

  async function brew() {
    st.step(steps.brew); st.allow('brewBtn'); st.hint('<em>추출 버튼</em>을 눌러요'); st.guide('tap', btn); await st.tap(btn.el); st.stopGuide(); light(0, false); const red = st.put(g => g.at(0, 0, 0, () => g.cyl(0.0117, 0.0105, 0, 0, 0, C.red, { seg: 24 }), 0, HALF), btnAt(0)); const bar = scale(); const pump = sfx.pump(); st.allow('brewBtn', 'cup', 'brush');
    let stopped = false; let t = 0; let cue = false; let warn = false; const halt = () => { stopped = true; }; await sleep(50); st.scene.appendChild(btn.el); btn.el.addEventListener('pointerdown', halt); const ctl = { alive: true, aborts: [] }; let near = false;
    (async () => { await placeCups(ctl); if (!ctl.alive) return; await sweep(ctl); if (!ctl.alive) return; if (!cue && !warn) { near = true; st.aim(SHOT_VIEW, 700); } if (!cue && !warn) st.hint('<em>진한 초록(25~30초)</em>이 되면 추출 버튼을 다시 눌러 멈춰요'); })();
    const t0 = performance.now(); let last = t0;
    await new Promise((res) => {
      const off = st.view.onTick(() => {
        if (stopped) { off(); res(); return; } const now = performance.now(); const dt = Math.min(0.1, (now - last) / 1000) * SCALE; last = now; t += dt; const s = Math.floor(t); lcd(`${s}초`, s < 20 ? '#b8ffd2' : s <= 30 ? '#63ffa0' : s <= 40 ? '#ffe07a' : '#ff9484'); bar.set(t); streams(t >= FLOW, t);
        if (t >= FLOW) for (let i = 0; i < 2; i++) { const c = cupUnder(i); if (c) put(c, c.ml + RATE * dt); }
        if (!cue && t >= 25) { cue = true; sfx.tap(); st.hint('<em>진한 초록</em>이에요! 지금 <em>추출 버튼</em>을 눌러 멈춰요'); if (!dots.length) st.guide('tap', btn); } if (!warn && t > 40) { warn = true; sfx.no(); st.hint('40초가 넘었어요! <em>버튼을 눌러 멈춰요</em>'); }
      });
    });
    btn.el.removeEventListener('pointerdown', halt); ctl.alive = false; ctl.aborts.forEach(a => a()); st.stopGuide(); st.clearZones(); pump.stop(); sfx.tap(); red.visible = false; light(0, true); streams(false); const home = near ? sleep(900).then(() => st.aim(BAR_VIEW, 600)) : null;
    const sec = Math.floor(t); const j = judge(sec); const placed = cups.filter(c => c.slot >= 0); const mls = placed.map(c => c.ml); const missing = placed.length < n; const uneven = n === 2 && !missing && Math.min(...mls) < Math.max(...mls) * 2 / 3; rec.tries += 1; load(0, true);
    if (j.k !== 'fail' && !missing && !uneven) { rec.sec = sec; rec.judge = j; sfx.great(); await st.toast(`<span class="big" style="background:${j.c}">${j.t}</span>${sec}초 · 약 ${Math.round(placed[0].ml)}ml`, 1900); bar.remove(); lcd('준비 완료'); await home; if (dots.length) { st.allow('brush'); await sweep({ alive: true, aborts: [] }); } return true; }
    const why = missing ? (n === 2 ? '잔 2개를 다 받치지 않았어요' : '잔을 받치지 않았어요') : uneven ? '한 잔이 너무 적어요 (잔을 늦게 받쳤어요)' : j.why; rec.fails.push(missing ? '잔 안 받침' : uneven ? '두 잔 양이 달라요' : j.why); sfx.no();
    await st.toast(`<span class="big" style="background:#d64b3a">다시 추출해요</span>${sec}초 · ${why}<br><small>포터필터를 비우고 원두를 새로 담아요</small>`, 2600); bar.remove(); lcd('준비 완료'); await home; for (const c of cups) { put(c, 0); c.slot = -1; c.hop(c.home0, 480, 0.1); } await sleep(600); return false;
  }

  return {
    PF, cups, rec, hop, lcd, power, shot, brew, slotAt, DIAL, own: [own[0], tam, br], setDial(d) { dial = d; dialFace.redraw(); }, get dial() { return dial; },
    dialAt: s => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [DIAL[0] + s * 0.043 + a * 0.02, DIAL[1] + b * 0.022, DIAL[2] + 0.004]),
    /** puts mat, tamper and brush away, to have the counter free for the milk */
    clearFront() { own[0].visible = false; tam.hide(); br.hide(); for (const d of dots) d.m.visible = false; }, front() { own[0].visible = true; tam.hide(false); br.hide(false); },
    lid: () => st.part({ geo: hopperLid, at: [HOP_AT[0], HOP_AT[1] + HOPPER[3][1], HOP_AT[2]], obj: 'hopper' }),
  };
}
