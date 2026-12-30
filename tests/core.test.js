import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHM, formatHM } from '../js/core/time.js';
import { validateContent, normalizeJob, normalizeContent, bgmTracks } from '../js/core/content.js';
import { DEFAULT_VOLUME, bgmGain, speechDuck, getVolume, setVolume, isMuted, setMuted, onVolume } from '../js/core/volume.js';
import {
  createGame, tick, availableTasks, newlyAppeared, completeTask, isDayOver, summarize, dueAt, opensAt, gate,
} from '../js/core/state.js';

function sampleJob(extra = {}) {
  return normalizeJob({
    id: 'cafe', name: '카페', dayStart: '09:00', dayEnd: '11:00', realMinutes: 4,
    place: { width: 10, depth: 8, props: [{ id: 'p1', type: 'counter', x: 0, z: 0 }, { id: 'p2', type: 'counter', x: 3, z: 0 }] },
    tasks: [
      { id: 't1', name: '주문 받기', prop: 'p1', type: 'choice', minutes: 10, skill: '소통',
        choice: { question: 'q', options: [{ text: 'a', correct: true }, { text: 'b' }] } },
      { id: 't2', name: '청소', prop: 'p1', type: 'hold', minutes: 15, skill: '꼼꼼함', deadline: '09:30' },
      { id: 't3', name: '단체 주문', prop: 'p2', type: 'sequence', minutes: 20, skill: '소통', appearAt: '10:00',
        sequence: { prompt: 'p', steps: ['a', 'b', 'c'] } },
    ],
    dialogue: [],
    ...extra,
  });
}

test('parseHM / formatHM round trip', () => {
  assert.equal(parseHM('09:30'), 570);
  assert.equal(formatHM(570), '09:30');
  assert.equal(formatHM(parseHM('13:05')), '13:05');
  assert.equal(formatHM(61.9), '01:01');
});

test('clock advances so the whole day takes realMinutes', () => {
  const g = createGame(sampleJob());
  assert.equal(g.clock, 540);
  tick(g, 60); // 1 real minute of 4 → 30 game minutes of 120
  assert.equal(Math.round(g.clock), 570);
});

test('tasks with appearAt are hidden until then and announced once', () => {
  const g = createGame(sampleJob());
  assert.deepEqual(newlyAppeared(g).map(t => t.id), ['t1']); assert.equal(gate(g).id, 't1'); // getting ready comes first
  completeTask(g, 't1'); assert.equal(gate(g), null);
  assert.deepEqual(newlyAppeared(g).map(t => t.id), ['t2']);
  assert.deepEqual(newlyAppeared(g), []);
  assert.deepEqual(availableTasks(g).map(t => t.id), ['t2']);
  g.clock = parseHM('10:00');
  assert.deepEqual(newlyAppeared(g).map(t => t.id), ['t3']);
  // t2's deadline (09:30, moved to 09:40 because it only showed up at 09:10) has passed by 10:00
  assert.deepEqual(availableTasks(g).map(t => t.id), ['t3']);
});

test('돌발 업무는 같은 자리의 앞선 업무를 마쳐야 나타나고, 늦어진 만큼 마감도 밀린다', () => {
  const base = { type: 'hold', minutes: 10, prop: 'p1' };
  const g = createGame(sampleJob({ tasks: [{ ...base, id: 'a', name: 'a' }, { ...base, id: 'b', name: 'b', appearAt: '09:20', deadline: '09:40' }, { ...base, id: 'c', name: 'c', appearAt: '09:30' }, { ...base, id: 'far', name: 'far', prop: 'p2', appearAt: '09:20', deadline: '09:40' }] }));
  const now = () => availableTasks(g).map(t => t.id); g.job.tasks.unshift({ ...base, id: 'ready', name: 'ready', prop: 'p3', minutes: 0 }); completeTask(g, 'ready');
  g.clock = parseHM('09:50'); assert.deepEqual(now(), ['a']); assert.equal(isDayOver(g), false); // b waits and is not missed; elsewhere the clock decides
  completeTask(g, 'a'); assert.equal(g.clock, parseHM('10:00')); assert.deepEqual(now(), ['b']); assert.equal(dueAt(g, g.job.tasks[2]), parseHM('10:20'));
  g.clock = parseHM('10:21'); assert.deepEqual(now(), ['c']); assert.deepEqual(summarize(g).missed.map(t => t.id), ['b', 'far']);
  completeTask(g, 'c'); assert.equal(isDayOver(g), true);
});

