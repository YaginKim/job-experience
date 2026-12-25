// 출근 준비와 인사 연습 (사실적인 화면): 이름표 걸기 → 보풀 떼기 → 두 손을 배꼽에 모으기 → 밝게 인사하기. 거울 속 내 모습을 보며 해요.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/shop-ready.js';
import { rub, say, score } from '../kits/common.js';
import { seeded } from '../../world/real/geo.js';
import { P, S, T, film, mirrored, myHand, paw, person, pull } from './lib/shop.js';

const G = P.GLASS; const TRAY = [0.5, 1.02, 0.3];
export const setup = { icon: '🙋', sheet: '출근 준비 순서', steps: STEPS, view: { eye: [0.1, 1.52, 1.5], look: [0.1, 1.12, -0.05], fov: 48, table: 1.02, wall: 0.1, clear: true, room: [-0.7, 0.1, 0.9, 1.6], center: [0.1, 1.1, 0.2], ext: 1.1 } };
const me = (o = {}) => g => { person(g, { sweater: S.cream, pants: S.felt, hair: undefined, long: true, wide: o.together ? 0.012 : 0.17, reach: o.together ? 0.0 : 0.05 }); if (o.tag) g.at(0, 1.47, -0.3, () => P.lanyard(g)); };

export async function run(task, st) {
  st.put(g => { g.cyl(0.2, 0.02, 0, 1.0, 0, S.oak, { seg: 40 }); g.cyl(0.014, 1.0, 0, 0.01, 0, S.black, { seg: 14 }); g.cyl(0.15, 0.014, 0, 0, 0, S.black, { seg: 32 }); }, [TRAY[0], 0, TRAY[2]]); let look = mirrored(st, me(), G);
  // ---------------------------------------------------------------- 1) 이름표
  st.step(0); const tag = st.part({ geo: g => { P.idCard(g); g.tube([[0, 0.052, 0], [-0.03, 0.09, 0.004], [-0.07, 0.07, 0.002], [-0.075, 0.0, 0], [-0.03, -0.075, 0.003], [0.05, -0.07, 0.004], [0.085, 0.0, 0.002], [0.05, 0.075, 0.004], [0, 0.056, 0.002]], 0.003, S.felt, { seg: 6, steps: 5 }); }, at: [TRAY[0], TRAY[1] + 0.004, TRAY[2]], rot: [-Math.PI / 2, 0.2, 0], obj: 'tag', carry: { lift: 0.06, rx: -0.3 }, min: 130 });
  const neck = st.xy(look.at(0, 1.36)); st.allow('tag'); st.hint('손님이 직원을 알아볼 수 있게 <em>이름표</em>를 목에 걸어요'); st.zone('neck', neck.x, neck.y, 80, 60); st.guide('drag', tag, neck); await st.drag(tag, { zones: [{ ...neck, r: 170 }] }); st.stopGuide(); st.zone('neck'); tag.lock(); await tag.to({ at: [0, 1.3, 0.3], rx: -0.1, ry: 0, r: 0, s: 0.8 }, 260); tag.remove(); look.remove(); look = mirrored(st, me({ tag: true }), G); sfx.snap(); st.floatText(neck.x, neck.y - 60, '잘 보여요!'); await sleep(500);
  // ---------------------------------------------------------------- 2) 보풀
  st.step(1); const r = seeded(5); const fluff = Array.from({ length: 16 }, () => { const p = look.at((r() - 0.5) * 0.36, 1.05 + r() * 0.36); const a = r() * 6; return film(st, g => { g.tube([[-0.006, 0, 0], [-0.001, 0.003, 0.001], [0.003, -0.002, 0], [0.007, 0.002, 0.001]], 0.0011, S.char, { seg: 5, steps: 4 }); }, 0.95, { at: [p[0], p[1], p[2] + 0.012], rot: [0, 0, a] }); });
  const roll = st.part({ geo: g => P.lintRoller(g), at: [TRAY[0] - 0.03, TRAY[1] + 0.022, TRAY[2] - 0.02], rot: [0, 0.5, 0], obj: 'roll', carry: { lift: 0.05, rx: 0.9, ry: 0 }, min: 120 }); const chest = st.xy(look.at(0, 1.24)); st.allow('roll'); st.hint('<em>돌돌이</em>로 옷에 붙은 <em>보풀과 먼지</em>를 문질러 떼요'); st.zone('chest', chest.x, chest.y, 120, 90); st.guide('drag', roll, chest);
  await rub(st, roll, { at: () => chest, r: 190, need: 900, progress: k => fluff.forEach((f, i) => f.set(Math.max(0, Math.min(1, (1 - k) * 1.6 - (i % 8) * 0.08)))) }); fluff.forEach(f => f.set(0)); st.zone('chest'); st.stopGuide(); roll.lock(); st.sparkle(chest.x, chest.y); await sleep(350);
  // ---------------------------------------------------------------- 3) 손 모으기
  st.step(2); const b = [0.0, 1.02, 0.55]; const hs = [-1, 1].map(s => st.put(g => myHand(g, s, T.skin, S.cream), [s * 0.24, 1.0, 0.62], [0.2, -s * 0.2, 0])); void paw;
  await pull(st, { from: [0.26, 1.0, 0.55], to: [0.02, 1.02, 0.52], obj: 'hands', hint: '두 손을 <em>배꼽 위</em>에 가지런히 모아요 <small>손을 잡고 가운데로 모아요</small>', min: 150, step: (k) => { hs.forEach((m, i) => { const s = i ? 1 : -1; m.position.set(s * (0.24 - 0.2 * k), 1.0 + (i ? 0.022 * k : 0), 0.62 - 0.05 * k); m.rotation.set(0.2, -s * 0.2 + s * 1.05 * k, 0); }); } }); void b; look.remove(); look = mirrored(st, me({ tag: true, together: true }), G); await sleep(400);
  // ---------------------------------------------------------------- 4) 인사
  st.step(3); const belly = st.press([[-0.25, 0.7], [0.25, 0.7], [0.25, 1.55], [-0.25, 1.55]].map(([x, y]) => [x, y, G.z + 0.05]), 'me', { min: 160 }); const lines = ['어서 오세요!', '즐거운 하루 되세요!']; for (const [i, t] of lines.entries()) { st.allow('me'); st.hint(`거울을 보고 <em>웃으며</em> 허리를 숙여 인사해요. 거울 속 <em>나</em>를 눌러요 <span class="hs-need">${i} / 2</span>`); st.guide('tap', belly); await st.tap(belly.el); st.stopGuide(); st.allow(); say(st, t, '나'); sfx.ok(); await anim(1300, (_, q) => { const a = Math.sin(Math.min(1, q * 1.15) * Math.PI) ** 0.8 * 0.55 || 0; look.bow(a); hs.forEach((m) => { m.position.y = (m === hs[1] ? 1.022 : 1.0) - a * 0.12; }); }); look.bow(0); await sleep(350); } say(st, ''); sfx.great(); await sleep(400);
  await st.result({ head: '출근 준비 끝! 🙋', rows: [['이름표', '목에 걸었어요'], ['옷차림', '보풀 없이 깔끔해요'], ['인사', '두 손을 배꼽에 모으고 웃으며'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
