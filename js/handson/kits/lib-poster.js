// 독서 행사 포스터 게시: 기간이 끝난 포스터를 찾아 떼기(아직 기간인 포스터를 떼면 실수) → 새 포스터를 빈자리에 대기
// → 오른쪽 손잡이를 위아래로 움직여 수평 맞추기 → 네 귀퉁이에 압정 꽂기.
import { openStage, Piece, sfx, sleep, ease, clamp } from '../stage.js';
import { OUT, shuffle, score } from './common.js';
import { room } from './library.js';

export const STEPS = ['기간이 끝난 포스터 떼기', '새 포스터를 빈자리에 대기', '포스터 수평 맞추기', '네 귀퉁이에 압정 꽂기'];
const PW = 200;
const PH = 270;
const SLOTS = [770, 1030, 1290];
const PY = 365;
const BIN = { x: 1500, y: 760 };
const NEWP = { x: 330, y: 560 };
const md = d => `${d.getMonth() + 1}월 ${d.getDate()}일`;
const day = n => new Date(Date.now() + n * 86400000);

const posterSvg = (id, { color, title, sub, until, obj = 'poster', big = '' }) => `<g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
  <rect x="${-PW / 2}" y="${-PH / 2}" width="${PW}" height="${PH}" rx="4" fill="${color}" ${OUT}/>
  <rect x="${-PW / 2 + 14}" y="${-PH / 2 + 14}" width="${PW - 28}" height="70" rx="6" fill="#fff" opacity=".92"/>
  <text y="${-PH / 2 + 46}" text-anchor="middle" font-size="22" font-weight="900" fill="#2f3a44">${title}</text>
  <text y="${-PH / 2 + 72}" text-anchor="middle" font-size="14" font-weight="800" fill="#6b7680">${sub}</text>
  <text y="${big ? 10 : 20}" text-anchor="middle" font-size="58">${big || '📖'}</text>
  <rect x="${-PW / 2 + 14}" y="${PH / 2 - 64}" width="${PW - 28}" height="48" rx="6" fill="#fff"/>
  <text y="${PH / 2 - 46}" text-anchor="middle" font-size="13" font-weight="800" fill="#6b7680">기간</text>
  <text y="${PH / 2 - 24}" text-anchor="middle" font-size="17" font-weight="900" fill="#c0392b">~ ${until}까지</text>
</g>`;