test('모든 직업에서 돌발 업무는 한 자리에 다른 업무와 함께 떠 있지 않다', async () => {
  const { readFile } = await import('node:fs/promises');
  const c = normalizeContent(JSON.parse(await readFile(new URL('../content/content.json', import.meta.url), 'utf8'))); let seen = 0; for (const j of c.jobs) { const g = createGame(j); g.clock = g.end - 1; assert.deepEqual(availableTasks(g).map(t => t.id), [j.tasks[0].id], j.id); }
  for (const j of c.jobs) for (const order of [l => l[0], l => l.at(-1), () => null]) {
    const g = createGame(j);
    for (let m = 0; m < 400 && !isDayOver(g); m++) {
      const av = availableTasks(g); for (const t of av) if (t.appearAt && t.prop) { seen += 1; assert.deepEqual(av.filter(o => o.prop === t.prop).map(o => o.name), [t.name], `${j.id} ${g.clock}`); }
      const t = m % 7 === 6 && order(av); if (t) completeTask(g, t.id); else g.clock = Math.min(g.end, g.clock + 1);
    }
    assert.ok(isDayOver(g), j.id); if (order(['x'])) for (const t of summarize(g).missed) assert.ok(Number.isFinite(opensAt(g, t)), `${j.id} ${t.name}`); // whoever keeps working gets to see every task
  }
  assert.ok(seen > 20);
});

test('completing a task jumps the clock and scores by quality and skill', () => {
  const g = createGame(sampleJob());
  completeTask(g, 't1', { quality: 1 });
  assert.equal(g.clock, 550);
  completeTask(g, 't2', { quality: 0.5 });
  const s = summarize(g);
  assert.deepEqual(s.done.map(t => t.id), ['t1', 't2']);
  assert.equal(s.score, 15);
  assert.equal(s.maxScore, 30);
  assert.deepEqual(s.skills['소통'], { got: 10, max: 20 });
  assert.deepEqual(s.skills['꼼꼼함'], { got: 5, max: 10 });
  assert.ok(!availableTasks(g).some(t => t.id === 't1'));
});

test('a task past its deadline is missed and cannot be done', () => {
  const g = createGame(sampleJob()); completeTask(g, 't1');
  g.clock = parseHM('09:41');
  tick(g, 0);
  assert.ok(!availableTasks(g).some(t => t.id === 't2'));
  assert.deepEqual(summarize(g).missed.map(t => t.id), ['t2']);
});

test('day is over at dayEnd, or when every task is resolved', () => {
  const g = createGame(sampleJob());
  assert.equal(isDayOver(g), false);
  g.clock = parseHM('11:00');
  tick(g, 0);
  assert.equal(isDayOver(g), true);
  assert.deepEqual(summarize(g).missed.map(t => t.id).sort(), ['t1', 't2', 't3']);
});

test('validateContent: duplicate ids are errors, missing prop is a warning', () => {
  const job = sampleJob();
  job.tasks.push({ ...job.tasks[0] });
  job.tasks[1].prop = 'nope';
  const r = validateContent({ jobs: [job, { ...sampleJob() }] });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some(e => e.includes('t1')));
  assert.ok(r.errors.some(e => e.includes('cafe')));
  assert.ok(r.warnings.some(w => w.includes('nope')));
});

test('normalizeJob fills defaults', () => {
  const j = normalizeJob({ id: 'x', name: 'X' });
  assert.equal(j.dayStart, '09:00');
  assert.equal(j.realMinutes, 8);
  assert.deepEqual(j.tasks, []);
  assert.ok(j.place.width > 0);
  assert.deepEqual(j.reflection.length, 2);
  // jobs saved before floor/wall styles existed still get a floor and wall look
  assert.equal(j.place.floorStyle, 'tile');
  assert.equal(j.place.wallStyle, 'paint');
});

test('shipped content.json is valid and every task is reachable', async () => {
  const { readFile } = await import('node:fs/promises');
  const raw = JSON.parse(await readFile(new URL('../content/content.json', import.meta.url), 'utf8'));
  const c = normalizeContent(raw);
  const r = validateContent(c);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
  assert.deepEqual(c.jobs.map(j => j.id), ['assembly', 'cafe', 'baker', 'library', 'schooloffice', 'cafeteria', 'carwash', 'clothes', 'store', 'wheelmaster', 'caregiver', 'farm', 'respect', 'interview']);
  for (const j of c.jobs) {
    for (const p of j.place.props) {
      assert.ok(Math.abs(p.x) <= j.place.width / 2 && Math.abs(p.z) <= j.place.depth / 2, `${j.id}/${p.id} outside room`);
    }
    const total = j.tasks.reduce((a, t) => a + t.minutes, 0);
    const day = parseHM(j.dayEnd) - parseHM(j.dayStart);
    assert.ok(total < day * 0.75, `${j.id}: tasks take ${total} of ${day} minutes`);
  }
});

test('BGM: a place plays its picked tracks in order, unknown ones drop out', () => {
  const c = normalizeContent({ music: { tracks: [{ id: 'a', name: 'A', file: 'a.mp3' }, { id: 'b', file: 'b.mp3' }, { id: 'no-file' }], select: ['b', 'gone', 'a'] }, jobs: [{ id: 'x', bgm: ['a', 'no-file'] }, { id: 'y' }] });
  assert.deepEqual(bgmTracks(c, 'select').map(t => t.id), ['b', 'a']);
  assert.deepEqual(bgmTracks(c, 'report'), []);
  assert.deepEqual(bgmTracks(c, c.jobs[0]).map(t => t.id), ['a']);
  assert.deepEqual(bgmTracks(c, c.jobs[1]), []);
  assert.deepEqual(bgmTracks(normalizeContent({}), 'select'), []); // content saved before BGM existed
});

