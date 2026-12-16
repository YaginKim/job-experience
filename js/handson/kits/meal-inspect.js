// 식재료 검수: 탐침 온도계를 냉장 식품(우유·돼지고기)에 꽂아 온도 재기 → 검수표에 기록
// → 12℃ 돼지고기를 어떻게 할지 대답 고르기(관리자 선택지) → 합격·반품 도장 찍기(틀린 칸이면 실수) → 반품 카트로.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, ask, score, say } from './common.js';
import { kitchen, counter, STEEL_D } from './kitchen.js';

export const STEPS = ['냉장 식품의 온도 재기', '기준에 맞지 않는 식품 판단하기', '검수표에 합격·반품 도장 찍기', '반품할 식품을 반품 카트로'];
const TOP = 600;
const ITEMS = [
  { key: 'milk', name: '우유', x: 760, temp: 3.2, cold: true },
  { key: 'pork', name: '돼지고기', x: 1000, temp: 12.4, cold: true },
  { key: 'onion', name: '양파', x: 1240, cold: false },
];
const PROBE = { x: 1440, y: 540 };
const SHEET = { x0: 1120, y0: 96, w: 450 };
const ROWY = { milk: 220, pork: 280 };
const STAMPS = { ok: { x: 860, y: 230 }, back: { x: 990, y: 230 } };
const CART = { x: 330, y: 760 };

const boxSvg = (it) => it.key === 'onion'
  ? `<path d="M-80 0Q-96 -90 -40 -110Q0 -126 40 -110Q96 -90 80 0Z" fill="#e8b860" ${OUT}/><path d="M-70 -20L70 -90M-70 -80L60 -10M-40 -110L40 0M40 -110L-40 0" stroke="#c48a3a" stroke-width="3"/>
     <rect x="-44" y="-70" width="88" height="30" rx="6" fill="#fff"/><text y="-49" text-anchor="middle" font-size="18" font-weight="900" fill="#2f3a44">양파</text>`
  : `<rect x="-90" y="-110" width="180" height="110" rx="8" fill="${it.key === 'milk' ? '#6fb3d9' : '#e9e3d6'}" ${OUT}/>
     <rect x="-60" y="-90" width="120" height="34" rx="6" fill="#fff"/><text y="-66" text-anchor="middle" font-size="20" font-weight="900" fill="#2f3a44">${it.name}</text>
     <text y="-26" text-anchor="middle" font-size="15" font-weight="900" fill="#2f6aa5">❄ 냉장 5℃ 이하</text>`;

