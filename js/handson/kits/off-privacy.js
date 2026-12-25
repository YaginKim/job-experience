// 개인정보 서류 처리: 대답 고르기(관리자 선택지) → 책상 위 서류 5장을 살펴보고 알맞은 곳에 넣기
// (다 쓴 개인정보 → 파쇄기, '보관' 도장이 있는 개인정보 → 잠금 캐비닛, 개인정보 없는 종이 → 이면지함;
//  게시판·쓰레기통이나 맞지 않는 곳은 실수) → 잠금 캐비닛 잠그기.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, ask, say, shuffle, score } from './common.js';
import { office, desk, paperSvg, INK } from './office.js';

const STEPS = ['대답 고르기', '서류마다 개인정보가 있는지 살펴보기', '알맞은 곳에 넣기', '잠금 캐비닛 잠그기'];
const DOCS = [
  { k: 'list', title: '학생 연락처 명단', lines: ['1. 김하늘 010-24…', '2. 박서준 010-31…', '3. 이도윤 010-57…'], tag: '개인정보', go: 'shred' },
  { k: 'health', title: '건강 조사표', lines: ['이름: 최유나', '알레르기: 우유', '보호자 연락처…'], tag: '개인정보', go: 'shred' },
  { k: 'counsel', title: '학부모 상담 기록', lines: ['2학년 3반', '상담 내용…', ''], tag: '개인정보', keep: true, go: 'lock' },
  { k: 'meeting', title: '교직원 회의 안내', lines: ['오후 3시', '장소: 도서관'], go: 'reuse' },
  { k: 'menu', title: '급식 메뉴 초안', lines: ['월: 카레라이스', '화: 비빔밥'], go: 'reuse' },
];
const DEST = [
  { k: 'shred', name: '파쇄기', x: 660, y: 630 },
  { k: 'lock', name: '잠금 캐비닛', x: 930, y: 600 },
  { k: 'reuse', name: '이면지함', x: 1190, y: 660 },
  { k: 'trash', name: '쓰레기통', x: 1420, y: 680 },
  { k: 'board', name: '게시판', x: 330, y: 520 },
];
const ROW_Y = 380;

function why(doc, to) {
  if (to === 'board') return doc.tag ? '게시판은 모두가 보는 곳이에요. <b>개인정보</b>를 붙이면 안 돼요' : '게시판은 <b>공지</b>를 붙이는 곳이에요. 다 쓴 종이는 이면지함으로!';
  if (doc.go === 'reuse') return to === 'trash' ? '개인정보가 없는 종이는 <b>이면지</b>로 다시 써요' : '개인정보가 없는 종이예요. <b>이면지함</b>에 넣어 다시 써요';
  if (doc.keep) return to === 'shred' ? '<b>보관</b> 도장이 있어요. 아직 버리면 안 되는 서류예요' : '보관해야 하는 개인정보는 <b>잠금 캐비닛</b>에 넣어요';
  return to === 'lock' ? '다 쓴 개인정보는 <b>파쇄기</b>로 잘게 잘라 없애요' : '<b>개인정보</b>가 있어요! 누가 주워 볼 수 있어요. <b>파쇄기</b>로!';
}

