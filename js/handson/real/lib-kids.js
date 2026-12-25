// 어린이 서가 정리 (사실적인 화면): 위 칸에 표지가 보이게 세워 둔 그림책 중 쓰러진 책을 눌러 바로 세우기 →
// 바닥에 떨어진 그림책을 아래 칸 빈자리에 꽂기 → '유' 표시가 없는 어른 책을 찾아 북트럭 바구니로. 순서와 점수는 ../kits/lib-kids.js와 같아요.
import { sfx, sleep, ease } from '../stage.js';
import { STEPS } from '../kits/lib-kids.js';
import { shuffle, score } from '../kits/common.js';
import { bookBin } from '../../world/real/lib-tools.js';
import { book, board, fit, SPINE_COLORS, DARK } from './lib/lib.js';

const TITLES = ['아기 곰의 소풍', '달님과 토끼', '비 오는 날', '꼬마 기차', '숲속 음악회', '양말 도둑', '하품하는 고래', '엄마 오리', '별 따는 아이', '빨간 우산', '눈사람 친구', '용감한 생쥐', '꿈꾸는 거북', '구름 놀이터', '감자 삼 형제', '부엉이 학교', '해님 달님', '작은 씨앗', '토끼의 낮잠', '무지개 다리', '꼬마 유령', '고양이 식당', '딸기 밭', '바닷가 모래성'];
const KIDC = ['#e7553b', '#f0a830', '#4f9a5a', '#2f6aa5', '#8a5ab0', '#e58aa8', '#3aa0a0', '#d8b23a'];
const UP = 0.505; const UZ = 0.06; const LOW = 0.06; const LZ = 0.15; const N = 13; const PITCH = 0.066; const LX = i => -0.8 + PITCH / 2 + i * PITCH; const BASKET = [0.6, 0.924, 0.02];
const NEAR = { eye: [-0.37, 0.56, 0.98], look: [-0.37, 0.19, 0.15], fov: 36 }; // crouching in front of the lower shelf: call numbers are read here
export const setup = { icon: '🧸', sheet: '어린이 서가 정리 순서', steps: STEPS, view: { eye: [0.0, 1.28, 1.32], look: [0.0, 0.42, 0.05], fov: 56, table: 0.0, wall: 0.35, clear: true, room: [-1.0, 0.2, 1.0, 1.7], center: [0, 0.5, 0.3], ext: 1.2 } };

