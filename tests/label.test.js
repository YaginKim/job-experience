// 둥근 버튼의 글자: 업무 이름이 잘리지 않고 원 안에 모두 들어간다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { circleLabel, textWidth } from '../js/core/label.js';

const names = JSON.parse(readFileSync(new URL('../content/content.json', import.meta.url), 'utf8')).jobs.flatMap(j => j.tasks.map(t => t.name));

test('모든 업무 이름이 한 글자도 빠지지 않고, 읽을 만한 크기로 원 안에 들어간다', () => {
  for (const n of [...names, '업무', '불 끄기', '오븐 앞으로 가기']) { const { lines, px } = circleLabel(n, 108); assert.equal(lines.join('').replace(/\s/g, ''), n.replace(/\s/g, ''), n); assert.ok(px >= 14, `${n}: ${px}px`); assert.ok(lines.length <= 4); const r = 54; lines.forEach((t, i) => { const y = Math.abs(i - (lines.length - 1) / 2) * 1.16 * px + px * 0.46; assert.ok(Math.hypot(y, textWidth(t) * px / 2) <= r, `${n} / ${t}`); }); }
});

test('낱말 가운데에서 줄을 바꾸지 않고, 짧은 이름은 한두 줄이다', () => {
  for (const n of names) if (n.includes(' ')) for (const l of circleLabel(n).lines) for (const w of l.split(' ')) assert.ok(n.split(' ').includes(w), `${n}: ${w}`);
  assert.equal(circleLabel('업무').lines.length, 1); assert.ok(circleLabel('불 끄기').lines.length <= 2); assert.ok(circleLabel('아주아주아주아주긴한낱말').px >= 9);
});