test('BGM volume: 5% everywhere by default, 1% while somebody speaks', () => {
  assert.deepEqual(DEFAULT_VOLUME, { menu: 5, bgm: 5, env: 100 });
  assert.equal(bgmGain('select'), 0.05); assert.equal(bgmGain('job'), 0.05); assert.equal(bgmGain('report'), 0.05);
  assert.equal(bgmGain('job', 25), 0.25);
  assert.equal(bgmGain('job', 50), 0.5);
  assert.equal(bgmGain('job', 100), 1);
  assert.equal(bgmGain('select', 50), 0.5);
  assert.equal(bgmGain('report', 25), 0.25);
  assert.equal(bgmGain('report', 100), 1);
  assert.equal(bgmGain('report', 0), 0);
  for (const v of [100, 50, 25, 5]) assert.ok(Math.abs(bgmGain('job', v) * speechDuck(bgmGain('job', v)) - 0.01) < 1e-9);
  assert.equal(speechDuck(0.01), 1); // already quieter than that
  assert.equal(speechDuck(0), 1);
});

test('모두 끄기 silences everything and keeps the sizes; moving a slider up brings the sound back', () => {
  const seen = []; onVolume((k, v) => seen.push([k, v]));
  setMuted(true); assert.equal(isMuted(), true); assert.equal(bgmGain('select'), 0); assert.equal(bgmGain('job'), 0); assert.equal(getVolume('bgm'), 5);
  assert.deepEqual(seen, [['menu', 0], ['bgm', 0], ['env', 0]]);
  setVolume('menu', 40); assert.equal(isMuted(), false); assert.equal(bgmGain('select'), 0.4); assert.equal(bgmGain('job'), 0.05);
  setVolume('menu', 5);
});

test('music sizes saved under the old louder defaults are forgotten once; the other choices and later sizes stay', async () => {
  const was = Object.getOwnPropertyDescriptor(globalThis, 'localStorage'); const read = async (saved, tag) => { Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => JSON.stringify(saved), setItem() {} } }); const m = await import(`../js/core/volume.js?${tag}`); return [m.getVolume('menu'), m.getVolume('bgm'), m.getVolume('env'), m.isMuted()]; };
  try {
    assert.deepEqual(await read({ menu: 100, bgm: 25, env: 60, muted: true, rev: 2 }, 'old'), [5, 5, 60, true]);
    assert.deepEqual(await read({ menu: 30, bgm: 0, env: 80, muted: false, rev: 3 }, 'new'), [30, 0, 80, false]);
  } finally { if (was) Object.defineProperty(globalThis, 'localStorage', was); else delete globalThis.localStorage; }
});

test('the sound card names the music being played', async () => {
  const { trackLine } = await import('../js/ui/sound.js');
  assert.equal(trackLine({ name: 'Uijeongbu campanella freestyle', by: 'letsrwk' }), '현재 재생중인 BGM🎵: Uijeongbu campanella freestyle - letsrwk');
  assert.equal(trackLine({ name: '새 음원', by: '' }), '현재 재생중인 BGM🎵: 새 음원'); assert.equal(trackLine(null), '');
});

test('every shipped BGM file exists and every screen has music', async () => {
  const { readFile } = await import('node:fs/promises'); const { existsSync } = await import('node:fs');
  const c = normalizeContent(JSON.parse(await readFile(new URL('../content/content.json', import.meta.url), 'utf8')));
  for (const t of c.music.tracks) assert.ok(existsSync(new URL(`../${t.file}`, import.meta.url)), t.file);
  for (const p of ['select', 'report', ...c.jobs]) assert.ok(bgmTracks(c, p).length, p.id || p);
});

test('every 3D model a prop uses is in assets/models', async () => {
  const { existsSync } = await import('node:fs');
  const { PROP_MODELS } = await import('../js/world/prop-models.js');
  const missing = [];
  for (const [type, spec] of Object.entries(PROP_MODELS)) {
    for (const p of spec.parts) if (!existsSync(new URL(`../assets/models/${p.f}.glb`, import.meta.url))) missing.push(`${type}: ${p.f}`);
  }
  assert.deepEqual(missing, []);
});

test('hands-on tasks keep their scene name, and an unknown scene is a warning', () => {
  const j = normalizeJob({ id: 'x', name: 'X', tasks: [
    { id: 'a', name: '머신 준비', type: 'handson', handson: { kit: 'espresso-open' }, sequence: { steps: ['1', '2'] } },
    { id: 'b', name: '없는 장면', type: 'handson', handson: { kit: 'nope' } },
  ] });
  assert.equal(j.tasks[0].type, 'handson');
  assert.equal(j.tasks[0].handson.kit, 'espresso-open');
  const v = validateContent({ jobs: [j] });
  const scene = v.warnings.filter(w => w.includes('직접 해 보기 장면'));
  assert.equal(scene.length, 1);
  assert.ok(scene[0].includes('없는 장면'));
});
