// 알레르기 손님 응대: 대화(관리자가 고친 선택지 그대로) → 깨끗한 피처 고르기 → 두유 붓기
// → 스팀 밸브를 꾹 눌러 데우기 → 잔에 붓기 → '두유' 스티커 → 손님께 드리기.
// 핵심: 우유를 쓰던 도구를 그대로 쓰면 안 돼요(교차 오염).
import { openStage, Piece, NS, sfx, sleep, anim, lerp, ease } from '../stage.js';
import {
  barDefs, backdrop, OUT, personSvg, setMood, say, ask, place, choose, score,
  steelPitcher, carton, mug, mugDefs,
} from './common.js';

export const STEPS = [
  '손님 말을 듣고 대답하기',
  '깨끗한 피처 고르기',
  '두유 붓기',
  '스팀 밸브를 꾹 눌러 두유 데우기',
  '에스프레소 잔에 두유 붓기',
  '잔에 \'두유\' 스티커 붙이기',
  '손님께 드리기',
];
const ME = { x: 1420, y: 560 };
const KNOB = { x: 660, y: 300 };
const TIP = { x: 770, y: 470 };
const SPOT = { x: 800, y: 598 };    // 스팀할 때 피처 자리
const USED = { x: 960, y: 598 };
const CLEAN = { x: 1080, y: 598 };
const MILK = { x: 1190, y: 598 };
const SOY = { x: 1290, y: 598 };
const CUP = { x: 1000, y: 598 };
const STICK = { x: 1180, y: 560 };

