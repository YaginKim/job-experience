// Hands-on close-up scenes. A scene is a big SVG picture (1600 × 900) over the 3D world,
// with an order sheet pinned top-left and a hint panel at the bottom. Each scene lives in
// ./kits/<id>.js and exports `run(stage)`, which resolves with { quality, lines } when done.

import { envBus } from '../core/volume.js';
import { quitButton } from '../ui/quit.js';
import { setupZoom } from './zoom.js';

export const W = 1600;
export const H = 900;
export const NS = 'http://www.w3.org/2000/svg';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
// When the student stops a task halfway, everything that task was still waiting for simply never comes (see runHandson).
let era = 0;
export const sleep = ms => new Promise((r) => { const mine = era; setTimeout(() => { if (mine === era) r(); }, ms); });
export const ease = {
  out: t => 1 - (1 - t) ** 3,
  io: t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  back: t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2,
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function anim(ms, fn, e = ease.out) {
  return new Promise((res) => {
    const t0 = performance.now(); const mine = era;
    const f = (now) => {
      if (mine !== era) return;
      const t = clamp((now - t0) / ms, 0, 1); fn(e(t), t);
      if (t < 1) requestAnimationFrame(f); else res();
    };
    requestAnimationFrame(f);
  });
}

/** A movable picture piece: position, rotation (deg) and scale applied as one transform. */
export class Piece {
  constructor(el, x = 0, y = 0) { this.el = el; this.x = x; this.y = y; this.r = 0; this.s = 1; this.apply(); }
  set(o) { Object.assign(this, o); this.apply(); return this; }
  apply() { this.el.setAttribute('transform', `translate(${this.x.toFixed(1)} ${this.y.toFixed(1)}) rotate(${this.r.toFixed(1)}) scale(${this.s.toFixed(3)})`); }
  to(o, ms = 300, e = ease.out) {
    const from = { x: this.x, y: this.y, r: this.r, s: this.s };
    return anim(ms, (t) => { for (const k of Object.keys(o)) this[k] = lerp(from[k], o[k], t); this.apply(); }, e);
  }
  /** jump in an arc to (x, y) */
  hop(x, y, ms = 450, h = 60) {
    const x0 = this.x; const y0 = this.y;
    return anim(ms, (t) => { this.x = lerp(x0, x, t); this.y = lerp(y0, y, t) - Math.sin(t * Math.PI) * h; this.apply(); }, ease.io);
  }
}

// ------------------------------------------------------------------ sounds (tiny, no files)
let ac = null;
function ctx() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { ac = null; } return ac; }
function beep(freq, ms, type = 'sine', vol = 0.12, slide = 0) {
  const a = ctx(); if (!a) return;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, a.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + ms / 1000);
  g.gain.setValueAtTime(vol, a.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + ms / 1000);
  o.connect(g).connect(envBus(a)); o.start(); o.stop(a.currentTime + ms / 1000 + 0.02);
}
// Running sounds (water, motors, steam) go on until they are stopped. So that none can be left behind: they only start
// while a task is running, each kind sounds once at a time, and hush() ends them all (result card, end of a task, every screen change).
const noises = new Map(); let running = false;
export function hush() { for (const n of [...noises.values()]) n.stop(); }
/** With `ms` the sound ends by itself; without it the caller keeps the handle and calls stop(). */
function noise(kind, vol, freq, ms) {
  const a = running && ctx(); if (!a) return { stop() {} };
  noises.get(kind)?.stop();
  const buf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = a.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(envBus(a)); src.start();
  let over = false; const end = (t) => { g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15); src.stop(t + 0.2); };
  const n = { stop() { if (over) return; over = true; if (noises.get(kind) === n) noises.delete(kind); g.gain.cancelScheduledValues(a.currentTime); end(a.currentTime); } };
  noises.set(kind, n); if (ms) { end(a.currentTime + ms / 1000); src.onended = () => n.stop(); }
  return n;
}
export const sfx = {
  tap: () => beep(660, 70, 'triangle', 0.1),
  pick: () => beep(520, 60, 'triangle', 0.08, 120),
  snap: () => { beep(300, 60, 'square', 0.06); setTimeout(() => beep(900, 50, 'triangle', 0.08), 50); },
  clink: () => { beep(1800, 120, 'sine', 0.06); beep(2400, 90, 'sine', 0.04); },
  ok: () => { beep(660, 90, 'triangle', 0.1); setTimeout(() => beep(990, 140, 'triangle', 0.1), 90); },
  great: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 160, 'triangle', 0.1), i * 90)),
  no: () => beep(220, 180, 'sawtooth', 0.05, -60),
  thud: () => beep(120, 140, 'sine', 0.2, -50),
  grind: ms => noise('grind', 0.07, 1400, ms),
  pour: ms => noise('pour', 0.04, 2600, ms),
  pump: ms => noise('pump', 0.05, 300, ms),
  steam: ms => noise('steam', 0.07, 4200, ms),
  chirp: () => beep(1500 + Math.random() * 600, 45, 'triangle', 0.03),
};

/** How long nobody touches anything before the hand helps (ms): an ordinary step, a step with something to choose, a question with answers. */
export const SOON = 3500; export const THINK = 6000; export const ANSWER = 15000;

// ------------------------------------------------------------------ the stage
/**
 * Opens the close-up. `steps` are the lines of the order sheet.
 * Returns the stage API the kit uses; call stage.close() at the end.
 */
