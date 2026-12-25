// 부품 챙기기 (사실적인 화면): 선반 앞에서 작업지시서를 보며 부품을 집어 대차 위 바구니에 담고 도장을 찍어요.
import { sfx, sleep, ease, anim } from '../stage.js';
import { shuffle, score } from '../kits/common.js';
import { STEPS, BINS } from '../kits/fac-parts.js';
import { S } from '../../world/real/workshop-props.js';
import { partsBin, binPile, parts, screw, bolt, crate, trolley, clipboard } from '../../world/real/task-props.js';
import { draw, paper, FONT } from './stage3.js';

const HALF = Math.PI / 2; const DECK = 0.64; const BZ = 0.6; const BX = 0.6;
const CELLS = [1.15, 0.65].flatMap(y => [-0.59, -0.31, -0.03, 0.25].map(x => [x, y]));
const COLOR = { base: S.blue, pole: S.yellow, motor: S.blue, blade: S.green, guard: S.yellow, screw: S.blue, bolt: S.red, red: S.red };
// one piece as it lies on top of its heap: [how to draw it, where (from the bin), how it is turned, how it is carried, where it ends up in the basket]
const ONE = {
  base: [parts.base, [0, 0.12, 0.0], [0.45, 0.2, 0], [0.5, 0, 0], [[-0.05, 0.012, 0], [0, 0.4, 0]]],
  pole: [parts.pole, [-0.1, 0.085, 0.06], [0, 0, -HALF + 0.05], [0, 0, -1.2], [[-0.14, 0.2, 0.09], [0, 0.1, -1.25]]],
  motor: [parts.motor, [0, 0.175, 0.02], [0.1, 0.4, 0], [0, 0.3, 0], [[0.09, 0.11, 0.02], [-0.5, 0.6, 0.2]]],
  blade: [parts.blade, [0, 0.1, 0.0], [-HALF + 0.75, 0, 0], [0, 0, 0], [[-0.06, 0.12, -0.06], [-0.35, 0.2, 0.3]]],
  red: [parts.bladeRed, [0, 0.1, 0.0], [-HALF + 0.75, 0, 0], [0, 0, 0]],
  guard: [parts.guard, [0, 0.12, 0.0], [-0.75, 0, 0], [0, 0, 0], [[0.0, 0.19, 0.0], [-1.2, 0, 0]]],
  screw: [g => screw(g, 1.7), [0.02, 0.1, 0.09], [0.9, 0.3, 0], [0.5, 0, 0], [[0.1, 0.03, 0.1], [1.4, 0.4, 0]]],
  bolt: [bolt, [0, 0.12, 0.07], [0.3, 0.2, 1.2], [0.3, 0.2, 0.4]],
};
const ORDER = BINS.filter(b => b.need);

export const setup = { icon: '🧺', sheet: '부품 챙기는 순서', steps: STEPS, view: { eye: [0.05, 1.36, 2.05], look: [0.04, 0.94, 0.2], fov: 38, table: DECK, wall: 0.5, clear: true, room: [-1.1, 0.4, 1, 2.6], center: [0, 0.8, 0.35], ext: 1.2 } };

