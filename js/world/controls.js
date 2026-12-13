// Keyboard + mouse (pointer lock or drag) + touch (joystick + drag to look).
const SPEED = 2.6;      // m/s
const LOOK = 0.0025;    // rad per px
const PITCH_MAX = 1.2;

export const isTouch = () => matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

export function createControls(canvas, camera) {
  const keys = new Set();
  const stick = { x: 0, y: 0 };
  let enabled = true;
  let dragging = null;

  const onKey = (e, down) => {
    if (!enabled) return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k = e.code;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft'].includes(k)) {
      if (down) keys.add(k); else keys.delete(k);
      if (k.startsWith('Arrow')) e.preventDefault();
    }
  };
  const kd = e => onKey(e, true); const ku = e => onKey(e, false);
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  const blur = () => keys.clear(); window.addEventListener('blur', blur);

  function look(dx, dy) {
    camera.rotation.y -= dx * LOOK;
    camera.rotation.x = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, camera.rotation.x - dy * LOOK));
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

  // on-screen joystick
  const joy = document.getElementById('joystick');
  const knob = joy?.querySelector('.knob');
  let joyId = null;
  function joyPos(e) {
    const r = joy.getBoundingClientRect();
    const cx = r.left + r.width / 2; const cy = r.top + r.height / 2; const max = r.width / 2;
    let dx = e.clientX - cx; let dy = e.clientY - cy;
    const len = Math.hypot(dx, dy); if (len > max) { dx *= max / len; dy *= max / len; }
    stick.x = dx / max; stick.y = dy / max;
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }
  const jDown = e => { if (!enabled) return; joyId = e.pointerId; joy.setPointerCapture(e.pointerId); joyPos(e); e.preventDefault(); };
  const jMove = e => { if (e.pointerId === joyId) joyPos(e); };
  const jUp = e => { if (e.pointerId === joyId) { joyId = null; stick.x = stick.y = 0; knob.style.transform = ''; } };
  if (joy) { joy.addEventListener('pointerdown', jDown); joy.addEventListener('pointermove', jMove); joy.addEventListener('pointerup', jUp); joy.addEventListener('pointercancel', jUp); }

  return {
    get enabled() { return enabled; },
    setEnabled(v) {
      enabled = v; keys.clear(); stick.x = stick.y = 0; if (knob) knob.style.transform = '';
      if (!v && document.pointerLockElement === canvas) document.exitPointerLock();
    },
    movement(dt) {
      let f = 0; let s = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) s += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) s -= 1;
      f -= stick.y; s += stick.x;
      const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
      const sp = SPEED * (keys.has('ShiftLeft') ? 1.6 : 1) * dt;
      const yaw = camera.rotation.y;
      return {
        x: (-Math.sin(yaw) * f + Math.cos(yaw) * s) * sp,
        z: (-Math.cos(yaw) * f - Math.sin(yaw) * s) * sp,
      };
    },
    dispose() {
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur);
      document.removeEventListener('mousemove', onMouseMove);
      if (joy) { joy.removeEventListener('pointerdown', jDown); joy.removeEventListener('pointermove', jMove); joy.removeEventListener('pointerup', jUp); joy.removeEventListener('pointercancel', jUp); }
      if (document.pointerLockElement === canvas) document.exitPointerLock();
    },
  };
}
