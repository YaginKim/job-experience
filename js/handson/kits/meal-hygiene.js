// 위생 준비: 시계·반지를 빼서 사물함에 → 위생복·위생모 입히기 → 물 틀어 손 적시고 잠그기 → 비누 눌러 30초 문지르기(빨리 흐르는 시계)
// → 물 틀어 헹구고 잠그기 → 손 소독 → 위생 장갑. 순서를 건너뛰어 다른 걸 만지면 실수예요.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, rub, score } from './common.js';
import { kitchen, counter, cookSvg, gownSvg, capSvg, handsSvg, STEEL, STEEL_D } from './kitchen.js';

export const STEPS = ['시계·반지 빼서 사물함에 넣기', '위생복과 위생모 입기', '비누로 30초 이상 손 씻고 물 잠그기', '손 소독하기', '위생 장갑 끼기'];
const W = { x: 640, y: 560 };
const LOCKER = { x: 300, y: 760 };
const HANDS = { x: 1250, y: 430 };
const TAP = { x: 1250, y: 250 };
const SOAP = { x: 1480, y: 558 };
const SAN = { x: 1040, y: 558 };
const GLOVE = { x: 1480, y: 330 };

export async function run(task) {
  const st = openStage({ title: `🧼 ${task.name}`, sheet: '위생 준비 순서', steps: STEPS });
  st.scene.innerHTML = `
    ${kitchen()}
    <g transform="translate(${LOCKER.x} ${LOCKER.y})"><rect x="-80" y="-300" width="160" height="300" rx="6" fill="#6c9bd2" ${OUT}/>
      <path d="M-80 -150H80" stroke="#2f4858" stroke-width="4"/><rect x="-30" y="-240" width="60" height="10" rx="4" fill="#2f4858"/><rect x="-30" y="-100" width="60" height="10" rx="4" fill="#2f4858"/>
      <rect x="-56" y="-290" width="112" height="34" rx="6" fill="#fff"/><text y="-266" text-anchor="middle" font-size="18" font-weight="900" fill="#2f3a44">사물함</text></g>
    <g transform="translate(${W.x} ${W.y})">${cookSvg('hgW', { shirt: '#c8553d' })}${gownSvg('hgGown')}${capSvg('hgCap', 'display:none')}
      <g id="hgGloves" style="display:none">${[-1, 1].map(s => `<circle cx="${s * 144}" cy="-14" r="26" fill="#7cc4e8" ${OUT}/>`).join('')}</g>
      <g id="hgWatch" data-obj="jewel"><circle cx="-144" cy="-44" r="30" fill="#fff" opacity=".01"/><rect x="-168" y="-52" width="48" height="16" rx="5" fill="#2f3a44"/><circle cx="-144" cy="-44" r="11" fill="#f0d060" ${OUT}/></g>
      <g id="hgRing" data-obj="jewel"><circle cx="150" cy="-4" r="28" fill="#fff" opacity=".01"/><circle cx="150" cy="-4" r="9" fill="none" stroke="#f0c020" stroke-width="5"/></g></g>
    <g id="hgHang"><path d="M820 160H1000" stroke="${STEEL_D}" stroke-width="8"/>
      <g id="hgGownItem"><g transform="translate(0 60) scale(.6)">${gownSvg('hgGownI', '')}</g><rect x="-90" y="-70" width="180" height="160" fill="#fff" opacity=".01"/></g>
      <g id="hgCapItem"><g transform="translate(0 225) scale(.7)">${capSvg()}</g><rect x="-60" y="-35" width="120" height="70" fill="#fff" opacity=".01"/></g></g>
    ${counter(980, 1580, 560)}
    <ellipse cx="${HANDS.x}" cy="578" rx="190" ry="26" fill="#7d8a95"/>
    <g id="hgTap" data-obj="tap"><rect x="${TAP.x - 60}" y="${TAP.y - 70}" width="120" height="120" fill="#fff" opacity=".01"/>
      <path d="M${TAP.x - 10} ${TAP.y - 60}H${TAP.x + 10}V${TAP.y + 20}H${TAP.x - 10}Z" fill="${STEEL}" ${OUT}/><g id="hgLever"><rect x="${TAP.x - 46}" y="${TAP.y - 72}" width="92" height="22" rx="8" fill="${STEEL}" ${OUT}/>
      <circle cx="${TAP.x + 40}" cy="${TAP.y - 61}" r="12" fill="#6fb3d9" ${OUT}/></g></g>
    <rect id="hgWater" x="${TAP.x - 8}" y="${TAP.y + 20}" width="16" height="${578 - TAP.y - 20}" fill="#9fd4f0" opacity=".85" style="display:none;pointer-events:none"/>
    <g id="hgSoap" data-obj="soap" transform="translate(${SOAP.x} ${SOAP.y})"><rect x="-50" y="-120" width="100" height="130" fill="#fff" opacity=".01"/>
      <rect x="-30" y="-80" width="60" height="80" rx="10" fill="#f5b5c8" ${OUT}/><path d="M-6 -80V-104H30" stroke="#2f3a44" stroke-width="10" fill="none"/>
      <text y="-30" text-anchor="middle" font-size="16" font-weight="900" fill="#2f3a44">비누</text></g>
    <g id="hgSan" data-obj="san" transform="translate(${SAN.x} ${SAN.y})"><rect x="-50" y="-120" width="100" height="130" fill="#fff" opacity=".01"/>
      <rect x="-30" y="-80" width="60" height="80" rx="10" fill="#9fd4f0" ${OUT}/><path d="M-6 -80V-104H30" stroke="#2f3a44" stroke-width="10" fill="none"/>
      <text y="-34" text-anchor="middle" font-size="15" font-weight="900" fill="#2f3a44">손</text><text y="-14" text-anchor="middle" font-size="15" font-weight="900" fill="#2f3a44">소독제</text></g>
    <g id="hgGloveBox" data-obj="glove" transform="translate(${GLOVE.x} ${GLOVE.y})"><rect x="-70" y="-50" width="140" height="90" rx="8" fill="#fff" ${OUT}/>
      <path d="M-30 -50Q0 -80 30 -50" fill="#7cc4e8" ${OUT}/><text y="6" text-anchor="middle" font-size="17" font-weight="900" fill="#2f6aa5">위생 장갑</text></g>
    <g id="hgHandsWrap" style="display:none">${handsSvg('hgHands', { obj: 'hands' })}</g>
    <g id="hgFoam" style="display:none;pointer-events:none" opacity="0">${Array.from({ length: 16 }, (_, i) => `<circle cx="${HANDS.x - 140 + ((i * 53) % 280)}" cy="${HANDS.y - 50 + ((i * 37) % 110)}" r="${10 + (i % 3) * 5}" fill="#fff" stroke="#cfe6f2" stroke-width="3"/>`).join('')}</g>
    <g id="hgClock" style="display:none"><rect x="1060" y="130" width="120" height="70" rx="12" fill="#fff" ${OUT}/><text id="hgSec" x="1120" y="178" text-anchor="middle" font-size="34" font-weight="900" fill="#2f6aa5">0초</text></g>`;
  const $ = s => st.scene.querySelector(s);
  const hands = new Piece($('#hgHandsWrap'), HANDS.x, HANDS.y);

  // ---------------------------------------------------------------- 1) 시계·반지
  st.step(0); st.allow('jewel');
  st.hint('<em>시계</em>와 <em>반지</em>를 눌러 빼서 사물함에 넣어요 <small>틈에 세균이 숨어요</small>');
  st.guide('tap', { x: W.x - 144, y: W.y - 44 });
  await Promise.all(['#hgWatch', '#hgRing'].map(async (id) => {
    const el = $(id);
    await st.tap(el);
    st.stopGuide(); el.removeAttribute('data-obj');
    const p = new Piece(el, 0, 0);
    await p.hop(LOCKER.x - W.x, LOCKER.y - 200 - W.y, 500, 80);
    el.remove(); sfx.clink();
  }));

  // ---------------------------------------------------------------- 2) 위생복·위생모
  st.step(1); st.allow('gown', 'cap');
  $('#hgGownItem').setAttribute('data-obj', 'gown'); $('#hgCapItem').setAttribute('data-obj', 'cap');
  st.hint('걸이에 있는 <em>위생복</em>과 <em>위생모</em>를 끌어다 입혀요');
  st.guide('drag', { x: 870, y: 340 }, { x: W.x, y: W.y - 100 });
  await Promise.all([
    { item: '#hgGownItem', wear: '#hgGown', at: [870, 340], zone: { x: W.x, y: W.y - 90, r: 160 } },
    { item: '#hgCapItem', wear: '#hgCap', at: [975, 185], zone: { x: W.x, y: W.y - 300, r: 110 } },
  ].map(async (g) => {
    const p = new Piece($(g.item), g.at[0], g.at[1]);
    await st.drag(p, { zones: [g.zone] });
    st.stopGuide(); $(g.item).remove(); $(g.wear).style.display = ''; sfx.snap();
  }));
  sfx.ok();

  // ---------------------------------------------------------------- 3) 손 씻기
  st.step(2);
  $('#hgHandsWrap').style.display = '';
  // the student opens and closes the tap; the sound belongs to the water and stops with it
  let flow = null;
  const faucet = async (on, msg) => {
    st.allow('tap'); st.hint(msg); st.guide('tap', TAP);
    await st.tap($('#hgTap')); st.stopGuide(); st.allow();
    if (on) flow = sfx.pour(); else flow?.stop();
    $('#hgWater').style.display = on ? '' : 'none'; $('#hgLever').setAttribute('transform', on ? `rotate(-24 ${TAP.x} ${TAP.y - 61})` : '');
  };
  await faucet(true, '손을 씻어요. 먼저 <em>수도꼭지</em>를 눌러 물을 틀어요');
  await sleep(700);
  await faucet(false, '손을 적셨어요. <em>수도꼭지</em>를 다시 눌러 물을 <em>잠가요</em> <small>비누칠할 때는 물을 아껴요</small>');
  await sleep(250);
  st.allow('soap');
  st.hint('<em>비누</em>를 눌러 손에 묻혀요');
  st.guide('tap', { x: SOAP.x, y: SOAP.y - 60 });
  await st.tap($('#hgSoap'));
  st.stopGuide(); sfx.pump(220);
  const foam = $('#hgFoam'); foam.style.display = ''; foam.setAttribute('opacity', '.4');
  st.allow('hands');
  $('#hgClock').style.display = '';
  st.hint('손을 <em>문질러</em> 거품을 내요. 손바닥, 손등, 손가락 사이까지 <em>30초 이상</em>! <small>시계가 빨리 흘러가요</small>');
  st.zone('rub', HANDS.x, HANDS.y, 150, 90);
  st.guide('tap', HANDS);
  await rub(st, hands, { at: () => HANDS, r: 200, need: 1500, progress: (k) => { $('#hgSec').textContent = `${Math.round(k * 30)}초`; foam.setAttribute('opacity', (0.4 + k * 0.6).toFixed(2)); } });
  st.zone('rub'); st.stopGuide();
  $('#hgSec').setAttribute('fill', '#2e9e5b');
  await faucet(true, '30초 넘게 씻었어요! <em>수도꼭지</em>를 눌러 거품을 헹궈요');
  for (let k = 12; k >= 0; k--) { foam.setAttribute('opacity', (k / 12).toFixed(2)); await sleep(90); }
  foam.style.display = 'none'; $('#hgClock').style.display = 'none';
  await faucet(false, '깨끗해졌어요! <em>수도꼭지</em>를 다시 눌러 물을 꼭 <em>잠가요</em>');
  sfx.ok(); st.floatText(TAP.x, TAP.y - 90, '물을 잠갔어요!');
  $('#hgTap').removeAttribute('data-obj');

  // ---------------------------------------------------------------- 4) 소독
  st.step(3); st.allow('san');
  st.hint('<em>손 소독제</em>를 눌러 손을 소독해요');
  st.guide('tap', { x: SAN.x, y: SAN.y - 60 });
  await st.tap($('#hgSan'));
  st.stopGuide(); sfx.steam(350);
  st.sparkle?.(HANDS.x - 70, HANDS.y); st.sparkle?.(HANDS.x + 70, HANDS.y);
  $('#hgSan').removeAttribute('data-obj');
  await sleep(500);

  // ---------------------------------------------------------------- 5) 장갑
  st.step(4); st.allow('glove');
  st.hint('<em>위생 장갑</em>을 끌어다 손에 껴요');
  const gl = new Piece($('#hgGloveBox'), GLOVE.x, GLOVE.y);
  st.zone('hands', HANDS.x, HANDS.y, 150, 90);
  st.guide('drag', GLOVE, HANDS);
  await st.drag(gl, { zones: [{ x: HANDS.x, y: HANDS.y, r: 170 }] });
  st.stopGuide(); st.zone('hands');
  await gl.to({ x: GLOVE.x, y: GLOVE.y }, 200);
  $('#hgGloveBox').removeAttribute('data-obj');
  st.scene.querySelectorAll('#hgHands .skin').forEach(p => p.setAttribute('fill', '#7cc4e8'));
  $('#hgGloves').style.display = '';
  sfx.great(); st.floatText(W.x, W.y - 400, '위생 준비 끝!');
  await sleep(1000);

  await st.result({
    head: '위생 준비 끝! 🧼',
    rows: [['뺀 것', '시계, 반지'], ['입은 것', '위생복, 위생모, 위생 장갑'], ['손 씻기', '비누로 30초 + 물 잠그기 + 소독'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
