// 카페라테 만들기 (따뜻한 라테 1잔). 바리스타 2급 실기의 카푸치노 순서를 라테에 맞춘 것:
// 우유 붓기(코 선) → 에스프레소 추출(포터필터 빼서 털기부터) → 노즐 '칙' → 스티밍(거품 2번 → 90%까지 섞기)
// → 끄고 노즐 닦기 → '칙' → 스월링 → 잔 기울여 높은 곳에서 붓기 → 가까이 붓기 → 픽업대에 내기.
// Three pictures share the stage: the coffee bar (./bar.js), a side view of the steam wand, and the pouring table.
import {
  openStage, Piece, NS, sfx, anim, sleep, clamp, lerp, ease,
} from '../stage.js';
import { buildBar, extractPenalty, OUT } from './bar.js';

export const STEPS = [
  '스팀 피처에 우유 붓기 (코 선까지)',
  '포터필터 빼서 털고 원두 갈아 담기',
  '탬퍼로 꾹 누르기 (탬핑)',
  '포터필터를 머신에 돌려 끼우기',
  '라테 잔 받치기 → 추출 버튼 → 25~30초에 멈추기',
  '행주로 노즐을 가리고 스팀 \'칙\'',
  '우유 스티밍 (거품 2번 → 90%까지 섞기)',
  '스팀 끄고 노즐 닦기 → \'칙\'',
  '스월링 → 잔 기울여 우유 붓기',
  '픽업대에 내기',
];

// ------------------------------------------------------------------ 스팀 화면 (옆에서 본 노즐)
const TIP = { x: 990, y: 470 };          // 스팀 노즐 끝
const KNOB = { x: 670, y: 300 };         // 스팀 밸브
const REST = { x: 1290, y: 600 };        // 조리대 위 피처(바닥 가운데)
const PX = TIP.x + 46;                   // 스티밍할 때 피처 x (노즐이 피처 코 쪽에 오게)
const CARTON = { x: 1500, y: 600 };
const TOWEL = { x: 560, y: 600 };
const INS = { x: 1400, y: 210 };         // 위에서 본 모습(작은 창)
const MILK_LINE = 0.45; const FOAM_TO = 0.6; const MIX_TO = 0.9;
const STAGE = (FOAM_TO - MILK_LINE) / 2; // 거품 단계 하나에 오르는 양

// ------------------------------------------------------------------ 붓기 화면
const C = { x: 720, y: 700 };            // 라테 잔 바닥 가운데
const TILT = 28;                         // 잔을 기울이는 각도
const PR = { x: 1170, y: 710 };          // 붓기 화면의 피처 자리
const PICK = { x: 1250, y: 690 };        // 픽업대 받침
const PS = 0.8;                          // 붓기 화면 피처 크기

// pitcher shape (origin = bottom middle, units = px at scale 1)
const SP = { x: -108, y: -244 };         // 피처 코 끝
const PIT_OUT = 'M-80 -4Q-80 4 -72 4L72 4Q80 4 80 -4L72 -232L-70 -232L-110 -246L-74 -198Z';
const PIT_IN = 'M-75 -1L75 -1L67 -228L-66 -228L-104 -242L-69 -196Z';
const surfOf = L => -2 - 226 * L;
// latte cup (origin = bottom middle)
const CUP_IN = 'M-125 -200L125 -200L84 -14Q80 0 64 0L-64 0Q-80 0 -84 -14Z';
const CUP_OUT = 'M-133 -204L133 -204L92 -12Q86 8 66 8L-66 8Q-86 8 -92 -12Z';
const RIM = { x: 125, y: -200 };

const defs = `
  <pattern id="ltBubbles" width="14" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill="#ffffff"/><circle cx="4" cy="4" r="2" fill="#eef0f0"/><circle cx="11" cy="8" r="1.5" fill="#eef0f0"/></pattern>
  <clipPath id="ltPitAClip"><path d="${PIT_IN}"/></clipPath>
  <clipPath id="ltPitBClip"><path d="${PIT_IN}"/></clipPath>
  <clipPath id="ltCupClip"><path d="${CUP_IN}"/></clipPath>
  <clipPath id="ltInsClip"><circle r="98"/></clipPath>`;

function pitcherSvg(id, marks) {
  const mk = marks ? [[MILK_LINE, '코 선'], [FOAM_TO, '거품'], [MIX_TO, '90%']].map(([L, t]) => {
    const y = surfOf(L).toFixed(1);
    return `<path d="M-66 ${y}H-34" stroke="#e2634d" stroke-width="3"/><text x="-30" y="${+y + 5}" font-size="15" font-weight="800" fill="#e2634d">${t}</text>`;
  }).join('') : '';
  return `
  <g id="${id}" data-obj="pitcher">
    <path d="M70 -200C134 -200 138 -66 76 -60" fill="none" stroke="#4a3b33" stroke-width="20" stroke-linecap="round"/>
    <path d="M70 -200C134 -200 138 -66 76 -60" fill="none" stroke="#b9c4cc" stroke-width="12" stroke-linecap="round"/>
    <g clip-path="url(#${id}Clip)"><g class="pit-liq">
      <rect class="pit-milk" x="-400" y="0" width="800" height="900" fill="#f3e8d2"/>
      <rect class="pit-foam" x="-400" y="0" width="800" height="0" fill="url(#ltBubbles)"/></g></g>
    <path d="${PIT_OUT}" fill="#dfeef3" fill-opacity=".28" ${OUT}/>
    <path d="M-60 -206L-66 -28" stroke="#fff" stroke-width="7" opacity=".7" stroke-linecap="round"/>
    ${mk}
  </g>`;
}

