// 직장 내 괴롭힘 대처하기 · 면접 연습: 업무마다 두 가지 화면이 있고, 대화에는 정답이 있으며, 사람과 인쇄물이 바른 크기와 자리에 있다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HANDSON_KITS, TALK_KITS, normalizeContent, validateContent } from '../js/core/content.js';
import { hasKit, hasRealKit } from '../js/handson/stage.js';
import { BOW, CORP_ATLAS, CORP_SHEETS, LABOUR } from '../js/world/real/corp-layout.js';
import { MEAL_SHEETS } from '../js/world/real/meal-layout.js';
import * as P from '../js/world/real/corp-props.js';
import { Geo } from '../js/world/real/geo.js';

const content = normalizeContent(JSON.parse(readFileSync(new URL('../content/content.json', import.meta.url), 'utf8'))); const jobs = ['respect', 'interview'].map(id => content.jobs.find(j => j.id === id)); const src = f => readFileSync(new URL(`../js/handson/real/${f}.js`, import.meta.url), 'utf8');

test('두 직업의 업무 9개씩에 두 가지 화면이 있고, 대화 업무에는 정답이 하나씩 있다', () => {
  for (const job of jobs) { assert.equal(job.tasks.length, 9); for (const t of job.tasks) { assert.ok(HANDSON_KITS[t.handson.kit] && hasKit(t.handson.kit) && hasRealKit(t.handson.kit), t.name); const asks = src(t.handson.kit).includes('task.choice'); assert.equal(TALK_KITS.has(t.handson.kit), asks, `${t.name}: 관리자 화면에서 고칠 수 있는 대화`); if (asks) assert.equal(t.choice.options.filter(o => o.correct).length, 1, t.name); } assert.deepEqual(validateContent(content).warnings.filter(w => w.includes(job.name)), []); }
});

test('업무 안의 질문마다 정답과 다시 생각할 답이 함께 있다', () => {
  for (const f of ['rsp-tell', 'rsp-calm', 'rsp-friend', 'itv-wait', 'itv-bow', 'itv-talk', 'itv-solve']) { const s = src(f); const yes = (s.match(/', true, '/g) || []).length; const no = (s.match(/', false, '/g) || []).length; assert.ok(yes >= 1 && no >= yes / 2, `${f}: ${yes} / ${no}`); }
});

test('신고 전화번호는 1350이고, 인사 각도는 35~45도다', () => { assert.equal(LABOUR, '1350'); assert.deepEqual([BOW.from, BOW.to], [35, 45]); assert.ok(jobs[0].info.path.includes(LABOUR)); });

test('앉은 사람은 의자 높이에 맞고, 선 사람보다 작다', () => {
  for (const [k, who] of Object.entries(P.WHO)) { const h = (fn) => { const g = new Geo(); fn(g); const b = g.bounds(); assert.ok(b[1] > -0.005, k); return b[4]; }; const sit = h(g => P.seated(g, who)); const stand = h(g => P.standing(g, who)); assert.ok(sit > 1.2 && sit < 1.42, `${k} ${sit}`); assert.ok(stand > 1.6 && stand < 1.85, `${k} ${stand}`); }
});

test('인쇄물 자리는 서로 겹치지 않고, 같이 쓰는 그림은 급식실과 같은 자리에 있다', () => {
  const r = Object.entries(CORP_SHEETS); for (const [n, [x, y, w, h]] of r) assert.ok(x >= 0 && y >= 0 && x + w <= CORP_ATLAS[0] && y + h <= CORP_ATLAS[1], n); for (let i = 0; i < r.length; i++) for (let k = i + 1; k < r.length; k++) { const [a, [x, y, w, h]] = r[i]; const [b, [p, q, s, t]] = r[k]; assert.ok(x + w <= p || p + s <= x || y + h <= q || q + t <= y, `${a} / ${b}`); }
  for (const k of ['clock', 'fire', 'sanit', 'caution']) assert.deepEqual(CORP_SHEETS[k], MEAL_SHEETS[k], k);
});
