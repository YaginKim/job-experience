// 쏟아진 우유 치우기 (사실적인 화면): 표지판 → 우유갑 버리기 → 대걸레 → 마른 걸레 → 표지판 치우기. 순서와 점수는 ../kits/meal-milk.js와 같아요.
import { sfx, sleep, anim, clamp } from '../stage.js';
import { STEPS } from '../kits/meal-milk.js';
import { rub, say, score } from '../kits/common.js';
import { TABLE, seats } from '../../world/real/meal-props.js';
import { T, blot, milkCarton, mop, mopBucket, ragCloth, trolley, wasteBin, wetSign } from '../../world/real/meal-tools.js';
import { stream } from './lib/cafe.js';
import { HALF, card, draw, film, somebody } from './lib/meal.js';
import { someone } from './lib/people.js';

const PUD = [0.08, 0, 0.98]; const HOME = { at: [-0.46, 0, 0.52], rx: 0, ry: 0.15, rz: 0 }; /* beside the bucket, clear of the mop in front */ const PLACE = { at: [0.78, 0, 1.2], rx: 0, ry: -0.35, rz: 0 }; const MOP = { at: [-0.78, 0.33, 1.0], rx: -0.06, ry: 0.3, rz: 0.06 }; const RAG = [-1.22, 0.52, 1.32]; const BIN = [1.42, 0, 0.72]; const MILK = [0.12, TABLE.h + 0.026, 0.27];
export const setup = { icon: '🥛', sheet: '바닥 청소 순서', steps: STEPS, view: { eye: [0.1, 1.78, 2.75], look: [0.1, 0.62, 0.62], fov: 56, table: 0, wall: 0.45, clear: true, room: [-1.6, 0.6, 1.8, 2.9], center: [0.1, 0.3, 0.9], ext: 1.6, turn: true } };

