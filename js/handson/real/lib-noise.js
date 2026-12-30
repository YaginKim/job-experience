// 시끄러운 열람실 (사실적인 화면): 열람 테이블의 소음계가 빨갛게 올라가요 → 떠드는 학생들에게 조용히 다가가기 →
// 어떻게 말할지 고르기 → 스터디룸 안내판에서 비어 있는 방 고르기 → 학생들이 스터디룸으로 가고 조용해져요. 순서와 점수는 ../kits/lib-noise.js와 같아요.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/lib-noise.js';
import { ask, say, shuffle, score } from '../kits/common.js';
import { surf, MAT } from '../../world/real/geo.js';
import { chair } from '../../world/real/lib-props.js';
import { aBoard, noiseMeter, sitter } from '../../world/real/lib-tools.js';
import { somebody } from './lib/meal.js';
import { board, fit, book, DARK, GREEN, SPINE_COLORS } from './lib/lib.js';
import { livePerson, plain } from './lib/people.js';

const T = 0.73; const KIDS = [{ x: -0.9, c: '#e0a030', who: 'stripe' }, { x: -0.38, c: '#4f9a5a', long: true, who: 'pink' }, { x: 0.14, c: '#2f6aa5', who: 'red' }]; const USERS = [{ x: 0.42, c: '#b8457a', long: true, who: 'photo' }, { x: 0.96, c: '#5f7080', who: 'leather' }];
const AB = [1.55, 0, 0.55]; const ABR = -0.55; const METER = [-0.15, T, 0.2]; const CHATTER = ['와하하!', '진짜?!', '대박!', '하하하', '그래서?!'];
const SEAT = 0.45; const FAB = c => surf(c, 0.95, 0, MAT.FABRIC);
export const setup = { icon: '🤫', sheet: '열람실 안내 순서', steps: STEPS, view: { eye: [0.0, 1.7, 2.35], look: [0.2, 0.9, -0.1], fov: 62, clear: true, room: [-1.6, -1.6, 2.2, 2.8], center: [0, 0.9, 0], ext: 1.8 } };

