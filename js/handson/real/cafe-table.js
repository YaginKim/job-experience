// 테이블 정리 (사실적인 화면): 컵·접시·휴지를 쟁반에 → 얼룩 → 부스러기 → 의자 밀어 넣기. 순서와 점수는 ../kits/cafe-table.js와 같아요.
import { sfx, sleep, ease } from '../stage.js';
import { STEPS } from '../kits/cafe-table.js';
import { rub, score } from '../kits/common.js';
import { K, cup, drink, plate, serveTray, tubeChair } from '../../world/real/cafe-props.js';
import { C, cloth, crumb, tissue } from '../../world/real/cafe-tools.js';
import { draw } from './stage3.js';
import { HALF } from './lib/cafe.js';

const T = 0.74; const CT = 0.72; const X = 0.08; const CART = [0.8, 0, 0.3]; const TRAY = [0.8, CT, 0.205]; const TOWEL = [0.8, CT, 0.44]; const STAIN = [-0.13, T, 0.03]; const CRUMB = [0.17, T, 0.08];
const CHAIRS = [{ from: [-0.02, 0, -0.95], to: [-0.02, 0, -0.6], ry: 0, c: K.teal }, { from: [0.93, 0, -0.2], to: [0.6, 0, -0.14], ry: -HALF, c: K.mustard }];
export const setup = { icon: '🧽', sheet: '테이블 정리 순서', steps: STEPS, view: { eye: [X, 1.88, 1.06], look: [X, 0.73, 0.02], fov: 48, table: T, wall: -1.6, clear: true, room: [-0.6, 0.2, 1.2, 1.5], center: [0.2, 0.6, 0], ext: 1.25 } };

