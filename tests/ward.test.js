// 휠마스터: 업무마다 두 가지 화면이 있고, 휠체어 치수와 압력계가 서로 맞으며, 인쇄물 자리가 겹치지 않는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HANDSON_KITS, TALK_KITS, normalizeContent, validateContent } from '../js/core/content.js';
import { hasKit, hasRealKit } from '../js/handson/stage.js';
import { AIR, WARD_ATLAS, WARD_SHEETS } from '../js/world/real/ward-layout.js';
import { MEAL_SHEETS } from '../js/world/real/meal-layout.js';
import { WC, wheelchair } from '../js/world/real/wheelchair.js';
import { Geo } from '../js/world/real/geo.js';

const content = normalizeContent(JSON.parse(readFileSync(new URL('../content/content.json', import.meta.url), 'utf8'))); const job = content.jobs.find(j => j.id === 'wheelmaster');

test('휠마스터 업무 9개는 두 가지 화면이 있고, 대화 업무에는 정답이 하나씩 있다', () => {
  assert.equal(job.tasks.length, 9); for (const t of job.tasks) { assert.ok(HANDSON_KITS[t.handson.kit] && hasKit(t.handson.kit) && hasRealKit(t.handson.kit), t.name); if (TALK_KITS.has(t.handson.kit)) assert.equal(t.choice.options.filter(o => o.correct).length, 1, t.name); } assert.deepEqual(validateContent(content).warnings.filter(w => w.includes(job.name)), []);
});

test('휠체어는 실제 크기이고, 접으면 폭이 절반 아래로 줄어든다', () => {
  const size = (f) => { const g = new Geo(); wheelchair(g, { fold: f }); const b = g.bounds(); return [b[3] - b[0], b[4], b[1]]; }; const [w, h, y] = size(0); assert.ok(w > 0.58 && w < 0.75, `폭 ${w}`); assert.ok(h > 0.85 && h < 1, `높이 ${h}`); assert.ok(Math.abs(y) < 0.01, `바닥 ${y}`); assert.ok(size(1)[0] < w * 0.7); assert.ok(Math.abs(WC.r * 2 - 0.6) < 0.02);
});

test('압력계의 초록 칸은 눈금 안에 있고, 한 번에 지나칠 만큼 좁지 않다', () => { assert.ok(AIR.from > 0 && AIR.to < AIR.top && AIR.to - AIR.from >= 8); });

test('인쇄물 자리는 서로 겹치지 않고, 급식실 소품과 같이 쓰는 그림은 같은 자리에 있다', () => {
  const r = Object.entries(WARD_SHEETS); for (const [n, [x, y, w, h]] of r) assert.ok(x >= 0 && y >= 0 && x + w <= WARD_ATLAS[0] && y + h <= WARD_ATLAS[1], n); for (let i = 0; i < r.length; i++) for (let k = i + 1; k < r.length; k++) { const [a, [x, y, w, h]] = r[i]; const [b, [p, q, s, t]] = r[k]; assert.ok(x + w <= p || p + s <= x || y + h <= q || q + t <= y, `${a} / ${b}`); }
  for (const k of ['clock', 'fire', 'sanit', 'caution']) assert.deepEqual(WARD_SHEETS[k], MEAL_SHEETS[k], k);
});
