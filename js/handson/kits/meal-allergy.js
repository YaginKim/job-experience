// 알레르기 학생 확인: 어떻게 할지 대답 고르기(관리자 선택지) → 알레르기 명단에서 땅콩 알레르기 학생 찾아 누르기
// → 이름표 식판마다 반찬 놓기: 땅콩 알레르기 학생은 대체 반찬, 나머지는 땅콩 소스 반찬(틀리면 실수).
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, ask, shuffle, score, say, josa } from './common.js';
import { kitchen, counter, traySvg, fillWell, FOOD, STEEL } from './kitchen.js';

export const STEPS = ['어떻게 할지 정하기', '명단에서 땅콩 알레르기 학생 찾기', '식판마다 알맞은 반찬 놓기'];
export const KIDS = [
  { name: '김하늘', allergy: '땅콩', peanut: true },
  { name: '박서준', allergy: '없음' },
  { name: '이도윤', allergy: '땅콩', peanut: true },
  { name: '최유나', allergy: '우유' },
  { name: '정민호', allergy: '없음' },
];
const TOP = 640;
const TX = i => 650 + i * 205;
const TY = 560;
const BOWLS = { peanut: { x: 330, y: 470, name: '땅콩 소스 무침' }, alt: { x: 330, y: 650, name: '대체 반찬 (달걀)' } };
const LIST = { x0: 1130, y0: 90, w: 430 };

