// A lifelike person in a task: walks up, listens, nods, smiles, speaks, takes things. Same handles as visitor() in shop.js.
import { anim, lerp, ease } from '../../stage.js';

const PI = Math.PI; const SIDES = [['_l', 1], ['_r', -1]];
/** Joint turns (degrees) of ways to hold the arms. They are given for the left one; the right one mirrors it. */
export const POSES = {
  rest: { up: [2, 0, 0], low: [-6, 0, 0], hand: [0, 0, 0] },
  take: { up: [-20, 0, 3], low: [-34, -14, 0], hand: [0, 50, -50] }, // both hands forward, palms up
};

/**
 * Puts somebody into the task: at = [x, y, z], ry = the way they face (0 = towards +Z), the body 0.3 m behind that point like person().
 * Resolves to null when the model cannot be loaded in time, so that the task can go on with the simple figure.
 */
export async function livePerson(st, name, at, ry = 0, { wait = 9000 } = {}) {
  const box = st.view.group(); box.position.set(...at); box.rotation.y = ry; const body = st.view.group(box); body.position.z = -0.3;
  const p = await Promise.race([st.view.person(name, body).catch(() => null), new Promise((r) => { setTimeout(() => r(null), wait); })]);
  if (!p) { box.parent?.remove(box); return null; }
  const s = { arms: { ...POSES.rest }, stride: 0, phase: 0, nod: 0, shake: 0, smile: 0.25, talk: 0, look: 0, blink: 2 }; const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const pose = (t) => {
    const br = Math.sin(t * 1.55); const sw = Math.sin(t * 0.43); const w = s.stride; const a = Math.sin(s.phase); const l = [Math.max(0, Math.cos(s.phase)), Math.max(0, -Math.cos(s.phase))];
    p.turn('pelvis', 0, w * a * 5, sw * 0.5 * (1 - w)); p.turn('spine_01', 0, 0, -sw * 0.5 * (1 - w)); p.turn('spine_02', -br * 0.35, -w * a * 6, 0); p.turn('spine_03', -br * 0.5, 0, sw * 0.3);
    p.turn('neck_01', s.nod * 0.35 + br * 0.3, s.look * 0.35 + s.shake * 0.4, 0); p.turn('head', s.nod * 0.65 + Math.sin(t * 0.61), s.look * 0.65 + s.shake * 0.6 + 1.6 * Math.sin(t * 0.37), sw * 0.8);
    SIDES.forEach(([e, m], i) => {
      const g = w * a * m; const A = s.arms; p.turn('clavicle' + e, 0, 0, br * 0.35 * m); p.turn('upperarm' + e, A.up[0] + g * 20 + sw * 0.6, A.up[1] * m, A.up[2] * m); p.turn('lowerarm' + e, A.low[0] - Math.abs(g) * 10, A.low[1] * m, A.low[2] * m); p.turn('hand' + e, A.hand[0], A.hand[1] * m, A.hand[2] * m);
      p.turn('thigh' + e, -g * 21, 0, 0); p.turn('calf' + e, w * (6 + l[i] * 34), 0, 0); p.turn('foot' + e, g * 8, 0, 0);
    });
    p.lift(-w * 0.012 * (1 - Math.cos(s.phase * 2)));
  };
  const off = st.view.onTick((dt, t) => {
    pose(t); s.blink -= dt; if (s.blink < -0.16) s.blink = 1.6 + Math.random() * 3.6; p.face('blink', s.blink < 0 ? Math.sin(Math.min(1, -s.blink / 0.16) * PI) * (1 - 0.3 * s.smile) : 0); p.face('smile', s.smile);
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
    async turn(to, ms = 500) { const a = box.rotation.y; await anim(ms, (k) => { box.rotation.y = lerp(a, to, k); s.stride = 0.35 * Math.sin(k * PI); s.phase = k * 2 * PI; }, ease.io); s.stride = 0; },
    /** 'yes' nods and smiles, 'no' shakes the head. */
    async react(kind) { if (kind === 'yes') slide('smile', 0.85, 350); else slide('smile', 0, 250).then(() => slide('smile', 0.25, 900)); await anim(850, (k) => { const v = Math.sin(k * PI * 4) * (1 - k); if (kind === 'no') s.shake = v * 15; else s.nod = Math.max(0, v) * 15; }); s.nod = s.shake = 0; },
    /** The lips move for so long. */
    speak(ms = 1500) { s.talk = ms / 1000; },
    pose(to, ms = 600) { const a = s.arms; const b = POSES[to]; return anim(ms, (k) => { s.arms = { up: mix(a.up, b.up, k), low: mix(a.low, b.low, k), hand: mix(a.hand, b.hand, k) }; }, ease.io); },
    look: (deg, ms = 500) => slide('look', deg, ms), smile: (k, ms = 400) => slide('smile', k, ms), hide() { box.visible = false; off(); },
  };
}
