// 바르게 앉기 (사실적인 화면): 엉덩이 → 등 → 발 → 손을 하나씩 바르게 해요.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/itv-sit.js';
import { score } from '../kits/common.js';
import { Geo } from '../../world/real/geo.js';
import { O, P, gaze, pull } from './lib/corp.js';

const CZ = -0.1; const HIP = [0.5, -0.3]; // the hip: height, depth in the sitter's own frame
export const setup = { icon: '🪑', sheet: '바르게 앉는 순서', steps: STEPS, view: { eye: [1.52, 1.24, 1.5], look: [0.0, 0.72, 0.02], fov: 42, table: 0.2, wall: 0.1, clear: false, room: [-0.9, -0.9, 1.6, 1.9], center: [0, 0.7, 0], ext: 1.1 } };

export async function run(task, st) {
  const V = st.view; const who = { sweater: O.suit, suit: { tie: O.tie2, edge: O.navy }, hair: O.hair }; const make = (hand, spread) => { const g = new Geo(); const n = P.seated(g, { ...who, hand, spread, reach: hand > 0.7 ? 0.0 : 0.05 }); return { n, base: Float32Array.from(g.p), mesh: V.mesh(g) }; }; const wild = make(0.82, 0.24); const calm = make(0.6, 0.1); calm.mesh.visible = false; const pose = { hip: 0, back: 0, feet: 0, hands: 0 };
  const apply = () => { const m = pose.hands ? calm : wild; wild.mesh.visible = !pose.hands; calm.mesh.visible = !!pose.hands; const pos = m.mesh.geometry.attributes.position; const out = pos.array; const a = 0.42 * (1 - pose.back); const cs = Math.cos(a); const sn = Math.sin(a); for (let i = 0; i < out.length; i += 3) { let x = m.base[i]; let y = m.base[i + 1]; let z = m.base[i + 2]; if (i / 3 < m.n) { const dy = y - HIP[0]; const dz = z - HIP[1]; const k = Math.min(1, Math.max(0, dy / 0.12)); y = HIP[0] + dy * (1 + (cs - 1) * k) - dz * sn * k; z = HIP[1] + dz * (1 + (cs - 1) * k) + dy * sn * k; } else if (y < 0.46) { const q = (1 - pose.feet) * (1 - y / 0.46); x += Math.sign(x) * q * 0.13 + (z - 0.1) * Math.sign(x) * q * 0.75; } out[i] = x; out[i + 1] = y + 0.009; out[i + 2] = z + CZ + 0.27 + 0.13 * (1 - pose.hip); } pos.needsUpdate = true; }; apply();
  const hz = () => CZ - 0.03 + 0.13 * (1 - pose.hip); const w = 0.12;
  st.step(0); await pull(st, { from: [w, 0.52, hz()], to: [w, 0.52, hz() - 0.2], obj: 'hip', min: 170, zone: [64, 56], hint: '의자 끝에 걸터앉았어요. <em>엉덩이</em>를 의자 <em>안쪽 끝까지</em> 밀어 넣어요', step: (k) => { pose.hip = k; apply(); } }); await sleep(250);
  st.step(1); await pull(st, { from: [w, 1.0, CZ + 0.27], to: [w, 1.08, CZ - 0.02], obj: 'back', min: 180, zone: [64, 64], hint: '몸이 앞으로 굽었어요. <em>등을 곧게</em> 펴요 <small>등받이에 기대지 않아요</small>', step: (k) => { pose.back = k; apply(); } }); await sleep(250);
  st.step(2); await pull(st, { from: [0.27, 0.06, 0.32], to: [0.1, 0.06, 0.32], obj: 'feet', min: 160, zone: [56, 50], hint: '벌어진 <em>발</em>을 <em>어깨너비 11자</em>로 모아요', step: (k) => { pose.feet = k; apply(); } }); await sleep(250);
  st.step(3); await pull(st, { from: [0.2, 0.84, 0.2], to: [0.09, 0.62, 0.12], obj: 'hand', min: 160, zone: [56, 50], hint: '<em>손</em>을 가지런히 <em>허벅지 위</em>에 올려요 <small>손을 자꾸 움직이지 않아요</small>', step: (k) => { const on = k > 0.55 ? 1 : 0; if (on !== pose.hands) { pose.hands = on; apply(); } } }); pose.hands = 1; apply(); await sleep(250);
  st.step(4); await gaze(st, [0.0, 1.15, CZ + 0.05], '마지막으로 <em>얼굴</em>을 들고 앞을 봐요. 얼굴을 <em>꾹 눌러요</em>', 1500); sfx.great(); const c = st.xy([0, 0.9, 0]); st.sparkle(c.x, c.y, 12); st.floatText(c.x, c.y - 200, '자신 있어 보여요!'); await sleep(1100); void anim;
  await st.result({ head: '바르게 앉았어요! 🪑', rows: [['엉덩이', '의자 끝까지'], ['등', '곧게, 기대지 않기'], ['발과 손', '11자, 허벅지 위'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