export async function run(task) {
  const st = openStage({ title: `⚠ ${task.name}`, sheet: '알레르기 확인 순서', steps: STEPS });
  const kids = shuffle(KIDS);
  st.scene.innerHTML = `
    ${kitchen()}
    <g id="alList"><rect x="${LIST.x0}" y="${LIST.y0}" width="${LIST.w}" height="${62 + kids.length * 44}" rx="10" fill="#fff" ${OUT}/>
      <text x="${LIST.x0 + LIST.w / 2}" y="${LIST.y0 + 34}" text-anchor="middle" font-size="21" font-weight="900" fill="#c0392b">⚠ 알레르기 명단</text>
      ${kids.map((k, i) => `<g id="alRow${i}"><rect x="${LIST.x0 + 10}" y="${LIST.y0 + 50 + i * 44}" width="${LIST.w - 20}" height="38" rx="6" fill="#fff"/>
        <text x="${LIST.x0 + 28}" y="${LIST.y0 + 76 + i * 44}" font-size="19" font-weight="900" fill="#2f3a44">${k.name}</text>
        <text x="${LIST.x0 + LIST.w - 28}" y="${LIST.y0 + 76 + i * 44}" text-anchor="end" font-size="18" font-weight="800" fill="${k.allergy === '없음' ? '#9aa3ab' : '#c0392b'}">${k.allergy}</text></g>`).join('')}</g>
    <rect x="560" y="90" width="520" height="70" rx="10" fill="#fff6d0" ${OUT}/><text x="820" y="135" text-anchor="middle" font-size="20" font-weight="900" fill="#6b4a26">오늘 반찬: 땅콩 소스 무침 🥜</text>
    ${counter(540, 1580, TOP)}
    ${Object.entries(BOWLS).map(([k, b]) => `<g id="alBowl-${k}" transform="translate(${b.x} ${b.y})"><path d="M-90 -30Q-86 40 0 44Q86 40 90 -30Z" fill="${STEEL}" ${OUT}/>
      <ellipse cy="-30" rx="90" ry="22" fill="#dfe5ea" ${OUT}/><g transform="translate(0 -30) scale(1.8 .8)">${FOOD[k]}</g>
      <rect x="-80" y="52" width="160" height="30" rx="8" fill="${k === 'alt' ? '#2f6aa5' : '#c9a06a'}"/><text y="73" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">${b.name}</text></g>`).join('')}
    <g id="alTrays">${kids.map((k, i) => `<g transform="translate(${TX(i)} ${TY}) scale(.74)">${traySvg(`alT${i}`, { name: k.name })}</g>`).join('')}</g>
    <g id="alPieces"></g>`;
  const $ = s => st.scene.querySelector(s);
  kids.forEach((_, i) => { const tr = $(`#alT${i}`); fillWell(tr, 'rice', 'rice'); fillWell(tr, 'soup', 'soup'); fillWell(tr, 'a', 'kimchi', 0.9); fillWell(tr, 'c', 'brocS', 1.2); });

  // ---------------------------------------------------------------- 1) 대답
  st.step(0); st.allow();
  st.hint('오늘 반찬에 <em>땅콩</em>이 들어가요. 어떻게 할까요?');
  await ask(st, task.choice, { who: '상황' });
  await sleep(1400); say(st, '');

  // ---------------------------------------------------------------- 2) 명단
  st.step(1); st.allow('row');
  kids.forEach((_, i) => $(`#alRow${i}`).setAttribute('data-obj', 'row'));
  st.hint('<em>알레르기 명단</em>에서 <em>땅콩 알레르기</em>가 있는 학생을 모두 눌러 표시해요');
  const need = kids.filter(k => k.peanut).length;
  let found = 0;
  await new Promise((res) => {
    kids.forEach((k, i) => {
      const row = $(`#alRow${i}`);
      const h = (e) => {
        e.preventDefault();
        if (!k.peanut) { sfx.tap(); st.toast(k.allergy === '없음' ? `<b>${k.name}</b>${josa(k.name, '은/는')} 알레르기가 없어요` : `<b>${k.name}</b>${josa(k.name, '은/는')} <b>${k.allergy}</b> 알레르기예요. 오늘 반찬과는 상관없어요`, 1600); return; }
        row.removeEventListener('pointerdown', h); row.removeAttribute('data-obj');
        row.querySelector('rect').setAttribute('fill', '#fde3df'); sfx.ok();
        row.insertAdjacentHTML('beforeend', `<text x="${LIST.x0 + 170}" y="${LIST.y0 + 77 + i * 44}" font-size="20" fill="#c0392b">✔</text>`);
        found += 1; if (found >= need) res();
      };
      row.addEventListener('pointerdown', h);
    });
  });
  kids.forEach((_, i) => $(`#alRow${i}`).removeAttribute('data-obj'));

  // ---------------------------------------------------------------- 3) 반찬
  st.step(2); st.allow('side');
  st.hint('식판 <em>이름표</em>를 보고 반찬을 놓아요. <em>땅콩 알레르기</em> 학생은 <em>대체 반찬</em>, 나머지는 <em>땅콩 소스 무침</em>');
  const zones = kids.map((_, i) => ({ x: TX(i), y: TY - 30, r: 80 }));
  const layer = $('#alPieces');
  let filled = 0;
  let finish; const allDone = new Promise(r => { finish = r; });
  st.guide('drag', { x: BOWLS.alt.x, y: BOWLS.alt.y - 30 }, { x: TX(kids.findIndex(k => k.peanut)), y: TY - 30 });
  const spawner = async (kind) => {
    while (filled < kids.length) {
      const b = BOWLS[kind];
      layer.insertAdjacentHTML('beforeend', `<g data-obj="side"><circle r="40" fill="#fff" opacity=".01"/><g transform="scale(1.3)">${FOOD[kind]}</g></g>`);
      const p = new Piece(layer.lastElementChild, b.x, b.y - 34);
      const z = await st.drag(p, { zones, cancel: () => filled >= kids.length });
      st.stopGuide();
      const k = kids[z];
      const ok = kind === 'alt' ? !!k.peanut : !k.peanut;
      if (!ok) {
        st.addMistake(); sfx.no();
        st.toast(kind === 'peanut'
          ? `<span class="hs-warn">위험해요! <b>${k.name}</b>${josa(k.name, '은/는')} <b>땅콩 알레르기</b>가 있어요. 대체 반찬을 줘야 해요</span>`
          : `<span class="hs-warn"><b>${k.name}</b>${josa(k.name, '은/는')} 땅콩 알레르기가 없어요. 대체 반찬은 알레르기 학생 몫이에요</span>`, 2400);
        await p.to({ x: b.x, y: b.y - 34, s: 0.3 }, 260); p.el.remove();
        continue;
      }
      zones[z].used = true;
      p.el.remove(); sfx.snap();
      fillWell($(`#alT${z}`), 'b', kind, 1.2);
      filled += 1;
      if (filled >= kids.length) finish();
    }
  };
  spawner('peanut'); spawner('alt');
  await allDone;
  layer.innerHTML = '';
  kids.forEach((k, i) => { if (k.peanut) $(`#alT${i}`).insertAdjacentHTML('beforeend', '<g transform="translate(108 -70)"><circle r="22" fill="#e2463a" stroke="#fff" stroke-width="4"/><text y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">!</text></g>'); });
  sfx.great(); st.floatText(1060, 380, '알레르기 학생 식판 준비 완료!');
  await sleep(1100);

  await st.result({
    head: '알레르기 확인 끝! ⚠',
    rows: [['땅콩 알레르기', kids.filter(k => k.peanut).map(k => k.name).join(', ')], ['대체 반찬', `${need}명`], ['땅콩 소스 무침', `${kids.length - need}명`], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
