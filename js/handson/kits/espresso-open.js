// 커피 머신 오픈 준비: 전원 → 예열 → 원두 통 채우기 → 분쇄도 → 테스트 샷(포터필터부터) → 맛 보기.
// The bar picture and the shot routine live in ./bar.js (카페라테도 같이 써요).
import { openStage, Piece, sfx, anim, sleep, clamp, lerp, ease } from '../stage.js';
import {
  buildBar, judge, extractPenalty, GR, GRIND, HOP, POWER, GAUGE,
} from './bar.js';

export { judge };

export const STEPS = [
  '빨간 전원 버튼 켜기',
  '예열 기다리기 (바늘이 초록 칸까지)',
  '원두 통 채우고 뚜껑 닫기',
  `분쇄도 ${GRIND}에 맞추기`,
  '포터필터를 돌려 빼서 원두 갈아 담기',
  '탬퍼로 꾹 누르기 (탬핑)',
  '포터필터를 머신에 돌려 끼우기',
  '잔 2개 받치기 → 추출 버튼 → 25~30초에 멈추기',
  '맛 보기',
];

export async function run(task) {
  const st = openStage({ title: `☕ ${task.name}`, sheet: '오픈 준비 순서', steps: STEPS });
  const bar = buildBar(st, { cups: 'demi', beans: 0.12, dial: 5, steps: { grind: 4, tamp: 5, mount: 6, brew: 7 } });
  const { $, rec, cups } = bar;
  const bag = new Piece($('#esBag'), 1440, 482);
  const lid = new Piece($('#esLid'), 0, 0);
  const pulse = (el, on) => el.classList.toggle('pulse', on);

  // ---------------------------------------------------------------- 1) 전원
  st.step(0); st.allow('power');
  st.hint('커피 머신의 <em>빨간 전원 버튼</em>을 눌러요');
  st.guide('tap', POWER);
  await st.tap($('#esPower'));
  st.stopGuide(); sfx.snap(); bar.powerOn();
  st.floatText(POWER.x, POWER.y - 40, '켜졌어요!');

  // ---------------------------------------------------------------- 2) 예열
  st.step(1); st.allow();
  st.hint('머신이 데워지는 중이에요. <em>압력 바늘이 초록 칸</em>에 올 때까지 기다려요');
  const hum = sfx.pump();
  await anim(4200, (t, raw) => { bar.needle(t * 0.86); bar.lcd(`예열 ${Math.round(raw * 100)}%`, '#ffe07a'); }, ease.io);
  hum.stop(); bar.lcd('준비 완료'); sfx.ok(); st.floatText(GAUGE.x, GAUGE.y - 60, '예열 끝!');
  await sleep(500);

  // ---------------------------------------------------------------- 3) 원두 통
  st.step(2); st.allow('hopper');
  st.hint('<em>원두 통</em>을 눌러 뚜껑을 열어요');
  pulse($('#esHopper'), true); st.guide('tap', { x: GR.x, y: 170 });
  await Promise.race([st.tap($('#esHopper')), st.tap($('#esLid'))]);
  st.stopGuide(); pulse($('#esHopper'), false);
  await lid.to({ x: -150, y: 40 }, 380, ease.back);
  $('#esBag').style.display = ''; bag.set({ s: 0.2 }); await bag.to({ s: 1 }, 300, ease.back);
  st.allow('bag');
  st.hint('<em>원두 봉투</em>를 원두 통 위로 가져가 기울여 부어요<small>가득 선까지 찰 때까지 그대로 들고 있어요</small>');
  st.zone('hop', GR.x, HOP.top + 10, 100, 34);
  st.guide('drag', { x: bag.x, y: bag.y }, { x: GR.x + 80, y: 70 });
  await pourBeans();
  st.zone('hop');
  st.hint('<em>원두 통 뚜껑</em>을 눌러 닫아요'); st.allow('hopper');
  st.guide('tap', { x: GR.x - 150, y: HOP.top + 20 });
  await Promise.race([st.tap($('#esLid')), st.tap($('#esHopper'))]);
  st.stopGuide(); await lid.to({ x: 0, y: 0 }, 320, ease.back); sfx.clink();

  // ---------------------------------------------------------------- 4) 분쇄도
  st.step(3); st.allow('dial');
  st.hint(`그라인더 <em>분쇄도</em>를 메모대로 <em>${GRIND}</em>에 맞춰요<small>숫자가 작을수록 곱게 갈려요</small>`);
  let dial = 5; $('#esDial').textContent = dial;
  st.guide('tap', { x: GR.x - 76, y: 342 });
  await new Promise((res) => {
    const set = (d) => {
      dial = clamp(dial + d, 1, 9); $('#esDial').textContent = dial; sfx.tap();
      if (dial === GRIND) { off(); res(); }
    };
    const minus = (e) => { e.preventDefault(); set(-1); };
    const plus = (e) => { e.preventDefault(); set(1); };
    const off = () => { $('#esMinus').removeEventListener('pointerdown', minus); $('#esPlus').removeEventListener('pointerdown', plus); };
    $('#esMinus').addEventListener('pointerdown', minus); $('#esPlus').addEventListener('pointerdown', plus);
  });
  st.stopGuide(); sfx.ok(); st.floatText(GR.x + 26, 310, `분쇄도 ${GRIND}!`);
  await sleep(400);

  // ---------------------------------------------------------------- 5~8) 테스트 샷
  await bar.shot(false);
  while (!(await bar.brew())) await bar.shot(true);

  // ---------------------------------------------------------------- 9) 맛 보기
  st.step(8); st.allow('cup');
  st.hint('<em>잔</em>을 눌러 맛을 봐요');
  st.guide('tap', { x: bar.kind.slot[0].x, y: bar.kind.slot[0].y - 30 });
  await Promise.race(cups.map(c => st.tap(c.el)));
  st.stopGuide();
  st.toast(`☕ ${rec.judge.taste}`, 1800); await sleep(1900);

  // ---------------------------------------------------------------- 결과
  const quality = clamp(1 - st.mistakes * 0.08 - extractPenalty(rec.judge) - rec.fails.length * 0.15, 0.4, 1);
  await st.result({
    head: '오픈 준비 끝! ☕',
    rows: [
      ['테스트 샷 추출 시간', `${rec.sec}초 <span class="tag" style="background:${rec.judge.c}">${rec.judge.t}</span>`],
      ['다시 추출', rec.fails.length ? `${rec.fails.length}번 (${rec.fails.join(', ')})` : '없음'],
      ['순서 실수', `${st.mistakes}번`],
    ],
    quality,
  });
  await st.close();
  return { quality };

  function pourBeans() {
    return new Promise((res) => {
      const home = { x: 1440, y: 482 };
      const target = { x: GR.x + 82, y: 78 };
      let g = null; let done = false; let raf = 0; let snd = null; let last = performance.now(); let full = 0;
      const el = bag.el;
      const mouth = () => { const a = bag.r * Math.PI / 180; return { x: bag.x + 92 * Math.sin(a), y: bag.y - 92 * Math.cos(a) }; };
      const near = () => Math.hypot(bag.x - target.x, bag.y - target.y) < 120;
      const tick = (now) => {
        if (!st.root.isConnected) return;
        const dt = (now - last) / 1000; last = now;
        const want = g && near() ? -112 : 0;
        bag.set({ r: lerp(bag.r, want, Math.min(1, dt * 7)) });
        const m = mouth();
        const pouring = g && bag.r < -80 && m.x > GR.x - HOP.tw + 10 && m.x < GR.x + HOP.tw - 10;
        if (pouring) {
          if (!snd) snd = sfx.pour();
          bar.setBeans(bar.beans + dt / 3.2);
          if (Math.random() < 0.7) bar.drop(m.x + (Math.random() - 0.5) * 16, m.y, lerp(HOP.bot, HOP.top + 16, bar.beans));
          if (bar.beans >= 1) { full = 1; }
        } else if (snd) { snd.stop(); snd = null; }
        if (full && !done) {
          done = true; snd?.stop(); off(); st.stopGuide(); sfx.ok();
          st.floatText(GR.x, HOP.top - 30, '가득!');
          bag.to({ r: 0, x: 1520, y: 482 }, 420, ease.out).then(() => bag.to({ s: 0.1 }, 220)).then(() => { el.style.display = 'none'; res(); });
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      const dn = (e) => { if (done) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } const p = st.point(e); g = { dx: p.x - bag.x, dy: p.y - bag.y }; sfx.pick(); };
      const mv = (e) => { if (!g || done) return; const p = st.point(e); bag.set({ x: clamp(p.x - g.dx, 80, 1540), y: clamp(p.y - g.dy, 60, 760) }); };
      const up = () => { if (!g || done) return; g = null; bag.to({ ...home, r: 0 }, 380, ease.back); };
      const off = () => { cancelAnimationFrame(raf); el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      raf = requestAnimationFrame(tick);
    });
  }
}
