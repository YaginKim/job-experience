// 스팀 세차장: 차 표면의 때 그림과, 도구가 닿은 자리만 깨끗해지는지 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CarSkin, carHull, SKIN } from '../js/world/real/car-skin.js';
import { CAR, carBody } from '../js/world/real/wash-car.js';
import { CAR_NO } from '../js/world/real/wash-layout.js';
import * as SH from '../js/world/real/shaders.js';
import { Geo } from '../js/world/real/geo.js';
import { carOwner } from '../js/world/real/car-owner.js';
import { person } from '../js/world/real/meal-tools.js';
import { HANDSON_KITS, normalizeContent } from '../js/core/content.js';
import { hasKit, hasRealKit } from '../js/handson/stage.js';

const skin = new CarSkin(); skin.finish();
const near = (p, r) => skin.region(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < r);

test('자동차는 실제 크기에 가깝다 (길이 4.165, 높이 1.55)', () => {
  const g = new Geo(); carBody(g); const b = g.bounds();
  assert.ok(Math.abs(b[5] - b[2] - CAR.L) < 0.06, `길이 ${(b[5] - b[2]).toFixed(3)}`); assert.ok(Math.abs(b[4] - CAR.H) < 0.03, `높이 ${b[4].toFixed(3)}`); assert.ok(b[1] > -0.01);
});

test('화면에서 차를 향해 그은 선은 차 표면에 닿는다', () => {
  const roof = carHull().hit([0, 3, -0.4], [0, -1, 0]); assert.ok(roof && roof.p[1] > 1.4 && roof.n[1] > 0.9);
  const side = carHull().hit([3, 0.7, 0.2], [-1, 0, 0]); assert.ok(side && side.p[0] > 0.8 && side.n[0] > 0.8); assert.equal(carHull().hit([3, 3, 0], [0, 1, 0]), null);
});

test('차 겉면의 점 대부분이 제자리를 안다', () => {
  const ok = skin.ok.reduce((a, v) => a + v, 0); assert.ok(ok > SKIN.n * SKIN.n * 0.45, `${ok}`);
});

test('스팀이 닿은 자리만 깨끗해지고 다른 곳은 그대로다', () => {
  skin.fill('dirty'); const h = carHull().hit([3, 0.7, 0.2], [-1, 0, 0]).p; const here = near(h, 0.06); const there = near([0.88, 0.7, -0.6], 0.06); const was = skin.mean(there, 0); assert.ok(skin.mean(here, 0) > 0.3); assert.ok(there.length > 0);
  for (let i = 0; i < 60; i++) skin.brush(h, 0.2, (v, o, k) => { v[o] = Math.max(0, v[o] - 0.1 * k); v[o + 1] = Math.min(1, v[o + 1] + 0.1 * k); });
  assert.ok(skin.mean(here, 0) < 0.02); assert.ok(skin.mean(here, 1) > 0.9); assert.equal(skin.mean(there, 0), was);
});

test('세차장 업무마다 두 가지 화면이 있고, 차 번호는 한 가지로 쓴다', () => {
  const job = normalizeContent(JSON.parse(readFileSync(new URL('../content/content.json', import.meta.url), 'utf8'))).jobs.find(j => j.id === 'carwash');
  assert.equal(job.tasks.length, 9); for (const t of job.tasks) { assert.ok(HANDSON_KITS[t.handson.kit], t.name); assert.ok(hasKit(t.handson.kit) && hasRealKit(t.handson.kit), t.name); }
  for (const f of ['wash-lost', 'wash-check']) assert.ok(readFileSync(new URL(`../js/handson/kits/${f}.js`, import.meta.url), 'utf8').includes(CAR_NO), f);
});

test('점을 옮기는 셰이더(_VERT)는 화면 미분 함수를 쓰지 않는다', () => {
  const bad = Object.entries(SH).filter(([k, v]) => k.endsWith('VERT') && /\b(fwidth|dFdx|dFdy)\b|gl_FragCoord/.test(v)).map(([k]) => k); assert.deepEqual(bad, []);
});

test('차 주인은 다른 손님보다 통통하고, 모양이 깨진 곳이 없다', () => {
  const a = new Geo(); carOwner(a); const b = new Geo(); person(b); const belly = g => { let m = -9; for (let i = 0; i < g.count; i++) { const y = g.p[i * 3 + 1]; if (y > 0.8 && y < 0.92 && Math.abs(g.p[i * 3]) < 0.03) m = Math.max(m, g.p[i * 3 + 2]); } return m; };
  assert.ok([...a.p, ...a.n].every(Number.isFinite)); assert.ok(belly(a) > belly(b) + 0.05, `${belly(a)} ${belly(b)}`); assert.ok(Math.abs(a.bounds()[1]) < 0.01);
});
