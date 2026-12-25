// 알레르기 학생 확인 (사실적인 화면): 어떻게 할지 정하기 → 명단에서 찾기 → 이름표 식판마다 알맞은 반찬. 순서와 점수는 ../kits/meal-allergy.js와 같아요.
import { draw as drawn } from './stage3.js';
import { sfx, sleep } from '../stage.js';
import { KIDS, STEPS } from '../kits/meal-allergy.js';
import { ask, say, score, shuffle, josa } from '../kits/common.js';
import { M, SERVE, foodPan, mealTray, bench } from '../../world/real/meal-props.js';
import { helping, tongs, wellAt } from '../../world/real/meal-tools.js';
import { FONT, HALF, board, card, signs } from './lib/meal.js';

const D = SERVE.T; const DESK = { y: 0.8, z: 1.0 }; const TX = i => (i - 2) * 0.425; const PANS = { alt: { i: 2, food: 'egg', name: '대체 반찬 (달걀)', ink: '#1d6b4f' }, peanut: { i: 3, food: 'peanut', name: '땅콩 소스 무침', ink: '#a3481d' } };
const LIST = { at: [-0.62, 1.24, 0.28], w: 0.92, h: 0.6, a: 0.16 }; const onList = (u, v) => { const q = (0.5 - v) * LIST.h; return [LIST.at[0] + (u - 0.5) * LIST.w, LIST.at[1] + q * Math.cos(LIST.a), LIST.at[2] - q * Math.sin(LIST.a)]; }; const R0 = 0.23; const RH = 0.148;
export const setup = { icon: '⚠', sheet: '알레르기 확인 순서', steps: STEPS, view: { eye: [0, 2.0, 2.36], look: [0, 0.92, 0.42], fov: 50, table: D, wall: 0, clear: true, room: [-1.5, 0.5, 1.5, 2.5], center: [0, 0.85, 0.6], ext: 1.5 } };

function paint(x, w, h, kids, marks = []) {
  x.fillStyle = '#fdfdfb'; x.fillRect(0, 0, w, h); x.fillStyle = '#c0302a'; x.fillRect(0, 0, w, h * 0.19); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.font = FONT(h * 0.115, 800); x.fillText('알레르기 명단', w / 2, h * 0.1);
  kids.forEach((k, i) => { const y = h * (R0 + RH * (i + 0.5)); if (marks.includes(i)) { x.fillStyle = '#ffdcd6'; x.fillRect(w * 0.02, y - h * RH * 0.46, w * 0.96, h * RH * 0.92); } x.strokeStyle = '#c9d1d8'; x.lineWidth = 2; x.beginPath(); x.moveTo(w * 0.02, y + h * RH * 0.5); x.lineTo(w * 0.98, y + h * RH * 0.5); x.stroke(); x.font = FONT(h * 0.1, 800); x.textAlign = 'left'; x.fillStyle = '#20262c'; x.fillText(k.name, w * 0.07, y); x.textAlign = 'right'; x.fillStyle = k.allergy === '없음' ? '#8b959e' : '#c0302a'; x.fillText(k.allergy, w * 0.93, y); if (marks.includes(i)) { x.textAlign = 'center'; x.fillText('✔', w * 0.52, y); } });
}

