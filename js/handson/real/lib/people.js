// A lifelike person in a task: walks up, listens, nods, smiles, speaks, takes things. Same handles as visitor() in shop.js.
import { anim, lerp, ease } from '../../stage.js';
import { say } from '../../kits/common.js';
import { PILLOW, bedPose, bedSpot } from '../../../world/real/people-bed.js';

const PI = Math.PI; const SIDES = [['_l', 1], ['_r', -1]];
/** Joint turns (degrees) of ways to hold the arms. They are given for the left one; the right one mirrors it, unless it has its own (right). */
const REST = { up: [2, 0, 0], low: [-6, 0, 0], hand: [0, 0, 0] };
export const POSES = {
  rest: REST,
  take: { up: [-20, 0, 3], low: [-34, -14, 0], hand: [0, 50, -50] }, // both hands forward, palms up
  table: { up: [-30, 0, 6], low: [-37, -34, 0], hand: [0, -56, 0] }, // sitting, the hands on the table
  lap: { up: [-20, 0, 3], low: [-38, -36, 0], hand: [0, -40, 0] }, // sitting, the hands in the lap
  weep: { up: [-34, 0, 4], low: [-92, -34, 0], hand: [0, -40, 0] }, // both hands near the face
  wave: { ...REST, right: { up: [-6, 0, 48], low: [-16, 0, 112], hand: [0, -60, 0] } },
};
const sides = (n) => { const { right, ...left } = POSES[n] || n; return [left, right || left]; };

/**
 * Puts somebody into the task: at = [x, y, z], ry = the way they face (0 = towards +Z), the body 0.3 m behind that point like person().
 * arms = a name from POSES or joint turns of one's own; state.hold = 1 keeps the arms still in walking (they carry something).
 * sit = the height of the seat: starts sitting on it. lamp = more light on them where the room is dim.
 * lie = { back, knee } in degrees: lies in a bed whose backrest is `parent` (see bedPose in people.js of the room).
 * soften = how much a skirt lies down on the legs of somebody who sits (less for one who also stands).
 * Resolves to null when the model cannot be loaded in time, so that the task can go on with the simple figure.
 */
