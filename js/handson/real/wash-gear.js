// 보호 장비 착용 (사실적인 화면): 장화 → 방수 앞치마 → 마스크·보안경 → 고무장갑. 거울 속 내 모습에 하나씩 입혀요.
import { sfx, sleep, clamp } from '../stage.js';
import { STEPS } from '../kits/wash-gear.js';
import { score } from '../kits/common.js';
import { Geo } from '../../world/real/geo.js';
import { P, worker } from './lib/wash.js';

const G = P.GEAR; const [X0, X1, Y0, Y1] = G.mirror; const K = (Y1 - Y0) / 1.88; const CX = (X0 + X1) / 2;
export const setup = { icon: '🥽', sheet: '장비 입는 순서', steps: STEPS, view: { eye: [0.12, 1.42, 2.25], look: [0.06, 1.0, 0], fov: 50, table: 0.2, wall: 0.3, clear: true, room: [-1.2, 0.4, 1.4, 2.4], center: [0, 1, 0.1], ext: 1.3 } };

/** Oneself in the mirror: smaller, and as flat as the glass. */
function me(st, o) { const g = new Geo(); worker(g, o); for (let i = 0; i < g.p.length; i += 3) { g.p[i] = clamp(CX + g.p[i] * K, X0 + 0.004, X1 - 0.004); g.p[i + 1] = clamp(Y0 + g.p[i + 1] * K, Y0 + 0.003, Y1 - 0.003); g.p[i + 2] = 0.038 + clamp(g.p[i + 2] + 0.5, 0, 0.75) * 0.05; } const m = st.view.mesh(g); m.visible = false; return m; }
export async function run(task, st) {
  const none = { apron: false, boots: false, gloves: false, goggles: false, mask: null }; const looks = [none, { ...none, boots: true }, { ...none, boots: true, apron: true }, { ...none, boots: true, apron: true, goggles: true, mask: undefined }, { boots: true, apron: true, goggles: true, gloves: true, mask: undefined }].map(o => me(st, o)); const show = (i) => looks.forEach((m, k) => { m.visible = k === i; }); show(0);
  const items = [
    { key: 'boots', name: '장화', geo: (g) => { for (const a of [-1, 1]) g.at(a * 0.085, 0, 0, () => P.boot(g)); }, at: G.boots, to: 0.12, tip: '먼저 <em>장화</em>를 신어요. 장화를 끌어 <em>거울 속 나</em>에게 가져가요 <small>뜨거운 물과 미끄러운 바닥에서 발을 지켜요</small>' },
    { key: 'apron', name: '앞치마', geo: P.apron, at: G.apron, to: 0.62, tip: '<em>방수 앞치마</em>를 입어요 <small>스팀과 물이 옷에 스며들지 않아요</small>' },
    { key: 'mask', name: '마스크와 보안경', geo: P.maskSet, at: G.mask, to: 0.88, tip: '<em>마스크와 보안경</em>을 써요 <small>스팀과 먼지에서 눈과 코를 지켜요</small>' },
    { key: 'gloves', name: '고무장갑', geo: P.glovePair, at: G.gloves, to: 0.52, tip: '마지막으로 팔꿈치까지 오는 <em>고무장갑</em>을 껴요 <small>장갑을 먼저 끼면 다른 장비를 입기 어려워요</small>' },
  ].map(o => ({ ...o, p: st.part({ geo: o.geo, at: o.at, obj: o.key, tag: o.name, wall: 0.42, floor: 0.4, carry: { lift: 0 }, min: 110 }) }));
  for (const [i, o] of items.entries()) {
    st.step(i); st.scene.appendChild(o.p.el); st.allow(o.key); st.hint(o.tip); const y = Y0 + (Y1 - Y0) * o.to; const z = st.xy([CX, y, 0.05]); st.zone('me', z.x, z.y, 95, 95); const b = o.p.box; const mid = st.xy([o.at[0] + (b[0] + b[3]) / 2, o.at[1] + (b[1] + b[4]) / 2, o.at[2]]); st.guide('drag', mid, z);
    await st.drag(o.p, { zones: [{ ...z, r: 175 }], anchor: () => st.xy([o.p.p[0] + (b[0] + b[3]) / 2, o.p.p[1] + (b[1] + b[4]) / 2, o.p.p[2]]) }); st.stopGuide(); st.zone('me'); o.p.lock(); await o.p.to({ at: [CX, y - (b[1] + b[4]) / 2 * K, 0.12], s: K }, 240); o.p.remove(); show(i + 1); sfx.snap(); st.sparkle(z.x, z.y); await sleep(420);
  }
  sfx.great(); const c = st.xy([CX, Y1 - 0.1, 0.05]); st.floatText(c.x, c.y, '준비 완료!'); await sleep(1000);
  await st.result({ head: '보호 장비 착용 끝! 🥽', rows: [['입은 순서', '장화 → 앞치마 → 마스크·보안경 → 고무장갑'], ['까닭', '스팀은 100도가 넘어요'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
