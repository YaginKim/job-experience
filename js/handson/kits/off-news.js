// 신문과 우편물 정리 (사무보조원): 달력을 보고 오늘 신문은 신문대에, 지난 신문은 재활용함에, 우편물은 우편물함에 두어요.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, score, shuffle } from './common.js';
import { office, desk, INK } from './office.js';

const STEPS = ['달력에서 오늘 날짜 보기', '신문과 우편물 제자리에 두기', '책상이 비었는지 확인하기'];
const HOME = { x: 330, y: 566 }; const PLACES = [['신문대', { x: 830, y: 400 }], ['우편물함', { x: 1120, y: 400 }], ['재활용함', { x: 1400, y: 440 }]];
const ITEMS = [{ k: 0, t: '새벽일보', d: '10월 14일' }, { k: 0, t: '우리신문', d: '10월 14일' }, { k: 2, t: '새벽일보', d: '10월 13일' }, { k: 2, t: '우리신문', d: '10월 7일' }, { k: 1, t: '행정실장님께' }, { k: 1, t: '교무실 앞' }, { k: 1, t: '보건 선생님께' }];
const WHY = [['오늘 신문은 여러 사람이 읽게 <b>신문대</b>에 걸어요', '우편물은 <b>우편물함</b>에 넣어요', '날짜가 지난 신문이에요. <b>재활용함</b>에 넣어요'], ''];

const itemSvg = m => (m.k === 1 ? `<rect x="-120" y="-80" width="240" height="160" fill="#fff" opacity=".01"/><rect x="-108" y="-66" width="216" height="132" rx="6" fill="#fbf6ea" ${OUT}/><path d="M-108 -66L0 8L108 -66" fill="none" stroke="#c9b48a" stroke-width="4"/><rect x="66" y="-56" width="32" height="38" fill="#e2463a"/><text y="46" text-anchor="middle" font-size="24" font-weight="900" fill="${INK}">${m.t}</text>`
  : `<rect x="-130" y="-100" width="260" height="200" fill="#fff" opacity=".01"/><path d="M-118 -84H110L118 -76V88H-118Z" fill="#f1eee4" ${OUT}/><text y="-40" text-anchor="middle" font-size="34" font-weight="900" fill="${INK}">${m.t}</text><path d="M-104 -24H104" stroke="${INK}" stroke-width="3"/><text y="6" text-anchor="middle" font-size="25" font-weight="900" fill="#c0392b">${m.d}</text>${[0, 1, 2].map(i => `<path d="M-100 ${28 + i * 18}H-8M8 ${28 + i * 18}H100" stroke="#b6b1a2" stroke-width="7"/>`).join('')}`);

export async function run(task) {
  const st = openStage({ title: `📰 ${task.name}`, sheet: '신문·우편물 정리 순서', steps: STEPS }); const list = shuffle(ITEMS);
  st.scene.innerHTML = `
    ${office()}${desk(130, 560, 640)}
    <g id="onCal" data-obj="cal" transform="translate(0 46)"><rect x="196" y="170" width="260" height="220" rx="12" fill="#fff" ${OUT}/><rect x="196" y="170" width="260" height="54" rx="12" fill="#c0392b"/><text x="326" y="208" text-anchor="middle" font-size="28" font-weight="900" fill="#fff">오늘</text><text x="326" y="296" text-anchor="middle" font-size="44" font-weight="900" fill="${INK}">10월 14일</text><text x="326" y="356" text-anchor="middle" font-size="26" font-weight="800" fill="#5f6b75">월요일</text></g>
    <g><path d="M720 640L752 250H908L940 640" fill="none" stroke="#6b4a2c" stroke-width="16"/>${[300, 390, 480].map(y => `<path d="M742 ${y}H918" stroke="#a3773f" stroke-width="13" stroke-linecap="round"/>`).join('')}<rect x="760" y="196" width="140" height="44" rx="8" fill="#fff" ${OUT}/><text x="830" y="227" text-anchor="middle" font-size="24" font-weight="900" fill="${INK}">신문대</text></g>
    <g><rect x="1010" y="250" width="220" height="330" rx="8" fill="#8a6238" ${OUT}/>${[0, 1, 2].map(i => `<rect x="1026" y="${268 + i * 102}" width="188" height="88" fill="#5a4030" ${OUT}/>`).join('')}<rect x="1046" y="196" width="148" height="44" rx="8" fill="#fff" ${OUT}/><text x="1120" y="227" text-anchor="middle" font-size="24" font-weight="900" fill="${INK}">우편물함</text></g>
    <g><path d="M1310 380H1490L1470 640H1330Z" fill="#3f8f63" ${OUT}/><rect x="1300" y="360" width="200" height="28" rx="8" fill="#2f6f4c" ${OUT}/><text x="1400" y="500" text-anchor="middle" font-size="54">♻️</text><text x="1400" y="560" text-anchor="middle" font-size="24" font-weight="900" fill="#fff">재활용함</text></g>
    <g id="onIn"></g><g id="onItem"></g>`;
  const $ = s => st.scene.querySelector(s); st.step(0); st.allow('cal'); st.hint('먼저 <em>달력</em>을 눌러 <em>오늘 날짜</em>를 확인해요'); st.guide('tap', { x: 326, y: 320 }); await st.tap($('#onCal')); st.stopGuide(); st.floatText(620, 250, '오늘은 10월 14일!'); await sleep(500);
  st.step(1); const n = [0, 0, 0]; const zones = PLACES.map(([, p], i) => ({ ...p, r: i === 2 ? 150 : 145 }));
  for (const [i, m] of list.entries()) {
    $('#onItem').innerHTML = `<g id="onP" data-obj="item">${itemSvg(m)}</g>`; const p = new Piece($('#onP'), HOME.x, HOME.y); st.allow('item'); st.hint(m.k === 1 ? `<em>우편물</em>은 어디에 둘까요? <small>${i + 1} / ${list.length}</small>` : `이 신문은 <em>${m.d}</em> 신문이에요. 어디에 둘까요? <small>오늘은 10월 14일 · ${i + 1} / ${list.length}</small>`); if (i === 0) st.guide('drag', HOME, zones[m.k]);
    for (;;) { const z = await st.drag(p, { zones, right: m.k }); st.stopGuide(); if (z === m.k) break; st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${WHY[0][m.k]}</span>`, 2000); await p.to({ ...HOME }, 300, ease.back); }
    const q = n[m.k]++; const at = m.k === 0 ? { x: 830, y: 330 + q * 96, s: 0.52 } : m.k === 1 ? { x: 1120, y: 314 + q * 102, s: 0.62 } : { x: 1380 + q * 36, y: 356 - q * 8, s: 0.5 }; $('#onP').removeAttribute('data-obj'); await p.to(at, 170); sfx.snap(); $('#onP').removeAttribute('id'); $('#onIn').appendChild($('#onItem').firstElementChild);
  }
  st.step(2); st.hint('책상이 <em>깨끗하게 비었어요</em>. 누구나 쉽게 찾아 볼 수 있어요!'); sfx.great(); st.sparkle(HOME.x, HOME.y, 9); await sleep(1300);
  await st.result({ head: '신문·우편물 정리 끝! 📰', rows: [['오늘 신문', '신문대에 2부'], ['지난 신문', '재활용함에 2부'], ['우편물', '우편물함에 3통'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
