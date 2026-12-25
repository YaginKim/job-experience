// 작업 전 안전 점검 (사실적인 화면): 반장님 질문 → 연습용 마네킹에 보호구 4가지 입히기(이어폰·슬리퍼는 함정) → 점검표 서명.
import { sfx, sleep, anim, ease } from '../stage.js';
import { ask, say, shuffle, score } from '../kits/common.js';
import { STEPS, GEAR, TRAPS } from '../kits/fac-safety.js';
import { dummy, dummyHands, gloveOn, glove, boot, helmet, chinStrap, goggles, earphones, slippers, gearRack, clipboard } from '../../world/real/task-props.js';
import { paper, FONT } from './stage3.js';

const D = [-0.12, 0, 1.0]; const R = [1.14, 0, 0.85]; const YS = [0.42, 0.82, 1.22]; const SLOT = YS.flatMap(y => [-0.25, 0.25].map(x => [R[0] + x, y, R[2] + 0.04]));
const on = (x, y, z) => [D[0] + x, D[1] + y, D[2] + z];
const LOOK = { // on the shelf: [draw, rot, lift, carry], on the dummy: where
  helmet: { shape: helmet, rot: [0.05, 0.35, 0], up: 0.012, at: [on(0, 1.672, 0)], wear: [0, 0, 0] },
  goggles: { shape: goggles, rot: [0.1, 0.3, 0], up: 0.03, z: 0.08, at: [on(0, 1.628, 0.1)], wear: [0, 0, 0] },
  gloves: { shape: (g) => { g.at(-0.07, 0, 0, () => glove(g, 1), 0.2); g.at(0.07, 0, 0, () => glove(g, -1), -0.2); }, rot: [0.5, 0, 0], up: 0.06, at: [on(-0.262, 0.74, 0.03), on(0.262, 0.74, 0.03)] },
  shoes: { shape: (g) => { g.at(-0.07, 0, 0, () => boot(g), 0.08); g.at(0.07, 0, 0, () => boot(g), -0.08); }, rot: [0, 0.35, 0], up: 0, at: [on(0, 0.1, 0.05)] },
  buds: { shape: earphones, rot: [0.5, 0, 0], up: 0.05 }, slip: { shape: slippers, rot: [0.45, 0.2, 0], up: 0.06 },
};
export const setup = { icon: '🦺', sheet: '안전 점검 순서', steps: STEPS, view: { eye: [0.42, 1.32, 3.35], look: [0.42, 0.86, 1.0], fov: 45, table: 0.02, wall: 1.16, room: [-0.9, 0.4, 2.2, 3.9], center: [0.5, 0.9, 1.0], ext: 1.5 } };

