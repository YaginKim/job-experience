// 주문 실수 항의 응대: 화난 손님과 대화(관리자가 고친 선택지 그대로) → 잘못 나온 음료 치우기
// → 아이스 아메리카노 새로 만들기(얼음 → 물 → 샷 → 뚜껑) → 다시 드리기.
import { openStage, Piece, sfx, sleep, anim, lerp, ease } from '../stage.js';
import { barDefs, backdrop, OUT, personSvg, setMood, say, ask, place, score, mug, mugDefs } from './common.js';

export const STEPS = [
  '손님 말을 듣고 대답하기',
  '잘못 나온 음료를 쟁반에 치우기',
  '새 컵에 얼음 담기',
  '물 붓기',
  '에스프레소 샷 붓기',
  '뚜껑 덮기',
  '손님께 다시 드리기',
];
const ME = { x: 1080, y: 600 };       // 앉은 손님
const HOTCUP = { x: 900, y: 640 };
const TRAY = { x: 640, y: 720 };
// 바 화면
const BIN = { x: 690, y: 598 };
const CUP = { x: 940, y: 598 };
const JUG = { x: 1150, y: 598 };
const SHOT = { x: 1290, y: 598 };
const LID = { x: 1420, y: 590 };

const CUP_IN = 'M-46 -2L-56 -164H56L46 -2Z';

