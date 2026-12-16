// 쏟아진 우유 치우기: 미끄럼 주의 표지판 먼저 세우기(대걸레를 먼저 잡으면 실수) → 우유갑 버리기
// → 대걸레로 우유 닦기 → 마른 걸레로 물기 닦기 → 바닥이 마른 뒤 표지판 치우기.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, rub, say, setMood, personSvg, score } from './common.js';
import { kitchen, STEEL_D } from './kitchen.js';

export const STEPS = ['미끄럼 주의 표지판 세우기', '우유갑 쓰레기통에 버리기', '대걸레로 우유 닦기', '마른 걸레로 물기 닦기', '표지판 치우기'];
const FLOOR = 620;
const PUD = { x: 1060, y: 710 };
const SIGN = { x: 280, y: 700 };
const MOP = { x: 420, y: 700 };
const RAG = { x: 300, y: 450 };
const BIN = { x: 1440, y: 760 };
const KID = { x: 1330, y: 600 };

export async function run(task) {
  const st = openStage({ title: `🥛 ${task.name}`, sheet: '바닥 청소 순서', steps: STEPS });
  st.scene.innerHTML = `
    ${kitchen({ floor: FLOOR })}
    <rect x="200" y="${FLOOR - 300}" width="300" height="300" rx="8" fill="#dfe5ea" ${OUT}/><text x="350" y="${FLOOR - 270}" text-anchor="middle" font-size="18" font-weight="900" fill="#2f3a44">청소 도구함</text>
    <g transform="translate(${PUD.x - 120} ${FLOOR - 20})"><rect x="-260" y="-120" width="520" height="22" rx="6" fill="#e8c890" ${OUT}/><path d="M-230 -98V60M230 -98V60" stroke="#a3773f" stroke-width="16"/>
      <rect x="-240" y="-10" width="480" height="18" rx="6" fill="#c9a06a" ${OUT}/></g>
    <g transform="translate(${KID.x} ${KID.y}) scale(.75)">${personSvg('mkKid', { shirt: '#b8457a', long: true })}</g>
    <g transform="translate(${BIN.x} ${BIN.y})"><path d="M-55 -120H55L46 0H-46Z" fill="#5f7080" ${OUT}/><rect x="-62" y="-134" width="124" height="18" rx="6" fill="#3b4a57" ${OUT}/>
      <text y="-52" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">쓰레기통</text></g>
    <path id="mkDrip" d="M${PUD.x - 70} ${FLOOR - 118}q6 30 -2 60t4 70" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/>
    <g id="mkPuddle"><path d="M${PUD.x - 170} ${PUD.y}Q${PUD.x - 160} ${PUD.y - 46} ${PUD.x - 40} ${PUD.y - 40}Q${PUD.x + 60} ${PUD.y - 60} ${PUD.x + 150} ${PUD.y - 20}Q${PUD.x + 190} ${PUD.y + 20} ${PUD.x + 80} ${PUD.y + 40}Q${PUD.x - 60} ${PUD.y + 56} ${PUD.x - 170} ${PUD.y}Z" fill="#fff" stroke="#e6ecf0" stroke-width="4"/></g>
    <g id="mkWet" opacity="0"><ellipse cx="${PUD.x}" cy="${PUD.y}" rx="180" ry="50" fill="#5fa8d8" opacity=".6"/><path d="M${PUD.x - 80} ${PUD.y - 10}h50M${PUD.x + 30} ${PUD.y + 12}h60" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>
    <g id="mkCarton" transform="translate(${PUD.x - 90} ${FLOOR - 150}) rotate(80)"><rect x="-40" y="-80" width="100" height="140" fill="#fff" opacity=".01"/>
      <path d="M-24 0V-60L0 -76L24 -60V0Z" fill="#fff" ${OUT}/><rect x="-24" y="-44" width="48" height="26" fill="#6fb3d9"/><text y="-26" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">우유</text></g>
    <g id="mkSign" data-obj="sign"><rect x="-70" y="-190" width="140" height="200" fill="#fff" opacity=".01"/>
      <path d="M-56 0L-20 -170H20L56 0Z" fill="#f2c230" ${OUT}/><path d="M-30 -40L0 -150L30 -40" fill="none"/>
      <text y="-110" text-anchor="middle" font-size="16" font-weight="900" fill="#2f3a44">미끄럼</text><text y="-88" text-anchor="middle" font-size="16" font-weight="900" fill="#2f3a44">주의</text>
      <text y="-46" text-anchor="middle" font-size="34">⚠</text></g>
    <g id="mkMop" data-obj="mop"><rect x="-60" y="-330" width="120" height="340" fill="#fff" opacity=".01"/>
      <rect x="-6" y="-320" width="12" height="300" rx="5" fill="#a3773f" ${OUT}/><rect x="-56" y="-26" width="112" height="22" rx="6" fill="${STEEL_D}" ${OUT}/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${-50 + i * 12.5} -6q4 10 0 18" stroke="#e8e0cc" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')}</g>
    <g id="mkRag" data-obj="rag"><rect x="-60" y="-36" width="120" height="72" fill="#fff" opacity=".01"/><rect x="-52" y="-26" width="104" height="52" rx="10" fill="#7cc4e8" ${OUT}/>
      <text y="6" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">마른 걸레</text></g>`;
  const $ = s => st.scene.querySelector(s);
  const sign = new Piece($('#mkSign'), SIGN.x, SIGN.y);
  const mop = new Piece($('#mkMop'), MOP.x, MOP.y);
  const rag = new Piece($('#mkRag'), RAG.x, RAG.y);
  setMood(st, 'mkKid', 'worried');
  say(st, '앗! 우유를 쏟았어요… 죄송해요!', '학생');

  // ---------------------------------------------------------------- 1) 표지판
  st.step(0); st.allow('sign');
  st.hint('누가 미끄러지지 않게 <em>미끄럼 주의 표지판</em>을 먼저 우유 옆에 세워요');
  const SPOT = { x: PUD.x + 210, y: PUD.y + 10 };
  st.zone('sign', SPOT.x, SPOT.y - 60, 60, 70);
  st.guide('drag', { x: SIGN.x, y: SIGN.y - 80 }, { x: SPOT.x, y: SPOT.y - 80 });
  await st.drag(sign, { zones: [{ x: SPOT.x, y: SPOT.y, r: 160 }] });
  st.stopGuide(); st.zone('sign');
  sign.el.removeAttribute('data-obj');
  await sign.to({ ...SPOT }, 160); sfx.thud();
  setMood(st, 'mkKid', 'normal');
  say(st, '');

  // ---------------------------------------------------------------- 2) 우유갑
  st.step(1); st.allow('carton');
  $('#mkCarton').setAttribute('data-obj', 'carton');
  st.hint('쓰러진 <em>우유갑</em>을 눌러 <em>쓰레기통</em>에 버려요');
  const carton = new Piece($('#mkCarton'), PUD.x - 90, FLOOR - 150).set({ r: 80 });
  st.guide('tap', { x: PUD.x - 90, y: FLOOR - 150 });
  await st.tap($('#mkCarton'));
  st.stopGuide(); carton.el.removeAttribute('data-obj');
  $('#mkDrip').remove();
  await carton.hop(BIN.x, BIN.y - 140, 600, 120);
  await carton.to({ y: BIN.y - 60, s: 0.3 }, 160); carton.el.remove(); sfx.clink();

  // ---------------------------------------------------------------- 3) 대걸레
  st.step(2); st.allow('mop');
  st.hint('<em>대걸레</em>로 바닥의 우유를 <em>문질러</em> 닦아요');
  st.zone('pud', PUD.x, PUD.y, 170, 50);
  st.guide('drag', { x: MOP.x, y: MOP.y - 150 }, PUD);
  const pud = $('#mkPuddle'); const wet = $('#mkWet');
  await rub(st, mop, { at: () => PUD, r: 170, need: 1200, progress: (k) => { pud.setAttribute('opacity', (1 - k).toFixed(2)); wet.setAttribute('opacity', Math.min(1, k * 1.5).toFixed(2)); } });
  st.zone('pud'); st.stopGuide();
  mop.el.removeAttribute('data-obj'); pud.remove();

  // ---------------------------------------------------------------- 4) 마른 걸레
  st.step(3); st.allow('rag');
  st.hint('바닥이 아직 <em>젖어</em> 있어요. <em>마른 걸레</em>로 물기를 닦아요');
  st.zone('wet', PUD.x, PUD.y, 170, 50);
  st.guide('drag', RAG, PUD);
  await rub(st, rag, { at: () => PUD, r: 170, need: 700, progress: k => wet.setAttribute('opacity', (1 - k).toFixed(2)) });
  st.zone('wet'); st.stopGuide();
  rag.el.removeAttribute('data-obj'); wet.remove();
  st.sparkle?.(PUD.x, PUD.y);

  // ---------------------------------------------------------------- 5) 표지판 치우기
  st.step(4); st.allow('sign');
  sign.el.setAttribute('data-obj', 'sign');
  st.hint('바닥이 다 말랐어요. 이제 <em>표지판</em>을 <em>청소 도구함</em>에 돌려놓아요');
  st.zone('home', SIGN.x, SIGN.y - 80, 60, 80);
  st.guide('drag', { x: SPOT.x, y: SPOT.y - 80 }, { x: SIGN.x, y: SIGN.y - 80 });
  await st.drag(sign, { zones: [{ x: SIGN.x + 70, y: SIGN.y, r: 170 }] });
  st.stopGuide(); st.zone('home');
  sign.el.removeAttribute('data-obj');
  await sign.to({ ...SIGN }, 160); sfx.thud();
  setMood(st, 'mkKid', 'happy');
  say(st, '고맙습니다! 다음엔 조심할게요.', '학생');
  sfx.great();
  await sleep(1600);
  say(st, '');

  await st.result({
    head: '바닥 청소 끝! 🥛',
    rows: [['먼저 한 일', '미끄럼 주의 표지판 세우기'], ['닦기', '대걸레 → 마른 걸레'], ['마무리', '바닥이 마른 뒤 표지판 치우기'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
