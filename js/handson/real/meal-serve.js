// 배식하기 (사실적인 화면): 학생 3명에게 밥 → 국 → 불고기 → 브로콜리. 순서와 점수는 ../kits/meal-serve.js와 같아요.
import { sfx, sleep, anim, ease, lerp } from '../stage.js';
import { STEPS } from '../kits/meal-serve.js';
import { ask, say, score, josa } from '../kits/common.js';
import { SERVE, foodPan, mealTray } from '../../world/real/meal-props.js';
import { T, helping, ladle, ricePaddle, tongs, wellAt } from '../../world/real/meal-tools.js';
import { disc } from '../../world/real/cafe-tools.js';
import { puff } from './lib/cafe.js';
import { card, draw, signs, somebody } from './lib/meal.js';
import { livePerson, plain } from './lib/people.js';

const D = SERVE.T; const HERE = 0.14; const RAIL = [HERE, SERVE.railY + 0.012, SERVE.rail];
const ITEMS = [{ k: 'rice', well: 'rice', name: '밥', tool: '주걱', geo: ricePaddle, q: 0.5, s: 0.85 }, { k: 'soup', well: 'soup', name: '국', tool: '국자', geo: ladle }, { k: 'meat', well: 'a', name: '불고기', tool: '집게', geo: tongs, q: 0.6, s: 0.8 }, { k: 'broc', well: 'b', name: '브로콜리', tool: '집게', geo: tongs, q: 0.5, s: 0.85 }];
// who = the lifelike pupil, y = how deep the tall ones stand behind the counter, up / low = turns of the arms that bring the hands to the sides of the tray;
// the rest dresses the simple figure that stands in when the model does not load
const KIDS = [{ who: 'polo', y: -0.11, up: [1.5, -18.8, 4], low: [-6, -9, 0], coat: 'mustard' }, { who: 'band', y: 0, up: [-12, -3, 11.8], low: [5, -20.3, 0], coat: 'green', long: true }, { who: 'ribbed', y: -0.04, up: [-8.8, 3.3, 9.8], low: [-1.5, -24, 0], coat: 'navy' }];
const HAND = [0, 0, 0];
export const setup = { icon: '🍛', sheet: '배식 순서', steps: STEPS, view: { eye: [0.06, 1.74, 1.12], look: [0.06, 1.0, -0.34], fov: 56, table: D, wall: -0.66, clear: true, room: [-1.5, 0.45, 1.5, 1.8], center: [0, 1.0, -0.2], ext: 1.5 } };

