// 자료 찾기 도와드리기 (사실적인 화면): 검색 PC 앞에서 이용자에게 대답 → 검색어 '공룡'을 눌러 검색 →
// 조카에게 읽어 줄 수 있고 지금 빌릴 수 있는 책 고르기 → 연필로 메모지에 청구기호 적기 → 메모 건네기. 순서와 점수는 ../kits/lib-search.js와 같아요.
import { sfx, sleep, ease } from '../stage.js';
import { STEPS } from '../kits/lib-search.js';
import { ask, say, shuffle, score } from '../kits/common.js';
import { surf } from '../../world/real/geo.js';
import { keyboard } from '../../world/real/lib-props.js';
import { memoPad, pencil, screenFrame, SCREEN } from '../../world/real/lib-tools.js';
import { somebody } from './lib/meal.js';
import { screen, fit, board, DARK, GREEN } from './lib/lib.js';
import { livePerson, plain } from './lib/people.js';

const T = 0.95; const MZ = -0.1; const W = 0.56; const H = 0.35; const SY = T + SCREEN.y; const SZ = MZ + 0.0015; const MEMO = [0.24, T, 0.12]; const PEN = [0.33, T + 0.004, 0.04]; const USER = [0.62, 0, 0.42]; const HAND = [0.57, 1.05, 0.48];
const WORDS = ['공룡', '요리', '우주', '자동차'];
const RESULTS = [
  { title: '티라노가 나타났어요', kind: '어린이 그림책', call: '유 808 티2', state: '대출 가능', ok: true },
  { title: '공룡 화석 연구', kind: '전문서 (어른)', call: '457.5 공27', state: '대출 가능', why: '어른이 공부하는 어려운 책이에요. 조카에게 읽어 줄 책이 아니에요' },
  { title: '공룡 대탐험', kind: '어린이 그림책', call: '유 457 공1', state: '대출 중', why: '지금 다른 사람이 빌려 가서 서가에 없어요. <b>대출 가능</b>한 책을 골라요' },
];
export const setup = { icon: '🔎', sheet: '자료 찾기 순서', steps: STEPS, view: { eye: [-0.3, 1.55, 1.2], look: [0.14, 1.08, -0.05], fov: 58, table: 0.95, wall: 0.15, clear: true, room: [-1.0, -0.2, 1.4, 1.6], center: [0.1, 1.0, 0.2], ext: 1.3 } };

