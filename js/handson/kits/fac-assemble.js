// 선풍기 조립: 설계도 순서대로 받침대 → 기둥(+나사) → 모터 → 날개 → 안전망(+나사)을 끌어다 끼우고,
// 드라이버를 꾹 눌러 나사를 조인 뒤 전원을 켜서 시험해요. 순서를 어기면 실수.
import { openStage, Piece, sfx, sleep, ease, anim } from '../stage.js';
import { OUT, choose, place, score } from './common.js';
import { workshop, part, screw, driverSvg, FAN } from './factory.js';

export const STEPS = ['받침대 놓기', '기둥 끼우고 나사 조이기', '모터 몸체 끼우기', '날개 끼우기', '안전망 덮고 나사 조이기', '전원 켜서 시험하기'];
const A = { x: 900, y: 720 };                        // the fan being built: bottom middle of the base
const MID = { x: A.x, y: A.y + FAN.mid };            // middle of motor / blade / guard
const S1 = { x: A.x + 40, y: A.y - 22 };             // screw on the base
const S2 = { x: A.x, y: MID.y + FAN.guardR };        // screw under the guard
const SWITCH = { x: A.x - 71, y: A.y - 20 };
const DRIVER = { x: 562, y: 706, r: 90 };
const PARTS = [
  { key: 'base', name: '받침대', home: { x: 1250, y: 720, s: 0.7 }, to: A, r: 100 },
  { key: 'pole', name: '기둥', home: { x: 1100, y: 720, s: 0.8 }, to: { x: A.x, y: A.y + FAN.poleAt }, r: 120 },
  { key: 'motor', name: '모터 몸체', home: { x: 1300, y: 398, s: 0.7 }, to: MID, r: 100 },
  { key: 'blade', name: '날개', home: { x: 1160, y: 368, s: 0.6 }, to: MID, r: 100 },
  { key: 'guard', name: '안전망', home: { x: 1470, y: 360, s: 0.6 }, to: MID, r: 100 },
];

