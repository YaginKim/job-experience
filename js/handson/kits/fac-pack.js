// 제품 포장: 펼친 상자 접기 → 선풍기 넣기 → 완충재 양옆 → 설명서 → 날개 닫고 테이프 → 라벨.
// 순서에 없는 물건을 만지면 실수.
import { openStage, Piece, sfx, sleep, ease, anim } from '../stage.js';
import { OUT, place, score } from './common.js';
import { workshop, fanSvg } from './factory.js';

export const STEPS = ['펼친 상자 접기', '선풍기 넣기', '완충재 양옆에 채우기', '설명서 넣기', '날개 닫고 테이프 붙이기', '라벨 붙이기'];
const BENCH = 720;
const FL = { l: [[780, 600], [820, 440]], r: [[1140, 600], [1180, 440]] };
const CLOSED = { l: [[1000, 440], [960, 600]], r: [[1000, 440], [960, 600]] };
const OPEN = { l: [[690, 420], [650, 580]], r: [[1310, 420], [1270, 580]] };
const TAPE0 = { x: 1000, y: 440 };
const HOME = { fan: { x: 1290, y: 715 }, foamA: { x: 1430, y: 715 }, foamB: { x: 1510, y: 715 }, manual: { x: 640, y: 470 }, label: { x: 640, y: 650 }, tape: { x: 1320, y: 300 } };

const poly = pts => pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
const tagSvg = (id, obj, inner, tag) => `<g id="${id}" data-obj="${obj}">${inner}${tag ? `<text y="${tag[0]}" text-anchor="middle" font-size="17" font-weight="900" fill="#2f3a44">${tag[1]}</text>` : ''}</g>`;

