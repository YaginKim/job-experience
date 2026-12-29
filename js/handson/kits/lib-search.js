// 자료 찾기 도와드리기: 이용자 부탁에 대답 고르기(관리자 선택지) → 검색 PC에서 '공룡' 검색 →
// 결과 중 조카에게 읽어 줄 수 있고 지금 빌릴 수 있는 책 고르기 → 청구기호를 메모지에 옮겨 적기 → 메모 건네기.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, ask, say, setMood, personSvg, shuffle, score } from './common.js';
import { room } from './library.js';

export const STEPS = ['이용자에게 대답하기', '검색 PC에서 검색하기', '알맞은 책 고르기', '청구기호를 메모지에 적기', '메모를 이용자에게 드리기'];
const DESK = 620;
const MON = { x0: 580, y0: 140, w: 540, h: 340 };
const MX = MON.x0 + MON.w / 2;
const GRAN = { x: 1340, y: 660 };
const HAND = { x: 1290, y: 530 };
const MEMO = { x: 1170, y: 596 };
const WORDS = ['공룡', '요리', '우주', '자동차'];
const RESULTS = [
  { title: '티라노가 나타났어요', kind: '어린이 그림책', call: '유 808 티2', state: '대출 가능', ok: true },
  { title: '공룡 화석 연구', kind: '전문서 (어른)', call: '457.5 공27', state: '대출 가능', why: '어른이 공부하는 어려운 책이에요. 조카에게 읽어 줄 책이 아니에요' },
  { title: '공룡 대탐험', kind: '어린이 그림책', call: '유 457 공1', state: '대출 중', why: '지금 다른 사람이 빌려 가서 서가에 없어요. <b>대출 가능</b>한 책을 골라요' },
];

