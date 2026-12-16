// 배식하기: 학생 3명이 차례로 식판을 들고 와요. 도구로 밥 → 국 → 불고기 → 브로콜리 순서로 담기
// (다른 도구를 먼저 잡으면 실수). 두 번째 학생이 브로콜리를 빼 달라고 하면 대답 고르기(관리자 선택지).
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, ask, say, setMood, personSvg, score, josa } from './common.js';
import { kitchen, traySvg, fillWell, binSvg, TRAY_WELLS, STEEL, STEEL_D } from './kitchen.js';

export const STEPS = ['밥 담기 (주걱)', '국 담기 (국자)', '불고기 담기 (집게)', '브로콜리 담기 (집게)'];
const RAIL = 540;
const T = { x: 1000, y: 455, s: 0.9 };
const BINY = 610;
const ITEMS = [
  { k: 'rice', food: 'rice', well: 'rice', name: '밥', tool: '주걱', x: 640 },
  { k: 'soup', food: 'soup', well: 'soup', name: '국', tool: '국자', x: 860 },
  { k: 'meat', food: 'meat', well: 'a', name: '불고기', tool: '집게', x: 1080 },
  { k: 'broc', food: 'broc', well: 'b', name: '브로콜리', tool: '집게', x: 1300 },
];
const TOOL_SVG = {
  rice: '<rect x="-70" y="-7" width="110" height="14" rx="7" fill="#e8e0cc" stroke="#8a7a5a" stroke-width="3"/><ellipse cx="62" rx="30" ry="22" fill="#f4efe2" stroke="#8a7a5a" stroke-width="3"/>',
  soup: `<rect x="-70" y="-6" width="120" height="12" rx="6" fill="${STEEL_D}" ${OUT}/><circle cx="66" r="26" fill="${STEEL}" ${OUT}/>`,
  tongs: '<path d="M-70 -8L60 -16M-70 8L60 16" stroke="#3b4a57" stroke-width="10" stroke-linecap="round"/><path d="M-70 -8Q-84 0 -70 8" stroke="#3b4a57" stroke-width="10" fill="none"/>',
};
const KIDS = [{ shirt: '#f0a830', hair: '#2b211b' }, { shirt: '#4f9a5a', hair: '#3a2a22', long: true }, { shirt: '#2f6aa5', hair: '#1f1a17' }];

export async function run(task) {
  const st = openStage({ title: `🍛 ${task.name}`, sheet: '배식 순서', steps: STEPS });
  st.scene.innerHTML = `
    ${kitchen()}
    <g id="svKid"></g>
    <rect x="560" y="${RAIL}" width="1000" height="18" rx="6" fill="${STEEL}" ${OUT}/>
    <g id="svTray"></g>
    <rect x="560" y="${BINY - 20}" width="1000" height="40" rx="6" fill="${STEEL}" ${OUT}/>
    <rect x="575" y="${BINY + 20}" width="970" height="${760 - BINY - 20}" fill="${STEEL_D}" ${OUT}/>
    ${ITEMS.map(it => `<g transform="translate(${it.x} ${BINY - 14})">${binSvg(`svB-${it.k}`, { label: it.name, food: it.food, w: 170 })}</g>`).join('')}
    <g id="svTools">${ITEMS.map(it => `<g id="svT-${it.k}" data-obj="t-${it.k}"><rect x="-90" y="-34" width="190" height="68" fill="#fff" opacity=".01"/>${TOOL_SVG[it.k === 'meat' || it.k === 'broc' ? 'tongs' : it.k]}</g>`).join('')}</g>
    <text x="1060" y="${BINY - 100}" text-anchor="middle" font-size="18" font-weight="900" fill="#6b7680" id="svCount"></text>`;
  const $ = s => st.scene.querySelector(s);
  const toolHome = it => ({ x: it.x - 40, y: BINY + 10, r: -35 });
  const tools = ITEMS.map(it => new Piece($(`#svT-${it.k}`), toolHome(it).x, toolHome(it).y).set({ r: -35 }));
  const kidLayer = $('#svKid'); const trayLayer = $('#svTray');
  let small = false;

  for (let n = 0; n < KIDS.length; n++) {
    $('#svCount').textContent = `학생 ${n + 1} / ${KIDS.length}`;
    kidLayer.innerHTML = `<g>${personSvg('svK', KIDS[n])}</g>`;
    trayLayer.innerHTML = traySvg('svTr');
    const kid = new Piece(kidLayer.firstElementChild, 380, T.y + 30).set({ s: 0.8 });
    const tray = new Piece($('#svTr'), 380, T.y).set({ s: T.s });
    setMood(st, 'svK', 'happy');
    await Promise.all([kid.to({ x: T.x }, 600, ease.out), tray.to({ x: T.x }, 600, ease.out)]);
    say(st, n === 0 ? '안녕하세요! 맛있게 주세요.' : n === 1 ? '안녕하세요…' : '배고파요! 잘 먹겠습니다!', '학생');
    for (let i = 0; i < ITEMS.length; i++) {
      const it = ITEMS[i];
      st.step(i); st.allow(`t-${it.k}`);
      if (n === 1 && it.k === 'broc') {
        setMood(st, 'svK', 'worried');
        await ask(st, task.choice, { who: '학생' });
        small = true; st.allow(`t-${it.k}`);
        st.hint('<em>브로콜리</em>를 <em>조금만</em> 담아 주며 권해 봐요');
      } else {
        st.hint(`<em>${it.tool}</em>${josa(it.tool, '으로/로')} <em>${it.name}</em>${josa(it.name, '을/를')} 식판에 담아요 <small>학생 ${n + 1} / ${KIDS.length}</small>`);
      }
      const [wx, wy] = TRAY_WELLS[it.well];
      const at = { x: T.x + wx * T.s, y: T.y + wy * T.s };
      st.zone('well', at.x, at.y, 46, 34);
      if (n === 0 && i === 0) st.guide('drag', toolHome(it), at);
      await st.drag(tools[i], { zones: [{ x: at.x, y: at.y, r: 90 }], anchor: () => { const a = (tools[i].r * Math.PI) / 180; return { x: tools[i].x + Math.cos(a) * 60, y: tools[i].y + Math.sin(a) * 60 }; } });
      st.stopGuide(); st.zone('well');
      await tools[i].to({ x: at.x - 50, y: at.y - 10, r: 0 }, 140);
      sfx.snap();
      fillWell($('#svTr'), it.well, it.food, n === 1 && it.k === 'broc' ? 0.45 : 1);
      await tools[i].to(toolHome(it), 220, ease.out);
    }
    if (n === 1) { setMood(st, 'svK', 'happy'); say(st, '조금이면… 한 번 먹어 볼게요!', '학생'); } else say(st, '감사합니다!', '학생');
    sfx.ok();
    await sleep(900);
    await Promise.all([kid.to({ x: 1700 }, 600, ease.io), tray.to({ x: 1700 }, 600, ease.io)]);
    say(st, '');
  }
  sfx.great();
  st.floatText(1060, 300, '배식 끝!');
  await sleep(800);

  await st.result({
    head: '배식 끝! 🍛',
    rows: [['배식한 학생', `${KIDS.length}명`], ['담은 순서', '밥 → 국 → 불고기 → 브로콜리'], ['브로콜리 싫어하는 학생', small ? '조금만 담아 권하기' : '-'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
