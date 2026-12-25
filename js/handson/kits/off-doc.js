// 컴퓨터로 문서 작성 (사무보조원): 메모를 보고 안내문의 빈칸 4곳에 알맞은 말을 골라 넣고(글자가 한 자씩 쳐져요),
// 빨간 밑줄이 그어진 틀린 말을 고친 다음, 저장하고 인쇄해요.
import { openStage, sfx, sleep, anim, ease } from '../stage.js';
import { OUT, shuffle, score } from './common.js';
import { office, desk, INK } from './office.js';

const STEPS = ['메모 보고 빈칸 채우기', '틀린 글자 고치기', '저장하기', '인쇄하기'];
const BLANKS = [
  { k: '제목', a: '학부모 상담 주간', wrong: ['학부모 체육 대회', '학생 상담 주간'] },
  { k: '날짜', a: '10월 14일 ~ 18일', wrong: ['10월 18일 ~ 14일', '11월 14일 ~ 18일'] },
  { k: '장소', a: '각 반 교실', wrong: ['학교 강당', '각 반 급식실'] },
  { k: '신청', a: '행정실 전화 200번', wrong: ['행정실 전화 220번', '도서관 전화 200번'] },
];
const DX = 640; const DY = 96; const ROW = i => DY + 142 + i * 62;

