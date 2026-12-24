// Looking closer at a task: pinch with two fingers, the ＋/－ buttons or the mouse wheel. One finger on an empty spot
// moves the picture, and a thing carried to the edge takes the picture along, so small screens can read and reach everything.
export const MAX_ZOOM = 4;
const STEP = 1.6;     // one press of ＋
const EDGE = 0.13;    // this near the edge (share of the screen) a carried thing pulls the picture along
const PX_TAG = 13;    // name tags never get smaller than this on the screen

/** Keeps the middle of the picture where no empty border shows. full = what is visible at 1x, in picture units. */
export function clampView({ s, x, y }, W, H, full) {
  const z = Math.max(1, Math.min(MAX_ZOOM, s)); const rx = (full.w - full.w / z) / 2; const ry = (full.h - full.h / z) / 2;
  return { s: z, x: Math.max(W / 2 - rx, Math.min(W / 2 + rx, x)), y: Math.max(H / 2 - ry, Math.min(H / 2 + ry, y)) };
}

export function setupZoom({ root, svg, W, H, onView }) {
  let v = { s: 1, x: W / 2, y: H / 2 }; let gone = false; let run = 0;
  const box = document.createElement('div'); box.className = 'hs-zoom'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', '화면 확대');
  box.innerHTML = '<button type="button" data-z="in" aria-label="크게 보기">＋</button><span aria-live="polite">크게</span><button type="button" data-z="out" aria-label="작게 보기">－</button>'; root.appendChild(box);
  const [plus, minus] = box.querySelectorAll('button'); const label = box.querySelector('span');
  const unit = () => { const r = root.getBoundingClientRect(); return { r, k: Math.min(r.width / W, r.height / H) || 1 }; }; // screen px of one picture unit at 1x
  function show(next) {
    const { r, k } = unit(); v = clampView(next, W, H, { w: r.width / k, h: r.height / k });
    svg.setAttribute('viewBox', `${v.x - W / 2 / v.s} ${v.y - H / 2 / v.s} ${W / v.s} ${H / v.s}`); svg.style.setProperty('--tag', `${Math.max(21 / v.s, Math.min(42, PX_TAG / k / v.s)).toFixed(1)}px`);
    plus.disabled = v.s > MAX_ZOOM - 0.01; minus.disabled = v.s < 1.01; label.textContent = v.s < 1.01 ? '크게' : `${Math.round(v.s * 10) / 10}배`; root.classList.toggle('zoomed', v.s > 1.01); onView?.(v);
  }
  /** Zooms so that the spot under (px, py) on the screen stays where it is. */
  function around(s, px, py, from = v) {
    const { r, k } = unit(); const z = Math.max(1, Math.min(MAX_ZOOM, s)); const dx = px - r.left - r.width / 2; const dy = py - r.top - r.height / 2;
    return { s: z, x: from.x + dx / k / from.s - dx / k / z, y: from.y + dy / k / from.s - dy / k / z };
  }
  function glide(next, ms = 220) {
    const id = ++run; const a = v; const t0 = performance.now();
    const f = (now) => { if (gone || id !== run) return; const t = Math.min(1, Math.max(0, (now - t0) / ms)); const e = 1 - (1 - t) ** 3; show({ s: a.s + (next.s - a.s) * e, x: a.x + (next.x - a.x) * e, y: a.y + (next.y - a.y) * e }); if (t < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  const press = (by) => { const { r } = unit(); glide(around(v.s * by, r.left + r.width / 2, r.top + r.height / 2)); };
  plus.addEventListener('click', () => press(STEP)); minus.addEventListener('click', () => press(1 / STEP));
  root.addEventListener('wheel', (e) => { if (!svg.contains(e.target)) return; e.preventDefault(); run++; show(around(v.s * Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY)); }, { passive: false });

  // ---- fingers
  const down = new Map(); let pinch = null; let pan = null; let held = null;
  const two = () => { const [a, b] = [...down.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) }; };
  root.addEventListener('pointerdown', (e) => {
    if (!e.isTrusted && !e.zoomTest) return; if (!svg.contains(e.target)) return;
    down.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, el: e.target });
    if (down.size === 2 && e.pointerType !== 'mouse') {
      const [id, first] = [...down.entries()][0];
      if (root.classList.contains('dragging')) { if (Math.hypot(first.x - first.x0, first.y - first.y0) > 14) return; first.el.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: id, clientX: first.x0, clientY: first.y0 })); } // it was the start of a pinch, not of a drag
      held = null; pan = null; run++; pinch = { ...two(), v }; e.stopPropagation(); e.preventDefault();
    } else if (down.size === 1) held = { e, el: e.target };
  }, true);
  svg.addEventListener('pointerdown', (e) => { if (v.s > 1.01 && !pinch && down.size === 1 && !e.target.closest?.('[data-obj]')) { run++; pan = { id: e.pointerId, x: e.clientX, y: e.clientY, v }; } });
  window.addEventListener('pointermove', move, true);
  function move(e) {
    const p = down.get(e.pointerId); if (!p || (!e.isTrusted && !e.zoomTest)) return; p.x = e.clientX; p.y = e.clientY;
    if (pinch && down.size >= 2) { e.stopPropagation(); const q = two(); const { k } = unit(); const n = around(pinch.v.s * q.d / pinch.d, pinch.x, pinch.y, pinch.v); show({ s: n.s, x: n.x - (q.x - pinch.x) / k / n.s, y: n.y - (q.y - pinch.y) / k / n.s }); return; }
    if (pan && pan.id === e.pointerId) { const { k } = unit(); show({ s: pan.v.s, x: pan.v.x - (e.clientX - pan.x) / k / pan.v.s, y: pan.v.y - (e.clientY - pan.y) / k / pan.v.s }); return; }
    if (held) held = { e, el: e.target };
  }
  const lift = (e) => { if (!e.isTrusted && !e.zoomTest) return; down.delete(e.pointerId); if (down.size < 2) pinch = null; if (pan?.id === e.pointerId) pan = null; held = null; };
  window.addEventListener('pointerup', lift, true); window.addEventListener('pointercancel', lift, true);

  // ---- a carried thing near the edge
  let last = performance.now();
  const follow = (now) => {
    if (gone || !root.isConnected) { end(); return; } requestAnimationFrame(follow); const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!held || v.s < 1.01 || pinch || pan) return; const d = down.get(held.e.pointerId); if (!d || !held.el.closest?.('[data-obj]') || Math.hypot(d.x - d.x0, d.y - d.y0) < 14) return; const { r, k } = unit(); const pull = (a, size) => (a < EDGE ? a / EDGE - 1 : a > 1 - EDGE ? (a - 1) / EDGE + 1 : 0) * size;
    const px = Math.max(-1, Math.min(1, pull((held.e.clientX - r.left) / r.width, 1))); const py = Math.max(-1, Math.min(1, pull((held.e.clientY - r.top) / r.height, 1))); if (!px && !py) return;
    const was = v; const speed = 620 / k / v.s * dt; show({ s: v.s, x: v.x + px * speed, y: v.y + py * speed });
    if (was.x !== v.x || was.y !== v.y) held.el.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, cancelable: true, pointerId: held.e.pointerId, pointerType: held.e.pointerType, clientX: held.e.clientX, clientY: held.e.clientY })); // the finger rests, but the spot under it changed
  };
  const fit = new ResizeObserver(() => { if (!gone) show(v); }); fit.observe(root);
  function end() { if (gone) return; gone = true; fit.disconnect(); window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', lift, true); window.removeEventListener('pointercancel', lift, true); }
  show(v); requestAnimationFrame(follow);
  return { get view() { return v; }, reset: (ms = 220) => { if (v.s > 1.01) glide({ s: 1, x: W / 2, y: H / 2 }, ms); }, again: () => show(v), end };
}