export async function run(task, st) {
  const V = st.view; const pans = ITEMS.map((it, i) => { const at = [SERVE.wells[i], D + 0.0015, SERVE.wz]; st.put(g => foodPan(g, it.k), at); card(st, it.name, 0.22, 0.066, [at[0], D + 0.036, SERVE.wz + SERVE.gd / 2 + 0.036], { rot: [-0.9, 0, 0] }); return at; }); let next = 0; V.onTick((dt, t) => { if (t > next) { next = t + 700; puff(st, [SERVE.wells[Math.floor(Math.random() * 2)] + (Math.random() - 0.5) * 0.2, D + 0.02, 0.1], 1, { size: 0.8, up: 100, spread: 30 }); } });
  signs(st, { 2: ['불고기', '#7a4526'], 3: ['브로콜리', '#2f7d4f'] }); const tools = ITEMS.map((it, i) => { const home = { at: [pans[i][0] + 0.02, D - (it.k === 'soup' ? 0.034 : 0.022), SERVE.wz + 0.03], rx: 0.1, ry: 0.2, rz: 0 }; const p = st.part({ geo: it.geo, at: home.at, rot: [home.rx, home.ry, 0], obj: `t-${it.k}`, carry: { lift: 0.1, rx: 0, ry: 0 }, min: 110 }); if (it.k === 'soup') { p.load = p.add(g => disc(g, T.soupTop), { loose: true, at: [0, 0.008, 0] }); p.load.scale.set(0.0415, 1, 0.0415); } else { p.load = p.add(g => helping(g, it.k, it.q), { loose: true, at: [0, it.k === 'rice' ? 0.006 : -0.012, it.k === 'rice' ? 0.02 : 0] }); p.load.scale.setScalar(it.s); } return { p, home }; });
  const tray = V.group(); V.mesh(draw(g => mealTray(g)), { parent: tray }); tray.rotation.y = Math.PI; tray.visible = false; let food = []; const spot = w => { const [x, y, z] = wellAt(w); return [RAIL[0] - x, RAIL[1] + y, RAIL[2] - z]; }; let small = false; const FROM = 1.9; const DOWN = -0.075; const STAND = RAIL[2]; // pupils come from the end with the trays and leave towards the tables

  const line = KIDS.map(async (k) => { const p = await livePerson(st, k.who, [FROM, k.y, STAND], 0, { arms: { up: k.up, low: k.low, hand: HAND }, lamp: 2.7 }); if (p) { p.state.hold = 1; p.mesh.visible = false; } return p; }); // all three are fetched at once and wait outside
  for (let n = 0; n < KIDS.length; n++) {
    food.forEach(m => m.parent.remove(m)); food = []; const live = await line[n]; const { coat, long } = KIDS[n]; const kid = live || plain(st, somebody(st, { coat, long, at: [FROM, DOWN, RAIL[2] - 0.19], k: 0.97, wide: 0.185 })); kid.mesh.visible = true;
    const ride = (to, ms) => { const a = kid.mesh.position.x; const turn = Math.sign(to - a) * 0.22; tray.visible = true; return anim(ms, (k) => { const x = lerp(a, to, k); const up = Math.sin(Math.min(1, k) * Math.PI) * 0.03; tray.position.set(x, RAIL[1] + up, RAIL[2]); if (live) { live.state.phase = k * Math.abs(to - a) / 0.42 * Math.PI; live.state.stride = 0.5 * Math.sin(k * Math.PI); live.mesh.position.x = x; live.state.look = turn * 60 * Math.sin(k * Math.PI); return; } kid.mesh.position.set(x, DOWN + Math.abs(Math.sin(k * 11)) * 0.012 * Math.sin(k * Math.PI), RAIL[2] - 0.19); }, ease.io); };
    await ride(HERE, 1300); sfx.tap(); kid.tell(n === 0 ? '안녕하세요! 맛있게 주세요.' : n === 1 ? '안녕하세요…' : '배고파요! 잘 먹겠습니다!', '학생'); kid.smile(n === 1 ? 0.2 : 0.7);
    for (let i = 0; i < ITEMS.length; i++) {
      const it = ITEMS[i]; const { p, home } = tools[i]; st.step(i); st.allow(`t-${it.k}`); const less = n === 1 && it.k === 'broc';
      if (less) { kid.react('no'); await ask(st, task.choice, { who: '학생' }); small = true; st.allow(`t-${it.k}`); st.hint('<em>브로콜리</em>를 <em>조금만</em> 담아 주며 권해 봐요'); } else st.hint(`<em>${it.tool}</em>${josa(it.tool, '으로/로')} <em>${it.name}</em>${josa(it.name, '을/를')} 식판에 담아요 <small>학생 ${n + 1} / ${KIDS.length}</small>`);
      const to = spot(it.well); const c = st.xy(to); st.zone('well', c.x, c.y, 62, 36); if (n === 0 && i === 0) st.guide('drag', p, c); await st.drag(p, { zones: [{ ...c, r: 110 }] }); st.stopGuide(); st.zone('well');
      await p.to({ at: [to[0], to[1] + 0.06, to[2] + 0.01], rx: 0, ry: 0 }, 150); const [x, y, z] = wellAt(it.well); if (it.k === 'soup') { const f = sfx.pour(); await p.to({ rx: 0.9 }, 260); f?.stop?.(); } food.push(V.mesh(draw(g => helping(g, it.k, less ? 0.3 : 1, n * 7 + i)), { parent: tray, at: [x, y, z] })); p.load.visible = false; sfx.snap(); await p.to({ at: [to[0], to[1] + 0.13, to[2] + 0.1], rx: 0 }, 130); await p.to(home, 260, ease.io); p.load.visible = true;
    }
    kid.react('yes'); kid.tell(n === 1 ? '조금이면… 한 번 먹어 볼게요!' : '감사합니다!', '학생'); sfx.ok(); await sleep(1100); await ride(-FROM, 1200); if (live) live.hide(); else V.root.remove(kid.mesh); say(st, '');
  }
  tray.visible = false; sfx.great(); const c = st.xy([0, 1.3, -0.4]); st.floatText(c.x, c.y, '배식 끝!'); await sleep(900);
  await st.result({ head: '배식 끝! 🍛', rows: [['배식한 학생', `${KIDS.length}명`], ['담은 순서', '밥 → 국 → 불고기 → 브로콜리'], ['브로콜리 싫어하는 학생', small ? '조금만 담아 권하기' : '-'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
