// 우편물 분류: 우편물을 하나씩 집어 받는 곳을 읽고, 우편물 분류함의 알맞은 칸에 넣기(틀리면 실수).
// 어떤 우편물은 칸 이름이 아니라 '보건 선생님'처럼 사람이 적혀 있어서, 어느 칸인지 생각해야 해요.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, shuffle, score } from './common.js';
import { office, desk, INK } from './office.js';

const STEPS = ['우편물 받는 곳 읽기', '알맞은 칸에 넣기', '다 넣었는지 확인하기'];
const SLOTS = ['교장실', '교무실', '행정실', '과학실', '보건실', '도서관'];
const SX = i => 820 + (i % 3) * 240;
const SY = i => 300 + Math.floor(i / 3) * 175;
const MAIL = [
  { to: '과학실', who: '과학실 앞', kind: 'box' },
  { to: '보건실', who: '보건 선생님께' },
  { to: '교장실', who: '교장 선생님께' },
  { to: '도서관', who: '사서 선생님께' },
  { to: '행정실', who: '행정실장님께' },
  { to: '교무실', who: '교무실 앞' },
  { to: '보건실', who: '보건실 앞', kind: 'box' },
  { to: '교무실', who: '2학년 담임 선생님들께' },
];
const HOME = { x: 330, y: 610 };
const WHO = { '보건 선생님께': '보건 선생님은 <b>보건실</b>에 계셔요', '교장 선생님께': '교장 선생님은 <b>교장실</b>에 계셔요', '사서 선생님께': '사서 선생님은 <b>도서관</b>에서 일해요', '행정실장님께': '행정실장님은 <b>행정실</b>에 계셔요', '2학년 담임 선생님들께': '담임 선생님들은 <b>교무실</b>에 계셔요' };

const mailSvg = (id, m) => m.kind === 'box'
  ? `<g id="${id}" data-obj="mail"><rect x="-96" y="-76" width="192" height="152" fill="#fff" opacity=".01"/><rect x="-84" y="-64" width="168" height="128" rx="6" fill="#c9a06a" ${OUT}/>
     <path d="M-84 -30H84" stroke="#a3773f" stroke-width="6"/><rect x="-66" y="-12" width="132" height="58" rx="5" fill="#fff" ${OUT}/>
     <text y="10" text-anchor="middle" font-size="13" font-weight="800" fill="#6b7680">받는 곳</text><text y="36" text-anchor="middle" font-size="19" font-weight="900" fill="${INK}">${m.who}</text></g>`
  : `<g id="${id}" data-obj="mail"><rect x="-106" y="-66" width="212" height="132" fill="#fff" opacity=".01"/><rect x="-96" y="-56" width="192" height="112" rx="6" fill="#fbf6ea" ${OUT}/>
     <path d="M-96 -56L0 6L96 -56" fill="none" stroke="#c9b48a" stroke-width="4"/><rect x="58" y="-48" width="30" height="36" fill="#e2463a"/>
     <text y="24" text-anchor="middle" font-size="13" font-weight="800" fill="#6b7680">받는 사람</text><text y="${m.who.length > 8 ? 46 : 48}" text-anchor="middle" font-size="${m.who.length > 8 ? 15 : 19}" font-weight="900" fill="${INK}">${m.who}</text></g>`;

