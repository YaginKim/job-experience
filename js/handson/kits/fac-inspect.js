// 불량 검사: 돋보기로 완성품 3대를 살펴 덜 조인 나사 찾기 → 어떻게 할지 대답 고르기(관리자 선택지)
// → 불량 스티커 붙이기 → 불량품 칸으로 옮기기 → 무전기로 반장님께 보고.
import { openStage, Piece, sfx, sleep, ease, anim, NS } from '../stage.js';
import { OUT, ask, say, place, score } from './common.js';
import { workshop, fanSvg, looseAt, radioSvg } from './factory.js';

export const STEPS = ['돋보기로 제품 살펴보기', '어떻게 할지 정하기', '불량 스티커 붙이기', '불량품 칸으로 옮기기', '무전기로 반장님께 보고하기'];
const BENCH = 640;
const SC = 0.6;
const FANS = [720, 960, 1200];
const LENS = { x: 1450, y: 290 };
const STICK = { x: 1450, y: 470 };
const BAD = { x: 1455, y: BENCH };
const RADIO = { x: 620, y: 566 };
const ZOOM = 2.2;

export async function run(task) {
  const st = openStage({ title: `🔍 ${task.name}`, sheet: '불량 검사 순서', steps: STEPS });
  const d = Math.floor(Math.random() * 3);
  const kind = Math.random() < 0.5 ? 'base' : 'guard';
  const la = looseAt(kind, SC);
  const DEF = { x: FANS[d] + la.x, y: BENCH + la.y };
  st.defs.innerHTML = '<clipPath id="ipClip"><circle id="ipClipC" r="64"/></clipPath>';
  st.scene.innerHTML = `
    ${workshop()}
    <g id="ipView">
      <rect x="0" y="160" width="1600" height="600" fill="#dfe5ea"/>
      <rect x="530" y="${BENCH}" width="1060" height="26" rx="6" fill="#c9a06a" ${OUT}/><rect x="540" y="${BENCH + 26}" width="1040" height="94" fill="#8d9aa6" ${OUT}/>
      <rect x="1340" y="${BENCH - 4}" width="230" height="10" fill="#d64b3a"/>
      <text x="1455" y="${BENCH + 70}" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">불량품 칸</text>
      ${FANS.map((x, i) => `<text x="${x}" y="${BENCH + 70}" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">${i + 1}번</text>`).join('')}
      <g id="ipFans">${FANS.map((x, i) => `<g id="ipFan${i}" transform="translate(${x} ${BENCH})">${fanSvg(`ipF${i}`, { scale: SC, loose: i === d ? kind : null })}</g>`).join('')}</g>
    </g>
    ${radioSvg('ipRadio')}
    <g id="ipSheet"><rect x="${STICK.x - 70}" y="${STICK.y - 44}" width="140" height="88" rx="8" fill="#fff" ${OUT}/>
      <text x="${STICK.x}" y="${STICK.y + 66}" text-anchor="middle" font-size="17" font-weight="900" fill="#2f3a44">불량 스티커</text></g>
    <g id="ipSticker" data-obj="sticker"><rect x="-46" y="-26" width="92" height="52" rx="8" fill="#d64b3a" stroke="#fff" stroke-width="4"/><text y="10" text-anchor="middle" font-size="26" font-weight="900" fill="#fff">불량</text></g>
    <g id="ipZoom" clip-path="url(#ipClip)" style="display:none"><use id="ipUse" href="#ipView"/></g>
    <g id="ipLens" data-obj="lens"><circle r="68" fill="#fff" opacity=".18"/><path d="M48 48L112 112" stroke="#5a4636" stroke-width="22" stroke-linecap="round"/>
      <circle r="68" fill="none" stroke="#2f3a44" stroke-width="12"/><circle r="68" fill="none" stroke="#c7ced4" stroke-width="5"/><path d="M-40 -30Q-30 -46 -10 -50" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/></g>
    <text x="${LENS.x}" y="${LENS.y + 120}" text-anchor="middle" font-size="17" font-weight="900" fill="#2f3a44" id="ipLensTag">돋보기</text>`;
  const $ = s => st.scene.querySelector(s);
  const lens = new Piece($('#ipLens'), LENS.x, LENS.y);
  const sticker = new Piece($('#ipSticker'), STICK.x, STICK.y);
  new Piece($('#ipRadio'), RADIO.x, RADIO.y);
  const fan = new Piece($(`#ipFan${d}`), FANS[d], BENCH);

  // ---------------------------------------------------------------- 1) 돋보기
  st.step(0); st.allow('lens');
  st.hint('<em>돋보기</em>를 끌고 다니며 제품 3대를 꼼꼼히 살펴요<small>나사가 덜 조여진 곳을 찾아요</small>');
  st.guide('drag', LENS, { x: FANS[0], y: 520 });
  const zoom = $('#ipZoom'); const clip = st.defs.querySelector('#ipClipC'); const use = $('#ipUse');
  const show = (p) => {
    zoom.style.display = '';
    clip.setAttribute('cx', p.x.toFixed(1)); clip.setAttribute('cy', p.y.toFixed(1));
    use.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${ZOOM}) translate(${(-p.x).toFixed(1)} ${(-p.y).toFixed(1)})`);
  };
  await new Promise((res) => {
    const el = lens.el; let g = null; let dwell = 0; let last = 0; let done = false;
    const dn = (e) => { if (done) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } const p = st.point(e); g = { dx: p.x - lens.x, dy: p.y - lens.y }; last = performance.now(); sfx.pick(); st.stopGuide(); $('#ipLensTag')?.remove(); };
    const mv = (e) => {
      if (!g || done) return;
      const p = st.point(e); lens.set({ x: Math.max(560, Math.min(1540, p.x - g.dx)), y: Math.max(200, Math.min(700, p.y - g.dy)) });
      show(lens);
      const now = performance.now();
      if (Math.hypot(lens.x - DEF.x, lens.y - DEF.y) < 40) dwell += now - last; else dwell = Math.max(0, dwell - (now - last));
      last = now;
      if (dwell > 350) { done = true; off(); res(); }
    };
    const up = () => { g = null; };
    const off = () => { el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
  sfx.ok();
  const ring = document.createElementNS(NS, 'circle');
  ring.setAttribute('r', '30'); ring.setAttribute('fill', 'none'); ring.setAttribute('stroke', '#d64b3a'); ring.setAttribute('stroke-width', '6');
  ring.setAttribute('cx', (DEF.x - FANS[d]).toFixed(1)); ring.setAttribute('cy', (DEF.y - BENCH).toFixed(1));
  fan.el.appendChild(ring);
  st.floatText(DEF.x, DEF.y - 80, `${d + 1}번 나사가 덜 조여졌어요!`, '#c0392b');
  await sleep(1400);
  zoom.style.display = 'none';
  await lens.to({ ...LENS }, 400, ease.io);
  lens.el.removeAttribute('data-obj');

  // ---------------------------------------------------------------- 2) 대답
  st.step(1); st.allow();
  st.hint('불량품을 찾았어요. <em>어떻게 할까요?</em>');
  await ask(st, task.choice, { who: '상황' });
  say(st, '');

  // ---------------------------------------------------------------- 3) 스티커
  st.step(2); st.allow('sticker');
  const at = { x: FANS[d], y: BENCH - 150 };
  await place(st, sticker, {
    to: at, r: 130, zone: [90, 110],
    hint: `<em>불량 스티커</em>를 <em>${d + 1}번</em> 제품에 붙여요<small>다른 사람이 모르고 쓰지 않게 표시해요</small>`,
    wrong: FANS.map((x, i) => i === d ? null : { x, y: BENCH - 150, r: 130, msg: `${i + 1}번은 정상 제품이에요. 불량은 ${d + 1}번이에요` }).filter(Boolean),
  });
  sfx.snap();
  sticker.el.removeAttribute('data-obj');
  sticker.set({ x: 0, y: -150 }); fan.el.appendChild(sticker.el);

  // ---------------------------------------------------------------- 4) 불량품 칸
  st.step(3); st.allow('fan');
  await Promise.all([$('#ipSheet'), lens.el].map(el => anim(300, k => el.setAttribute('opacity', (1 - k).toFixed(2)))));
  $('#ipSheet').remove(); lens.el.remove();
  fan.el.setAttribute('data-obj', 'fan');
  await place(st, fan, { to: BAD, r: 140, zone: [120, 40], hint: '불량품을 빨간 <em>불량품 칸</em>으로 옮겨 따로 두어요<small>정상품과 섞이지 않게!</small>' });
  sfx.thud(); fan.el.removeAttribute('data-obj');

  // ---------------------------------------------------------------- 5) 보고
  st.step(4); st.allow('radio');
  st.hint('<em>무전기</em>를 눌러 반장님께 불량을 알려요');
  st.guide('tap', RADIO);
  await st.tap($('#ipRadio'));
  st.stopGuide(); sfx.chirp();
  say(st, `${d + 1}번 제품 ${kind === 'base' ? '받침대' : '안전망'} 나사가 덜 조여져서 불량품 칸에 두었습니다.`, '나');
  await sleep(2200);
  say(st, '보고 고마워요! 같은 작업대에서 만든 제품의 나사도 다시 확인할게요.', '반장님');
  sfx.great();
  await sleep(2600);
  say(st, '');

  await st.result({
    head: '불량 검사 끝! 🔍',
    rows: [['찾은 불량', `${d + 1}번 제품 · ${kind === 'base' ? '받침대' : '안전망'} 나사 덜 조임`], ['한 일', '표시 → 분리 → 보고'], ['실수', `${st.mistakes}번`]],
    quality: score(st),
  });
  await st.close();
  return { quality: score(st) };
}
