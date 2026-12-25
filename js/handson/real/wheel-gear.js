// 작업 준비하기 (사실적인 화면): 방수 앞치마 → 팔토시 → 장갑. 거울 속 내 모습에 하나씩 입혀요.
import { sfx, sleep, clamp } from '../stage.js';
import { STEPS } from '../kits/wheel-gear.js';
import { score } from '../kits/common.js';
import { Geo } from '../../world/real/geo.js';
import { A, P, T, person, warn } from './lib/ward.js';

const M = P.HOOK.mirror; const K = M.h / 1.84;
export const setup = { icon: '🧤', sheet: '입는 순서', steps: STEPS, view: { eye: [-0.02, 1.42, 2.05], look: [-0.06, 1.14, 0], fov: 50, table: 0.3, wall: 0.25, clear: true, room: [-1.1, 0.3, 1.1, 2.3], center: [0, 1.1, 0], ext: 1.2 } };

/** Oneself in the mirror: smaller, and as flat as the glass. */
function me(st, o) {
  const g = new Geo(); person(g, { sweater: A.tee, pants: A.jeans, gloves: o > 2, mask: null }); const n = g.count; const same = (i, s) => Math.abs(g.c[i * 3] - s.c[0]) < 1e-4 && Math.abs(g.c[i * 3 + 1] - s.c[1]) < 1e-4; const dye = (i, s) => { for (let q = 0; q < 3; q++) g.c[i * 3 + q] = s.c[q]; };
  for (let i = 0; i < n; i++) { if (o > 2 && same(i, T.nitrile)) dye(i, A.glove); else if (o > 1 && same(i, A.tee) && g.p[i * 3 + 1] > 0.88 && g.p[i * 3 + 1] < 1.12 && g.p[i * 3 + 2] > -0.21 && Math.abs(g.p[i * 3]) > 0.07) dye(i, A.sleeve); }
  if (o > 0) P.apronOn(g); for (let i = 0; i < g.p.length; i += 3) { g.p[i] = clamp(M.x + g.p[i] * K, M.x - M.w / 2 + 0.004, M.x + M.w / 2 - 0.004); g.p[i + 1] = clamp(M.y + 0.02 + g.p[i + 1] * K, M.y + 0.003, M.y + M.h - 0.003); g.p[i + 2] = M.z + 0.012 + clamp(g.p[i + 2] + 0.5, 0, 0.75) * 0.05; }
  const m = st.view.mesh(g); m.visible = false; return m;
}
export async function run(task, st) {
  const looks = [0, 1, 2, 3].map(o => me(st, o)); const show = i => looks.forEach((m, k) => { m.visible = k === i; }); show(0);
  const items = [
    { key: 'apron', geo: P.apron, at: P.HOOK.apron, name: '앞치마', to: 0.6, tip: '먼저 <em>방수 앞치마</em>를 입어요. 앞치마를 끌어 <em>거울 속 나</em>에게 가져가요 <small>스팀과 물에 옷이 젖지 않아요</small>', why: '' },
    { key: 'sleeves', geo: P.sleeves, at: P.HOOK.sleeves, name: '팔토시', to: 0.62, tip: '<em>팔토시</em>를 끼워요 <small>소매에 기름과 먼지가 묻지 않아요</small>', why: '<b>앞치마</b>를 먼저 입어요. 팔토시를 끼면 앞치마 끈을 묶기 어려워요' },
    { key: 'gloves', geo: P.gloves, at: P.HOOK.gloves, name: '장갑', to: 0.52, tip: '마지막으로 <em>장갑</em>을 껴요 <small>날카로운 바큇살과 뜨거운 스팀에서 손을 지켜요</small>', why: '장갑은 <b>맨 마지막</b>이에요. 장갑을 끼면 다른 것을 입기 어려워요' },
  ].map(o => ({ ...o, p: st.part({ geo: o.geo, at: o.at, obj: 'gear', tag: o.name, wall: 0.3, floor: 0.4, carry: { lift: 0 }, min: 120 }) }));
  const mid = p => [p.p[0] + (p.box[0] + p.box[3]) / 2, p.p[1] + (p.box[1] + p.box[4]) / 2, p.p[2]]; const homes = items.map(o => ({ at: [...o.p.p] }));
  for (const [i, o] of items.entries()) {
    st.step(i); st.allow('gear'); st.hint(o.tip); const y = M.y + M.h * o.to; const z = st.xy([M.x, y, M.z + 0.03]); st.zone('me', z.x, z.y, 95, 95); st.guide('drag', st.xy(mid(o.p)), z); let over = false; const left = items.slice(i);
    await new Promise((res) => { left.forEach(async (q, k) => { for (;;) { await st.drag(q.p, { zones: [{ ...z, r: 175 }], anchor: () => st.xy(mid(q.p)), cancel: () => over, right: k ? -1 : 0, slow: true }); if (over) return; if (!k) { over = true; res(); return; } warn(st, k === 2 || i === 1 ? items[2].why : items[1].why, 2600); await q.p.to(homes[i + k], 320); } }); });
    st.stopGuide(); st.zone('me'); o.p.lock(); await o.p.to({ at: [M.x, y - (o.p.box[1] + o.p.box[4]) / 2 * K, M.z + 0.12], s: K }, 240); o.p.remove(); show(i + 1); sfx.snap(); st.sparkle(z.x, z.y); await sleep(420);
  }
  sfx.great(); const c = st.xy([M.x, M.y + M.h - 0.1, M.z]); st.floatText(c.x, c.y, '준비 완료!'); await sleep(900);
  await st.result({ head: '작업 준비 끝! 🧤', rows: [['입은 순서', '앞치마 → 팔토시 → 장갑'], ['까닭', '뜨거운 스팀과 기름에서 몸을 지켜요'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