export async function run(task) {
  const st = openStage({ title: `🔩 ${task.name}`, sheet: '설계도 순서', steps: STEPS });
  const icon = (k, i) => `<g transform="translate(600 ${372 + i * 58})"><circle r="17" fill="#fff"/><text y="7" text-anchor="middle" font-size="19" font-weight="900" fill="#1f4e7a">${i + 1}</text></g>
    <g transform="translate(680 ${372 + i * 58}) scale(${k === 'pole' ? 0.16 : 0.2})">${k === 'base' ? `<g transform="translate(0 20)">${part.base()}</g>` : k === 'pole' ? `<g transform="translate(0 130)">${part.pole()}</g>` : part[k]()}</g>`;
  st.scene.innerHTML = `
    ${workshop({ bench: { x0: 530, x1: 1590, y: 720 } })}
    <g opacity=".95"><rect x="545" y="300" width="200" height="370" rx="10" fill="#2f6aa5" ${OUT}/>
      <text x="645" y="334" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">설계도</text>
      ${PARTS.map((p, i) => icon(p.key, i)).join('')}
      <path d="M560 345H730" stroke="#8fc0ea" stroke-width="2"/></g>
    <rect x="1070" y="450" width="510" height="18" fill="#6b7782" ${OUT}/>
    <path d="M1090 468V520M1560 468V520" stroke="#6b7782" stroke-width="10"/>
    <ellipse cx="${A.x}" cy="${A.y}" rx="150" ry="14" fill="#000" opacity=".12"/>
    ${PARTS.map(p => `<g id="fa-${p.key}" data-obj="part"><g${p.key === 'blade' ? ' class="blade-wrap"' : ''}>${part[p.key]()}</g>${p.key === 'base' ? `<g class="s1" transform="translate(40 -22)" style="display:none">${screw(true)}</g>` : ''}${p.key === 'guard' ? `<g class="s2" transform="translate(0 ${FAN.guardR})" style="display:none">${screw(true)}</g>` : ''}</g>`).join('')}
    <circle id="faSwitch" cx="${SWITCH.x}" cy="${SWITCH.y}" r="30" fill="#fff" opacity=".01"/>
    ${driverSvg('faDriver')}`;
  const $ = s => st.scene.querySelector(s);
  // the pole goes behind the base, the guard in front of the blade
  const order = ['pole', 'base', 'motor', 'blade', 'guard'];
  const sw = $('#faSwitch');
  for (const k of order) sw.parentNode.insertBefore($(`#fa-${k}`), sw);
  const pieces = Object.fromEntries(PARTS.map(p => [p.key, new Piece($(`#fa-${p.key}`), p.home.x, p.home.y).set({ s: p.home.s })]));
  const driver = new Piece($('#faDriver'), DRIVER.x, DRIVER.y).set({ r: DRIVER.r });

  const put = async (i, hint) => {
    const p = PARTS[i];
    st.allow('part');
    st.guide('drag', p.home, p.to);
    await choose(st, {
      right: pieces[p.key],
      wrongs: PARTS.slice(i + 1).map(q => ({ piece: pieces[q.key], msg: `설계도를 봐요! 지금은 <b>${p.name}</b> 차례예요` })),
      to: p.to, r: p.r, hint, zone: [80, 50],
    });
    await pieces[p.key].to({ s: 1 }, 200, ease.out);
    pieces[p.key].el.removeAttribute('data-obj');
    sfx.snap(); st.floatText(p.to.x + 170, p.to.y - 40, `${p.name} 끼움!`);
  };
  const tighten = async (spot, cls) => {
    st.allow('driver');
    const sc = $(`#fa-${cls === 's1' ? 'base' : 'guard'} .${cls}`); sc.style.display = '';
    await place(st, driver, { to: spot, r: 70, hint: '<em>드라이버</em>를 끌어다 반짝이는 <em>나사</em>에 대요', zone: [40, 40] });
    st.hint('<em>드라이버를 꾹 누르고</em> 있으면 나사가 조여져요');
    let turn = null;
    await st.hold(driver.el, 1500, (k, down, edge) => {
      if (edge === 'start') turn = sfx.grind(); if (edge === 'stop') { turn?.stop(); turn = null; }
      if (down) driver.set({ r: Math.sin(k * 30) * 6 });
    });
    sc.innerHTML = screw(false); sfx.snap(); st.sparkle(spot.x, spot.y, 5); st.floatText(spot.x + 60, spot.y - 30, '꽉!');
    await driver.to({ ...DRIVER }, 360, ease.io);
  };

  // ---------------------------------------------------------------- 1~5) 조립
  st.step(0);
  await put(0, '설계도 1번! <em>받침대</em>를 작업대 가운데에 놓아요');
  st.step(1);
  await put(1, '설계도 2번! <em>기둥</em>을 받침대 위에 꽂아요');
  await tighten(S1, 's1');
  st.step(2);
  await put(2, '설계도 3번! <em>모터 몸체</em>를 기둥 꼭대기에 끼워요');
  st.step(3);
  await put(3, '설계도 4번! <em>날개</em>를 모터 앞에 끼워요');
  st.step(4);
  await put(4, '설계도 5번! <em>안전망</em>으로 날개를 덮어요');
  await tighten(S2, 's2');

  // ---------------------------------------------------------------- 6) 시험
  st.step(5); st.allow();
  st.hint('받침대의 <em>전원 버튼</em>을 눌러 잘 돌아가는지 시험해요');
  st.guide('tap', SWITCH);
  await st.tap(sw);
  st.stopGuide();
  const spin = $('#fa-blade .fan-spin');
  const wind = sfx.pump();
  let a = 0;
  await anim(2400, (k) => { a += 4 + k * 26; spin.setAttribute('transform', `rotate(${a % 360})`); }, t => t);
  wind.stop();
  sfx.great(); st.sparkle(MID.x, MID.y); st.floatText(MID.x, MID.y - 170, '바람이 잘 나와요!');
  await anim(900, (k) => { a += 30 * (1 - k); spin.setAttribute('transform', `rotate(${a % 360})`); }, t => t);

  await st.result({
    head: '선풍기 조립 끝! 🔩',
    rows: [['조립 순서', '받침대 → 기둥 → 모터 → 날개 → 안전망'], ['조인 나사', '2개'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
