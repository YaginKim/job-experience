// The lifelike people: every piece of the model is known to the game, can make its faces and has the joints the poses turn.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { LOOKS, faceFile } from '../js/world/real/people-looks.js';

const root = new URL('../', import.meta.url); const text = f => readFileSync(new URL(f, root), 'utf8');
const world = text('js/world/real/people.js'); const SKIN = [...world.match(/export const KIND = \{([^}]+)\}/)[1].matchAll(/(\w+): \d/g)].map(m => m[1]); const kit = text('js/handson/real/lib/people.js');
const names = readdirSync(new URL('assets/people/', root)).filter(n => n !== 'cloth' && n !== 'face');
const model = (n) => { const b = readFileSync(new URL(`assets/people/${n}/person.glb`, root)); assert.equal(b.toString('latin1', 0, 4), 'glTF'); return JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))); };

test('사람 모델마다 그림 파일이 다 있고, 패드에서 받을 만큼 가볍다', () => {
  assert.ok(names.length > 0);
  for (const n of names) { let sum = 0; for (const f of ['person.glb', 'skin.jpg', ...['hair', 'eye', 'lash'].map(q => faceFile(n, q))]) sum += statSync(new URL(`assets/people/${f.includes('/') ? f : `${n}/${f}`}`, root)).size; assert.ok(sum < 2.5e6, `${n}: ${sum}`); assert.ok(LOOKS[n], n); for (const p of Object.values(LOOKS[n])) if (p.pic) assert.ok(existsSync(new URL(p.pic === 'print' ? `assets/people/${n}/print.jpg` : `assets/people/cloth/${p.pic}.jpg`, root)), `${n}: ${p.pic}`); }
  assert.deepEqual(Object.keys(LOOKS).sort(), [...names].sort());
});

test('모델의 조각을 게임이 모두 알고, 표정 네 가지를 지을 수 있다', () => {
  for (const n of names) {
    const j = model(n); assert.ok(j.meshes.length > 5); for (const m of j.meshes) { const id = m.name.replace(/^p_/, ''); let p = SKIN.includes(id) || LOOKS[n][id]; if (typeof p === 'string') p = LOOKS[n][p]; assert.ok(p && typeof p !== 'string', `${n}: ${id}`); }
    for (const m of ['p_head', 'p_brows', 'p_lashes']) assert.deepEqual(j.meshes.find(q => q.name === m).extras.targetNames, ['blink', 'smile', 'open', 'sad']);
    const tris = j.meshes.reduce((a, m) => a + m.primitives.reduce((b, p) => b + j.accessors[p.indices].count / 3, 0), 0); assert.ok(tris < 60000, `${tris}`);
  }
});

test('움직임에 쓰는 관절이 뼈대에 모두 있다', () => {
  const used = [...kit.matchAll(/p\.turn\('(\w+)'( \+ e)?/g)].flatMap(m => (m[2] ? [`${m[1]}_l`, `${m[1]}_r`] : [m[1]])); assert.ok(used.length > 10);
  for (const n of names) { const have = new Set(model(n).nodes.map(q => q.name)); for (const b of [...used, 'pelvis']) assert.ok(have.has(b), b); }
});
