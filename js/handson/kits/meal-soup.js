// 국 끓이기 보조: 방열 장갑 끼기(먼저 주걱을 잡으면 실수) → 큰 주걱으로 국솥을 빙글빙글 3바퀴 젓기
// (멈추면 '눌어붙음' 게이지가 올라가고, 끝까지 차면 실수) → 국이 넘치려 하면 불 조절 손잡이를 눌러 약불로.
import { openStage, Piece, sfx, sleep, ease, clamp } from '../stage.js';
import { OUT, score } from './common.js';
import { kitchen, handsSvg, STEEL, STEEL_D } from './kitchen.js';

export const STEPS = ['방열 장갑 끼기', '주걱으로 국을 3바퀴 젓기', '넘치려 하면 불 줄이기'];
const C = { x: 880, y: 440 };
const R = 205;
const TURNS = 3;
const GLOVE = { x: 330, y: 520 };
const HANDS = { x: 600, y: 700 };
const LADLE = { x: 1200, y: 640 };
const KNOB = { x: 1450, y: 640 };

export async function run(task) {
  const st = openStage({ title: `🍲 ${task.name}`, sheet: '국 끓이기 순서', steps: STEPS });
  st.scene.innerHTML = `
    ${kitchen()}
    <g id="msFlame">${Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return `<path d="M${C.x + Math.cos(a) * 246} ${C.y + Math.sin(a) * 246}l${Math.cos(a) * 26} ${Math.sin(a) * 26}" stroke="#4aa3ff" stroke-width="12" stroke-linecap="round"/>`; }).join('')}</g>
    <circle cx="${C.x}" cy="${C.y}" r="${R + 26}" fill="${STEEL}" ${OUT}/>
    <path d="M${C.x - R - 60} ${C.y}h40M${C.x + R + 20} ${C.y}h40" stroke="${STEEL_D}" stroke-width="22" stroke-linecap="round"/>
    <circle id="msSoup" cx="${C.x}" cy="${C.y}" r="${R}" fill="#e0913a"/>
    <g id="msBits">${Array.from({ length: 14 }, (_, i) => { const a = i * 2.4; const d = 40 + ((i * 37) % 150); const k = i % 3;
      return `<g transform="translate(${C.x + Math.cos(a) * d} ${C.y + Math.sin(a) * d})">${k === 0 ? '<rect x="-12" y="-9" width="24" height="18" rx="3" fill="#fff6d0"/>' : k === 1 ? '<circle r="11" fill="#4f9a5a"/>' : '<rect x="-10" y="-10" width="20" height="20" rx="4" fill="#f07c2a"/>'}</g>`; }).join('')}</g>
    <g id="msFoam" opacity="0" style="pointer-events:none">${Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; return `<circle cx="${C.x + Math.cos(a) * (R - 14)}" cy="${C.y + Math.sin(a) * (R - 14)}" r="${16 + (i % 3) * 6}" fill="#fff8e8" stroke="#f0d8b0" stroke-width="3"/>`; }).join('')}</g>
    <g id="msGauge"><rect x="1290" y="150" width="210" height="64" rx="12" fill="#fff" ${OUT}/>
      <text x="1306" y="176" font-size="17" font-weight="900" fill="#2f3a44">눌어붙음</text><text id="msTurn" x="1484" y="176" text-anchor="end" font-size="17" font-weight="900" fill="#2f6aa5">0 / ${TURNS}바퀴</text>
      <rect x="1306" y="188" width="178" height="16" rx="8" fill="#e6e9ec"/><rect id="msBar" x="1306" y="188" width="50" height="16" rx="8" fill="#3cb371"/></g>
    <g id="msKnob" transform="translate(${KNOB.x} ${KNOB.y})"><rect x="-90" y="-90" width="180" height="170" rx="12" fill="${STEEL_D}" ${OUT}/>
      <text x="-64" y="-56" font-size="16" font-weight="900" fill="#fff">약</text><text x="-12" y="-66" font-size="16" font-weight="900" fill="#fff">중</text><text x="44" y="-56" font-size="16" font-weight="900" fill="#fff">강</text>
      <g id="msDial" transform="rotate(60)"><circle r="46" fill="#2f3a44" ${OUT}/><rect x="-7" y="-44" width="14" height="38" rx="5" fill="#e2463a"/></g>
      <text y="68" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">불 조절</text></g>
    <g id="msHands" transform="translate(${HANDS.x} ${HANDS.y}) scale(.55)">${handsSvg('msH')}</g>
    <g id="msGlove" data-obj="glove" transform="translate(${GLOVE.x} ${GLOVE.y})"><rect x="-70" y="-80" width="140" height="150" fill="#fff" opacity=".01"/>
      ${[-1, 1].map(s => `<path transform="translate(${s * 30} 0)" d="M-24 60V-10Q-34 -50 -14 -60Q0 -66 14 -60Q34 -50 24 -10V60Z" fill="#8a5a3a" ${OUT}/>`).join('')}
      <text y="94" text-anchor="middle" font-size="16" font-weight="900" fill="#2f3a44">방열 장갑</text></g>
    <g id="msLadle" data-obj="ladle"><rect x="-50" y="-40" width="420" height="80" fill="#fff" opacity=".01"/>
      <rect x="20" y="-9" width="340" height="18" rx="9" fill="#a3773f" ${OUT}/><ellipse rx="44" ry="30" fill="${STEEL}" ${OUT}/></g>`;
  const $ = s => st.scene.querySelector(s);
  const ladle = new Piece($('#msLadle'), LADLE.x, LADLE.y).set({ r: -20 });

  // ---------------------------------------------------------------- 1) 장갑
  st.step(0); st.allow('glove');
  st.hint('국솥은 아주 뜨거워요. 먼저 <em>방열 장갑</em>을 손에 껴요');
  const gl = new Piece($('#msGlove'), GLOVE.x, GLOVE.y);
  st.zone('hands', HANDS.x, HANDS.y, 100, 60);
  st.guide('drag', GLOVE, HANDS);
  await st.drag(gl, { zones: [{ x: HANDS.x, y: HANDS.y, r: 140 }] });
  st.stopGuide(); st.zone('hands');
  gl.el.remove();
  st.scene.querySelectorAll('#msH .skin').forEach(p => p.setAttribute('fill', '#8a5a3a'));
  sfx.snap();

  // ---------------------------------------------------------------- 2) 젓기
  st.step(1); st.allow('ladle');
  st.hint('<em>주걱</em>을 국솥에 넣고 <em>빙글빙글 원을 그리며</em> 저어요. 멈추면 바닥에 눌어붙어요!');
  st.guide('drag', { x: LADLE.x + 100, y: LADLE.y - 20 }, { x: C.x + 120, y: C.y });
  let gauge = 0.25; let turned = 0; let lastMove = 0; let alive = true; let burns = 0; let started = false;
  const bar = $('#msBar'); const bits = $('#msBits');
  const loop = (() => { let t0 = performance.now(); const f = (t) => {
    if (!alive || !st.root.isConnected) return; const dt = Math.min(0.1, (t - t0) / 1000); t0 = t;
    const stirring = !started || t - lastMove < 250;
    gauge = clamp(gauge + (stirring ? -0.35 : 0.12) * dt, 0, 1);
    if (gauge >= 1) { burns += 1; st.addMistake(); sfx.no(); st.toast('<span class="hs-warn">바닥에 <b>눌어붙었어요</b>! 멈추지 말고 계속 저어요</span>', 1800); gauge = 0.55; }
    bar.setAttribute('width', (178 * Math.max(0.05, gauge)).toFixed(0));
    bar.setAttribute('fill', gauge > 0.7 ? '#e2463a' : gauge > 0.4 ? '#e8a33b' : '#3cb371');
    requestAnimationFrame(f); }; requestAnimationFrame(f); })();
  void loop;
  await new Promise((res) => {
    const el = ladle.el; let g = null; let lastA = null;
    const dn = (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } const p = st.point(e); g = { dx: p.x - ladle.x, dy: p.y - ladle.y }; started = true; lastMove = performance.now(); st.stopGuide(); sfx.pick(); };
    const mv = (e) => {
      if (!g) return;
      const p = st.point(e);
      let x = p.x - g.dx; let y = p.y - g.dy;
      const d = Math.hypot(x - C.x, y - C.y);
      if (d < R + 120) {
        if (d > R - 40) { const k = (R - 40) / d; x = C.x + (x - C.x) * k; y = C.y + (y - C.y) * k; }
        const a = Math.atan2(y - C.y, x - C.x);
        ladle.set({ x, y, r: (a * 180) / Math.PI });
        if (Math.hypot(x - C.x, y - C.y) > 50) {
          if (lastA !== null) { let da = a - lastA; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; if (Math.abs(da) > 0.004) { turned += Math.abs(da); lastMove = performance.now(); } }
          lastA = a;
          bits.setAttribute('transform', `rotate(${((turned * 180) / Math.PI) * 0.4} ${C.x} ${C.y})`);
          const n = Math.min(TURNS, Math.floor(turned / (2 * Math.PI)));
          $('#msTurn').textContent = `${n} / ${TURNS}바퀴`;
          if (turned >= TURNS * 2 * Math.PI) { off(); res(); }
        }
      } else { ladle.set({ x, y, r: -20 }); lastA = null; }
    };
    const up = () => { g = null; lastA = null; };
    const off = () => { el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
  alive = false;
  ladle.el.removeAttribute('data-obj');
  sfx.ok();
  await ladle.to({ x: LADLE.x, y: LADLE.y, r: -20 }, 300);

  // ---------------------------------------------------------------- 3) 불 줄이기
  st.step(2); st.allow('knob');
  $('#msKnob').setAttribute('data-obj', 'knob');
  const foam = $('#msFoam');
  st.hint('부글부글! 국이 <em>넘치려 해요</em>. 빨리 <em>불 조절</em>을 눌러 약불로 줄여요');
  st.guide('tap', KNOB);
  let late = false; let k = 0;
  const grow = setInterval(() => { if (!st.root.isConnected) { clearInterval(grow); return; } k = Math.min(1, k + 0.05); foam.setAttribute('opacity', k.toFixed(2)); if (k >= 1 && !late) { late = true; st.addMistake(); sfx.no(); st.toast('<span class="hs-warn">국이 넘쳤어요! 넘치면 <b>화상</b> 위험이 있어요. 어서 불을 줄여요</span>', 2000); } }, 200);
  await st.tap($('#msKnob'));
  clearInterval(grow); st.stopGuide();
  $('#msKnob').removeAttribute('data-obj');
  sfx.tap();
  const dial = $('#msDial');
  for (let a = 60; a >= -60; a -= 12) { dial.setAttribute('transform', `rotate(${a})`); await sleep(25); }
  st.scene.querySelectorAll('#msFlame path').forEach(p => p.setAttribute('stroke-width', '6'));
  for (let j = 10; j >= 0; j--) { foam.setAttribute('opacity', ((k * j) / 10).toFixed(2)); await sleep(50); }
  sfx.great(); st.floatText(C.x, C.y - R - 50, '보글보글 알맞게 끓어요!');
  await sleep(1000);

  await st.result({
    head: '국 끓이기 보조 끝! 🍲',
    rows: [['젓기', `${TURNS}바퀴${burns ? ` (눌어붙음 ${burns}번)` : ''}`], ['불 조절', late ? '넘친 뒤에 줄였어요' : '넘치기 전에 약불로'], ['안전', '방열 장갑 착용'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
