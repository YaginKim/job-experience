// 오븐에 굽기 (사실적인 화면): 온도 180℃ → 장갑 두 손 → 문 올리고 철판 넣기 → 문 닫고 타이머 20분.
import { sfx, sleep, anim, lerp } from '../stage.js';
import { STEPS } from '../kits/bread-bake.js';
import { score } from '../kits/common.js';
import { RECIPE } from '../../world/real/bakery-layout.js';
import { trolley } from '../../world/real/meal-tools.js';
import { MOUTH, OVEN, fullTray, holders, ovenDoor, ovenPanel, puff, setValue, wearMitts } from './lib/bakery.js';

const CH = 0.78; const CART = [0.62, 0, 1.12]; const LAY = [0.62, CH + 0.03, 1.02]; const HOLD = [MOUTH.x, 0.93, 1.02]; const IN = [MOUTH.x, MOUTH.y, MOUTH.in];
const FRONT = { eye: [-0.02, 1.5, 1.86], look: [0.02, 0.9, 0.5], fov: 47, table: CH, wall: 0.95 }; const PANEL = { eye: [0.32, 1.26, 1.3], look: [0.34, 0.97, 0.47], fov: 40, table: CH, wall: 0.6 }; const GLASS = { eye: [0.06, 1.12, 1.34], look: [0.04, 0.96, 0.3], fov: 43, table: CH, wall: 0.6 };
export const setup = { icon: '🔥', sheet: '굽는 순서', steps: STEPS, view: { ...PANEL, clear: true, room: [-0.8, 0.6, 1.0, 2.5], center: [0.1, 0.9, 0.7], ext: 1.15 } };

export async function run(task, st) {
  st.put(g => trolley(g, 0.62, 0.5, CH), CART); const door = ovenDoor(st); const panel = ovenPanel(st, { temp: 150, min: 0, left: 0, on: false, live: 't' });
  // ---------------------------------------------------------------- 1) 온도
  st.step(0); await setValue(st, panel, 'temp', 't', RECIPE.temp, 10, () => `초코 머핀은 <em>${RECIPE.temp}℃</em>에서 구워요. <em>+</em> 단추를 눌러 온도를 맞춰요 <small>지금 ${panel.state.temp}℃</small>`); st.floatText(st.xy([OVEN.px, 1.0, 0.5]).x, 200, '예열 완료!'); await sleep(500);

  // ---------------------------------------------------------------- 2) 장갑
  st.step(1); await st.aim(FRONT, 800); const mitts = await wearMitts(st, { at: [0, 0.98, 1.16], lay: LAY, hint: '오븐 안은 180℃! 반드시 <em>오븐 장갑</em>을 두 손에 껴요 <small>젖은 장갑은 더 뜨거우니 마른 장갑을 써요</small>' });

  // ---------------------------------------------------------------- 3) 문 열고 넣기
  st.step(2); await door.swing(true, '빨간 <em>손잡이</em>를 잡고 위로 밀어 올려요 <small>뜨거운 김이 나오니 얼굴을 가까이 대지 않아요</small>'); mitts.show(false); const tray = fullTray(st, { at: HOLD, wall: 0.95, carry: { lift: 0 } }); const hold = holders(st, tray); hold.on(true); await sleep(300);
  const to = st.xy([MOUTH.x, MOUTH.y + 0.03, MOUTH.z]); st.allow('tray'); st.hint('<em>철판</em>을 두 손으로 들고 오븐 <em>안쪽</em>으로 밀어 넣어요'); st.zone('in', to.x, to.y, 230, 60); st.guide('drag', tray, to); tray.path = (x, y) => { const s = st.xy(HOLD); const k = Math.max(0, Math.min(1, (s.y - y) / Math.max(40, s.y - to.y))); return [HOLD[0] + (x - s.x) / 1500 * (1 - k), lerp(HOLD[1], MOUTH.y, Math.min(1, k * 1.5)), lerp(HOLD[2], MOUTH.z + 0.2, k)]; };
  await st.drag(tray, { zones: [{ ...to, r: 210 }] }); st.stopGuide(); st.zone('in'); tray.path = null; tray.lock(); await tray.to({ at: [MOUTH.x, MOUTH.y, MOUTH.z + 0.2] }, 200); sfx.pump(320); await tray.to({ at: IN }, 520); hold.on(false); mitts.show(true); sfx.thud(); await sleep(200);

  // ---------------------------------------------------------------- 4) 문 닫고 타이머
  st.step(3); await door.swing(false, '열이 빠져나가기 전에 <em>손잡이</em>를 아래로 내려 문을 닫아요'); mitts.show(false); await st.aim(PANEL, 700); await setValue(st, panel, 'min', 'm', RECIPE.min, 5, () => `<em>타이머</em>를 <em>${RECIPE.min}분</em>으로 맞춰요 <small>+를 누를 때마다 5분씩 늘어나요 · 지금 ${panel.state.min}분</small>`);
  panel.show({ live: 'go' }); st.allow('go'); st.hint('초록색 <em>시작</em>을 눌러요'); st.guide('tap', panel.key.go); await st.tap(panel.key.go.el); st.stopGuide(); st.allow(); panel.show({ on: true, left: RECIPE.min, live: '' }); await st.aim(GLASS, 900); st.hint('유리 너머로 머핀이 <em>부풀어 오르는</em> 모습을 봐요 <small>시간이 빨리 흘러가요. 굽는 동안은 문을 열지 않아요</small>'); let was = -1; await anim(5200, (t) => { const m = Math.ceil(RECIPE.min * (1 - t)); if (m !== was) panel.show({ left: was = m }); tray.cups.forEach((c, i) => c.rise(Math.max(0, Math.min(1, t * 1.25 - (i % 3) * 0.05)))); }, t => t);
  for (let i = 0; i < 3; i++) { sfx.clink(); await sleep(240); } puff(st, [MOUTH.x, MOUTH.y + 0.2, MOUTH.z + 0.05], 5, { size: 1, up: 120, spread: 120 }); const c = st.xy([MOUTH.x, 1.0, 0.45]); sfx.great(); st.floatText(c.x, c.y - 120, '땡! 다 구워졌어요'); await sleep(1100);
  await st.result({ head: '오븐에 굽기 끝! 🔥', rows: [['온도와 시간', `${RECIPE.temp}℃ · ${RECIPE.min}분`], ['안전', '마른 오븐 장갑을 두 손에'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