export async function run(task) {
  const st = openStage({ title: `📌 ${task.name}`, sheet: '포스터 게시 순서', steps: STEPS });
  const olds = shuffle([
    { title: '그림책 읽어 주기', sub: '매주 토요일', until: md(day(12)), old: false, color: '#f0a830', big: '🧸' },
    { title: '가을 시 낭송회', sub: '어린이 열람실', until: md(day(-5)), old: true, color: '#c8553d', big: '🍂' },
    { title: '도서관 견학', sub: '단체 신청', until: md(day(30)), old: false, color: '#4f9a5a', big: '🏫' },
  ]);
  const gap = olds.findIndex(o => o.old);
  st.scene.innerHTML = `
    ${room({ windows: false })}
    <text x="1030" y="128" text-anchor="middle" font-size="20" font-weight="900" fill="#6b4a26">오늘은 ${md(new Date())}</text>
    <rect x="620" y="150" width="820" height="430" rx="12" fill="#8a6238" ${OUT}/><rect x="636" y="166" width="788" height="398" rx="6" fill="#d9a66b"/>
    ${Array.from({ length: 40 }, (_, i) => `<circle cx="${650 + ((i * 97) % 760)}" cy="${180 + ((i * 53) % 370)}" r="2.5" fill="#b9864f"/>`).join('')}
    <text x="1030" y="606" text-anchor="middle" font-size="18" font-weight="900" fill="#2f3a44">행사 게시판</text>
    <g id="lpOld"></g>
    <g transform="translate(${BIN.x} ${BIN.y})"><path d="M-70 -130H70L60 0H-60Z" fill="#3f7fbf" ${OUT}/><text y="-62" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">종이 재활용</text></g>
    <rect x="200" y="640" width="260" height="22" rx="6" fill="#a3773f" ${OUT}/><path d="M220 662V760M440 662V760" stroke="#8a6238" stroke-width="14"/>
    <g id="lpNewWrap"></g>
    <g id="lpLevel" style="display:none"><rect x="-70" y="-16" width="140" height="32" rx="16" fill="#f0d060" ${OUT}/><rect x="-50" y="-8" width="100" height="16" rx="8" fill="#c8f0d8"/>
      <path d="M-10 -8V8M10 -8V8" stroke="#2f3a44" stroke-width="2"/><circle id="lpBubble" cx="0" cy="0" r="7" fill="#fff" stroke="#2f3a44" stroke-width="2"/></g>
    <g id="lpPins"></g>`;
  const $ = s => st.scene.querySelector(s);
  const pieces = olds.map((o, i) => {
    $('#lpOld').insertAdjacentHTML('beforeend', posterSvg(`lpO${i}`, o));
    return new Piece($('#lpOld').lastElementChild, SLOTS[i], PY);
  });

  // ---------------------------------------------------------------- 1) 지난 포스터 떼기
  st.step(0); st.allow('poster');
  st.hint(`오늘은 <em>${md(new Date())}</em>이에요. <em>기간이 끝난 포스터</em>를 떼어 <em>종이 재활용</em>에 넣어요`);
  let removed = false;
  const binZone = [{ x: BIN.x, y: BIN.y - 80, r: 150 }];
  pieces.forEach(async (p, i) => {
    if (olds[i].old) return;
    for (;;) {
      await st.drag(p, { zones: binZone, cancel: () => removed });
      if (removed) return;
      st.addMistake(); sfx.no();
      st.toast(`<span class="hs-warn">이 포스터는 <b>${olds[i].until}까지</b>라서 아직 행사 기간이에요. 떼면 안 돼요!</span>`, 2400);
      await p.to({ x: SLOTS[i], y: PY, r: 0, s: 1 }, 320, ease.back);
    }
  });
  await st.drag(pieces[gap], { zones: binZone });
  removed = true;
  pieces.forEach((p, i) => { if (i !== gap) p.el.removeAttribute('data-obj'); });
  const op = pieces[gap];
  op.el.removeAttribute('data-obj');
  await op.to({ x: BIN.x, y: BIN.y - 100, s: 0.3, r: 20 }, 220); sfx.snap();
  await op.to({ y: BIN.y - 40, s: 0.05 }, 160); op.el.remove();

  // ---------------------------------------------------------------- 2) 새 포스터 대기
  st.step(1); st.allow('newp');
  $('#lpNewWrap').innerHTML = posterSvg('lpNew', { title: '겨울 독서 축제', sub: '책 읽고 도장 받기', until: md(day(40)), color: '#2f6aa5', obj: 'newp', big: '⛄' });
  const np = new Piece($('#lpNew'), NEWP.x, NEWP.y).set({ s: 0.55, r: -4 });
  const tilt = (Math.random() < 0.5 ? -1 : 1) * (7 + Math.random() * 4);
  st.hint('새 <em>독서 행사 포스터</em>를 게시판의 <em>빈자리</em>에 대요');
  st.zone('gap', SLOTS[gap], PY, PW / 2, PH / 2);
  st.guide('drag', NEWP, { x: SLOTS[gap], y: PY });
  await st.drag(np, { zones: [{ x: SLOTS[gap], y: PY, r: 140 }] });
  st.stopGuide(); st.zone('gap');
  np.el.removeAttribute('data-obj');
  await np.to({ x: SLOTS[gap], y: PY, s: 1, r: tilt }, 240, ease.out); sfx.snap();

  // ---------------------------------------------------------------- 3) 수평 맞추기
  st.step(2); st.allow('handle');
  const cx = SLOTS[gap]; const cy = PY;
  const lvl = new Piece($('#lpLevel'), cx, cy - PH / 2 - 40); lvl.el.style.display = '';
  const bubble = $('#lpBubble');
  const handle = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  handle.setAttribute('data-obj', 'handle');
  handle.innerHTML = `<circle r="40" fill="#fff" opacity=".01"/><circle r="22" fill="#fff" ${OUT}/><path d="M0 -12V12M-6 -6L0 -12L6 -6M-6 6L0 12L6 6" stroke="#2f6aa5" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  st.scene.appendChild(handle);
  const hp = new Piece(handle, 0, 0);
  const sync = () => {
    const a = (np.r * Math.PI) / 180;
    hp.set({ x: cx + Math.cos(a) * (PW / 2 + 34), y: cy + Math.sin(a) * (PW / 2 + 34) });
    const ok = Math.abs(np.r) < 1.5;
    bubble.setAttribute('cx', clamp(np.r * 4, -42, 42).toFixed(1));
    bubble.setAttribute('fill', ok ? '#3cb371' : '#fff');
  };
  sync();
  st.hint('포스터가 기울었어요. 오른쪽 <em>손잡이</em>를 위아래로 움직여 <em>수평계 공기 방울</em>이 가운데 오게 해요');
  st.guide('drag', { x: hp.x, y: hp.y }, { x: hp.x, y: cy });
  await new Promise((res) => {
    let g = false;
    const dn = (e) => { e.preventDefault(); try { handle.setPointerCapture(e.pointerId); } catch { /* ok */ } g = true; sfx.pick(); st.stopGuide(); };
    const mv = (e) => {
      if (!g) return;
      const p = st.point(e);
      np.set({ r: clamp((Math.atan2(p.y - cy, Math.max(40, p.x - cx)) * 180) / Math.PI, -20, 20) });
      sync();
    };
    const up = () => {
      if (!g) return; g = false;
      if (Math.abs(np.r) < 1.5) {
        handle.removeEventListener('pointerdown', dn); handle.removeEventListener('pointermove', mv);
        handle.removeEventListener('pointerup', up); handle.removeEventListener('pointercancel', up);
        res();
      } else st.toast('<span class="hs-warn">아직 기울었어요. 공기 방울이 <b>가운데 초록색</b>이 될 때 손을 떼요</span>', 1600);
    };
    handle.addEventListener('pointerdown', dn); handle.addEventListener('pointermove', mv);
    handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
  });
  np.set({ r: 0 }); sync(); sfx.ok();
  handle.remove();
  await sleep(300); lvl.el.style.display = 'none';

  // ---------------------------------------------------------------- 4) 압정
  st.step(3); st.allow('pin');
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => ({ x: cx + sx * (PW / 2 - 14), y: cy + sy * (PH / 2 - 14) }));
  const pins = $('#lpPins');
  pins.innerHTML = corners.map((c, i) => `<g id="lpPin${i}" data-obj="pin" transform="translate(${c.x} ${c.y})"><circle r="34" fill="#fff" opacity=".01"/><circle r="15" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="6 5"/></g>`).join('');
  st.hint('포스터 <em>네 귀퉁이</em>를 눌러 <em>압정</em>을 꽂아요');
  st.guide('tap', corners[0]);
  await Promise.all(corners.map(async (c, i) => {
    const el = $(`#lpPin${i}`);
    await st.tap(el);
    st.stopGuide();
    el.removeAttribute('data-obj');
    el.innerHTML = '<circle r="13" fill="#e2463a" stroke="#4a3b33" stroke-width="3"/><circle cx="-4" cy="-4" r="4" fill="#fff" opacity=".7"/>';
    sfx.clink();
  }));
  sfx.great();
  st.sparkle?.(cx, cy);
  st.floatText(cx, cy - PH / 2 - 30, '반듯하게 붙였어요!');
  await sleep(1000);

  await st.result({
    head: '포스터 게시 끝! 📌',
    rows: [['뗀 포스터', `「${olds[gap].title}」 (${olds[gap].until}까지)`], ['붙인 포스터', '「겨울 독서 축제」'], ['수평 · 압정', '반듯하게, 4개'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
