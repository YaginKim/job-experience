// Shared by the café tasks in the realistic room: pressing and dragging by hand, liquids, streams, steam, guests.
import { NS, anim, sleep, clamp, lerp, ease, sfx } from '../../stage.js';
import { draw, FONT } from '../stage3.js';
import { C, disc, column, guest as guestGeo, PITCHER } from '../../../world/real/cafe-tools.js';
import { pitcher as pitcherGeo, cup as cupGeo, saucer } from '../../../world/real/cafe-props.js';

export { C, PITCHER };
export const HALF = Math.PI / 2;

/** Follows a finger on el: down(p), move(p, last), up(). Returns a function that stops listening. right / slow: for the helping hand when there are several things (see stage.js: tap). */
export function follow(st, el, { down, move, up }, { right, slow, kind } = {}) {
  const over = right === false ? null : st.want({ el, slow, kind, last: right === undefined, ok: typeof right === 'function' ? right : undefined });
  let on = false; let last = null;
  const dn = (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } on = true; last = st.point(e); down?.(last); };
  const mv = (e) => { if (!on) return; const p = st.point(e); move?.(p, last); last = p; };
  const un = () => { if (!on) return; on = false; up?.(); };
  const ev = [['pointerdown', dn], ['pointermove', mv], ['pointerup', un], ['pointercancel', un]]; ev.forEach(([k, f]) => el.addEventListener(k, f)); return () => { over?.(); ev.forEach(([k, f]) => el.removeEventListener(k, f)); };
}

/**
 * Takes hold of a pouring thing: it is poured while it is held near `to`. tick(dt, pouring) runs every frame and ends the
 * pour by returning true; let go early and release() decides (true = done), otherwise the thing goes back to its place.
 */
export function pourBy(st, part, { to, near = 150, tilt = -115, ready = 0.8, tick, release }) {
  const home = { ...part.home(), r: 0 }; let g = null; let snd = null; let done = false;
  return new Promise((res) => {
    const hush = () => { snd?.stop(); snd = null; };
    const end = () => { if (done) return; done = true; hush(); off(); stop(); st.stopGuide(); res(); };
    const off = follow(st, part.el, {
      down(p) { if (done) return; g = { dx: p.x - part.x, dy: p.y - part.y }; sfx.pick(); st.stopGuide(); part.grab(); },
      move(p) { if (g && !done) part.set({ x: clamp(p.x - g.dx, 40, 1560), y: clamp(p.y - g.dy, 40, 860) }); },
      async up() { if (!g || done) return; g = null; hush(); tick(0, false); if (release?.()) { end(); return; } await part.to(home, 340, ease.back); },
    });
    const stop = st.view.onTick((dt) => {
      if (done) return; const close = g && Math.hypot(part.x - to.x, part.y - to.y) < near; part.r = lerp(part.r, close ? tilt : 0, Math.min(1, dt * 6)); if (g) part.apply();
      const pours = !!close && Math.abs(part.r) > Math.abs(tilt) * ready; if (pours && !snd) snd = sfx.pour(); if (!pours) hush(); if (tick(Math.min(dt, 0.05), pours)) end();
    });
  }).then(() => part.to(home, 420, ease.io));
}

/**
 * An easier way to pour: bring the thing near its vessel and it takes its place above it by itself and starts with a thin
 * stream. Sliding the finger to the left tips it further, so more comes out; sliding back to the right stops it. Letting go
 * sets it down on `stand`, close enough to go on pouring at the next touch, unless release() says the pour is done.
 * mouth(a) → where the part must be for its mouth to stay over the vessel at a radians. tick(dt, k): k = 0 (nothing) … 1 (most).
 */
