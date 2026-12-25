// 출고 적재 (사실적인 화면): 대차의 상자를 팔레트에 무거운 것부터 쌓고 랩으로 감아요.
import { sfx, sleep, ease } from '../stage.js';
import { ask, say, rub, shuffle, score } from '../kits/common.js';
import { STEPS, POSTURE } from '../kits/fac-pallet.js';
import { cargo, filmRoll, filmWrap, trolley } from '../../world/real/task-props.js';
import { S } from '../../world/real/workshop-props.js';
import { paper, FONT, draw } from './stage3.js';

const PT = 0.133; const SLOTS = [[-0.25, PT, 0.02], [0.25, PT, 0.02], [-0.25, PT + 0.361, 0.02], [0.25, PT + 0.361, 0.02]];
const DECKS = [0.3, 0.9]; const CX = 1.4; const STAGE = DECKS.flatMap(y => [CX - 0.255, CX + 0.255].map(x => [x, y, 0.02]));
const BOXES = [{ kg: 20, heavy: true, w: 0.48, h: 0.36, d: 0.42 }, { kg: 18, heavy: true, w: 0.48, h: 0.36, d: 0.42 }, { kg: 5, heavy: false, w: 0.42, h: 0.27, d: 0.36 }, { kg: 3, heavy: false, w: 0.42, h: 0.27, d: 0.36 }];
export const setup = { icon: '🚚', sheet: '적재 순서', steps: STEPS, view: { eye: [0.28, 1.62, 2.95], look: [0.28, 0.62, 0], fov: 42, table: PT, wall: 0.36, clear: true, room: [-0.8, 0.3, 1.9, 3.3], center: [0.55, 0.6, 0.2], ext: 1.7 } };
const weight = b => (x, w, h) => { x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, w, h); x.fillStyle = b.heavy ? '#c0392b' : '#1f7fb0'; x.fillRect(0, 0, w, 24); x.fillRect(0, h - 70, w, 70); x.textAlign = 'center'; x.font = FONT(120, 800); x.fillStyle = '#1f2a33'; x.fillText(`${b.kg}kg`, w / 2, 148); x.fillStyle = '#fff'; x.font = FONT(48, 800); x.fillText(b.heavy ? '무거움' : '가벼움', w / 2, h - 18); };

export async function run(task, st) {
  const V = st.view; const homes = shuffle(STAGE); st.put(g => trolley(g, 1.04, 0.5, DECKS, { handle: 1 }), [CX, 0, 0]);
  const pieces = BOXES.map((b, i) => { const p = st.part({ geo: g => cargo(g, b.w, b.h, b.d, i), at: homes[i], obj: 'box', carry: { lift: 0.07 } }); p.add(paper(0.2, 0.14), { paper: V.sheet(400, 280, weight(b)), at: [0.0, b.h * 0.52, b.d / 2 + 0.003], loose: true }); return p; });
  const wrap = V.mesh(draw(g => filmWrap(g, 1.0, 0.45)), { alpha: 0.3, at: [0, PT, 0.02] }); wrap.visible = false;
  const ROLL = [0.74, 0.302, 0.8]; const roll = st.part({ geo: filmRoll, at: ROLL, obj: 'wrap', wall: 0.42, floor: 0.34, carry: { lift: 0 } });

  // ---------------------------------------------------------------- 1) 자세
  st.step(0); st.allow(); st.hint('상자를 옮기기 전에 <em>안전하게 드는 자세</em>부터 알아봐요'); await ask(st, POSTURE, { who: '반장님' }); say(st, '');

  // ---------------------------------------------------------------- 2·3) 쌓기
  st.step(1); st.allow('box'); st.hint('<em>무거운 상자</em>부터 팔레트 <em>아래층</em>에 놓아요<small>무릎을 굽혀, 상자를 몸에 붙여서!</small>');
  const zones = SLOTS.map((s, i) => ({ ...st.xy(s), r: 92, used: i >= 2 })); const show = i => { const q = st.xy([SLOTS[i][0], SLOTS[i][1] + 0.02, SLOTS[i][2]]); st.zone(`s${i}`, q.x, q.y, 86, 34); }; show(0); show(1); st.guide('drag', pieces[0], zones[0]); let placed = 0;
  await Promise.all(pieces.map(async (p, i) => {
    const b = BOXES[i]; const home = p.home();
    for (;;) {
      const z = await st.drag(p, { zones, right: () => zones.findIndex((q, j) => !q.used && (b.heavy ? j < 2 : j > 1)), wrongDrop: (at) => { if (zones[0].used && zones[1].used) return false; if (zones.slice(2).some(s => Math.hypot(at.x - s.x, at.y - s.y) < 92)) st.toast('<span class="hs-warn">아래층부터 채워요</span>', 1200); return false; } }); st.stopGuide();
      if (z < 2 && !b.heavy) { st.addMistake(); sfx.no(); st.toast('<span class="hs-warn">가벼운 상자를 아래에 두면 위에 올린 무거운 상자에 찌그러져요. <b>무거운 상자</b>부터 아래층에!</span>', 2400); await p.to(home, 420, ease.back); continue; }
      zones[z].used = true; st.zone(`s${z}`); p.lock(); await p.to({ at: SLOTS[z], rx: 0, ry: (i - 1.5) * 0.02, rz: 0 }, 240, ease.io); sfx.thud(); placed += 1;
      if (placed === 2) { zones[2].used = false; zones[3].used = false; show(2); show(3); st.step(2); st.hint('이제 <em>가벼운 상자</em>를 <em>위층</em>에 올려요'); }
      return;
    }
  }));
  sfx.ok();

  // ---------------------------------------------------------------- 4) 랩
  st.step(3); st.allow('wrap'); st.hint('<em>랩</em>을 상자 더미에 대고 이리저리 움직여 <em>감아요</em><small>옮길 때 상자가 떨어지지 않게!</small>');
  const c = st.xy([0, 0.48, 0.42]); st.zone('wrap', c.x, c.y, 215, 135); st.guide('drag', roll, c);
  await rub(st, roll, { at: () => c, r: 230, need: 1300, progress: (k) => { wrap.visible = true; wrap.scale.y = Math.max(0.05, k * 0.66); } }); st.zone('wrap'); st.stopGuide(); roll.lock();
  sfx.great(); st.sparkle(c.x, c.y); st.floatText(c.x, c.y - 180, '출고 준비 끝!'); await sleep(1000);

  await st.result({ head: '출고 적재 끝! 🚚', rows: [['아래층', '20kg · 18kg (무거운 상자)'], ['위층', '5kg · 3kg (가벼운 상자)'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}