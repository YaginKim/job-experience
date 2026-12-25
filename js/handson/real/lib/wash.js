// Shared by the car wash tasks: a tool that follows the surface under the finger, dirt that goes only where it was touched, steam, helpers in uniform.
import { sfx, anim, clamp, ease, NS, W, H } from '../../stage.js';
import { draw } from '../stage3.js';
import { Geo, surf, MAT, seeded } from '../../../world/real/geo.js';
import { BVH, bare } from '../../../world/real/tracer.js';
import { carHull, DIRT, WET, WAX } from '../../../world/real/car-skin.js';
import { carBody, openDoor, doorGlass, HINGE, C as CAR } from '../../../world/real/wash-car.js';
import * as P from '../../../world/real/wash-props.js';
import { person, blot, T } from '../../../world/real/meal-tools.js';
import { board, film, fade, card, form } from './meal.js';

export { P, T, DIRT, WET, WAX, CAR, draw, board, film, fade, card, form, blot, HINGE };
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k); const sub = (a, b) => a.map((v, i) => v - b[i]); const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
export const V = { add, sub, dot, cross, unit };

/** What a line meets among some shapes: hit(o, d) → { p, n } or null. shapes = [{ geo, at, rot }]; only turns about X are needed here. */
export function hullOf(shapes) {
  let n = 0; for (const s of shapes) n += s.geo.idx.length / 3; const pos = new Float32Array(n * 9); let k = 0;
  for (const { geo, at = [0, 0, 0], rx = 0 } of shapes) { const c = Math.cos(rx); const s = Math.sin(rx); for (const i of geo.idx) { const x = geo.p[i * 3]; const y = geo.p[i * 3 + 1]; const z = geo.p[i * 3 + 2]; pos[k++] = x + at[0]; pos[k++] = y * c - z * s + at[1]; pos[k++] = y * s + z * c + at[2]; } }
  const bvh = new BVH(pos, n); return { hit(o, d, far = 30) { if (!bvh.trace(o[0], o[1], o[2], d[0], d[1], d[2], far, false)) return null; const q = bvh.hit * 12; let m = [bvh.t[q + 9], bvh.t[q + 10], bvh.t[q + 11]]; if (dot(m, d) > 0) m = m.map(v => -v); return { p: add(o, d, bvh.hitT), n: m }; } };
}
let cabin = null; /** The car with its driver's door open. */
export const cabinHull = () => cabin ||= hullOf([{ geo: bare(draw(g => carBody(g))) }]);
export { carHull };

/** Stands the open door in its hinges. */
export function putDoor(st, a = -1.28) { const g = st.view.group(); g.position.set(...HINGE); g.rotation.y = a; st.view.mesh(draw(q => openDoor(q)), { parent: g }); const w = st.view.mesh(doorGlass(), { parent: g, alpha: 0.42 }); w.renderOrder = 12; return g; }

// ---------------------------------------------------------------- steam
/** Steam in the task's own frame. */
export function steamer(st) {
  const root = st.view.root; const v = st.v3.clone(); const w = st.v3.clone(); const c = Math.cos(root.rotation.y); const s = Math.sin(root.rotation.y); const puff = (p, d, o) => { v.set(...p); root.localToWorld(v); w.set(d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c); st.view.steam?.puff([v.x, v.y, v.z], [w.x, w.y, w.z], o); };
  const r = () => Math.random() - 0.5; let owe = 0;
  return { puff, /** a jet from the nozzle to the spot it meets */ jet(from, h, dt, k = 1) { owe += dt * 62 * k; while (owe > 1) { owe--; const d = sub(h.p, from); const l = Math.hypot(...d); const u = unit(d); const q = Math.random(); puff(add(from, u, q * l * 0.7), [u[0] * 2.6 + r() * 0.4, u[1] * 2.6 + r() * 0.4, u[2] * 2.6 + r() * 0.4], { size: 0.02 + q * 0.05, grow: 0.12, life: 0.3, alpha: 0.4, slow: 3, rise: 0 }); if (Math.random() < 0.62) { const t = unit(cross(h.n, [r(), r(), r()])); puff(add(h.p, h.n, 0.03), [t[0] * 1.1 + h.n[0] * 0.35, t[1] * 1.1 + h.n[1] * 0.35, t[2] * 1.1 + h.n[2] * 0.35], { size: 0.09, grow: 0.42, life: 1.3, alpha: 0.27, slow: 2.6, rise: 0.34 }); } } } };
}

