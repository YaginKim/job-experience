// 급한 추가 주문 조립 (협업): 동료가 몸체를 넘겨주면 나는 날개 → 안전망을 끼워 완성품 칸에 놓아요.
// 3대를 제한 시간 안에. 중간에 동료가 도움을 부탁하면 나사 통을 건네줘요.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, say, place, setMood, score } from './common.js';
import { workshop, part, fanSvg, workerSvg, FAN } from './factory.js';

export const STEPS = ['1대째: 날개 → 안전망 끼우고 완성품 칸에', '동료 도와주기 (나사 통 건네기)', '2대째 만들기', '3대째 만들기'];
const BENCH = 640;
const SC = 0.6;
const SPOT = { x: 1000, y: BENCH };
const MIDP = { x: SPOT.x, y: SPOT.y + FAN.mid * SC };
const FROM = { x: 780, y: BENCH };
const BLADE = { x: 1250, y: 300 };
const GUARD = { x: 1450, y: 300 };
const DONE = [1320, 1420, 1520];
const SCREWS = { x: 1210, y: BENCH };
const MATE = { x: 680, y: 700 };
const LIMIT = 90;

export async function run(task) {
  const st = openStage({ title: `⏱️ ${task.name}`, sheet: '추가 주문 3대', steps: STEPS });
  st.scene.innerHTML = `
    ${workshop()}
    <g id="rsMate" transform="translate(${MATE.x} ${MATE.y})">${workerSvg('rsMate0', { shirt: '#7a5aa5', legs: false, hat: '#f2c230' })}</g>
    <rect x="530" y="${BENCH}" width="1060" height="26" rx="6" fill="#c9a06a" ${OUT}/><rect x="540" y="${BENCH + 26}" width="1040" height="${756 - BENCH - 26}" fill="#8d9aa6" ${OUT}/>
    <rect x="1265" y="${BENCH - 6}" width="310" height="10" fill="#3cb371"/>
    <text x="1420" y="${BENCH + 64}" text-anchor="middle" font-size="21" font-weight="900" fill="#fff">완성품 칸</text>
    <text x="${SPOT.x}" y="${BENCH + 64}" text-anchor="middle" font-size="21" font-weight="900" fill="#fff">내 자리</text>
    <g transform="translate(${BLADE.x} ${BLADE.y})"><rect x="-90" y="-90" width="180" height="200" rx="12" fill="#c8d1d8" ${OUT}/><text y="138" text-anchor="middle" font-size="18" font-weight="900" fill="#2f3a44">날개</text></g>
    <g transform="translate(${GUARD.x} ${GUARD.y})"><rect x="-96" y="-96" width="192" height="206" rx="12" fill="#c8d1d8" ${OUT}/><text y="138" text-anchor="middle" font-size="18" font-weight="900" fill="#2f3a44">안전망</text></g>
    <g id="rsScrews"><rect x="-46" y="-56" width="92" height="56" rx="8" fill="#3f7fbf" ${OUT}/>${[-24, -6, 12, 28].map(x => `<circle cx="${x}" cy="-44" r="7" fill="#c7ced4" ${OUT}/>`).join('')}
      <text y="30" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">나사 통</text></g>
    <g id="rsUnits"></g>
    <g id="rsParts"></g>
    <g id="rsClock"><rect x="${SPOT.x - 110}" y="120" width="220" height="64" rx="14" fill="#2f3a44"/><text id="rsTime" x="${SPOT.x}" y="164" text-anchor="middle" font-size="34" font-weight="900" fill="#fff">1:30</text>
      <text x="${SPOT.x}" y="108" text-anchor="middle" font-size="17" font-weight="900" fill="#2f3a44">남은 시간</text></g>`;
  const $ = s => st.scene.querySelector(s);
  setMood(st, 'rsMate0Body', 'normal');
  const screws = new Piece($('#rsScrews'), SCREWS.x, SCREWS.y);
  const units = $('#rsUnits'); const parts = $('#rsParts');

  // ---- clock
  const t0 = performance.now(); let late = false; let stopClock = false; let used = 0;
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const tick = () => {
    if (stopClock || !st.root.isConnected) return;
    used = (performance.now() - t0) / 1000;
    const left = Math.max(0, LIMIT - used);
    const tx = $('#rsTime'); tx.textContent = fmt(left); tx.setAttribute('fill', left < 15 ? '#ff8a7a' : '#fff');
    if (left <= 0 && !late) { late = true; sfx.no(); st.toast('<span class="hs-warn">시간이 지났어요! 그래도 끝까지 마무리해요</span>', 1800); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  const make = async (k) => {
    // the coworker slides a body over
    units.insertAdjacentHTML('beforeend', `<g id="rsU${k}">${fanSvg(`rsF${k}`, { scale: SC, upto: 3 })}</g>`);
    const unit = new Piece(units.lastElementChild, FROM.x, FROM.y);
    if (k === 0) say(st, '몸체 넘겨요! 날개랑 안전망 부탁해요.', '동료');
    sfx.pick(); await unit.to({ ...SPOT }, 420, ease.out);
    // a new blade and guard in the bins; blade first (touching the guard now is a mistake)
    parts.insertAdjacentHTML('beforeend', `<g id="rsB${k}" data-obj="blade"><g transform="scale(${SC})">${part.blade()}</g></g>`);
    const blade = new Piece(parts.lastElementChild, BLADE.x, BLADE.y);
    parts.insertAdjacentHTML('beforeend', `<g id="rsG${k}" data-obj="guard"><g transform="scale(${SC})">${part.guard()}</g></g>`);
    const guard = new Piece(parts.lastElementChild, GUARD.x, GUARD.y);
    st.allow('blade');
    await place(st, blade, { to: MIDP, r: 110, zone: [70, 70], hint: '<em>날개</em>를 몸체의 모터 앞에 끼워요' });
    sfx.snap(); blade.el.removeAttribute('data-obj');
    st.allow('guard');
    await place(st, guard, { to: MIDP, r: 110, zone: [80, 80], hint: '<em>안전망</em>으로 날개를 덮어요' });
    sfx.snap(); blade.el.remove(); guard.el.remove();
    unit.el.innerHTML = fanSvg(`rsF${k}`, { scale: SC });
    st.floatText(SPOT.x, MIDP.y - 120, `${k + 1}대째 완성!`);
    // to the done shelf
    st.allow('fan'); unit.el.setAttribute('data-obj', 'fan');
    await place(st, unit, { to: { x: 1420, y: BENCH }, r: 170, zone: [150, 40], from: { x: SPOT.x, y: MIDP.y }, snap: false, hint: '완성한 선풍기를 초록 <em>완성품 칸</em>에 놓아요' });
    unit.el.removeAttribute('data-obj'); sfx.thud();
    await unit.to({ x: DONE[k], y: BENCH, s: 0.62, r: 0 }, 220, ease.out);
  };

  // ---------------------------------------------------------------- 1대째
  st.step(0);
  await make(0);
  say(st, '');

  // ---------------------------------------------------------------- 동료 돕기
  st.step(1); st.allow('screws'); screws.el.setAttribute('data-obj', 'screws');
  setMood(st, 'rsMate0Body', 'worried');
  say(st, '앗, 나사가 다 떨어졌어요! 옆에 있는 나사 통 좀 건네줄래요?', '동료');
  await place(st, screws, { to: { x: MATE.x + 120, y: BENCH }, r: 150, zone: [90, 50], from: { x: SCREWS.x, y: SCREWS.y - 30 }, hint: '동료가 도움을 부탁해요. <em>나사 통</em>을 동료 앞에 건네줘요' });
  sfx.ok(); screws.el.removeAttribute('data-obj');
  setMood(st, 'rsMate0Body', 'happy');
  say(st, '고마워요! 덕분에 계속 넘겨줄 수 있어요.', '동료');
  await sleep(900);
  say(st, '');

  // ---------------------------------------------------------------- 2·3대째
  st.step(2);
  await make(1);
  st.step(3);
  await make(2);
  stopClock = true;
  sfx.great(); st.sparkle(1420, BENCH - 120);
  say(st, late ? '조금 늦었지만 끝까지 해냈어요. 수고했어요!' : '시간 안에 해냈어요! 같이 하니까 빠르네요.', '동료');
  await sleep(1600);
  say(st, '');

  const extra = late ? 0.2 : 0;
  await st.result({
    head: '급한 추가 주문 끝! ⏱️',
    rows: [['만든 선풍기', '3대'], ['걸린 시간', `${fmt(used)} (제한 ${fmt(LIMIT)})${late ? ' · 시간 초과' : ''}`], ['협업', '동료가 몸체 · 나는 날개와 안전망, 나사 통 건네기'], ['실수', `${st.mistakes}번`]],
    quality: score(st, extra),
  });
  await st.close();
  return { quality: score(st, extra) };
}