export async function run(task) {
  const st = openStage({ title: `🔎 ${task.name}`, sheet: '자료 찾기 순서', steps: STEPS });
  st.scene.innerHTML = `
    ${room()}
    <g transform="translate(${GRAN.x} ${GRAN.y})">${personSvg('lsGran', { shirt: '#8a6bb0', hair: '#c9c9c9' })}</g>
    <rect x="530" y="${DESK}" width="1060" height="24" rx="6" fill="#a3773f" ${OUT}/><rect x="545" y="${DESK + 24}" width="1030" height="${760 - DESK - 24}" fill="#8a6238" ${OUT}/>
    <rect x="${MON.x0 - 16}" y="${MON.y0 - 16}" width="${MON.w + 32}" height="${MON.h + 32}" rx="14" fill="#2f3a44" ${OUT}/>
    <rect x="${MX - 22}" y="${MON.y0 + MON.h + 16}" width="44" height="${DESK - MON.y0 - MON.h - 16}" fill="#2f3a44"/>
    <rect x="${MON.x0}" y="${MON.y0}" width="${MON.w}" height="${MON.h}" rx="6" fill="#f4fbff"/>
    <g id="lsScr"></g>
    <g id="lsMemo" transform="translate(${MEMO.x} ${MEMO.y})"><rect x="-62" y="-46" width="124" height="92" rx="4" fill="#fff6a8" ${OUT}/>
      <path d="M-48 -8H48M-48 16H48" stroke="#d8c860" stroke-width="2"/><text y="-20" text-anchor="middle" font-size="14" font-weight="900" fill="#8a6238">메모지</text>
      <text id="lsMemoT" y="10" text-anchor="middle" font-size="19" font-weight="900" fill="#2f3a44"></text></g>`;
  const $ = s => st.scene.querySelector(s);
  const scr = $('#lsScr');
  setMood(st, 'lsGran', 'normal');

  // ---------------------------------------------------------------- 1) 대답
  st.step(0); st.allow();
  scr.innerHTML = `<text x="${MX}" y="${MON.y0 + 170}" text-anchor="middle" font-size="32" font-weight="900" fill="#2f6aa5">📚 자료 검색</text>`;
  st.hint('이용자가 책을 찾고 있어요. 뭐라고 할까요?');
  await ask(st, task.choice, { who: '이용자' });
  say(st, '정말요? 고마워요!', '이용자');

  // ---------------------------------------------------------------- 2) 검색
  st.step(1); st.allow('word');
  const words = shuffle(WORDS);
  const cw = 118;
  scr.innerHTML = `
    <rect x="${MON.x0 + 16}" y="${MON.y0 + 18}" width="${MON.w - 150}" height="56" rx="10" fill="#fff" stroke="#2f6aa5" stroke-width="3"/>
    <text id="lsQ" x="${MON.x0 + 32}" y="${MON.y0 + 56}" font-size="28" font-weight="900" fill="#2f3a44"></text>
    <g id="lsGo"><rect x="${MON.x0 + MON.w - 120}" y="${MON.y0 + 18}" width="104" height="56" rx="10" fill="#b7c2cb"/><text x="${MON.x0 + MON.w - 68}" y="${MON.y0 + 55}" text-anchor="middle" font-size="24" font-weight="900" fill="#fff">검색</text></g>
    <text x="${MON.x0 + 18}" y="${MON.y0 + 116}" font-size="20" font-weight="800" fill="#6b7680">검색어 고르기</text>
    ${words.map((w, i) => `<g id="lsW${i}" data-obj="word" data-w="${w}"><rect x="${MON.x0 + 16 + i * (cw + 10)}" y="${MON.y0 + 134}" width="${cw}" height="62" rx="31" fill="#dff3ff" stroke="#2f6aa5" stroke-width="2"/>
      <text x="${MON.x0 + 16 + i * (cw + 10) + cw / 2}" y="${MON.y0 + 174}" text-anchor="middle" font-size="26" font-weight="900" fill="#2f6aa5">${w}</text></g>`).join('')}`;
  st.hint('이용자가 찾는 책에 맞는 <em>검색어</em>를 눌러요');
  const right = words.indexOf('공룡');
  st.guide('tap', { x: MON.x0 + 16 + right * (cw + 10) + cw / 2, y: MON.y0 + 165 });
  await new Promise((res) => {
    words.forEach((w, i) => $(`#lsW${i}`).addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (w !== '공룡') { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">이용자는 <b>${w}</b> 책이 아니라 <b>공룡</b> 책을 찾고 있어요</span>`, 2000); return; }
      res();
    }));
  });
  st.stopGuide();
  words.forEach((_, i) => $(`#lsW${i}`).removeAttribute('data-obj'));
  const q = $('#lsQ');
  for (const ch of '공룡') { q.textContent += ch; sfx.tap(); await sleep(160); }
  $('#lsGo rect').setAttribute('fill', '#2f6aa5'); $('#lsGo').setAttribute('data-obj', 'go');
  st.allow('go');
  st.hint('<em>검색</em> 버튼을 눌러요');
  st.guide('tap', { x: MON.x0 + MON.w - 68, y: MON.y0 + 46 });
  await st.tap($('#lsGo'));
  st.stopGuide(); sfx.ok(); say(st, '');

  // ---------------------------------------------------------------- 3) 결과 고르기
  st.step(2); st.allow('row');
  const rows = shuffle(RESULTS);
  const RH = 88;
  scr.innerHTML = `<text x="${MON.x0 + 16}" y="${MON.y0 + 32}" font-size="22" font-weight="900" fill="#2f6aa5">'공룡' 검색 결과 ${rows.length}건</text>
    ${rows.map((r, i) => { const y = MON.y0 + 46 + i * (RH + 6); return `<g id="lsR${i}" data-obj="row"><rect x="${MON.x0 + 10}" y="${y}" width="${MON.w - 20}" height="${RH}" rx="8" fill="#fff" stroke="#b7c2cb" stroke-width="2"/>
      <text x="${MON.x0 + 24}" y="${y + 36}" font-size="26" font-weight="900" fill="#2f3a44">${r.title}</text>
      <text x="${MON.x0 + 24}" y="${y + 70}" font-size="19" font-weight="800" fill="#6b7680">${r.kind} · ${r.call}</text>
      <rect x="${MON.x0 + MON.w - 136}" y="${y + 26}" width="116" height="36" rx="18" fill="${r.state === '대출 가능' ? '#3cb371' : '#e2463a'}"/>
      <text x="${MON.x0 + MON.w - 78}" y="${y + 51}" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">${r.state}</text></g>`; }).join('')}`;
  st.hint('<em>조카에게 읽어 줄 수 있고</em>, <em>지금 빌릴 수 있는</em> 책을 골라요');
  const okRow = rows.findIndex(r => r.ok);
  await new Promise((res) => {
    rows.forEach((r, i) => $(`#lsR${i}`).addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!r.ok) { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${r.why}</span>`, 2400); return; }
      res();
    }));
  });
  sfx.ok();
  rows.forEach((_, i) => { const g = $(`#lsR${i}`); g.removeAttribute('data-obj'); if (i !== okRow) g.setAttribute('opacity', '.35'); });
  const rowY = MON.y0 + 46 + okRow * (RH + 6);
  $(`#lsR${okRow} rect`).setAttribute('stroke', '#2f6aa5'); $(`#lsR${okRow} rect`).setAttribute('stroke-width', '4');

  // ---------------------------------------------------------------- 4) 메모
  st.step(3); st.allow('call');
  const call = RESULTS.find(r => r.ok).call;
  st.scene.insertAdjacentHTML('beforeend', `<g id="lsCall" data-obj="call"><rect x="-70" y="-20" width="140" height="40" rx="8" fill="#2f6aa5" ${OUT}/><text y="7" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">${call}</text></g>`);
  const tag = new Piece($('#lsCall'), MON.x0 + 170, rowY + RH + 22).set({ s: 0.3 });
  await tag.to({ s: 1 }, 260, ease.back);
  st.hint('이용자가 서가에서 찾을 수 있게 <em>청구기호</em>를 <em>메모지</em>에 옮겨 적어요');
  st.zone('memo', MEMO.x, MEMO.y, 70, 50);
  st.guide('drag', { x: tag.x, y: tag.y }, MEMO);
  await st.drag(tag, { zones: [{ x: MEMO.x, y: MEMO.y, r: 110 }] });
  st.stopGuide(); st.zone('memo');
  tag.el.remove();
  const mt = $('#lsMemoT');
  for (const ch of call) { mt.textContent += ch; if (ch !== ' ') sfx.tap(); await sleep(90); }
  $('#lsMemo').insertAdjacentHTML('beforeend', '<text y="36" text-anchor="middle" font-size="12" font-weight="800" fill="#6b4a26">어린이 서가</text>');
  $('#lsMemo').setAttribute('data-obj', 'memo');
  const memo = new Piece($('#lsMemo'), MEMO.x, MEMO.y);

  // ---------------------------------------------------------------- 5) 건네기
  st.step(4); st.allow('memo');
  st.hint('<em>메모</em>를 이용자에게 드려요');
  st.zone('hand', HAND.x, HAND.y, 80, 60);
  st.guide('drag', MEMO, HAND);
  await st.drag(memo, { zones: [{ x: HAND.x, y: HAND.y, r: 140 }] });
  st.stopGuide(); st.zone('hand');
  memo.el.removeAttribute('data-obj'); sfx.snap();
  await memo.to({ x: HAND.x + 20, y: HAND.y + 20, s: 0.6, r: -8 }, 200);
  setMood(st, 'lsGran', 'happy');
  say(st, '어린이 서가에서 이 번호를 찾으면 되는군요. 고마워요!', '이용자');
  sfx.great();
  await sleep(2200);
  say(st, '');

  await st.result({
    head: '자료 찾기 끝! 🔎',
    rows: [['검색어', '공룡'], ['찾아 드린 책', `「${RESULTS.find(r => r.ok).title}」`], ['청구기호', call], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
