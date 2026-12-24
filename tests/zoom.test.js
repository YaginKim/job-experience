// 업무 화면 확대: 그림 밖이 보이지 않게 가운데를 붙잡아 둔다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { clampView, MAX_ZOOM } from '../js/handson/zoom.js';

const full = { w: 2000, h: 900 }; // a phone held sideways sees more than the 1600 of the picture
test('확대하지 않으면 언제나 한가운데이고, 배율은 정해진 만큼만', () => {
  assert.deepEqual(clampView({ s: 1, x: 10, y: 880 }, 1600, 900, full), { s: 1, x: 800, y: 450 });
  assert.equal(clampView({ s: 0.3, x: 800, y: 450 }, 1600, 900, full).s, 1); assert.equal(clampView({ s: 99, x: 800, y: 450 }, 1600, 900, full).s, MAX_ZOOM);
});
test('확대해서 끝까지 옮겨도 보이던 범위를 벗어나지 않는다', () => {
  const v = clampView({ s: 2, x: 99999, y: -99999 }, 1600, 900, full); assert.deepEqual(v, { s: 2, x: 1300, y: 225 });
  assert.equal(v.x + full.w / 2 / v.s, 1800); assert.equal(v.y - full.h / 2 / v.s, 0);
  assert.deepEqual(clampView({ s: 2, x: 700, y: 500 }, 1600, 900, full), { s: 2, x: 700, y: 500 });
});