export async function run(task, st) {
  const rooms = shuffle([{ name: '스터디룸 A', busy: true }, { name: '스터디룸 B', busy: false }, { name: '스터디룸 C', busy: true }]);
  const chairs = KIDS.map(k => st.put(g => chair(g, k.x, -0.62, 0))); USERS.forEach(u => { st.put(g => chair(g, u.x, 0.62, Math.PI)); }); st.hint('열람실로 들어가요…');
  const seated = async (p, z, ry, o) => { const live = await livePerson(st, p.who, [p.x, 0, z], ry, { sit: SEAT, arms: 'table', ...o }); if (live) return live; const mesh = st.put(g => sitter(g, { sweater: FAB(p.c), long: p.long }), [p.x, 0, z], [0, ry, 0]); return plain(st, { mesh, react: async () => {} }); };
  const [kids] = await Promise.all([Promise.all(KIDS.map(k => seated(k, -0.32, 0))), Promise.all(USERS.map(u => seated(u, 0.32, Math.PI)))]); kids.forEach((k, i) => { k.smile(0.8, 10); k.look?.([24, i ? -18 : 14, -26][i], 10); });
  for (const [x, z, r] of [[-0.6, -0.15, 0.3], [-0.2, -0.2, -0.2], [0.55, 0.15, 0.1], [0.85, 0.2, -0.3]]) { const p = book(st, { title: '', call: '', color: SPINE_COLORS[Math.floor((x + 1) * 5) % SPINE_COLORS.length], w: 0.02, h: 0.24, d: 0.17 }, { at: [x, T + 0.01, z], rot: [0, r, Math.PI / 2] }); p.lock(); }
  st.put(g => noiseMeter(g), METER); let level = 0.92;
  const meter = board(st, 0.12, 0.028, 300, (x, w, h, v = level) => { x.fillStyle = '#101614'; x.fillRect(0, 0, w, h); const n = 12; for (let i = 0; i < n; i++) { const on = i / n < v; x.fillStyle = on ? (i > 7 ? '#ff4a3a' : i > 4 ? '#ffb030' : '#5ad06a') : '#26302b'; x.fillRect(w * (0.04 + i * 0.077), h * 0.2, w * 0.06, h * 0.6); } }, { at: [METER[0], T + 0.052, METER[2] + 0.0305], rough: 0.2 });
  const ab = st.put(g => aBoard(g), AB, [0, ABR, 0]);
  board(st, 0.52, 0.72, 600, (x, w, h) => { x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, w, h); x.fillStyle = DARK; x.fillRect(0, 0, w, h * 0.14); fit(x, '그룹 스터디룸', w / 2, h * 0.07, h * 0.06, 900, '#fff', w * 0.9); fit(x, '오늘 예약 현황', w / 2, h * 0.19, h * 0.04, 800, '#6b7680', w * 0.9); rooms.forEach((r, i) => { const y = h * (0.26 + i * 0.22); x.fillStyle = r.busy ? '#fde3df' : '#e2f2d6'; x.strokeStyle = r.busy ? '#d9443a' : GREEN; x.lineWidth = 5; x.beginPath(); x.roundRect(w * 0.06, y, w * 0.88, h * 0.18, 14); x.fill(); x.stroke(); fit(x, r.name, w * 0.1, y + h * 0.09, h * 0.05, 900, '#21302a', w * 0.5, 'left'); fit(x, r.busy ? '사용 중' : '비어 있음', w * 0.9, y + h * 0.09, h * 0.045, 900, r.busy ? '#b3261e' : GREEN, w * 0.34, 'right'); }); fit(x, '조용히 이야기할 땐 스터디룸으로', w / 2, h * 0.94, h * 0.035, 800, '#3b4a40', w * 0.9); }, { parent: ab, at: [0, 0.88, 0.0115], rough: 0.6 });
  const onBoard = (u, v) => { const lx = -0.26 + u * 0.52; const ly = 0.88 + 0.36 - v * 0.72; const c = Math.cos(ABR); const s = Math.sin(ABR); return [AB[0] + lx * c + 0.014 * s, ly, AB[2] - lx * s + 0.014 * c]; };
  let alive = true; const tick = setInterval(() => { if (!alive || !st.root.isConnected) return; meter.redraw(Math.max(0.05, Math.min(1, level + (Math.random() - 0.5) * 0.14))); }, 150);
  let talk = 0; const chat = setInterval(() => { if (!alive || !st.root.isConnected || level < 0.6) return; const k = KIDS[talk % KIDS.length]; talk += 1; const q = st.xy([k.x, 1.72, -0.32]); st.floatText(q.x, q.y, CHATTER[talk % CHATTER.length]); kids[(talk - 1) % KIDS.length].speak(850); }, 900);
  try {
    // -------------------------------------------------------------- 1) 다가가기
    st.step(0); const group = st.press([[-1.05, 0.5, -0.3], [0.3, 0.5, -0.3], [0.3, 1.7, -0.3], [-1.05, 1.7, -0.3]], 'group', { min: 120 }); st.allow('group');
    st.hint('열람실이 시끄러워요. <em>떠드는 학생들</em>에게 조용히 다가가요 <small>멀리서 소리치지 않아요</small>'); st.guide('tap', group); await st.tap(group.el); st.stopGuide(); group.remove();
    level = 0.75; await st.aim({ eye: [-0.35, 1.5, 0.95], look: [-0.35, 1.05, -0.45], fov: 56 }, 1200);
    // -------------------------------------------------------------- 2) 말하기
    st.step(1); st.allow(); st.hint('학생들에게 뭐라고 말할까요?'); await ask(st, task.choice, { who: '상황' }); level = 0.45;
    kids.forEach(k => k.look?.(0, 400)); kids[1].tell('아, 죄송해요! 그런데 같이 할 숙제가 있어서요… 어디서 얘기하면 돼요?', '학생들'); await sleep(2200); say(st, '');
    await st.aim({ eye: [0.55, 1.55, 1.75], look: [1.2, 0.95, 0.2], fov: 56 }, 1000);
    // -------------------------------------------------------------- 3) 스터디룸
    st.step(2); const rows = rooms.map((_, i) => st.press([onBoard(0.06, 0.26 + i * 0.22), onBoard(0.94, 0.26 + i * 0.22), onBoard(0.94, 0.44 + i * 0.22), onBoard(0.06, 0.44 + i * 0.22)], 'room', { min: 70 })); st.allow('room');
    st.hint('<em>스터디룸 안내판</em>에서 지금 <em>비어 있는 방</em>을 눌러 안내해요');
    let free = -1; for (;;) { const i = await Promise.race(rows.map((r, j) => st.tap(r.el, { slow: true, right: !rooms[j].busy }).then(() => j))); if (!rooms[i].busy) { free = i; break; } st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn"><b>${rooms[i].name}</b>은(는) 다른 사람들이 <b>사용 중</b>이에요</span>`, 2000); }
    rows.forEach(r => r.remove()); sfx.ok(); say(st, `${rooms[free].name}가 비어 있어요. 거기서는 이야기해도 괜찮아요.`, '나'); await sleep(1500); kids.forEach(k => k.react('yes')); kids[2].tell('고맙습니다! 그쪽으로 갈게요.', '학생들');
    await st.aim({ eye: [0.0, 1.7, 2.35], look: [0.2, 0.9, -0.1], fov: 62 }, 900);
    // the students get up and walk off towards the study rooms
    await Promise.all(kids.map(async (k, i) => {
      if (k.plain) { k.mesh.visible = false; const w = somebody(st, { coat: KIDS[i].c, long: KIDS[i].long, at: [KIDS[i].x, 0, -0.95], ry: Math.PI / 2, k: 0.95 }); await sleep(i * 220); await w.walk(2.6, 1800); w.mesh.visible = false; return; }
      await sleep((2 - i) * 420); k.pose('rest', 500); const c = chairs[i]; await Promise.all([k.stand(650), anim(650, (t) => { c.position.z = -0.36 * t; })]); await k.spin(Math.PI / 2, 380); await k.walk(3.0, k.mesh.position.z, (3.0 - KIDS[i].x) * 700, Math.PI / 2); k.hide();
    }));
    level = 0.1; sfx.thud(); say(st, ''); const q = st.xy([0.6, 1.5, 0.3]); st.floatText(q.x, q.y, '조용해졌어요 😊'); sfx.great(); await sleep(1400);
  } finally { alive = false; clearInterval(tick); clearInterval(chat); }
  await st.result({ head: '열람실이 조용해졌어요! 🤫', rows: [['한 일', '다가가서 부드럽게 설명하기'], ['안내한 곳', '비어 있는 그룹 스터디룸'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
