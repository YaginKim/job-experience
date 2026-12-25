// 독서 행사 포스터 게시 (사실적인 화면): 게시판에서 기간이 끝난 포스터를 떼어 종이 재활용함에(아직 기간인 포스터를 떼면 실수)
// → 새 포스터를 빈자리에 대기 → 손잡이로 기울기를 맞춰 수평계 공기 방울을 가운데로 → 네 귀퉁이에 압정. 순서와 점수는 ../kits/lib-poster.js와 같아요.
import { sfx, sleep, ease, clamp } from '../stage.js';
import { STEPS } from '../kits/lib-poster.js';
import { shuffle, score } from '../kits/common.js';
import { surf } from '../../world/real/geo.js';
import { wasteBin } from '../../world/real/meal-tools.js';
import { L } from '../../world/real/lib-props.js';
import { pushPin, spiritLevel } from '../../world/real/lib-tools.js';
import { board, fit, draw, DARK } from './lib/lib.js';

const BY = 1.55; const BZ = -0.0235; const PW = 0.32; const PH = 0.44; const SLOTS = [-0.46, 0, 0.46]; const BIN = [0.98, 0.62, 0.2]; const SHOW = [-0.47, 1.12, 0.45];
const md = d => `${d.getMonth() + 1}월 ${d.getDate()}일`; const day = n => new Date(Date.now() + n * 86400000);
const PAPER = surf('#f6f3ea', 0.8);
export const setup = { icon: '📌', sheet: '포스터 게시 순서', steps: STEPS, view: { eye: [0.08, 1.54, 1.76], look: [0.08, 1.44, 0], fov: 44, table: 0.3, wall: 0.0, clear: true, room: [-1.4, -0.2, 1.6, 2.2], center: [0, 1.2, 0.4], ext: 1.4 } };

