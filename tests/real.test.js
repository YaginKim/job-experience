// 사실적인 화면: 구워 둔 빛 파일이 지금 배치와 맞는지, 모형과 걷기 규칙이 성한지 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeContent } from '../js/core/content.js';
import { PROP_SIZES } from '../js/world/prop-sizes.js';
import { footprint, collide, pickTarget } from '../js/world/walk.js';
import { isReal, describe as describeRoom, layoutKey, packCharts } from '../js/world/real/rooms.js';
import { readBake, rgb9e5, half, unhalf } from '../js/world/real/baker.js';
import { probeGrid } from '../js/world/real/tracer.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url));
const jobs = normalizeContent(JSON.parse(read('content/content.json').toString('utf8'))).jobs;
const real = jobs.filter(j => isReal(j.place.look));
const sizeOf = t => PROP_SIZES[t];

test('사실적인 화면을 쓰는 직업은 조립 작업장, 카페, 도서관, 급식실, 스팀 세차장, 제빵실, 의류 매장, 편의점, 휠체어 정비실, 병실, 회사 사무실, 면접실이다', () => {
  assert.deepEqual(real.map(j => j.id).sort(), ['assembly', 'baker', 'cafe', 'cafeteria', 'caregiver', 'carwash', 'clothes', 'farm', 'interview', 'library', 'respect', 'store', 'wheelmaster']);
});

test('구워 둔 빛 파일이 현재 배치와 맞는다 (다르면 node tools/bake.js)', () => {
  const keys = JSON.parse(read('assets/baked/index.json').toString('utf8'));
  for (const job of real) {
    const key = layoutKey(job.place); assert.ok(keys.includes(key), `${job.name}: ${key} 파일이 없어요`);
    const raw = read(`assets/baked/${key}.bin`); const b = readBake(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
    const room = describeRoom(job.place, sizeOf); const page = packCharts(room.charts); const grid = probeGrid(room);
    assert.deepEqual([b.key, b.w, b.h, b.grid], [key, page.width, page.height, [grid.nx, grid.ny, grid.nz]]);
    assert.equal(b.ao.$statics.length, room.statics.count);
    for (const p of room.props) assert.equal(b.ao[p.type].length, p.geo.count, p.type);
  }
});

test('모형에 잘못된 좌표나 법선이 없다', () => {
  for (const job of real) {
    const room = describeRoom(job.place, sizeOf);
    for (const g of [room.statics, room.flat, ...room.shell.map(s => s.geo), ...room.props.map(p => p.geo)]) {
      assert.ok(g.p.every(Number.isFinite)); assert.ok(g.idx.every(i => i >= 0 && i < g.count));
      for (let i = 0; i < g.n.length; i += 3) assert.ok(Math.abs(Math.hypot(g.n[i], g.n[i + 1], g.n[i + 2]) - 1) < 0.01);
    }
  }
});

test('소품을 옮기면 빛 열쇠가 달라진다', () => {
  const place = structuredClone(real[0].place); const a = layoutKey(place); place.props[0].x += 0.1;
  assert.notEqual(layoutKey(place), a);
});

test('빛 숫자를 줄여 담아도 값이 유지된다', () => {
  for (const v of [0.01, 0.37, 1, 14.5]) assert.ok(Math.abs(unhalf(half(v)) - v) / v < 0.002);
  const p = rgb9e5(1, 0.5, 0.25); const e = 2 ** ((p >>> 27) - 24);
  assert.ok(Math.abs((p & 511) * e - 1) < 0.01); assert.ok(Math.abs(((p >>> 18) & 511) * e - 0.25) < 0.01);
});

test('소품을 뚫고 지나가지 않고, 바라보는 업무를 고른다', () => {
  const box = { id: 'a', type: 'box', x: 0, z: 0, rot: 0 }; const f = footprint(box);
  const [x, z] = collide(0.05, f.maxZ - 0.02, 10, 10, [f]); assert.ok(x < f.minX - 0.29 || x > f.maxX + 0.29 || z > f.maxZ + 0.29 || z < f.minZ - 0.29);
  const ids = new Set(['a']);
  assert.equal(pickTarget([box], ids, 0, 1.6, 0), 'a'); assert.equal(pickTarget([box], ids, 0, 1.9, Math.PI), null);
});