export async function run(task, st) {
  const V = st.view; const kids = shuffle(KIDS); st.put(g => bench(g, 2.2, 0.5, DESK.y), [0, 0, DESK.z]); const pans = [['rice', 0], ['soup', 1], ['egg', 2], ['peanut', 3]]; for (const [k, i] of pans) st.put(g => foodPan(g, k), [SERVE.wells[i], D + 0.0015, SERVE.wz]);
  signs(st, { 2: ['대체 반찬', '#1d6b4f'], 3: ['땅콩 무침', '#a3481d'] }); for (const p of Object.values(PANS)) card(st, p.name, 0.44, 0.085, [SERVE.wells[p.i], D + 0.05, SERVE.wz - SERVE.gd / 2 - 0.04], { ink: p.ink }); card(st, '오늘 반찬: 땅콩 소스 무침', 1.0, 0.13, [0.62, 1.36, 0.14], { back: '#fff3c9', ink: '#6b4a1c', rot: [-LIST.a, 0, 0] });
  st.put(g => { g.box(LIST.w + 0.03, LIST.h + 0.03, 0.012, 0, -LIST.h / 2 - 0.015, -0.008, M.steel, { bev: 0.003 }); for (const a of [-1, 1]) g.rod([a * 0.3, -LIST.h / 2, -0.01], [a * 0.3, -LIST.h / 2 - 0.06, 0.0], 0.008, M.tube, { seg: 10 }); }, LIST.at, [-LIST.a, 0, 0]); const marks = []; const list = board(st, LIST.w, LIST.h, 1100, (x, w, h) => paint(x, w, h, kids, marks), { at: LIST.at, rot: [-LIST.a, 0, 0] });
  const trays = kids.map((k, i) => { const t = V.group(); t.position.set(TX(i), DESK.y, DESK.z - 0.04); V.mesh(drawn(g => { mealTray(g); for (const [f, w, q] of [['rice', 'rice', 1], ['soup', 'soup', 1], ['kimchi', 'a', 1], ['broc', 'c', 0.6]]) { const [x, y, z] = wellAt(w); g.at(x, y, z, () => helping(g, f, q, i + 3)); } }), { parent: t }); card(st, k.name, 0.2, 0.056, [0, 0.018, 0.178], { rot: [-0.75, 0, 0], parent: t }); return t; });

  // ---------------------------------------------------------------- 1) 대답
  st.step(0); st.allow(); st.hint('오늘 반찬에 <em>땅콩</em>이 들어가요. 어떻게 할까요?'); await ask(st, task.choice, { who: '상황' }); await sleep(1400); say(st, '');

  // ---------------------------------------------------------------- 2) 명단
  st.step(1); st.allow('row'); st.hint('<em>알레르기 명단</em>에서 <em>땅콩 알레르기</em>가 있는 학생을 모두 눌러 표시해요'); const need = kids.filter(k => k.peanut).length;
  const rows = kids.map((_, i) => st.press([[0.02, i], [0.98, i], [0.98, i + 1], [0.02, i + 1]].map(([u, n]) => onList(u, R0 + RH * n)), 'row', { pad: 0, min: 40 }));
  st.help(() => ({ kind: 'tap', a: rows[kids.findIndex((k, i) => k.peanut && !marks.includes(i))], slow: true })); await new Promise((res) => { kids.forEach((k, i) => { const { el } = rows[i]; const h = (e) => { e.preventDefault(); if (!k.peanut) { sfx.tap(); st.toast(k.allergy === '없음' ? `<b>${k.name}</b>${josa(k.name, '은/는')} 알레르기가 없어요` : `<b>${k.name}</b>${josa(k.name, '은/는')} <b>${k.allergy}</b> 알레르기예요. 오늘 반찬과는 상관없어요`, 1600); return; } el.removeEventListener('pointerdown', h); el.removeAttribute('data-obj'); marks.push(i); list.redraw(); sfx.ok(); if (marks.length >= need) res(); }; el.addEventListener('pointerdown', h); }); }); rows.forEach(r => r.remove()); await sleep(250);

  // ---------------------------------------------------------------- 3) 반찬
  st.step(2); st.allow('side'); st.hint('식판 <em>이름표</em>를 보고 반찬을 놓아요. <em>땅콩 알레르기</em> 학생은 <em>대체 반찬</em>, 나머지는 <em>땅콩 소스 무침</em>'); const [wx, wy, wz] = wellAt('b'); const cup = i => [TX(i) + wx, DESK.y + wy, DESK.z - 0.04 + wz]; const zones = kids.map((_, i) => ({ ...st.xy([TX(i), DESK.y + 0.02, DESK.z - 0.04]), r: 92 })); let filled = 0; let finish; const all = new Promise((r) => { finish = r; });
  const grip = Object.fromEntries(Object.entries(PANS).map(([kind, b]) => { const home = { at: [SERVE.wells[b.i], D + 0.0, SERVE.wz + 0.06], rx: 0, ry: 0, rz: 0 }; const p = st.part({ geo: tongs, at: home.at, obj: 'side', floor: DESK.y, wall: -0.1, carry: { lift: 0.12 }, min: 120 }); p.load = p.add(g => helping(g, b.food, 0.7), { at: [0, -0.012, 0], loose: true }); p.load.scale.setScalar(0.8); return [kind, { p, home, ...b }]; })); for (const g of Object.values(grip)) g.p.floor = D - 0.02; st.guide('drag', grip.alt.p, zones[kids.findIndex(k => k.peanut)]);
  const serve = async (kind) => {
    const { p, home, food } = grip[kind]; p.path = (x, y) => { const q = st.lens.fold(x, y, { floor: DESK.y + 0.13, wall: -0.1 }); return q[2] > 0.55 ? q : st.lens.fold(x, y, { floor: D + 0.1, wall: -0.1 }); };
    while (filled < kids.length) {
      const z = await st.drag(p, { zones, cancel: () => filled >= kids.length, right: () => zones.findIndex((q, j) => !q.used && (kind === 'alt') === !!kids[j].peanut) }); st.stopGuide(); const k = kids[z]; if (!k) return; const ok = kind === 'alt' ? !!k.peanut : !k.peanut;
      if (!ok) { st.addMistake(); sfx.no(); st.toast(kind === 'peanut' ? `<span class="hs-warn">위험해요! <b>${k.name}</b>${josa(k.name, '은/는')} <b>땅콩 알레르기</b>가 있어요. 대체 반찬을 줘야 해요</span>` : `<span class="hs-warn"><b>${k.name}</b>${josa(k.name, '은/는')} 땅콩 알레르기가 없어요. 대체 반찬은 알레르기 학생 몫이에요</span>`, 2400); await p.to(home, 320); continue; }
      zones[z].used = true; const c = cup(z); await p.to({ at: [c[0], c[1] + 0.04, c[2]], rx: 0, ry: 0 }, 150); V.mesh(drawn(g => helping(g, food, 1, z + 2)), { parent: trays[z], at: [wx, wy, wz] }); p.load.visible = false; sfx.snap(); filled += 1; await sleep(90); if (filled >= kids.length) { p.lock(); await p.to(home, 260); finish(); return; } await p.to(home, 260); p.load.visible = true;
    }
  };
  serve('peanut'); serve('alt'); await all; kids.forEach((k, i) => { if (k.peanut) card(st, '땅콩 ✕', 0.15, 0.05, [0, 0.075, -0.15], { rot: [-0.5, 0, 0], back: '#d5362c', ink: '#ffffff', parent: trays[i] }); }); void HALF;
  sfx.great(); const c = st.xy([0, DESK.y + 0.1, DESK.z]); st.floatText(c.x, c.y - 150, '알레르기 학생 식판 준비 완료!'); await sleep(1300);
  await st.result({ head: '알레르기 확인 끝! ⚠', rows: [['땅콩 알레르기', kids.filter(k => k.peanut).map(k => k.name).join(', ')], ['대체 반찬', `${need}명`], ['땅콩 소스 무침', `${kids.length - need}명`], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
