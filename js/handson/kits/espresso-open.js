// 커피 머신 오픈 준비: 전원 → 예열 → 원두 통 채우기 → 분쇄도 → 테스트 샷(포터필터부터) → 맛 보기.
// The extraction follows the barista 2급 practical order: 포터필터를 돌려 빼기 → 그라인더에 걸고 갈기
// → 탬핑 → 그룹에 돌려 끼우기 → 추출 버튼 → 잔 2개 받치기 → (추출하는 동안 붓 청소) → 25~30초에 멈추기.
import {
  openStage, Piece, NS, sfx, anim, sleep, clamp, lerp, ease,
} from '../stage.js';

const SCALE = 2;          // 화면 속 1초 = 실제 0.5초
const FLOW = 7;           // 추출 버튼을 누르고 화면 7초부터 커피가 나와요(잔 받칠 시간)
const RATE = 30 / (30 - FLOW); // 화면 30초에 30ml
const CUP_MAX = 44;       // 이보다 많으면 넘쳐요(약 40초)
const GRIND = 3;          // 메모에 적힌 분쇄도

export function judge(sec) {
  if (sec < 20) return { k: 'fail', t: '실격', c: '#d64b3a', why: '20초보다 짧아요', taste: '' };
  if (sec <= 24) return { k: 'good', t: '좋아요', c: '#5bb36a', taste: '부드럽고 산뜻해요.' };
  if (sec <= 30) return { k: 'best', t: '아주 좋아요', c: '#2c8a4a', taste: '진하고 고소해요! 딱 좋아요.' };
  if (sec <= 40) return { k: 'try', t: '노력해요', c: '#e0a21b', taste: '조금 써요. 다음엔 조금 일찍 멈춰요.' };
  return { k: 'fail', t: '실격', c: '#d64b3a', why: '40초를 넘었어요', taste: '' };
}

const STEPS = [
  '빨간 전원 버튼 켜기',
  '예열 기다리기 (바늘이 초록 칸까지)',
  '원두 통 채우고 뚜껑 닫기',
  `분쇄도 ${GRIND}에 맞추기`,
  '포터필터를 돌려 빼서 원두 갈아 담기',
  '탬퍼로 꾹 누르기 (탬핑)',
  '포터필터를 머신에 돌려 끼우기',
  '추출 버튼 → 잔 2개 받치기 → 25~30초에 멈추기',
  '맛 보기',
];

// ------------------------------------------------------------------ positions (1600 × 900)
const G = { x: 600, y: 366 };           // 왼쪽 그룹 헤드: 포터필터 끼우는 곳
const BTN = { x: 600, y: 266 };         // 왼쪽 추출 버튼
const POWER = { x: 490, y: 468 };
const GAUGE = { x: 720, y: 404 };
const GR = { x: 1190 };                 // 그라인더
const GR_PF = { x: 1190, y: 462 };      // 그라인더에 건 포터필터
const GR_BTN = { x: 1190, y: 398 };
const TAMP_PF = { x: 1430, y: 522 };    // 탬핑 매트 위 포터필터
const TAMPER_REST = { x: 1545, y: 574 };
const KNOCK = { x: 330, y: 575 };
const BRUSH = { x: 1330, y: 600 };
const WARM = [{ x: 518, y: 206 }, { x: 586, y: 206 }];  // 컵 워머 위 잔
const SLOT = [{ x: 573, y: 505 }, { x: 627, y: 505 }];  // 추출구 바로 아래
const SPOUT_X = 27;
const SPOUT_Y = 74;

const HOP = { top: 112, bot: 292, tw: 86, bw: 34 }; // hopper: top/bottom y, half widths

const defs = `
  <linearGradient id="esChrome" x1="0" x2="1"><stop offset="0" stop-color="#b9c4cc"/><stop offset=".3" stop-color="#f3f6f8"/><stop offset=".65" stop-color="#c3ccd3"/><stop offset="1" stop-color="#e6ebee"/></linearGradient>
  <linearGradient id="esChromeV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f4f6"/><stop offset="1" stop-color="#b3bec6"/></linearGradient>
  <linearGradient id="esDark" x1="0" x2="1"><stop offset="0" stop-color="#2e2a29"/><stop offset=".4" stop-color="#4a4442"/><stop offset="1" stop-color="#2b2726"/></linearGradient>
  <linearGradient id="esTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ead8bd"/><stop offset="1" stop-color="#dcc39f"/></linearGradient>
  <linearGradient id="esFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b48a62"/><stop offset="1" stop-color="#9c7350"/></linearGradient>
  <linearGradient id="esBag" x1="0" x2="1"><stop offset="0" stop-color="#b98c5c"/><stop offset=".5" stop-color="#d4aa78"/><stop offset="1" stop-color="#ad8152"/></linearGradient>
  <pattern id="esTiles" width="96" height="48" patternUnits="userSpaceOnUse">
    <rect width="96" height="48" fill="#fbfaf7"/><path d="M0 47.5H96M47.5 0V24M0 23.5H96M95.5 24V48" stroke="#e7e2da" stroke-width="2"/></pattern>
  <clipPath id="esHopClip"><path d="M${GR.x - HOP.tw} ${HOP.top}L${GR.x + HOP.tw} ${HOP.top}L${GR.x + HOP.bw} ${HOP.bot}L${GR.x - HOP.bw} ${HOP.bot}Z"/></clipPath>
  <clipPath id="esCupClip"><path d="M-24 -46L24 -46L20 -6Q18 0 10 0L-10 0Q-18 0 -20 -6Z"/></clipPath>`;

const OUT = 'stroke="#4a3b33" stroke-width="3" stroke-linejoin="round"';

