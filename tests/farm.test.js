import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe } from '../js/world/real/rooms.js';
import { PROP_SIZES } from '../js/world/prop-sizes.js';
import { Tracer } from '../js/world/real/tracer.js';
import { Geo } from '../js/world/real/geo.js';
import { FARM_SHEETS, FARM_ATLAS, SEEDS, PACK } from '../js/world/real/farm-layout.js';
import * as P from '../js/world/real/farm-props.js';

const place = JSON.parse(readFileSync(new URL('../content/content.json', import.meta.url), 'utf8')).jobs.find(j => j.id === 'farm').place; const size = t => PROP_SIZES[t] || [0.8, 0.6];

test('농장 인쇄물은 서로 겹치지 않고 한 장 안에 들어간다', () => {
  const r = Object.entries(FARM_SHEETS); for (const [n, [x, y, w, h]] of r) assert.ok(x >= 0 && y >= 0 && x + w <= FARM_ATLAS[0] && y + h <= FARM_ATLAS[1], n);
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const [a, [x, y, w, h]] = r[i]; const [b, [u, v, p, q]] = r[j]; assert.ok(x + w <= u || u + p <= x || y + h <= v || v + q <= y, `${a} × ${b}`); }
});

test('유리 지붕으로 햇빛이 들어와 바닥에 닿고, 지붕 면은 방 안쪽 아래를 본다', () => {
  const room = describe(place, size); const roof = room.windows.filter(w => Math.abs(w.n[1]) > 0.5); assert.equal(roof.length, 8); assert.ok(roof.every(w => w.n[1] < 0 && w.e2[1] > 0)); assert.ok(room.top > room.H);
  const tr = new Tracer(room, 5); assert.ok(tr.spots.length / 10 > 1500, String(tr.spots.length / 10)); let floor = 0; for (let i = 0; i < tr.spots.length; i += 10) if (tr.spots[i + 1] < 0.05) floor++; assert.ok(floor > 400, String(floor));
  const out = new Float32Array(40); const under = tr.probe(0.6, 1.5, 1.2, 64, out, 0); assert.ok(under < 0.2); assert.ok(out[12] > 0.05, '하늘빛');
});

test('일하는 자리가 서로 겹치지 않고 온실 안에 있다', () => {
  const box = p => { const [w, d] = size(p.type); const s = Math.abs(p.rot % 180) === 90; return [p.x - (s ? d : w) / 2, p.z - (s ? w : d) / 2, p.x + (s ? d : w) / 2, p.z + (s ? w : d) / 2]; }; const b = place.props.map(p => [p.id, ...box(p)]);
  for (const [id, x0, z0, x1, z1] of b) assert.ok(x0 > -place.width / 2 - 0.02 && x1 < place.width / 2 + 0.02 && z0 > -place.depth / 2 - 0.02 && z1 < place.depth / 2 + 0.02, id);
  for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) assert.ok(b[i][3] <= b[j][1] || b[j][3] <= b[i][1] || b[i][4] <= b[j][2] || b[j][4] <= b[i][2], `${b[i][0]} × ${b[j][0]}`);
});

test('잎은 위에서 보이는 면의 앞쪽이 위를 향한다', () => {
  const g = new Geo(); P.blade(g, 0, 0, 0, 0.4, 0.3, 0.05, 0.03, P.F.leaf, 0.2); let up = 0; for (let i = 0; i < g.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => [0, 1, 2].map(q => g.p[g.idx[i + k] * 3 + q])); const u = b.map((v, k) => v - a[k]); const v = c.map((w, k) => w - a[k]); const ny = u[2] * v[0] - u[0] * v[2]; if (ny * g.n[g.idx[i] * 3 + 1] > 0) up++; } assert.equal(up, g.idx.length / 3);
});

test('모둠 새싹의 무게와 씨앗 네 가지가 정해져 있다', () => { assert.equal(PACK.grams, 100); assert.equal(new Set(SEEDS.map(s => s.key)).size, 4); });
