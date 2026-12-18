// 북트럭 분류: 반납 바구니에서 책이 한 권씩 나오면, 청구기호 첫 숫자를 보고
// 북트럭의 같은 분류 칸(000 총류, 100 철학 …)에 놓기. 틀리면 첫 숫자를 짚어 주고 실수.
// 분류 칸은 관리자 화면의 '순서 단계'(예: "800 문학")를 그대로 써요.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, shuffle, score } from './common.js';
import { room, spineSvg, callOf, BOOK_COLORS } from './library.js';

const FALLBACK = ['000 총류', '100 철학', '300 사회과학', '500 기술과학', '800 문학'];
const POOL = {
  0: ['어린이 백과사전', '신문 읽는 법', '도서관 이야기'], 1: ['생각하는 철학', '마음 이야기', '나를 아는 법'],
  2: ['세계의 종교', '신화 이야기'], 3: ['경제 첫걸음', '우리 사회 규칙', '세계의 직업'],
  4: ['재미있는 수학', '별자리 여행', '식물의 세계'], 5: ['로봇 만들기', '집에서 하는 요리', '우리 몸의 비밀'],
  6: ['그림 그리기', '축구 교실', '음악 이야기'], 7: ['한글 맞춤법', '영어 첫걸음'],
  8: ['어린 왕자', '동시 모음', '옛날 이야기'], 9: ['한국사 이야기', '세계 여행', '지도 읽기'],
};
export const STEPS = ['책의 청구기호 첫 숫자 보기', '북트럭의 같은 분류 칸에 놓기'];
const BASKET = { x: 330, y: 760 };
const SHOW = { x: 330, y: 560 };
const CART_Y = 700;

export async function run(task) {
  const lines = (task.sequence?.steps?.length >= 2 ? task.sequence.steps : FALLBACK).slice(0, 6);
  const cats = lines.map(s => { const c = callOf(s); return { label: c.title, num: c.num, d: Number((c.num || '0')[0]) }; });
  const k = cats.length;
  const colW = Math.min(180, 960 / k);
  const cx0 = 1060 - (k * colW) / 2;
  const colX = i => cx0 + i * colW + colW / 2;
  const total = Math.max(6, Math.min(8, k + 3));
  const picks = shuffle(Array.from({ length: total }, (_, i) => i % k));
  const used = {};
  const books = picks.map((ci, i) => {
    const d = cats[ci].d; const pool = POOL[d] || ['책'];
    used[d] = (used[d] || 0) + 1;
    const num = String(d * 100 + 10 + Math.floor(Math.random() * 89)).padStart(3, '0');
    return { ci, num, title: pool[(used[d] - 1) % pool.length], color: BOOK_COLORS[i % BOOK_COLORS.length] };
  });
  const st = openStage({ title: `🛒 ${task.name}`, sheet: '북트럭 분류 순서', steps: STEPS });
  st.scene.innerHTML = `
    ${room()}
    <g id="lcCart">
      <rect x="${cx0 - 20}" y="${CART_Y - 330}" width="${k * colW + 40}" height="18" rx="6" fill="#5f7080" ${OUT}/>
      <rect x="${cx0 - 20}" y="${CART_Y}" width="${k * colW + 40}" height="20" rx="6" fill="#5f7080" ${OUT}/>
      ${cats.map((c, i) => `<path d="M${cx0 + i * colW} ${CART_Y - 312}V${CART_Y}" stroke="#8796a3" stroke-width="6"/>
        <rect x="${colX(i) - colW / 2 + 8}" y="${CART_Y - 300}" width="${colW - 16}" height="54" rx="8" fill="#fff" ${OUT}/>
        <text x="${colX(i)}" y="${CART_Y - 276}" text-anchor="middle" font-size="22" font-weight="900" fill="#c0392b">${c.num}</text>
        <text x="${colX(i)}" y="${CART_Y - 254}" text-anchor="middle" font-size="${c.label.length > 4 ? 14 : 16}" font-weight="900" fill="#2f3a44">${c.label}</text>`).join('')}
      <path d="M${cx0 + k * colW} ${CART_Y - 312}V${CART_Y}" stroke="#8796a3" stroke-width="6"/>
      <circle cx="${cx0 + 10}" cy="${CART_Y + 42}" r="18" fill="#2f3a44"/><circle cx="${cx0 + k * colW - 10}" cy="${CART_Y + 42}" r="18" fill="#2f3a44"/>
    </g>
    <g id="lcBasket" transform="translate(${BASKET.x} ${BASKET.y})"><path d="M-110 -120H110L94 0H-94Z" fill="#c9a06a" ${OUT}/>
      <path d="M-100 -90H100M-96 -60H96M-92 -30H92" stroke="#8a6238" stroke-width="4"/>
      <rect x="-80" y="-104" width="160" height="34" rx="8" fill="#fff"/><text y="-80" text-anchor="middle" font-size="18" font-weight="900" fill="#2f3a44">반납된 책</text>
      <text id="lcLeft" y="-38" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">${total}권</text></g>
    <g id="lcBooks"></g>`;
  const $ = s => st.scene.querySelector(s);
  const layer = $('#lcBooks');
  const fill = cats.map(() => 0);

  for (let i = 0; i < books.length; i++) {
    const b = books[i];
    layer.insertAdjacentHTML('beforeend', spineSvg(`lcB${i}`, { w: 62, h: 220, color: b.color, label: b.num, title: b.title }));
    const p = new Piece(layer.lastElementChild, BASKET.x, BASKET.y - 100).set({ s: 0.3 });
    await p.to({ x: SHOW.x, y: SHOW.y, s: 1 }, 320, ease.back);
    $('#lcLeft').textContent = `${books.length - i - 1}권`;

    st.step(0); st.allow('book');
    st.hint(`청구기호 <em>${b.num}</em>의 <em>첫 숫자</em>는? 같은 숫자로 시작하는 칸에 놓아요 <small>${i + 1} / ${books.length}</small>`);
    if (i === 0) st.guide('drag', { x: SHOW.x, y: SHOW.y - 110 }, { x: colX(b.ci), y: CART_Y - 120 });
    const zones = cats.map((_, c) => ({ x: colX(c), y: CART_Y - 40, r: colW / 2 + 20 }));
    for (;;) {
      const z = await st.drag(p, { zones });
      st.stopGuide(); st.step(1);
      if (z === b.ci) break;
      st.addMistake(); sfx.no();
      st.toast(`<span class="hs-warn"><b>${b.num}</b>은(는) <b>${b.num[0]}</b>(으)로 시작해요 → <b>${cats[b.ci].num} ${cats[b.ci].label}</b> 칸이에요</span>`, 2400);
      await p.to({ ...SHOW, r: 0 }, 320, ease.back);
    }
    p.el.removeAttribute('data-obj');
    const slot = fill[b.ci]++;
    const bw = Math.min(46, (colW - 24) / 3);
    await p.to({ x: colX(b.ci) - colW / 2 + 22 + slot * bw + bw / 2 - 4, y: CART_Y, s: 0.8, r: slot > 2 ? 8 : 0 }, 200, ease.out);
    sfx.snap();
  }
  sfx.great();
  st.floatText(1060, CART_Y - 360, '분류 끝! 이제 서가로 가져가요');
  await sleep(1100);

  await st.result({
    head: '북트럭 분류 끝! 🛒',
    rows: [['분류한 책', `${books.length}권`], ...cats.filter((_, c) => fill[c]).map((c, ci) => [`${c.num} ${c.label}`, `${fill[cats.indexOf(c)]}권`]), ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