function steamSvg() {
  return `
  <g id="ltSteam" style="display:none">
    <rect x="300" y="150" width="540" height="392" rx="30" fill="url(#esChrome)" ${OUT}/>
    <rect x="300" y="150" width="540" height="40" rx="18" fill="url(#esChromeV)" ${OUT}/>
    <text x="570" y="182" text-anchor="middle" font-size="16" font-weight="800" fill="#8d99a1" letter-spacing="3">커피 머신 왼쪽</text>
    <g id="ltKnob" data-obj="knob">
      <circle cx="${KNOB.x}" cy="${KNOB.y}" r="60" fill="#e9eef1" ${OUT}/>
      <circle cx="${KNOB.x}" cy="${KNOB.y}" r="44" fill="url(#esChrome)" ${OUT}/>
      <g id="ltLever"><rect x="${KNOB.x - 11}" y="${KNOB.y - 56}" width="22" height="72" rx="10" fill="#3b3634" ${OUT}/></g>
      <text x="${KNOB.x}" y="${KNOB.y + 92}" text-anchor="middle" font-size="18" font-weight="900" fill="#5f6b73">스팀 밸브</text>
      <text id="ltKnobState" x="${KNOB.x}" y="${KNOB.y + 116}" text-anchor="middle" font-size="15" font-weight="800" fill="#8d99a1">꺼짐</text>
    </g>
    <path d="M840 290H886Q906 290 913 310L${TIP.x} ${TIP.y - 10}" stroke="#4a3b33" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M840 290H886Q906 290 913 310L${TIP.x} ${TIP.y - 10}" stroke="#c9d3d9" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${TIP.x}" cy="${TIP.y - 4}" r="9" fill="#8d99a1" ${OUT}/>
    <g id="ltResid"><circle cx="${TIP.x - 3}" cy="${TIP.y + 8}" r="4" fill="#fff" stroke="#c9d3d9"/></g>
    <rect x="${REST.x - 110}" y="${REST.y + 2}" width="220" height="10" rx="4" fill="#d6c2a2"/>
    <g id="ltCarton" data-obj="carton">
      <path d="M-62 0V-196L-46 -236H46L62 -196V0Z" fill="#fdfdfb" ${OUT}/>
      <path d="M-46 -236L-36 -262H36L46 -236Z" fill="#eef3f8" ${OUT}/>
      <rect x="-50" y="-268" width="22" height="14" rx="4" fill="#3d7bd6" ${OUT}/>
      <rect x="-62" y="-150" width="124" height="74" fill="#3d7bd6"/>
      <text y="-104" text-anchor="middle" font-size="26" font-weight="900" fill="#fff">우유</text>
      <text y="-82" text-anchor="middle" font-size="13" font-weight="700" fill="#e7f0ff">1000ml</text>
      <path d="M-62 0V-196L-46 -236H46L62 -196V0Z" fill="none" ${OUT}/>
    </g>
    <path id="ltPourS" d="" stroke="#fbf8f0" stroke-width="10" stroke-linecap="round" fill="none"/>
    ${pitcherSvg('ltPitA', true)}
    <g id="ltTowel" data-obj="towel">
      <rect x="-62" y="-32" width="124" height="64" rx="14" fill="#9cc7e6" ${OUT}/>
      <path d="M-50 -14H50M-50 0H50M-50 14H50" stroke="#7aaed4" stroke-width="4"/>
      <text y="56" text-anchor="middle" font-size="15" font-weight="800" fill="#4b6d86">젖은 행주</text>
    </g>
    <g id="ltPuffs"></g>
    <g id="ltInsS" style="display:none" transform="translate(${INS.x} ${INS.y})">
      <circle r="112" fill="#dfe6ea" ${OUT}/>
      <g clip-path="url(#ltInsClip)"><circle r="98" fill="#fbf8f0"/>
        <g id="ltSwirl">${[0, 1, 2, 3].map(i => `<path d="M0 0Q${40 + i * 12} ${-20 - i * 10} ${70 + i * 8} ${20 + i * 6}" stroke="#e8e2d6" stroke-width="5" fill="none" transform="rotate(${i * 90})"/>`).join('')}</g></g>
      <circle cx="-40" cy="0" r="8" fill="#8d99a1" ${OUT}/>
      <text y="142" text-anchor="middle" font-size="16" font-weight="800" fill="#7b6a5d">위에서 본 피처</text>
    </g>
  </g>`;
}