export async function run(task, st) {
  st.put(g => screenFrame(g, W, H), [0, T, MZ]); st.put(g => keyboard(g), [-0.04, T, 0.13]); st.put(g => memoPad(g), MEMO, [0, 0.2, 0]);
  const words = shuffle(WORDS); const rows = shuffle(RESULTS); let ui = { page: 'home' };
  const mon = screen(st, W, H, 900, (x, w, h, s = ui) => {
    x.fillStyle = '#f4f8f2'; x.fillRect(0, 0, w, h); x.fillStyle = DARK; x.fillRect(0, 0, w, h * 0.12); fit(x, '이음 도서관 자료 검색', w * 0.03, h * 0.06, h * 0.06, 800, '#fff', w * 0.6, 'left');
    if (s.page === 'home') { fit(x, '📚 자료 검색', w / 2, h * 0.55, h * 0.11, 900, GREEN, w * 0.8); return; }
    if (s.page === 'words') {
      x.strokeStyle = GREEN; x.lineWidth = 4; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(w * 0.04, h * 0.18, w * 0.68, h * 0.15, 12); x.fill(); x.stroke(); fit(x, s.q || '', w * 0.07, h * 0.255, h * 0.08, 900, '#21302a', w * 0.6, 'left');
      x.fillStyle = s.q === '공룡' ? GREEN : '#b9c2bb'; x.beginPath(); x.roundRect(w * 0.75, h * 0.18, w * 0.21, h * 0.15, 12); x.fill(); fit(x, '검색', w * 0.855, h * 0.255, h * 0.07, 900, '#fff', w * 0.18);
      fit(x, '검색어 고르기', w * 0.04, h * 0.43, h * 0.055, 800, '#6b7680', w * 0.5, 'left');
      words.forEach((t, i) => { x.fillStyle = GREEN; x.strokeStyle = DARK; x.lineWidth = 3; x.beginPath(); x.roundRect(w * (0.04 + i * 0.235), h * 0.5, w * 0.215, h * 0.17, h * 0.085); x.fill(); x.stroke(); fit(x, t, w * (0.1475 + i * 0.235), h * 0.585, h * 0.075, 900, '#fff', w * 0.19); });
      return;
    }
    fit(x, "'공룡' 검색 결과 3건", w * 0.04, h * 0.18, h * 0.055, 900, GREEN, w * 0.8, 'left');
    rows.forEach((r, i) => { const y = h * (0.24 + i * 0.25); x.globalAlpha = s.pick != null && s.pick !== i ? 0.35 : 1; x.fillStyle = '#fff'; x.strokeStyle = s.pick === i ? GREEN : '#b9c2bb'; x.lineWidth = s.pick === i ? 6 : 3; x.beginPath(); x.roundRect(w * 0.03, y, w * 0.94, h * 0.22, 10); x.fill(); x.stroke(); fit(x, r.title, w * 0.06, y + h * 0.07, h * 0.065, 900, '#21302a', w * 0.6, 'left'); fit(x, `${r.kind} · ${r.call}`, w * 0.06, y + h * 0.16, h * 0.048, 800, '#6b7680', w * 0.6, 'left'); x.fillStyle = r.state === '대출 가능' ? '#3a9a5a' : '#d9443a'; x.beginPath(); x.roundRect(w * 0.73, y + h * 0.06, w * 0.21, h * 0.1, h * 0.05); x.fill(); fit(x, r.state, w * 0.835, y + h * 0.11, h * 0.05, 900, '#fff', w * 0.18); x.globalAlpha = 1; });
  }, { at: [0, SY, SZ] });
  const at = (u, v) => [-W / 2 + u * W, SY + H / 2 - v * H, SZ + 0.002]; const rect = (u0, v0, u1, v1, name) => st.press([at(u0, v1), at(u1, v1), at(u1, v0), at(u0, v0)], name, { min: 60 });
  const guest = await livePerson(st, 'scarf', USER, -0.85, { lamp: 2.0 }) || plain(st, somebody(st, { coat: '#cdbb9a', at: USER, ry: -0.85, long: true, hair: surf('#4a3021', 0.6), k: 0.96 }));

  // ---------------------------------------------------------------- 1) 대답
  st.step(0); st.allow(); guest.tell('저기요, 조카에게 읽어 줄 공룡 책을 찾는데… 어디 있는지 모르겠어요.', '이용자'); st.hint('이용자가 책을 찾고 있어요. 뭐라고 할까요?');
  await ask(st, task.choice, { who: '이용자' }); guest.react('yes'); guest.tell('정말요? 고마워요!', '이용자'); await st.aim({ eye: [0.0, 1.46, 0.6], look: [0.0, 1.29, -0.1], fov: 50 }, 900);
  // ---------------------------------------------------------------- 2) 검색
  st.step(1); ui = { page: 'words', q: '' }; mon.redraw(); const keys = words.map((_, i) => rect(0.04 + i * 0.235, 0.5, 0.255 + i * 0.235, 0.67, 'word')); st.allow('word');
  st.hint('이용자가 찾는 책에 맞는 <em>검색어</em>를 눌러요'); st.guide('tap', keys[words.indexOf('공룡')]);
  for (;;) { const i = await Promise.race(keys.map((k, j) => st.tap(k.el, { slow: true, right: words[j] === '공룡' }).then(() => j))); if (words[i] === '공룡') break; st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">이용자는 <b>${words[i]}</b> 책이 아니라 <b>공룡</b> 책을 찾고 있어요</span>`, 2000); }
  st.stopGuide(); keys.forEach(k => k.remove());
  for (const ch of ['공', '공룡']) { ui.q = ch; mon.redraw(); sfx.tap(); await sleep(180); }
  const go = rect(0.75, 0.18, 0.96, 0.33, 'go'); st.allow('go'); st.hint('<em>검색</em> 버튼을 눌러요'); st.guide('tap', go); await st.tap(go.el); st.stopGuide(); go.remove(); sfx.ok(); say(st, '');
  // ---------------------------------------------------------------- 3) 결과
  st.step(2); ui = { page: 'list' }; mon.redraw(); const hits = rows.map((_, i) => rect(0.03, 0.24 + i * 0.25, 0.97, 0.46 + i * 0.25, 'row')); st.allow('row');
  st.hint('<em>조카에게 읽어 줄 수 있고</em>, <em>지금 빌릴 수 있는</em> 책을 골라요');
  for (;;) { const i = await Promise.race(hits.map((k, j) => st.tap(k.el, { slow: true, right: !!rows[j].ok }).then(() => j))); if (rows[i].ok) { ui.pick = i; break; } st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${rows[i].why}</span>`, 2400); }
  hits.forEach(k => k.remove()); mon.redraw(); sfx.ok(); await sleep(500); await st.aim({ eye: [-0.06, 1.46, 0.88], look: [0.1, 1.06, -0.02], fov: 54 }, 900); const call = RESULTS.find(r => r.ok).call;
  // ---------------------------------------------------------------- 4) 메모
  st.step(3); const pen = st.part({ geo: pencil, at: PEN, rot: [0, 0.6, 0], obj: 'pencil', min: 90, carry: { lift: 0.04 } }); st.allow('pencil');
  let shown = ''; const note = board(st, 0.074, 0.074, 300, (x, w, h, t = shown, done = false) => { x.clearRect(0, 0, w, h); x.fillStyle = '#fff3a8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e0cf6a'; x.lineWidth = 2; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(w * 0.08, h * (0.25 * i + 0.1)); x.lineTo(w * 0.92, h * (0.25 * i + 0.1)); x.stroke(); } fit(x, t, w / 2, h * 0.47, h * 0.17, 800, '#2a3a8a', w * 0.86); if (done) fit(x, '어린이 서가', w / 2, h * 0.76, h * 0.11, 700, '#6b4a26', w * 0.8); }, { at: [MEMO[0], T + 0.0085, MEMO[2]], rot: [-Math.PI / 2, 0, 0.2], rough: 0.8 });
  st.hint(`화면의 청구기호 <em>${call}</em>를 <em>연필</em>로 <em>메모지</em>에 적어요`); const m = st.xy([MEMO[0], T + 0.01, MEMO[2]]); st.zone('memo', m.x, m.y, 60, 40); st.guide('drag', pen, m);
  await st.drag(pen, { zones: [{ ...m, r: 110 }] }); st.stopGuide(); st.zone('memo'); pen.lock();
  for (let i = 1; i <= call.length; i++) { shown = call.slice(0, i); note.redraw(shown); await pen.to({ at: [MEMO[0] - 0.02 + i * 0.005, T + 0.02, MEMO[2] + 0.01], rx: -0.9, ry: 0.6, rz: 0 }, 70); if (call[i - 1] !== ' ') sfx.tap(); }
  note.redraw(call, true); await pen.to({ at: PEN, rx: 0, ry: 0.6, rz: 0 }, 260); await st.aim({ ...setup.view }, 800);
  // ---------------------------------------------------------------- 5) 건네기
  st.step(4); note.visible = false; const memo = st.part({ geo: g => g.box(0.076, 0.002, 0.076, 0, 0, 0, { c: [0.95, 0.88, 0.4], r: 0.8, m: 0, t: 0 }, { bev: 0 }), at: [MEMO[0], T + 0.0076, MEMO[2]], rot: [0, 0.2, 0], obj: 'memo', min: 90, carry: { lift: 0.06, rx: 0.8 } });
  board(st, 0.074, 0.074, 300, (x, w, h) => { x.fillStyle = '#fff3a8'; x.fillRect(0, 0, w, h); fit(x, call, w / 2, h * 0.47, h * 0.17, 800, '#2a3a8a', w * 0.86); fit(x, '어린이 서가', w / 2, h * 0.76, h * 0.11, 700, '#6b4a26', w * 0.8); }, { parent: memo.node, at: [0, 0.0012, 0], rot: [-Math.PI / 2, 0, 0], rough: 0.8 });
  st.allow('memo'); guest.pose('take', 600); st.hint('<em>메모</em>를 이용자에게 드려요'); const h = st.xy(HAND); st.zone('hand', h.x, h.y, 80, 60); st.guide('drag', memo, h);
  await st.drag(memo, { zones: [{ ...h, r: 140 }] }); st.stopGuide(); st.zone('hand'); memo.lock(); sfx.snap(); await memo.to({ at: [HAND[0], HAND[1] - 0.02, HAND[2] - 0.02], rx: 1.1, ry: -1.2, rz: 0 }, 220);
  guest.react('yes'); guest.tell('어린이 서가에서 이 번호를 찾으면 되는군요. 고마워요!', '이용자'); sfx.great(); await sleep(2200); say(st, '');
  await st.result({ head: '자료 찾기 끝! 🔎', rows: [['검색어', '공룡'], ['찾아 드린 책', `「${RESULTS.find(r => r.ok).title}」`], ['청구기호', call], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