export async function run(task) {
  const st = openStage({ title: `🧊 ${task.name}`, sheet: '항의 응대 순서', steps: STEPS });
  st.defs.innerHTML = `${barDefs}${mugDefs}<clipPath id="ccCupClip"><path d="${CUP_IN}"/></clipPath>`;
  const ice = [[-28, -30], [6, -26], [-12, -58], [22, -56], [-30, -86], [4, -90], [26, -84], [-14, -118], [16, -120]]
    .map(([x, y], i) => `<rect class="ice" x="${x - 15}" y="${y - 15}" width="30" height="28" rx="6" fill="#eaf6ff" stroke="#a9cde6" stroke-width="2" transform="rotate(${(i * 23) % 40 - 20} ${x} ${y})" style="display:none"/>`).join('');
  st.scene.innerHTML = `
    <g id="ccTable">
      <rect width="1600" height="900" fill="#f3eee6"/>
      <rect y="0" width="1600" height="560" fill="#fbfaf7"/><path d="M0 560H1600" stroke="#e2d8c8" stroke-width="4"/>
      <rect x="1240" y="120" width="220" height="280" rx="8" fill="#dfe9e2" stroke="#c9d8cd" stroke-width="6"/><path d="M1350 120V400M1240 260H1460" stroke="#c9d8cd" stroke-width="6"/>
      ${personSvg('ccMe', { shirt: '#e0a458', hair: '#2b211d' })}
      <ellipse cx="1000" cy="640" rx="380" ry="60" fill="#d9bd94" ${OUT}/>
      <rect x="985" y="700" width="30" height="200" fill="#8c6545"/>
      <text x="1000" y="650" text-anchor="middle" font-size="18" font-weight="900" fill="#a07a58" opacity=".7">3</text>
      <g id="ccHot" data-obj="drink">${mug('ccHotMug', { obj: 'drink', fill: '#4a2412', level: 0.8 })}
        <path d="M-14 -112q-10 -16 0 -32t0 -32M16 -112q-10 -16 0 -32t0 -32" stroke="#c9c2b8" stroke-width="5" fill="none" stroke-linecap="round"/></g>
      <g id="ccTray"><ellipse cx="${TRAY.x}" cy="${TRAY.y}" rx="150" ry="34" fill="#6b4c36" ${OUT}/><ellipse cx="${TRAY.x}" cy="${TRAY.y - 6}" rx="134" ry="25" fill="#82604a"/>
        <text x="${TRAY.x}" y="${TRAY.y + 60}" text-anchor="middle" font-size="16" font-weight="800" fill="#7b5a3c">쟁반</text></g>
    </g>
    <g id="ccBar" style="display:none">
      ${backdrop()}
      <g><rect x="${BIN.x - 90}" y="${BIN.y - 110}" width="180" height="110" rx="10" fill="url(#esChrome)" ${OUT}/>
        <rect x="${BIN.x - 76}" y="${BIN.y - 100}" width="152" height="30" rx="6" fill="#eaf6ff"/>
        ${[0, 1, 2, 3, 4].map(i => `<rect x="${BIN.x - 70 + i * 28}" y="${BIN.y - 106}" width="24" height="22" rx="5" fill="#fff" stroke="#a9cde6" stroke-width="2"/>`).join('')}
        <text x="${BIN.x}" y="${BIN.y - 30}" text-anchor="middle" font-size="16" font-weight="900" fill="#5f6b73">얼음</text></g>
      <g id="ccScoop" data-obj="scoop"><path d="M-36 -20H36L30 18Q28 26 18 26H-18Q-28 26 -30 18Z" fill="url(#esChrome)" ${OUT}/><rect x="34" y="-8" width="80" height="16" rx="8" fill="#3b3634" ${OUT}/></g>
      <g id="ccCup" data-obj="cup">
        <g clip-path="url(#ccCupClip)"><rect id="ccWater" x="-70" y="0" width="140" height="200" fill="#d9eef9" opacity=".8"/>${ice}</g>
        <path d="M-50 0L-62 -170H62L50 0Z" fill="#e8f4fb" fill-opacity=".35" ${OUT}/>
        <path d="M-40 -150L-34 -20" stroke="#fff" stroke-width="7" opacity=".8" stroke-linecap="round"/>
        <path d="M-58 -120H-42" stroke="#e2634d" stroke-width="3"/>
        <g id="ccLidOn" style="display:none"><path d="M-66 -170H66V-180H-66Z" fill="#e8f4fb" ${OUT}/><path d="M-56 -180Q0 -226 56 -180" fill="#e8f4fb" fill-opacity=".6" ${OUT}/></g>
      </g>
      <g id="ccJug" data-obj="jug"><path d="M-40 0V-150L-56 -168H30L40 -150V0Z" fill="#e8f4fb" fill-opacity=".5" ${OUT}/><rect x="-38" y="-110" width="76" height="108" fill="#d9eef9" opacity=".8"/>
        <path d="M40 -130C76 -130 76 -40 40 -40" fill="none" stroke="#4a3b33" stroke-width="12"/><text y="26" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">물</text></g>
      <g id="ccShot" data-obj="shot"><path d="M-30 0L-34 -80H34L30 0Z" fill="#e8f4fb" fill-opacity=".5" ${OUT}/><rect x="-31" y="-56" width="62" height="54" fill="#3a1d10"/><rect x="-32" y="-60" width="64" height="8" fill="#b8773f"/>
        <text y="26" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">샷 2잔</text></g>
      <g id="ccLid" data-obj="lid"><path d="M-66 0H66V-10H-66Z" fill="#e8f4fb" ${OUT}/><path d="M-56 -10Q0 -56 56 -10" fill="#e8f4fb" fill-opacity=".6" ${OUT}/>
        <text y="30" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">뚜껑</text></g>
      <path id="ccPour" d="" stroke="#d9eef9" stroke-width="10" stroke-linecap="round" fill="none"/>
    </g>`;
  const $ = s => st.scene.querySelector(s);
  $('#ccMe').setAttribute('transform', `translate(${ME.x} ${ME.y})`);
  setMood(st, 'ccMe', 'angry');
  const hot = new Piece($('#ccHot'), HOTCUP.x, HOTCUP.y);
  const scoop = new Piece($('#ccScoop'), BIN.x + 10, BIN.y - 120);
  const cup = new Piece($('#ccCup'), CUP.x, CUP.y);
  const jug = new Piece($('#ccJug'), JUG.x, JUG.y);
  const shot = new Piece($('#ccShot'), SHOT.x, SHOT.y);
  const lid = new Piece($('#ccLid'), LID.x, LID.y);
  const water = $('#ccWater'); let lvl = 0; let tint = 0;
  const drawCup = () => { water.setAttribute('y', (-164 * lvl).toFixed(1)); water.setAttribute('fill', tint ? `rgb(${Math.round(lerp(217, 70, tint))},${Math.round(lerp(238, 36, tint))},${Math.round(lerp(249, 18, tint))})` : '#d9eef9'); };
  drawCup();
  async function view(name) {
    st.stopGuide(); st.clearZones();
    await anim(200, t => { st.scene.style.opacity = 1 - t; });
    $('#ccTable').style.display = name === 'table' ? '' : 'none'; $('#ccBar').style.display = name === 'bar' ? '' : 'none';
    await anim(240, t => { st.scene.style.opacity = t; }); st.scene.style.opacity = '';
  }

  // ---------------------------------------------------------------- 1) 대화
  st.step(0); st.allow();
  await ask(st, task.choice, { onWrong: () => setMood(st, 'ccMe', 'angry') });
  setMood(st, 'ccMe', 'worried');
  say(st, '…네, 그럼 빨리 다시 부탁해요. 아이스 아메리카노요.');

  // ---------------------------------------------------------------- 2) 치우기
  st.step(1); st.allow('drink');
  await place(st, hot, { to: { x: TRAY.x, y: TRAY.y - 10 }, r: 120, zone: [110, 30], hint: '<em>잘못 나온 음료</em>를 <em>쟁반</em>에 담아 가져가요' });
  sfx.clink(); say(st, '');
  st.toast('바로 새로 만들어요!', 1000); await sleep(700);
  await view('bar');

  // ---------------------------------------------------------------- 3) 얼음
  st.step(2); st.allow('scoop');
  await place(st, scoop, { to: { x: CUP.x + 20, y: CUP.y - 230 }, r: 110, zone: [70, 50], hint: '<em>얼음 스쿱</em>으로 얼음을 떠서 컵에 담아요<small>손으로 얼음을 만지지 않아요</small>', snap: false });
  await scoop.to({ x: CUP.x + 10, y: CUP.y - 210, r: -70 }, 250);
  for (const [i, el] of [...st.scene.querySelectorAll('#ccCup .ice')].entries()) { el.style.display = ''; if (i % 3 === 0) sfx.clink(); await sleep(60); }
  await scoop.to({ x: BIN.x + 10, y: BIN.y - 120, r: 0 }, 400, ease.io);

  // ---------------------------------------------------------------- 4) 물
  st.step(3); st.allow('jug');
  await place(st, jug, { to: { x: CUP.x + 90, y: CUP.y - 210 }, r: 110, zone: [70, 50], hint: '<em>물</em>을 컵에 부어요<small>빨간 선까지</small>', snap: false });
  await jug.to({ x: CUP.x + 90, y: CUP.y - 210, r: -70 }, 250);
  let snd = sfx.pour(); const pour = $('#ccPour');
  await anim(1200, (k) => { lvl = lerp(0, 0.72, k); drawCup(); pour.setAttribute('d', `M${CUP.x + 20} ${CUP.y - 300}L${CUP.x + 20} ${CUP.y - 164 * lvl}`); });
  pour.setAttribute('d', ''); snd.stop();
  await jug.to({ x: JUG.x, y: JUG.y, r: 0 }, 400, ease.io);

  // ---------------------------------------------------------------- 5) 샷
  st.step(4); st.allow('shot');
  await place(st, shot, { to: { x: CUP.x + 60, y: CUP.y - 210 }, r: 110, zone: [70, 50], hint: '<em>에스프레소 샷</em>을 컵에 부어요', snap: false });
  await shot.to({ x: CUP.x + 60, y: CUP.y - 210, r: -80 }, 250);
  snd = sfx.pour(); pour.setAttribute('stroke', '#3a1d10');
  await anim(900, (k) => { tint = k; lvl = lerp(0.72, 0.84, k); drawCup(); pour.setAttribute('d', `M${CUP.x + 10} ${CUP.y - 270}L${CUP.x + 10} ${CUP.y - 164 * lvl}`); });
  pour.setAttribute('d', ''); snd.stop(); $('#ccShot rect').setAttribute('height', 2);
  await shot.to({ x: SHOT.x, y: SHOT.y, r: 0 }, 400, ease.io);

  // ---------------------------------------------------------------- 6) 뚜껑
  st.step(5); st.allow('lid');
  await place(st, lid, { to: { x: CUP.x, y: CUP.y - 170 }, r: 80, zone: [70, 24], hint: '<em>뚜껑</em>을 컵 위에 덮어요' });
  $('#ccLid').style.display = 'none'; $('#ccLidOn').style.display = ''; sfx.snap();
  st.floatText(CUP.x, CUP.y - 260, '아이스 아메리카노!');
  await sleep(700);

  // ---------------------------------------------------------------- 7) 드리기
  await view('table');
  const ccCup = $('#ccCup'); $('#ccTable').appendChild(ccCup);
  cup.set({ x: TRAY.x + 40, y: TRAY.y - 14, s: 0.8 });
  hot.set({ x: TRAY.x - 70 });
  st.step(6); st.allow('cup');
  await place(st, cup, { to: { x: ME.x - 120, y: 630 }, r: 140, zone: [90, 30], hint: '새로 만든 <em>아이스 아메리카노</em>를 손님 앞에 놓아요' });
  sfx.clink(); setMood(st, 'ccMe', 'happy');
  say(st, '빨리 바꿔 주셔서 고마워요. 아까는 화내서 미안해요.');
  sfx.great(); await sleep(2000); say(st, '');

  await st.result({
    head: '항의 응대 끝! 🧊',
    rows: [['한 일', '사과하고 아이스 아메리카노를 새로 만들어 드렸어요'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
