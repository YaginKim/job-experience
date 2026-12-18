// 시끄러운 열람실: 소음계가 빨갛게 올라가요 → 떠드는 학생들에게 다가가기 → 어떻게 말할지 고르기(관리자 선택지)
// → 스터디룸 예약판에서 비어 있는 방 고르기(사용 중인 방은 실수) → 학생들이 스터디룸으로 가고 열람실이 조용해져요.
import { openStage, Piece, sfx, sleep, ease } from '../stage.js';
import { OUT, ask, say, setMood, personSvg, shuffle, score } from './common.js';
import { room } from './library.js';

export const STEPS = ['떠드는 학생들에게 조용히 다가가기', '학생들에게 말하기', '비어 있는 스터디룸 찾아 안내하기'];
const TOP = 640;
const KIDS = [{ x: 650, shirt: '#f0a830' }, { x: 800, shirt: '#4f9a5a', long: true }, { x: 950, shirt: '#2f6aa5' }];
const USERS = [{ x: 1110, shirt: '#b8457a', long: true }, { x: 1250, shirt: '#5f7080' }];
const DOOR = { x: 1500, y: 760 };
const CHATTER = ['와하하!', '진짜?!', '대박!', '하하하', '그래서?!'];

export async function run(task) {
  const st = openStage({ title: `🤫 ${task.name}`, sheet: '열람실 안내 순서', steps: STEPS });
  const rooms = shuffle([{ name: '스터디룸 A', busy: true }, { name: '스터디룸 B', busy: false }, { name: '스터디룸 C', busy: true }]);
  st.scene.innerHTML = `
    ${room({ windows: false })}
    <g id="lnMeter"><rect x="880" y="96" width="300" height="70" rx="12" fill="#fff" ${OUT}/>
      <text x="900" y="124" font-size="17" font-weight="900" fill="#2f3a44">🔊 열람실 소음</text>
      <rect x="900" y="136" width="260" height="18" rx="9" fill="#e6e9ec"/><rect id="lnBar" x="900" y="136" width="240" height="18" rx="9" fill="#e2463a"/></g>
    <g id="lnBoard"><rect x="1290" y="96" width="280" height="250" rx="12" fill="#fff" ${OUT}/>
      <text x="1430" y="132" text-anchor="middle" font-size="19" font-weight="900" fill="#2f6aa5">그룹 스터디룸 예약판</text>
      ${rooms.map((r, i) => `<g id="lnRm${i}" data-room="${r.busy ? 'busy' : 'free'}"><rect x="1306" y="${150 + i * 62}" width="248" height="52" rx="10" fill="${r.busy ? '#fde3df' : '#dff5e6'}" stroke="${r.busy ? '#e2463a' : '#3cb371'}" stroke-width="3"/>
        <text x="1322" y="${183 + i * 62}" font-size="18" font-weight="900" fill="#2f3a44">${r.name}</text>
        <text x="1540" y="${183 + i * 62}" text-anchor="end" font-size="16" font-weight="900" fill="${r.busy ? '#c0392b' : '#2e9e5b'}">${r.busy ? '사용 중' : '비어 있음'}</text></g>`).join('')}</g>
    <g transform="translate(${DOOR.x} ${DOOR.y})"><rect x="-70" y="-380" width="140" height="380" rx="6" fill="#a3773f" ${OUT}/><rect x="-50" y="-350" width="100" height="90" rx="6" fill="#e3f1f8"/>
      <circle cx="46" cy="-180" r="8" fill="#f0d060"/><text y="-292" text-anchor="middle" font-size="15" font-weight="900" fill="#2f3a44">스터디룸</text></g>
    ${[...KIDS, ...USERS].map((p, i) => `<g transform="translate(${p.x} ${TOP + 10}) scale(.72)">${personSvg(`lnP${i}`, { shirt: p.shirt, long: !!p.long })}</g>`).join('')}
    <g id="lnHit" data-obj="group"><rect x="560" y="330" width="470" height="320" fill="#fff" opacity=".01"/></g>
    <rect x="560" y="${TOP}" width="780" height="24" rx="6" fill="#c48a4a" ${OUT}/>
    <path d="M590 ${TOP + 24}V760M1310 ${TOP + 24}V760" stroke="#8a6238" stroke-width="18"/>
    ${[700, 860, 1150].map(x => `<rect x="${x - 40}" y="${TOP - 12}" width="80" height="12" rx="3" fill="#fff" ${OUT}/>`).join('')}`;
  const $ = s => st.scene.querySelector(s);
  KIDS.forEach((_, i) => setMood(st, `lnP${i}`, 'happy'));
  USERS.forEach((_, i) => setMood(st, `lnP${KIDS.length + i}`, 'worried'));

  // noise meter + chatter
  let level = 0.92; let alive = true;
  const bar = $('#lnBar');
  const tick = () => {
    if (!alive || !st.root.isConnected) return;
    const v = Math.max(0.05, Math.min(1, level + (Math.random() - 0.5) * 0.12));
    bar.setAttribute('width', (260 * v).toFixed(0));
    bar.setAttribute('fill', v > 0.66 ? '#e2463a' : v > 0.35 ? '#e8a33b' : '#3cb371');
    setTimeout(tick, 140);
  };
  tick();
  let talk = 0;
  const chat = setInterval(() => {
    if (!st.root.isConnected) { clearInterval(chat); return; }
    if (level < 0.6) return;
    const k = KIDS[talk % KIDS.length]; talk += 1;
    st.floatText(k.x + 30, 360, CHATTER[talk % CHATTER.length]);
  }, 900);
  const stopAll = () => { alive = false; clearInterval(chat); };

  try {
    // -------------------------------------------------------------- 1) 다가가기
    st.step(0); st.allow('group');
    st.hint('열람실이 시끄러워요. <em>떠드는 학생들</em>에게 조용히 다가가요 <small>멀리서 소리치지 않아요</small>');
    st.guide('tap', { x: 800, y: 480 });
    await st.tap($('#lnHit'));
    st.stopGuide(); $('#lnHit').removeAttribute('data-obj');
    level = 0.75;

    // -------------------------------------------------------------- 2) 말하기
    st.step(1); st.allow();
    st.hint('학생들에게 뭐라고 말할까요?');
    await ask(st, task.choice, { who: '상황' });
    level = 0.45;
    KIDS.forEach((_, i) => setMood(st, `lnP${i}`, 'normal'));
    say(st, '아, 죄송해요! 그런데 같이 할 숙제가 있어서요… 어디서 얘기하면 돼요?', '학생들');
    await sleep(2200);
    say(st, '');

    // -------------------------------------------------------------- 3) 스터디룸
    st.step(2); st.allow('room');
    rooms.forEach((_, i) => $(`#lnRm${i}`).setAttribute('data-obj', 'room'));
    st.hint('<em>스터디룸 예약판</em>에서 지금 <em>비어 있는 방</em>을 눌러 안내해요');
    const free = rooms.findIndex(r => !r.busy);
    await new Promise((res) => {
      rooms.forEach((r, i) => $(`#lnRm${i}`).addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (r.busy) { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn"><b>${r.name}</b>은(는) 다른 사람들이 <b>사용 중</b>이에요</span>`, 2000); return; }
        res();
      }));
    });
    sfx.ok();
    rooms.forEach((_, i) => $(`#lnRm${i}`).removeAttribute('data-obj'));
    $(`#lnRm${free} rect`).setAttribute('stroke-width', '6');
    say(st, `${rooms[free].name}가 비어 있어요. 거기서는 이야기해도 괜찮아요.`, '나');
    await sleep(1500);
    say(st, '고맙습니다! 그쪽으로 갈게요.', '학생들');
    // the kids walk to the study room
    const walkers = KIDS.map((k, i) => new Piece($(`#lnP${i}`).parentNode, k.x, TOP + 10).set({ s: 0.72 }));
    await Promise.all(walkers.map((w, i) => sleep(i * 160).then(() => w.to({ x: DOOR.x, y: TOP + 40, s: 0.6 }, 1100, ease.io)).then(() => { w.el.style.transition = 'opacity .25s'; w.el.style.opacity = '0'; })));
    level = 0.1; sfx.thud();
    USERS.forEach((_, i) => setMood(st, `lnP${KIDS.length + i}`, 'happy'));
    say(st, '');
    st.floatText(1180, 380, '조용해졌어요 😊');
    sfx.great();
    await sleep(1400);
  } finally {
    stopAll();
  }

  await st.result({
    head: '열람실이 조용해졌어요! 🤫',
    rows: [['한 일', '다가가서 부드럽게 설명하기'], ['안내한 곳', '비어 있는 그룹 스터디룸'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
