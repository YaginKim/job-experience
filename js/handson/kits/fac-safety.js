// 작업 전 안전 점검: 반장님 질문에 대답 → 보호구(안전모·보안경·장갑·안전화)를 작업자에게 끌어다 입히기
// (이어폰·슬리퍼는 함정) → 점검표에 서명.
import { openStage, Piece, sfx, sleep, ease, anim } from '../stage.js';
import { OUT, ask, say, setMood, personSvg, shuffle, score } from './common.js';
import { workshop, hardHat, workerSvg } from './factory.js';

export const STEPS = ['반장님 질문에 대답하기', '보호구 4가지 착용하기 (안전모·보안경·장갑·안전화)', '점검표에 서명하기'];
const B = { x: 930, y: 560 };                 // the worker: bottom middle of the shirt
const BODY = { x: B.x, y: B.y - 120, r: 300 }; // anywhere on the worker
const SLOTS = [[1320, 230], [1480, 230], [1320, 430], [1480, 430], [1320, 630], [1480, 630]];
const SKIN = '#f2c9a5';
const SHIRT = '#4f7cac';

const glove = `<rect x="-24" y="-20" width="48" height="52" rx="14" fill="#f0a830" ${OUT}/>${[0, 1, 2, 3].map(i => `<rect x="${-23 + i * 12}" y="-46" width="11" height="32" rx="5" fill="#f0a830" ${OUT}/>`).join('')}<rect x="-26" y="30" width="52" height="14" rx="5" fill="#d98a1c" ${OUT}/>`;
const shoe = `<path d="M-60 20V-10Q-60 -30 -40 -30H-6Q0 -12 30 -7Q60 -2 60 20Z" fill="#3a2e28" ${OUT}/><path d="M26 -7Q60 -2 60 20H26Z" fill="#f2c230" ${OUT}/>`;
const goggles = `<rect x="-54" y="-18" width="108" height="38" rx="17" fill="#bfe6f7" stroke="#2f5f7a" stroke-width="6"/><path d="M-54 0H-70M54 0H70" stroke="#2f5f7a" stroke-width="7" stroke-linecap="round"/><path d="M-36 -6L-22 -12" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
const label = t => `<text y="62" text-anchor="middle" font-size="18" font-weight="900" fill="#2f3a44">${t}</text>`;

export const GEAR = [
  { key: 'helmet', name: '안전모', at: [{ x: B.x, y: B.y - 318 }], r: 80, art: `<g transform="scale(.85) translate(0 318)">${hardHat()}</g>` },
  { key: 'goggles', name: '보안경', at: [{ x: B.x, y: B.y - 262 }], r: 70, art: goggles },
  { key: 'gloves', name: '안전 장갑', at: [{ x: B.x - 144, y: B.y - 14 }, { x: B.x + 144, y: B.y - 14 }], r: 85, art: `<g transform="translate(-30 -4) rotate(-14) scale(.9)">${glove}</g><g transform="translate(30 -4) rotate(14) scale(.9)">${glove}</g>` },
  { key: 'shoes', name: '안전화', at: [{ x: B.x, y: B.y + 176 }], r: 110, art: `<g transform="translate(-14 -10) scale(.8)">${shoe}</g><g transform="translate(14 14) scale(.8)">${shoe}</g>` },
];
export const TRAPS = [
  { key: 'buds', name: '이어폰', msg: '이어폰을 끼면 기계 소리나 동료의 경고를 못 들어요', art: `<path d="M-30 -18Q-44 34 0 42Q44 34 30 -18" fill="none" stroke="#2f3a44" stroke-width="10"/><path d="M-30 -18Q-44 34 0 42Q44 34 30 -18" fill="none" stroke="#fff" stroke-width="5"/><circle cx="-30" cy="-24" r="15" fill="#fff" ${OUT}/><circle cx="30" cy="-24" r="15" fill="#fff" ${OUT}/>` },
  { key: 'slip', name: '슬리퍼', msg: '슬리퍼는 발을 지켜 주지 못해요. 무거운 부품이 떨어지면 크게 다쳐요', art: [-28, 28].map(x => `<g transform="translate(${x} 0)"><ellipse rx="24" ry="44" fill="#f59fb8" ${OUT}/><rect x="-26" y="-26" width="52" height="20" rx="8" fill="#e0628a" ${OUT}/></g>`).join('') },
];

export async function run(task) {
  const st = openStage({ title: `🦺 ${task.name}`, sheet: '안전 점검 순서', steps: STEPS });
  const arm = `<path d="M-112 -176Q-152 -168 -160 -110L-166 -24H-124L-120 -108Z" fill="${SHIRT}" ${OUT}/><circle cx="-144" cy="-14" r="20" fill="${SKIN}" ${OUT}/>`;
  const slots = shuffle(SLOTS);
  const things = [...GEAR, ...TRAPS].map((g, i) => ({ ...g, home: { x: slots[i][0], y: slots[i][1] } }));
  st.scene.innerHTML = `
    ${workshop()}
    <g id="fsShelf" opacity="0">
      <rect x="1235" y="120" width="330" height="610" rx="10" fill="#9aa7b2" ${OUT}/>
      <rect x="1250" y="134" width="300" height="584" fill="#c8d1d8"/>
      ${[300, 500, 700].map(y => `<rect x="1245" y="${y}" width="310" height="16" fill="#7d8892" ${OUT}/>`).join('')}
      <text x="1400" y="110" text-anchor="middle" font-size="22" font-weight="900" fill="#2f3a44">보호구 선반</text>
    </g>
    <g id="fsMe" transform="translate(${B.x} ${B.y})">
      ${arm}<g transform="scale(-1 1)">${arm}</g>
      <rect x="-96" y="-6" width="86" height="176" fill="#3d4f63" ${OUT}/><rect x="10" y="-6" width="86" height="176" fill="#3d4f63" ${OUT}/>
      <ellipse cx="-56" cy="182" rx="50" ry="17" fill="#e8e8e8" ${OUT}/><ellipse cx="56" cy="182" rx="50" ry="17" fill="#e8e8e8" ${OUT}/>
      ${personSvg('fsMeBody', { shirt: SHIRT })}
      <g id="fsW-helmet" style="display:none">${hardHat()}</g>
      <g id="fsW-goggles" style="display:none" transform="translate(0 -264)">${goggles}</g>
      <g id="fsW-gloves" style="display:none">${[-1, 1].map(s => `<g transform="translate(${s * 144} -14)"><circle r="27" fill="#f0a830" ${OUT}/><rect x="-24" y="-50" width="48" height="20" rx="6" fill="#d98a1c" ${OUT}/></g>`).join('')}</g>
      <g id="fsW-shoes" style="display:none">${[-1, 1].map(s => `<g transform="translate(${s * 56} 166)"><rect x="-56" y="0" width="112" height="34" rx="14" fill="#3a2e28" ${OUT}/><rect x="-40" y="4" width="80" height="12" rx="6" fill="#f2c230"/></g>`).join('')}</g>
    </g>
    <g id="fsBoss" transform="translate(1400 560)">${workerSvg('fsBoss0', { hat: '#fbfbfb' })}</g>
    <g id="fsItems" opacity="0">${things.map(t => `<g id="fs-${t.key}" data-obj="gear"><rect x="-72" y="-64" width="144" height="140" rx="16" fill="#fff" opacity=".01"/>${t.art}${label(t.name)}</g>`).join('')}</g>
    <g id="fsCheck" opacity="0" style="display:none">
      <rect x="1255" y="200" width="300" height="400" rx="14" fill="#7d5a3c" ${OUT}/><rect x="1272" y="232" width="266" height="352" rx="6" fill="#fff"/>
      <rect x="1365" y="186" width="80" height="34" rx="8" fill="#c7ced4" ${OUT}/>
      <text x="1405" y="272" text-anchor="middle" font-size="24" font-weight="900" fill="#2f3a44">안전 점검표</text>
      ${GEAR.map((g, i) => `<text x="1296" y="${320 + i * 44}" font-size="21" font-weight="800" fill="#2f3a44">${g.name}</text><text x="1500" y="${320 + i * 44}" font-size="26" font-weight="900" fill="#2e9e5b">✔</text>`).join('')}
      <g id="fsSign" data-obj="sign"><rect x="1292" y="500" width="226" height="64" rx="8" fill="#fff6d6" stroke="#d8b64a" stroke-width="4" stroke-dasharray="10 7"/>
        <text x="1405" y="540" text-anchor="middle" font-size="19" font-weight="800" fill="#a08326" class="sign-hint">여기를 눌러 서명</text>
        <path class="sign-ink" d="M1310 546q16 -36 26 -4t22 -14q10 -18 18 6t22 -10q12 -12 18 8q10 14 34 -18q14 -10 26 4" fill="none" stroke="#1f3b82" stroke-width="5" stroke-linecap="round" stroke-dasharray="320" stroke-dashoffset="320"/></g>
    </g>`;
  const $ = s => st.scene.querySelector(s);
  setMood(st, 'fsMeBody', 'normal'); setMood(st, 'fsBoss0Body', 'normal');
  const fade = (el, to, ms = 400) => { const a = +el.getAttribute('opacity'); return anim(ms, k => el.setAttribute('opacity', (a + (to - a) * k).toFixed(2))); };

  // ---------------------------------------------------------------- 1) 반장님 질문
  st.step(0); st.allow();
  st.hint('<em>반장님</em>의 질문에 알맞게 대답해요');
  await ask(st, task.choice, { who: '반장님' });
  say(st, '좋아요. 그럼 선반에서 보호구를 챙겨 입어요!', '반장님');
  const boss = new Piece($('#fsBoss'), 1400, 560);
  await sleep(1200);
  await boss.to({ x: 1800 }, 600, ease.io);
  say(st, '');
  await Promise.all([fade($('#fsShelf'), 1), fade($('#fsItems'), 1)]);

  // ---------------------------------------------------------------- 2) 보호구 입히기
  st.step(1); st.allow('gear');
  st.hint('선반에서 <em>보호구</em>를 골라 작업자 몸의 <em>알맞은 곳</em>에 끌어 놓아요<small>작업에 필요 없는 물건도 섞여 있어요</small>');
  for (const t of things) t.piece = new Piece($(`#fs-${t.key}`), t.home.x, t.home.y);
  const first = things.find(t => t.key === 'helmet');
  st.guide('drag', first.home, first.at[0]);
  let over = false;
  await new Promise((res) => {
    let left = GEAR.length;
    for (const g of things.filter(t => t.at)) {
      (async () => {
        await st.drag(g.piece, {
          zones: g.at.map(a => ({ ...a, r: g.r })),
          wrongDrop: (at) => { if (Math.hypot(at.x - BODY.x, at.y - BODY.y) < BODY.r) st.toast(`<span class="hs-warn"><b>${g.name}</b>은(는) 거기가 아니에요. 어디를 지켜 주는 걸까요?</span>`, 1500); return false; },
        });
        st.stopGuide();
        g.piece.el.style.display = 'none'; $(`#fsW-${g.key}`).style.display = '';
        sfx.snap(); st.sparkle(g.at[0].x, g.at[0].y); st.floatText(g.at[0].x, g.at[0].y - 60, `${g.name} 착용!`);
        if (--left === 0) res();
      })();
    }
    for (const t of things.filter(x => !x.at)) {
      const loop = async () => {
        await st.drag(t.piece, { zones: [BODY], cancel: () => over });
        if (over) return;
        st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${t.msg}</span>`, 2200);
        await t.piece.to({ ...t.home, r: 0 }, 360, ease.back);
        loop();
      };
      loop();
    }
  });
  over = true; st.stopGuide();
  setMood(st, 'fsMeBody', 'happy'); sfx.ok();
  await sleep(700);

  // ---------------------------------------------------------------- 3) 점검표 서명
  st.step(2); st.allow('sign');
  await Promise.all([fade($('#fsShelf'), 0, 300), fade($('#fsItems'), 0, 300)]);
  $('#fsItems').remove(); $('#fsShelf').remove();
  $('#fsCheck').style.display = '';
  await fade($('#fsCheck'), 1, 300);
  st.hint('보호구를 모두 입었어요. <em>점검표</em>에 <em>서명</em>해요');
  st.guide('tap', { x: 1405, y: 532 });
  await st.tap($('#fsSign'));
  st.stopGuide(); $('#fsSign .sign-hint').remove();
  const ink = $('#fsSign .sign-ink');
  await anim(700, k => ink.setAttribute('stroke-dashoffset', (320 * (1 - k)).toFixed(0)));
  sfx.great(); st.sparkle(B.x, B.y - 200);
  say(st, '좋아요! 이제 안전하게 작업을 시작해요.', '반장님');
  await sleep(1500);
  say(st, '');

  await st.result({
    head: '안전 점검 끝! 🦺',
    rows: [['입은 보호구', '안전모 · 보안경 · 안전 장갑 · 안전화'], ['안 쓴 것', '이어폰 · 슬리퍼'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