export function openStage({ title, sheet, steps, real = false }) {
  const root = document.createElement('div');
  root.id = 'handson'; root.classList.toggle('real', real); // real: the 3D room shows through and the SVG only carries hit areas and hints
  root.innerHTML = `
    <svg class="hs-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
      <defs></defs><g class="hs-scene"></g><g class="hs-zones"></g><g class="hs-fx"></g>
      <g class="hs-hand" style="display:none"><g class="hs-hand-in"><circle r="26" fill="#fff" opacity=".55"/><text y="22" x="-6" font-size="64" text-anchor="middle">👆</text></g></g>
    </svg>
    <div class="hs-top"><span class="hs-title">${esc(title)}</span><button type="button" class="hs-full" data-full="⛶ 가로로 크게 보기">⛶ 가로로 크게 보기</button></div>
    <aside class="hs-sheet"><b>📝 ${esc(sheet || '순서')}</b><ol>${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></aside>
    <div class="hs-hint"><span class="hs-hint-text"></span></div>
    <div class="hs-toast hidden"></div>`;
  quitButton(root, () => leave?.());
  document.body.appendChild(root);
  requestAnimationFrame(() => root.classList.add('in'));

  const svg = root.querySelector('svg');
  const scene = svg.querySelector('.hs-scene');
  const zonesG = svg.querySelector('.hs-zones');
  const fx = svg.querySelector('.hs-fx');
  const hand = svg.querySelector('.hs-hand');
  const handIn = svg.querySelector('.hs-hand-in');
  const items = [...root.querySelectorAll('.hs-sheet li')];
  const hintEl = root.querySelector('.hs-hint-text');
  let mine = null; const zoom = setupZoom({ root, svg, W, H, onView: v => mine?.view?.crop?.(v) }); // the 3D room is cropped along with the picture
  const toastEl = root.querySelector('.hs-toast');
  root.querySelector('.hs-sheet').addEventListener('click', (e) => {
    const s = e.currentTarget;
    if (matchMedia('(max-height: 560px)').matches) s.classList.toggle('open'); else s.classList.toggle('folded');
  });

  let mistakes = 0;
  let current = -1;
  let allowed = new Set();
  let lastWrong = -Infinity;

  function point(e) {
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(scene.getScreenCTM().inverse());
  }

  // ---- order sheet
  function step(i) {
    items.forEach((li, k) => { li.classList.toggle('now', k === i); li.classList.toggle('done', k < i); });
    current = i; helper = null; lastGuide = null;
    items[i]?.scrollIntoView?.({ block: 'nearest' });
  }
  function finishSheet() { items.forEach(li => { li.classList.remove('now'); li.classList.add('done'); }); }

  // ---- hint panel
  function hint(html) { hintEl.innerHTML = html; hintEl.parentElement.classList.remove('pop'); void hintEl.offsetWidth; hintEl.parentElement.classList.add('pop'); }

  // ---- mistakes: touching a thing that is not part of the current step
  function wrong(msg) {
    const now = performance.now();
    if (now - lastWrong < 900) return;
    lastWrong = now; mistakes += 1; sfx.no();
    root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake');
    toast(`<span class="hs-warn">${msg}</span>`, 1500);
  }
  /** Things the student may touch right now (names from data-obj). Others count as a mistake. */
  function allow(...names) { allowed = new Set(names); if (!names.length || performance.now() - lastAt > 60) lastGuide = null; }
  svg.addEventListener('pointerdown', (e) => {
    const t = e.target.closest?.('[data-obj]'); if (!t) return;
    if (!allowed.has(t.dataset.obj)) {
      // a thing that is not part of this step may lie over the one that is: let the press through to it
      const under = document.elementsFromPoint(e.clientX, e.clientY).find(el => svg.contains(el) && allowed.has(el.closest('[data-obj]')?.dataset.obj));
      if (under) { e.stopPropagation(); e.preventDefault(); under.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, clientX: e.clientX, clientY: e.clientY, button: e.button, buttons: e.buttons })); return; }
      e.stopPropagation(); e.preventDefault();
      wrong(`지금은 <em>${esc(items[current]?.textContent || '메모 순서')}</em> 차례예요`);
    }
  }, true);

  // ---- toast in the middle of the screen
  let toastTimer = 0;
  function toast(html, ms = 1400) {
    clearTimeout(toastTimer); const mine = era;
    toastEl.innerHTML = html; toastEl.classList.remove('hidden');
    return new Promise(res => { toastTimer = setTimeout(() => { toastEl.classList.add('hidden'); if (mine === era) res(); }, ms); });
  }

  // ---- dashed target zone
  const zoneEls = new Map();
  function zone(key, x, y, rx, ry = rx) {
    if (x == null) { zoneEls.get(key)?.remove(); zoneEls.delete(key); return; }
    let el = zoneEls.get(key);
    if (!el) { el = document.createElementNS(NS, 'ellipse'); el.setAttribute('class', 'hs-zone'); zonesG.appendChild(el); zoneEls.set(key, el); }
    el.setAttribute('cx', x); el.setAttribute('cy', y); el.setAttribute('rx', rx); el.setAttribute('ry', ry);
  }
  /** A pale area with corners, for places that lie side by side: points = [{x, y}…]. lit: this is where the carried thing would land now. */
  function area(key, points, lit = false) {
    let el = zoneEls.get(key);
    if (!el) { el = document.createElementNS(NS, 'polygon'); zonesG.appendChild(el); zoneEls.set(key, el); }
    el.setAttribute('class', `hs-area${lit ? ' lit' : ''}`); if (points) el.setAttribute('points', points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
  }
  function clearZones() { for (const k of [...zoneEls.keys()]) zone(k); }

  // ---- helping hand: shows where to tap or drag.
  // A task may ask for it with guide(), and stopGuide() ends that. After that the stage itself keeps watch: it knows what the
  // task is waiting for (tap, drag, hold, want, help below), and whenever nobody has touched anything for a while the hand
  // comes back on the next right thing. So no step is ever left without help, however many things it has.
  const wants = new Set(); let helper = null; let lastGuide = null; let lastAt = -Infinity; let touched = performance.now();
  let guideRun = 0; let asked = false; let guidePaused = false; let showing = false;
  const busy = () => guidePaused || root.classList.contains('choosing') || !!root.querySelector('.hs-result');
  const toWindow = p => new DOMPoint(p.x, p.y).matrixTransform(scene.getScreenCTM());
  const faceOf = q => q?.shape || q?.el || q;
  /** Would a finger at this spot of the window really get this thing? Things that may not be touched now let the press through (see allow). */
  function reaches(e, x, y) { const own = e.closest('[data-obj]') || e; for (const t of document.elementsFromPoint(x, y)) { if (own.contains(t)) return true; if (!svg.contains(t)) return false; const o = t.closest('[data-obj]'); if (!o || allowed.has(o.dataset.obj)) return false; } return false; }
  /** a place on the picture: {x, y}, an element, a piece (its middle, or the spot nearest to it that nothing else covers), or a function that gives one of these */
  function spotOf(q) { if (typeof q === 'function') q = q(); const e = faceOf(q); if (!(e instanceof Element)) return q; const b = e.getBoundingClientRect(); const mid = (p, len, max) => { const lo = Math.max(p, 0); const hi = Math.min(p + len, max); return lo < hi ? (lo + hi) / 2 : p + len / 2; }; const x = mid(b.x, b.width, innerWidth); const y = mid(b.y, b.height, innerHeight); // the middle of what is on the screen
    if (svg.contains(e) && !reaches(e, x, y)) { let best = null; for (let i = 1; i < 8; i++) for (let j = 1; j < 8; j++) { const u = b.x + b.width * i / 8; const v = b.y + b.height * j / 8; const d = Math.hypot(u - x, v - y); if ((!best || d < best.d) && reaches(e, u, v)) best = { d, u, v }; } if (best) return point({ clientX: best.u, clientY: best.v }); }
    return point({ clientX: x, clientY: y }); }
  /** where the finger ends when it took a piece by its middle and the piece itself has to come to `to` */
  function endOf(piece, to, at = piece) { if (!to) return null; const m = spotOf(piece); const dx = m.x - at.x; const dy = m.y - at.y; const k = Math.hypot(dx, dy) < 420 ? 1 : 0; return { x: clamp(to.x + dx * k, 30, W - 30), y: clamp(to.y + dy * k, 30, H - 30) }; }
  async function wave(kind, a, b, alive, ms = 900, from = null) {
    hand.style.display = '';
    if (kind === 'tap') {
      const p = spotOf(a); if (!p) return; hand.setAttribute('transform', `translate(${p.x} ${p.y + 30})`);
      await anim(260, t => handIn.setAttribute('transform', `translate(0 ${-14 * t})`)); if (!alive()) return;
      await anim(220, t => handIn.setAttribute('transform', `translate(0 ${-14 * (1 - t)})`)); if (alive()) await sleep(500);
    } else if (kind === 'turn') { // once round the middle a, starting above it; b lies on the side it goes to first
      const p = spotOf(a); const q = spotOf(b); if (!p || !q) return; const r = Math.abs(q.x - p.x) || 90; const dir = Math.sign(q.x - p.x) || 1;
      const h = from && spotOf(from); if (h) await anim(700, (t) => { if (alive()) hand.setAttribute('transform', `translate(${lerp(h.x, p.x, t)} ${lerp(h.y, p.y - r, t) + 30})`); }, ease.io); // first the tool is taken there
      await anim(1500, (t) => { const w = -Math.PI / 2 + dir * t * 2 * Math.PI; if (alive()) hand.setAttribute('transform', `translate(${p.x + Math.cos(w) * r} ${p.y + Math.sin(w) * r + 30})`); }, ease.io); if (alive()) await sleep(250);
    } else if (kind === 'hold') { // pressed down and kept there: the ring round the fingertip grows
      const p = spotOf(a); if (!p) return; hand.setAttribute('transform', `translate(${p.x} ${p.y + 22})`); const ring = handIn.querySelector('circle');
      await anim(1500, (t) => { if (alive()) ring.setAttribute('r', 26 + 34 * t); }, t => t); ring.setAttribute('r', 26); if (alive()) await sleep(350);
    } else {
      const p = spotOf(a); const q = spotOf(b); if (!p || !q) return;
      await anim(ms, (t) => { if (alive()) hand.setAttribute('transform', `translate(${lerp(p.x, q.x, t)} ${lerp(p.y, q.y, t) + 30})`); }, ease.io); if (alive()) await sleep(450);
    }
  }
  function guide(kind, a, b, ms) {
    const id = ++guideRun; asked = true; lastGuide = { kind, a, b, ms }; lastAt = performance.now();
    hand.style.display = 'none'; const now = q => () => ({ x: q.x, y: q.y });
    (async () => {
      await sleep(kind === 'tap' ? 1400 : 1700);
      while (id === guideRun) {
        if (busy()) { hand.style.display = 'none'; await sleep(200); continue; }
        await wave(kind, now(a), b && now(b), () => id === guideRun && !busy(), ms);
      }
    })();
  }
  function stopGuide() { guideRun += 1; asked = false; hand.style.display = 'none'; }
  /** Tells the hand what the task waits for: { el, kind, a, b, ok(), slow, last }. slow = something to think about first. Returns how to take it back. */
  function want(w) { wants.add(w); touched = performance.now(); return () => { if (wants.delete(w) && performance.now() - lastAt > 60) lastGuide = null; }; }
  /** For steps with their own rules: fn() gives the next thing to touch (a piece, or { kind: tap / hold / drag / turn, a, b, from, slow, ms }), null = ask the others, false = nothing to do right now. Ends with the step or with help(null). */
  function help(fn) { helper = fn || null; touched = performance.now(); }
  const usable = (el) => { if (!el) return true; const e = faceOf(el); const o = e.closest('[data-obj]'); if (o && !allowed.has(o.dataset.obj)) return false; for (let n = e; n && n !== svg; n = n.parentNode) if (n.style?.pointerEvents === 'none') return false; if (el instanceof Element && el.childElementCount === 1 && el.firstElementChild.style.pointerEvents === 'none') return false; return e.isConnected && e.getBoundingClientRect().width > 0; };
  function next() {
    const h = helper?.(); if (h === false) return null; if (h) return h.kind ? h : { kind: 'tap', a: h };
    for (const w of wants) { if ((w.ok && !w.ok()) || !usable(w.el)) continue; if (w.last && lastGuide) { const p = spotOf(lastGuide.a); const c = p && toWindow(p); const on = lastGuide.kind === 'turn' || (c && reaches(faceOf(w.el), c.x, c.y)); return { ...lastGuide, a: on ? lastGuide.a : w.el, slow: w.slow }; } /* the thing may have moved since then */ return { kind: w.kind || 'tap', a: w.a || w.el, b: w.b, slow: w.slow }; }
    return wants.size ? null : lastGuide;
  }
  const watch = setInterval(() => {
    if (!root.isConnected) { clearInterval(watch); return; } if (asked || showing || busy()) return;
    const w = next(); const mark = touched; if (!w || performance.now() - mark < (w.slow ? THINK : SOON)) return;
    const p = spotOf(w.a); if (!p) return; const c = toWindow(p); if (c.x < 0 || c.y < 0 || c.x > innerWidth || c.y > innerHeight) zoom.reset(); // looked closer at another corner: show it whole again
    const run = guideRun; const alive = () => run === guideRun && mark === touched && !busy(); showing = true; wave(w.kind, w.a, w.b, alive, w.ms, w.from).catch(e => console.error('hand', e)).then(() => { showing = false; if (!asked) hand.style.display = 'none'; });
  }, 150);
  const lift = () => { guidePaused = false; touched = performance.now(); };
  root.addEventListener('pointerdown', () => { guidePaused = true; touched = performance.now(); if (!asked) hand.style.display = 'none'; }, true);
  window.addEventListener('pointerup', lift); window.addEventListener('pointercancel', lift);

  // ---- input helpers
  /** resolves on a tap of el. right = false: a thing that would be wrong, so the helping hand never shows it (or a function that tells whether it is right just now); slow: the student has to choose first */
  function tap(el, { right = true, slow = false } = {}) {
    const over = right ? want({ el, slow, ok: typeof right === 'function' ? right : undefined }) : null;
    return new Promise((res) => {
      const f = (e) => { over?.(); e.preventDefault(); el.removeEventListener('pointerdown', f); sfx.tap(); res(); };
      el.addEventListener('pointerdown', f);
    });
  }
  /**
   * Drag a piece. Resolves with the index of the zone it is dropped in ({x,y,r}).
   * Dropped anywhere else, it slides back and waits for another try.
   * opts.grab: element to grab (default piece.el); opts.move(piece, p): called while moving;
   * opts.anchor(): point tested against zones (default piece position).
   * A carried thing looks bigger and hides the spot under it, so a drop also counts when that point just misses
   * but the finger or the middle of the thing is on the spot.
   * A zone may have has(point) instead of r: an area that says itself what lies in it.
   * right: which zone is the right one (a number or a function), -1 when this piece belongs nowhere; without it any free zone will do.
   */
  function drag(piece, { zones, grab, move, anchor, wrongDrop, cancel, right, slow } = {}) {
    const el = grab || piece.el; const goal = () => { const i = typeof right === 'function' ? right() : right; return i === undefined ? zones.find(z => !z.used) : zones[i]; };
    const over = want({ el, kind: 'drag', a: grab || piece, b: () => endOf(piece, goal(), anchor?.()), ok: () => !cancel?.() && !!goal(), slow: slow ?? (right !== undefined && zones.length > 1) });
    return new Promise((res) => {
      let g = null; let done = false;
      const home = homeOf(piece); const face = piece.shape || el;
      const middle = () => { const b = face.getBoundingClientRect(); return point({ clientX: b.x + b.width / 2, clientY: b.y + b.height / 2 }); };
      const far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
      const nearly = (at) => { if (!g.p || far(g.p, g.from) < 40) return -1; const c = middle(); const open = zones.map((z, i) => ({ z, i, d: Math.min(far(g.p, z), far(c, z)) })).filter(({ z, d }) => !z.used && d <= z.r && far(at, z) <= z.r * 2.2); return open.sort((a, b) => a.d - b.d)[0]?.i ?? -1; };
      const dn = (e) => {
        if (done || cancel?.()) return;
        e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ }
        const p = point(e); g = { dx: p.x - piece.x, dy: p.y - piece.y, from: p }; sfx.pick(); piece.grab?.();
        root.classList.add('dragging');
      };
      const mv = (e) => {
        if (!g || done) return;
        const p = point(e); g.p = p;
        piece.set({ x: clamp(p.x - g.dx, 40, W - 40), y: clamp(p.y - g.dy, 40, H - 40) });
        move?.(piece, p);
      };
      const up = () => {
        if (!g || done) return;
        root.classList.remove('dragging');
        const at = anchor ? anchor() : { x: piece.x, y: piece.y };
        let i = zones.findIndex(z => !z.used && (z.has ? z.has(at) : far(at, z) <= z.r)); if (i < 0) i = nearly(at); const moved = g.p && far(g.p, g.from) > 60; g = null;
        if (i >= 0) { done = true; over(); off(); res(i); return; }
        const open = zones.filter(z => !z.used);
        if (wrongDrop && wrongDrop(at)) { /* the kit counted it */ } else if (moved && open.length === 1) floatText(open[0].x, open[0].y - 20, '여기에 놓아요', '#d0591d');
        piece.to(home, 320, ease.back);
        move?.(piece, null);
      };
      const off = () => { el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  }
  /** press and hold el until ms of holding add up; onTick(progress, isDown) every frame */
  function hold(el, ms, onTick) {
    const over = want({ el, kind: 'hold' });
    return new Promise((res) => {
      let down = false; let prog = 0; let last = performance.now(); let done = false;
      const dn = (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } down = true; onTick?.(prog, true, 'start'); };
      const up = () => { if (down) { down = false; onTick?.(prog, false, 'stop'); } };
      const f = (now) => {
        if (done) return;
        const dt = now - last; last = now;
        if (down) prog = Math.min(1, prog + dt / ms);
        onTick?.(prog, down);
        if (prog >= 1) { done = true; over(); el.removeEventListener('pointerdown', dn); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); onTick?.(1, false, 'stop'); res(); return; }
        requestAnimationFrame(f);
      };
      el.addEventListener('pointerdown', dn); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      requestAnimationFrame(f);
    });
  }

  // ---- little effects
  function floatText(x, y, text, color = '#2e7d4f') {
    const t = document.createElementNS(NS, 'text');
    t.setAttribute('x', x); t.setAttribute('y', y); t.setAttribute('class', 'hs-float'); t.setAttribute('fill', color); t.textContent = text;
    fx.appendChild(t);
    anim(900, (k) => { t.setAttribute('y', y - 50 * k); t.setAttribute('opacity', 1 - k * k); }).then(() => t.remove());
  }
  function sparkle(x, y, n = 6) {
    for (let i = 0; i < n; i++) {
      const s = document.createElementNS(NS, 'circle'); s.setAttribute('r', 6); s.setAttribute('fill', '#ffd54a'); fx.appendChild(s);
      const a = (i / n) * Math.PI * 2;
      anim(500, (k) => { s.setAttribute('cx', x + Math.cos(a) * 60 * k); s.setAttribute('cy', y + Math.sin(a) * 60 * k); s.setAttribute('opacity', 1 - k); }).then(() => s.remove());
    }
  }

  /** the result card; resolves when the student presses 확인 */
  function result({ head, rows, quality }) {
    finishSheet(); stopGuide(); clearZones(); hush(); hint('잘했어요!'); zoom.reset();
    const card = document.createElement('div');
    card.className = 'hs-result';
    card.innerHTML = `<h2>${head}</h2><table>${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${v}</td></tr>`).join('')}</table>
      <p class="hs-score">업무 점수 <b>${Math.round(quality * 10)}</b>점</p><button class="btn primary">확인</button>`;
    root.appendChild(card);
    const b = card.querySelector('button'); b.focus();
    return new Promise(res => b.addEventListener('click', res, { once: true }));
  }

  async function close() {
    stopGuide();
    root.classList.remove('in');
    await sleep(250);
    zoom.end(); root.remove();
  }

  return mine = live = {
    zoom, root, svg, scene, defs: svg.querySelector('defs'), fx,
    point, step, hint, wrong, allow, toast, zone, area, clearZones, guide, stopGuide, want, help, endOf,
    tap, drag, hold, floatText, sparkle, result, close,
    get mistakes() { return mistakes; },
    addMistake() { mistakes += 1; },
  };
}

/** Where a piece goes back to, and where it comes to rest on a target (a 3D piece keeps its full pose in `seat`). */
export const homeOf = piece => (typeof piece.home === 'function' ? piece.home() : { x: piece.x, y: piece.y, r: piece.r });
export const seatOf = to => to.seat || { x: to.x, y: to.y, r: 0 };

// ------------------------------------------------------------------ entry
const KITS = {
  'espresso-open': () => import('./kits/espresso-open.js'),
  'cafe-latte': () => import('./kits/cafe-latte.js'),
  'cafe-order': () => import('./kits/cafe-order.js'),
  'cafe-allergy': () => import('./kits/cafe-allergy.js'),
  'cafe-complaint': () => import('./kits/cafe-complaint.js'),
  'cafe-pastry': () => import('./kits/cafe-pastry.js'),
  'cafe-table': () => import('./kits/cafe-table.js'),
  'cafe-dishes': () => import('./kits/cafe-dishes.js'),
  'cafe-stock': () => import('./kits/cafe-stock.js'),
  'fac-safety': () => import('./kits/fac-safety.js'),
  'fac-parts': () => import('./kits/fac-parts.js'),
  'fac-assemble': () => import('./kits/fac-assemble.js'),
  'fac-inspect': () => import('./kits/fac-inspect.js'),
  'fac-box': () => import('./kits/fac-box.js'),
  'fac-pack': () => import('./kits/fac-pack.js'),
  'fac-pallet': () => import('./kits/fac-pallet.js'),
  'fac-conveyor': () => import('./kits/fac-conveyor.js'),
  'fac-rush': () => import('./kits/fac-rush.js'),
  'fac-cleanup': () => import('./kits/fac-cleanup.js'),
  'lib-return': () => import('./kits/lib-return.js'),
  'lib-loan': () => import('./kits/lib-loan.js'),
  'lib-shelve': () => import('./kits/lib-shelve.js'),
  'lib-cart': () => import('./kits/lib-cart.js'),
  'lib-search': () => import('./kits/lib-search.js'),
  'lib-reading': () => import('./kits/lib-reading.js'),
  'lib-noise': () => import('./kits/lib-noise.js'),
  'lib-poster': () => import('./kits/lib-poster.js'),
  'lib-kids': () => import('./kits/lib-kids.js'),
  'wash-gear': () => import('./kits/wash-gear.js'),
  'wash-steamer': () => import('./kits/wash-steamer.js'),
  'wash-steam': () => import('./kits/wash-steam.js'),
  'wash-wax': () => import('./kits/wash-wax.js'),
  'wash-wheel': () => import('./kits/wash-wheel.js'),
  'wash-inside': () => import('./kits/wash-inside.js'),
  'wash-mat': () => import('./kits/wash-mat.js'),
  'wash-lost': () => import('./kits/wash-lost.js'),
  'wash-check': () => import('./kits/wash-check.js'),
  'bread-gear': () => import('./kits/bread-gear.js'),
  'bread-weigh': () => import('./kits/bread-weigh.js'),
  'bread-sift': () => import('./kits/bread-sift.js'),
  'bread-mix': () => import('./kits/bread-mix.js'),
  'bread-pan': () => import('./kits/bread-pan.js'),
  'bread-bake': () => import('./kits/bread-bake.js'),
  'bread-cool': () => import('./kits/bread-cool.js'),
  'bread-pack': () => import('./kits/bread-pack.js'),
  'bread-clean': () => import('./kits/bread-clean.js'),
  'shop-ready': () => import('./kits/shop-ready.js'),
  'shop-price': () => import('./kits/shop-price.js'),
  'shop-tag': () => import('./kits/shop-tag.js'),
  'shop-fold': () => import('./kits/shop-fold.js'),
  'shop-hang': () => import('./kits/shop-hang.js'),
  'shop-size': () => import('./kits/shop-size.js'),
  'shop-find': () => import('./kits/shop-find.js'),
  'shop-mirror': () => import('./kits/shop-mirror.js'),
  'shop-pay': () => import('./kits/shop-pay.js'),
  'conv-move': () => import('./kits/conv-move.js'),
  'conv-check': () => import('./kits/conv-check.js'),
  'conv-fill': () => import('./kits/conv-fill.js'),
  'conv-cold': () => import('./kits/conv-cold.js'),
  'conv-date': () => import('./kits/conv-date.js'),
  'conv-table': () => import('./kits/conv-table.js'),
  'conv-floor': () => import('./kits/conv-floor.js'),
  'conv-trash': () => import('./kits/conv-trash.js'),
  'conv-pay': () => import('./kits/conv-pay.js'),
  'wheel-gear': () => import('./kits/wheel-gear.js'),
  'wheel-tools': () => import('./kits/wheel-tools.js'),
  'wheel-apart': () => import('./kits/wheel-apart.js'),
  'wheel-steam': () => import('./kits/wheel-steam.js'),
  'wheel-check': () => import('./kits/wheel-check.js'),
  'wheel-air': () => import('./kits/wheel-air.js'),
  'wheel-fix': () => import('./kits/wheel-fix.js'),
  'wheel-park': () => import('./kits/wheel-park.js'),
  'wheel-ride': () => import('./kits/wheel-ride.js'),
  'farm-ready': () => import('./kits/farm-ready.js'),
  'farm-soak': () => import('./kits/farm-soak.js'),
  'farm-drum': () => import('./kits/farm-drum.js'),
  'farm-rack': () => import('./kits/farm-rack.js'),
  'farm-wash': () => import('./kits/farm-wash.js'),
  'farm-pack': () => import('./kits/farm-pack.js'),
  'farm-kit': () => import('./kits/farm-kit.js'),
  'farm-plant': () => import('./kits/farm-plant.js'),
  'farm-tidy': () => import('./kits/farm-tidy.js'),
  'care-ready': () => import('./kits/care-ready.js'),
  'care-tray': () => import('./kits/care-tray.js'),
  'care-meal': () => import('./kits/care-meal.js'),
  'care-clear': () => import('./kits/care-clear.js'),
  'care-gown': () => import('./kits/care-gown.js'),
  'care-crank': () => import('./kits/care-crank.js'),
  'care-remote': () => import('./kits/care-remote.js'),
  'care-chair': () => import('./kits/care-chair.js'),
  'care-walk': () => import('./kits/care-walk.js'),
  'rsp-know': () => import('./kits/rsp-know.js'),
  'rsp-say': () => import('./kits/rsp-say.js'),
  'rsp-proof': () => import('./kits/rsp-proof.js'),
  'rsp-note': () => import('./kits/rsp-note.js'),
  'rsp-help': () => import('./kits/rsp-help.js'),
  'rsp-tell': () => import('./kits/rsp-tell.js'),
  'rsp-1350': () => import('./kits/rsp-1350.js'),
  'rsp-calm': () => import('./kits/rsp-calm.js'),
  'rsp-friend': () => import('./kits/rsp-friend.js'),
  'itv-look': () => import('./kits/itv-look.js'),
  'itv-pack': () => import('./kits/itv-pack.js'),
  'itv-intro': () => import('./kits/itv-intro.js'),
  'itv-wait': () => import('./kits/itv-wait.js'),
  'itv-bow': () => import('./kits/itv-bow.js'),
  'itv-sit': () => import('./kits/itv-sit.js'),
  'itv-talk': () => import('./kits/itv-talk.js'),
  'itv-solve': () => import('./kits/itv-solve.js'),
  'itv-end': () => import('./kits/itv-end.js'),
  'meal-hygiene': () => import('./kits/meal-hygiene.js'),
  'meal-inspect': () => import('./kits/meal-inspect.js'),
  'meal-veg': () => import('./kits/meal-veg.js'),
  'meal-soup': () => import('./kits/meal-soup.js'),
  'meal-serveprep': () => import('./kits/meal-serveprep.js'),
  'meal-allergy': () => import('./kits/meal-allergy.js'),
  'meal-serve': () => import('./kits/meal-serve.js'),
  'meal-milk': () => import('./kits/meal-milk.js'),
  'meal-dish': () => import('./kits/meal-dish.js'),
  'off-copy': () => import('./kits/off-copy.js'),
  'off-mail': () => import('./kits/off-mail.js'),
  'off-phone': () => import('./kits/off-phone.js'),
  'off-visitor': () => import('./kits/off-visitor.js'),
  'off-file': () => import('./kits/off-file.js'),
  'off-privacy': () => import('./kits/off-privacy.js'),
  'off-parcel': () => import('./kits/off-parcel.js'),
  'off-sick': () => import('./kits/off-sick.js'),
  'off-notice': () => import('./kits/off-notice.js'),
  'off-doc': () => import('./kits/off-doc.js'),
  'off-staple': () => import('./kits/off-staple.js'),
  'off-news': () => import('./kits/off-news.js'),
  'off-tidy': () => import('./kits/off-tidy.js'),
};
export const hasKit = id => !!KITS[id];

// The same tasks done inside the realistic room. Anything not listed here uses the drawn scene above.
const REAL = {
  'fac-safety': () => import('./real/safety.js'),
  'fac-parts': () => import('./real/parts.js'),
  'fac-assemble': () => import('./real/assemble.js'),
  'fac-inspect': () => import('./real/inspect.js'),
  'fac-box': () => import('./real/box.js'),
  'fac-pack': () => import('./real/pack.js'),
  'fac-pallet': () => import('./real/pallet.js'),
  'fac-conveyor': () => import('./real/conveyor.js'),
  'fac-rush': () => import('./real/rush.js'),
  'fac-cleanup': () => import('./real/cleanup.js'),
  'espresso-open': () => import('./real/espresso-open.js'),
  'cafe-order': () => import('./real/cafe-order.js'),
  'cafe-latte': () => import('./real/cafe-latte.js'),
  'cafe-pastry': () => import('./real/cafe-pastry.js'),
  'cafe-table': () => import('./real/cafe-table.js'),
  'cafe-dishes': () => import('./real/cafe-dishes.js'),
  'cafe-allergy': () => import('./real/cafe-allergy.js'),
  'cafe-complaint': () => import('./real/cafe-complaint.js'),
  'cafe-stock': () => import('./real/cafe-stock.js'),
  'wash-gear': () => import('./real/wash-gear.js'),
  'wash-steamer': () => import('./real/wash-steamer.js'),
  'wash-steam': () => import('./real/wash-steam.js'),
  'wash-wax': () => import('./real/wash-wax.js'),
  'wash-wheel': () => import('./real/wash-wheel.js'),
  'wash-inside': () => import('./real/wash-inside.js'),
  'wash-mat': () => import('./real/wash-mat.js'),
  'wash-lost': () => import('./real/wash-lost.js'),
  'wash-check': () => import('./real/wash-check.js'),
  'bread-gear': () => import('./real/bread-gear.js'),
  'bread-weigh': () => import('./real/bread-weigh.js'),
  'bread-sift': () => import('./real/bread-sift.js'),
  'bread-mix': () => import('./real/bread-mix.js'),
  'bread-pan': () => import('./real/bread-pan.js'),
  'bread-bake': () => import('./real/bread-bake.js'),
  'bread-cool': () => import('./real/bread-cool.js'),
  'bread-pack': () => import('./real/bread-pack.js'),
  'bread-clean': () => import('./real/bread-clean.js'),
  'shop-ready': () => import('./real/shop-ready.js'),
  'shop-price': () => import('./real/shop-price.js'),
  'shop-tag': () => import('./real/shop-tag.js'),
  'shop-fold': () => import('./real/shop-fold.js'),
  'shop-hang': () => import('./real/shop-hang.js'),
  'shop-size': () => import('./real/shop-size.js'),
  'shop-find': () => import('./real/shop-find.js'),
  'shop-mirror': () => import('./real/shop-mirror.js'),
  'shop-pay': () => import('./real/shop-pay.js'),
  'conv-move': () => import('./real/conv-move.js'),
  'conv-check': () => import('./real/conv-check.js'),
  'conv-fill': () => import('./real/conv-fill.js'),
  'conv-cold': () => import('./real/conv-cold.js'),
  'conv-date': () => import('./real/conv-date.js'),
  'conv-table': () => import('./real/conv-table.js'),
  'conv-floor': () => import('./real/conv-floor.js'),
  'conv-trash': () => import('./real/conv-trash.js'),
  'conv-pay': () => import('./real/conv-pay.js'),
  'wheel-gear': () => import('./real/wheel-gear.js'),
  'wheel-tools': () => import('./real/wheel-tools.js'),
  'wheel-apart': () => import('./real/wheel-apart.js'),
  'wheel-steam': () => import('./real/wheel-steam.js'),
  'wheel-check': () => import('./real/wheel-check.js'),
  'wheel-air': () => import('./real/wheel-air.js'),
  'wheel-fix': () => import('./real/wheel-fix.js'),
  'wheel-park': () => import('./real/wheel-park.js'),
  'wheel-ride': () => import('./real/wheel-ride.js'),
  'farm-ready': () => import('./real/farm-ready.js'),
  'farm-soak': () => import('./real/farm-soak.js'),
  'farm-drum': () => import('./real/farm-drum.js'),
  'farm-rack': () => import('./real/farm-rack.js'),
  'farm-wash': () => import('./real/farm-wash.js'),
  'farm-pack': () => import('./real/farm-pack.js'),
  'farm-kit': () => import('./real/farm-kit.js'),
  'farm-plant': () => import('./real/farm-plant.js'),
  'farm-tidy': () => import('./real/farm-tidy.js'),
  'care-ready': () => import('./real/care-ready.js'),
  'care-tray': () => import('./real/care-tray.js'),
  'care-meal': () => import('./real/care-meal.js'),
  'care-clear': () => import('./real/care-clear.js'),
  'care-gown': () => import('./real/care-gown.js'),
  'care-crank': () => import('./real/care-crank.js'),
  'care-remote': () => import('./real/care-remote.js'),
  'care-chair': () => import('./real/care-chair.js'),
  'care-walk': () => import('./real/care-walk.js'),
  'rsp-know': () => import('./real/rsp-know.js'),
  'rsp-say': () => import('./real/rsp-say.js'),
  'rsp-proof': () => import('./real/rsp-proof.js'),
  'rsp-note': () => import('./real/rsp-note.js'),
  'rsp-help': () => import('./real/rsp-help.js'),
  'rsp-tell': () => import('./real/rsp-tell.js'),
  'rsp-1350': () => import('./real/rsp-1350.js'),
  'rsp-calm': () => import('./real/rsp-calm.js'),
  'rsp-friend': () => import('./real/rsp-friend.js'),
  'itv-look': () => import('./real/itv-look.js'),
  'itv-pack': () => import('./real/itv-pack.js'),
  'itv-intro': () => import('./real/itv-intro.js'),
  'itv-wait': () => import('./real/itv-wait.js'),
  'itv-bow': () => import('./real/itv-bow.js'),
  'itv-sit': () => import('./real/itv-sit.js'),
  'itv-talk': () => import('./real/itv-talk.js'),
  'itv-solve': () => import('./real/itv-solve.js'),
  'itv-end': () => import('./real/itv-end.js'),
  'meal-hygiene': () => import('./real/meal-hygiene.js'),
  'meal-inspect': () => import('./real/meal-inspect.js'),
  'meal-veg': () => import('./real/meal-veg.js'),
  'meal-soup': () => import('./real/meal-soup.js'),
  'meal-serveprep': () => import('./real/meal-serveprep.js'),
  'meal-allergy': () => import('./real/meal-allergy.js'),
  'meal-serve': () => import('./real/meal-serve.js'),
  'meal-milk': () => import('./real/meal-milk.js'),
  'meal-dish': () => import('./real/meal-dish.js'),
  'lib-return': () => import('./real/lib-return.js'),
  'lib-loan': () => import('./real/lib-loan.js'),
  'lib-shelve': () => import('./real/lib-shelve.js'),
  'lib-cart': () => import('./real/lib-cart.js'),
  'lib-search': () => import('./real/lib-search.js'),
  'lib-reading': () => import('./real/lib-reading.js'),
  'lib-noise': () => import('./real/lib-noise.js'),
  'lib-poster': () => import('./real/lib-poster.js'),
  'lib-kids': () => import('./real/lib-kids.js'),
};
export const hasRealKit = id => !!REAL[id];

let live = null; // the open stage
let leave = null; // stops the running task

/** Runs a hands-on task. Resolves with { quality } like the other mini-games, or { quit: true } when the student stops halfway. */
export async function runHandson(task, world) {
  let out = false;
  const left = new Promise((res) => { leave = () => { out = true; era += 1; leave = null; running = false; hush(); res({ quit: true }); }; });
  running = true;
  try {
    const r = await Promise.race([left, perform(task, world, () => out)]);
    if (r.quit) await live.close(); return r;
  } finally { leave = null; running = false; hush(); }
}

async function perform(task, world, out) {
  if (world?.openTask && REAL[task.handson.kit]) {
    let st = null;
    try {
      const [{ openReal }, kit] = await Promise.all([import('./real/stage3.js'), REAL[task.handson.kit]()]);
      st = openReal(task, world, kit.setup); if (st) return await kit.run(task, st);
    } catch (e) { if (out()) throw e; console.error('사실적인 업무 장면을 열지 못해 그림 장면으로 열어요', e); await st?.close(); }
  }
  const mod = await KITS[task.handson.kit]();
  return mod.run(task);
}
