// Draws everything printed in the bakery: the recipe, the posters, labels on jars and boxes, the panels of the machines.
import { BAKERY_SHEETS, RECIPE, ALLERGENS } from './bakery-layout.js';
import { drawMealAtlas } from './meal-atlas.js';

const F = (px, w = 700) => `${w} ${px}px "Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif`;
const INK = '#2c211a'; const BROWN = '#7a4a26'; const CREAM = '#fff8ea'; const RED = '#c23a2c'; const GOLD = '#d59a3a'; const BLUE = '#2a5f93';

export function drawBakeryAtlas() {
  const cv = drawMealAtlas(); const x = cv.getContext('2d');
  const on = (name, fn) => { const [a, b, w, h] = BAKERY_SHEETS[name]; x.save(); x.beginPath(); x.rect(a - 3, b - 3, w + 6, h + 6); x.clip(); x.translate(a, b); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; fn(w, h); x.restore(); };
  const fill = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  const round = (c, a, b, w, h, q) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, q); x.fill(); };
  const disc = (c, a, b, q) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); };
  const oval = (c, a, b, p, q, t = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, p, q, t, 0, 7); x.fill(); };
  const text = (t, a, b, f, c, al = 'left') => { x.font = f; x.fillStyle = c; x.textAlign = al; x.fillText(t, a, b); };
  const line = (pts, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); };
  const poly = (c, pts) => { x.fillStyle = c; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.fill(); };
  const muffin = (a, b, s, top = '#5b3018') => { x.save(); x.translate(a, b); x.scale(s, s); poly('#f3ead8', [[-34, 0], [34, 0], [26, 44], [-26, 44]]); for (let i = -2; i <= 2; i++) line([[i * 13, 2], [i * 10.5, 42]], '#d9cbb0', 3); oval(top, 0, -6, 42, 28); oval('#7a4526', -10, -16, 20, 9, -0.2); for (const [p, q] of [[-18, -4], [6, -14], [20, -2], [-4, 4]]) disc('#2e160a', p, q, 4); x.restore(); };
  const wheat = (a, b, s, t, c = GOLD) => { x.save(); x.translate(a, b); x.rotate(t); x.scale(s, s); line([[0, 0], [0, -150]], c, 5); for (let i = 0; i < 6; i++) for (const k of [-1, 1]) oval(c, k * 12, -70 - i * 16, 7, 15, k * 0.5); oval(c, 0, -172, 8, 17); x.restore(); };
  const loaf = (a, b, s) => { x.save(); x.translate(a, b); x.scale(s, s); oval('#a5642b', 0, 0, 92, 40); oval('#c98842', 0, -7, 84, 31); for (const k of [-44, -14, 16, 46]) line([[k - 9, 12], [k + 9, -26]], '#f0c98d', 9); x.restore(); };

  // ---------------------------------------------------------------- posters
  on('steps', (w, h) => {
    fill('#fffdf6', 0, 0, w, h); x.strokeStyle = '#3c5fa8'; x.lineWidth = 26; x.strokeRect(13, 13, w - 26, h - 26); text('빵 만드는 순서', w / 2, 112, F(62, 800), '#33549a', 'center');
    [['위생 준비', '손 씻고 앞치마·모자'], ['계량', '저울 숫자를 읽어요'], ['반죽', '차례대로 넣고 섞어요'], ['패닝', '틀에 알맞게 담아요'], ['굽기', '장갑 끼고 오븐에'], ['식히기', '식힘망에 옮겨요'], ['포장', '이름표까지 붙여요']].forEach(([t, s], i) => { const b = 150 + i * 100; round(i % 2 ? '#fdeccd' : '#e6eefb', 50, b, w - 100, 88, 20); disc('#33549a', 104, b + 44, 28); text(String(i + 1), 104, b + 58, F(40, 800), '#fff', 'center'); text(t, 156, b + 58, F(42, 800), INK); text(s, w - 74, b + 56, F(28, 600), '#6d5a48', 'right'); });
  });
  on('ovencare', (w, h) => {
    fill('#fff6ec', 0, 0, w, h); fill(RED, 0, 0, w, 140); text('오븐은 아주 뜨거워요', w / 2, 94, F(60, 800), '#fff', 'center'); round('#fff', 60, 176, w - 120, 270, 24);
    round('#8d9499', 200, 206, 290, 210, 14); round('#2b2320', 224, 244, 242, 108, 10); round('#e08a35', 236, 256, 218, 84, 8); fill(RED, 216, 366, 258, 16); for (const k of [-60, 0, 60]) line([[345 + k, 240], [355 + k, 222], [343 + k, 206], [353 + k, 190]], '#e0563a', 7);
    ['반드시 오븐 장갑을 두 손에', '문은 옆에 서서 천천히 열기', '철판을 옮길 때는 "뜨거워요!"', '데었으면 바로 찬물 10분'].forEach((t, i) => { const b = 520 + i * 94; disc(RED, 92, b - 14, 26); text(String(i + 1), 92, b, F(36, 800), '#fff', 'center'); text(t, 140, b, F(40, 700), INK); });
  });
  on('recipe', (w, h) => {
    fill(CREAM, 0, 0, w, h); fill(BROWN, 0, 0, w, 126); text(`${RECIPE.name} ${RECIPE.count}개`, w / 2, 88, F(64, 800), '#fff', 'center'); const rows = [...RECIPE.weigh.map(([, n, g]) => [n, `${g} g`]), ...RECIPE.add.map(([, n, g]) => [n, g])];
    rows.forEach(([n, g], i) => { const b = 196 + i * 66; text(n, 50, b, F(44, 700), INK); text(g, w - 50, b, F(46, 800), i < 3 ? RED : BROWN, 'right'); line([[50, b + 18], [w - 50, b + 18]], '#e2d3b8', 3); }); round('#fbe3bd', 40, h - 146, w - 80, 112, 20); text(`${RECIPE.temp}℃ · ${RECIPE.min}분 굽기`, w / 2, h - 72, F(56, 800), RED, 'center');
  });
  on('fifo', (w, h) => { fill('#f3f8f1', 0, 0, w, h); fill('#4b7d4a', 0, 0, w, 104); text('먼저 산 재료를 먼저 써요', w / 2, 72, F(48, 800), '#fff', 'center'); ['3일', '7일', '12일'].forEach((t, i) => { const a = 90 + i * 190; round(['#e8c26a', '#dcd3c0', '#dcd3c0'][i], a, 170, 140, 190, 16); text(t, a + 70, 286, F(56, 800), INK, 'center'); }); line([[610, 410], [100, 410]], RED, 12); poly(RED, [[70, 410], [114, 386], [114, 434]]); text('앞으로', 70, 474, F(36, 700), RED); text('뒤로', 620, 474, F(36, 700), '#6d5a48', 'right'); });
  on('bread', (w, h) => { fill('#f8e6c6', 0, 0, w, h); text('갓 구운', w / 2, 86, F(66, 800), BROWN, 'center'); text('빵 냄새', w / 2, 160, F(66, 800), RED, 'center'); loaf(w / 2, 270, 1.35); loaf(w / 2 - 70, 372, 0.95); muffin(w / 2 + 92, 358, 1.1); fill(BROWN, 40, 428, w - 80, 12); });
  on('wheat', (w, h) => { fill('#3f5a3a', 0, 0, w, h); for (let i = 0; i < 5; i++) wheat(w / 2 + (i - 2) * 34, 380, 1.35 - Math.abs(i - 2) * 0.12, (i - 2) * 0.26, '#e9c36b'); text('밀 한 알에서', w / 2, 432, F(36, 700), '#fbeecb', 'center'); text('시작돼요', w / 2, 470, F(32, 700), '#fbeecb', 'center'); });

  // ---------------------------------------------------------------- signs
  on('sign', (w, h) => { fill('#6b4226', 0, 0, w, h); wheat(118, 176, 0.86, -0.18); wheat(w - 118, 176, 0.86, 0.18); text('제 빵 실', w / 2, 138, F(118, 800), '#fdeccb', 'center'); });
  on('staff', (w, h) => { fill('#fff', 0, 0, w, h); fill(RED, 0, 0, w, 78); text('제빵실', w / 2, 58, F(50, 800), '#fff', 'center'); text('앞치마와 위생모를', w / 2, 142, F(44, 800), INK, 'center'); text('쓰고 들어와요', w / 2, 200, F(44, 800), INK, 'center'); });
  on('door', (w, h) => { fill('#6b4226', 0, 0, w, h); text('카페로 나가는 문', w / 2, 104, F(70, 800), '#fdeccb', 'center'); });
  on('hot', (w, h) => { fill('#f39a1f', 0, 0, w, h); round('#fff', 10, 10, w - 20, h - 20, 12); poly('#e0541f', [[62, 40], [108, 122], [16, 122]].map(([a, b]) => [a + 8, b + 12])); fill('#fff', 66, 80, 8, 30); disc('#fff', 70, 120, 5); text('화상 주의', 196, 92, F(38, 800), '#d2431a', 'center'); text('뜨거움', 196, 146, F(38, 800), INK, 'center'); });
  on('nohand', (w, h) => { fill('#f2c01e', 0, 0, w, h); round('#1c1c1c', 12, 12, w - 24, 66, 8); text('손 넣지 마세요', w / 2, 58, F(38, 800), '#f2c01e', 'center'); text('돌고 있을 때', w / 2, 126, F(36, 800), '#1c1c1c', 'center'); text('절대 금지', w / 2, 174, F(40, 800), RED, 'center'); });
  on('mix', (w, h) => { fill('#e9eef2', 0, 0, w, h); text('반죽기', w / 2, 72, F(52, 800), BLUE, 'center'); ['1 저속', '2 중속', '3 고속'].forEach((t, i) => text(t, 54 + i * 96, 126, F(26, 700), INK, 'center')); });
  on('tools', (w, h) => { fill(BROWN, 0, 0, w, h); text('제빵 도구', w / 2, 70, F(54, 800), '#fff', 'center'); }); on('cool', (w, h) => { fill(BLUE, 0, 0, w, h); text('식힘망', w / 2, 70, F(54, 800), '#fff', 'center'); });

  // ---------------------------------------------------------------- machines
  on('deck', (w, h) => { fill('#23435f', 0, 0, w, h); text('3단 데크 오븐', w / 2, 68, F(56, 800), '#eef4f8', 'center'); }); on('decks2', (w, h) => { fill('#14181a', 0, 0, w, h); for (const [i, [a, b]] of [['윗불', '180'], ['아랫불', '170']].entries()) { const k = 20 + i * 290; text(a, k, 60, F(34, 700), '#dfe8ec'); round('#050707', k + 108, 12, 150, 72, 8); text(b, k + 183, 70, F(62, 700), '#ff8a3a', 'center'); } });
  on('proof', (w, h) => { fill('#2b6d9e', 0, 0, w, h); text('발 효 기', w / 2, 58, F(46, 800), '#fff', 'center'); for (const [i, [a, b]] of [['온도', '35℃'], ['습도', '75%']].entries()) { const k = 30 + i * 220; round('#0b1216', k, 84, 200, 104, 10); text(b, k + 100, 158, F(62, 700), '#7fe3ff', 'center'); text(a, k + 100, 224, F(32, 700), '#e4eff6', 'center'); } });

  // ---------------------------------------------------------------- labels
  const jar = (name, t, c) => on(name, (w, h) => { fill('#fffdf7', 0, 0, w, h); fill(c, 0, 0, w, 34); fill(c, 0, h - 16, w, 16); text(t, w / 2, 106, F(t.length > 3 ? 46 : 60, 800), INK, 'center'); });
  jar('flour', '밀가루', '#c9a063'); jar('cocoa', '코코아', '#6b3a20'); jar('sugar', '설탕', '#7fa9c9'); jar('salt', '소금', '#8f9aa1');
  on('label', (w, h) => { fill('#fffaf0', 0, 0, w, h); x.strokeStyle = BROWN; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); muffin(62, 64, 0.8); text(RECIPE.name, 192, 82, F(42, 800), BROWN, 'center'); text(ALLERGENS.join('·'), w / 2, 138, F(34, 800), RED, 'center'); text('들어 있어요', w / 2, 176, F(28, 700), INK, 'center'); });
  on('batch', (w, h) => { fill('#fffdf7', 0, 0, w, h); fill('#4b7d4a', 0, 0, w, 60); text('오늘 구울 빵', w / 2, 44, F(36, 800), '#fff', 'center'); ['초코 머핀', '식빵', '소금빵'].forEach((t, i) => { x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(30, 78 + i * 46, 26, 26); text(t, 76, 104 + i * 46, F(34, 700), INK); }); });
  on('date', (w, h) => { fill('#fffdf7', 0, 0, w, h); fill(BLUE, 0, 0, w, 60); text('만든 날', w / 2, 44, F(36, 800), '#fff', 'center'); text('오늘', w / 2, 150, F(72, 800), RED, 'center'); });
  on('sack', (w, h) => { fill('#f4ecda', 0, 0, w, h); fill('#b0702c', 0, 40, w, 100); text('밀가루', w / 2, 108, F(60, 800), '#fff', 'center'); wheat(w / 2, 286, 0.72, 0, '#b0702c'); text('20 kg', w / 2, 326, F(40, 800), BROWN, 'center'); });
  return cv;
}
