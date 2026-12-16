// 식판 세척: 식판마다 잔반통에 털기 → 애벌 세척대에서 호스로 헹구기 → 세척기 칸에 꽂기(순서를 건너뛰면 실수)
// → 세척기 시작 → 헹굼 온도가 80℃ 이상이 되면 '확인' 누르기(너무 일찍 누르면 실수).
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, rub, score } from './common.js';
import { kitchen, counter, traySvg, fillWell, STEEL, STEEL_D } from './kitchen.js';

export const STEPS = ['잔반통에 잔반 비우기', '애벌 세척하기', '세척기 칸에 꽂기', '세척기 시작하기', '헹굼 온도 확인하기 (80℃ 이상)'];
const RACK = [{ x: 330, y: 430 }, { x: 330, y: 540 }, { x: 330, y: 650 }];
const BIN = { x: 700, y: 760 };
const SINK = { x: 990, y: 560 };
const HOSE = { x: 1110, y: 330 };
const MW = { x0: 1220, y0: 250, w: 330, h: 510 };
const SLOT = i => ({ x: MW.x0 + 90 + i * 75, y: MW.y0 + 300 });
const WHY = ['먼저 <b>잔반통</b>에 남은 음식을 털어요', '<b>애벌 세척</b>으로 먼저 헹궈야 세척기가 깨끗하게 씻어요', '<b>세척기</b>에 넣을 차례예요'];