export async function run(task) {
  const st = openStage({ title: `📦 ${task.name}`, sheet: '포장 순서', steps: STEPS });
  const net = [[-60, -230, 120, 90], [-180, -140, 120, 120], [-60, -140, 120, 120], [60, -140, 120, 120], [180, -140, 60, 120], [-60, -20, 120, 90]];
  st.scene.innerHTML = `
    ${workshop({ bench: { x0: 530, x1: 1590, y: BENCH } })}
    <g id="pkNet" data-obj="net" transform="translate(960 ${BENCH - 40})">
      ${net.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d7a96d" stroke="#8a6238" stroke-width="4"/>`).join('')}
      <path d="M-60 -140H180M-60 -20H60" stroke="#8a6238" stroke-width="3" stroke-dasharray="10 8"/>
      <text y="-70" text-anchor="middle" font-size="20" font-weight="900" fill="#6b4a26">펼친 상자</text>
    </g>
    <g id="pkBox" style="display:none">
      <polygon points="780,600 1140,600 1180,440 820,440" fill="#8a6238" ${OUT}/>
      <polygon points="790,596 1136,596 1172,446 826,446" fill="#a87a45"/>
      <polygon points="1140,600 1180,440 1180,560 1140,720" fill="#b98a52" ${OUT}/>
      <g id="pkInside"></g>
      <rect x="780" y="600" width="360" height="120" fill="#d7a96d" ${OUT}/>
      <g id="pkLabelSpot" opacity=".55"><rect x="900" y="628" width="120" height="64" rx="6" fill="none" stroke="#8a6238" stroke-width="3" stroke-dasharray="8 6"/></g>
      <polygon id="pkFlapL" data-obj="flap" points="${poly([...FL.l, ...OPEN.l])}" fill="#c99a62" ${OUT}/>
      <polygon id="pkFlapR" data-obj="flap" points="${poly([...FL.r, ...OPEN.r])}" fill="#c99a62" ${OUT}/>
      <polyline id="pkTapeStrip" points="" fill="none" stroke="#e9d3a8" stroke-width="30" stroke-linejoin="round" opacity=".92"/>
    </g>
    <g id="pkItems">
      ${tagSvg('pkFan', 'fan', `<rect x="-74" y="-240" width="148" height="244" rx="22" fill="#eaf6ff" opacity=".55" stroke="#9cc7e6" stroke-width="4"/>${fanSvg('pkFanArt', { scale: 0.45 })}`, [36, '선풍기'])}
      ${['foamA', 'foamB'].map(k => tagSvg(`pk-${k}`, 'foam', `<rect x="-30" y="-160" width="60" height="160" rx="6" fill="#fbfbf7" ${OUT}/><path d="M-20 -140h12M4 -120h14M-16 -90h10M6 -60h12M-18 -30h14" stroke="#d7dde2" stroke-width="5" stroke-linecap="round"/>`, [36, '완충재'])).join('')}
      ${tagSvg('pkManual', 'manual', `<rect x="-55" y="-70" width="110" height="140" rx="6" fill="#fff" ${OUT}/><rect x="-55" y="-70" width="110" height="34" rx="6" fill="#2f6aa5"/><text y="-46" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">사용 설명서</text><path d="M-38 -14H38M-38 6H38M-38 26H20M-38 46H30" stroke="#b7c2cb" stroke-width="5"/>`)}
      ${tagSvg('pkLabel', 'label', `<rect x="-60" y="-32" width="120" height="64" rx="6" fill="#fff" ${OUT}/><text y="-6" text-anchor="middle" font-size="15" font-weight="900" fill="#2f3a44">선풍기 1대</text><path d="M-44 8v16M-36 8v16M-30 8v16M-20 8v16M-14 8v16M-4 8v16M4 8v16M14 8v16M20 8v16M30 8v16M38 8v16M44 8v16" stroke="#2f3a44" stroke-width="3"/>`, [58, '라벨'])}
      ${tagSvg('pkTape', 'tape', `<circle r="38" fill="#e9d3a8" ${OUT}/><circle r="18" fill="#fff" ${OUT}/><path d="M24 30L60 58" stroke="#d64b3a" stroke-width="14" stroke-linecap="round"/>`, [72, '테이프'])}
    </g>`;
  const $ = s => st.scene.querySelector(s);
  const P = (id, h) => new Piece($(id), h.x, h.y);
  const fan = P('#pkFan', HOME.fan); const foams = [P('#pk-foamA', HOME.foamA), P('#pk-foamB', HOME.foamB)];
  const manual = P('#pkManual', HOME.manual); const label = P('#pkLabel', HOME.label); const tape = P('#pkTape', HOME.tape);
  const inside = $('#pkInside');
  const tuck = (p) => { p.el.removeAttribute('data-obj'); p.el.querySelector('text:last-child')?.remove(); inside.appendChild(p.el); };

  // ---------------------------------------------------------------- 1) 상자 접기
  st.step(0); st.allow('net');
  st.hint('<em>펼친 상자</em>를 눌러 상자 모양으로 접어요');
  st.guide('tap', { x: 960, y: BENCH - 120 });
  await st.tap($('#pkNet'));
  st.stopGuide(); sfx.snap();
  await anim(260, k => $('#pkNet').setAttribute('opacity', (1 - k).toFixed(2)));
  $('#pkNet').remove();
  const box = $('#pkBox'); box.style.display = '';
  await anim(380, k => box.setAttribute('transform', `translate(960 ${BENCH}) scale(1 ${(0.2 + 0.8 * k).toFixed(3)}) translate(-960 ${-BENCH})`), ease.back);
  box.removeAttribute('transform');

  // ---------------------------------------------------------------- 2) 선풍기
  st.step(1); st.allow('fan');
  await place(st, fan, { to: { x: 960, y: 712 }, r: 160, zone: [150, 60], hint: '<em>선풍기</em>를 상자 안 가운데에 넣어요' });
  sfx.thud(); tuck(fan);

  // ---------------------------------------------------------------- 3) 완충재
  st.step(2); st.allow('foam');
  st.hint('<em>완충재</em>를 선풍기 <em>양옆</em>에 끼워요<small>옮길 때 흔들려 깨지지 않게!</small>');
  const spots = [{ x: 845, y: 712, r: 90 }, { x: 1078, y: 712, r: 90 }];
  spots.forEach((s, i) => st.zone(`f${i}`, s.x, s.y - 70, 40, 80));
  st.guide('drag', HOME.foamA, { x: 845, y: 660 });
  await Promise.all(foams.map(async (p) => {
    const i = await st.drag(p, { zones: spots });
    spots[i].used = true; st.zone(`f${i}`); st.stopGuide();
    await p.to({ x: spots[i].x, y: spots[i].y }, 160); sfx.snap(); tuck(p);
  }));

  // ---------------------------------------------------------------- 4) 설명서
  st.step(3); st.allow('manual');
  await place(st, manual, { to: { x: 960, y: 560 }, r: 130, zone: [80, 60], hint: '<em>설명서</em>를 선풍기 위에 넣어요' });
  await manual.to({ s: 0.85, r: -6 }, 160); sfx.snap(); tuck(manual);

  // ---------------------------------------------------------------- 5) 날개 닫기 + 테이프
  st.step(4); st.allow('flap');
  st.hint('상자 <em>날개 두 개</em>를 눌러 닫아요');
  st.guide('tap', { x: 700, y: 500 });
  await Promise.all(['l', 'r'].map(async (s) => {
    const el = $(s === 'l' ? '#pkFlapL' : '#pkFlapR');
    await st.tap(el); st.stopGuide(); sfx.snap(); el.removeAttribute('data-obj');
    await anim(320, k => el.setAttribute('points', poly([...FL[s], ...OPEN[s].map((p, i) => [p[0] + (CLOSED[s][i][0] - p[0]) * k, p[1] + (CLOSED[s][i][1] - p[1]) * k])])), ease.io);
  }));
  st.allow('tape');
  await tape.hop(TAPE0.x + 30, TAPE0.y + 30, 450, 80);
  tape.set({ x: TAPE0.x, y: TAPE0.y });
  const strip = $('#pkTapeStrip');
  const draw = (p) => {
    if (!p) { strip.setAttribute('points', ''); return; }
    const pts = [[TAPE0.x, TAPE0.y]];
    if (p.y > 600) pts.push([960, 600]);
    pts.push([p.y > 600 ? 960 : p.x, p.y]);
    strip.setAttribute('points', poly(pts));
  };
  st.hint('<em>테이프</em>를 날개가 만나는 줄을 따라 <em>앞쪽 아래까지</em> 끌어 붙여요');
  st.zone('tape', 960, 690, 36, 30);
  st.guide('drag', TAPE0, { x: 960, y: 690 });
  await st.drag(tape, { zones: [{ x: 960, y: 690, r: 60 }], move: (pc, p) => draw(p ? { x: tape.x, y: tape.y } : null) });
  st.stopGuide(); st.zone('tape'); draw({ x: 960, y: 700 }); sfx.ok();
  await tape.to({ ...HOME.tape }, 400, ease.io);
  tape.el.removeAttribute('data-obj');

  // ---------------------------------------------------------------- 6) 라벨
  st.step(5); st.allow('label');
  await place(st, label, { to: { x: 960, y: 660 }, r: 90, zone: [70, 40], hint: '<em>라벨</em>을 상자 앞면 점선 칸에 붙여요' });
  sfx.snap(); label.el.removeAttribute('data-obj'); label.el.querySelector('text:last-child')?.remove(); $('#pkLabelSpot').remove();
  sfx.great(); st.sparkle(960, 560); st.floatText(960, 400, '포장 완성!');
  await sleep(900);

  await st.result({
    head: '제품 포장 끝! 📦',
    rows: [['포장 순서', '접기 → 제품 → 완충재 → 설명서 → 테이프 → 라벨'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