function poster(st, o, at, obj) {
  const p = st.part({ geo: g => g.box(PW, PH, 0.0015, 0, -PH / 2, 0, PAPER, { bev: 0 }), at, obj, min: 110, carry: { lift: 0.02 } });
  board(st, PW, PH, 640, (x, w, h) => {
    x.fillStyle = o.color; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.arc(w * 0.72, h * 0.55, w * 0.42, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.arc(w * 0.2, h * 0.7, w * 0.25, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.fillRect(w * 0.07, h * 0.06, w * 0.86, h * 0.2); fit(x, o.title, w / 2, h * 0.13, h * 0.06, 900, '#21302a', w * 0.8); fit(x, o.sub, w / 2, h * 0.215, h * 0.035, 800, '#6b7680', w * 0.8);
    x.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 5; i++) { x.fillRect(w * (0.2 + i * 0.13), h * (0.42 + (i % 2) * 0.04), w * 0.08, h * 0.16); }
    x.fillStyle = '#fff'; x.fillRect(w * 0.04, h * 0.69, w * 0.92, h * 0.25); fit(x, '행사 기간', w / 2, h * 0.735, h * 0.045, 800, '#4c5760', w * 0.6); fit(x, `${o.until}까지`, w / 2, h * 0.855, h * 0.13, 900, '#c0392b', w * 0.88);
  }, { parent: p.node, at: [0, 0, 0.0009], rough: 0.7 });
  return p;
}

export async function run(task, st) {
  const today = new Date();
  st.put(g => g.box(1.4, 0.75, 0.001, 0, -0.375, 0, surf('#5c7a4e', 0.9, 0), { bev: 0 }), [0, BY, -0.0262]); // the felt, lit like the posters so its colour reads in this close view
  board(st, 0.5, 0.07, 500, (x, w, h) => { x.fillStyle = DARK; x.fillRect(0, 0, w, h); fit(x, `행사 게시판 · 오늘은 ${md(today)}`, w / 2, h / 2, h * 0.5, 900, '#fff', w * 0.92); }, { at: [0, BY + 0.285, BZ + 0.003], rough: 0.5 });
  st.put(g => wasteBin(g, -1), BIN); st.put(g => { g.cyl(0.18, BIN[1] - 0.03, 0, 0, 0, L.dark, { seg: 24 }); g.cyl(0.2, 0.03, 0, BIN[1] - 0.03, 0, L.oak, { seg: 28 }); }, [BIN[0], 0, BIN[2]]); board(st, 0.26, 0.06, 360, (x, w, h) => { x.fillStyle = '#2f6fb5'; x.fillRect(0, 0, w, h); fit(x, '종이 재활용', w / 2, h / 2, h * 0.6, 900, '#fff', w * 0.9); }, { at: [BIN[0] - 0.06, BIN[1] + 0.45, BIN[2] + 0.182], rot: [0, -0.32, 0], rough: 0.5 });
  const olds = shuffle([{ title: '그림책 읽어 주기', sub: '매주 토요일', until: md(day(12)), old: false, color: '#f0a830' }, { title: '가을 시 낭송회', sub: '어린이 열람실', until: md(day(-5)), old: true, color: '#c8553d' }, { title: '도서관 견학', sub: '단체 신청', until: md(day(30)), old: false, color: '#4f9a5a' }]);
  const gap = olds.findIndex(o => o.old); const pins = [];
  const pinAt = (x, y, k, parent) => { const m = st.view.mesh(draw(g => pushPin(g, k)), { parent, at: [x, y, 0.0015] }); pins.push(m); return m; };
  const parts = olds.map((o, i) => { const p = poster(st, o, [SLOTS[i], BY, BZ], 'poster'); [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([a, b], k) => pinAt(a * (PW / 2 - 0.015), b * (PH / 2 - 0.015), k + i, p.node)); p.home = [SLOTS[i], BY, BZ]; return p; });

  // ---------------------------------------------------------------- 1) 지난 포스터
  st.step(0); st.allow('poster'); st.hint(`오늘은 <em>${md(today)}</em>이에요. <em>기간이 끝난 포스터</em>를 떼어 <em>종이 재활용</em>에 넣어요`);
  const bz = [{ ...st.xy([BIN[0], BIN[1] + 0.62, BIN[2]]), r: 150 }]; st.zone('bin', bz[0].x, bz[0].y, 80, 50); let removed = false;
  parts.forEach(async (p, i) => { if (olds[i].old) return; for (;;) { await st.drag(p, { zones: bz, cancel: () => removed, right: -1 }); if (removed) return; st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">이 포스터는 <b>${olds[i].until}까지</b>라서 아직 행사 기간이에요. 떼면 안 돼요!</span>`, 2400); await p.to({ at: p.home, rx: 0, ry: 0, rz: 0 }, 320, ease.back); } });
  await st.drag(parts[gap], { zones: bz, right: 0, slow: true }); removed = true; parts.forEach(p => p.lock()); st.zone('bin');
  const op = parts[gap]; await op.to({ at: [BIN[0], BIN[1] + 0.78, BIN[2]], rx: -0.4, ry: 0, rz: 0.3 }, 220); sfx.snap(); await op.to({ at: [BIN[0], BIN[1] + 0.42, BIN[2]] }, 180); op.hide();
  // ---------------------------------------------------------------- 2) 새 포스터
  st.step(1); const tilt = (Math.random() < 0.5 ? -1 : 1) * (0.12 + Math.random() * 0.07);
  const np = poster(st, { title: '겨울 독서 축제', sub: '책 읽고 도장 받기', until: md(day(40)), color: '#2f6fb5' }, SHOW, 'newp'); np.set({ ry: 0.45, rx: -0.1 }); st.allow('newp');
  st.hint('새 <em>독서 행사 포스터</em>를 게시판의 <em>빈자리</em>에 대요'); const g0 = st.xy([SLOTS[gap], BY, BZ]); st.zone('gap', g0.x, g0.y, 90, 120); st.guide('drag', np, g0);
  await st.drag(np, { zones: [{ ...g0, r: 160 }] }); st.stopGuide(); st.zone('gap'); np.lock(); await np.to({ at: [SLOTS[gap], BY, BZ + 0.002], rx: 0, ry: 0, rz: tilt }, 260, ease.out); sfx.snap();
  // ---------------------------------------------------------------- 3) 수평
  st.step(2); const lvl = st.view.mesh(draw(g => spiritLevel(g, 0.3)), { parent: np.node, at: [0, 0.012, 0.014] });
  const vial = board(st, 0.06, 0.012, 240, (x, w, h, off = 0, ok = false) => { x.fillStyle = ok ? '#cfeec0' : '#e6f2c8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#21302a'; x.lineWidth = 3; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * w * 0.09, 0); x.lineTo(w / 2 + s * w * 0.09, h); x.stroke(); } x.fillStyle = ok ? '#3a9a5a' : '#ffffff'; x.strokeStyle = '#21302a'; x.lineWidth = 2; x.beginPath(); x.ellipse(w / 2 + off * w * 0.4, h / 2, w * 0.08, h * 0.36, 0, 0, 7); x.fill(); x.stroke(); }, { parent: lvl, at: [0, 0.0185, 0.0092], rough: 0.2 });
  const cx = SLOTS[gap]; const cy = BY; await st.aim({ eye: [cx + 0.05, BY + 0.02, 0.95], look: [cx + 0.05, BY - 0.02, 0], fov: 46 }, 900); const C = st.xy([cx, cy, BZ]);
  const handle = document.createElementNS('http://www.w3.org/2000/svg', 'g'); handle.setAttribute('data-obj', 'handle'); handle.innerHTML = '<circle r="44" fill="#fff" opacity=".01"/><circle r="24" fill="#fff" opacity=".9" stroke="#24452f" stroke-width="4"/><path d="M0 -13V13M-7 -6L0 -13L7 -6M-7 6L0 13L7 6" stroke="#24452f" stroke-width="4" fill="none" stroke-linecap="round"/>'; st.scene.appendChild(handle);
  let rz = tilt; const R = st.xy([cx + PW / 2 + 0.06, cy, BZ]).x - C.x;
  const sync = () => { const s = Math.sin(-rz); handle.setAttribute('transform', `translate(${C.x + Math.cos(rz) * R} ${C.y + s * R})`); np.set({ rz }); vial.redraw(clamp(rz * 6, -1, 1), Math.abs(rz) < 0.025); }; sync();
  st.allow('handle'); st.hint('포스터가 기울었어요. 오른쪽 <em>손잡이</em>를 위아래로 움직여 <em>수평계 공기 방울</em>이 가운데 오게 해요'); st.guide('drag', { x: C.x + R, y: C.y + Math.sin(-rz) * R }, { x: C.x + R, y: C.y });
  st.help(() => ({ kind: 'drag', a: { x: C.x + R, y: C.y + Math.sin(-rz) * R }, b: { x: C.x + R, y: C.y } })); await new Promise((res) => {
    let g = false; const dn = (e) => { e.preventDefault(); try { handle.setPointerCapture(e.pointerId); } catch { /* ok */ } g = true; sfx.pick(); st.stopGuide(); };
    const mv = (e) => { if (!g) return; const p = st.point(e); rz = -clamp(Math.atan2(p.y - C.y, Math.max(40, p.x - C.x)), -0.35, 0.35); sync(); };
    const up = () => { if (!g) return; g = false; if (Math.abs(rz) < 0.025) { handle.removeEventListener('pointerdown', dn); handle.removeEventListener('pointermove', mv); handle.removeEventListener('pointerup', up); handle.removeEventListener('pointercancel', up); res(); } else st.toast('<span class="hs-warn">아직 기울었어요. 공기 방울이 <b>가운데 초록색</b>이 될 때 손을 떼요</span>', 1600); };
    handle.addEventListener('pointerdown', dn); handle.addEventListener('pointermove', mv); handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
  });
  rz = 0; sync(); sfx.ok(); handle.remove(); await sleep(350); lvl.visible = false;
  // ---------------------------------------------------------------- 4) 압정
  st.step(3); st.allow('pin'); st.hint('포스터 <em>네 귀퉁이</em>를 눌러 <em>압정</em>을 꽂아요');
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => [a * (PW / 2 - 0.015), b * (PH / 2 - 0.015)]);
  const spots = corners.map(([x, y]) => { const d = 0.03; return st.press([[x - d, y - d], [x + d, y - d], [x + d, y + d], [x - d, y + d]].map(([u, v]) => [cx + u, cy + v, BZ + 0.004]), 'pin', { min: 70 }); });
  spots.forEach(s => { const q = { x: s.x, y: s.y }; st.zone(`p${spots.indexOf(s)}`, q.x, q.y, 22, 22); }); st.guide('tap', spots[0]);
  await Promise.all(spots.map(async (s, i) => { await st.tap(s.el); st.stopGuide(); st.zone(`p${i}`); s.remove(); const m = pinAt(corners[i][0], corners[i][1], i, np.node); m.position.z = 0.02; const z0 = 0.02; const t0 = performance.now(); await new Promise(r => { const f = () => { const k = Math.min(1, (performance.now() - t0) / 160); m.position.z = z0 + (0.0015 - z0) * k; if (k < 1) requestAnimationFrame(f); else r(); }; f(); }); sfx.clink(); }));
  sfx.great(); await st.aim({ ...setup.view }, 800); const q = st.xy([cx, cy + PH / 2 + 0.08, BZ]); const C2 = st.xy([cx, cy, BZ]); st.sparkle?.(C2.x, C2.y); st.floatText(q.x, q.y, '반듯하게 붙였어요!'); await sleep(1000);
  await st.result({ head: '포스터 게시 끝! 📌', rows: [['뗀 포스터', `「${olds[gap].title}」 (${olds[gap].until}까지)`], ['붙인 포스터', '「겨울 독서 축제」'], ['수평 · 압정', '반듯하게, 4개'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