// ---------------------------------------------------------------- a tool on a surface
/** Which way a tool stands: 'gun' blows at the spot from `off` metres away, 'cloth' lies flat on it, 'held' keeps its handle towards the viewer. */
function pose(node, kind, h, st, off, wob) {
  const Q = node.matrix.constructor; const X = st.v3.constructor; const eye = unit(sub(st.lens.eye, h.p)); let x; let y; let z; let at;
  if (kind === 'cloth') { y = h.n; const f = Math.abs(y[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]; x = unit(cross(f, y)); z = cross(x, y); const c = Math.cos(wob); const s = Math.sin(wob); const x2 = add(x.map(v => v * c), z, s); z = add(z.map(v => v * c), x, -s); x = x2; at = add(h.p, h.n, off); } else { const down = kind === 'gun' ? [0.1, -0.25, 0] : [0.15, -0.1, 0]; z = unit(add(add(h.n.map(v => v * 0.75), eye, 1), down)); if (dot(z, h.n) < 0.25) z = unit(add(z, h.n, 0.5)); x = unit(cross([0, 1, 0], z)); y = cross(z, x); at = add(h.p, z, off); }
  const m = new Q().makeBasis(new X(...x), new X(...y), new X(...z)); node.quaternion.setFromRotationMatrix(m); return at;
}
/**
 * Works a surface with a tool until it is done. The student presses anywhere on the work and moves; the tool goes along.
 * hull = what the finger meets, geo = the tool, kind / off = how it is held, work(h, dt, tool) → progress 0 … 1,
 * check(h) → a warning when this spot is not to be done now, rest() → a place that is still to be done, or { a, b } to go from one to the other (for the helping hand), sound = the name of a running sound ('steam', 'grind').
 */
export function sweep(st, { hull, geo, kind = 'gun', off = 0.22, from, work, check, sound, done = 1, tail = null, tailAt = null, hose = null, idle, rest }) {
  const v = st.view; const node = v.group(); node.position.set(...(from || [0, 0, 0])); if (geo) v.mesh(typeof geo === 'function' ? draw(geo) : geo, { parent: node }); const area = document.createElementNS(NS, 'rect'); for (const [k, q] of Object.entries({ x: 0, y: 0, width: W, height: H, fill: '#fff', opacity: 0.01, 'data-obj': 'work' })) area.setAttribute(k, q); st.scene.appendChild(area); st.allow('work');
  const line = hose ? rope(st, hose.r || 0.0085, hose.s || P.M.hoseBlk) : null;
  const near = dx => () => { const p = rest(); if (!p) return null; if (p.a) return st.xy(dx < 0 ? p.a : p.b); const q = st.xy(p); return { x: clamp(q.x + dx, 30, W - 30), y: q.y }; }; const told = st.want(rest ? { el: area, kind: 'drag', a: near(-75), b: near(75), ok: () => !!rest() } : { el: area, last: true });
  return new Promise((res) => {
    let g = null; let over = false; let last = null; let snd = null; let wob = 0; let warned = false; const cur = [...(from || [0, 0, 0])]; const e3 = st.v3.clone();
    const quiet = () => { snd?.stop(); snd = null; };
    const dn = (e) => { if (over) return; e.preventDefault(); try { area.setPointerCapture(e.pointerId); } catch { /* ok */ } g = st.point(e); warned = false; st.stopGuide(); sfx.pick(); }; const mv = (e) => { if (g) g = st.point(e); }; const up = () => { g = null; quiet(); idle?.(); };
    area.addEventListener('pointerdown', dn); area.addEventListener('pointermove', mv); area.addEventListener('pointerup', up); area.addEventListener('pointercancel', up);
    const off1 = v.onTick((dt) => {
      const d = Math.min(0.05, dt); let on = false;
      if (g && !over) {
        const h = hull.hit(st.lens.eye, st.lens.ray(clamp(g.x, 2, W - 2), clamp(g.y, 2, H - 2)));
        if (h) { last = h; const why = check?.(h); if (why) { if (!warned) { warned = true; st.wrong(why); } } else { on = true; warned = true; } }
      }
      if (last) { const at = pose(node, kind, last, st, off, wob); const k = 1 - Math.exp(-d * 22); for (let i = 0; i < 3; i++) cur[i] += (at[i] - cur[i]) * k; node.position.set(...cur); }
      if (on) { wob = Math.sin(performance.now() / 90) * (kind === 'cloth' ? 0.22 : 0.02); if (sound) snd ??= sfx[sound](); /* stops when the finger lifts, when the work is done and when the task ends */ const k = work(last, d, { node, tip: cur }); if (k >= done) { over = true; told(); quiet(); off1(); area.remove(); idle?.(); sfx.ok(); res({ node, line, remove() { node.parent?.remove(node); line?.remove(); } }); } } else if (snd) quiet();
      if (line) { const t = e3.set(...(tail || P.GUN_TAIL)).applyQuaternion(node.quaternion); line.to([cur[0] + t.x, cur[1] + t.y, cur[2] + t.z], hose.to, hose.sag ?? 0.35); }
    }); void tailAt;
  });
}

/** A hose between two points that sags by its own weight. */
export function rope(st, r, s, n = 14) {
  const geo = draw(g => g.at(0, 0, 0, () => g.cyl(r, 1, 0, 0, 0, s, { seg: 10, caps: false }), 0, Math.PI / 2)); const m = Array.from({ length: n }, () => st.view.mesh(geo)); const e = st.v3.clone();
  return { to(a, b, sag) { const c = [(a[0] * 0.65 + b[0] * 0.35), Math.max(0.06, Math.min(a[1], (a[1] + b[1]) / 2) - sag), (a[2] * 0.65 + b[2] * 0.35)]; const at = t => [0, 1, 2].map(i => (1 - t) ** 2 * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i]); let p = at(0); m.forEach((o, i) => { const q = at((i + 1) / n); o.position.set(...p); o.parent.updateWorldMatrix(true, false); o.lookAt(o.parent.localToWorld(e.set(...q))); o.scale.z = Math.hypot(...sub(q, p)) * 1.03; p = q; }); }, remove() { m.forEach(o => o.parent?.remove(o)); } };
}