export async function livePerson(st, name, at, ry = 0, { wait = 9000, sit = 0, arms = 'rest', lamp = 1, parent, lie = null, soften = 1 } = {}) {
  const box = st.view.group(parent); box.position.set(...at); box.rotation.y = ry; const body = st.view.group(box); body.position.z = -0.3;
  const p = await Promise.race([st.view.person(name, body).catch(() => null), new Promise((r) => { setTimeout(() => r(null), wait); })]);
  if (!p) { box.parent?.remove(box); return null; }
  p.lamp(lamp); if (lie) p.tuck(); else if (sit) p.drape(soften); const hip = p.node.worldToLocal(p.bones.get('pelvis').o.getWorldPosition(st.v3.clone())).y; // how high the hips are when they stand
  if (lie) { const [x, y, z] = bedSpot(hip); box.position.add(st.v3.clone().set(x, y, z + 0.3)); }
  const s = { arms: sides(arms), hold: 0, sit: sit ? 1 : 0, seat: sit || 0.45, wave: 0, stride: 0, phase: 0, nod: 0, shake: 0, smile: 0.25, sad: 0, talk: 0, look: 0, blink: 2 }; const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const pose = (t) => {
    const br = Math.sin(t * 1.55); const sw = Math.sin(t * 0.43); const w = s.stride; const a = Math.sin(s.phase); const l = [Math.max(0, Math.cos(s.phase)), Math.max(0, -Math.cos(s.phase))];
    p.turn('pelvis', 0, w * a * 5, sw * 0.5 * (1 - w)); p.turn('spine_01', 0, 0, -sw * 0.5 * (1 - w)); p.turn('spine_02', -br * 0.35, -w * a * 6, 0); p.turn('spine_03', -br * 0.5, 0, sw * 0.3);
    p.turn('neck_01', (lie ? PILLOW[0] : 0) + s.nod * 0.35 + br * 0.3, s.look * 0.35 + s.shake * 0.4, 0); p.turn('head', (lie ? PILLOW[1] : 0) + s.nod * 0.65 + Math.sin(t * 0.61), s.look * 0.65 + s.shake * 0.6 + 1.6 * Math.sin(t * 0.37), sw * 0.8);
    SIDES.forEach(([e, m], i) => {
      const g = w * a * m; const h = g * (1 - s.hold); const A = s.arms[i]; const wv = i ? s.wave * Math.sin(t * 9) : 0; p.turn('clavicle' + e, 0, 0, br * 0.35 * m); p.turn('upperarm' + e, A.up[0] + h * 20 + sw * 0.6 * (1 - s.hold), A.up[1] * m, A.up[2] * m); p.turn('lowerarm' + e, A.low[0] - Math.abs(h) * 10, A.low[1] * m, A.low[2] * m + wv * 16); p.turn('hand' + e, A.hand[0], A.hand[1] * m, A.hand[2] * m);
      p.turn('thigh' + e, -g * 21 - s.sit * 77, 0, s.sit * 3 * m); p.turn('calf' + e, w * (6 + l[i] * 34) + s.sit * 76, 0, 0); p.turn('foot' + e, g * 8 + s.sit * 2, 0, 0);
    });
    if (lie) { bedPose(p, lie); return; } p.lift(-w * 0.012 * (1 - Math.cos(s.phase * 2)) - s.sit * (hip - s.seat - 0.095));
  };
  const off = st.view.onTick((dt, t) => {
    pose(t); s.blink -= dt; if (s.blink < -0.16) s.blink = 1.6 + Math.random() * 3.6; p.face('blink', s.blink < 0 ? Math.sin(Math.min(1, -s.blink / 0.16) * PI) * (1 - 0.3 * s.smile) : 0); p.face('smile', s.smile); p.face('sad', s.sad);
    s.talk = Math.max(0, s.talk - dt); p.face('open', Math.max(0, Math.min(1, s.talk * 4) * (0.30 + 0.30 * Math.sin(t * 17) + 0.22 * Math.sin(t * 27.3))));
  });
  const slide = (key, to, ms) => { const a = s[key]; return anim(ms, (k) => { s[key] = lerp(a, to, k); }, ease.io); };
  return {
    mesh: box, person: p, state: s,
    /** Walks to a spot, looking where they go, and faces `to` in the end (their old way when it is not given). */
    async walk(x, z, ms = 1200, to = box.rotation.y) {
      const a = [box.position.x, box.position.z]; const n = Math.max(1, Math.round(Math.hypot(x - a[0], z - a[1]) / 0.62)); let w = Math.atan2(x - a[0], z - a[1]); while (w - to > PI) w -= 2 * PI; while (to - w > PI) w += 2 * PI; s.phase = 0; box.rotation.y = w;
      await anim(ms, (k) => { box.position.x = lerp(a[0], x, k); box.position.z = lerp(a[1], z, k); s.phase = k * n * PI; s.stride = Math.min(1, k * 5, (1 - k) * 5); box.rotation.y = lerp(w, to, Math.max(0, (k - 0.6) / 0.4)); }, k => k); s.stride = 0; box.rotation.y = to;
    },
    /** Turns on the spot (turn() goes round the point in front of the body). */
    async spin(to, ms = 500) { const a = box.rotation.y; const x = box.position.x - 0.3 * Math.sin(a); const z = box.position.z - 0.3 * Math.cos(a); await anim(ms, (k) => { const r = lerp(a, to, k); box.rotation.y = r; box.position.x = x + 0.3 * Math.sin(r); box.position.z = z + 0.3 * Math.cos(r); s.stride = 0.35 * Math.sin(k * PI); s.phase = k * 2 * PI; }, ease.io); s.stride = 0; },
    async turn(to, ms = 500) { const a = box.rotation.y; await anim(ms, (k) => { box.rotation.y = lerp(a, to, k); s.stride = 0.35 * Math.sin(k * PI); s.phase = k * 2 * PI; }, ease.io); s.stride = 0; },
    /** 'yes' nods and smiles, 'no' shakes the head. */
    async react(kind) { if (kind === 'yes') slide('smile', 0.85, 350); else slide('smile', 0, 250).then(() => slide('smile', 0.25, 900)); await anim(850, (k) => { const v = Math.sin(k * PI * 4) * (1 - k); if (kind === 'no') s.shake = v * 15; else s.nod = Math.max(0, v) * 15; }); s.nod = s.shake = 0; },
    /** The lips move for so long. */
    speak(ms = 1500) { s.talk = ms / 1000; },
    pose(to, ms = 600) { const a = s.arms; const b = sides(to); return anim(ms, (k) => { s.arms = a.map((q, i) => ({ up: mix(q.up, b[i].up, k), low: mix(q.low, b[i].low, k), hand: mix(q.hand, b[i].hand, k) })); }, ease.io); },
    /** Lifts one hand and waves for a moment. */
    async wave(ms = 1300) { slide('smile', 0.8, 300); await this.pose('wave', 420); slide('wave', 1, 120); await anim(ms, () => {}); slide('wave', 0, 160); slide('smile', 0.35, 900); await this.pose('rest', 480); },
    /** Says something: the words appear and the lips move. */
    tell(text, who = '손님') { s.talk = Math.min(3, 0.4 + text.length * 0.065); say(st, text, who); },
    /** Gets up from the seat. */
    stand: (ms = 700) => slide('sit', 0, ms),
    sad: (k, ms = 600) => slide('sad', k, ms),
    /** The point between the eyes, in the task's frame. */
    eyes() { const v = p.bones.get('head').o.getWorldPosition(st.v3.clone()); st.view.root.worldToLocal(v); const a = box.rotation.y; return [v.x + Math.sin(a) * 0.1, v.y + 0.07, v.z + Math.cos(a) * 0.1]; },
    look: (deg, ms = 500) => slide('look', deg, ms), smile: (k, ms = 400) => slide('smile', k, ms), hide() { box.visible = false; off(); },
  };
}