export async function run(task) {
  const st = openStage({ title: `✉ ${task.name}`, sheet: '우편물 분류 순서', steps: STEPS });
  const mail = shuffle(MAIL);
  st.scene.innerHTML = `
    ${office()}
    ${desk(150, 540, 680)}
    <rect x="${SX(0) - 140}" y="${SY(0) - 110}" width="${SX(2) - SX(0) + 280}" height="${SY(3) - SY(0) + 200}" rx="10" fill="#8a6238" ${OUT}/>
    <rect x="${SX(1) - 110}" y="${SY(0) - 150}" width="220" height="40" rx="8" fill="#fff" ${OUT}/><text x="${SX(1)}" y="${SY(0) - 122}" text-anchor="middle" font-size="20" font-weight="900" fill="${INK}">우편물 분류함</text>
    ${SLOTS.map((s, i) => `<g id="omS${i}"><rect x="${SX(i) - 110}" y="${SY(i) - 80}" width="220" height="150" rx="6" fill="#5a4030" ${OUT}/>
      <rect x="${SX(i) - 60}" y="${SY(i) + 40}" width="120" height="34" rx="6" fill="#fff" ${OUT}/><text x="${SX(i)}" y="${SY(i) + 64}" text-anchor="middle" font-size="19" font-weight="900" fill="${INK}">${s}</text>
      <g class="in"></g></g>`).join('')}
    <text x="${HOME.x}" y="${HOME.y + 120}" text-anchor="middle" font-size="17" font-weight="900" fill="#6b7680" id="omLeft"></text>
    <g id="omPile">${mail.slice(1).map((_, i) => `<rect x="${HOME.x - 96 + i * 3}" y="${HOME.y - 50 + i * 5}" width="192" height="112" rx="6" fill="#efe7d6" stroke="#4a3b33" stroke-width="3"/>`).join('')}</g>
    <g id="omMail"></g>`;
  const $ = s => st.scene.querySelector(s);
  const counts = SLOTS.map(() => 0);
  let wrongs = 0;
  st.allow('mail');
  for (let n = 0; n < mail.length; n++) {
    const m = mail[n];
    $('#omLeft').textContent = `남은 우편물 ${mail.length - n}개`;
    const pile = $('#omPile'); if (pile.lastElementChild && n > 0) pile.lastElementChild.remove();
    $('#omMail').innerHTML = mailSvg('omM', m);
    const p = new Piece($('#omM'), HOME.x, HOME.y);
    st.step(n === 0 ? 0 : 1);
    st.hint(n === 0 ? '맨 위 우편물의 <em>받는 사람</em>을 읽고, 분류함의 <em>알맞은 칸</em>에 넣어요' : `<em>${m.who}</em> — 어느 칸일까요? <small>${n + 1} / ${mail.length}</small>`);
    if (n === 0) st.guide('drag', HOME, { x: SX(SLOTS.indexOf(m.to)), y: SY(SLOTS.indexOf(m.to)) });
    for (;;) {
      const z = await st.drag(p, { zones: SLOTS.map((_, i) => ({ x: SX(i), y: SY(i), r: 95 })), right: SLOTS.indexOf(m.to) });
      st.stopGuide();
      if (n === 0) st.step(1);
      if (SLOTS[z] === m.to) break;
      st.addMistake(); wrongs += 1; sfx.no();
      st.toast(`<span class="hs-warn">여기는 <b>${SLOTS[z]}</b> 칸이에요. ${WHO[m.who] || `<b>${m.to}</b> 칸을 찾아요`}</span>`, 2000);
      await p.to({ ...HOME }, 300, ease.back);
    }
    const i = SLOTS.indexOf(m.to);
    $('#omM').removeAttribute('data-obj');
    await p.to({ x: SX(i), y: SY(i) - 10, s: 0.55 }, 160);
    sfx.snap();
    counts[i] += 1;
    $('#omMail').innerHTML = '';
    $(`#omS${i} .in`).insertAdjacentHTML('beforeend', `<rect x="${SX(i) - 80 + counts[i] * 8}" y="${SY(i) - 66 + counts[i] * 6}" width="${m.kind === 'box' ? 90 : 110}" height="${m.kind === 'box' ? 60 : 62}" rx="4" fill="${m.kind === 'box' ? '#c9a06a' : '#fbf6ea'}" stroke="#4a3b33" stroke-width="3"/>`);
    await sleep(150);
  }
  $('#omLeft').textContent = '남은 우편물 0개';
  st.step(2);
  st.hint('책상 위 우편물이 <em>다 비었어요</em>. 분류 끝!');
  sfx.great(); st.floatText(SX(1), SY(0) - 170, '분류 완료!');
  await sleep(1100);

  await st.result({
    head: '우편물 분류 끝! ✉',
    rows: [['분류한 우편물', `${mail.length}개`], ['다시 넣은 우편물', `${wrongs}번`], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