/** Works on the picture of dirt and water: list of its pixels that can be seen from here and pass test(p). */
export function sight(st, test) {
  const skin = st.view.skin; skin.finish(); const eye = st.lens.eye; const h = carHull(); return skin.region((p, n) => { if (!test(p)) return false; const s = st.lens.project(p); if (s.x < 20 || s.x > W - 20 || s.y < 20 || s.y > H - 70) return false; const d = sub(eye, p); const l = Math.hypot(...d); const u = d.map(v => v / l); if (dot(u, n) < 0.16) return false; return !h.hit(add(p, n, 0.02), u, l - 0.05); });
}
/** Share of the listed pixels where the channel has come near its goal. */
export const share = (skin, list, ch, ok) => { let n = 0; for (const i of list) if (ok(skin.v[i * 3 + ch])) n++; return n / Math.max(1, list.length); };
/** Slowly brings every pixel that passes test to a value: fix(v, o, k). */
export function settle(skin, test, fix, ms = 700) { const list = skin.region(p => test(p)); let was = 0; return anim(ms, (t) => { const k = (t - was) / Math.max(1e-3, 1 - was); was = t; for (const i of list) { fix(skin.v, i * 3, k); skin.put(i); } skin.dirty = true; }, q => q); }

// ---------------------------------------------------------------- little patches of dust or crumbs on any surface
/** Scatters n things over what is seen of the boxes [x0, y0, z0, x1, y1, z1]; each can be cleared on its own. */
export function scatter(st, hull, boxes, n, make, seed = 3) {
  const r = seeded(seed); const out = []; const eye = st.lens.eye; let tries = 0;
  while (out.length < n && tries++ < n * 40) { const b = boxes[out.length % boxes.length]; const q = [0, 1, 2].map(i => b[i] + (b[i + 3] - b[i]) * r()); const h = hull.hit(eye, unit(sub(q, eye))); if (!h || [0, 1, 2].some(i => h.p[i] < b[i] - 0.03 || h.p[i] > b[i + 3] + 0.03)) continue; if (out.some(o => Math.hypot(...sub(o.p, h.p)) < 0.028)) continue; const node = st.view.group(); pose(node, 'cloth', h, st, 0, r() * 6); node.position.set(...add(h.p, h.n, 0.0015)); const m = make(node, r, out.length); out.push({ p: h.p, n: h.n, node, m, left: 1 }); }
  return out;
}
/** A patch of dust about 1 in radius: many small thin spots lying close together. */
export const flecks = (s, seed) => (g) => { const r = seeded(seed); for (let k = 0; k < 13; k++) { const a = r() * 6.28; const d = Math.sqrt(r()) * 0.8; const q = 0.12 + r() * 0.28; const h = r() * 6; g.skin((u, v) => { const t = u * 2 * Math.PI; const w = (1 + 0.25 * Math.sin(3 * t + h) + 0.15 * Math.sin(5 * t + 2 * h)) * (1 - v) * q; return [Math.cos(a) * d + Math.sin(t) * w, 0.002 + k * 0.002, Math.sin(a) * d + Math.cos(t) * w]; }, 16, 2, s, { two: true }); } };
export const dustPatch = (st, s = 0.05, color = T.mud, a = 0.55) => (node, r, i) => { const m = film(st, flecks(color, 5 + i), a * (0.7 + 0.3 * r()), { parent: node }); const k = s * (0.8 + r() * 0.8); m.scale.set(k, 0.25, k * (0.6 + r() * 0.4)); return m; };
const crumb = surf('#c99a5b', 0.9, 0, MAT.CRUST);
export const crumbs = st => (node, r) => { const g = new Geo(); const n = 2 + Math.floor(r() * 3); for (let i = 0; i < n; i++) g.at((r() - 0.5) * 0.05, 0.002, (r() - 0.5) * 0.05, () => g.box(0.005 + r() * 0.008, 0.004 + r() * 0.004, 0.005 + r() * 0.007, 0, 0, 0, crumb, { bev: 0.001 }), r() * 6); return st.view.mesh(g, { parent: node }); };
/** Clears patches near p; returns how much is done in all. */
export function clearNear(list, p, r, k, onGone) { for (const o of list) { if (o.left <= 0) continue; const d = Math.hypot(...sub(o.p, p)); if (d < r) { o.left -= k * (1.2 - d / r); if (o.m.set) o.m.set(Math.max(0, o.left)); if (o.left <= 0) { o.node.visible = false; onGone?.(o); } } } return list.filter(o => o.left <= 0).length / list.length; }

