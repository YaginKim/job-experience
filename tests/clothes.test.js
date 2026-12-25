// 의류매장정리원: 업무마다 두 가지 화면이 있고, 천은 접은 만큼만 움직이며, 가격과 사이즈가 서로 맞는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HANDSON_KITS, TALK_KITS, normalizeContent, validateContent } from '../js/core/content.js';
import { hasKit, hasRealKit } from '../js/handson/stage.js';
import { Cloth, topSheets } from '../js/handson/real/lib/cloth.js';
import { surf } from '../js/world/real/geo.js';
import { PRICES, SHOP_SHEETS, SIZES, SHOP_ATLAS } from '../js/world/real/shop-layout.js';

const content = normalizeContent(JSON.parse(readFileSync(new URL('../content/content.json', import.meta.url), 'utf8'))); const job = content.jobs.find(j => j.id === 'clothes');

test('의류 매장 업무 9개는 두 가지 화면이 있고, 대화 업무에는 정답이 하나씩 있다', () => {
  assert.equal(job.tasks.length, 9); for (const t of job.tasks) { assert.ok(HANDSON_KITS[t.handson.kit] && hasKit(t.handson.kit) && hasRealKit(t.handson.kit), t.name); if (TALK_KITS.has(t.handson.kit)) assert.equal(t.choice.options.filter(o => o.correct).length, 1, t.name); } assert.deepEqual(validateContent(content).warnings.filter(w => w.includes(job.name)), []);
});

/** a stand-in for the 3D view: just the numbers of the mesh */
const st = { view: { mesh(g) { const a = v => ({ v, setXYZ(i, x, y, z) { v[i * 3] = x; v[i * 3 + 1] = y; v[i * 3 + 2] = z; } }); return { g, geometry: { attributes: { position: a(Float32Array.from(g.p)), normal: a(Float32Array.from(g.n)) } } }; } } };
test('티셔츠는 접은 쪽만 움직이고, 다 접으면 폭과 길이가 반듯하게 줄어든다', () => {
  const c = new Cloth(st, topSheets(surf('#d4706a', 0.9)), { wrinkle: 0 }); const box = () => { const v = c.mesh.geometry.attributes.position.v; const b = [9, 9, 9, -9, -9, -9]; for (let i = 0; i < v.length; i++) { b[i % 3] = Math.min(b[i % 3], v[i]); b[i % 3 + 3] = Math.max(b[i % 3 + 3], v[i]); } return b; };
  const a = box(); assert.ok(a[3] - a[0] > 0.75 && a[5] - a[2] > 0.6 && a[1] > -1e-6, String(a)); const R = c.fold({ p: [0.14, 0], n: [1, 0], R: 0.0065 }); R.turn = Math.PI; c.update(); const b = box(); assert.ok(b[3] < 0.16 && Math.abs(b[0] - a[0]) < 1e-3, String(b));
  c.fold({ p: [-0.14, 0], n: [-1, 0], R: 0.0125, turn: Math.PI }); c.fold({ p: [0, 0], n: [0, 1], R: 0.0215, turn: Math.PI }); c.update(); const d = box(); assert.ok(d[3] - d[0] < 0.33 && d[5] - d[2] < 0.4 && d[4] < 0.06 && d[1] > -1e-3, String(d)); assert.ok([...c.mesh.geometry.attributes.normal.v].every(Number.isFinite));
});

test('인쇄물 자리는 서로 겹치지 않고 종이 안에 있다', () => {
  const r = Object.entries(SHOP_SHEETS); for (const [n, [x, y, w, h]] of r) assert.ok(x >= 0 && y >= 0 && x + w <= SHOP_ATLAS[0] && y + h <= SHOP_ATLAS[1], n);
  for (let i = 0; i < r.length; i++) for (let k = i + 1; k < r.length; k++) { const [a, [x, y, w, h]] = r[i]; const [b, [p, q, s, t]] = r[k]; assert.ok(x + w <= p || p + s <= x || y + h <= q || q + t <= y, `${a} / ${b}`); } assert.deepEqual(SIZES.map(s => s[0]), ['S', 'M', 'L', 'XL']); assert.equal(PRICES[0][2] + PRICES[1][2], 42800);
});

test('옷에 찍힌 그림과 벽에 거는 그림에는 글자가 없다', () => {
  const PICTURES = { 'shop-': ['look', 'look2', 'care'], 'bakery-': ['bread', 'wheat'], 'meal-': ['eat', 'line'], 'wash-': ['post'], 'care-': ['art'], 'corp-': ['art', 'art2'], 'cafe-': ['posterA', 'posterB', 'posterC', 'posterD'], '': ['poster'] }; const read = k => readFileSync(new URL('../js/world/real/' + k + 'atlas.js', import.meta.url), 'utf8');
  for (const [k, names] of Object.entries(PICTURES)) for (const n of names) { const src = read(k); const a = src.indexOf("on('" + n + "',"); assert.ok(a >= 0, k + n); const rest = src.slice(a + 4); const ends = [rest.indexOf("on('"), rest.indexOf('\n')].filter(i => i > 0); assert.doesNotMatch(rest.slice(0, Math.min(...ends)), /\b(text|fit|fillText)\(/, k + n); }
  const arts = read('shop-').split('\n').filter(l => l.trim().startsWith("art('g")); assert.equal(arts.length, 4); for (const l of arts) assert.doesNotMatch(l, /\btext\(/);
});
