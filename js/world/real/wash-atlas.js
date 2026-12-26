// Draws everything printed in the steam car wash: wall letters, posters, labels, the car's plate and its screens.
import { WASH_ATLAS, WASH_SHEETS, CLOTHS, CAR_NO } from './wash-layout.js';
import { seeded } from './geo.js';

const F = (px, w = 700) => `${w} ${px}px "Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif`;
const INK = '#1d2b30'; const GREEN = '#1f7a55'; const RED = '#c23a2c'; const BLUE = '#1f5f93'; const YEL = '#f2c01e';

export function drawWashAtlas() {
  const cv = document.createElement('canvas'); [cv.width, cv.height] = WASH_ATLAS; const x = cv.getContext('2d'); const r = seeded(23);
  const on = (name, fn) => { const [a, b, w, h] = WASH_SHEETS[name]; x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.translate(a, b); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; fn(w, h); x.restore(); };
  const fill = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  const round = (c, a, b, w, h, q) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, q); x.fill(); };
  const disc = (c, a, b, q) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); };
  const text = (t, a, b, f, c, al = 'left') => { x.font = f; x.fillStyle = c; x.textAlign = al; x.fillText(t, a, b); };
  const line = (pts, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); };
  const wear = (w, h, n, c = 'rgba(70,60,45,.10)') => { for (let i = 0; i < n; i++) { x.fillStyle = c; x.beginPath(); x.ellipse(r() * w, r() * h, 4 + r() * w * 0.05, 3 + r() * h * 0.03, r() * 3, 0, 7); x.fill(); } };
  const puffs = (a, b, s, n = 6) => { for (let i = 0; i < n; i++) { x.globalAlpha = 0.8 - i * 0.1; disc('#ffffff', a + i * s * 0.62, b - Math.sin(i * 1.4) * s * 0.3, s * (0.32 + i * 0.09)); } x.globalAlpha = 1; };
  const car = (a, b, s, c) => {
    x.save(); x.translate(a, b); x.scale(s, s); x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.moveTo(-150, 20); x.quadraticCurveTo(-152, -28, -108, -34); x.quadraticCurveTo(-74, -88, -20, -90); x.lineTo(84, -84); x.quadraticCurveTo(140, -40, 142, 20); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#33464f'; x.beginPath(); x.moveTo(-88, -36); x.quadraticCurveTo(-60, -76, -22, -77); x.lineTo(-18, -36); x.closePath(); x.fill(); x.beginPath(); x.moveTo(-8, -36); x.lineTo(-10, -77); x.lineTo(62, -73); x.lineTo(76, -36); x.closePath(); x.fill();
    for (const q of [-88, 88]) { disc(INK, q, 20, 31); disc('#b9c2c6', q, 20, 17); } x.restore();
  };
  fill('#dfe3e0', 0, 0, ...WASH_ATLAS);

  on('safety', (w, h) => ['안', '전', '', '제', '일'].forEach((t, i) => {
    const a = i * 400; x.save(); x.beginPath(); x.rect(a, 0, 400, h); x.clip(); fill('#e6ebe4', a, 0, 400, h); x.strokeStyle = '#9fb0a6'; x.lineWidth = 6; x.strokeRect(a + 5, 5, 390, h - 10);
    if (t) text(t, a + 200, 300, F(290, 800), GREEN, 'center'); else { x.strokeStyle = GREEN; x.lineWidth = 34; x.beginPath(); x.arc(a + 200, 200, 128, 0, 7); x.stroke(); fill(GREEN, a + 172, 112, 56, 176); fill(GREEN, a + 112, 172, 176, 56); }
    x.translate(a, 0); wear(400, h, 9); x.restore();
  }));
  on('order', (w, h) => {
    fill('#f6f8f6', 0, 0, w, h); fill(GREEN, 0, 0, w, 150); text('스팀 세차 순서', w / 2, 104, F(82, 800), '#fff', 'center');
    const rows = [['겉', '스팀은 위에서 아래로'], ['겉', '물기 닦고 물 왁스'], ['겉', '마른걸레로 마무리'], ['바퀴', '스팀 → 닦기 → 광택제'], ['바퀴', '휠 틈새도 빈틈없이'], ['안', '청소기 → 틈새 먼지'], ['안', '걸레질 → 발판 청소'], ['끝', '빠진 곳 확인하기']]; const tint = { 겉: '#d5e7f4', 바퀴: '#e3e5e7', 안: '#f5e7cd', 끝: '#d9eedb' };
    rows.forEach(([k, t], i) => { const b = 232 + i * 104; disc(GREEN, 74, b - 20, 36); text(String(i + 1), 74, b - 4, F(46, 800), '#fff', 'center'); round(tint[k], 130, b - 58, 108, 74, 16); text(k, 184, b - 6, F(40, 800), INK, 'center'); text(t, 262, b - 4, F(48, 700), INK); line([[40, b + 34], [w - 40, b + 34]], '#dbe2dd', 3); });
  });
  on('rules', (w, h) => { fill('#fffdf5', 0, 0, w, h); fill(YEL, 0, 0, w, 130); text('안전 수칙', w / 2, 92, F(78, 800), INK, 'center'); ['스팀은 100도! 사람 쪽 금지', '장화·앞치마·고무장갑', '호스는 밟히지 않게 정리', '바닥이 젖으면 미끄럼 주의', '다치면 바로 알리기', '모르면 꼭 물어보기'].forEach((t, i) => { const b = 218 + i * 104; line([[44, b - 18], [60, b - 2], [88, b - 40]], RED, 11); text(t, 112, b, F(38, 700), INK); }); });
  on('price', (w, h) => { fill('#20313a', 0, 0, w, h); text('세차 안내', w / 2, 84, F(62, 800), '#fff', 'center'); [['겉 스팀 세차', '40분'], ['겉 + 안 스팀 세차', '90분'], ['발판 살균 세척', '20분'], ['바퀴 광택', '20분']].forEach(([a, b], i) => { const y = 176 + i * 92; text(a, 50, y, F(44, 700), '#e8f1f2'); text(b, w - 50, y, F(44, 800), '#8fe0b8', 'right'); line([[44, y + 28], [w - 44, y + 28]], '#3b525d', 3); }); text('물을 적게 쓰는 친환경 세차', w / 2, h - 26, F(32, 700), '#9ec9d6', 'center'); });
  on('cloths', (w, h) => { fill('#ffffff', 0, 0, w, h); text('걸레는 색깔별로!', w / 2, 74, F(58, 800), INK, 'center'); CLOTHS.forEach(([t, c], i) => { const a = 40 + i * 214; round(c, a, 110, 192, 170, 22); text(t, a + 96, 346, F(54, 800), INK, 'center'); }); });
  on('hot', (w, h) => { fill('#fff', 0, 0, w, h); fill(RED, 0, 0, w, 110); text('화상 주의', w / 2, 78, F(70, 800), '#fff', 'center'); x.fillStyle = YEL; x.beginPath(); x.moveTo(w / 2, 140); x.lineTo(w / 2 + 160, 410); x.lineTo(w / 2 - 160, 410); x.closePath(); x.fill(); x.strokeStyle = INK; x.lineWidth = 14; x.stroke(); for (const a of [-46, 0, 46]) line([[w / 2 + a, 380], [w / 2 + a - 14, 348], [w / 2 + a + 14, 316], [w / 2 + a, 284]], INK, 13); text('뜨거운 스팀 100℃', w / 2, 500, F(48, 800), INK, 'center'); });
  on('ramp', (w, h) => { fill(YEL, 0, 0, w, h); x.fillStyle = INK; for (let i = -1; i < 14; i++) for (const b of [0, h - 26]) { x.beginPath(); x.moveTo(i * 62, b + 26); x.lineTo(i * 62 + 26, b); x.lineTo(i * 62 + 56, b); x.lineTo(i * 62 + 30, b + 26); x.fill(); } text('차량 출입 주의', w / 2, 112, F(82, 800), INK, 'center'); });
  const sign = (name, t, bg, px, c = '#fff') => on(name, (w, h) => { fill(bg, 0, 0, w, h); text(t, w / 2, h / 2 + px * 0.35, F(px, 800), c, 'center'); });
  sign('zone', '스팀 세차장', '#1f6f86', 120); sign('door', '직원 출입문', '#34505f', 88); sign('lost', '분실물 보관함', '#8a5a2b', 72); sign('gear', '보호 장비', GREEN, 86); sign('mats', '발판 세척대', BLUE, 86); sign('tools', '걸레 · 세제', '#6a5a35', 86);
  on('desk', (w, h) => { fill('#fff', 0, 0, w, h); fill('#1f6f86', 0, 0, 24, h); text('고객 접수', w / 2 + 8, 100, F(82, 800), INK, 'center'); text('차 열쇠를 맡기고 찾는 곳', w / 2 + 8, 164, F(38, 700), '#56707f', 'center'); });
  on('exit', (w, h) => { fill('#12854a', 0, 0, w, h); fill('#f2fff6', 24, 20, 104, 120); disc('#12854a', 84, 44, 11); line([[78, 60], [62, 84], [84, 100], [78, 130]], '#12854a', 13); line([[62, 84], [44, 118]], '#12854a', 12); line([[74, 64], [102, 78]], '#12854a', 10); line([[72, 64], [46, 72]], '#12854a', 10); text('비상구', 262, 106, F(72, 800), '#f2fff6', 'center'); });
  for (const [name, no] of [['plate', CAR_NO], ['plate2', '00가 0000']]) on(name, (w, h) => { fill('#f7f8f7', 0, 0, w, h); x.strokeStyle = '#20262a'; x.lineWidth = 5; x.strokeRect(6, 6, w - 12, h - 12); text(no, w / 2, 90, F(92, 800), '#15191c', 'center'); });
  on('navi', (w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0d1c2b'); g.addColorStop(1, '#123247'); x.fillStyle = g; x.fillRect(0, 0, w, h); text('10:20', 36, 78, F(56, 700), '#e9f4fb'); text('시동 꺼짐', 36, 132, F(32, 600), '#8db6cc'); for (let i = 0; i < 4; i++) round(['#2f7fb5', '#3f9f77', '#c98a35', '#7a67b8'][i], 250 + i * 74, 40, 60, 60, 14); line([[250, 160], [330, 140], [400, 178], [530, 150]], '#4f9ac2', 8); });
  on('dials', (w, h) => { fill('#080c10', 0, 0, w, h); for (const a of [130, w - 130]) { x.strokeStyle = '#46616f'; x.lineWidth = 6; x.beginPath(); x.arc(a, 96, 66, 2.4, 7.0); x.stroke(); line([[a, 96], [a - 40, 128]], '#d8563e', 6); } text('P', w / 2, 112, F(70, 700), '#dfeef5', 'center'); });
  on('post', (w, h) => { fill('#d6e9ef', 0, 0, w, h); disc('#f7e6a4', w - 96, 104, 48); fill('#a9cdd8', 0, 372, w, h - 372); car(w / 2, 330, 1.2, '#2272cf'); puffs(52, 214, 74, 6); });
  on('check', (w, h) => { fill('#fffef9', 0, 0, w, h); text('작업 점검표', w / 2, 78, F(56, 800), INK, 'center'); ['차 번호 확인', '물건 꺼내 두기', '겉 세차', '바퀴', '실내 청소기', '발판', '유리 얼룩', '열쇠 돌려주기'].forEach((t, i) => { const b = 160 + i * 74; x.strokeStyle = '#7d8c92'; x.lineWidth = 4; x.strokeRect(40, b - 38, 44, 44); if (i < 2) line([[48, b - 16], [60, b - 4], [80, b - 34]], GREEN, 8); text(t, 110, b, F(42, 700), INK); }); });
  on('clock', (w, h) => {
    fill('#fbfbf9', 0, 0, w, h); const c = w / 2; for (let i = 0; i < 60; i++) { const t = i / 60 * 6.2832; const a = i % 5 ? 172 : 160; line([[c + Math.sin(t) * a, c - Math.cos(t) * a], [c + Math.sin(t) * 180, c - Math.cos(t) * 180]], INK, i % 5 ? 2 : 6); } for (let i = 1; i <= 12; i++) text(String(i), c + Math.sin(i / 12 * 6.2832) * 132, c - Math.cos(i / 12 * 6.2832) * 132 + 14, F(40, 700), INK, 'center');
    const hand = (t, l, q) => line([[c - Math.sin(t) * 16, c + Math.cos(t) * 16], [c + Math.sin(t) * l, c - Math.cos(t) * l]], INK, q); hand((9 + 10 / 60) / 12 * 6.2832, 84, 12); hand(10 / 60 * 6.2832, 128, 8); disc(INK, c, c, 9);
  });
  on('panel', (w, h) => { fill('#22313a', 0, 0, w, h); text('스팀 세차기', 36, 66, F(48, 800), '#dff0f6'); text('급수', 100, 372, F(34, 700), '#a9c3cd', 'center'); text('압력', w - 130, 372, F(34, 700), '#a9c3cd', 'center'); });
  const bottle = (name, t, sub, c) => on(name, (w, h) => { fill('#fff', 0, 0, w, h); fill(c, 0, 0, w, 84); fill(c, 0, h - 40, w, 40); text(t, w / 2, 168, F(t.length > 3 ? 46 : 62, 800), INK, 'center'); text(sub, w / 2, 216, F(28, 700), '#56707f', 'center'); });
  bottle('wax', '물 왁스', '차체용', '#2f86c0'); bottle('shine', '광택제', '타이어용', '#3a3f43'); bottle('glasslab', '세정제', '실내용', '#3f9f77');
  on('fire', (w, h) => { fill('#fff', 0, 0, w, h); fill(RED, 0, 0, w, 76); fill(RED, 0, h - 40, w, 40); text('소화기', w / 2, 150, F(64, 800), INK, 'center'); text('안전핀을 뽑아요', w / 2, 196, F(26, 600), '#56707f', 'center'); });
  on('caution', (w, h) => { fill(YEL, 0, 0, w, h); x.fillStyle = INK; x.beginPath(); x.moveTo(w / 2, 34); x.lineTo(w / 2 + 92, 190); x.lineTo(w / 2 - 92, 190); x.closePath(); x.fill(); x.fillStyle = YEL; x.beginPath(); x.moveTo(w / 2, 62); x.lineTo(w / 2 + 70, 178); x.lineTo(w / 2 - 70, 178); x.closePath(); x.fill(); disc(INK, w / 2 + 6, 92, 10); line([[w / 2 + 2, 106], [w / 2 - 10, 134], [w / 2 + 14, 150], [w / 2 + 34, 142]], INK, 10); line([[w / 2 - 10, 134], [w / 2 - 34, 152]], INK, 9); text('미끄럼', w / 2, 278, F(74, 800), INK, 'center'); text('주의', w / 2, 364, F(74, 800), INK, 'center'); });
  on('tank', (w, h) => { fill('#e7f1f6', 0, 0, w, h); text('물탱크', w / 2, 118, F(92, 800), BLUE, 'center'); text('수돗물 200 L', w / 2, 190, F(42, 700), INK, 'center'); });
  on('novice', (w, h) => { // the beginner's sticker, shapes read off the teacher's photograph
    const Y = '#ecc53c'; fill('#14171a', 0, 0, w, h); x.save(); x.translate(-93, -325); x.strokeStyle = Y; x.lineWidth = 9; x.beginPath(); x.roundRect(113, 349, 615, 335, 16); x.stroke(); const bar = (a, b, c, d) => fill(Y, a, b, c - a, d - b); const path = (d) => { x.fillStyle = Y; x.fill(new Path2D(d)); };
    bar(173, 383, 233, 420); bar(147, 440, 259, 476); path('M188 475C188 505 165 525 134 532L151 561C182 549 200 532 206 517C212 532 226 549 249 561L265 530C240 523 222 503 222 475Z'); bar(189, 576, 216, 608); bar(134, 605, 273, 641);
    bar(296, 397, 324, 539); bar(374, 397, 402, 539); bar(296, 438, 402, 476); bar(296, 503, 402, 539); bar(336, 538, 362, 605); bar(280, 603, 419, 640);
    path('M438 440A56 62 0 1 1 550 440A56 62 0 1 1 438 440ZM461 440A33 27 0 1 0 527 440A33 27 0 1 0 461 440Z'); bar(424, 517, 565, 553); bar(485, 552, 508, 605); bar(442, 575, 469, 655); bar(442, 618, 551, 655);
    bar(583, 396, 662, 432); path('M606 431C606 475 596 500 575 515L592 546C608 533 617 518 620 503C624 518 632 533 646 546L663 513C645 500 638 478 638 431Z'); bar(658, 444, 686, 480); bar(684, 380, 705, 585); bar(599, 563, 625, 655); bar(599, 618, 707, 655); x.restore();
  });
  on('kia', (w, h) => { fill('#0d0f11', 0, 0, w, h); const c = '#e6eaec'; const p = 22; line([[78, 46], [78, 114]], c, p); line([[136, 46], [92, 80], [136, 114]], c, p); line([[166, 46], [166, 114]], c, p); line([[196, 114], [224, 50], [252, 114]], c, p); });
  on('stonic', (w, h) => { fill('#e9ecec', 0, 0, w, h); x.save(); x.transform(1.35, 0, -0.2, 1, 24, 0); text('STONIC', 0, 66, F(74, 800), '#3b4044'); x.restore(); });
  sign('vac', '실내 청소기', '#b3211c', 76);
  on('arrow', (w, h) => { fill('#1f6f86', 0, 0, w, h); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(60, 150); x.lineTo(170, 60); x.lineTo(170, 115); x.lineTo(250, 115); x.lineTo(250, 185); x.lineTo(170, 185); x.lineTo(170, 240); x.closePath(); x.fill(); text('출구', w / 2, 350, F(92, 800), '#fff', 'center'); });
  return cv;
}