export async function run(task, st) {
  const V = st.view;
  // a small service trolley beside the table, with the tray and the cloth
  st.put((g) => { for (const y of [CT - 0.02, 0.3]) g.box(0.5, 0.02, 0.46, 0, y, 0, K.oakLt, { bev: 0.005 }); for (const a of [-1, 1]) for (const b of [-1, 1]) { g.rod([a * 0.235, 0.05, b * 0.215], [a * 0.235, CT - 0.02, b * 0.215], 0.011, K.matt, { seg: 12 }); g.at(a * 0.235, 0.03, b * 0.215, () => g.cyl(0.028, 0.02, 0, -0.01, 0, K.dark, { seg: 18 }), 0, HALF); } }, CART); st.put(g => serveTray(g, 0.44, 0.28), TRAY);
  const stain = st.put(g => { g.lathe([[0.041, 0], [0.034, 0]].map(([r, y]) => [r, y + 0.0011]), 0, 0, 0, K.coffee, { seg: 40 }); g.lathe([[0.05, 0.0006], [0, 0.0008]], 0.052, 0, 0.018, K.coffee, { seg: 30 }); for (const [x, z, r] of [[0.1, -0.02, 0.011], [0.074, 0.074, 0.008], [-0.03, 0.06, 0.007], [0.118, 0.03, 0.006]]) g.lathe([[r, 0.0006], [0, 0.0009]], x, 0, z, K.coffee, { seg: 18 }); }, STAIN, [0, 0, 0], { alpha: 0.55 }); const crumbs = [0, 1, 2, 3, 4, 5].map(i => st.put(g => crumb(g, 20 + i, 9, 0.05), CRUMB));
  const items = [
    [g => { cup(g, 0.043, 0.072, K.white); drink(g, 0.043, 0.072, 0.18, K.coffee, K.coffee); }, [-0.12, T, -0.12], 0.6], [g => { cup(g, 0.043, 0.072, K.sageCup); drink(g, 0.043, 0.072, 0.12, C.latte, C.latte); }, [0.13, T, -0.17], 2.2],
    [g => { plate(g, 0.085); g.at(0.01, 0.011, 0.01, () => crumb(g, 4, 12, 0.03)); g.at(-0.01, 0.0165, 0.005, () => { g.box(0.1, 0.0022, 0.0055, 0.035, 0, 0, K.steel, { bev: 0.001 }); g.box(0.02, 0.0022, 0.018, -0.025, 0, 0, K.steel, { bev: 0.001 }); for (let i = 0; i < 3; i++) g.box(0.028, 0.0018, 0.0032, -0.046, 0, -0.007 + i * 0.007, K.steel, { bev: 0.0006 }); }, 0.6); }, [0.0, T, 0.21], 0], [tissue, [-0.26, T, 0.16], 0.4],
  ].map(([geo, at, ry]) => st.part({ geo, at, rot: [0, ry, 0], obj: 'dish', carry: { lift: 0.07 }, min: 92 }));
  const towel = st.part({ geo: g => cloth(g, 0.16, 0.11), at: TOWEL, rot: [0, 0.1, 0], obj: 'towel', floor: T + 0.001, carry: { lift: 0.001 }, min: 100 }); towel.flat = true;
  const chairs = CHAIRS.map(c => st.part({ geo: g => tubeChair(g, 0, 0, c.ry, c.c), at: c.from, obj: 'chair', floor: 0, carry: { lift: 0.004 }, pad: 0 })); for (const c of chairs) st.scene.insertBefore(c.el, st.scene.firstChild);

  st.step(0); st.allow('dish'); st.hint('<em>컵·접시·휴지</em>를 하나씩 <em>쟁반</em>에 담아요'); const tz = st.xy(TRAY); st.zone('tray', tz.x, tz.y, 170, 92); st.guide('drag', items[0], tz); const spots = [[-0.13, -0.05], [0.0, -0.07], [0.11, 0.035], [-0.07, 0.07]]; let n = 0;
  await Promise.all(items.map(async (p) => { await st.drag(p, { zones: [{ ...tz, r: 165 }] }); st.stopGuide(); const s = p === items[2] ? [0.105, 0.03] : [[-0.14, -0.06], [-0.04, -0.065], [-0.09, 0.06]][n++]; sfx.clink(); p.lock(); await p.to({ at: [TRAY[0] + s[0], CT + 0.0085, TRAY[2] + s[1]] }, 220); })); void spots; st.zone('tray'); sfx.ok();

  const wipe = async (at, hint, need, word, progress) => {
    st.allow('towel'); const z = st.xy(at); st.hint(hint); st.zone('spot', z.x, z.y, 84, 60); st.guide('drag', towel, z); await rub(st, towel, { at: () => z, r: 95, need, progress, home: { at: TOWEL, rx: 0, ry: 0.1, rz: 0 } }); st.zone('spot'); st.sparkle(z.x, z.y); st.floatText(z.x, z.y - 80, word); await sleep(500);
  };
  st.step(1); await wipe([STAIN[0] + 0.03, T, STAIN[2] + 0.01], '<em>행주</em>로 <em>커피 얼룩</em>을 박박 문질러 닦아요', 700, '깨끗!', (k) => { stain.material.uniforms.uAlpha.value = 0.55 * (1 - k); stain.visible = k < 1; });
  st.step(2); await wipe(CRUMB, '<em>부스러기</em>도 행주로 닦아요', 500, '반짝!', (k) => { crumbs.forEach((c, i) => { c.visible = k < (i + 1) / 6; }); });

  st.step(3); st.allow('chair'); st.hint('빠져 있는 <em>의자</em>를 테이블 쪽으로 <em>밀어 넣어요</em>'); const mid = p => [p[0], 0.46, p[2]]; CHAIRS.forEach((c, i) => { const z = st.xy(mid(c.to)); st.zone(`ch${i}`, z.x, z.y, 92, 70); }); st.guide('drag', st.xy(mid(CHAIRS[0].from)), st.xy(mid(CHAIRS[0].to)));
  await Promise.all(chairs.map(async (p, i) => { const z = st.xy(CHAIRS[i].to); await st.drag(p, { zones: [{ ...z, r: 74 }] }); st.stopGuide(); st.zone(`ch${i}`); sfx.thud(); p.lock(); await p.to({ at: CHAIRS[i].to }, 200, ease.out); }));
  sfx.great(); const e = st.xy([0, T, 0]); st.sparkle(e.x, e.y); st.floatText(e.x, e.y - 60, '다음 손님 맞을 준비 끝!'); await sleep(1100); void V; void draw;
  await st.result({ head: '2번 테이블 정리 끝! 🧽', rows: [['치운 것', '컵 2 · 접시 1 · 휴지 1'], ['닦은 곳', '커피 얼룩, 부스러기'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