export async function run(task) {
  const st = openStage({ title: `🔒 ${task.name}`, sheet: '개인정보 서류 처리 순서', steps: STEPS });
  const docs = shuffle(DOCS);
  const xs = docs.map((_, i) => 640 + i * 180);
  st.scene.innerHTML = `
    ${office()}
    ${desk(560, 1580, 700)}
    <g transform="translate(330 520)"><rect x="-150" y="-130" width="300" height="250" rx="8" fill="#b58a55" ${OUT}/><rect x="-136" y="-116" width="272" height="222" fill="#e8d4b0"/>
      <rect x="-110" y="-96" width="100" height="70" fill="#fff" stroke="#c9ced3" stroke-width="2" transform="rotate(-3)"/><rect x="10" y="-80" width="96" height="76" fill="#fff38a" stroke="#c9ced3" stroke-width="2" transform="rotate(4)"/>
      <text y="96" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}">게시판</text></g>
    <g transform="translate(${DEST[0].x} ${DEST[0].y})"><rect x="-80" y="-60" width="160" height="130" rx="10" fill="#3b4a57" ${OUT}/><rect x="-60" y="-70" width="120" height="16" rx="5" fill="#111"/>
      <g id="opyStrips"></g><text y="20" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">파쇄기</text></g>
    <g transform="translate(${DEST[1].x} ${DEST[1].y})"><rect x="-90" y="-120" width="180" height="220" rx="8" fill="#8e9ba6" ${OUT}/><rect x="-74" y="-104" width="148" height="80" rx="5" fill="#c9d1d8" ${OUT}/><rect x="-74" y="-12" width="148" height="80" rx="5" fill="#c9d1d8" ${OUT}/>
      <rect x="-26" y="-90" width="52" height="12" rx="6" fill="#5f6d78"/><text y="94" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}">잠금 캐비닛</text>
      <g id="opyLock" transform="translate(56 30)"><rect x="-44" y="-56" width="88" height="100" fill="#fff" opacity=".01"/><rect x="-22" y="-8" width="44" height="36" rx="6" fill="#d9a33b" ${OUT}/><path id="opyShackle" d="M-12 -8V-24Q-12 -38 0 -38Q12 -38 12 -24V-14" fill="none" stroke="#5f6d78" stroke-width="7"/></g></g>
    <g transform="translate(${DEST[2].x} ${DEST[2].y})"><path d="M-90 -50H90L82 40H-82Z" fill="#7cc4a0" ${OUT}/><text y="10" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">이면지함</text><g id="opyReuse"></g></g>
    <g transform="translate(${DEST[3].x} ${DEST[3].y})"><path d="M-55 -70H55L46 40H-46Z" fill="#5f7080" ${OUT}/><rect x="-62" y="-84" width="124" height="18" rx="6" fill="#3b4a57" ${OUT}/><text y="-10" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">쓰레기통</text></g>
    <rect x="540" y="${ROW_Y + 88}" width="920" height="16" rx="5" fill="#a3773f" ${OUT}/>
    <g id="opyDocs"></g>`;
  const $ = s => st.scene.querySelector(s);
  const pieces = docs.map((d, i) => {
    $('#opyDocs').insertAdjacentHTML('beforeend', paperSvg(`opy-${d.k}`, { w: 160, h: 200, title: d.title, lines: d.lines, tag: d.tag }));
    const el = $(`#opy-${d.k}`);
    if (d.keep) el.insertAdjacentHTML('beforeend', '<g transform="translate(40 62) rotate(-12)"><rect x="-38" y="-18" width="76" height="34" rx="6" fill="none" stroke="#2f6aa5" stroke-width="4"/><text y="7" text-anchor="middle" font-size="17" font-weight="900" fill="#2f6aa5">보관</text></g>');
    return new Piece(el, xs[i], ROW_Y).set({ s: 0.85 });
  });

  // ---------------------------------------------------------------- 1) 대답
  st.step(0); st.allow();
  st.hint('다 쓴 서류에 <em>개인정보</em>가 있어요. 어떻게 할까요?');
  await ask(st, task.choice, { who: '상황' });
  await sleep(300); say(st, '');

  // ---------------------------------------------------------------- 2~3) 분류
  st.step(1); st.allow('doc');
  pieces.forEach(p => p.el.setAttribute('data-obj', 'doc'));
  st.hint('<em>개인정보 표</em>와 <em>보관 도장</em>을 살펴보고 알맞은 곳에 넣어요');
  const zones = DEST.map(d => ({ x: d.x, y: d.y - 20, r: d.k === 'board' ? 150 : 110 }));
  let reused = 0;
  await Promise.all(pieces.map(async (p, i) => {
    const d = docs[i];
    for (;;) {
      const z = await st.drag(p, { zones, right: DEST.findIndex(q => q.k === d.go) });
      st.step(2);
      const to = DEST[z].k;
      if (to === d.go) break;
      st.addMistake(); sfx.no();
      st.toast(`<span class="hs-warn">${why(d, to)}</span>`, 2200);
      await p.to({ x: xs[i], y: ROW_Y, s: 0.85, r: 0 }, 300, ease.back);
    }
    p.el.removeAttribute('data-obj');
    const dst = DEST.find(x => x.k === d.go);
    if (d.go === 'shred') {
      await p.to({ x: dst.x, y: dst.y - 110, s: 0.6, r: 0 }, 160);
      sfx.grind(450);
      for (let k = 0; k <= 10; k++) { p.set({ y: dst.y - 110 + k * 8 }); p.el.setAttribute('opacity', (1 - k / 10).toFixed(2)); await sleep(40); }
      p.el.remove();
      $('#opyStrips').insertAdjacentHTML('beforeend', Array.from({ length: 6 }, (_, k) => `<path d="M${-40 + k * 16} 66v${18 + (k % 3) * 8}" stroke="#fff" stroke-width="5"/>`).join(''));
    } else if (d.go === 'lock') {
      await p.to({ x: dst.x, y: dst.y + 20, s: 0.3 }, 200); p.el.remove(); sfx.thud();
    } else {
      reused += 1;
      await p.to({ x: dst.x, y: dst.y - 30, s: 0.4 }, 200); p.el.remove(); sfx.snap();
      $('#opyReuse').insertAdjacentHTML('beforeend', `<rect x="${-60 + reused * 10}" y="${-66 + reused * 4}" width="96" height="20" fill="#fff" stroke="#9aa3ab" stroke-width="2"/>`);
    }
  }));

  // ---------------------------------------------------------------- 4) 잠그기
  st.step(3); st.allow('lock');
  const lock = $('#opyLock'); lock.setAttribute('data-obj', 'lock');
  st.hint('보관 서류를 넣었어요. <em>자물쇠</em>를 눌러 캐비닛을 잠가요');
  st.guide('tap', { x: DEST[1].x + 56, y: DEST[1].y + 30 });
  await st.tap(lock); st.stopGuide();
  lock.removeAttribute('data-obj');
  $('#opyShackle').setAttribute('d', 'M-12 -8V-20Q-12 -34 0 -34Q12 -34 12 -20V-8');
  sfx.clink(); sfx.great(); st.floatText(DEST[1].x, DEST[1].y - 150, '잠금 완료!');
  await sleep(1000);

  await st.result({
    head: '개인정보 서류 처리 끝! 🔒',
    rows: [['파쇄', '학생 연락처 명단, 건강 조사표'], ['잠금 캐비닛', '학부모 상담 기록 (보관)'], ['이면지', '회의 안내, 메뉴 초안'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
