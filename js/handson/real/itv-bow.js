// 바르게 인사하기 (사실적인 화면): 바르게 서기 → 인사말 먼저 → 35~45도 숙이기 → 천천히 일어나기.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/itv-bow.js';
import { score } from '../kits/common.js';
import { BOW, O, P, bowGauge, bowing, pull, quiz, reflect, rise, say, steady } from './lib/corp.js';

export const setup = { icon: '🙇', sheet: '인사하는 순서', steps: STEPS, view: { eye: [0.06, 1.42, 1.92], look: [0.05, 1.06, -0.1], fov: 52, table: 0.4, wall: 0.0, clear: true, gone: false, room: [-1.4, 0.3, 1.2, 2.6], center: [0, 1.0, 0], ext: 1.2 } };

export async function run(task, st) {
  const paint = tidy => g => P.standing(g, { sweater: O.suit, suit: { tie: O.tie2, edge: O.navy }, hair: O.hair, reach: tidy ? -0.03 : 0.1, spread: tidy ? 0.03 : 0.2 }); const a = reflect(st, paint(false)); const me = reflect(st, paint(true)); me.mesh.visible = false; void steady; st.put(g => g.box(0.42, 0.42, 0.012, 0, -0.21, -0.008, O.oak, { bev: 0.003 }), [0.5, 1.12, 0.1]); const gauge = bowGauge(st, [0.5, 1.12, 0.1], [0, 0, 0], 0.4);
  st.step(0); const l = a.at(-0.2, 1.0); const m = a.at(0, 1.02); await pull(st, { from: [l[0], l[1], 0], to: [m[0], m[1], 0], obj: 'hands', min: 170, zone: [66, 56], hint: '거울을 보고 바르게 서요. 벌린 <em>손을 가운데로</em> 가지런히 모아요 <small>허벅지 옆에 붙여도 돼요</small>', step: (k) => { const on = k > 0.6; a.mesh.visible = !on; me.mesh.visible = on; } }); a.mesh.visible = false; me.mesh.visible = true; st.floatText(st.xy(m).x, st.xy(m).y - 120, '차렷!'); await sleep(500);
  st.step(1); st.hint('인사는 <em>말</em>과 <em>행동</em>이 있어요. 무엇을 먼저 할까요?'); await quiz(st, '선생님', '"면접관을 만났어요. 무엇부터 할까요?"', [['눈을 보며 "안녕하십니까!" 하고 말부터 한다', true, '맞아요! 말을 먼저 하고, 그다음에 고개를 숙여요.'], ['고개를 숙인 채 바닥을 보고 말한다', false, '바닥을 보고 말하면 목소리가 안 들려요. 말을 먼저 해요.'], ['손을 흔들며 "안녕!" 한다', false, '친구에게 하는 인사예요. 면접에서는 높임말을 써요.']]); say(st, '안녕하십니까!', '나'); sfx.pick(); await sleep(1100);
  st.step(2); const c = me.at(0, 1.35); const d = await bowing(st, [c[0], c[1], 0], (q) => { me.bow(q); gauge.redraw(q); }, `<em>아래로 끌어</em> 허리를 숙여요. 바늘이 <em>초록색(${BOW.from}~${BOW.to}도)</em>에 오면 잠깐 멈춰요`); say(st, ''); st.floatText(800, 330, '딱 좋아요!'); await sleep(400);
  st.step(3); const p = me.at(0, 1.0); await pull(st, { from: [p[0], p[1], 0], to: [p[0], p[1] + 0.4, 0], obj: 'rise', min: 200, zone: [80, 60], hint: '<em>위로 끌어</em> 천천히 일어나고, 다시 눈을 마주쳐요', step: (k) => { me.bow(d * (1 - k)); gauge.redraw(d * (1 - k)); } }); sfx.great(); const e = st.xy(me.at(0, 1.6)); st.sparkle(e.x, e.y, 12); await sleep(1000); void rise; void anim;
  await st.result({ head: '바르게 인사했어요! 🙇', rows: [['순서', '바로 서기 → 말하기 → 숙이기 → 일어나기'], ['숙인 각도', `${Math.round(d)}도 (${BOW.from}~${BOW.to}도)`], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