/** A simple figure (visitor, somebody, makeGuest) with the handles of a lifelike one, for when the model could not be loaded. */
export function plain(st, g) { const no = async () => {}; return Object.assign(g, { plain: true, tell: (text, who = '손님') => say(st, text, who), speak() {}, smile() {}, sad() {}, look() {}, pose: no, stand: no, wave: () => g.react('yes') }); }
/** The lifelike person, or the simple figure that simple() makes. */
export async function someone(st, name, at, ry, o, simple) { return await livePerson(st, name, at, ry, o) || plain(st, simple()); }
const soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/**
 * Helping somebody from one seat to another. body = the group they were put into with parent (seat and feet there at y = 0, hips over the origin).
 * from / to = where it is on the two seats, up / down = where they stand after getting up and before sitting down. Returns step(k), k = 0 … 1.
 */
export function moveOver(p, body, { from, ry0 = 0, up, down, to, ry1 = 0 }) {
  let was = null; const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  return (k) => {
    const rise = soft(0.02, 0.17, k); const low = soft(0.83, 0.98, k); const t = Math.min(1, Math.max(0, (k - 0.17) / 0.66)); const on = k > 0.08 && k < 0.92; if (on !== was) { was = on; p.pose(on ? 'rest' : 'lap', 350); }
    body.position.set(...(rise < 1 ? mix(from, up, rise) : low > 0 ? mix(down, to, low) : mix(up, down, t))); body.rotation.y = lerp(ry0, ry1, soft(0.1, 0.8, t)); p.state.sit = 1 - rise + low; p.state.phase = t * 11; p.state.stride = 0.42 * Math.min(1, t * 6, (1 - t) * 6);
  };
}
