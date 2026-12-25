// 편의점 알바: 업무마다 두 가지 화면이 있고, 값과 날짜가 서로 맞으며, 인쇄물 자리가 겹치지 않는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HANDSON_KITS, TALK_KITS, normalizeContent, validateContent } from '../js/core/content.js';
import { hasKit, hasRealKit } from '../js/handson/stage.js';
import { GOODS, STORE_ATLAS, STORE_SHEETS, TODAY } from '../js/world/real/store-layout.js';
import * as P from '../js/world/real/store-props.js';

const content = normalizeContent(JSON.parse(readFileSync(new URL('../content/content.json', import.meta.url), 'utf8'))); const job = content.jobs.find(j => j.id === 'store'); const src = f => readFileSync(new URL(`../js/handson/real/${f}.js`, import.meta.url), 'utf8');

test('편의점 업무 9개는 두 가지 화면이 있고, 대화 업무에는 정답이 하나씩 있다', () => {
  assert.equal(job.tasks.length, 9); for (const t of job.tasks) { assert.ok(HANDSON_KITS[t.handson.kit] && hasKit(t.handson.kit) && hasRealKit(t.handson.kit), t.name); if (TALK_KITS.has(t.handson.kit)) assert.equal(t.choice.options.filter(o => o.correct).length, 1, t.name); } assert.deepEqual(validateContent(content).warnings.filter(w => w.includes(job.name)), []);
});

test('계산대의 합계와 달력의 요일이 맞다', () => {
  const flat = readFileSync(new URL('../js/handson/kits/conv-pay.js', import.meta.url), 'utf8'); const sum = ['d1', 'c1', 't1'].reduce((a, k) => a + GOODS[k][5], 0); assert.ok(flat.includes(`${sum.toLocaleString('ko-KR')}원`)); assert.ok(src('conv-pay').includes("['d1', 'c1', 't1']"));
  const first = +src('conv-date').match(/const FIRST = (\d)/)[1]; assert.equal(new Date(2026, TODAY[0] - 1, 1).getDay(), first); assert.deepEqual(TODAY, [12, 5]);
});

test('진열대에 놓는 물건은 모두 파는 물건이고, 라면 자리에는 과자가 없다', () => {
  for (const list of [...P.NOODLE, ...P.SNACK, ...P.DRINKS, ...P.FROZEN, ...P.FRESH]) for (const k of list) assert.ok(GOODS[k], k); assert.ok(P.NOODLE.flat().every(k => 'rc'.includes(k[0]))); assert.ok(P.SNACK.flat().every(k => 'sb'.includes(k[0]))); assert.ok(P.FROZEN.flat().every(k => k[0] === 'i'));
});

test('인쇄물 자리는 서로 겹치지 않고 종이 안에 있다', () => {
  const r = Object.entries(STORE_SHEETS); for (const [n, [x, y, w, h]] of r) assert.ok(x >= 0 && y >= 0 && x + w <= STORE_ATLAS[0] && y + h <= STORE_ATLAS[1], n); for (let i = 0; i < r.length; i++) for (let k = i + 1; k < r.length; k++) { const [a, [x, y, w, h]] = r[i]; const [b, [p, q, s, t]] = r[k]; assert.ok(x + w <= p || p + s <= x || y + h <= q || q + t <= y, `${a} / ${b}`); }
});