export async function run(task, st) {
  const titles = shuffle(TITLES); let t = 0; const nextTitle = () => titles[t++ % titles.length];
  st.put(g => bookBin(g, 0.4, 0.28, 0.14), BASKET); board(st, 0.3, 0.05, 420, (x, w, h) => { x.fillStyle = DARK; x.fillRect(0, 0, w, h); fit(x, '북트럭으로 보낼 책', w / 2, h / 2, h * 0.6, 900, '#fff', w * 0.92); }, { at: [BASKET[0], BASKET[1] + 0.07, BASKET[2] + 0.1415], rough: 0.5 });
  // ---------------------------------------------------------------- upper shelf: picture books facing out, some fallen over
  const covers = Array.from({ length: 6 }, (_, i) => { const x = -0.82 + i * 0.27; const p = book(st, { title: nextTitle(), call: '', color: KIDC[i % KIDC.length], w: 0.012, h: 0.26, d: 0.22, kid: true }, { at: [x, UP, UZ], rot: [0, -Math.PI / 2, 0], obj: '' }); p.lock(); return p; });
  const tilted = shuffle(covers.map((_, i) => i)).slice(0, 4); tilted.forEach(i => { const p = covers[i]; const side = tilted.includes(i - 1) || tilted.includes(i + 1) ? 1 : (i % 2 ? 1 : -1); const a = side * (0.15 + Math.random() * 0.05); /* neighbours slump the same way, so they never cross */ p.home = [...p.p]; const d = 0.22; p.set(a > 0 ? { rx: a } : { rx: a, at: [p.p[0] + d * (1 - Math.cos(a)), p.p[1] - d * Math.sin(a), p.p[2]] }); }); // a book slumps sideways onto its neighbour, pivoting on the foot corner that stays on the shelf
  // ---------------------------------------------------------------- lower shelf: board books, spines out; two gaps and one grown-ups' book
  const gaps = shuffle(Array.from({ length: N - 4 }, (_, i) => i + 2)).slice(0, 2).sort((a, b) => a - b); const free = Array.from({ length: N }, (_, i) => i).filter(i => !gaps.includes(i)); const adultAt = free[Math.floor(Math.random() * free.length)];
  const spines = free.map((i, k) => { const adult = i === adultAt; const p = book(st, adult ? { title: '경제 첫걸음', call: '330 경1', color: '#6b7680', w: 0.058, h: 0.29, d: 0.2, big: true } : { title: nextTitle(), call: `유 ${[813, 808, 811, 818][k % 4]} ${'가나다라마바사'[k % 7]}${(k % 3) + 1}`, color: KIDC[(k * 3) % KIDC.length], w: 0.06, h: 0.25, d: 0.21, kid: true, big: true }, { at: [LX(i), LOW, LZ], obj: '' }); p.lock(); p.adult = adult; return p; });
  for (let i = 0; i < 3; i++) { const p = book(st, { title: nextTitle(), call: '', color: KIDC[(i + 4) % KIDC.length], w: 0.012, h: 0.26, d: 0.22, kid: true }, { at: [0.12 + i * 0.25, LOW, LZ - 0.06], rot: [0, -Math.PI / 2, 0], obj: '' }); p.lock(); }
  const fallen = gaps.map((_, k) => { const at = [k ? 0.38 : -0.42, 0.03, 0.5 + k * 0.05]; const p = book(st, { title: nextTitle(), call: `유 813 ${'하자'[k]}2`, color: KIDC[(k + 5) % KIDC.length], w: 0.06, h: 0.25, d: 0.21, kid: true, big: true }, { at, rot: [0, k ? 0.5 : -0.4, Math.PI / 2], obj: 'floor', min: 90, carry: { lift: 0.08, rx: 0, ry: 0, rz: 0 } }); p.home = at; p.lock(); return p; });

  // ---------------------------------------------------------------- 1) 바로 세우기
  st.step(0); st.allow('tilt'); st.hint('표지가 보이게 세워 둔 <em>그림책</em> 중 <em>쓰러진 책</em>을 눌러 바로 세워요 <small>4권</small>');
  const tb = tilted.map(i => covers[i]); tb.forEach(p => p.unlock('tilt')); st.guide('tap', st.xy([tb[0].p[0] + 0.1, UP + 0.12, UZ]));
  await Promise.all(tb.map(async (p) => { await st.tap(p.el); st.stopGuide(); p.lock(); await p.to({ at: p.home, rx: 0 }, 240, ease.back); sfx.snap(); })); sfx.ok();
  // ---------------------------------------------------------------- 2) 떨어진 책
  st.step(1); st.allow('floor'); st.hint('바닥에 떨어진 <em>그림책</em>을 아래 칸 <em>빈자리</em>에 꽂아요');
  const zones = gaps.map(i => ({ ...st.xy([LX(i), LOW + 0.13, LZ]), r: 70 })); gaps.forEach((_, k) => st.zone(`gap${k}`, zones[k].x, zones[k].y, 26, 60));
  fallen.forEach(p => p.unlock('floor')); st.guide('drag', fallen[0], zones[0]);
  await Promise.all(fallen.map(async (p) => {
    const z = await st.drag(p, { zones }); st.stopGuide(); zones[z].used = true; st.zone(`gap${z}`); p.lock();
    await p.to({ at: [LX(gaps[z]), LOW + 0.02, LZ + 0.1], rx: 0, ry: 0, rz: 0 }, 220, ease.out); await p.to({ at: [LX(gaps[z]), LOW, LZ] }, 140); sfx.snap();
  })); sfx.ok();
  // ---------------------------------------------------------------- 3) 어른 책
  st.step(2); st.allow(); await st.aim(NEAR, 1100); st.allow('book'); spines.forEach(p => p.unlock('book')); fallen.forEach(p => p.unlock('book'));
  st.hint('어린이 서가에 <em>맞지 않는 책</em>이 한 권 섞여 있어요. 찾아서 눌러요 <small>청구기호를 잘 봐요</small>');
  const all = [...spines, ...fallen];
  for (;;) { const p = await Promise.race(all.map(q => st.tap(q.el, { slow: true, right: !!q.adult }).then(() => q))); if (p.adult) break; st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">이 책은 <b>${p.info.call.split(' ').slice(0, 2).join(' ')}</b>, 앞에 <b>유</b>(유아)가 붙은 그림책이에요. 여기 있는 게 맞아요</span>`, 2200); }
  all.forEach(q => q.lock()); sfx.ok(); const ab = spines.find(p => p.adult); const q = st.xy([ab.p[0], LOW + 0.42, LZ]); st.floatText(q.x, q.y, '330 = 사회과학 (어른 책)');
  await ab.to({ at: [ab.p[0], LOW, LZ + 0.16] }, 260, ease.out); await sleep(900); await st.aim({ ...setup.view }, 900); await ab.hop([BASKET[0], BASKET[1] + 0.012 + 0.2, BASKET[2]], 600, 0.15); await ab.to({ at: [BASKET[0], BASKET[1] + 0.012 + 0.2, BASKET[2]], rx: -Math.PI / 2, ry: 0, rz: 0 }, 160); sfx.thud();
  const r = st.xy([BASKET[0], BASKET[1] + 0.35, BASKET[2]]); st.floatText(r.x, r.y, '북트럭 바구니에 담았어요'); sfx.great(); await sleep(1000);
  await st.result({ head: '어린이 서가 정리 끝! 🧸', rows: [['바로 세운 책', '4권'], ['다시 꽂은 책', `${fallen.length}권`], ['찾아낸 어른 책', '「경제 첫걸음」 330'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