export function tiltPour(st, part, { near, mouth, stand, first = 66, most = 112, travel = 230, docked, tick, release }) {
  const RAD = Math.PI / 180; const start = first - 10; let g = null; let dock = null; let snd = null; let done = false; let a = 0;
  return new Promise((res) => {
    const hush = () => { snd?.stop(); snd = null; };
    const settle = (p) => { part.held = false; part.run = (part.run || 0) + 1; part.lift = 0; dock = { x: p.x, from: [...part.p], t: 0, u: 0 }; a = part.rz / RAD; sfx.tap(); docked?.(); };
    const off = follow(st, part.el, {
      down(p) { if (done) return; st.stopGuide(); sfx.pick(); g = { dx: p.x - part.x, dy: p.y - part.y }; if (near(part)) settle(p); else part.grab(); },
      move(p) { if (!g || done) return; if (dock) { dock.u = clamp((dock.x - p.x) / travel, -0.6, 1); if (dock.u > 0.25) st.stopGuide(); return; } part.set({ x: clamp(p.x - g.dx, 40, 1560), y: clamp(p.y - g.dy, 40, 860) }); if (near(part)) settle(p); },
      up() { if (!g || done) return; const was = dock; g = dock = null; hush(); tick(0, 0); if (was && release()) { done = true; off(); stop(); st.stopGuide(); res(); return; } part.to({ at: was ? stand : home.at, rz: 0 }, 340, ease.io); },
    }); const home = part.home();
    const stop = st.view.onTick((ms) => {
      if (done || !dock) return; const dt = Math.min(ms, 0.05); const { u } = dock; dock.t = Math.min(1, dock.t + dt / 0.45); a = lerp(a, u < 0 ? lerp(first, 25, -u / 0.6) : lerp(first, most, u), Math.min(1, dt * 7));
      const to = mouth(a * RAD); const q = ease.io(dock.t); part.rz = a * RAD; part.p = dock.from.map((v, i) => lerp(v, to[i], q)); Object.assign(part, st.xy(part.p)); part.apply();
      const k = dock.t > 0.85 && a > start ? clamp((a - start) / (most - start), 0.05, 1) : 0; if (k && !snd) snd = sfx.pour(); if (!k) hush(); tick(dt, k);
    });
  });
}

