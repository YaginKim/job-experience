// 식사 준비해 드리기 (사실적인 화면): 인사 → 침대 식탁 밀어 오기 → 식판 놓기 → 숟가락과 빨대.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/care-meal.js';
import { place, score } from '../kits/common.js';
import { B, P, ask, bedOf, draw, helping, pull, say, whoIs, workTable } from './lib/care.js';

const NAME = whoIs(1); const OV = P.OVER; const LAP = [0.06, OV.h, 0.24]; const SIDE = [1.16, 0.82, 0.42];
export const setup = { icon: '🥣', sheet: '식사 준비하는 순서', steps: STEPS, view: { eye: [1.66, 1.85, 1.92], look: [0.42, 0.66, 0.3], fov: 47, table: P.OVER.h, wall: -0.2, gone: true, center: [0.2, 0.8, 0.2], ext: 1.6 } };

export async function run(task, st) {
  const V = st.view; const bed = bedOf(st, { who: 1, electric: true, back: 50, eat: true }); st.put(workTable(0.52, 0.46, SIDE[1]), [SIDE[0], 0, SIDE[2]]); const over = V.group(); over.position.set(0, 0, 1.62); V.mesh(draw(P.overTable), { parent: over });
  const tray = st.part({ geo: g => P.mealTray(g, { kind: '죽', spoon: false, cup: false }), at: [SIDE[0], SIDE[1] + 0.001, SIDE[2]], rot: [0, Math.PI, 0], obj: 'tray', tag: '식판', min: 170, wall: 0.0, carry: { lift: 0.16 } }); tray.lock();
  st.step(0); st.hint('할머니께 어떻게 말씀드릴까요?'); await ask(st, task.choice, { who: NAME, onWrong: () => bed.react('no') }); bed.react('yes'); bed.tell('아이고, 고마워요. 마침 배가 고팠어요.', NAME); await sleep(1700); say(st, '');
  st.step(1); const hand = helping(st, 1); await pull(st, { from: [0.45, OV.h + 0.03, 1.62], to: [0.45, OV.h + 0.03, 0.24], obj: 'over', min: 200, hand, zone: [90, 60], sound: 'tap', hint: '<em>침대 식탁</em>을 할머니 앞으로 <em>천천히</em> 밀어 와요 <small>이불이나 손이 끼지 않는지 살펴요</small>', step: (k) => { over.position.z = 1.62 - 1.38 * k; } }); hand.off(); await sleep(250);
  st.step(2); tray.unlock('tray'); st.scene.appendChild(tray.el); st.allow('tray'); const z = st.xy(LAP); await place(st, tray, { to: { ...z, seat: { at: LAP, rx: 0, ry: Math.PI, rz: 0, r: 0 } }, r: 190, zone: [140, 70], hint: '<em>식판</em>을 식탁 가운데에 살며시 놓아요 <small>밥그릇이 할머니 쪽으로 가게 놓아요</small>' }); tray.lock(); tray.label(''); sfx.thud(); await sleep(250);
  st.step(3); const T0 = SIDE[1] + 0.002; const spoon = st.part({ geo: P.spoonAt, at: [SIDE[0] - 0.12, T0, SIDE[2] + 0.02], rot: [0, 0.3, 0], obj: 'small', tag: '숟가락', min: 116, wall: 0.0, carry: { lift: 0.16, ry: Math.PI } }); const cup = st.part({ geo: g => P.strawCup(g, false), at: [SIDE[0] + 0.12, T0, SIDE[2] - 0.04], obj: 'small', tag: '물컵', min: 116, wall: 0.0, carry: { lift: 0.16 } }); const straw = st.part({ geo: g => g.at(0, -0.1, 0, () => P.cupStraw(g)), at: [SIDE[0] + 0.0, T0 + 0.01, SIDE[2] + 0.12], rot: [0, 0, 1.45], obj: 'small', tag: '빨대', min: 116, wall: 0.0, carry: { lift: 0.2, rz: 0 } }); [spoon, cup, straw].forEach(p => p.lock());
  const cupAt = [LAP[0] - 0.165, LAP[1] + 0.008, LAP[2] + 0.07]; const put = async (p, at, hint, o = {}) => { p.unlock('small'); st.scene.appendChild(p.el); st.allow('small'); const q = st.xy(at); await place(st, p, { to: { ...q, seat: { at, rx: 0, ry: o.ry || 0, rz: 0, r: 0 } }, r: 130, zone: [54, 48], hint }); p.lock(); p.label(''); sfx.tap(); await sleep(150); };
  await put(spoon, [LAP[0] - 0.155, LAP[1] + 0.01, LAP[2] - 0.075], '<em>숟가락</em>을 할머니가 잡기 쉬운 <em>오른손 쪽</em>에 놓아요', { ry: Math.PI }); await put(cup, cupAt, '<em>물컵</em>을 식판 위에 놓아요'); await put(straw, [cupAt[0], cupAt[1] + 0.1, cupAt[2]], '컵에 <em>빨대</em>를 꽂아 드려요 <small>누워서도 마시기 편해요</small>');
  bed.react('yes'); bed.tell('맛있게 잘 먹을게요!', NAME); sfx.great(); const e = st.xy([0, 1.15, -0.2]); st.sparkle(e.x, e.y, 12); await sleep(1900); say(st, ''); void B; void anim;
  await st.result({ head: '식사를 차려 드렸어요! 🥣', rows: [['먼저 한 일', '인사하고 여쭤보기'], ['놓는 자리', '밥은 가까이, 숟가락은 오른손 쪽'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
