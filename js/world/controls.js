// Keyboard + mouse (pointer lock or drag) + touch (on-screen move/turn buttons, drag to look).
const SPEED = 2.6;      // m/s
const RUN = 1.6;        // times as fast while running (Shift, the run button, or ▲ pressed twice)
const TWICE = 350;      // ms between two presses of ▲ that count as one double press
const TURN = 1.9;       // rad/s for the on-screen turn buttons
const LOOK = 0.0025;    // rad per px
const PITCH_MAX = 1.2;

export const isTouch = () => matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

export function createControls(canvas, camera, { pitchMax = PITCH_MAX } = {}) {
  const keys = new Set();
  const pad = new Set(); // on-screen buttons held: fwd, back, left, right
  let enabled = true;
  let jumpQueued = false;
  let running = false; // the run button is on: stays on until it is pressed again
  let dash = false; let lastFwd = -Infinity; // ▲ pressed twice: runs until the finger lets go
  let dragging = null;

  const onKey = (e, down) => {
    if (!enabled) return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k = e.code;
    if (k === 'Space') { e.preventDefault(); if (down && !e.repeat) jumpQueued = true; return; }
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft'].includes(k)) {
      if (down) keys.add(k); else keys.delete(k);
      if (k.startsWith('Arrow')) e.preventDefault();
    }
  };
  const kd = e => onKey(e, true); const ku = e => onKey(e, false);
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  const blur = () => { keys.clear(); pad.clear(); syncPad(); }; window.addEventListener('blur', blur);

  function look(dx, dy) {
    camera.rotation.y -= dx * LOOK;
    camera.rotation.x = Math.max(-pitchMax, Math.min(pitchMax, camera.rotation.x - dy * LOOK));
  }

  // mouse
  const onClick = () => { if (enabled && !isTouch() && canvas.requestPointerLock) canvas.requestPointerLock(); };
  const onMouseMove = e => { if (enabled && document.pointerLockElement === canvas) look(e.movementX, e.movementY); };
  canvas.addEventListener('click', onClick);
  document.addEventListener('mousemove', onMouseMove);

  // touch / pen drag to look (anywhere on canvas)
  const onDown = e => { if (!enabled || e.pointerType === 'mouse') return; dragging = { id: e.pointerId, x: e.clientX, y: e.clientY }; canvas.setPointerCapture?.(e.pointerId); };
  const onMove = e => { if (dragging && e.pointerId === dragging.id) { look((e.clientX - dragging.x) * 1.6, (e.clientY - dragging.y) * 1.6); dragging.x = e.clientX; dragging.y = e.clientY; } };
  const onUp = e => { if (dragging && e.pointerId === dragging.id) dragging = null; };
  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp);
  canvas.style.touchAction = 'none';

  // on-screen buttons: each button tracks its own finger, so move + turn work together
  const padButtons = [...document.querySelectorAll('#dpad [data-dir]')];
  const runBtn = document.getElementById('btn-run');
  function syncPad() {
    if (!pad.has('fwd')) dash = false;
    padButtons.forEach(b => b.classList.toggle('held', pad.has(b.dataset.dir)));
    runBtn?.classList.toggle('held', running || dash); runBtn?.setAttribute('aria-pressed', String(running));
  }
  const holders = new Map(); // pointerId -> dir
  const pDown = e => {
    if (!enabled) return;
    e.preventDefault();
    const dir = e.currentTarget.dataset.dir;
    if (dir === 'fwd') { const now = performance.now(); if (now - lastFwd < TWICE) dash = true; lastFwd = now; }
    holders.set(e.pointerId, dir); pad.add(dir); syncPad();
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const pUp = e => {
    const dir = holders.get(e.pointerId); if (!dir) return;
    holders.delete(e.pointerId);
    if (![...holders.values()].includes(dir)) pad.delete(dir);
    syncPad();
  };
  const noMenu = e => e.preventDefault();
  for (const b of padButtons) {
    b.addEventListener('pointerdown', pDown); b.addEventListener('pointerup', pUp);
    b.addEventListener('pointercancel', pUp); b.addEventListener('lostpointercapture', pUp);
    b.addEventListener('contextmenu', noMenu);
  }
  const rDown = e => { e.preventDefault(); if (!enabled) return; running = !running; syncPad(); };
  runBtn?.addEventListener('pointerdown', rDown); runBtn?.addEventListener('contextmenu', noMenu); syncPad();
  const jumpBtn = document.getElementById('btn-jump');
  const jDown = e => { e.preventDefault(); if (enabled) jumpQueued = true; };
  jumpBtn?.addEventListener('pointerdown', jDown);
  jumpBtn?.addEventListener('contextmenu', noMenu);

  return {
    get enabled() { return enabled; },
    setEnabled(v) {
      enabled = v; keys.clear(); pad.clear(); holders.clear(); syncPad(); jumpQueued = false;
      if (!v && document.pointerLockElement === canvas) document.exitPointerLock();
    },
    consumeJump() { const j = jumpQueued; jumpQueued = false; return j; },
    movement(dt) {
      if (pad.has('left')) camera.rotation.y += TURN * dt;
      if (pad.has('right')) camera.rotation.y -= TURN * dt;
      let f = 0; let s = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp') || pad.has('fwd')) f += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown') || pad.has('back')) f -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) s += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) s -= 1;
      const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
      const sp = SPEED * (keys.has('ShiftLeft') || running || dash ? RUN : 1) * dt;
      const yaw = camera.rotation.y;
      return {
        x: (-Math.sin(yaw) * f + Math.cos(yaw) * s) * sp,
        z: (-Math.cos(yaw) * f - Math.sin(yaw) * s) * sp,
      };
    },
    dispose() {
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur);
      document.removeEventListener('mousemove', onMouseMove);
      for (const b of padButtons) {
        b.removeEventListener('pointerdown', pDown); b.removeEventListener('pointerup', pUp);
        b.removeEventListener('pointercancel', pUp); b.removeEventListener('lostpointercapture', pUp);
        b.removeEventListener('contextmenu', noMenu);
      }
      jumpBtn?.removeEventListener('pointerdown', jDown); jumpBtn?.removeEventListener('contextmenu', noMenu);
      runBtn?.removeEventListener('pointerdown', rDown); runBtn?.removeEventListener('contextmenu', noMenu);
      running = false; pad.clear(); syncPad();
      if (document.pointerLockElement === canvas) document.exitPointerLock();
    },
  };
}