function pourSvg() {
  return `
  <g id="ltPour" style="display:none">
    <rect width="1600" height="520" fill="url(#esTiles)"/>
    <rect y="96" width="1600" height="14" fill="#e9dcc8"/>
    <rect y="520" width="1600" height="380" fill="url(#esTop)"/><path d="M0 520H1600" stroke="#cdb08a" stroke-width="4"/>
    <g id="ltPick" style="display:none">
      <ellipse cx="${PICK.x}" cy="${PICK.y + 6}" rx="170" ry="26" fill="#cdb08a"/>
      <ellipse cx="${PICK.x}" cy="${PICK.y}" rx="150" ry="22" fill="#fbfaf7" ${OUT}/>
      <ellipse cx="${PICK.x}" cy="${PICK.y - 2}" rx="96" ry="12" fill="#efe9df"/>
      <text x="${PICK.x}" y="${PICK.y + 62}" text-anchor="middle" font-size="18" font-weight="900" fill="#7b5a3c">픽업대</text>
    </g>
    <g id="ltCup" data-obj="cup">
      <path d="M116 -176C196 -178 196 -64 98 -56" fill="none" stroke="#4a3b33" stroke-width="20" stroke-linecap="round"/>
      <path d="M116 -176C196 -178 196 -64 98 -56" fill="none" stroke="#f6fafb" stroke-width="12" stroke-linecap="round"/>
      <g clip-path="url(#ltCupClip)"><g id="ltLiq">
        <rect id="ltCoffee" x="-400" y="0" width="800" height="900" fill="#4a2412"/>
        <rect id="ltCrema" x="-400" y="0" width="800" height="8" fill="#b8773f"/>
        <rect id="ltFoamF" x="-400" y="0" width="800" height="0" fill="#fffdf6"/></g></g>
      <path d="${CUP_OUT}" fill="#e6f3f7" fill-opacity=".28" ${OUT}/>
      <path d="M-112 -186L-80 -24" stroke="#fff" stroke-width="9" opacity=".7" stroke-linecap="round"/>
      <circle id="ltGreen" cx="${RIM.x}" cy="${RIM.y}" r="15" fill="rgba(70,178,92,.25)" stroke="#2c8a4a" stroke-width="5" style="display:none"/>
    </g>
    <path id="ltStream" d="" stroke="#fbf8f0" stroke-width="9" stroke-linecap="round" fill="none"/>
    ${pitcherSvg('ltPitB', false)}
    <g id="ltInsP" transform="translate(${INS.x} ${INS.y})">
      <circle r="114" fill="#ffffff" ${OUT}/>
      <circle id="ltInsSurf" r="98" fill="#b8773f"/>
      <ellipse id="ltInsArt" cx="0" cy="0" rx="0" ry="0" fill="#fffdf6"/>
      <circle r="98" fill="none" stroke="#e3d9cc" stroke-width="3"/>
      <text y="146" text-anchor="middle" font-size="16" font-weight="800" fill="#7b6a5d">위에서 본 잔</text>
    </g>
  </g>`;
}

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a); const B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(t, 0, 1)))).join(',')})`; };

// ------------------------------------------------------------------ the scene
export async function run(task) {
  const st = openStage({ title: `☕ ${task.name}`, sheet: '주문서 · 따뜻한 카페라테 1잔', steps: STEPS });
  const bar = buildBar(st, {
    cups: 'latte', on: true, beans: 0.9, dial: 3, puck: true,
    steps: { grind: 1, tamp: 2, mount: 3, brew: 4 },
    defs, after: steamSvg() + pourSvg(),
  });
  const { $, rec } = bar;
  const R = { milkRedo: 0, mix: 'ok', spills: 0, art: 'ok' };

  // pitchers
  const mkPit = (id, x, y, s) => {
    const el = $(`#${id}`);
    const pc = { el, p: new Piece(el, x, y), liq: el.querySelector('.pit-liq'), milk: el.querySelector('.pit-milk'), foam: el.querySelector('.pit-foam'), L: 0, foamPx: 0, surf: null };
    pc.p.set({ s });
    return pc;
  };
  const pitA = mkPit('ltPitA', REST.x, REST.y, 1);
  const pitB = mkPit('ltPitB', PR.x, PR.y, PS);
  const drawPit = (pc) => {
    pc.liq.setAttribute('transform', `rotate(${(-pc.p.r).toFixed(1)})`);
    const s = pc.surf ?? surfOf(pc.L);
    const show = pc.L > 0.01;
    pc.milk.style.display = show ? '' : 'none'; pc.foam.style.display = show ? '' : 'none';
    pc.milk.setAttribute('y', s.toFixed(1));
    pc.foam.setAttribute('y', s.toFixed(1)); pc.foam.setAttribute('height', Math.max(0, pc.foamPx).toFixed(1));
  };
  const spoutRel = (pc) => {
    const a = pc.p.r * Math.PI / 180; const sx = SP.x * pc.p.s; const sy = SP.y * pc.p.s;
    return { x: sx * Math.cos(a) - sy * Math.sin(a), y: sx * Math.sin(a) + sy * Math.cos(a) };
  };
  const spoutOf = (pc) => { const r = spoutRel(pc); return { x: pc.p.x + r.x, y: pc.p.y + r.y }; };
  /** put the pitcher so its spout is at S, tilted phi degrees toward the left */
  const placePit = (pc, S, phi) => {
    pc.p.r = -phi; const r = spoutRel(pc);
    pc.p.set({ x: S.x - r.x, y: S.y - r.y });
    pc.surf = phi > 5 ? r.y / pc.p.s + 5 : null;
    drawPit(pc);
  };
  drawPit(pitA); drawPit(pitB);

  const carton = new Piece($('#ltCarton'), CARTON.x, CARTON.y);
  const towel = new Piece($('#ltTowel'), TOWEL.x, TOWEL.y);
  const cupP = new Piece($('#ltCup'), C.x, C.y);
  let knobOn = false;
  const setKnob = (on) => {
    knobOn = on;
    anim(180, t => $('#ltLever').setAttribute('transform', `rotate(${lerp(on ? 0 : 90, on ? 90 : 0, t)} ${KNOB.x} ${KNOB.y})`));
    const s = $('#ltKnobState'); s.textContent = on ? '켜짐' : '꺼짐'; s.setAttribute('fill', on ? '#d64b3a' : '#8d99a1');
  };

  // views
  const views = { bar: $('#esBar'), steam: $('#ltSteam'), pour: $('#ltPour') };
  const showView = (name) => { for (const [k, v] of Object.entries(views)) v.style.display = k === name ? '' : 'none'; };
  async function view(name) {
    st.stopGuide(); st.clearZones();
    await anim(220, t => { st.scene.style.opacity = 1 - t; });
    showView(name);
    await anim(260, t => { st.scene.style.opacity = t; });
    st.scene.style.opacity = '';
  }
  showView('steam');

  // ================================================================ 1) 우유 붓기
  st.step(0); st.allow('carton');
  await pourMilk();

  // ================================================================ 2~5) 에스프레소
  st.toast('이제 <em>에스프레소</em>를 내려요', 1200);
  await view('bar');
  await bar.shot(true);
  while (!(await bar.brew())) await bar.shot(true);

  // ================================================================ 6~8) 스티밍
  st.step(5); st.allow();
  st.toast('이제 머신 왼쪽 <em>스팀 노즐</em>로 우유를 데워요', 1300);
  await sleep(700);
  await view('steam');
  pitA.p.set({ x: REST.x, y: REST.y }); drawPit(pitA);
  st.allow('towel');
  await coverTip('<em>젖은 행주</em>로 <em>노즐 끝</em>을 가려요');
  st.allow('knob');
  st.hint('행주로 가린 채 <em>스팀 밸브</em>를 눌러 노즐 물기를 <em>\'칙\'</em> 빼요');
  await purge();
  $('#ltResid').style.display = 'none';
  await towel.to({ ...TOWEL, r: 0 }, 380, ease.io);

  st.step(6);
  await steamMilk();

  st.step(7);
  await wipeTip();
  st.allow('knob');
  st.hint('행주로 가린 채 <em>스팀 밸브</em>를 눌러 남은 우유를 <em>\'칙\'</em> 빼요');
  await purge();
  await towel.to({ ...TOWEL, r: 0 }, 380, ease.io);

  // ================================================================ 9) 붓기
  st.step(8);
  st.toast('이제 <em>잔에 우유</em>를 부어요', 1200);
  pitB.L = pitA.L; pitB.foamPx = pitA.foamPx * 0.9; drawPit(pitB);
  await view('pour');
  await pourLatte();

  // ================================================================ 10) 내기
  st.step(9); st.allow('cup');
  $('#ltPick').style.display = '';
  st.hint('<em>잔</em>을 <em>픽업대 받침</em> 위에 올려요');
  st.zone('pick', PICK.x, PICK.y - 10, 110, 30);
  st.guide('drag', { x: C.x, y: C.y - 100 }, { x: PICK.x, y: PICK.y - 100 });
  await st.drag(cupP, { zones: [{ x: PICK.x, y: PICK.y, r: 120 }] });
  st.stopGuide(); st.zone('pick');
  await cupP.to({ x: PICK.x, y: PICK.y - 6, r: 0 }, 220, ease.out); sfx.clink();
  st.sparkle(PICK.x, PICK.y - 120); sfx.great();
  await st.toast('<span class="big" style="background:#2c8a4a">카페라테 완성!</span>따뜻한 카페라테 나왔습니다', 1800);

  // ================================================================ 결과
  const mixPen = R.mix === 'ok' ? 0 : 0.1;
  const quality = clamp(1 - st.mistakes * 0.08 - extractPenalty(rec.judge) - rec.fails.length * 0.15
    - R.milkRedo * 0.05 - mixPen - R.spills * 0.1, 0.4, 1);
  await st.result({
    head: '카페라테 완성! ☕',
    rows: [
      ['에스프레소 추출', `${rec.sec}초 <span class="tag" style="background:${rec.judge.c}">${rec.judge.t}</span>${rec.fails.length ? ` · 다시 추출 ${rec.fails.length}번` : ''}`],
      ['우유 양', R.milkRedo ? `코 선에 맞췄어요 (덜어 낸 것 ${R.milkRedo}번)` : '코 선에 딱 맞췄어요'],
      ['스티밍', { ok: '90%에서 껐어요', early: '조금 일찍 껐어요 (덜 데워졌어요)', late: '늦게 껐어요 (넘칠 뻔했어요)' }[R.mix]],
      ['우유 붓기', R.spills ? `흘린 것 ${R.spills}번` : '흘리지 않고 예쁘게 부었어요'],
      ['순서 실수', `${st.mistakes}번`],
    ],
    quality,
  });
  await st.close();
  return { quality };

  // ================================================================ helpers
  /** 우유팩을 피처 가까이 대면 저절로 붓기 시작하고, 왼쪽으로 밀수록 더 기울어요. 코 선에서 손을 떼요 */
  function pourMilk() {
    const STAND = { x: REST.x + 178, y: REST.y }; const M = { x: REST.x - 10, y: REST.y - 270 }; const FIRST = 66; const MOST = 112;
    st.hint('<em>우유팩</em>을 스팀 피처 <em>가까이</em> 가져가요<small>가까이 대면 저절로 붓기 시작해요</small>');
    st.zone('carton', STAND.x, STAND.y - 120, 70, 90);
    const show = () => st.guide('drag', { x: CARTON.x, y: CARTON.y - 120 }, { x: STAND.x, y: STAND.y - 120 }); show();
    return new Promise((res) => {
      const el = carton.el; const s = $('#ltPourS');
      let g = null; let dock = null; let done = false; let raf = 0; let snd = null; let last = performance.now(); let cue = false;
      const hush = () => { snd?.stop(); snd = null; s.setAttribute('d', ''); };
      const near = () => carton.x - REST.x < 190;
      const settle = (p) => { dock = { x: p.x, u: 0, t: 0, from: { x: carton.x, y: carton.y } }; sfx.tap(); st.zone('carton'); if (pitA.L < 0.02) st.hint('<em>왼쪽으로 조금씩</em> 밀면 더 기울어져서 우유가 많이 나와요<small>우유가 <em>코 선</em>까지 오면 손을 떼요</small>'); st.guide('drag', { x: REST.x + 190, y: 300 }, { x: REST.x + 20, y: 300 }); };
      const tick = (now) => {
        if (!st.root.isConnected) return;
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (dock) {
          const { u } = dock; dock.t = Math.min(1, dock.t + dt / 0.45);
          const a = lerp(-carton.r, u < 0 ? lerp(FIRST, 25, -u / 0.6) : lerp(FIRST, MOST, u), Math.min(1, dt * 7)); const q = -a * Math.PI / 180;
          const to = { x: M.x - (-40 * Math.cos(q) + 262 * Math.sin(q)), y: M.y - (-40 * Math.sin(q) - 262 * Math.cos(q)) }; const e = ease.io(dock.t);
          carton.set({ x: lerp(dock.from.x, to.x, e), y: lerp(dock.from.y, to.y, e), r: -a });
          if (dock.t > 0.85 && a > FIRST - 10) {
            const k = clamp((a - FIRST + 10) / (MOST - FIRST + 10), 0.05, 1);
            if (!snd) snd = sfx.pour();
            pitA.L = Math.min(0.62, pitA.L + dt * lerp(0.04, 0.17, k)); drawPit(pitA);
            s.setAttribute('stroke-width', lerp(5, 13, k).toFixed(1)); s.setAttribute('d', `M${M.x} ${M.y}L${M.x} ${(REST.y + surfOf(pitA.L)).toFixed(1)}`);
            if (!cue && pitA.L >= MILK_LINE - 0.02) { cue = true; sfx.tap(); st.hint('<em>코 선</em>이에요! 지금 <em>손을 떼요</em>'); }
          } else hush();
        }
        if (!done) raf = requestAnimationFrame(tick);
      };
      const dn = (e) => { if (done) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } const p = st.point(e); g = { dx: p.x - carton.x, dy: p.y - carton.y }; sfx.pick(); st.stopGuide(); if (near()) settle(p); };
      const mv = (e) => {
        if (!g || done) return; const p = st.point(e);
        if (dock) { dock.u = clamp((dock.x - p.x) / 230, -0.6, 1); if (dock.u > 0.25) st.stopGuide(); return; }
        carton.set({ x: clamp(p.x - g.dx, 160, 1540), y: clamp(p.y - g.dy, 300, 700) }); if (near()) settle(p);
      };
      const up = async () => {
        if (!g || done) return;
        const was = dock; g = dock = null; hush(); st.stopGuide(); cue = false;
        if (!was) { carton.to({ ...CARTON, r: 0 }, 380, ease.back); show(); return; }
        const L = pitA.L;
        if (L >= MILK_LINE - 0.035 && L <= MILK_LINE + 0.05) {
          done = true; cancelAnimationFrame(raf); off();
          sfx.ok(); st.floatText(REST.x, REST.y - 270, '코 선 딱!');
          await carton.to({ ...STAND, r: 0 }, 420, ease.io); await carton.to({ s: 0.1 }, 200); el.style.display = 'none';
          res(); return;
        }
        carton.to({ ...STAND, r: 0 }, 340, ease.io);
        if (L < MILK_LINE) { st.hint('우유팩을 잡고 <em>조금 더</em> 부어요 <em>(코 선까지)</em><small>왼쪽으로 밀면 더 기울어져요</small>'); return; }
        R.milkRedo += 1; st.addMistake(); sfx.no();
        st.hint('너무 많아요! 조금 덜어 냈어요. <em>다시 코 선까지</em> 맞춰요');
        await anim(600, (t) => { pitA.L = lerp(L, MILK_LINE - 0.09, t); drawPit(pitA); });
      };
      const off = () => { el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      raf = requestAnimationFrame(tick);
    });
  }

  function puff(x, y, n = 7) {
    for (let i = 0; i < n; i++) {
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('fill', '#ffffff'); c.setAttribute('opacity', '.9');
      $('#ltPuffs').appendChild(c);
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2; const d = 60 + Math.random() * 70;
      setTimeout(() => anim(700, (k) => {
        c.setAttribute('cx', x + Math.cos(a) * d * k); c.setAttribute('cy', y + 20 + Math.sin(a) * d * k);
        c.setAttribute('r', 8 + 26 * k); c.setAttribute('opacity', 0.85 * (1 - k));
      }).then(() => c.remove()), i * 50);
    }
  }

  /** 밸브를 눌러 '칙' (행주가 노즐을 가린 채) */
  async function purge() {
    st.guide('tap', KNOB);
    await st.tap($('#ltKnob'));
    st.stopGuide(); setKnob(true);
    const s = sfx.steam(); puff(TIP.x, TIP.y);
    await sleep(650); s.stop(); setKnob(false);
    st.floatText(TIP.x, TIP.y - 80, '칙!');
    await sleep(250);
  }

  async function coverTip(hint) {
    st.hint(hint);
    st.zone('tip', TIP.x, TIP.y, 60, 44);
    st.guide('drag', TOWEL, TIP);
    await st.drag(towel, { zones: [{ x: TIP.x, y: TIP.y, r: 80 }] });
    st.stopGuide(); st.zone('tip');
    await towel.to({ x: TIP.x, y: TIP.y + 6, r: -18 }, 180); sfx.pick();
  }

  /** 행주를 노즐로 가져가 왔다 갔다 문질러 닦기 */
  function wipeTip() {
    st.allow('towel');
    st.hint('<em>젖은 행주</em>를 노즐로 가져가 <em>바로 문질러</em> 닦아요<small>노즐 끝에서 왔다 갔다 문질러요</small>');
    st.zone('tip', TIP.x, TIP.y, 60, 44);
    st.guide('drag', TOWEL, TIP);
    return new Promise((res) => {
      const el = towel.el; let g = null; let done = false; let rub = 0; let lastP = null;
      const dn = (e) => { if (done) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } const p = st.point(e); g = { dx: p.x - towel.x, dy: p.y - towel.y }; lastP = p; sfx.pick(); st.stopGuide(); };
      const mv = (e) => {
        if (!g || done) return;
        const p = st.point(e); towel.set({ x: clamp(p.x - g.dx, 60, 1540), y: clamp(p.y - g.dy, 120, 800) });
        if (Math.hypot(towel.x - TIP.x, towel.y - TIP.y) < 75) {
          rub += Math.hypot(p.x - lastP.x, p.y - lastP.y);
          towel.set({ r: Math.sin(rub / 30) * 12 });
          if (rub > 380) { done = true; fin(); }
        }
        lastP = p;
      };
      const up = () => { if (!g || done) return; g = null; if (Math.hypot(towel.x - TIP.x, towel.y - TIP.y) >= 75) towel.to({ ...TOWEL, r: 0 }, 320, ease.back); };
      const off = () => { el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      async function fin() {
        off(); st.zone('tip'); sfx.ok(); st.sparkle(TIP.x, TIP.y); st.floatText(TIP.x, TIP.y - 70, '뽀득!');
        await towel.to({ x: TIP.x, y: TIP.y + 6, r: -18 }, 160); res();
      }
      el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  }

  /** 피처를 노즐에 대고 스팀: 거품 2번(피처 살짝 내리기) → 깊이 잠가 90%까지 섞기 → 끄기 */
  async function steamMilk() {
    st.allow('pitcher');
    const startY = TIP.y + 2 + 226 * pitA.L - 8;
    st.hint('<em>피처</em>를 노즐 아래로 가져가 노즐 끝이 <em>살짝 잠기게</em> 해요');
    st.zone('pit', PX, startY - 110, 90, 60);
    st.guide('drag', { x: REST.x, y: REST.y - 110 }, { x: PX, y: startY - 110 });
    await st.drag(pitA.p, { zones: [{ x: PX, y: startY, r: 120 }] });
    st.stopGuide(); st.zone('pit');
    await pitA.p.to({ x: PX, y: startY }, 220, ease.out);
    $('#ltInsS').style.display = '';

    st.allow('knob');
    st.hint('<em>스팀 밸브</em>를 눌러 스팀을 켜요');
    st.guide('tap', KNOB);
    await st.tap($('#ltKnob'));
    st.stopGuide(); setKnob(true);
    const snd = sfx.steam();
    st.allow('pitcher', 'knob');

    const depth = () => TIP.y - (pitA.p.y + surfOf(pitA.L));
    const yMin = () => TIP.y + 12;                       // 노즐이 바닥에 닿지 않게
    const yMax = () => TIP.y + 2 + 226 * pitA.L - 1;     // 노즐이 우유 밖으로 나오지 않게
    let phase = 'stretch'; let k = 0; let waiting = false; let cue = false; let late = false; let chirp = 0; let spin = 0;
    const hintStage = () => st.hint(`치익~ <em>거품</em>이 올라와요 <em>(${k + 1}/2)</em><small>피처는 그대로 들고 있어요</small>`);
    hintStage();

    await new Promise((res) => {
      const el = pitA.el; let g = null; let finished = false;
      const dn = (e) => { if (finished) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } g = { py: st.point(e).y, y0: pitA.p.y }; };
      const mv = (e) => { if (!g || finished) return; pitA.p.set({ y: clamp(g.y0 + st.point(e).y - g.py, yMin(), yMax()) }); };
      const up = () => { g = null; };
      const knobTap = (e) => {
        e.preventDefault();
        if (finished) return;
        if (phase !== 'roll') { st.toast('아직이에요! 먼저 <em>거품</em>을 만들고 <em>90%</em>까지 섞어요', 1400); return; }
        if (pitA.L < MIX_TO - 0.04) R.mix = 'early';
        end();
      };
      const off = () => { el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); $('#ltKnob').removeEventListener('pointerdown', knobTap); };
      function end() {
        finished = true; off(); snd.stop(); setKnob(false); sfx.tap(); st.stopGuide();
        res();
      }
      el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      $('#ltKnob').addEventListener('pointerdown', knobTap);
      let last = performance.now();
      const f = (now) => {
        if (finished || !st.root.isConnected) return;
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        const d = depth();
        if (phase === 'stretch') {
          if (!waiting && d >= 1 && d <= 28) {
            pitA.L += dt * 0.034; pitA.foamPx = (pitA.L - MILK_LINE) * 226 + 2;
            chirp += dt; if (chirp > 0.3) { chirp = 0; sfx.chirp(); bubble(); }
            if (pitA.L >= MILK_LINE + STAGE * (k + 1)) {
              waiting = true; sfx.tap();
              st.hint(`거품이 올라왔어요! <em>피처를 살짝 내려요</em> <em>(${k + 1}/2)</em><small>노즐 끝이 다시 우유 표면 바로 아래에 오게</small>`);
              st.guide('drag', { x: PX + 70, y: pitA.p.y - 90 }, { x: PX + 70, y: pitA.p.y - 50 });
            }
          }
          if (waiting && d <= 12) {
            waiting = false; k += 1; sfx.ok(); st.stopGuide(); st.floatText(PX + 160, pitA.p.y - 260, '좋아요!');
            if (k >= 2) {
              phase = 'raise';
              st.hint('이제 <em>피처를 위로 올려</em> 노즐을 <em>깊이</em> 잠가요');
              st.guide('drag', { x: PX + 70, y: pitA.p.y - 60 }, { x: PX + 70, y: pitA.p.y - 130 });
            } else hintStage();
          }
        } else if (phase === 'raise') {
          if (d >= 48) { phase = 'roll'; st.stopGuide(); sfx.ok(); st.hint(`우유가 빙글빙글 섞여요. <em>${Math.round(MIX_TO * 100)}%</em> 선에 오면 스팀 밸브를 눌러 <em>꺼요</em>`); }
        } else if (phase === 'roll') {
          if (d >= 30) {
            pitA.L = Math.min(1.02, pitA.L + dt * 0.06);
            spin += dt * 540; $('#ltSwirl').setAttribute('transform', `rotate(${spin.toFixed(0)})`);
          }
          if (!cue && pitA.L >= MIX_TO) { cue = true; sfx.tap(); st.hint(`<em>${Math.round(MIX_TO * 100)}%</em>예요! <em>스팀 밸브</em>를 눌러 꺼요`); st.guide('tap', KNOB); }
          if (!late && pitA.L >= 0.97) { late = true; sfx.no(); st.hint('넘치기 전에 <em>얼른 꺼요!</em>'); }
          if (pitA.L >= 1.0) {
            R.mix = 'late'; R.spills += 1; st.toast('<span class="hs-warn">우유가 넘쳤어요!</span>', 1400); end(); return;
          }
          if (pitA.L >= 0.95) R.mix = 'late';
        }
        drawPit(pitA);
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    });
    if (R.mix === 'early') st.toast('조금 일찍 껐어요. 다음엔 <em>90%</em>까지 기다려요', 1500);
    // 피처를 조리대에 내려놓아요
    $('#ltInsS').style.display = 'none';
    await pitA.p.hop(REST.x, REST.y, 520, 60); sfx.clink();
    $('#ltResid').style.display = '';
  }

  function bubble() {
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('fill', '#ffffff'); c.setAttribute('stroke', '#e3ddd2');
    st.fx.appendChild(c);
    const x = TIP.x + (Math.random() - 0.5) * 30; const y = pitA.p.y + surfOf(pitA.L);
    anim(500, (k) => { c.setAttribute('cx', x); c.setAttribute('cy', y - 18 * k); c.setAttribute('r', 3 + 4 * k); c.setAttribute('opacity', 1 - k); }).then(() => c.remove());
  }

  // ---------------------------------------------------------------- 붓기
  function pourLatte() {
    let theta = 0; let lvl = -45; let art = 0; let foamF = 0; let milkT = 0;
    const coffee = $('#ltCoffee'); const crema = $('#ltCrema'); const foamEl = $('#ltFoamF');
    const drawCup = () => {
      cupP.set({ r: theta });
      $('#ltLiq').setAttribute('transform', `rotate(${(-theta).toFixed(2)})`);
      coffee.setAttribute('y', lvl.toFixed(1)); coffee.setAttribute('fill', mix('#4a2412', '#a8724a', milkT));
      crema.setAttribute('y', lvl.toFixed(1)); crema.setAttribute('fill', mix('#b8773f', '#c99a6a', milkT));
      foamEl.setAttribute('y', lvl.toFixed(1)); foamEl.setAttribute('height', foamF.toFixed(1));
      $('#ltInsSurf').setAttribute('fill', mix('#b8773f', '#c99a6a', milkT));
      $('#ltInsArt').setAttribute('rx', (art * 80).toFixed(1)); $('#ltInsArt').setAttribute('ry', (art * 74).toFixed(1));
    };
    const rimNow = () => { const a = theta * Math.PI / 180; return { x: C.x + RIM.x * Math.cos(a) - RIM.y * Math.sin(a), y: C.y + RIM.x * Math.sin(a) + RIM.y * Math.cos(a) }; };
    const stream = (on, from, toY) => $('#ltStream').setAttribute('d', on ? `M${from.x.toFixed(1)} ${from.y.toFixed(1)}L${from.x.toFixed(1)} ${toY.toFixed(1)}` : '');
    drawCup();

    return (async () => {
      // 1) 스월링
      st.allow('pitcher');
      st.hint('피처를 잡고 <em>동그랗게 3바퀴</em> 돌려요<small>스월링: 우유와 거품을 골고루 섞어요</small>');
      st.guide('drag', { x: PR.x + 50, y: PR.y - 100 }, { x: PR.x - 50, y: PR.y - 100 });
      await new Promise((res) => {
        const el = pitB.el; let g = null; let done = false; let total = 0; let lastA = null; let turns = 0;
        const dn = (e) => { if (done) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } g = true; lastA = null; sfx.pick(); st.stopGuide(); };
        const mv = (e) => {
          if (!g || done) return;
          const p = st.point(e); const cx = PR.x; const cy = PR.y - 100;
          const a = Math.atan2(p.y - cy, p.x - cx);
          const dist = Math.min(40, Math.hypot(p.x - cx, p.y - cy));
          pitB.p.set({ x: PR.x + Math.cos(a) * dist, y: PR.y + Math.sin(a) * dist * 0.5 });
          if (lastA != null && dist > 12) {
            let da = a - lastA; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2;
            total += Math.abs(da);
            pitB.liq.setAttribute('transform', `rotate(${(Math.sin(total * 2) * 6).toFixed(1)})`);
            const n = Math.floor(total / (Math.PI * 2 * 0.9));
            if (n > turns) { turns = n; sfx.tap(); st.floatText(PR.x, PR.y - 260, `${Math.min(3, n)}바퀴`); }
            if (turns >= 3) { done = true; fin(); }
          }
          lastA = a;
        };
        const up = () => { if (!g || done) return; g = null; };
        const off = () => { el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
        async function fin() { off(); sfx.ok(); await pitB.p.to({ x: PR.x, y: PR.y }, 200); drawPit(pitB); res(); }
        el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      });

      // 2) 잔 기울이기
      st.allow('cup');
      st.hint('<em>잔을 톡</em> 눌러서 기울여요');
      st.guide('tap', { x: C.x, y: C.y - 120 });
      await st.tap(cupP.el);
      st.stopGuide(); sfx.pick();
      await anim(420, (t) => { theta = TILT * t; drawCup(); }, ease.io);
      $('#ltGreen').style.display = '';

      // 3) 높은 곳에서 붓기
      const HIGH = { x: C.x + 47, y: C.y - 440 };
      await anim(420, (t) => { placePit(pitB, { x: lerp(spoutOf(pitB).x, HIGH.x, t), y: lerp(spoutOf(pitB).y, HIGH.y, t) }, 36 * t); }, ease.io);
      st.allow('pitcher');
      st.hint('<em>높은 곳</em>에서 피처를 <em>꾹 누르고</em> 잔 가운데에 부어요<small>우유가 <em>초록 동그라미</em>에 닿으면 손을 떼요</small>');
      st.guide('tap', { x: pitB.p.x - 40, y: pitB.p.y - 80 });
      const GREEN_Y = rimNow().y - C.y;
      await pressPour({
        frame(dt, down) {
          const phi = down ? lerp(48, 62, clamp((-45 - lvl) / 75, 0, 1)) : 36;
          placePit(pitB, HIGH, lerp(-pitB.p.r, phi, Math.min(1, dt * 10)));
          if (down && -pitB.p.r > 44) {
            lvl -= dt * 24; milkT = clamp((-45 - lvl) / 75, 0, 1) * 0.6; pitB.L = Math.max(0.05, pitB.L - dt * 0.1);
            stream(true, spoutOf(pitB), C.y + lvl);
          } else stream(false);
          drawCup();
          if (lvl < GREEN_Y - 6) { R.spills += 1; sfx.no(); st.floatText(rimNow().x + 30, rimNow().y - 20, '조금 흘렀어요', '#d64b3a'); lvl = GREEN_Y - 2; drawCup(); return true; }
          return false;
        },
        release() {
          if (lvl > GREEN_Y + 12) { st.hint('조금 더 부어요<small>우유가 <em>초록 동그라미</em>에 닿을 때까지</small>'); return false; }
          sfx.ok(); st.floatText(rimNow().x, rimNow().y - 30, '좋아요!'); return true;
        },
      });
      stream(false); placePit(pitB, HIGH, 36);
      $('#ltGreen').style.display = 'none';

      // 4) 가까이 내리기
      const near = () => { const r = rimNow(); return { x: r.x + 8, y: r.y - 10 }; };
      st.hint('피처를 <em>아래로 내려</em> 피처 코를 <em>잔 가까이</em> 대요');
      st.zone('near', near().x, near().y, 46, 34);
      st.guide('drag', spoutOf(pitB), near());
      await st.drag(pitB.p, { zones: [{ x: near().x, y: near().y, r: 70 }], anchor: () => spoutOf(pitB), move: () => drawPit(pitB) });
      st.stopGuide(); st.zone('near');
      await anim(160, (t) => placePit(pitB, { x: lerp(spoutOf(pitB).x, near().x, t), y: lerp(spoutOf(pitB).y, near().y, t) }, lerp(36, 60, t)));

      // 5) 가까이 붓기: 잔이 서서히 서고, 하얀 원이 커져요
      st.hint('<em>꾹 누르고</em> 부어요. 잔이 <em>서서히</em> 서요<small>잔이 똑바로 서고 가득 차면 손을 떼요</small>');
      st.guide('tap', { x: pitB.p.x - 40, y: pitB.p.y - 80 });
      let p = 0;
      const CENTER = { x: C.x + 12, y: C.y - 214 };
      await pressPour({
        frame(dt, down) {
          if (down) p += dt / 3.4;
          theta = TILT * (1 - clamp(p, 0, 1));
          lvl = lerp(GREEN_Y, -192, Math.min(p, 1.1));
          const q = ease.io(clamp(p, 0, 1));
          const r0 = near();
          const S = { x: lerp(r0.x, CENTER.x, q), y: lerp(r0.y, CENTER.y, q) };
          placePit(pitB, S, down ? lerp(64, 104, clamp(p, 0, 1)) : lerp(56, 96, clamp(p, 0, 1)));
          if (down) {
            art = clamp(p, 0, 1); foamF = 3 + 7 * clamp(p, 0, 1); milkT = 0.6 + 0.4 * clamp(p, 0, 1);
            pitB.L = Math.max(0.04, pitB.L - dt * 0.12);
            stream(true, spoutOf(pitB), C.y + lvl);
          } else stream(false);
          drawCup();
          if (p >= 1.08) { R.spills += 1; sfx.no(); st.floatText(C.x, C.y - 260, '넘쳤어요! 가득 차면 손을 떼요', '#d64b3a'); return true; }
          return false;
        },
        release() {
          if (p < 0.93) { st.hint('조금 더 부어요<small>잔이 <em>똑바로 설 때까지</em></small>'); return false; }
          return true;
        },
      });
      stream(false);
      theta = 0; drawCup();
      if (!R.spills) { sfx.great(); st.sparkle(INS.x, INS.y); st.floatText(INS.x, INS.y - 140, '예쁜 하얀 원!'); }
      await pitB.p.to({ x: 1480, y: PR.y, r: 0 }, 420, ease.io); pitB.surf = null; drawPit(pitB);
    })();
  }

  /** hold on the pitcher to pour. frame(dt, down) → true ends (overflow); release() → true ends */
  function pressPour({ frame, release }) {
    return new Promise((res) => {
      const el = pitB.el; let down = false; let done = false; let last = performance.now();
      const dn = (e) => { if (done) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } down = true; st.stopGuide(); snd = sfx.pour(); };
      let snd = null;
      const up = () => { if (!down || done) return; down = false; snd?.stop(); snd = null; if (release()) finish(); };
      const off = () => { el.removeEventListener('pointerdown', dn); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      function finish() { done = true; snd?.stop(); off(); res(); }
      el.addEventListener('pointerdown', dn); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      const f = (now) => {
        if (done || !st.root.isConnected) return;
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (frame(dt, down)) { finish(); return; }
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    });
  }
}