export async function run(task) {
  const st = openStage({ title: `🥛 ${task.name}`, sheet: '알레르기 손님 응대', steps: STEPS });
  st.defs.innerHTML = barDefs + mugDefs;
  const swap = Math.random() < 0.5;
  st.scene.innerHTML = `${backdrop()}
    ${personSvg('alMe', { shirt: '#c58db0', hair: '#2f2420' })}
    <rect y="540" width="1600" height="72" fill="url(#esTop)"/><rect y="540" width="1600" height="4" fill="#f4e7d3"/>
    <rect y="612" width="1600" height="288" fill="url(#esFront)"/><path d="M0 612H1600" stroke="#8c6545" stroke-width="4"/>
    <rect x="540" y="150" width="200" height="392" rx="22" fill="url(#esChrome)" ${OUT}/>
    <text x="640" y="182" text-anchor="middle" font-size="15" font-weight="800" fill="#8d99a1">스팀</text>
    <g id="alKnob" data-obj="knob"><circle cx="${KNOB.x}" cy="${KNOB.y}" r="46" fill="#e9eef1" ${OUT}/><circle cx="${KNOB.x}" cy="${KNOB.y}" r="32" fill="url(#esChrome)" ${OUT}/>
      <rect id="alLever" x="${KNOB.x - 9}" y="${KNOB.y - 42}" width="18" height="54" rx="8" fill="#3b3634" ${OUT}/>
      <circle id="alRing" cx="${KNOB.x}" cy="${KNOB.y}" r="56" fill="none" stroke="#2e9b5c" stroke-width="8" stroke-dasharray="351.9" stroke-dashoffset="351.9" transform="rotate(-90 ${KNOB.x} ${KNOB.y})"/>
      <text x="${KNOB.x}" y="${KNOB.y + 84}" text-anchor="middle" font-size="16" font-weight="900" fill="#5f6b73">스팀 밸브</text></g>
    <path d="M740 300H752Q770 300 770 320V${TIP.y}" stroke="#4a3b33" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M740 300H752Q770 300 770 320V${TIP.y}" stroke="#c9d3d9" stroke-width="12" fill="none" stroke-linecap="round"/>
    <rect x="${SPOT.x - 60}" y="${SPOT.y + 2}" width="120" height="8" rx="3" fill="#d6c2a2"/>
    ${steelPitcher('alUsed', { used: true, label: '방금 우유 쓴 피처' })}
    ${steelPitcher('alClean', { label: '씻어 둔 피처' })}
    ${carton('alMilk', { name: '우유', color: '#3d7bd6' })}
    ${carton('alSoy', { name: '두유', color: '#8bb35a', sub: '무가당' })}
    <g id="alCupG" style="display:none">${mug('alCup', { level: 0.3 })}</g>
    <g id="alStick" data-obj="sticker" style="display:none"><rect x="-44" y="-22" width="88" height="44" rx="10" fill="#8bb35a" ${OUT}/><text y="8" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">두유</text></g>
    <g id="alPuffs"></g><path id="alPour" d="" stroke="#f1ead8" stroke-width="10" stroke-linecap="round" fill="none"/>`;
  const $ = s => st.scene.querySelector(s);
  $('#alMe').setAttribute('transform', `translate(${ME.x} ${ME.y})`);
  setMood(st, 'alMe', 'worried');
  const used = new Piece($('#alUsed'), swap ? CLEAN.x : USED.x, USED.y);
  const clean = new Piece($('#alClean'), swap ? USED.x : CLEAN.x, CLEAN.y);
  const milk = new Piece($('#alMilk'), swap ? SOY.x : MILK.x, MILK.y);
  const soy = new Piece($('#alSoy'), swap ? MILK.x : SOY.x, SOY.y);
  const cup = new Piece($('#alCupG'), CUP.x, CUP.y);
  const stick = new Piece($('#alStick'), STICK.x, STICK.y);

  // ---------------------------------------------------------------- 1) 대화
  st.step(0); st.allow();
  await ask(st, task.choice, { onWrong: () => setMood(st, 'alMe', 'worried') });
  setMood(st, 'alMe', 'normal');
  say(st, '다행이다… 그럼 두유 라테로 주세요. 꼭 깨끗하게 부탁해요!');

  // ---------------------------------------------------------------- 2) 피처
  st.step(1); st.allow('pitcher');
  await choose(st, {
    right: clean, to: SPOT, r: 90, zone: [60, 30],
    wrongs: [{ piece: used, msg: '우유가 묻은 피처예요! 남은 우유 때문에 알레르기가 생길 수 있어요 (교차 오염)' }],
    hint: '<em>깨끗한 피처</em>를 골라 스팀 노즐 아래에 놓아요<small>우유를 쓰던 도구는 쓰면 안 돼요</small>',
  });
  sfx.clink(); st.floatText(SPOT.x, SPOT.y - 170, '깨끗한 피처!');
  await used.to({ x: 1700 }, 500, ease.io);

  // ---------------------------------------------------------------- 3) 두유
  st.step(2); st.allow('carton');
  await choose(st, {
    right: soy, to: { x: SPOT.x + 70, y: SPOT.y - 160 }, r: 110, zone: [70, 60],
    wrongs: [{ piece: milk, msg: '그건 우유예요! 손님은 우유 알레르기가 있어요' }],
    hint: '<em>두유</em>를 피처 위로 가져가 부어요',
  });
  const pour = $('#alPour'); const snd = sfx.pour();
  await soy.to({ r: -110 }, 300);
  await anim(1400, (k) => { pour.setAttribute('d', `M${SPOT.x - 10} ${SPOT.y - 200}L${SPOT.x - 10} ${lerp(SPOT.y - 20, SPOT.y - 90, k)}`); });
  pour.setAttribute('d', ''); snd.stop();
  await soy.to({ x: 1700, r: 0 }, 500, ease.io);
  await milk.to({ x: 1700 }, 400, ease.io);
  st.floatText(SPOT.x, SPOT.y - 170, '두유 준비!');

  // ---------------------------------------------------------------- 4) 스팀
  st.step(3); st.allow('knob');
  st.hint('<em>스팀 밸브</em>를 <em>꾹 누르고</em> 있어요<small>초록 원이 다 찰 때까지 두유를 데워요</small>');
  st.guide('tap', KNOB);
  let s = null; let puffT = 0;
  await st.hold($('#alKnob'), 2600, (p, down, edge) => {
    $('#alRing').setAttribute('stroke-dashoffset', (351.9 * (1 - p)).toFixed(1));
    $('#alLever').setAttribute('transform', `rotate(${down ? 90 : 0} ${KNOB.x} ${KNOB.y})`);
    if (edge === 'start') { s = sfx.steam(); st.stopGuide(); }
    if (edge === 'stop') { s?.stop(); s = null; }
    if (down && performance.now() - puffT > 160) { puffT = performance.now(); puff(SPOT.x, SPOT.y - 140); }
  });
  $('#alLever').removeAttribute('transform');
  sfx.ok(); st.floatText(KNOB.x, KNOB.y - 80, '따뜻해요!');

  // ---------------------------------------------------------------- 5) 잔에 붓기
  st.step(4); st.allow('pitcher');
  $('#alCupG').style.display = ''; cup.set({ s: 0.3 }); await cup.to({ s: 1 }, 300, ease.back);
  await place(st, clean, { to: { x: CUP.x + 80, y: CUP.y - 120 }, r: 110, zone: [70, 50], hint: '에스프레소가 담긴 잔에 <em>피처</em>를 가져가 두유를 부어요', snap: false });
  await clean.to({ x: CUP.x + 80, y: CUP.y - 120, r: -60 }, 300);
  const s2 = sfx.pour(); const liq = $('#alCup .mug-liq');
  await anim(1500, (k) => {
    pour.setAttribute('d', `M${CUP.x + 4} ${CUP.y - 200}L${CUP.x + 4} ${CUP.y - lerp(30, 88, k)}`);
    liq.setAttribute('y', -lerp(30, 88, k)); liq.setAttribute('fill', k < 0.5 ? '#7a4a2a' : '#b98b62');
  });
  pour.setAttribute('d', ''); s2.stop();
  await clean.to({ x: SPOT.x, y: SPOT.y, r: 0 }, 400, ease.io);

  // ---------------------------------------------------------------- 6) 스티커
  st.step(5); st.allow('sticker');
  $('#alStick').style.display = '';
  await place(st, stick, { to: { x: CUP.x, y: CUP.y - 52 }, r: 70, zone: [50, 26], hint: '<em>\'두유\' 스티커</em>를 잔에 붙여요<small>다른 직원도 알 수 있게 표시해요</small>' });
  sfx.snap(); stick.set({ s: 0.8 });
  const g = document.createElementNS(NS, 'g'); g.appendChild($('#alStick')); $('#alCup').appendChild(g);
  stick.set({ x: 0, y: -52 }); $('#alStick').removeAttribute('data-obj');

  // ---------------------------------------------------------------- 7) 내기
  st.step(6); st.allow('cup');
  await place(st, cup, { to: { x: ME.x - 60, y: 598 }, r: 140, zone: [90, 40], hint: '<em>잔</em>을 손님 앞에 놓아 드려요' });
  sfx.clink(); setMood(st, 'alMe', 'happy');
  say(st, '두유로, 깨끗한 피처로 만들어 주셨네요. 정말 고마워요!');
  sfx.great(); await sleep(1800); say(st, '');

  await st.result({
    head: '알레르기 손님 응대 끝! 🥛',
    rows: [['만든 음료', '두유 라테 (깨끗한 피처)'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };

  function puff(x, y) {
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('fill', '#fff'); $('#alPuffs').appendChild(c);
    const dx = (Math.random() - 0.5) * 60;
    anim(700, (k) => { c.setAttribute('cx', x + dx * k); c.setAttribute('cy', y - 90 * k); c.setAttribute('r', 10 + 22 * k); c.setAttribute('opacity', 0.85 * (1 - k)); }).then(() => c.remove());
  }
}