export async function run(task) {
  const st = openStage({ title: `🍽 ${task.name}`, sheet: '식판 세척 순서', steps: STEPS });
  st.scene.innerHTML = `
    ${kitchen()}
    <rect x="200" y="360" width="260" height="400" rx="8" fill="none" stroke="${STEEL_D}" stroke-width="10"/>
    <text x="330" y="350" text-anchor="middle" font-size="18" font-weight="900" fill="#2f3a44">식판 수거대</text>
    <g transform="translate(${BIN.x} ${BIN.y})"><path d="M-90 -170H90L76 0H-76Z" fill="#4f9a5a" ${OUT}/><rect x="-100" y="-186" width="200" height="22" rx="6" fill="#3f7a4a" ${OUT}/>
      <text y="-80" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">잔반통</text></g>
    ${counter(860, 1180, 600)}
    <rect x="890" y="586" width="200" height="22" rx="6" fill="#7d8a95"/><text x="990" y="650" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">애벌 세척대</text>
    <path d="M${HOSE.x} 120V${HOSE.y - 60}" stroke="#3b4a57" stroke-width="8"/>
    <g id="dwMachine"><rect x="${MW.x0}" y="${MW.y0}" width="${MW.w}" height="${MW.h}" rx="14" fill="${STEEL}" ${OUT}/>
      <rect x="${MW.x0 + 30}" y="${MW.y0 + 110}" width="${MW.w - 60}" height="260" rx="10" fill="#5f6d78"/>
      ${[0, 1, 2].map(i => `<rect x="${SLOT(i).x - 6}" y="${MW.y0 + 130}" width="12" height="220" rx="4" fill="#7d8a95"/>`).join('')}
      <rect x="${MW.x0 + 20}" y="${MW.y0 + 20}" width="${MW.w - 40}" height="70" rx="8" fill="#203040"/>
      <text x="${MW.x0 + 36}" y="${MW.y0 + 48}" font-size="15" font-weight="900" fill="#9fd4f0">식기 세척기</text>
      <text id="dwTemp" x="${MW.x0 + MW.w - 36}" y="${MW.y0 + 74}" text-anchor="end" font-size="28" font-weight="900" fill="#7cf0a0">--℃</text>
      <text id="dwMode" x="${MW.x0 + 36}" y="${MW.y0 + 76}" font-size="15" font-weight="800" fill="#fff">대기</text>
      <rect x="${MW.x0 + 30}" y="${MW.y0 + 390}" width="${MW.w - 60}" height="14" rx="7" fill="#9aa7b2"/><rect id="dwProg" x="${MW.x0 + 30}" y="${MW.y0 + 390}" width="0" height="14" rx="7" fill="#3cb371"/>
      <g id="dwStart"><rect x="${MW.x0 + 30}" y="${MW.y0 + 420}" width="130" height="56" rx="12" fill="#2e9e5b" ${OUT}/><text x="${MW.x0 + 95}" y="${MW.y0 + 456}" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">시작</text></g>
      <g id="dwOk"><rect x="${MW.x0 + 170}" y="${MW.y0 + 420}" width="130" height="56" rx="12" fill="#2f6aa5" ${OUT}/><text x="${MW.x0 + 235}" y="${MW.y0 + 456}" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">온도 확인</text></g></g>
    <g id="dwTrays"></g>
    <g id="dwSpray" opacity="0" style="pointer-events:none"></g>
    <g id="dwHose" data-obj="hose"><rect x="-40" y="-60" width="80" height="110" fill="#fff" opacity=".01"/>
      <rect x="-14" y="-50" width="28" height="70" rx="8" fill="#e2463a" ${OUT}/><rect x="-8" y="20" width="16" height="26" rx="4" fill="${STEEL_D}" ${OUT}/></g>`;
  const $ = s => st.scene.querySelector(s);
  const layer = $('#dwTrays');
  const trays = RACK.map((r, i) => {
    layer.insertAdjacentHTML('beforeend', traySvg(`dwT${i}`, { obj: `tray${i}` }));
    const el = layer.lastElementChild;
    fillWell(el, 'rice', 'scraps'); fillWell(el, 'a', 'scraps', 0.8); fillWell(el, 'soup', 'scraps', 0.7);
    el.insertAdjacentHTML('beforeend', `<g class="grime">${[[-90, 20], [-20, -50], [60, 40], [96, -30], [10, 30]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="12" fill="#b07a3a" opacity=".45"/>`).join('')}</g>`);
    return new Piece(el, r.x, r.y).set({ s: 0.6 });
  });
  const hose = new Piece($('#dwHose'), HOSE.x, HOSE.y);
  const zones = [{ x: BIN.x, y: BIN.y - 190, r: 130 }, { x: SINK.x, y: SINK.y, r: 130 }, { x: SLOT(1).x, y: SLOT(1).y - 60, r: 150 }];

  for (let i = 0; i < trays.length; i++) {
    const p = trays[i];
    st.allow(`tray${i}`);
    for (let stage = 0; stage < 3; stage++) {
      st.step(stage);
      st.hint([
        `<em>식판</em>을 <em>잔반통</em>으로 가져가 남은 음식을 털어요 <small>${i + 1} / ${trays.length}</small>`,
        '식판을 <em>애벌 세척대</em>에 놓아요',
        '헹군 식판을 <em>세척기</em> 칸에 꽂아요',
      ][stage]);
      if (i === 0) st.guide('drag', { x: p.x, y: p.y }, zones[stage]);
      for (;;) {
        const z = await st.drag(p, { zones });
        st.stopGuide();
        if (z === stage) break;
        st.addMistake(); sfx.no();
        st.toast(`<span class="hs-warn">${WHY[stage]}</span>`, 2000);
        const back = stage === 0 ? { ...RACK[i], s: 0.6 } : stage === 1 ? { x: BIN.x, y: BIN.y - 200 } : { x: SINK.x, y: SINK.y };
        await p.to({ ...back, r: 0 }, 300, ease.back);
      }
      if (stage === 0) {
        await p.to({ x: BIN.x, y: BIN.y - 210, r: 70, s: 0.6 }, 220);
        sfx.thud(); p.el.querySelector('.food').innerHTML = '';
        await sleep(250); await p.to({ r: 0 }, 160);
      } else if (stage === 1) {
        await p.to({ x: SINK.x, y: SINK.y - 30, s: 0.7, r: 0 }, 180);
        st.allow('hose');
        st.hint('<em>호스</em>로 식판을 <em>문질러</em> 헹궈요');
        st.zone('sink', SINK.x, SINK.y - 30, 100, 60);
        if (i === 0) st.guide('drag', HOSE, { x: SINK.x, y: SINK.y - 80 });
        const g = p.el.querySelector('.grime'); const spray = $('#dwSpray'); let water = null;
        spray.innerHTML = Array.from({ length: 8 }, (_, k) => `<path d="M${SINK.x - 70 + k * 20} ${SINK.y - 110}l${(k - 4) * 3} 60" stroke="#9fd4f0" stroke-width="5"/>`).join('');
        await rub(st, hose, { at: () => ({ x: SINK.x, y: SINK.y - 90 }), r: 110, need: 420, progress: (k) => { water ??= sfx.pour(); g.setAttribute('opacity', (1 - k).toFixed(2)); spray.setAttribute('opacity', k < 1 ? '1' : '0'); } });
        spray.setAttribute('opacity', '0'); g.remove();
        st.zone('sink'); st.stopGuide(); water?.stop();
        st.allow(`tray${i}`);
      } else {
        p.el.removeAttribute('data-obj');
        await p.to({ x: SLOT(i).x, y: SLOT(i).y - 40, r: 90, s: 0.75 }, 240); sfx.clink();
      }
    }
  }
  hose.el.removeAttribute('data-obj');

  // ---------------------------------------------------------------- 4) 시작
  st.step(3); st.allow('start');
  $('#dwStart').setAttribute('data-obj', 'start');
  st.hint('세척기 <em>시작</em> 버튼을 눌러요');
  st.guide('tap', { x: MW.x0 + 95, y: MW.y0 + 448 });
  await st.tap($('#dwStart'));
  st.stopGuide(); $('#dwStart').removeAttribute('data-obj'); const motor = sfx.grind();
  const temp = $('#dwTemp'); const mode = $('#dwMode'); const prog = $('#dwProg');
  mode.textContent = '세척 중';
  for (let k = 0; k <= 20; k++) { prog.setAttribute('width', ((MW.w - 60) * k / 40).toFixed(0)); temp.textContent = `${Math.round(50 + k / 2)}℃`; await sleep(70); }

  // ---------------------------------------------------------------- 5) 온도 확인
  st.step(4); st.allow('ok');
  mode.textContent = '헹굼 (소독)';
  $('#dwOk').setAttribute('data-obj', 'ok');
  st.hint('헹굼 온도가 <em>80℃ 이상</em>이 되면 <em>온도 확인</em>을 눌러요 <small>뜨거운 물로 소독해요</small>');
  let t = 60; let reached = false;
  const heat = setInterval(() => {
    if (!st.root.isConnected) { clearInterval(heat); return; }
    t = Math.min(86, t + 1); temp.textContent = `${t}℃`;
    temp.setAttribute('fill', t >= 80 ? '#7cf0a0' : '#ffb35c');
    prog.setAttribute('width', ((MW.w - 60) * (0.5 + (t - 60) / 52)).toFixed(0));
    if (t >= 80) reached = true;
  }, 180);
  await new Promise((res) => {
    $('#dwOk').addEventListener('pointerdown', function h(e) {
      e.preventDefault();
      if (!reached) { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">아직 <b>${t}℃</b>예요. <b>80℃ 이상</b>이 되어야 소독이 돼요. 조금 기다려요</span>`, 1800); return; }
      $('#dwOk').removeEventListener('pointerdown', h); res();
    });
  });
  clearInterval(heat); motor.stop();
  $('#dwOk').removeAttribute('data-obj');
  mode.textContent = '소독 완료 ✔'; prog.setAttribute('width', String(MW.w - 60));
  sfx.great(); st.floatText(MW.x0 + MW.w / 2, MW.y0 - 30, `${t}℃ 확인!`);
  await sleep(1000);

  await st.result({
    head: '식판 세척 끝! 🍽',
    rows: [['씻은 식판', `${trays.length}개`], ['순서', '잔반 → 애벌 세척 → 세척기'], ['헹굼 온도', `${t}℃ (80℃ 이상 확인)`], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
