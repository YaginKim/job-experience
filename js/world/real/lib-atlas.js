// Draws everything printed in 이음 도서관: book spines with call-number labels, picture-book covers, the index plates,
// the name on the wall, notices, screens, and the whale mural made from the painting in assets/art/whale.png.
import { LIB_ATLAS, LIB_SHEETS, SPINES, SPINE_N, STACKS } from './lib-layout.js';
import { seeded } from './geo.js';

const F = (px, w = 700) => `${w} ${px}px "Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif`;
const INK = '#21302a'; const DARK = '#24452f'; const GREEN = '#3f7d47'; const LIME = '#a8cf5a'; const PALE = '#f8f6ef'; export const WALL = '#efe8d8';
const BASE = new URL('../../../assets/art/', import.meta.url);

/** Loads the painting for the mural; resolves with whatever could be read. */
export function loadLibArt() {
  return new Promise((ok) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok({ mural: i }); i.onerror = () => ok({}); i.src = new URL('whale.png', BASE).href; });
}

const WORDS = ['나무', '바다', '별', '시간', '여행', '고래', '숲', '마음', '편지', '바람', '우주', '소년', '정원', '기억', '노래', '하루', '빛', '섬', '구름', '도시', '수학', '과학', '역사', '그림', '요리', '친구', '모험', '비밀', '탐험', '지도'];
const TAILS = ['의 노래', ' 이야기', '을 걷다', ' 탐험', '의 비밀', ' 대백과', ' 여행', '의 하루', ' 365', ' 교과서'];
const lum = (c) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };

