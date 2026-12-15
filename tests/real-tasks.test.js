// 사실적인 업무 화면: 작업장의 모든 업무에 장면이 있고, 모형과 시점 계산이 성한지 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { normalizeContent } from '../js/core/content.js';
import { hasRealKit } from '../js/handson/stage.js';
import { taskLens, hull, fingerShape, VW, VH } from '../js/world/real/task-math.js';
import * as P from '../js/world/real/task-props.js';
import * as CT from '../js/world/real/cafe-tools.js';
import * as CP from '../js/world/real/cafe-props.js';
import { isReal } from '../js/world/real/rooms.js';
import { Geo } from '../js/world/real/geo.js';

const jobs = normalizeContent(JSON.parse(readFileSync(new URL('../content/content.json', import.meta.url), 'utf8'))).jobs;
const tasks = jobs.filter(j => isReal(j.place.look)).flatMap(j => j.tasks);

test('작업장의 손 업무는 모두 사실적인 장면이 있다', () => {
  const missing = tasks.filter(t => t.type === 'handson' && !hasRealKit(t.handson.kit)).map(t => t.id); assert.deepEqual(missing, []);
});

test('장면마다 순서표와 시점이 있고, 순서는 그림 화면과 같다', async () => {
  for (const f of readdirSync(new URL('../js/handson/real/', import.meta.url)).filter(f => f.endsWith('.js') && f !== 'stage3.js')) {
    const m = await import(`../js/handson/real/${f}`); const flat = await import(`../js/handson/kits/${/^(cafe|espresso)-/.test(f) ? f : `fac-${f}`}`);
    assert.equal(typeof m.run, 'function', f); assert.ok(m.setup.sheet && m.setup.icon, f); assert.deepEqual(m.setup.steps, flat.STEPS, f);
    const { eye, look, fov } = m.setup.view; assert.ok([...eye, ...look, fov].every(Number.isFinite), f); const c = taskLens(m.setup.view).project(look); assert.ok(Math.abs(c.x - VW / 2) < 1 && Math.abs(c.y - VH / 2) < 1, f);
  }
});

test('화면 좌표와 작업대 좌표를 서로 바꿔도 같은 자리다', () => {
  const lens = taskLens({ eye: [0.2, 1.5, 1.3], look: [0.1, 1, 0], fov: 44 });
  for (const p of [[0, 0.85, 0.2], [0.4, 0.85, 0.1], [-0.3, 0.85, 0.3]]) { const s = lens.project(p); const q = lens.fold(s.x, s.y, { floor: 0.85, wall: -9 }); q.forEach((v, i) => assert.ok(Math.abs(v - p[i]) < 1e-6)); }
});

test('작은 부품도 손가락으로 누를 만큼 누르는 자리가 넓다', () => {
  const s = fingerShape(hull([{ x: 100, y: 100 }, { x: 104, y: 100 }, { x: 102, y: 106 }]), 10, 84); const xs = s.map(p => p.x); const ys = s.map(p => p.y);
  assert.ok(Math.max(...xs) - Math.min(...xs) >= 80); assert.ok(Math.max(...ys) - Math.min(...ys) >= 80);
});

test('업무에 쓰는 모형에 잘못된 좌표나 법선이 없다', () => {
  const plain = ['screw', 'bolt', 'driver', 'radio', 'flatBox', 'foamBlock', 'tapeGun', 'booklet', 'filmRoll', 'stopBox', 'stopCap', 'tower', 'dummy', 'dummyHands', 'boot', 'helmet', 'chinStrap', 'goggles', 'earphones', 'slippers', 'wrench', 'scissors', 'broom', 'boxBody'];
  const all = [...plain.map(k => [k, P[k]]), ...Object.entries(P.parts), ...Object.entries(P.binPile), ...Object.entries(P.scraps), ['wholeFan', g => P.wholeFan(g)], ['cargo', g => P.cargo(g, 0.4, 0.3, 0.3, 1)], ['arm', g => P.arm(g, 1)], ['glove', g => P.glove(g, -1)], ['gloveOn', P.gloveOn(1)], ['crumbs', P.crumbs(1, 4)]];
  for (const k of ['carton', 'beanBag', 'cloth', 'clothOn', 'tissue', 'brush', 'grounds', 'tamped', 'crumb', 'valve', 'jug', 'iceBin', 'scoop', 'domeLid', 'straw', 'payCard', 'coaster', 'discardBin', 'guest']) all.push([k, CT[k]]);
  for (const k of ['pitcher', 'cup', 'saucer', 'plate', 'paperCup', 'portafilter', 'wand', 'hopper', 'tamper', 'tampMat', 'knockBox', 'dishRack', 'spongePad', 'serveTray', 'cardReader', 'pager', 'posStand', 'fridgeDoor']) all.push([k, CP[k]]);
  for (const o of [{ long: true }, { mask: null }]) all.push(['guest', g => CT.guest(g, o)]);
  for (const [name, fn] of all) {
    assert.equal(typeof fn, 'function', name); const g = new Geo(); fn(g); assert.ok(g.idx.length > 0, name); assert.ok(g.p.every(Number.isFinite), name); assert.ok(g.idx.every(i => i >= 0 && i < g.p.length / 3), name);
    for (let i = 0; i < g.n.length; i += 3) assert.ok(Math.abs(Math.hypot(g.n[i], g.n[i + 1], g.n[i + 2]) - 1) < 0.01, name);
  }
});