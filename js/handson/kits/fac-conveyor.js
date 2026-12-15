// 컨베이어 멈춤 대처: 어떻게 할지 대답 고르기(관리자 선택지) → 비상정지 버튼 → 끼인 상자 빼기 → 무전기로 보고.
// 비상정지 전에 상자를 만지면 실수.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, ask, say, place, score } from './common.js';
import { workshop, boxSvg, radioSvg } from './factory.js';

export const STEPS = ['상황 보고 어떻게 할지 정하기', '비상정지 버튼 누르기', '끼인 상자 빼기', '무전기로 반장님께 알리기'];
const BELT = { x0: 540, x1: 1580, y: 470, h: 40 };
const GAP = 1070;
const STOP = { x: 650, y: 612 };
const STUCK = { x: GAP - 6, y: 500, r: 24 };
const CART = { x: 1250, y: 712 };
const RADIO = { x: 1450, y: 650 };
const LAMP = { x: 1500, y: 250 };

export async function run(task) {
  const st = openStage({ title: `⛔ ${task.name}`, sheet: '대처 순서', steps: STEPS });
  st.defs.innerHTML = `<clipPath id="cvClip"><rect x="${BELT.x0}" y="${BELT.y}" width="${BELT.x1 - BELT.x0}" height="${BELT.h}"/></clipPath>`;
  st.scene.innerHTML = `
    ${workshop()}
    <path d="M${LAMP.x} ${LAMP.y + 30}V${BELT.y}" stroke="#6b7782" stroke-width="12"/>
    <circle id="cvLamp" cx="${LAMP.x}" cy="${LAMP.y}" r="32" fill="#f2a530" ${OUT}/>
    <rect x="${LAMP.x - 36}" y="${LAMP.y + 26}" width="72" height="16" rx="4" fill="#3b4a57"/>
    ${[600, 900, 1200, 1520].map(x => `<rect x="${x - 10}" y="${BELT.y + BELT.h}" width="20" height="${756 - BELT.y - BELT.h}" fill="#6b7782" ${OUT}/>`).join('')}
    <rect x="${BELT.x0}" y="${BELT.y}" width="${BELT.x1 - BELT.x0}" height="${BELT.h}" fill="#2f3a44" ${OUT}/>
    <g clip-path="url(#cvClip)"><g id="cvStripes">${Array.from({ length: 60 }, (_, i) => `<rect x="${BELT.x0 - 40 + i * 28}" y="${BELT.y + 6}" width="10" height="${BELT.h - 12}" fill="#4d5c69"/>`).join('')}</g></g>
    <rect x="${GAP - 12}" y="${BELT.y - 2}" width="24" height="${BELT.h + 4}" fill="#1c242b"/>
    <circle cx="${GAP}" cy="${BELT.y + BELT.h / 2}" r="14" fill="#9aa4ad" ${OUT}/>
    <rect x="${BELT.x0}" y="${BELT.y + BELT.h}" width="${BELT.x1 - BELT.x0}" height="18" fill="#8d9aa6" ${OUT}/>
    ${boxSvg('cvB1', { w: 140, h: 100, obj: '' })}${boxSvg('cvB2', { w: 140, h: 100, obj: '' })}
    <g id="cvPanel"><rect x="${STOP.x - 70}" y="${STOP.y - 60}" width="140" height="150" rx="10" fill="#f2c230" ${OUT}/>
      <text x="${STOP.x}" y="${STOP.y + 78}" text-anchor="middle" font-size="20" font-weight="900" fill="#2f3a44">비상정지</text>
      <g id="cvStop" data-obj="estop" transform="translate(${STOP.x} ${STOP.y})"><circle r="44" fill="#fff" opacity=".01"/><rect x="-22" y="6" width="44" height="22" fill="#6b7782" ${OUT}/><g class="cap"><ellipse rx="40" ry="34" fill="#e2463a" ${OUT}/><ellipse cx="-10" cy="-12" rx="14" ry="8" fill="#fff" opacity=".5"/></g></g></g>
    <g id="cvCart"><rect x="${CART.x - 110}" y="${CART.y}" width="220" height="16" rx="4" fill="#3f7fbf" ${OUT}/><circle cx="${CART.x - 80}" cy="${CART.y + 30}" r="13" fill="#2f3a44"/><circle cx="${CART.x + 80}" cy="${CART.y + 30}" r="13" fill="#2f3a44"/>
      <path d="M${CART.x + 110} ${CART.y}V${CART.y - 90}" stroke="#3f7fbf" stroke-width="10" stroke-linecap="round"/><text x="${CART.x}" y="${CART.y + 70}" text-anchor="middle" font-size="18" font-weight="900" fill="#2f3a44">대차</text></g>
    ${boxSvg('cvStuck', { w: 150, h: 110, obj: '' })}
    ${radioSvg('cvRadio')}`;
  const $ = s => st.scene.querySelector(s);
  new Piece($('#cvB1'), 720, BELT.y); new Piece($('#cvB2'), 900, BELT.y); new Piece($('#cvRadio'), RADIO.x, RADIO.y);
  const box = new Piece($('#cvStuck'), STUCK.x, STUCK.y).set({ r: STUCK.r });
  const lamp = $('#cvLamp'); const stripes = $('#cvStripes');

  // belt and lamp: 'jam' (twitching, orange blink), 'stop' (still, red), 'run' (smooth, green)
  let mode = 'jam'; let off = 0;
  const t0 = performance.now();
  const loop = (now) => {
    if (!st.root.isConnected) return;
    const t = (now - t0) / 1000;
    if (mode === 'jam') { off = Math.sin(t * 40) * 3; lamp.setAttribute('fill', Math.floor(t * 3) % 2 ? '#f2a530' : '#7a5a2a'); box.set({ r: STUCK.r + Math.sin(t * 40) * 1.5 }); }
    if (mode === 'run') off = (off + 2.2) % 28;
    stripes.setAttribute('transform', `translate(${off.toFixed(1)} 0)`);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // touching the box before the machine is stopped
  const early = (e) => {
    if (mode !== 'jam') return;
    e.preventDefault(); st.addMistake(); sfx.no();
    st.root.classList.remove('shake'); void st.root.offsetWidth; st.root.classList.add('shake');
    st.toast('<span class="hs-warn">위험해요! 기계가 갑자기 움직이면 손이 끼여요. <b>비상정지 버튼</b>부터 눌러요</span>', 2200);
  };
  box.el.addEventListener('pointerdown', early);

  // ---------------------------------------------------------------- 1) 대답
  st.step(0); st.allow();
  st.hint('컨베이어가 멈췄어요! <em>어떻게 할까요?</em>');
  await ask(st, task.choice, { who: '상황' });
  say(st, '');

  // ---------------------------------------------------------------- 2) 비상정지
  st.step(1); st.allow('estop');
  st.hint('먼저 노란 상자의 빨간 <em>비상정지 버튼</em>을 눌러 기계를 완전히 멈춰요');
  st.guide('tap', STOP);
  await st.tap($('#cvStop'));
  st.stopGuide(); sfx.thud();
  $('#cvStop .cap').setAttribute('transform', 'translate(0 10) scale(1 .8)');
  mode = 'stop'; box.set({ r: STUCK.r }); lamp.setAttribute('fill', '#e2463a');
  st.floatText(STOP.x, STOP.y - 80, '기계 정지!', '#c0392b');
  await sleep(700);

  // ---------------------------------------------------------------- 3) 상자 빼기
  st.step(2); st.allow('box');
  box.el.removeEventListener('pointerdown', early);
  box.el.setAttribute('data-obj', 'box');
  await place(st, box, { to: CART, r: 140, zone: [110, 40], from: { x: STUCK.x, y: STUCK.y - 60 }, hint: '기계가 멈췄어요. 이제 <em>끼인 상자</em>를 빼서 <em>대차</em>에 올려요' });
  sfx.thud(); box.el.removeAttribute('data-obj');

  // ---------------------------------------------------------------- 4) 보고
  st.step(3); st.allow('radio');
  st.hint('<em>무전기</em>로 반장님께 무슨 일이 있었는지 알려요<small>다시 켜는 건 반장님이 확인한 뒤에!</small>');
  st.guide('tap', RADIO);
  await st.tap($('#cvRadio'));
  st.stopGuide(); sfx.chirp();
  say(st, '컨베이어에 상자가 끼어서 비상정지 버튼을 누르고 상자를 뺐습니다.', '나');
  await sleep(2200);
  say(st, '잘했어요! 다치지 않았죠? 벨트를 점검하고 제가 다시 켤게요.', '반장님');
  await sleep(1800);
  $('#cvStop .cap').removeAttribute('transform');
  lamp.setAttribute('fill', '#3cb371'); mode = 'run'; sfx.great();
  st.floatText(1000, BELT.y - 60, '다시 돌아가요!');
  await sleep(1600);
  say(st, '');

  await st.result({
    head: '컨베이어 멈춤 대처 끝! ⛔',
    rows: [['대처 순서', '비상정지 → 상자 빼기 → 보고'], ['기억할 것', '기계가 완전히 멈춘 뒤에만 손을 대요'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
