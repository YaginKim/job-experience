// 간병보조원: 업무마다 두 가지 화면이 있고, 이름표와 침대가 서로 맞으며, 침대가 어느 각도에서도 이불과 몸이 어긋나지 않는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HANDSON_KITS, TALK_KITS, normalizeContent, validateContent } from '../js/core/content.js';
import { hasKit, hasRealKit } from '../js/handson/stage.js';
import { CARE_ATLAS, CARE_SHEETS, PATIENTS, SITUP } from '../js/world/real/care-layout.js';
import { MEAL_SHEETS } from '../js/world/real/meal-layout.js';
import { WARD_SHEETS } from '../js/world/real/ward-layout.js';
import { BED, OVER, bed, calfTurn, quiltAt } from '../js/world/real/care-props.js';
import { Geo } from '../js/world/real/geo.js';

const content = normalizeContent(JSON.parse(readFileSync(new URL('../content/content.json', import.meta.url), 'utf8'))); const job = content.jobs.find(j => j.id === 'caregiver'); const src = f => readFileSync(new URL(`../js/handson/real/${f}.js`, import.meta.url), 'utf8');

test('간병보조원 업무 9개는 두 가지 화면이 있고, 대화 업무에는 정답이 하나씩 있다', () => {
  assert.equal(job.tasks.length, 9); for (const t of job.tasks) { assert.ok(HANDSON_KITS[t.handson.kit] && hasKit(t.handson.kit) && hasRealKit(t.handson.kit), t.name); const asks = src(t.handson.kit).includes('task.choice'); assert.equal(TALK_KITS.has(t.handson.kit), asks, t.name); if (asks) assert.equal(t.choice.options.filter(o => o.correct).length, 1, t.name); } assert.deepEqual(validateContent(content).warnings.filter(w => w.includes(job.name)), []);
});

test('환자 이름과 침대 번호는 겹치지 않고, 업무 안내와 같다', () => {
  assert.equal(new Set(PATIENTS.map(p => p.name)).size, 4); assert.deepEqual(PATIENTS.map(p => p.bed), [1, 2, 3, 4]); const label = id => job.place.props.find(p => p.id === id).label; assert.ok(label('p_bed1').includes(PATIENTS[0].name)); assert.ok(label('p_bed2').includes(PATIENTS[1].name)); assert.ok(job.tasks.find(t => t.handson.kit === 'care-meal').choice.question.includes(PATIENTS[0].name));
});

test('침대는 실제 크기이고, 등판과 무릎을 움직여도 이불이 매트리스 아래로 꺼지거나 끊기지 않는다', () => {
  const g = new Geo(); bed(g, { angle: 40, who: 1 }); const b = g.bounds(); assert.ok(b[5] - b[2] > 2 && b[5] - b[2] < 2.3); assert.ok(b[3] - b[0] > 0.95 && b[3] - b[0] < 1.1); assert.ok(b[1] > -0.01); assert.ok(OVER.h > 0.71 && OVER.h < 1.14);
  for (const a of [0, 20, 45, 70]) for (const k of [0, 15, 30]) { let last = null; for (let i = 0; i <= 60; i++) { const p = quiltAt(0.5, i / 60, a * Math.PI / 180, k * Math.PI / 180); assert.ok(p.every(Number.isFinite)); assert.ok(p[1] > BED.mat * 0.9, `${a} ${k} ${i}: ${p[1]}`); if (last) assert.ok(Math.hypot(p[1] - last[1], p[2] - last[2]) < 0.09, `${a} ${k} ${i}`); last = p; } } assert.ok(Math.abs(BED.thigh * Math.sin(0.4) - BED.calf * Math.sin(calfTurn(0.4))) < 1e-9); assert.ok(SITUP.from < SITUP.to && SITUP.to < SITUP.top);
});

test('인쇄물 자리는 서로 겹치지 않고, 같이 쓰는 그림은 같은 자리에 있다', () => {
  const r = Object.entries(CARE_SHEETS); for (const [n, [x, y, w, h]] of r) assert.ok(x >= 0 && y >= 0 && x + w <= CARE_ATLAS[0] && y + h <= CARE_ATLAS[1], n); for (let i = 0; i < r.length; i++) for (let k = i + 1; k < r.length; k++) { const [a, [x, y, w, h]] = r[i]; const [b, [p, q, s, t]] = r[k]; assert.ok(x + w <= p || p + s <= x || y + h <= q || q + t <= y, `${a} / ${b}`); }
  for (const k of ['clock', 'fire', 'sanit', 'caution']) assert.deepEqual(CARE_SHEETS[k], MEAL_SHEETS[k], k); assert.deepEqual(CARE_SHEETS.cloth, WARD_SHEETS.cloth);
});
