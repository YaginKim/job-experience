// 도움 손가락: 어느 업무든 가만히 있으면 다음에 만질 곳이 다시 나오게, 업무마다 "지금 맞는 것"을 화면에 알려 주는지 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const at = p => new URL(`../js/handson/${p}`, import.meta.url);
const files = [...readdirSync(at('real/')).filter(f => f.endsWith('.js') && f !== 'stage3.js').map(f => `real/${f}`), ...readdirSync(at('real/lib/')).map(f => `real/lib/${f}`), ...readdirSync(at('kits/')).filter(f => f.startsWith('off-')).map(f => `kits/${f}`)];
const src = f => readFileSync(at(f), 'utf8');
/** The text of a call from its opening bracket to the closing one. */
const call = (s, i) => { let d = 0; for (let k = s.indexOf('(', i); k < s.length; k++) { if (s[k] === '(') d++; else if (s[k] === ')' && --d === 0) return s.slice(i, k + 1); } return s.slice(i); };

test('직접 누름을 듣는 업무는 도움 손가락에게도 알려 준다', () => {
  const bad = files.filter(f => /addEventListener\('pointerdown'/.test(src(f)) && f !== 'real/lib/cafe.js' && !/st\.(help|want)\(/.test(src(f)) && !['real/conveyor.js', 'real/shop-size.js'].includes(f)); assert.deepEqual(bad, []);
});

test('놓을 곳이 여러 군데면 맞는 곳을 알려 주거나, 아무 데나 되는 곳이다', () => {
  const free = ['real/bread-pack.js', 'real/lib-kids.js', 'real/pack.js', 'real/lib/bar.js', 'real/safety.js', 'kits/off-notice.js']; const bad = [];
  for (const f of files) { const s = src(f); for (const m of s.matchAll(/st\.drag\(/g)) { const c = call(s, m.index); if (/zones: \[\{[^{}]*(\{[^{}]*\}[^{}]*)*\}\]/.test(c) || /right/.test(c) || free.includes(f)) continue; bad.push(`${f} ${c.slice(0, 80)}`); } } assert.deepEqual(bad, []);
});

test('놓을 곳이 하나라도 틀린 물건이 섞여 있으면 맞는 물건을 알려 준다', () => {
  const bad = []; for (const f of files) { const s = src(f); for (const m of s.matchAll(/st\.drag\(/g)) { const c = call(s, m.index); const next = s.slice(m.index + c.length, m.index + c.length + 330); if (!/right/.test(c) && /warn\(|addMistake/.test(next)) bad.push(`${f} ${c.slice(0, 80)}`); } } assert.deepEqual(bad, []);
});

test('여러 개 중에서 고르는 곳은 맞는 것을 알려 준다', () => {
  const bad = []; for (const f of files) { const s = src(f); for (const m of s.matchAll(/Promise\.race\(\w+\.map\(|Promise\.race\(\[[^\]]*\]\.map\(|Promise\.race\(\[st\.tap/g)) { const c = call(s, m.index); if (/st\.tap\(/.test(c) && !/right/.test(c) && f !== 'real/espresso-open.js') bad.push(`${f} ${c.slice(0, 80)}`); } } assert.deepEqual(bad, []);
});

test('문지르고 쓰는 일은 남은 곳을 알려 주거나, 처음 보여 준 길을 되풀이한다', () => {
  const again = ['real/box.js', 'real/farm-soak.js']; const bad = []; for (const f of files) { const s = src(f); for (const m of s.matchAll(/sweep\(st, \{/g)) { const c = call(s, m.index); if (!/rest/.test(c) && !/\.\.\.o\b/.test(c) && !again.includes(f)) bad.push(f); } } assert.deepEqual(bad, []);
});

test('답을 고르는 질문도 오래 두면 맞는 답이 밝아진다', () => {
  assert.match(src('kits/common.js'), /ANSWER[\s\S]*classList\.toggle\('help'/); assert.match(readFileSync(new URL('../css/style.css', import.meta.url), 'utf8'), /\.hs-choices button\.help/);
});