function backdrop() {
  return `
  <rect width="1600" height="560" fill="url(#esTiles)"/>
  <rect y="96" width="1600" height="14" fill="#e9dcc8"/><rect y="110" width="1600" height="5" fill="#d8c7ae"/>
  <rect y="540" width="1600" height="72" fill="url(#esTop)"/><rect y="540" width="1600" height="4" fill="#f4e7d3"/>
  <rect y="612" width="1600" height="288" fill="url(#esFront)"/>
  <path d="M0 612H1600" stroke="#8c6545" stroke-width="4"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 200 + 100} 640V900" stroke="#a37a56" stroke-width="3" opacity=".6"/>`).join('')}`;
}

function machine() {
  const group = x => `
    <rect x="${x - 62}" y="318" width="124" height="22" rx="8" fill="url(#esChrome)" ${OUT}/>
    <path d="M${x - 54} 340H${x + 54}L${x + 48} 360H${x - 48}Z" fill="#59626a" ${OUT}/>
    <rect x="${x - 40}" y="358" width="80" height="8" rx="3" fill="#2f3438"/>`;
  const btn = (x, id) => `
    <g ${id ? `id="${id}" data-obj="brewBtn"` : ''}>
      <circle cx="${x}" cy="${BTN.y}" r="30" fill="#e9eef1" ${OUT}/>
      <circle class="es-btnface" cx="${x}" cy="${BTN.y}" r="22" fill="${id ? '#7fd08a' : '#c9d6cc'}" stroke="#3d6e47" stroke-width="2.5"/>
      <path class="es-play" d="M${x - 7} ${BTN.y - 10}L${x + 10} ${BTN.y}L${x - 7} ${BTN.y + 10}Z" fill="#fff"/>
      <rect class="es-stop" x="${x - 8}" y="${BTN.y - 8}" width="16" height="16" rx="2" fill="#fff" style="display:none"/>
    </g>`;
  return `
  <g id="esMachine">
    <rect x="430" y="550" width="40" height="26" rx="6" fill="#3b3634"/><rect x="970" y="550" width="40" height="26" rx="6" fill="#3b3634"/>
    <rect x="440" y="200" width="560" height="356" rx="26" fill="url(#esChrome)" ${OUT}/>
    <rect x="452" y="186" width="536" height="20" rx="8" fill="url(#esChromeV)" ${OUT}/>
    <rect x="460" y="222" width="520" height="84" rx="16" fill="#e2e7ea" stroke="#9aa6ae" stroke-width="2"/>
    <text x="720" y="243" text-anchor="middle" font-size="15" font-weight="800" fill="#8d99a1" letter-spacing="4">CAFE · 2 GROUP</text>
    <rect x="662" y="248" width="116" height="40" rx="8" fill="#1d2622" ${OUT}/>
    <text id="esLcd" x="720" y="276" text-anchor="middle" font-size="22" font-weight="800" fill="#4d5b55">- -</text>
    ${btn(BTN.x, 'esBtn')}${btn(840)}
    ${group(G.x)}${group(840)}
    <g id="esGauge"><circle cx="${GAUGE.x}" cy="${GAUGE.y}" r="40" fill="#fff" ${OUT}/>
      <path d="M${GAUGE.x - 30} ${GAUGE.y + 6}A31 31 0 0 1 ${GAUGE.x + 20} ${GAUGE.y - 24}" stroke="#e3e3e3" stroke-width="9" fill="none"/>
      <path d="M${GAUGE.x + 8} ${GAUGE.y - 30}A31 31 0 0 1 ${GAUGE.x + 28} ${GAUGE.y - 12}" stroke="#46b25c" stroke-width="9" fill="none"/>
      <g id="esNeedle"><path d="M${GAUGE.x} ${GAUGE.y}L${GAUGE.x} ${GAUGE.y - 30}" stroke="#d64b3a" stroke-width="4" stroke-linecap="round"/></g>
      <circle cx="${GAUGE.x}" cy="${GAUGE.y}" r="6" fill="#4a3b33"/>
      <text x="${GAUGE.x}" y="${GAUGE.y + 24}" text-anchor="middle" font-size="12" font-weight="700" fill="#8d99a1">압력</text></g>
    <path d="M466 300V430Q466 456 486 462" stroke="#8d99a1" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M974 300V430Q974 456 954 462" stroke="#8d99a1" stroke-width="9" fill="none" stroke-linecap="round"/>
    <g data-obj="power" id="esPower">
      <circle cx="${POWER.x + 52}" cy="${POWER.y}" r="9" fill="#5a4b45" stroke="#2f2522" stroke-width="2" id="esLamp"/>
      <circle cx="${POWER.x}" cy="${POWER.y}" r="27" fill="#f1f1f1" ${OUT}/>
      <circle cx="${POWER.x}" cy="${POWER.y}" r="19" fill="#e2463a" stroke="#9c2a20" stroke-width="3" id="esPowerFace"/>
      <path d="M${POWER.x} ${POWER.y - 10}V${POWER.y - 1}M${POWER.x - 8} ${POWER.y - 6}A10 10 0 1 0 ${POWER.x + 8} ${POWER.y - 6}" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <text x="${POWER.x}" y="${POWER.y + 46}" text-anchor="middle" font-size="16" font-weight="800" fill="#5f6b73">전원</text>
    </g>
    <rect x="470" y="505" width="500" height="34" rx="6" fill="#59626a" ${OUT}/>
    ${Array.from({ length: 24 }, (_, i) => `<rect x="${482 + i * 20.3}" y="512" width="10" height="20" rx="3" fill="#3b4248"/>`).join('')}
  </g>`;
}

function grinder() {
  const x = GR.x;
  return `
  <g id="esGrinder">
    <rect x="${x - 82}" y="538" width="164" height="38" rx="10" fill="url(#esDark)" ${OUT}/>
    <path d="M${x - 64} 300H${x + 64}L${x + 70} 540H${x - 70}Z" fill="url(#esDark)" ${OUT}/>
    <rect x="${x - 50}" y="322" width="100" height="40" rx="10" fill="#1d2622" stroke="#111" stroke-width="2"/>
    <g data-obj="dial" id="esMinus"><circle cx="${x - 76}" cy="342" r="20" fill="#f1f1f1" ${OUT}/><text x="${x - 76}" y="350" text-anchor="middle" font-size="24" font-weight="900" fill="#4a3b33">−</text></g>
    <g data-obj="dial" id="esPlus"><circle cx="${x + 76}" cy="342" r="20" fill="#f1f1f1" ${OUT}/><text x="${x + 76}" y="350" text-anchor="middle" font-size="24" font-weight="900" fill="#4a3b33">+</text></g>
    <text x="${x - 30}" y="349" font-size="15" font-weight="700" fill="#9fb3a8">분쇄</text>
    <text id="esDial" x="${x + 26}" y="352" text-anchor="middle" font-size="26" font-weight="900" fill="#63ffa0">5</text>
    <g data-obj="grindBtn" id="esGrindBtn"><circle cx="${GR_BTN.x}" cy="${GR_BTN.y}" r="25" fill="#e9eef1" ${OUT}/>
      <circle cx="${GR_BTN.x}" cy="${GR_BTN.y}" r="18" fill="#6cc47c" stroke="#3d6e47" stroke-width="2.5"/>
      <circle id="esGrindRing" cx="${GR_BTN.x}" cy="${GR_BTN.y}" r="31" fill="none" stroke="#2c8a4a" stroke-width="6" stroke-dasharray="194.8" stroke-dashoffset="194.8" transform="rotate(-90 ${GR_BTN.x} ${GR_BTN.y})"/>
      <text x="${GR_BTN.x}" y="${GR_BTN.y + 46}" text-anchor="middle" font-size="14" font-weight="800" fill="#cfd8d2">갈기</text></g>
    <path d="M${x - 14} 428H${x + 14}L${x + 10} 448H${x - 10}Z" fill="#8d99a1" ${OUT}/>
    <path d="M${x - 58} 452H${x - 40}M${x + 40} 452H${x + 58}" stroke="#8d99a1" stroke-width="8" stroke-linecap="round"/>
    <rect x="${x - 30}" y="${HOP.bot - 2}" width="60" height="14" rx="4" fill="#8d99a1" ${OUT}/>
    <g data-obj="hopper" id="esHopper">
      <path d="M${x - HOP.tw} ${HOP.top}L${x + HOP.tw} ${HOP.top}L${x + HOP.bw} ${HOP.bot}L${x - HOP.bw} ${HOP.bot}Z" fill="#e8f2f5" fill-opacity=".55"/>
      <g clip-path="url(#esHopClip)"><rect id="esBeans" x="${x - 100}" y="${HOP.bot}" width="200" height="0" fill="#5b3420"/>
        <g id="esBeanDots"></g></g>
      <path d="M${x - HOP.tw + 10} ${HOP.top + 26}L${x - HOP.bw + 4} ${HOP.bot - 10}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>
      <path d="M${x - HOP.tw + 8} ${HOP.top + 18}H${x + HOP.tw - 8}" stroke="#e2634d" stroke-width="3" stroke-dasharray="8 6"/>
      <text x="${x + HOP.tw + 8}" y="${HOP.top + 24}" font-size="15" font-weight="800" fill="#e2634d">가득</text>
      <path d="M${x - HOP.tw} ${HOP.top}L${x + HOP.tw} ${HOP.top}L${x + HOP.bw} ${HOP.bot}L${x - HOP.bw} ${HOP.bot}Z" fill="none" ${OUT}/>
    </g>
    <g id="esLid" data-obj="hopper"><rect x="${x - 96}" y="${HOP.top - 22}" width="192" height="22" rx="10" fill="#3b3634" ${OUT}/><rect x="${x - 20}" y="${HOP.top - 34}" width="40" height="14" rx="6" fill="#3b3634" ${OUT}/></g>
  </g>`;
}

function portafilter() {
  return `
    <path d="M-44 0C-44 26 -32 40 -20 40L20 40C32 40 44 26 44 0Z" fill="url(#esChrome)" ${OUT}/>
    <path d="M-10 39H10L8 54H-8Z" fill="#aeb9c1" ${OUT}/>
    <path d="M-6 52L-${SPOUT_X} ${SPOUT_Y}M6 52L${SPOUT_X} ${SPOUT_Y}" stroke="#4a3b33" stroke-width="10" stroke-linecap="round"/>
    <path d="M-6 52L-${SPOUT_X} ${SPOUT_Y}M6 52L${SPOUT_X} ${SPOUT_Y}" stroke="#c9d3d9" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="48" ry="11" fill="#dfe6ea" ${OUT}/>
    <ellipse cx="0" cy="0" rx="38" ry="7.5" fill="#5b4840"/>
    <ellipse class="pf-flat" cx="0" cy="1" rx="35" ry="6" fill="#3f2314" style="display:none"/>
    <path class="pf-mound" d="" fill="#6b3f26" stroke="#4a2a18" stroke-width="2" style="display:none"/>
    <g class="pf-handle"><path d="M44 3L118 12" stroke="#4a3b33" stroke-width="14" stroke-linecap="round"/><path d="M44 3L118 12" stroke="#b7c3cb" stroke-width="7" stroke-linecap="round"/>
      <path d="M110 6L178 15Q192 18 190 30Q188 42 174 40L108 28Z" fill="#3b2a26" ${OUT}/></g>`;
}

function tamper() {
  return `
    <rect x="-37" y="-17" width="74" height="17" rx="5" fill="url(#esChrome)" ${OUT}/>
    <rect x="-14" y="-29" width="28" height="13" rx="3" fill="url(#esChrome)" ${OUT}/>
    <path d="M-12 -29C-14 -44 -26 -56 -26 -72Q-26 -92 0 -92Q26 -92 26 -72C26 -56 14 -44 12 -29Z" fill="#6b4434" ${OUT}/>
    <path d="M-15 -74Q-13 -84 -2 -86" stroke="#fff" stroke-width="5" opacity=".45" fill="none" stroke-linecap="round"/>`;
}

function brush() {
  return `
    <path d="M-72 4Q-76 -4 -68 -8L6 -10L6 8L-68 8Q-74 8 -72 4Z" fill="#c98f5c" ${OUT}/>
    <rect x="4" y="-12" width="18" height="22" rx="3" fill="url(#esChrome)" ${OUT}/>
    <path d="M22 -12L66 -18L66 16L22 10Z" fill="#e9c98f" ${OUT}/>
    <path d="M28 -8L62 -12M28 0L62 0M28 6L62 10" stroke="#b8925a" stroke-width="3"/>`;
}

function cup(i) {
  return `
    <g data-obj="cup" class="es-cup" id="esCup${i}">
      <path d="M22 -38C44 -40 44 -16 18 -14" fill="none" stroke="#4a3b33" stroke-width="9" stroke-linecap="round"/>
      <path d="M22 -38C44 -40 44 -16 18 -14" fill="none" stroke="#f6fafb" stroke-width="4" stroke-linecap="round"/>
      <g clip-path="url(#esCupClip)"><rect class="es-coffee" x="-30" y="0" width="60" height="0" fill="#3a1d10"/><rect class="es-crema" x="-30" y="0" width="60" height="0" fill="#c98a4b"/></g>
      <path d="M-24 -46L24 -46L20 -6Q18 0 10 0L-10 0Q-18 0 -20 -6Z" fill="#dff1f5" fill-opacity=".35" ${OUT}/>
      <path d="M-17 -38Q-17 -20 -12 -10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>
      <path class="es-line" d="M-21 -28H21" stroke="#e2634d" stroke-width="2.5" stroke-dasharray="5 4"/>
      <ellipse cx="0" cy="-46" rx="24" ry="5" fill="none" ${OUT}/>
      <g class="es-spill" style="display:none"><path d="M-23 -42V-2M23 -40V-6" stroke="#5a3220" stroke-width="5" stroke-linecap="round"/></g>
    </g>`;
}

// 잔 안의 커피 높이: 1ml = 1 (잔 높이 46 안에서), 30ml 선은 그 높이에 그어요
const mlY = ml => -clamp(ml, 0, CUP_MAX);
const LINE_Y = mlY(30);

// ------------------------------------------------------------------ the scene
export async function run(task) {
  const st = openStage({ title: `☕ ${task.name}`, sheet: '오픈 준비 순서', steps: STEPS });
  st.defs.innerHTML = defs;
  st.scene.innerHTML = `${backdrop()}
    <g id="esKnock" style="display:none"><rect x="${KNOCK.x - 55}" y="${KNOCK.y - 62}" width="110" height="62" rx="10" fill="#3b3634" ${OUT}/><rect x="${KNOCK.x - 44}" y="${KNOCK.y - 56}" width="88" height="10" rx="4" fill="#1f1b1a"/><path d="M${KNOCK.x - 46} ${KNOCK.y - 66}H${KNOCK.x + 46}" stroke="#8d99a1" stroke-width="9" stroke-linecap="round"/>
      <text x="${KNOCK.x}" y="${KNOCK.y - 22}" text-anchor="middle" font-size="15" font-weight="800" fill="#cfd8d2">넉박스</text></g>
    ${machine()}${grinder()}
    <rect x="1372" y="560" width="116" height="14" rx="5" fill="#3b3634" ${OUT}/><text x="1430" y="598" text-anchor="middle" font-size="14" font-weight="700" fill="#7b5a3c">탬핑 매트</text>
    <g id="esDirt"></g>
    <g id="esStreams"><path id="esS0" d="" stroke="#3a1d10" stroke-width="4" fill="none" stroke-linecap="round"/><path id="esS1" d="" stroke="#3a1d10" stroke-width="4" fill="none" stroke-linecap="round"/></g>
    <g id="esCups">${cup(0)}${cup(1)}</g>
    <g id="esPF" data-obj="pf">${portafilter()}</g>
    <g id="esTamper" data-obj="tamper">${tamper()}</g>
    <g id="esBrush" data-obj="brush">${brush()}</g>
    <g id="esBag" data-obj="bag" style="display:none">
      <path d="M-56 -84L56 -84L62 84Q62 92 54 92L-54 92Q-62 92 -62 84Z" fill="url(#esBag)" ${OUT}/>
      <path d="M-56 -84L-44 -96L44 -96L56 -84" fill="#c49a68" ${OUT}/>
      <rect x="-40" y="-30" width="80" height="70" rx="8" fill="#fffaf0" stroke="#8a6440" stroke-width="2"/>
      <text y="-2" text-anchor="middle" font-size="18" font-weight="900" fill="#5b3420">원두</text><text y="24" text-anchor="middle" font-size="14" font-weight="700" fill="#8a6440">1kg</text>
    </g>
    <g id="esTimer" style="display:none" transform="translate(560 58)">
      <rect x="-14" y="-30" width="508" height="80" rx="16" fill="rgba(255,253,248,.95)" stroke="#d9cbb8" stroke-width="2"/>
      ${[[0, 20, '#cfcfcf'], [20, 25, '#8fd19a'], [25, 31, '#2c8a4a'], [31, 41, '#f1c24b'], [41, 46, '#e06b5a']].map(([a, b, c]) => `<rect x="${a * 10.4}" y="0" width="${(b - a) * 10.4}" height="18" fill="${c}"/>`).join('')}
      ${[20, 25, 30, 40].map(s => `<text x="${s * 10.4}" y="40" text-anchor="middle" font-size="14" font-weight="700" fill="#7b6a5d">${s}</text>`).join('')}
      <text x="${27.5 * 10.4}" y="-10" text-anchor="middle" font-size="15" font-weight="800" fill="#2c8a4a">아주 좋아요</text>
      <path id="esMark" d="M0 -6V24" stroke="#3b2b22" stroke-width="5" stroke-linecap="round"/>
    </g>`;
  const $ = sel => st.scene.querySelector(sel);

  // pieces
  const pfEl = $('#esPF'); const PF = new Piece(pfEl, G.x, G.y);
  const pfHandle = pfEl.querySelector('.pf-handle');
  const tamperP = new Piece($('#esTamper'), TAMPER_REST.x, TAMPER_REST.y);
  const brushP = new Piece($('#esBrush'), BRUSH.x, BRUSH.y);
  const bag = new Piece($('#esBag'), 1440, 482);
  const lid = new Piece($('#esLid'), 0, 0);
  const cups = [0, 1].map((i) => {
    const el = $(`#esCup${i}`);
    const c = { el, p: new Piece(el, WARM[i].x, WARM[i].y), ml: 0, slot: -1 };
    c.coffee = el.querySelector('.es-coffee'); c.crema = el.querySelector('.es-crema'); c.spill = el.querySelector('.es-spill');
    el.querySelector('.es-line').setAttribute('d', `M-21 ${LINE_Y.toFixed(1)}H21`);
    return c;
  });
  const setMl = (c, ml) => {
    c.ml = ml; const y = mlY(ml);
    c.coffee.setAttribute('y', y); c.coffee.setAttribute('height', -y);
    const cr = ml > 2 ? clamp(2 + ml * 0.16, 2, 7) : 0;
    c.crema.setAttribute('y', y); c.crema.setAttribute('height', cr);
    c.spill.style.display = ml > CUP_MAX ? '' : 'none';
  };
  let handleS = 1;
  const setHandle = (s) => { handleS = s; pfHandle.setAttribute('transform', `scale(${s.toFixed(3)} 1)`); };
  const setGrounds = (amount, tamped) => {
    const m = pfEl.querySelector('.pf-mound'); const f = pfEl.querySelector('.pf-flat');
    if (tamped) { m.style.display = 'none'; f.style.display = ''; return; }
    f.style.display = 'none';
    if (amount <= 0.02) { m.style.display = 'none'; return; }
    m.style.display = ''; const h = (20 * amount).toFixed(1);
    m.setAttribute('d', `M-37 0C-28 -${h} 28 -${h} 37 0A37 7 0 0 1 -37 0Z`);
  };
  let beans = 0.12;
  const setBeans = (v) => {
    beans = clamp(v, 0, 1);
    const y = lerp(HOP.bot, HOP.top + 16, beans);
    const r = $('#esBeans'); r.setAttribute('y', y); r.setAttribute('height', HOP.bot - y);
    $('#esBeanDots').innerHTML = Array.from({ length: Math.round(beans * 26) }, (_, i) => {
      const yy = lerp(HOP.bot - 6, y + 6, (i % 13) / 12); const xx = GR.x + ((i * 37) % 120) - 60;
      return `<ellipse cx="${xx}" cy="${yy}" rx="7" ry="4.5" fill="#7a4a2c" transform="rotate(${(i * 47) % 180} ${xx} ${yy})"/>`;
    }).join('');
  };
  setBeans(beans); setHandle(1); setGrounds(0, false);
  const lcd = (text, color = '#63ffa0') => { const t = $('#esLcd'); t.textContent = text; t.setAttribute('fill', color); };
  const needle = p => $('#esNeedle').setAttribute('transform', `rotate(${-110 + clamp(p, 0, 1) * 150} ${GAUGE.x} ${GAUGE.y})`);
  needle(0);
  const pulse = (el, on) => el.classList.toggle('pulse', on);

  const rec = { tries: 0, fails: [], sec: 0, judge: null };

  // ---------------------------------------------------------------- 1) 전원
  st.step(0); st.allow('power');
  st.hint('커피 머신의 <em>빨간 전원 버튼</em>을 눌러요');
  st.guide('tap', POWER);
  await st.tap($('#esPower'));
  st.stopGuide(); sfx.snap();
  $('#esPowerFace').setAttribute('fill', '#ff6a5c'); $('#esLamp').setAttribute('fill', '#ffb020');
  st.floatText(POWER.x, POWER.y - 40, '켜졌어요!');

  // ---------------------------------------------------------------- 2) 예열
  st.step(1); st.allow();
  st.hint('머신이 데워지는 중이에요. <em>압력 바늘이 초록 칸</em>에 올 때까지 기다려요');
  const hum = sfx.pump();
  await anim(4200, (t, raw) => { needle(t * 0.86); lcd(`예열 ${Math.round(raw * 100)}%`, '#ffe07a'); }, ease.io);
  hum.stop(); lcd('준비 완료'); sfx.ok(); st.floatText(GAUGE.x, GAUGE.y - 60, '예열 끝!');
  await sleep(500);

  // ---------------------------------------------------------------- 3) 원두 통
  st.step(2); st.allow('hopper');
  st.hint('<em>원두 통</em>을 눌러 뚜껑을 열어요');
  pulse($('#esHopper'), true); st.guide('tap', { x: GR.x, y: 170 });
  await Promise.race([st.tap($('#esHopper')), st.tap($('#esLid'))]);
  st.stopGuide(); pulse($('#esHopper'), false);
  await lid.to({ x: -150, y: 40 }, 380, ease.back);
  $('#esBag').style.display = ''; bag.set({ s: 0.2 }); await bag.to({ s: 1 }, 300, ease.back);
  st.allow('bag');
  st.hint('<em>원두 봉투</em>를 원두 통 위로 가져가 기울여 부어요<small>가득 선까지 찰 때까지 그대로 들고 있어요</small>');
  st.zone('hop', GR.x, HOP.top + 10, 100, 34);
  st.guide('drag', { x: bag.x, y: bag.y }, { x: GR.x + 80, y: 70 });
  await pourBeans();
  st.zone('hop');
  st.hint('<em>원두 통 뚜껑</em>을 눌러 닫아요'); st.allow('hopper');
  st.guide('tap', { x: GR.x - 150, y: HOP.top + 20 });
  await Promise.race([st.tap($('#esLid')), st.tap($('#esHopper'))]);
  st.stopGuide(); await lid.to({ x: 0, y: 0 }, 320, ease.back); sfx.clink();

  // ---------------------------------------------------------------- 4) 분쇄도
  st.step(3); st.allow('dial');
  st.hint(`그라인더 <em>분쇄도</em>를 메모대로 <em>${GRIND}</em>에 맞춰요<small>숫자가 작을수록 곱게 갈려요</small>`);
  let dial = 5; $('#esDial').textContent = dial;
  st.guide('tap', { x: GR.x - 76, y: 342 });
  await new Promise((res) => {
    const set = (d) => {
      dial = clamp(dial + d, 1, 9); $('#esDial').textContent = dial; sfx.tap();
      if (dial === GRIND) { off(); res(); }
    };
    const minus = (e) => { e.preventDefault(); set(-1); };
    const plus = (e) => { e.preventDefault(); set(1); };
    const off = () => { $('#esMinus').removeEventListener('pointerdown', minus); $('#esPlus').removeEventListener('pointerdown', plus); };
    $('#esMinus').addEventListener('pointerdown', minus); $('#esPlus').addEventListener('pointerdown', plus);
  });
  st.stopGuide(); sfx.ok(); st.floatText(GR.x + 26, 310, `분쇄도 ${GRIND}!`);
  await sleep(400);

  // ---------------------------------------------------------------- 5~8) 테스트 샷
  await shot(false);
  for (;;) {
    const ok = await brew();
    if (ok) break;
    await shot(true);
  }

  // ---------------------------------------------------------------- 9) 맛 보기
  st.step(8); st.allow('cup');
  st.hint('<em>잔</em>을 눌러 맛을 봐요');
  st.guide('tap', { x: SLOT[0].x, y: SLOT[0].y - 30 });
  await Promise.race(cups.map(c => st.tap(c.el)));
  st.stopGuide();
  st.toast(`☕ ${rec.judge.taste}`, 1800); await sleep(1900);

  // ---------------------------------------------------------------- 결과
  const extract = { best: 0, good: 0.1, try: 0.2 }[rec.judge.k] ?? 0.2;
  const quality = clamp(1 - st.mistakes * 0.08 - extract - rec.fails.length * 0.15, 0.4, 1);
  await st.result({
    head: '오픈 준비 끝! ☕',
    rows: [
      ['테스트 샷 추출 시간', `${rec.sec}초 <span class="tag" style="background:${rec.judge.c}">${rec.judge.t}</span>`],
      ['다시 추출', rec.fails.length ? `${rec.fails.length}번 (${rec.fails.join(', ')})` : '없음'],
      ['순서 실수', `${st.mistakes}번`],
    ],
    quality,
  });
  await st.close();
  return { quality };

  // ================================================================ helpers
  function pourBeans() {
    return new Promise((res) => {
      const home = { x: 1440, y: 482 };
      const target = { x: GR.x + 82, y: 78 };
      let g = null; let done = false; let raf = 0; let snd = null; let last = performance.now(); let full = 0;
      const el = bag.el;
      const mouth = () => { const a = bag.r * Math.PI / 180; return { x: bag.x + 92 * Math.sin(a), y: bag.y - 92 * Math.cos(a) }; };
      const near = () => Math.hypot(bag.x - target.x, bag.y - target.y) < 120;
      const tick = (now) => {
        const dt = (now - last) / 1000; last = now;
        const want = g && near() ? -112 : 0;
        bag.set({ r: lerp(bag.r, want, Math.min(1, dt * 7)) });
        const m = mouth();
        const pouring = g && bag.r < -80 && m.x > GR.x - HOP.tw + 10 && m.x < GR.x + HOP.tw - 10;
        if (pouring) {
          if (!snd) snd = sfx.pour();
          setBeans(beans + dt / 3.2);
          if (Math.random() < 0.7) drop(m.x + (Math.random() - 0.5) * 16, m.y, lerp(HOP.bot, HOP.top + 16, beans));
          if (beans >= 1) { full = 1; }
        } else if (snd) { snd.stop(); snd = null; }
        if (full && !done) {
          done = true; snd?.stop(); off(); st.stopGuide(); sfx.ok();
          st.floatText(GR.x, HOP.top - 30, '가득!');
          bag.to({ r: 0, x: 1520, y: 482 }, 420, ease.out).then(() => bag.to({ s: 0.1 }, 220)).then(() => { el.style.display = 'none'; res(); });
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      const dn = (e) => { if (done) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } const p = st.point(e); g = { dx: p.x - bag.x, dy: p.y - bag.y }; sfx.pick(); };
      const mv = (e) => { if (!g || done) return; const p = st.point(e); bag.set({ x: clamp(p.x - g.dx, 80, 1540), y: clamp(p.y - g.dy, 60, 760) }); };
      const up = () => { if (!g || done) return; g = null; bag.to({ ...home, r: 0 }, 380, ease.back); };
      const off = () => { cancelAnimationFrame(raf); el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      raf = requestAnimationFrame(tick);
    });
  }

  function drop(x, y, toY, color = '#6b3f26') {
    const d = document.createElementNS(NS, 'ellipse');
    d.setAttribute('rx', 5); d.setAttribute('ry', 3.5); d.setAttribute('fill', color);
    st.fx.appendChild(d);
    anim(Math.max(120, (toY - y) * 1.6), (t) => { d.setAttribute('cx', x); d.setAttribute('cy', lerp(y, toY, t)); }, t => t * t).then(() => d.remove());
  }

  /** drag the handle sideways: 'out' = 오른쪽 → 왼쪽(빼기), 'in' = 왼쪽 → 오른쪽(끼우기) */
  function twist(dir) {
    return new Promise((res) => {
      const from = dir === 'out' ? 1 : -0.7; const to = dir === 'out' ? -0.7 : 1;
      const y0 = G.y; const y1 = G.y + 30;
      setHandle(from); PF.set({ x: G.x, y: dir === 'out' ? y0 : y1 });
      st.hint(dir === 'out' ? '포터필터 손잡이를 <em>왼쪽으로 돌려서</em> 빼요' : '손잡이를 <em>오른쪽으로 돌려서</em> 끼워요');
      const hx = dir === 'out' ? G.x + 150 : G.x - 110;
      st.guide('drag', { x: hx, y: PF.y + 30 }, { x: dir === 'out' ? G.x - 110 : G.x + 150, y: PF.y + 30 });
      let g = null; let done = false;
      const prog = s => (s - from) / (to - from);
      const dn = (e) => { if (done) return; e.preventDefault(); try { pfEl.setPointerCapture(e.pointerId); } catch { /* ok */ } g = { x0: st.point(e).x, s0: handleS }; sfx.pick(); };
      const mv = (e) => {
        if (!g || done) return;
        const s = clamp(g.s0 + (st.point(e).x - g.x0) / 150, -0.7, 1); setHandle(s);
        const k = clamp(prog(s), 0, 1);
        PF.set({ y: dir === 'out' ? y0 + 6 * k : y1 - (y1 - y0) * k });
        if (k >= 0.97) { done = true; off(); fin(); }
      };
      const up = () => { if (!g || done) return; g = null; anim(220, (t) => { setHandle(lerp(handleS, from, t)); }).then(() => PF.set({ y: dir === 'out' ? y0 : y1 })); };
      const off = () => { pfEl.removeEventListener('pointerdown', dn); pfEl.removeEventListener('pointermove', mv); pfEl.removeEventListener('pointerup', up); pfEl.removeEventListener('pointercancel', up); };
      async function fin() {
        st.stopGuide(); sfx.snap(); setHandle(to);
        if (dir === 'out') { await PF.to({ y: y1 + 8 }, 220); st.floatText(PF.x, PF.y - 40, '빠졌어요!'); } else { await PF.to({ y: y0 }, 160, ease.back); st.floatText(PF.x, PF.y - 60, '딱!'); }
        res();
      }
      pfEl.addEventListener('pointerdown', dn); pfEl.addEventListener('pointermove', mv); pfEl.addEventListener('pointerup', up); pfEl.addEventListener('pointercancel', up);
    });
  }

  async function dragPF(to, hint, zoneR = 110) {
    st.hint(hint);
    st.zone('pf', to.x, to.y + 20, 80, 56);
    st.guide('drag', { x: PF.x, y: PF.y + 20 }, { x: to.x, y: to.y + 20 });
    await st.drag(PF, { zones: [{ x: to.x, y: to.y, r: zoneR }] });
    st.stopGuide(); st.zone('pf');
  }

  /** 포터필터 빼기 → (다시면 넉박스에 털기) → 그라인더 → 탬핑 → 끼우기 */
  async function shot(redo) {
    st.step(4); st.allow('pf');
    await twist('out');
    if (redo) {
      $('#esKnock').style.display = '';
      await dragPF({ x: KNOCK.x, y: KNOCK.y - 120 }, '<em>포터필터</em>를 <em>넉박스</em>로 가져가 커피 찌꺼기를 털어요');
      await PF.to({ x: KNOCK.x, y: KNOCK.y - 110, r: 0 }, 200);
      for (let i = 0; i < 2; i++) { await PF.to({ y: KNOCK.y - 92 }, 110, ease.io); sfx.thud(); await PF.to({ y: KNOCK.y - 110 }, 130, ease.io); }
      setGrounds(0, false); st.floatText(KNOCK.x, KNOCK.y - 160, '톡톡!');
    }
    setHandle(1);
    await dragPF(GR_PF, '<em>포터필터</em>를 <em>그라인더</em>에 걸어요');
    await PF.to({ ...GR_PF, r: 0 }, 220, ease.back); sfx.snap();
    st.allow('grindBtn');
    st.hint('그라인더의 <em>갈기 버튼</em>을 <em>꾹 누르고</em> 있어요<small>포터필터에 원두 가루가 가득 찰 때까지</small>');
    st.guide('tap', GR_BTN);
    const ring = $('#esGrindRing'); const grinderG = $('#esGrinder'); let snd = null;
    const startBeans = beans;
    await st.hold($('#esGrindBtn'), 2400, (p, down, edge) => {
      ring.setAttribute('stroke-dashoffset', (194.8 * (1 - p)).toFixed(1));
      setGrounds(p, false); setBeans(startBeans - p * 0.12);
      if (edge === 'start') { snd = sfx.grind(); st.stopGuide(); }
      if (edge === 'stop') { snd?.stop(); snd = null; grinderG.removeAttribute('transform'); }
      if (down) {
        grinderG.setAttribute('transform', `translate(${(Math.random() - 0.5) * 3} 0)`);
        if (Math.random() < 0.6) drop(GR.x + (Math.random() - 0.5) * 16, 448, GR_PF.y - 4 - 14 * p);
      }
    });
    sfx.ok(); st.floatText(GR.x - 150, GR_PF.y - 40, '가득!');
    ring.setAttribute('stroke-dashoffset', 194.8);
    // 갈다가 조리대에 떨어진 가루: 추출하는 동안 붓으로 쓸어요
    const dots = [[1124, 584], [1150, 598], [1176, 582], [1204, 600], [1232, 586], [1258, 598], [1166, 606], [1218, 608], [1140, 590], [1246, 606]];
    $('#esDirt').innerHTML = dots.map(([x, y], i) => `<circle class="es-dot" cx="${x}" cy="${y}" r="${4 + (i % 3)}" fill="#6b3f26"/>`).join('');

    st.step(5); st.allow('pf');
    await dragPF(TAMP_PF, '<em>포터필터</em>를 <em>탬핑 매트</em> 위에 올려요');
    await PF.to({ ...TAMP_PF, r: 0 }, 220, ease.out); setHandle(0.55);
    await tamperP.hop(TAMP_PF.x, TAMP_PF.y - 46, 460, 50);
    st.allow('tamper');
    st.hint('<em>탬퍼</em>를 아래로 <em>꾹</em> 눌러요');
    st.guide('drag', { x: TAMP_PF.x, y: TAMP_PF.y - 110 }, { x: TAMP_PF.x, y: TAMP_PF.y - 40 });
    await new Promise((res) => {
      const el = tamperP.el; const top = TAMP_PF.y - 46; const end = TAMP_PF.y + 2; let g = null; let done = false; let best = 0;
      const dn = (e) => { if (done) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } g = { py: st.point(e).y, y0: tamperP.y }; sfx.pick(); };
      const mv = (e) => {
        if (!g || done) return;
        let y = g.y0 + (st.point(e).y - g.py);
        const wall = top + 26 + 22 * best; if (y > wall) y = wall + (y - wall) * 0.45; // 가루를 누를 때는 묵직하게
        y = clamp(y, top - 30, end); tamperP.set({ y });
        best = Math.max(best, clamp((y - (top + 26)) / 22, 0, 1));
        setGrounds(1 - best * 0.8, false);
        if (y >= end - 1) { done = true; fin(); }
      };
      const up = () => { if (!g || done) return; g = null; tamperP.to({ y: top }, 300, ease.back); };
      const off = () => { el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      async function fin() {
        off(); st.stopGuide(); sfx.thud(); setGrounds(0, true); st.floatText(TAMP_PF.x, TAMP_PF.y - 140, '꾹!');
        await sleep(300); await tamperP.to({ y: top - 10 }, 200); await tamperP.hop(TAMPER_REST.x, TAMPER_REST.y, 420, 30); sfx.ok(); res();
      }
      el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });

    st.step(6); st.allow('pf');
    await dragPF({ x: G.x, y: G.y + 30 }, '<em>포터필터</em>를 머신의 <em>왼쪽 그룹</em> 아래로 가져가요');
    await Promise.all([PF.to({ x: G.x, y: G.y + 30, r: 0 }, 200), anim(200, t => setHandle(lerp(0.55, -0.7, t)))]);
    await twist('in');
  }

  /** 추출. returns true when the shot passed */
  async function brew() {
    st.step(7); st.allow('brewBtn');
    st.hint('<em>추출 버튼</em>을 눌러요');
    st.guide('tap', BTN);
    await st.tap($('#esBtn'));
    st.stopGuide();
    const face = $('#esBtn .es-btnface');
    const setBtn = (on) => { face.setAttribute('fill', on ? '#ff7a6b' : '#7fd08a'); $('#esBtn .es-play').style.display = on ? 'none' : ''; $('#esBtn .es-stop').style.display = on ? '' : 'none'; };
    setBtn(true);
    $('#esTimer').style.display = '';
    const pump = sfx.pump();
    st.allow('brewBtn', 'cup', 'brush');
    let stopped = false; let t = 0; let cue = false; let warn = false;
    const stopTap = () => { stopped = true; };
    // 버튼을 다시 누르면 멈춰요 (첫 탭은 위에서 이미 썼어요)
    await sleep(50);
    $('#esBtn').addEventListener('pointerdown', stopTap);
    const ctl = { alive: true, aborts: [] };

    // 추출하는 동안 할 일: 잔 받치기 → 붓으로 청소 → 멈추기
    (async () => {
      await placeCups(ctl); if (!ctl.alive) return;
      await sweep(ctl); if (!ctl.alive) return;
      if (!cue && !warn) st.hint('<em>진한 초록(25~30초)</em>이 되면 추출 버튼을 다시 눌러 멈춰요');
    })();

    const t0 = performance.now(); let last = t0;
    await new Promise((res) => {
      const f = (now) => {
        if (stopped) { res(); return; }
        const dt = (now - last) / 1000 * SCALE; last = now; t = (now - t0) / 1000 * SCALE;
        const s = Math.floor(t);
        lcd(`${s}초`, s < 20 ? '#b8ffd2' : s <= 30 ? '#63ffa0' : s <= 40 ? '#ffe07a' : '#ff9484');
        $('#esMark').setAttribute('transform', `translate(${clamp(t, 0, 46) * 10.4} 0)`);
        needle(0.86 + Math.sin(now / 120) * 0.02);
        streams(t >= FLOW, t, now);
        if (t >= FLOW) for (let i = 0; i < 2; i++) { const c = cups.find(x => x.slot === i); if (c) setMl(c, c.ml + RATE * dt); }
        if (!cue && t >= 25) { cue = true; sfx.tap(); st.hint('<em>진한 초록</em>이에요! 지금 <em>추출 버튼</em>을 눌러 멈춰요'); }
        if (!warn && t > 40) { warn = true; sfx.no(); st.hint('40초가 넘었어요! <em>버튼을 눌러 멈춰요</em>'); }
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    });
    $('#esBtn').removeEventListener('pointerdown', stopTap);
    ctl.alive = false; ctl.aborts.forEach(a => a()); st.stopGuide(); st.clearZones();
    pump.stop(); sfx.tap(); setBtn(false); streams(false);
    anim(500, k => needle(0.86 * (1 - k)));

    const sec = Math.floor(t); const j = judge(sec);
    const placed = cups.filter(c => c.slot >= 0);
    const mls = placed.map(c => c.ml);
    const missing = placed.length < 2;
    const uneven = !missing && Math.min(...mls) < Math.max(...mls) * 2 / 3;
    rec.tries += 1;
    if (j.k !== 'fail' && !missing && !uneven) {
      rec.sec = sec; rec.judge = j; sfx.great();
      await st.toast(`<span class="big" style="background:${j.c}">${j.t}</span>${sec}초 · 약 ${Math.round(placed[0].ml)}ml`, 1900);
      $('#esTimer').style.display = 'none';
      if ($('#esDirt .es-dot')) { st.allow('brush'); await sweep({ alive: true, aborts: [] }); }
      return true;
    }
    const why = missing ? '잔 2개를 다 받치지 않았어요' : uneven ? '한 잔이 너무 적어요 (잔을 늦게 받쳤어요)' : j.why;
    rec.fails.push(missing ? '잔 안 받침' : uneven ? '두 잔 양이 달라요' : j.why);
    sfx.no();
    await st.toast(`<span class="big" style="background:#d64b3a">다시 추출해요</span>${sec}초 · ${why}<br><small>포터필터를 비우고 원두를 새로 담아요</small>`, 2600);
    $('#esTimer').style.display = 'none'; $('#esMark').removeAttribute('transform');
    for (const [i, c] of cups.entries()) { setMl(c, 0); c.slot = -1; c.p.hop(WARM[i].x, WARM[i].y, 480, 70); }
    lcd('준비 완료');
    await sleep(600);
    return false;
  }

  function placeCups(ctl) {
    const free = () => cups.filter(c => c.slot < 0);
    const zones = SLOT.map((s, i) => ({ x: s.x, y: s.y - 24, r: 44, get used() { return cups.some(c => c.slot === i); } }));
    const point = () => {
      const c = free()[0]; const i = zones.findIndex(z => !z.used);
      if (c && i >= 0) st.guide('drag', { x: c.p.x, y: c.p.y - 26 }, { x: SLOT[i].x, y: SLOT[i].y - 26 });
      const n = 2 - free().length;
      if (n < 2) st.hint(`컵 워머의 <em>잔</em>을 내려서 추출구 아래에 받쳐요 <em>(${n}/2)</em>`);
    };
    SLOT.forEach((s, i) => st.zone(`cup${i}`, s.x, s.y - 20, 26, 30));
    point();
    return Promise.all(cups.map(async (c) => {
      const box = {};
      ctl.aborts.push(() => box.abort?.());
      const i = await new Promise((res) => {
        box.abort = () => res(-1);
        st.drag(c.p, { zones, anchor: () => ({ x: c.p.x, y: c.p.y - 24 }), cancel: () => !ctl.alive }).then(res);
      });
      if (i < 0 || !ctl.alive) return;
      c.slot = i; st.zone(`cup${i}`);
      await c.p.to({ ...SLOT[i], r: 0 }, 160); sfx.clink();
      point();
    }));
  }

  function sweep(ctl) {
    return new Promise((res) => {
      const dots = () => [...st.scene.querySelectorAll('#esDirt .es-dot')];
      if (!dots().length) { res(); return; }
      st.hint('추출하는 동안 <em>붓</em>으로 그라인더 아래 <em>가루</em>를 쓸어요');
      st.zone('dirt', 1190, 596, 96, 26);
      st.guide('drag', { x: BRUSH.x, y: BRUSH.y }, { x: 1160, y: 592 });
      const el = brushP.el; let g = null; let done = false;
      const tip = () => ({ x: brushP.x + 44, y: brushP.y });
      const dn = (e) => { if (done || !ctl.alive) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } const p = st.point(e); g = { dx: p.x - brushP.x, dy: p.y - brushP.y }; sfx.pick(); };
      const mv = (e) => {
        if (!g || done) return;
        const p = st.point(e); brushP.set({ x: clamp(p.x - g.dx, 60, 1560), y: clamp(p.y - g.dy, 200, 760) });
        const tp = tip();
        for (const d of dots()) if (Math.hypot(+d.getAttribute('cx') - tp.x, +d.getAttribute('cy') - tp.y) < 46) d.remove();
        if (!dots().length) { done = true; fin(); }
      };
      const up = () => { if (!g || done) return; g = null; brushP.to({ ...BRUSH, r: 0 }, 360, ease.back); };
      const off = () => { el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      ctl.aborts.push(() => { if (!done) { done = true; off(); brushP.to({ ...BRUSH, r: 0 }, 300); res(); } });
      async function fin() { off(); st.zone('dirt'); st.stopGuide(); st.sparkle(1190, 596); sfx.ok(); st.floatText(1190, 560, '깨끗!'); await brushP.to({ ...BRUSH, r: 0 }, 380, ease.io); res(); }
      el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  }

  function streams(on, t = 0, now = 0) {
    for (const i of [0, 1]) {
      const e = $(`#esS${i}`);
      if (!on) { e.setAttribute('d', ''); continue; }
      const sx = PF.x + (i ? SPOUT_X : -SPOUT_X); const sy = PF.y + SPOUT_Y;
      const c = cups.find(x => x.slot === i);
      const ty = c ? SLOT[i].y + mlY(c.ml) : 520;
      const w = Math.sin(now / 110 + i) * 1.2;
      e.setAttribute('d', `M${sx} ${sy}C${sx + w} ${lerp(sy, ty, 0.4)} ${sx - w} ${lerp(sy, ty, 0.7)} ${sx} ${ty}`);
      e.setAttribute('stroke', t < FLOW + 8 ? '#2a140c' : '#8a5530');
      e.setAttribute('stroke-width', t < FLOW + 2 ? 3 : 4.5);
    }
  }
}
