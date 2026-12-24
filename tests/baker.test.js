// 제과제빵사: 카페 안의 오븐 앞에서 들어가고, 그동안 카페의 하루는 멈추며, 점수는 따로 매긴다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HANDSON_KITS, TALK_KITS, jobsInside, jobsToPick, normalizeContent, validateContent } from '../js/core/content.js';
import { completeTask, createGame, newlyAppeared, summarize, tick } from '../js/core/state.js';
import { pickTarget } from '../js/world/walk.js';
import { ALLERGENS, RECIPE } from '../js/world/real/bakery-layout.js';
import { hasKit, hasRealKit } from '../js/handson/stage.js';

const content = normalizeContent(JSON.parse(readFileSync(new URL('../content/content.json', import.meta.url), 'utf8'))); const cafe = content.jobs.find(j => j.id === 'cafe'); const baker = content.jobs.find(j => j.id === 'baker');

test('제과제빵사는 직업 선택 화면이 아니라 카페의 오븐 앞에서 들어간다', () => {
  assert.deepEqual(jobsInside(content, cafe).map(j => j.id), ['baker']); assert.ok(!jobsToPick(content).includes(baker)); assert.ok(jobsToPick(content).includes(cafe)); assert.equal(cafe.place.props.find(p => p.id === baker.entry.prop).type, 'cafeoven'); assert.ok(!cafe.tasks.some(t => t.prop === baker.entry.prop), '카페 업무가 오븐에 겹치지 않는다');
  const oven = cafe.place.props.find(p => p.id === baker.entry.prop); assert.equal(pickTarget(cafe.place.props, new Set([oven.id, ...cafe.tasks.map(t => t.prop)]), oven.x - 1, oven.z, -Math.PI / 2), oven.id);
});

test('들어갈 문이 없어지면 직업 선택 화면에 다시 나온다', () => {
  const c = structuredClone(content); c.jobs.find(j => j.id === 'cafe').place.props = cafe.place.props.filter(p => p.id !== baker.entry.prop); assert.ok(jobsToPick(c).some(j => j.id === 'baker')); assert.ok(validateContent(c).warnings.some(w => w.includes('들어가는 문')));
  const d = structuredClone(content); d.jobs.find(j => j.id === 'cafe').hidden = true; assert.ok(jobsToPick(d).some(j => j.id === 'baker'));
});

test('두 하루는 따로 흐르고 점수도 따로 매긴다', () => {
  const a = createGame(cafe); const b = createGame(baker); newlyAppeared(a); const was = a.clock; for (let i = 0; i < 600; i++) tick(b, 0.5); completeTask(b, 't1', { quality: 1 });
  assert.equal(a.clock, was); assert.equal(newlyAppeared(a).length, 0, '카페에 급한 업무가 새로 나타나지 않는다'); assert.equal(summarize(a).score, 0); assert.equal(summarize(b).score, 10);
});

test('제빵실 업무 9개는 두 가지 화면이 있고, 이름표의 재료와 만드는 법이 서로 맞는다', () => {
  assert.equal(baker.tasks.length, 9); for (const t of baker.tasks) assert.ok(HANDSON_KITS[t.handson.kit] && hasKit(t.handson.kit) && hasRealKit(t.handson.kit), t.name); assert.ok(TALK_KITS.has('bread-pack'));
  const used = [...RECIPE.weigh.map(w => w[1]), ...RECIPE.add.map(w => w[1])].join(' '); for (const a of ALLERGENS) assert.ok(used.includes(a), a); const right = baker.tasks.find(t => t.id === 't8').choice.options.find(o => o.correct).text; for (const a of ALLERGENS) assert.ok(right.includes(a), a);
  const steps = readFileSync(new URL('../js/handson/kits/bread-weigh.js', import.meta.url), 'utf8'); for (const [, n, g] of RECIPE.weigh) assert.ok(steps.includes(`${n} ${g} g`), n);
});