// ---------------------------------------------------------------- people of the car wash
const SHIRT = surf('#5b6f86', 0.95, 0, MAT.FABRIC); const RED = P.M.glove;
/** Somebody in the uniform. apron, boots, gloves, goggles as asked. */
export function worker(g, { apron = true, boots = true, gloves = true, goggles = false, mask = T.gown, long = false, sweater = SHIRT, hair, k = 1 } = {}) {
  const b = g.count; person(g, { sweater, long, mask, hair, k, gloves }); const n = T.nitrile.c; if (gloves) for (let i = b; i < g.count; i++) if (Math.abs(g.c[i * 3] - n[0]) < 1e-4 && Math.abs(g.c[i * 3 + 1] - n[1]) < 1e-4) for (let q = 0; q < 3; q++) g.c[i * 3 + q] = RED.c[q];
  if (gloves) for (let i = b; i < g.count; i++) { const y = g.p[i * 3 + 1]; if (y > 0.89 * k && y < 1.1 * k && g.p[i * 3 + 2] > -0.21 && Math.abs(g.p[i * 3]) > 0.07 && Math.abs(g.c[i * 3] - sweater.c[0]) < 1e-4) { for (let q = 0; q < 3; q++) g.c[i * 3 + q] = RED.c[q]; g.m[i * 3] = RED.t; g.m[i * 3 + 1] = RED.r; } } // long gloves, up to the elbow
  if (apron) g.at(0, 1.5 * k, -0.135, () => P.apron(g)); if (boots) for (const s of [-1, 1]) g.at(s * 0.09, 0, -0.27, () => g.at(0, 0, 0, () => P.boot(g))); if (goggles) g.at(0, 1.645 * k, -0.2, () => P.goggles(g));
}
export function put(st, opt, at, ry = 0) { const m = st.put(typeof opt === 'function' ? opt : g => worker(g, opt), at, [0, ry, 0]); st.view.onTick((dt, t) => { m.scale.y = 1 + Math.sin(t * 1.6 + at[0]) * 0.0025; }); return { mesh: m, async react(kind) { await anim(700, (k) => { const a = Math.sin(k * Math.PI * 4) * (1 - k); m.rotation.y = ry + (kind === 'no' ? a * 0.09 : 0); m.rotation.x = kind === 'no' ? 0 : Math.abs(a) * 0.05; }); }, async walk(x, z, ms = 1100) { const a = [m.position.x, m.position.z]; await anim(ms, (k) => { m.position.x = a[0] + (x - a[0]) * k; m.position.z = a[1] + (z - a[1]) * k; m.position.y = at[1] + Math.abs(Math.sin(k * 11)) * 0.012 * (1 - k); }, ease.io); } }; }

