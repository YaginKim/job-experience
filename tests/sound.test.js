// 물·기계·스팀처럼 이어지는 소리가 업무가 끝난 뒤에도 남지 않는지 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const dirs = ['kits', 'real', 'real/lib'].map(d => new URL(`../js/handson/${d}/`, import.meta.url));
const files = dirs.flatMap(d => readdirSync(d).filter(f => f.endsWith('.js')).map(f => [f, readFileSync(new URL(f, d), 'utf8')]));

test('이어지는 소리는 끌 손잡이를 받아 두거나 길이를 정해서 낸다', () => {
  const bad = [];
  for (const [f, s] of files) for (const m of s.matchAll(/(.{0,12})sfx\.(pour|grind|pump|steam)(?:\?\.)?\(([^)]*)\)/g)) if (!/=\s*$/.test(m[1]) && !/^\d+$/.test(m[3])) bad.push(`${f}: ${m[0]}`);
  assert.deepEqual(bad, []);
});

test('업무를 하고 있지 않으면 이어지는 소리는 나지 않는다', async () => {
  let made = 0; globalThis.window = { AudioContext: class { constructor() { made += 1; } } };
  const { sfx, hush } = await import('../js/handson/stage.js');
  for (const k of ['pour', 'grind', 'pump', 'steam']) sfx[k]().stop();
  hush(); assert.equal(made, 0); delete globalThis.window;
});