/** A picture for the top of a drink: coffee with crema, k of milk mixed in, art = size of the white round. */
export function coffeeTop(x, w, h, { milk = 0, art = 0, foam = 0 } = {}) {
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], clamp(t, 0, 1)))).join(',')})`; const c = w / 2; const edge = mix([72, 36, 16], [134, 82, 44], milk); const mid = mix([168, 102, 46], [190, 130, 78], milk);
  const g = x.createRadialGradient(c, c, 10, c, c, c); g.addColorStop(0, mid); g.addColorStop(0.8, mid); g.addColorStop(1, edge); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const a = i * 2.399; const r = Math.sqrt(i / 260) * c; x.fillStyle = i % 3 ? 'rgba(60,28,10,.14)' : 'rgba(236,190,130,.20)'; x.beginPath(); x.ellipse(c + Math.cos(a) * r, c + Math.sin(a) * r, 2 + (i * 7) % 9, 1.5 + (i * 5) % 5, a, 0, 7); x.fill(); }
  if (foam) { x.fillStyle = `rgba(251,246,236,${foam})`; x.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { const a = i * 2.399; const r = Math.sqrt(i / 120) * c * 0.96; x.strokeStyle = 'rgba(190,170,140,.35)'; x.beginPath(); x.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 1.5 + (i * 7) % 4, 0, 7); x.stroke(); } }
  if (art > 0.02) { const R = c * 0.62 * art; x.fillStyle = '#fbf5e8'; for (let i = 0; i < 4; i++) { x.globalAlpha = 0.3 + i * 0.23; x.beginPath(); x.ellipse(c, c + R * 0.1, R * (1.06 - i * 0.03), R * (1 - i * 0.03), 0, 0, 7); x.fill(); } x.globalAlpha = 1; x.strokeStyle = 'rgba(176,118,66,.5)'; x.lineWidth = w * 0.012; for (const q of [0.45, 0.72]) { x.beginPath(); x.ellipse(c, c + R * 0.1, R * q, R * q, 0, Math.PI * 1.12, Math.PI * 1.88); x.stroke(); } }
}
/** Liquid in a vessel: r and y = [at the bottom, at the brim]. body = also show its side (for see-through vessels). */
export function liquid(st, node, { r, y, color = C.coffee, body = null, art = false, size = 256 }) {
  const top = st.view.group(node); const sheet = art ? st.view.sheet(size, size, (x, w, h, o) => coffeeTop(x, w, h, o)) : null; const m = st.view.mesh(draw(g => disc(g, art ? null : color)), { parent: top, paper: sheet }); const side = body ? st.view.mesh(draw(column(body)), { parent: node, at: [0, y[0], 0] }) : null;
  const api = { k: 0, node: top, sheet, set(k, o = {}) { api.k = k; const on = k > 0.004; m.visible = on; if (side) side.visible = on; const R = lerp(r[0], r[1], Math.min(1, k)); const Y = lerp(y[0], y[1], k); top.position.y = Y; const f = o.flat ?? 1; m.scale.set(R * (o.wide ?? 1) * f, 1, R * f); if (side) { side.scale.set(R, Math.max(1e-4, Y - y[0]), R); } if (sheet && o.look) sheet.redraw(o.look); api.y = Y; return api; }, level(rz) { top.rotation.z = -rz; } }; return api.set(0);
}
/** A falling stream between two points of the room. */
export function stream(st, color, r = 0.0028) { const m = st.put(column(color)); m.visible = false; return { to(a, y, k = 1) { const h = a[1] - y; m.visible = h > 0.002; if (!m.visible) return; m.position.set(a[0], y, a[2]); m.scale.set(r * k, h, r * k); }, off() { m.visible = false; } }; }

/** Loose things falling from a point (beans, grounds, ice): shape is drawn once, n of them drop one after another. */
export function rain(st, shape, n = 14) {
  const g = draw(shape); const ms = Array.from({ length: n }, () => { const m = st.view.mesh(g); m.visible = false; return m; }); const r = ms.map(() => [Math.random(), Math.random(), Math.random(), Math.random() * 6]);
  return { to(a, y, spread = 0.02) { const t = performance.now() / 1000; ms.forEach((m, i) => { const k = (t * 2.6 + i / n) % 1; const [p, q] = r[i]; m.visible = true; m.position.set(a[0] + (p - 0.5) * 2 * spread, a[1] - (a[1] - y) * k * k, a[2] + (q - 0.5) * 2 * spread); m.rotation.set(t * 5 + i, i * 2 + t * 3, i); }); }, off() { ms.forEach((m) => { m.visible = false; }); } };
}

let gid = 0;
/** Soft puff of steam on the picture at a point of the room. */
export function puff(st, at, n = 6, { size = 1, up = 110, spread = 70 } = {}) {
  let id = st.puffId; if (!id) { id = st.puffId = `puff${++gid}`; st.defs.insertAdjacentHTML('beforeend', `<radialGradient id="${id}"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".55" stop-color="#fffdf8" stop-opacity=".26"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`); }
  const p = st.xy(at); for (let i = 0; i < n; i++) { const c = document.createElementNS(NS, 'circle'); c.setAttribute('fill', `url(#${id})`); c.style.pointerEvents = 'none'; st.fx.appendChild(c); const dx = (Math.random() - 0.5) * 2 * spread; const h = up * (0.6 + Math.random() * 0.8); sleep(i * 45).then(() => anim(900, (k) => { c.setAttribute('cx', p.x + dx * k); c.setAttribute('cy', p.y - h * k); c.setAttribute('r', (16 + 62 * k) * size); c.setAttribute('opacity', (1 - k) * 0.95); })).then(() => c.remove()); }
}