export async function run(task) {
  const st = openStage({ title: `🌡 ${task.name}`, sheet: '검수 순서', steps: STEPS });
  st.scene.innerHTML = `
    ${kitchen()}
    <g transform="translate(${CART.x} ${CART.y})"><rect x="-110" y="-130" width="220" height="16" rx="6" fill="${STEEL_D}" ${OUT}/><path d="M-100 -122V-30M100 -122V-30" stroke="${STEEL_D}" stroke-width="10"/>
      <rect x="-110" y="-40" width="220" height="16" rx="6" fill="${STEEL_D}" ${OUT}/><circle cx="-80" cy="-12" r="12" fill="#2f3a44"/><circle cx="80" cy="-12" r="12" fill="#2f3a44"/>
      <rect x="-60" y="-180" width="120" height="36" rx="8" fill="#e2463a" ${OUT}/><text y="-155" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">반품 카트</text></g>
    ${counter(560, 1560, TOP)}
    <g id="isSheet"><rect x="${SHEET.x0}" y="${SHEET.y0}" width="${SHEET.w}" height="230" rx="10" fill="#fff" ${OUT}/>
      <text x="${SHEET.x0 + SHEET.w / 2}" y="${SHEET.y0 + 34}" text-anchor="middle" font-size="22" font-weight="900" fill="#2f3a44">식재료 검수표</text>
      <text x="${SHEET.x0 + 20}" y="${SHEET.y0 + 74}" font-size="15" font-weight="800" fill="#6b7680">품목</text><text x="${SHEET.x0 + 170}" y="${SHEET.y0 + 74}" font-size="15" font-weight="800" fill="#6b7680">기준</text>
      <text x="${SHEET.x0 + 260}" y="${SHEET.y0 + 74}" font-size="15" font-weight="800" fill="#6b7680">잰 온도</text><text x="${SHEET.x0 + 360}" y="${SHEET.y0 + 74}" font-size="15" font-weight="800" fill="#6b7680">판정</text>
      ${['milk', 'pork'].map(k => `<path d="M${SHEET.x0 + 14} ${ROWY[k] - 30}H${SHEET.x0 + SHEET.w - 14}" stroke="#dbe3e8" stroke-width="2"/>
        <text x="${SHEET.x0 + 20}" y="${ROWY[k] + 6}" font-size="20" font-weight="900" fill="#2f3a44">${k === 'milk' ? '우유' : '돼지고기'}</text>
        <text x="${SHEET.x0 + 170}" y="${ROWY[k] + 6}" font-size="17" font-weight="800" fill="#2f3a44">5℃ 이하</text>
        <text id="isT-${k}" x="${SHEET.x0 + 260}" y="${ROWY[k] + 6}" font-size="20" font-weight="900" fill="#9aa3ab">—</text>
        <rect x="${SHEET.x0 + 350}" y="${ROWY[k] - 24}" width="84" height="44" rx="6" fill="none" stroke="#b7c2cb" stroke-width="2" stroke-dasharray="6 5"/>
        <g id="isMark-${k}"></g>`).join('')}</g>
    <g id="isStamps">${[['ok', '합격', '#2e9e5b'], ['back', '반품', '#c0392b']].map(([k, l, c]) => `<g id="isS-${k}"><rect x="-44" y="-70" width="88" height="110" fill="#fff" opacity=".01"/>
      <rect x="-16" y="-66" width="32" height="56" rx="10" fill="#8a6238" ${OUT}/><rect x="-40" y="-14" width="80" height="34" rx="6" fill="${c}" ${OUT}/>
      <text y="9" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">${l}</text></g>`).join('')}</g>
    ${ITEMS.map(it => `<g id="isBox-${it.key}" transform="translate(${it.x} ${TOP})">${boxSvg(it)}</g>`).join('')}
    <g id="isProbe" data-obj="probe"><rect x="-60" y="-150" width="120" height="200" fill="#fff" opacity=".01"/>
      <path d="M0 0V-110" stroke="#9aa7b2" stroke-width="6" stroke-linecap="round"/>
      <rect x="-50" y="-160" width="100" height="60" rx="12" fill="#f0a830" ${OUT}/><rect x="-38" y="-150" width="76" height="34" rx="6" fill="#203040"/>
      <text id="isRead" y="-125" text-anchor="middle" font-size="20" font-weight="900" fill="#7cf0a0">--.-</text></g>`;
  const $ = s => st.scene.querySelector(s);
  const probe = new Piece($('#isProbe'), PROBE.x, PROBE.y);
  const stamps = { ok: new Piece($('#isS-ok'), STAMPS.ok.x, STAMPS.ok.y), back: new Piece($('#isS-back'), STAMPS.back.x, STAMPS.back.y) };
  const read = $('#isRead');

  // ---------------------------------------------------------------- 1) 온도 재기
  st.step(0); st.allow('probe');
  st.hint('<em>탐침 온도계</em>를 <em>냉장 식품</em> 상자에 꽂아 온도를 재요 <small>우유, 돼지고기</small>');
  const zones = ITEMS.map(it => ({ x: it.x, y: TOP - 60, r: 90 }));
  const done = new Set();
  st.guide('drag', { x: PROBE.x, y: PROBE.y - 100 }, { x: ITEMS[0].x, y: TOP - 60 });
  while (done.size < 2) {
    const z = await st.drag(probe, { zones, anchor: () => ({ x: probe.x, y: probe.y }) });
    st.stopGuide();
    const it = ITEMS[z];
    if (!it.cold) {
      st.toast('<span class="hs-warn"><b>양파</b>는 상온 채소예요. 온도는 <b>냉장 식품</b>만 재면 돼요</span>', 1800);
      await probe.to({ ...PROBE }, 300, ease.back); continue;
    }
    await probe.to({ x: it.x, y: TOP - 40 }, 150); sfx.tap();
    for (let k = 0; k <= 12; k++) { read.textContent = ((it.temp * k) / 12).toFixed(1); await sleep(45); }
    read.textContent = `${it.temp.toFixed(1)}℃`;
    const bad = it.temp > 5;
    read.setAttribute('fill', bad ? '#ff7b6b' : '#7cf0a0');
    (bad ? sfx.no : sfx.chirp)();
    const tEl = $(`#isT-${it.key}`); tEl.textContent = `${it.temp.toFixed(1)}℃`; tEl.setAttribute('fill', bad ? '#c0392b' : '#2e9e5b');
    zones[z] = { ...zones[z], used: true };
    done.add(it.key);
    await sleep(700);
    await probe.to({ ...PROBE }, 300); read.textContent = '--.-'; read.setAttribute('fill', '#7cf0a0');
  }
  probe.el.removeAttribute('data-obj');

  // ---------------------------------------------------------------- 2) 판단
  st.step(1); st.allow();
  st.hint('돼지고기가 <em>12.4℃</em>예요. 기준은 <em>5℃ 이하</em>! 어떻게 할까요?');
  await ask(st, task.choice, { who: '상황' });
  await sleep(1400); say(st, '');

  // ---------------------------------------------------------------- 3) 도장
  st.step(2); st.allow('stamp');
  Object.values(stamps).forEach(p => p.el.setAttribute('data-obj', 'stamp'));
  st.hint('검수표 <em>판정</em> 칸에 도장을 찍어요. 기준에 맞으면 <em>합격</em>, 아니면 <em>반품</em>');
  const rowZones = ['milk', 'pork'].map(k => ({ x: SHEET.x0 + 392, y: ROWY[k] - 2, r: 52, k }));
  const want = { milk: 'ok', pork: 'back' };
  const marked = new Set();
  st.guide('drag', { x: STAMPS.back.x, y: STAMPS.back.y - 20 }, rowZones[1]);
  await Promise.all(['ok', 'back'].map(async (kind) => {
    const p = stamps[kind];
    for (;;) {
      const z = await st.drag(p, { zones: rowZones });
      st.stopGuide();
      const row = rowZones[z].k;
      if (want[row] !== kind) {
        st.addMistake(); sfx.no();
        st.toast(`<span class="hs-warn">${row === 'milk' ? '우유는 3.2℃라 기준(5℃ 이하)에 맞아요 → <b>합격</b>' : '돼지고기는 12.4℃라 기준을 넘었어요 → <b>반품</b>'}</span>`, 2200);
        await p.to({ ...STAMPS[kind] }, 300, ease.back); continue;
      }
      await p.to({ x: rowZones[z].x, y: rowZones[z].y + 4 }, 120); sfx.thud();
      $(`#isMark-${row}`).innerHTML = `<g transform="translate(${rowZones[z].x} ${rowZones[z].y}) rotate(-8)"><rect x="-38" y="-18" width="76" height="36" rx="6" fill="none" stroke="${kind === 'ok' ? '#2e9e5b' : '#c0392b'}" stroke-width="4"/>
        <text y="8" text-anchor="middle" font-size="20" font-weight="900" fill="${kind === 'ok' ? '#2e9e5b' : '#c0392b'}">${kind === 'ok' ? '합격' : '반품'}</text></g>`;
      rowZones[z].used = true; marked.add(row);
      p.el.removeAttribute('data-obj');
      await p.to({ ...STAMPS[kind] }, 260);
      return;
    }
  }));

  // ---------------------------------------------------------------- 4) 반품 카트
  st.step(3); st.allow('pork');
  const box = new Piece($('#isBox-pork'), ITEMS[1].x, TOP);
  box.el.setAttribute('data-obj', 'pork');
  st.hint('반품할 <em>돼지고기</em> 상자를 <em>반품 카트</em>에 실어요');
  st.zone('cart', CART.x, CART.y - 140, 110, 50);
  st.guide('drag', { x: ITEMS[1].x, y: TOP - 60 }, { x: CART.x, y: CART.y - 140 });
  await st.drag(box, { zones: [{ x: CART.x, y: CART.y - 130, r: 150 }] });
  st.stopGuide(); st.zone('cart');
  box.el.removeAttribute('data-obj');
  await box.to({ x: CART.x, y: CART.y - 130, s: 0.9 }, 200); sfx.thud();
  st.floatText(CART.x, CART.y - 330, '영양사 선생님께 반품 보고!');
  sfx.great();
  await sleep(1100);

  await st.result({
    head: '식재료 검수 끝! 🌡',
    rows: [['우유', '3.2℃ → 합격'], ['돼지고기', '12.4℃ → 반품'], ['양파', '상온 채소 (온도 안 잼)'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