/** Tools lying ready on a small trolley (bare: on something that is there already): names = [{ key, geo, x, z, y, ry, tag }]. Resolves pick(key) with the piece after a tap on the right one. */
export function tray(st, at, items, { w = 0.62, d = 0.42, h = 0.62, ry = 0, bare: none = false } = {}) {
  if (!none) st.put((g) => { for (const a of [-1, 1]) for (const b of [-1, 1]) { g.cyl(0.014, h - 0.08, a * (w / 2 - 0.03), 0.07, b * (d / 2 - 0.03), P.M.tube, { seg: 12 }); g.at(a * (w / 2 - 0.03) - 0.012, 0.035, b * (d / 2 - 0.03), () => g.cyl(0.035, 0.024, 0, 0, 0, P.M.rubber, { seg: 14 }), 0, 0, -Math.PI / 2); } for (const y of [0.2, h - 0.02]) { g.box(w, 0.02, d, 0, y, 0, P.M.steel, { bev: 0.005, max: 0.4 }); for (const b of [-1, 1]) g.box(w, 0.035, 0.008, 0, y, b * d / 2, P.M.steelDk, { bev: 0.002 }); } }, at, [0, ry, 0]);
  const c = Math.cos(ry); const s = Math.sin(ry); const parts = {}; for (const i of items) { const x = i.x || 0; const z = i.z || 0; const home = { at: [at[0] + x * c + z * s, at[1] + h + (i.y || 0), at[2] - x * s + z * c], rx: i.rx || 0, ry: ry + (i.ry || 0), rz: i.rz || 0 }; const p = st.part({ geo: i.geo, at: home.at, rot: [home.rx, home.ry, home.rz], obj: i.key, tag: i.tag || '', min: 96 }); p.rest = home; parts[i.key] = p; }
  return { parts, /** waits until the right thing is tapped; the others explain themselves */ async pick(key, hint, why = {}) {
    const p = parts[key]; st.scene.append(...Object.values(parts).filter(q => q !== p).map(q => q.el), p.el); st.hint(hint); st.allow(...items.map(i => i.key)); st.guide('tap', p); await new Promise((ok) => { const off = [st.want({ el: p.el, a: p, slow: true })]; for (const i of items) { const q = parts[i.key]; const f = (e) => { e.preventDefault(); if (i.key === key) { off.forEach(k => k()); sfx.tap(); ok(); } else { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${why[i.key] || '지금 쓸 도구가 아니에요'}</span>`, 1900); } }; q.el.addEventListener('pointerdown', f); off.push(() => q.el.removeEventListener('pointerdown', f)); } });
    st.stopGuide(); p.hide(); for (const i of items) parts[i.key].el.style.pointerEvents = 'none'; return p; },
  back(key) { const p = parts[key]; p.hide(false); p.set({ at: p.rest.at }); for (const q of Object.values(parts)) q.el.style.pointerEvents = ''; } };
}
/** Percent line in the hint: how far the student has got. */
export const bar = k => `<span class="hs-need ok">${Math.min(100, Math.round(k * 100))}%</span>`;