export async function run(task, st) {
  const V = st.view; st.put(g => seats(g, -1)); const kid = await someone(st, 'raglan', [0.84, 0, -0.62], -0.1, { lamp: 2.7 }, () => somebody(st, { coat: '#b8577f', long: true, at: [0.84, 0, -0.78], ry: -0.1, k: 0.88 })); st.put(wasteBin, BIN); st.put(mopBucket, [-0.78, 0, 0.95], [0, 0.3, 0]); st.put(g => trolley(g, 0.46, 0.4, 0.52), [-1.22, 0, 1.32]); card(st, '청소 도구', 0.3, 0.075, [-1.22, 0.47, 1.524], { rot: [0, 0, 0] });
  // the spill: on the table top, running over the edge, a puddle on the floor
  const onTop = film(st, blot(T.milk, 4, 0.2), 0.97, { at: [0.07, TABLE.h + 0.0012, 0.27] }); onTop.scale.set(0.15, 0.3, 0.1); const drip = stream(st, T.milk, 0.005); drip.to([PUD[0] - 0.03, TABLE.h, 0.377], 0.004); const puddle = film(st, blot(T.milk, 7, 0.2), 0.97, { at: [PUD[0], 0.002, PUD[2]] }); puddle.scale.set(0.44, 0.5, 0.25); const splash = film(st, g => { for (let i = 0; i < 16; i++) { const a = i * 2.4; const q = 1.02 + ((i * 7) % 5) * 0.07; g.at(Math.cos(a) * 0.46 * q, 0, Math.sin(a) * 0.28 * q, () => g.skin((u, v) => { const t = u * Math.PI * 2; const r = (0.008 + (i % 4) * 0.005) * (1 - v); return [Math.sin(t) * r, 0.0015 * v, Math.cos(t) * r]; }, 14, 2, T.milk)); } }, 0.97, { at: [PUD[0], 0.002, PUD[2]] }); const wet = film(st, blot(T.water, 11, 0.16), 0, { at: [PUD[0], 0.0015, PUD[2]] }); wet.scale.set(0.5, 0.4, 0.3); wet.full = 0.42; wet.set(0);
  const carton = st.part({ geo: g => milkCarton(g, 0.1), at: MILK, rot: [0, -0.35, HALF], obj: 'carton', min: 110 }); carton.lock(); const sign = st.part({ at: HOME.at, rot: [0, HOME.ry, 0], obj: 'sign', floor: 0, wall: 0.2, carry: { lift: 0.03, ry: 0 }, min: 120 }); const shut = sign.add(wetSign(0)); const open = sign.add(wetSign(1)); const stand = (v) => { open.visible = v; shut.visible = !v; }; stand(false);
  const broom = st.part({ geo: mop, at: MOP.at, rot: [MOP.rx, MOP.ry, MOP.rz], obj: 'mop', floor: 0, wall: 0.3, carry: { lift: 0, rx: 0, ry: 0, rz: 0 }, min: 110 }); const rag = st.part({ geo: g => ragCloth(g, T.basket, 0.26, 0.19), at: RAG, obj: 'rag', floor: 0, wall: 0.5, carry: { lift: 0.004 }, min: 110 }); const p = st.xy(PUD);
  kid.tell('앗! 우유를 쏟았어요… 죄송해요!', '학생'); kid.react('no'); kid.sad(0.7);

  // ---------------------------------------------------------------- 1) 표지판
  st.step(0); st.allow('sign'); st.hint('누가 미끄러지지 않게 <em>미끄럼 주의 표지판</em>을 먼저 우유 옆에 세워요'); const q = st.xy(PLACE.at); st.zone('sign', q.x, q.y - 40, 90, 110); st.guide('drag', st.xy([HOME.at[0], 0.35, HOME.at[2]]), { x: q.x, y: q.y - 40 }); await st.drag(sign, { zones: [{ ...q, r: 190 }] }); st.stopGuide(); st.zone('sign'); sign.lock(); await sign.to({ ...PLACE }, 220); stand(true); sfx.thud(); say(st, ''); await sleep(250);

  // ---------------------------------------------------------------- 2) 우유갑
  st.step(1); carton.unlock('carton'); st.scene.appendChild(carton.el); st.allow('carton'); st.hint('쓰러진 <em>우유갑</em>을 눌러 <em>쓰레기통</em>에 버려요'); st.guide('tap', carton); await st.tap(carton.el); st.stopGuide(); carton.lock(); drip.off(); await carton.hop([BIN[0], 0.62, BIN[2]], 700, 0.35, { rz: 2.6 }); await carton.to({ at: [BIN[0], 0.3, BIN[2]] }, 170); carton.remove(); sfx.clink(); await anim(260, t => onTop.set(1 - t * 0.999));

  // ---------------------------------------------------------------- 3) 대걸레
  st.step(2); st.allow('mop'); st.hint('<em>대걸레</em>로 바닥의 우유를 <em>문질러</em> 닦아요'); st.zone('pud', p.x, p.y, 220, 70); st.guide('drag', st.xy([MOP.at[0], 0.9, MOP.at[2] + 0.2]), p); await rub(st, broom, { at: () => p, r: 215, need: 1200, snap: true, progress: (k) => { puddle.set(clamp(1.1 - k * 1.1, 0, 1)); const s = 1 - k * 0.25; puddle.scale.set(0.44 * s, 0.5, 0.25 * s); splash.set(clamp(1 - k * 2.2, 0, 1)); wet.set(Math.min(1, k * 1.6)); broom.set({ rz: Math.sin(k * 60) * 0.08 }); } }); st.zone('pud'); st.stopGuide(); broom.lock(); puddle.set(0); splash.set(0);
  await broom.hop(MOP.at, 480, 0.25, { rx: MOP.rx, ry: MOP.ry, rz: MOP.rz });

  // ---------------------------------------------------------------- 4) 마른 걸레
  st.step(3); st.allow('rag'); st.hint('바닥이 아직 <em>젖어</em> 있어요. <em>마른 걸레</em>로 물기를 닦아요'); st.zone('wet', p.x, p.y, 220, 70); st.guide('drag', rag, p); await rub(st, rag, { at: () => p, r: 215, need: 700, progress: k => wet.set(1 - k) }); st.zone('wet'); st.stopGuide(); rag.lock(); wet.set(0); st.sparkle(p.x, p.y); sfx.ok(); await rag.hop(RAG, 460, 0.2);

  // ---------------------------------------------------------------- 5) 표지판 치우기
  st.step(4); sign.unlock('sign'); st.scene.appendChild(sign.el); st.allow('sign'); st.hint('바닥이 다 말랐어요. 이제 <em>표지판</em>을 <em>청소 도구</em> 옆에 돌려놓아요'); const h = st.xy(HOME.at); st.zone('home', h.x, h.y - 50, 90, 110); st.guide('drag', { x: q.x, y: q.y - 60 }, { x: h.x, y: h.y - 50 }); await st.drag(sign, { zones: [{ ...h, r: 200 }] }); st.stopGuide(); st.zone('home'); sign.lock(); stand(false); await sign.to({ ...HOME }, 220); sfx.thud();
  kid.sad(0); kid.react('yes'); kid.tell('고맙습니다! 다음엔 조심할게요.', '학생'); sfx.great(); await sleep(1700); say(st, ''); void V; void draw;
  await st.result({ head: '바닥 청소 끝! 🥛', rows: [['먼저 한 일', '미끄럼 주의 표지판 세우기'], ['닦기', '대걸레 → 마른 걸레'], ['마무리', '바닥이 마른 뒤 표지판 치우기'], ['실수', `${st.mistakes}번`]], quality: score(st) });
  await st.close(); return { quality: score(st) };
}