/** The steaming pitcher with milk inside. ghost(true) lets you look through the steel. */
export function makePitcher(st, { at, rot = [0, 0, 0], obj = 'pitcher', color = C.milk, ...o }) {
  const p = st.part({ at, rot, obj, ...o }); const solid = p.add(pitcherGeo); const ghost = st.view.mesh(draw(g => pitcherGeo(g)), { parent: p.node, alpha: 0.22 }); ghost.visible = false; const { r, h } = PITCHER; const R = [r * 0.95, r * 0.8]; const Y = [0.004, h * 0.97];
  const milk = liquid(st, p.node, { r: R, y: Y, color, body: color }); const foam = liquid(st, p.node, { r: R, y: Y, color: C.foam, body: C.foam }); const marks = []; const lip = st.view.mesh(draw(g => disc(g, C.foam)), { parent: p.node }); lip.visible = false;
  p.L = 0; p.foam = 0; p.Y = L => lerp(Y[0], Y[1], L);
  p.show = (L = p.L, f = p.foam) => { p.L = L; p.foam = f; const a = Math.max(0, L - f); milk.set(a); foam.set(L > 0.01 && f > 0.004 ? L : 0); return p; };
  /** the milk stays level while the pitcher tips: from 0.3 rad on it stands at the lip */
  p.level = (rz) => { const t = rz > 0.3; lip.visible = t && p.L > 0.02; if (t) { milk.set(0); foam.set(0); const q = r * 0.79; const y = h * 0.985; const half = Math.min(q, y / Math.tan(rz) / 2); lip.position.set(-q + half, y - half * Math.tan(rz), 0); lip.rotation.z = -rz; lip.scale.set(half / Math.cos(Math.min(rz, 1.5)) * 0.97, 1, q * 0.93); } else { if (!milk.k && p.L) p.show(); for (const l of [milk, foam]) l.level(rz); } }; p.ghost = (v) => { solid.visible = !v; ghost.visible = v; marks.forEach((m) => { m.visible = v; }); return p; };
  p.mark = (L, c) => { const m = st.view.mesh(draw(g => g.ring(lerp(r, r * 0.83, L) + 0.0012, 0.0011, 0, 0, 0, c, { seg: 48, side: 6 })), { parent: p.node, at: [0, p.Y(L), 0], rot: [HALF, 0, 0] }); marks.push(m); m.visible = ghost.visible; return p; };
  /** stands so that its spout is at S, tipped by a (radians) towards -X */
  p.pourAt = (S, a) => { const x = -(r + 0.013); const y = h + 0.004; const c = Math.cos(a); const s = Math.sin(a); p.rz = a; p.r = 0; p.lift = 0; p.p = [S[0] - (x * c - y * s), S[1] - (x * s + y * c), S[2]]; Object.assign(p, st.xy(p.p)); p.level(a); return p.apply(); };
  p.spout = () => { const x = -(r + 0.013); const y = h + 0.004; const c = Math.cos(p.rz); const s = Math.sin(p.rz); return [p.p[0] + x * c - y * s, p.p[1] + x * s + y * c, p.p[2]]; };
  return p.show();
}

/** A cup on its saucer with a drink in it. */
export const LATTE = { r: 0.052, h: 0.064 };
export function makeCup(st, { at, obj = 'cup', r = LATTE.r, h = LATTE.h, color, plate = false, turn = 0, art = true, ...o }) {
  const p = st.part({ at, obj, ...o }); const up = plate ? 0.007 : 0; if (plate) p.add(g => saucer(g, r * 1.6)); p.bowl = st.view.group(p.node); p.bowl.position.y = up; p.add(draw(g => g.at(0, 0, 0, () => cupGeo(g, r, h, color), turn)), { parent: p.bowl }); p.top = liquid(st, p.bowl, { r: [r * 0.62, r * 0.955], y: [h * 0.11, h * 0.93], art, color: C.coffee }); p.fill = (k, look) => { p.k = k; p.top.set(k, { look }); return p; }; p.fill(0, {}); p.rim = up + h; return p;
}

/** A guest behind the table, looking for a moment before coming into the picture. */
export function makeGuest(st, opt, at) {
  const m = st.put(g => guestGeo(g, opt), at); m.visible = false; const off = st.view.onTick((dt, t) => { m.scale.y = 1 + Math.sin(t * 0.0016) * 0.0035; }); void off;
  return { mesh: m, async come(from = 0.8, ms = 800) { m.visible = true; await anim(ms, (k) => { m.position.x = at[0] + from * (1 - k); m.position.y = at[1] + Math.abs(Math.sin(k * 9)) * 0.012 * (1 - k); }); }, /** nods (yes) or shakes (no) a little */ react(kind) { return anim(700, (k) => { const a = Math.sin(k * Math.PI * 4) * (1 - k); m.rotation.y = kind === 'no' ? a * 0.09 : 0; m.rotation.x = kind === 'no' ? 0 : Math.abs(a) * 0.07; }); }, show() { m.visible = true; }, hide() { m.visible = false; } };
}
export { sleep, FONT, saucer };