export function drawLibAtlas(art = {}) {
  const cv = document.createElement('canvas'); [cv.width, cv.height] = LIB_ATLAS; const x = cv.getContext('2d'); const r = seeded(31);
  const on = (name, fn) => { const [a, b, w, h] = LIB_SHEETS[name]; x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.translate(a, b); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; fn(w, h); x.restore(); };
  const fill = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  const round = (c, a, b, w, h, q) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, q); x.fill(); };
  const disc = (c, a, b, q) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); };
  const text = (t, a, b, f, c, al = 'left') => { x.font = f; x.fillStyle = c; x.textAlign = al; x.fillText(t, a, b); };
  const fit = (t, a, b, px, wgt, c, max, al = 'left') => { x.font = F(px, wgt); const m = x.measureText(t).width; if (m > max) x.font = F(px * max / m, wgt); x.fillStyle = c; x.textAlign = al; x.fillText(t, a, b); };
  const leaf = (a, b, s, t, c) => { x.save(); x.translate(a, b); x.rotate(t); x.fillStyle = c; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(s * 0.55, -s * 0.45, 0, -s); x.quadraticCurveTo(-s * 0.55, -s * 0.45, 0, 0); x.fill(); x.restore(); };
  fill('#e4e2da', 0, 0, ...LIB_ATLAS);

  // ---------------------------------------------------------------- book spines: cloth or paper, a title, the call-number label near the foot
  on('spines', (w, h) => {
    for (let i = 0; i < SPINE_N; i++) {
      const a = i * 42; const c = SPINES[i]; const lite = lum(c) > 0.62; const ink = lite ? '#2a2a28' : '#f6f1e4'; fill(c, a, 0, 42, h);
      const g = x.createLinearGradient(a, 0, a + 42, 0); g.addColorStop(0, 'rgba(0,0,0,0.22)'); g.addColorStop(0.18, 'rgba(255,255,255,0.08)'); g.addColorStop(0.5, 'rgba(255,255,255,0.0)'); g.addColorStop(0.86, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.25)'); x.fillStyle = g; x.fillRect(a, 0, 42, h);
      const k = i % 4; if (k === 0) { fill(ink, a, 18, 42, 5); fill(ink, a, 300, 42, 3); } else if (k === 1) fill(lite ? '#7a2e2a' : '#e2c27a', a, 20, 42, 26); else if (k === 2) { fill(ink, a + 6, 12, 30, 2); fill(ink, a + 6, 16, 30, 2); }
      const t = WORDS[(i * 7) % WORDS.length] + TAILS[(i * 3) % TAILS.length]; x.save(); x.translate(a + 21, 54); x.rotate(Math.PI / 2); fit(t, 0, 7, 19, i % 3 ? 700 : 500, ink, 230); x.restore();
      fill(lite ? '#8a8378' : '#ece3cc', a + 12, 296, 18, 3); // the publisher's mark
      round('#fbfaf5', a + 4, 330, 34, 78, 3); const n = String(100 + ((i * 97) % 890)); text(n, a + 21, 352, F(13, 800), '#1b1b1b', 'center'); text(`${WORDS[i % WORDS.length][0]}${1 + (i % 9)}`, a + 21, 372, F(12, 700), '#1b1b1b', 'center'); fill(['#3f7d47', '#3b5f8a', '#c3462f', '#d8a63a'][i % 4], a + 4, 386, 34, 10); text(`c.${1 + (i % 3)}`, a + 21, 404, F(10, 600), '#444', 'center');
    }
  });
  // ---------------------------------------------------------------- picture-book covers, facing out on the children's shelves
  on('covers', (w, h) => {
    const sets = [['#f2c14e', '#e7553b', '아기 곰의 소풍'], ['#9fd0e6', '#2f5f8f', '하품하는 고래'], ['#bfe08a', '#3f7d47', '숲속 음악회'], ['#f4b6c2', '#8c3a55', '빨간 우산'], ['#2b3a67', '#f2d06b', '별 따는 아이'], ['#ffe7b3', '#d8632b', '감자 삼 형제'], ['#c8e6dc', '#2e6b5a', '꿈꾸는 거북'], ['#e8d6f2', '#6a4a8c', '달님과 토끼']];
    sets.forEach(([bg, fg, t], i) => {
      const a = i * 210; fill(bg, a, 0, 210, h); const q = seeded(i + 3);
      if (i % 2) { disc(fg, a + 105, 150, 62); disc(bg, a + 128, 132, 50); } else { for (let k = 0; k < 5; k++) disc(k % 2 ? fg : '#ffffff', a + 40 + q() * 130, 110 + q() * 110, 14 + q() * 26); }
      fill(fg, a, h - 70, 210, 70); fit(t, a + 105, h - 26, 30, 800, '#ffffff', 186, 'center'); text('그림책', a + 105, 40, F(20, 600), fg, 'center'); fill('rgba(0,0,0,0.18)', a, 0, 8, h);
    });
  });
  // ---------------------------------------------------------------- index plates on the ends of the stacks
  on('index', (w, h) => STACKS.forEach((s, i) => {
    const a = i * 420; round(PALE, a + 6, 6, 408, h - 12, 10); round(i === 3 ? GREEN : DARK, a + 6, 6, 408, 96, 10); fill(i === 3 ? GREEN : DARK, a + 6, 60, 408, 42); fit(s.head, a + 210, 76, 58, 800, '#ffffff', 380, 'center');
    s.rows.forEach(([n, t], k) => { const y = 150 + k * (s.rows.length > 3 ? 44 : 56); if (n) round(LIME, a + 30, y - 32, 96, 42, 8); text(n, a + 78, y - 1, F(30, 800), DARK, 'center'); text(t, a + 146, y, F(32, 700), INK); });
  }));
  // ---------------------------------------------------------------- the name on the wall, painted in dark green with three leaves
  on('name', (w, h) => { fill(WALL, 0, 0, w, h); leaf(150, 170, 120, -0.5, LIME); leaf(170, 172, 104, 0.15, GREEN); leaf(186, 176, 80, 0.75, DARK); text('이음 도서관', 300, 168, F(150, 800), DARK); text('IEUM LIBRARY', 306, 222, F(38, 600), GREEN); });
  // ---------------------------------------------------------------- notices and signs
  on('board', (w, h) => {
    fill('#5c7a4e', 0, 0, w, h); const q = seeded(9); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${q() > 0.5 ? '255,255,255' : '0,0,0'},${0.05 + q() * 0.06})`; x.fillRect(q() * w, q() * h, 2, 2); }
    round(PALE, 40, 36, 400, 560, 6); fill('#e7553b', 40, 36, 400, 120); text('가을 독서', 240, 110, F(52, 800), '#fff', 'center'); text('골든벨', 240, 230, F(70, 900), '#e7553b', 'center'); text('11월 20일 (수)', 240, 320, F(36, 700), INK, 'center'); text('점심시간 · 도서관', 240, 372, F(30, 600), INK, 'center'); text('~ 11월 15일까지 신청', 240, 540, F(28, 600), '#8a3a2a', 'center');
    round(PALE, 480, 60, 420, 300, 6); fill(GREEN, 480, 60, 420, 90); text('작가와의 만남', 690, 122, F(44, 800), '#fff', 'center'); text('12월 4일 (수) 5교시', 690, 222, F(32, 700), INK, 'center'); text('시청각실', 690, 280, F(30, 600), INK, 'center');
    round('#fff6cf', 940, 40, 420, 420, 6); text('📚 독서 마라톤', 1150, 120, F(46, 800), '#7a5a10', 'center'); for (let i = 0; i < 6; i++) { round(i < 4 ? LIME : '#e8e3c8', 980 + i * 62, 200, 50, 50, 25); } text('한 달 10권 도전!', 1150, 330, F(34, 700), INK, 'center');
    round(PALE, 520, 420, 360, 280, 6); text('희망 도서 신청', 700, 490, F(40, 800), DARK, 'center'); text('대출 데스크에 쪽지로', 700, 560, F(28, 600), INK, 'center'); text('적어 주세요', 700, 600, F(28, 600), INK, 'center');
    for (const [a, b] of [[240, 50], [690, 72], [1150, 54], [700, 432]]) disc('#d23b2c', a, b, 10);
  });
  on('rules', (w, h) => { fill(PALE, 0, 0, w, h); fill(DARK, 0, 0, w, 130); text('도서관 이용 수칙', w / 2, 86, F(50, 800), '#fff', 'center'); ['책은 소중히 다뤄요', '작은 목소리로 말해요', '음식은 밖에서 먹어요', '다 읽은 책은 북트럭에', '대출은 1인 3권, 14일', '연체하면 그만큼 대출 정지'].forEach((t, i) => { disc(LIME, 54, 206 + i * 80, 22); text(String(i + 1), 54, 216 + i * 80, F(28, 800), DARK, 'center'); text(t, 96, 218 + i * 80, F(36, 700), INK); }); });
  on('door', (w, h) => { fill(DARK, 0, 0, w, h); leaf(70, 120, 70, -0.4, LIME); text('이음 도서관', 130, 106, F(78, 800), '#ffffff'); });
  on('exit', (w, h) => { fill('#1d8a4a', 0, 0, w, h); text('비상구', w / 2 + 40, 104, F(72, 800), '#ffffff', 'center'); x.fillStyle = '#fff'; x.fillRect(46, 40, 24, 80); x.fillRect(46, 40, 60, 16); });
  on('kids', (w, h) => { round(LIME, 0, 0, w, h, 40); text('어린이 서가', w / 2, 128, F(96, 900), DARK, 'center'); for (const [a, b, c] of [[60, 50, '#f2c14e'], [590, 60, '#e7553b'], [560, 160, '#2f5f8f'], [80, 160, '#ffffff']]) disc(c, a, b, 18); });
  on('quiet', (w, h) => { round(PALE, 0, 0, w, h, 24); text('쉿!', 96, 124, F(84, 900), GREEN, 'center'); text('조용히', 250, 96, F(44, 800), INK, 'center'); text('읽어요', 250, 150, F(44, 800), INK, 'center'); });
  on('pc', (w, h) => { fill('#f2f5f0', 0, 0, w, h); fill(DARK, 0, 0, w, 56); text('이음 도서관 자료 검색', 20, 38, F(26, 800), '#fff'); round('#ffffff', 30, 100, w - 60, 56, 8); x.strokeStyle = GREEN; x.lineWidth = 3; x.strokeRect(30, 100, w - 60, 56); text('책 제목이나 지은이를 입력하세요', 50, 136, F(20, 500), '#9aa39a'); round(GREEN, 170, 196, 172, 50, 25); text('검색', 256, 230, F(26, 800), '#fff', 'center'); text('예) 공룡, 우주, 요리', w / 2, 292, F(18, 500), '#6f786f', 'center'); });
  on('desk', (w, h) => { fill('#eef3ee', 0, 0, w, h); fill(DARK, 0, 0, w, 50); text('대출 · 반납', 20, 34, F(24, 800), '#fff'); text('카드를 대 주세요', w / 2, 170, F(40, 800), INK, 'center'); round(LIME, w / 2 - 50, 210, 100, 60, 10); x.strokeStyle = DARK; x.lineWidth = 4; x.strokeRect(w / 2 - 34, 224, 68, 32); });
  on('clock', (w, h) => { disc('#fbfaf5', w / 2, h / 2, w / 2 - 4); for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; const l = i % 5 ? 10 : 26; x.strokeStyle = INK; x.lineWidth = i % 5 ? 3 : 8; x.beginPath(); x.moveTo(w / 2 + Math.sin(a) * (w / 2 - 22), h / 2 - Math.cos(a) * (w / 2 - 22)); x.lineTo(w / 2 + Math.sin(a) * (w / 2 - 22 - l), h / 2 - Math.cos(a) * (w / 2 - 22 - l)); x.stroke(); } const hand = (a, l, t) => { x.lineWidth = t; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + Math.sin(a) * l, h / 2 - Math.cos(a) * l); x.stroke(); }; x.strokeStyle = INK; hand(Math.PI * 2 * (12.33 / 12), 100, 14); hand(Math.PI * 2 * (20 / 60), 150, 9); text('이음', w / 2, h / 2 + 80, F(26, 700), GREEN, 'center'); });
  on('strip', (w, h) => { fill(GREEN, 0, 0, w, h); for (let i = 0; i < 5; i++) { text(['총류', '철학', '종교', '사회과학', '문학'][i], 64 + i * 128, 76, F(32, 800), '#fff', 'center'); } });
  on('card', (w, h) => { round(GREEN, 0, 0, w, h, 16); leaf(40, 70, 50, -0.4, LIME); text('이음 도서관', 72, 56, F(26, 800), '#fff'); text('이용자 카드', 72, 92, F(20, 600), '#dff0c8'); round('#fff', 20, 120, w - 40, 60, 6); for (let i = 0; i < 46; i++) fill('#111', 32 + i * 5.6, 128, (i * 7) % 3 + 1.5, 36); text('2-3  이서윤', w - 30, 104, F(20, 700), '#fff', 'right'); });
  on('barcode', (w, h) => { fill('#fff', 0, 0, w, h); for (let i = 0; i < 60; i++) fill('#111', 14 + i * 4.5, 12, (i * 5) % 3 + 1, 76); text('EM0012345', w / 2, 112, F(18, 600), '#111', 'center'); });
  on('hours', (w, h) => { fill(PALE, 0, 0, w, h); fill(GREEN, 0, 0, w, 100); text('운영 시간', w / 2, 68, F(48, 800), '#fff', 'center'); [['아침', '08:20 – 08:50'], ['점심', '12:20 – 13:10'], ['방과 후', '15:30 – 16:30']].forEach(([a, b], i) => { text(a, 40, 180 + i * 80, F(36, 800), DARK); text(b, w - 40, 180 + i * 80, F(34, 600), INK, 'right'); }); });
  on('pick', (w, h) => { fill('#fbf6e6', 0, 0, w, h); fill(DARK, 0, 0, w, 120); text('이달의 추천 도서', w / 2, 80, F(48, 800), '#fff', 'center'); [['하품하는 고래', '#2f5f8f'], ['숲속 음악회', '#3f7d47'], ['별 따는 아이', '#2b3a67']].forEach(([t, c], i) => { fill(c, 40, 160 + i * 170, 110, 150); text(t, 176, 228 + i * 170, F(34, 800), INK); text('도서관 선생님 추천', 176, 272 + i * 170, F(24, 500), '#6a6f66'); }); });
  on('returns', (w, h) => { fill(DARK, 0, 0, w, h); text('반납함', w / 2, 112, F(80, 800), '#fff', 'center'); });
  on('repair', (w, h) => { fill('#d8a63a', 0, 0, w, h); text('수선함', w / 2, 112, F(80, 800), INK, 'center'); });
  on('plate', (w, h) => { fill(DARK, 0, 0, w, h); text('대출 · 반납', 256, 106, F(76, 800), '#fff', 'center'); fill(LIME, 512, 30, 4, 100); text('도서관 선생님', 768, 106, F(64, 700), '#e6f2d6', 'center'); });
  on('cart', (w, h) => { fill(GREEN, 0, 0, w, h); ['000', '100', '300', '500', '800'].forEach((t, i) => text(t, 102 + i * 205, 82, F(56, 800), '#fff', 'center')); });
  on('kidsigns', (w, h) => { [['유', '#e7553b'], ['아', '#2f5f8f'], ['만화', '#d8a63a'], ['새 책', '#3f7d47']].forEach(([t, c], i) => { round(c, i * 256 + 8, 8, 240, h - 16, 30); text(t, i * 256 + 128, 130, F(84, 900), '#fff', 'center'); }); });

  // ---------------------------------------------------------------- the mural: the painting's paper turned into the ivory wall
  on('mural', (w, h) => {
    fill(WALL, 0, 0, w, h); const img = art.mural; if (!img) return;
    const sx = 26; const sy = 142; const sw = 540; const sh = 540; // the hemisphere and the whale, with a little paper round them
    // The paper was photographed under uneven light: find how bright the bare paper is in every 32 px block, then divide it out, so paper turns into wall and only paint is left.
    const S = 512; const B = 32; const n = S / B; const t = document.createElement('canvas'); t.width = S; t.height = S; const c = t.getContext('2d'); c.drawImage(img, sx, sy, sw, sh, 0, 0, S, S); const d = c.getImageData(0, 0, S, S); const p = d.data;
    const sat = i => Math.max(p[i], p[i + 1], p[i + 2]) - Math.min(p[i], p[i + 1], p[i + 2]); const lum = i => (p[i] + p[i + 1] + p[i + 2]) / 3;
    const lev = Array.from({ length: n * n }, (_, k) => { const bx = (k % n) * B; const by = Math.floor(k / n) * B; const s = []; for (let y = by; y < by + B; y++) for (let x0 = bx; x0 < bx + B; x0++) { const i = (y * S + x0) * 4; if (sat(i) < 14 && lum(i) > 120) s.push(i); } if (s.length < B * B * 0.3) return null; s.sort((a, b) => lum(a) - lum(b)); const top = s.slice(Math.floor(s.length * 0.6)); return [0, 1, 2].map(q => top.reduce((a, i) => a + p[i + q], 0) / top.length); });
    for (let pass = 0; pass < 40 && lev.includes(null); pass++) lev.forEach((v, k) => { if (v) return; const nb = [k - 1, k + 1, k - n, k + n].filter(j => j >= 0 && j < n * n && Math.abs((j % n) - (k % n)) <= 1 && lev[j]); if (nb.length) lev[k] = [0, 1, 2].map(q => nb.reduce((a, j) => a + lev[j][q], 0) / nb.length); });
    const at = (x0, y0, q) => { const fx = Math.min(n - 1.001, Math.max(0, x0 / B - 0.5)); const fy = Math.min(n - 1.001, Math.max(0, y0 / B - 0.5)); const ix = Math.floor(fx); const iy = Math.floor(fy); const ax = fx - ix; const ay = fy - iy; const g = (a, b) => (lev[b * n + a] || [200, 200, 200])[q]; return (g(ix, iy) * (1 - ax) + g(ix + 1, iy) * ax) * (1 - ay) + (g(ix, iy + 1) * (1 - ax) + g(ix + 1, iy + 1) * ax) * ay; };
    const wall = [0xef, 0xe8, 0xd8];
    for (let y = 0; y < S; y++) for (let x0 = 0; x0 < S; x0++) { const i = (y * S + x0) * 4; const r = [0, 1, 2].map(q => Math.min(1.04, p[i + q] / at(x0, y, q))); const paperish = Math.max(0, Math.min(1, (Math.min(...r) - 0.82) / 0.12)) * Math.max(0, Math.min(1, (20 - sat(i)) / 10)); for (let q = 0; q < 3; q++) { const v = wall[q] * r[q]; p[i + q] = v + (wall[q] - v) * paperish; } }
    c.putImageData(d, 0, 0); x.drawImage(t, 0, 0, w, h);
    const g = x.createRadialGradient(w / 2, h / 2, w * 0.5, w / 2, h / 2, w * 0.68); g.addColorStop(0, 'rgba(239,232,216,0)'); g.addColorStop(1, 'rgba(239,232,216,1)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  return cv;
}
