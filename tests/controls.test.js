// 패드 조작: 달리기 버튼과 ▲ 두 번 누르기.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createControls } from '../js/world/controls.js';

function el(dir) {
  const on = {}; const cls = new Set(); const attr = {};
  return { dataset: { dir }, style: {}, on, attr, classList: { toggle: (c, v) => { if (v) cls.add(c); else cls.delete(c); }, contains: c => cls.has(c) }, setAttribute: (k, v) => { attr[k] = v; }, addEventListener: (t, f) => { (on[t] ||= []).push(f); }, removeEventListener: (t, f) => { on[t] = (on[t] || []).filter(g => g !== f); }, fire(t, id = 1) { for (const f of [...(on[t] || [])]) f({ pointerId: id, currentTarget: this, preventDefault() {} }); } };
}
function setup(t) {
  const fwd = el('fwd'); const back = el('back'); const run = el(); const win = el(); let now = 1000;
  const keep = ['window', 'document', 'matchMedia', 'performance'].map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  const put = (k, value) => Object.defineProperty(globalThis, k, { configurable: true, writable: true, value });
  put('window', win); put('matchMedia', () => ({ matches: true })); put('performance', { now: () => now });
  put('document', { ...el(), querySelectorAll: () => [fwd, back], getElementById: id => (id === 'btn-run' ? run : null) });
  t.after(() => { for (const [k, d] of keep) if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; });
  const c = createControls(el(), { rotation: { x: 0, y: 0 } }); const speed = () => Math.round(Math.abs(c.movement(1).z) * 100) / 100;
  return { c, fwd, back, run, speed, wait: ms => { now += ms; } };
}

test('달리기 버튼은 다시 누를 때까지 켜져 있다', (t) => {
  const { c, fwd, run, speed, wait } = setup(t); fwd.fire('pointerdown'); assert.equal(speed(), 2.6);
  run.fire('pointerdown', 2); assert.equal(speed(), 4.16); assert.equal(run.attr['aria-pressed'], 'true'); assert.ok(run.classList.contains('held'));
  fwd.fire('pointerup'); assert.equal(speed(), 0); wait(900); fwd.fire('pointerdown'); assert.equal(speed(), 4.16);
  c.setEnabled(false); run.fire('pointerdown', 2); c.setEnabled(true); wait(900); fwd.fire('pointerdown'); assert.equal(speed(), 4.16); // a press during a task does nothing, and the choice stays
  run.fire('pointerdown', 2); assert.equal(speed(), 2.6); assert.equal(run.attr['aria-pressed'], 'false');
});

test('▲를 빠르게 두 번 누르고 있으면 손을 뗄 때까지 달린다', (t) => {
  const { fwd, back, run, speed, wait } = setup(t);
  fwd.fire('pointerdown'); wait(80); fwd.fire('pointerup'); wait(120); fwd.fire('pointerdown'); assert.equal(speed(), 4.16); assert.ok(run.classList.contains('held'));
  fwd.fire('pointerup'); assert.ok(!run.classList.contains('held')); wait(900); fwd.fire('pointerdown'); assert.equal(speed(), 2.6); fwd.fire('pointerup'); // slowly pressed again: walks
  wait(900); back.fire('pointerdown'); back.fire('pointerup'); wait(100); back.fire('pointerdown'); assert.equal(speed(), 2.6);
});