// a name plate as wide as its bin: one big line, or two for names with a note in brackets
const plate = t => (x, w, h) => { x.fillStyle = '#fffefa'; x.fillRect(0, 0, w, h); x.fillStyle = '#10181f'; x.textAlign = 'center'; const [a, b] = t.split(/\s*\(/); if (!b) { x.font = FONT(112, 900); x.fillText(a, w / 2, h / 2 + 40); return; } x.font = FONT(84, 900); x.fillText(a, w / 2, 78); x.font = FONT(66, 900); x.fillStyle = b.startsWith('빨') ? '#c0392b' : '#1769a8'; x.fillText(b.replace(')', ''), w / 2, 148); };

export async function run(task, st) {
  const V = st.view; const bins = shuffle(CELLS).map((c, i) => ({ ...BINS[i], x: c[0], y: c[1], got: 0, n: 0 }));
  for (const b of bins) {
    const g = draw((q) => { partsBin(q, COLOR[b.key]); binPile[b.key](q); }); const at = [b.x, b.y + 0.055, 0.05]; const rot = [0.24, 0, 0];
    st.put(g, at, rot); st.put(paper(0.262, 0.095), [b.x, b.y + 0.055 - 0.18 * Math.sin(0.24) + 0.032, 0.05 + 0.1865 * Math.cos(0.24) + 0.012], rot, { paper: V.sheet(480, 174, plate(b.name)) });
  }
  st.put(g => trolley(g, 0.42, 0.36, [0.24, DECK]), [BX, 0, BZ]); st.put(g => crate(g, 0.37, 0.17, 0.31, S.grey), [BX, DECK, BZ]);

  // the work order on a clipboard, hooked to the trolley's handle
  let lit = -1; let stamped = 0; const got = {};
  const order = V.sheet(560, 760, (x, w, h) => {
    x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = '#1f2a33'; x.font = FONT(56, 800); x.fillText('작업지시서', w / 2, 104); x.font = FONT(30, 600); x.fillStyle = '#5b6670'; x.fillText('선풍기 1대 (하늘색 모델)', w / 2, 152); x.fillRect(36, 176, w - 72, 4);
    ORDER.forEach((b, i) => { const y = 234 + i * 68; const n = got[b.key] || 0; const ok = n >= b.need; if (i === lit) { x.fillStyle = '#ffe9a0'; x.fillRect(24, y - 46, w - 48, 62); } x.font = FONT(40, 700); x.fillStyle = '#1f2a33'; x.textAlign = 'left'; x.fillText(b.name, 44, y); x.textAlign = 'right'; x.font = FONT(42, 800); x.fillStyle = ok ? '#1f8a4c' : '#c0392b'; x.fillText(`${ok ? '✔ ' : ''}${n} / ${b.need}`, w - 44, y); });
    x.textAlign = 'center'; if (stamped === 1) { x.setLineDash([14, 10]); x.strokeStyle = '#b8942a'; x.lineWidth = 5; x.fillStyle = '#fff4cf'; x.fillRect(130, 640, 300, 92); x.strokeRect(130, 640, 300, 92); x.setLineDash([]); x.fillStyle = '#8a6c14'; x.font = FONT(34, 800); x.fillText('눌러서 도장', w / 2, 698); }
    if (stamped === 2) { x.save(); x.translate(w / 2, 684); x.rotate(-0.2); x.strokeStyle = '#c8281e'; x.fillStyle = '#c8281e'; x.lineWidth = 8; x.beginPath(); x.arc(0, 0, 58, 0, 7); x.stroke(); x.font = FONT(44, 800); x.fillText('확인', 0, 16); x.restore(); }
  });
  const CL = [BX + 0.03, 1.13, BZ - 0.02]; const CR = [-0.1, -0.16, 0];
  const board = st.part({ at: CL, rot: CR, obj: 'sheet' }); board.add(g => clipboard(g, 0.25, 0.34)); board.add(paper(0.25, 0.34), { paper: order });

  const spawn = (b) => { const [shape, o, rot, carry] = ONE[b.key]; b.n += 1; return st.part({ geo: shape, at: [b.x + o[0], b.y + 0.05 + o[1], 0.06 + o[2]], rot, obj: 'part', box: null, min: 170, pad: 6, carry: { rx: carry[0], ry: carry[1], rz: carry[2], lift: 0.06 } }); };
  for (const b of bins) b.piece = spawn(b);

  // ---------------------------------------------------------------- 1) 지시서
  st.step(0); st.allow('sheet'); st.hint('먼저 <em>작업지시서</em>를 눌러 무엇을 몇 개 챙길지 읽어요'); st.guide('tap', board);
  await st.tap(board.el); st.stopGuide(); board.lock(); st.allow();
  await st.aim({ eye: [CL[0] - 0.02, CL[1] + 0.1, CL[2] + 0.66], look: [CL[0], CL[1] - 0.025, CL[2]], fov: 36 }, 800); // close enough to read on a phone
  for (lit = 0; lit < ORDER.length; lit++) { order.redraw(); await sleep(230); } lit = -1; order.redraw();
  board.unlock('sheet'); st.allow('sheet'); st.hint('무엇을 몇 개 챙길지 읽었나요? <em>다 읽었으면</em> 지시서를 한 번 더 눌러요'); await st.tap(board.el); board.lock(); st.allow(); await st.aim({ ...setup.view }, 700);

  // ---------------------------------------------------------------- 2) 담기
  const need = () => st.hint(`부품을 <em>수량대로</em> 바구니에 담아요<br>${ORDER.map((b) => { const n = got[b.key] || 0; return `<span class="hs-need${n >= b.need ? ' ok' : ''}">${n >= b.need ? '✔ ' : ''}${b.name} ${n}/${b.need}</span>`; }).join('')}`);
  st.step(1); st.allow('part'); need();
  const to = st.xy([BX, DECK + 0.16, BZ]); st.guide('drag', bins.find(b => b.key === 'base').piece, to); let over = false;
  await new Promise((res) => {
    const finished = () => ORDER.every(o => (got[o.key] || 0) >= o.need);
    for (const b of bins) {
      (async () => {
        let p = b.piece; const home = p.home();
        for (;;) {
          await st.drag(p, { zones: [{ ...to, r: 165 }], cancel: () => over, right: () => (b.need && b.got < b.need ? 0 : -1), slow: false }); if (over) return; st.stopGuide();
          const why = !b.need ? b.msg : b.got >= b.need ? `<b>${b.name}</b>은(는) ${b.need}개만 필요해요. 남는 부품은 선반에 그대로 둬요` : '';
          if (why) { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${why}</span>`, 2200); await p.to(home, 420, ease.back); continue; }
          b.got += 1; got[b.key] = b.got; order.redraw(); need(); p.lock(); const [q, r] = ONE[b.key][4]; const k = b.key === 'screw' ? (b.got - 1) * 0.022 : 0;
          const was = p; was.hop([BX + q[0] - k, DECK + q[1], BZ + q[2] - k * 0.4], 380, 0.14, { rx: r[0], ry: r[1] + k * 30, rz: r[2] }).then(() => sfx.clink());
          if (finished()) { over = true; await sleep(420); res(); return; }
          p = spawn(b);
        }
      })();
    }
  });
  sfx.ok(); st.floatText(to.x, to.y - 120, '다 챙겼어요!'); for (const b of bins) b.piece.lock(); await sleep(600);

  // ---------------------------------------------------------------- 3) 확인 도장
  st.step(2); stamped = 1; order.redraw(); board.unlock('stamp'); st.allow('stamp'); st.hint('빠진 것이 없는지 확인했으면 지시서에 <em>확인 도장</em>을 찍어요');
  const spot = st.xy([CL[0], CL[1] - 0.135, CL[2] + 0.03]); st.guide('tap', spot); await st.tap(board.el); st.stopGuide(); stamped = 2; order.redraw(); sfx.thud(); await anim(160, k => board.set({ at: [CL[0], CL[1] - 0.006 * Math.sin(k * 3.14), CL[2] - 0.01 * Math.sin(k * 3.14)] }));
  sfx.great(); st.sparkle(spot.x, spot.y); await sleep(900);

  await st.result({ head: '부품 챙기기 끝! 🧺', rows: [['챙긴 부품', '받침대·기둥·모터·날개·안전망 1개씩, 나사 4개'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}