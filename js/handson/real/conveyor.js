// 컨베이어 멈춤 대처 (사실적인 화면): 비상정지 → 끼인 상자 빼기 → 무전 보고. 멈추기 전에 상자를 만지면 실수.
import { sfx, sleep } from '../stage.js';
import { ask, say, place, score } from '../kits/common.js';
import { STEPS } from '../kits/fac-conveyor.js';
import { cargo, stopBox, stopCap, tower, towerLens, cleats, beltJoint, trolley, radio } from '../../world/real/task-props.js';
import { S } from '../../world/real/workshop-props.js';
import { draw, paper, FONT } from './stage3.js';

const Y = 0.767; const GAP = 0.56; const DECK = 0.6; const CART = [0.98, DECK, 0.64]; const STOP = [0.06, 0.74, 0.375]; const TOWER = [1.24, 0.79, -0.33]; const RADIO = [1.46, 0.885, 0.37];
export const setup = { icon: '⛔', sheet: '대처 순서', steps: STEPS, view: { eye: [0.46, 1.6, 2.1], look: [0.46, 0.84, 0], fov: 41, table: DECK, wall: 0.5, clear: true, room: [-0.8, 0.5, 2.1, 2.4], center: [0.5, 0.9, 0.1], ext: 1.5 } };
const plate = (x, w, h) => { x.fillStyle = '#1b1d1f'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd21f'; x.textAlign = 'center'; x.font = FONT(h * 0.66, 800); x.fillText('비상정지', w / 2, h * 0.74); };

export async function run(task, st) {
  const V = st.view; st.put(stopBox, STOP); st.put(paper(0.12, 0.032), [STOP[0], STOP[1] - 0.073, STOP[2] + 0.0012], [0, 0, 0], { paper: V.sheet(480, 128, plate) }); st.put(g => g.box(0.03, 0.2, 0.03, 0, 0, 0, S.dark), [STOP[0], STOP[1] - 0.1, 0.335]);
  const cap = st.part({ geo: stopCap, at: [STOP[0], STOP[1] + 0.015, STOP[2] + 0.028], obj: 'estop', min: 120 });
  st.put(tower, TOWER); const lit = [0, 1, 2].map(i => st.put(towerLens(i), TOWER)); const lamp = (k) => { lit.forEach((m, i) => { m.visible = i === k; }); };
  const belt = st.put(g => cleats(g, 17, 0.12, 0.54), [-0.95, Y, 0]); st.put(g => beltJoint(g, 0.55), [GAP, Y + 0.002, 0]);
  const line = [-0.62, -0.02].map((x, i) => st.put(g => cargo(g, 0.34, 0.26, 0.32, 1), [x, Y + 0.004, 0.01], [0, i ? -0.03 : 0.04, 0]));
  st.put(g => trolley(g, 0.5, 0.36, [0.2, DECK]), [CART[0], 0, CART[2]]); st.put(g => { g.box(0.12, 0.008, 0.1, 0, -0.008, 0, S.steel); g.box(0.1, 0.06, 0.006, 0, -0.06, -0.04, S.steel); }, RADIO); const ra = st.part({ geo: radio, at: RADIO, rot: [0, -0.35, 0], obj: 'radio' });
  const TILT = -0.4; const JAM = [GAP - 0.04, Y + 0.035, 0.03]; const box = st.part({ geo: g => cargo(g, 0.36, 0.27, 0.32, 2), at: JAM, rot: [0, 0.16, TILT], carry: { rz: 0, ry: 0, lift: 0.05 } });

  let mode = 'jam'; let off = 0; let t = 0; let v = 0;
  V.onTick((dt) => {
    t += dt; if (mode === 'jam') { off = Math.sin(t * 42) * 0.004; lamp(Math.floor(t * 3) % 2 ? 1 : -1); box.node.rotation.z = TILT + Math.sin(t * 42) * 0.018; box.node.position.y = JAM[1] + Math.abs(Math.sin(t * 42)) * 0.004; }
    if (mode === 'run') { v += (0.22 - v) * Math.min(1, dt * 1.5); off = (off + v * dt) % 0.12; line.forEach((m) => { m.position.x += v * dt; }); } belt.position.x = -0.95 + off;
  });
  const early = (e) => { if (mode !== 'jam') return; e.preventDefault(); st.addMistake(); sfx.no(); st.root.classList.remove('shake'); void st.root.offsetWidth; st.root.classList.add('shake'); st.toast('<span class="hs-warn">위험해요! 기계가 갑자기 움직이면 손이 끼여요. <b>비상정지 버튼</b>부터 눌러요</span>', 2200); };
  box.el.addEventListener('pointerdown', early);

  st.step(0); st.allow(); st.hint('컨베이어가 멈췄어요! <em>어떻게 할까요?</em>'); await ask(st, task.choice, { who: '상황' }); say(st, '');

  st.step(1); st.allow('estop'); st.hint('먼저 노란 상자의 빨간 <em>비상정지 버튼</em>을 눌러 기계를 완전히 멈춰요'); st.guide('tap', cap); await st.tap(cap.el); st.stopGuide(); sfx.thud();
  await cap.to({ at: [cap.p[0], cap.p[1], cap.p[2] - 0.014] }, 90); cap.lock(); mode = 'stop'; box.set({ rz: TILT }); lamp(2); st.floatText(cap.x, cap.y - 90, '기계 정지!', '#c0392b'); await sleep(700);

  st.step(2); st.allow('box'); box.el.removeEventListener('pointerdown', early); box.unlock('box');
  await place(st, box, { to: st.spot([CART[0], DECK + 0.001, CART[2]], [0, 0.05, 0]), r: 140, zone: [120, 46], hint: '기계가 멈췄어요. 이제 <em>끼인 상자</em>를 빼서 <em>대차</em>에 올려요' }); sfx.thud(); box.lock();

  st.step(3); st.allow('radio'); st.hint('<em>무전기</em>로 반장님께 무슨 일이 있었는지 알려요<small>다시 켜는 건 반장님이 확인한 뒤에!</small>'); st.guide('tap', { x: ra.x, y: ra.y - 40 }); await st.tap(ra.el); st.stopGuide(); sfx.chirp();
  ra.hop([1.0, 1.05, 1.0], 420, 0.05, { ry: -0.15 }); say(st, '컨베이어에 상자가 끼어서 비상정지 버튼을 누르고 상자를 뺐습니다.', '나'); await sleep(2200); say(st, '잘했어요! 다치지 않았죠? 벨트를 점검하고 제가 다시 켤게요.', '반장님'); await sleep(1800);
  cap.to({ at: [cap.p[0], cap.p[1], cap.p[2] + 0.014] }, 160); lamp(0); mode = 'run'; sfx.great(); const c = st.xy([GAP, Y + 0.3, 0]); st.floatText(c.x, c.y - 60, '다시 돌아가요!'); await sleep(2200); say(st, '');

  await st.result({ head: '컨베이어 멈춤 대처 끝! ⛔', rows: [['대처 순서', '비상정지 → 상자 빼기 → 보고'], ['기억할 것', '기계가 완전히 멈춘 뒤에만 손을 대요'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}