export async function run(task) {
  const st = openStage({ title: `💻 ${task.name}`, sheet: '문서 작성 순서', steps: STEPS });
  st.scene.innerHTML = `
    ${office()}${desk(330, 1540, 700)}
    <rect x="520" y="36" width="920" height="586" rx="22" fill="#2f3a44" ${OUT}/><rect x="544" y="58" width="872" height="540" fill="#dfe6ec"/><rect x="920" y="622" width="120" height="50" fill="#4a5661"/><rect x="820" y="668" width="320" height="32" rx="10" fill="#2f3a44" ${OUT}/>
    <rect x="544" y="58" width="872" height="34" fill="#2d6cb5"/><text x="562" y="82" font-size="19" font-weight="900" fill="#fff">가정통신문 - 문서 프로그램</text>
    <g id="odSave" data-obj="save"><rect x="1140" y="100" width="124" height="52" rx="10" fill="#fff" ${OUT}/><text x="1202" y="134" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}">💾 저장</text></g>
    <g id="odPrint" data-obj="print"><rect x="1276" y="100" width="124" height="52" rx="10" fill="#fff" ${OUT}/><text x="1338" y="134" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}">🖨 인쇄</text></g>
    <g id="odDoc"><rect x="${DX - 60}" y="${DY + 6}" width="530" height="484" fill="#fff" stroke="#9aa7b2" stroke-width="3"/><text x="${DX + 205}" y="${DY + 66}" text-anchor="middle" font-size="34" font-weight="900" fill="${INK}">가 정 통 신 문</text><path d="M${DX - 30} ${DY + 88}H${DX + 440}" stroke="${INK}" stroke-width="3"/>
      ${BLANKS.map((b, i) => `<text x="${DX - 30}" y="${ROW(i) + 8}" font-size="25" font-weight="900" fill="${INK}">${b.k}</text><rect id="odB${i}" x="${DX + 40}" y="${ROW(i) - 26}" width="396" height="48" rx="6" fill="#f3f6f9" stroke="#9fb0bf" stroke-width="3" stroke-dasharray="8 6"/><text id="odT${i}" x="${DX + 56}" y="${ROW(i) + 8}" font-size="25" font-weight="800" fill="#1d4f8f"></text>`).join('')}
      <text x="${DX - 30}" y="${ROW(4) + 14}" font-size="22" font-weight="700" fill="${INK}">학부모님의 많은 참여를 바랍니다.</text><g id="odWrong" data-obj="wrong"><rect x="${DX - 40}" y="${ROW(4) + 28}" width="470" height="56" fill="#fff" opacity=".01"/><text x="${DX - 30}" y="${ROW(4) + 62}" font-size="22" font-weight="700" fill="${INK}">궁금한 점은 <tspan id="odW" font-weight="900">문이</tspan>해 주세요.</text><path id="odWave" d="M${DX + 98} ${ROW(4) + 71}q6 -8 12 0t12 0t12 0t12 0" stroke="#e2463a" stroke-width="4" fill="none"/></g></g>
    <g transform="translate(262 452)"><path d="M-190 -190H190V190L150 226H-190Z" fill="#ffe98a" ${OUT}/><text y="-140" text-anchor="middle" font-size="28" font-weight="900" fill="${INK}">📌 부탁 메모</text>${BLANKS.map((b, i) => `<text x="-164" y="${-78 + i * 72}" font-size="20" font-weight="800" fill="#8a6a1c">${b.k}</text><text x="-164" y="${-48 + i * 72}" font-size="26" font-weight="900" fill="${INK}">${b.a}</text>`).join('')}</g>
    <g id="odPaper" style="display:none"><rect x="-90" y="-120" width="180" height="240" fill="#fff" ${OUT}/><text y="-76" text-anchor="middle" font-size="20" font-weight="900" fill="${INK}">가정통신문</text>${[0, 1, 2, 3, 4].map(i => `<path d="M-66 ${-40 + i * 30}H${60 - (i % 2) * 24}" stroke="#9fb0bf" stroke-width="7" stroke-linecap="round"/>`).join('')}</g>
    <rect x="1300" y="560" width="230" height="140" rx="14" fill="#dfe3e8" ${OUT}/><rect x="1326" y="590" width="178" height="16" rx="6" fill="#4a5661"/><text x="1415" y="668" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}">프린터</text><g id="odTiles"></g>`;
  const $ = s => st.scene.querySelector(s); const tiles = $('#odTiles');
  /** Three word cards beside the page on the screen; resolves when the right one is pressed. */
  const pick = (list, right, why) => new Promise((ok) => {
    const words = shuffle(list); tiles.innerHTML = words.map((w, i) => `<g data-obj="word" data-w="${w}" style="cursor:pointer"><rect x="1118" y="${206 + i * 104}" width="288" height="84" rx="16" fill="#fff" ${OUT}/><text x="1262" y="${257 + i * 104}" text-anchor="middle" font-size="${w.length > 11 ? 25 : 28}" font-weight="900" fill="${INK}">${w}</text></g>`).join('');
    st.allow('word'); st.help(() => { const g = [...tiles.children].find(q => q.dataset.w === right); return g ? { kind: 'tap', a: g, slow: true } : null; }); [...tiles.children].forEach(g => g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.dataset.w === right) { sfx.tap(); tiles.innerHTML = ''; ok(); } else { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${why}</span>`, 1900); } }));
  });
  const type = async (el, text) => { for (let i = 1; i <= text.length; i++) { el.textContent = text.slice(0, i); sfx.tap(); await sleep(62); } };

  st.step(0);
  for (const [i, b] of BLANKS.entries()) {
    $(`#odB${i}`).setAttribute('stroke', '#e08a1c'); $(`#odB${i}`).setAttribute('fill', '#fff6e0'); st.hint(`<em>메모</em>에서 <em>${b.k}</em>을(를) 찾아 똑같은 말을 <em>오른쪽</em>에서 골라요 <small>${i + 1} / ${BLANKS.length}</small>`);
    await pick([b.a, ...b.wrong], b.a, `메모의 <b>${b.k}</b>을(를) 한 글자씩 다시 견주어 봐요`); await type($(`#odT${i}`), b.a); $(`#odB${i}`).setAttribute('stroke', '#4c9a6a'); $(`#odB${i}`).setAttribute('fill', '#eef8f1'); sfx.ok(); await sleep(150);
  }
  st.step(1); st.hint('<em>빨간 물결선</em>은 틀린 글자예요. 바른 말로 고쳐요'); const c = { x: DX + 120, y: ROW(4) + 58 }; st.zone('w', c.x, c.y, 60, 32); await pick(['문의', '문이', '무늬'], '문의', '모르는 것을 묻는 일은 <b>문의</b>라고 써요'); await type($('#odW'), '문의'); $('#odWave').remove(); st.zone('w'); sfx.ok(); await sleep(300);
  st.step(2); st.allow('save'); st.hint('다 썼으면 꼭 <em>저장</em>해요 <small>저장하지 않으면 사라질 수 있어요</small>'); st.guide('tap', { x: 1202, y: 126 }); await st.tap($('#odSave')); st.stopGuide(); st.floatText(1202, 200, '저장했어요!'); await sleep(500);
  st.step(3); st.allow('print'); st.hint('이제 <em>인쇄</em>를 눌러요'); st.guide('tap', { x: 1338, y: 126 }); await st.tap($('#odPrint')); st.stopGuide(); const hum = sfx.grind(1100); const p = $('#odPaper'); p.style.display = ''; await anim(1100, (k) => { p.setAttribute('transform', `translate(1415 ${590 - 110 * k}) scale(${0.55 + 0.35 * k})`); }, ease.io); hum.stop(); sfx.great(); st.sparkle(1415, 470); await sleep(800);
  await st.result({ head: '문서 작성 끝! 💻', rows: [['쓴 문서', '학부모 상담 주간 안내'], ['채운 빈칸', `${BLANKS.length}곳`], ['고친 글자', '문이 → 문의'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