export async function run(task, st) {
  const V = st.view; st.put(dummy, D); const hands = st.put(dummyHands, D); const rack = [st.put(g => gearRack(g, 1.0, 0.38, YS), R)]; const worn = { gloves: [-1, 1].map(s => st.put(gloveOn(s), D)) }; worn.gloves.forEach((m) => { m.visible = false; });
  const slots = shuffle(SLOT); const things = [...GEAR, ...TRAPS].map((g, i) => {
    const L = LOOK[g.key]; const s = slots[i]; const p = st.part({ geo: L.shape, at: [s[0], s[1] + L.up, s[2] + (L.z || 0)], rot: L.rot, obj: 'gear', tag: g.name, min: 130, carry: { lift: 0.02, ...(L.wear ? { rx: 0, ry: 0, rz: 0 } : {}) } }); return { ...g, L, piece: p, home: p.home() };
  });

  // ---------------------------------------------------------------- 1) 반장님 질문
  st.step(0); st.allow(); st.hint('<em>반장님</em>의 질문에 알맞게 대답해요'); await ask(st, task.choice, { who: '반장님' }); say(st, '좋아요. 그럼 선반에서 보호구를 챙겨, 연습용 마네킹에 바르게 입혀 봐요!', '반장님'); await sleep(1900); say(st, '');

  // ---------------------------------------------------------------- 2) 보호구 입히기
  st.step(1); st.allow('gear'); st.hint('선반에서 <em>보호구</em>를 골라 마네킹 몸의 <em>알맞은 곳</em>에 끌어 놓아요<small>작업에 필요 없는 물건도 섞여 있어요</small>');
  const BODY = { ...st.xy(on(0, 0.95, 0)), r: 320 }; const first = things.find(t => t.key === 'helmet'); st.guide('drag', first.piece, st.xy(first.L.at[0])); let over = false;
  await new Promise((res) => {
    let left = GEAR.length;
    for (const g of things.filter(t => t.at)) {
      (async () => {
        const spots = g.L.at.map(a => st.xy(a));
        await st.drag(g.piece, { zones: spots.map(a => ({ ...a, r: Math.max(80, g.r) })), wrongDrop: (at) => { if (Math.hypot(at.x - BODY.x, (at.y - BODY.y) * 0.75) < 230) st.toast(`<span class="hs-warn"><b>${g.name}</b>은(는) 거기가 아니에요. 어디를 지켜 주는 걸까요?</span>`, 1500); return false; } });
        st.stopGuide(); g.piece.lock(); g.piece.tag?.remove(); g.piece.tag = null;
        if (g.L.wear) { await g.piece.to({ at: g.L.at[0], rx: 0, ry: 0, rz: 0 }, 220); if (g.key === 'helmet') g.piece.add(chinStrap, { loose: true }); }
        else if (g.key === 'gloves') { g.piece.hide(); hands.visible = false; worn.gloves.forEach((m) => { m.visible = true; }); } else { g.piece.hide(); st.put((q) => { for (const s of [-1, 1]) q.at(s * 0.095, 0.0, 0, () => boot(q, true), s * 0.06); }, on(0, 0.012, 0)); }
        sfx.snap(); st.sparkle(spots[0].x, spots[0].y); st.floatText(spots[0].x, Math.max(90, spots[0].y - 70), `${g.name} 착용!`); if (--left === 0) res();
      })();
    }
    for (const t of things.filter(x => !x.at)) (async () => { for (;;) { await st.drag(t.piece, { zones: [BODY], cancel: () => over, right: -1 }); if (over) return; st.stopGuide(); st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${t.msg}</span>`, 2200); await t.piece.to(t.home, 420, ease.back); } })();
  });
  over = true; st.stopGuide(); sfx.ok(); await sleep(700);

  // ---------------------------------------------------------------- 3) 점검표 서명
  let ink = -1; const PTS = []; for (let i = 0; i <= 120; i++) { const t = i / 120; PTS.push([150 + t * 300, 735 + Math.sin(t * 24) * 26 * (1 - t * 0.5) + Math.sin(t * 9) * 12]); }
  const page = V.sheet(600, 800, (x, w, h) => {
    x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = '#1f2a33'; x.font = FONT(58, 800); x.fillText('안전 점검표', w / 2, 120); x.fillRect(40, 150, w - 80, 4);
    GEAR.forEach((g, i) => { const y = 236 + i * 100; x.textAlign = 'left'; x.fillStyle = '#1f2a33'; x.font = FONT(50, 700); x.fillText(g.name, 70, y); x.strokeStyle = '#1f2a33'; x.lineWidth = 5; x.strokeRect(w - 130, y - 48, 58, 58); x.strokeStyle = '#1f8a4c'; x.lineWidth = 11; x.beginPath(); x.moveTo(w - 122, y - 20); x.lineTo(w - 102, y + 2); x.lineTo(w - 62, y - 56); x.stroke(); x.strokeStyle = '#d5d2c6'; x.lineWidth = 2; x.beginPath(); x.moveTo(50, y + 34); x.lineTo(w - 50, y + 34); x.stroke(); });
    x.setLineDash([16, 10]); x.strokeStyle = '#b8942a'; x.lineWidth = 5; x.fillStyle = '#fff6d6'; x.fillRect(60, 660, w - 120, 116); x.strokeRect(60, 660, w - 120, 116); x.setLineDash([]); if (ink < 0) { x.textAlign = 'center'; x.fillStyle = '#8a6c14'; x.font = FONT(42, 800); x.fillText('여기를 눌러 서명', w / 2, 734); }
    else { x.strokeStyle = '#1b3a8c'; x.lineWidth = 7; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); PTS.slice(0, Math.max(2, Math.round(ink * PTS.length))).forEach(([a, b], i) => (i ? x.lineTo(a, b - 18) : x.moveTo(a, b - 18))); x.stroke(); }
  });
  for (const t of things) if (!t.at) t.piece.lock().hide(); rack.forEach((m) => { m.visible = false; });
  const AT = [0.83, 1.12, 2.3]; const board = st.part({ at: [AT[0], 0.1, AT[2]], rot: [-0.18, -0.12, 0], obj: 'sign' }); board.add(g => clipboard(g, 0.36, 0.48)); board.add(paper(0.36, 0.48), { paper: page });
  st.step(2); await board.to({ at: AT }, 520, ease.out); st.allow('sign'); st.hint('보호구를 모두 입혔어요. <em>점검표</em>에 <em>서명</em>해요'); const sg = st.xy([AT[0], AT[1] - 0.19, AT[2] + 0.03]); st.guide('tap', sg); await st.tap(board.el); st.stopGuide(); board.lock();
  await anim(800, (k) => { ink = k; page.redraw(); }); sfx.great(); const b = st.xy(on(0, 1.2, 0)); st.sparkle(b.x, b.y); say(st, '좋아요! 이제 안전하게 작업을 시작해요.', '반장님'); await sleep(1500); say(st, '');

  await st.result({ head: '안전 점검 끝! 🦺', rows: [['입은 보호구', '안전모 · 보안경 · 안전 장갑 · 안전화'], ['안 쓴 것', '이어폰 · 슬리퍼'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}