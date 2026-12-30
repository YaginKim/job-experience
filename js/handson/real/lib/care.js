// Shared by the hospital room tasks: a bed that can be raised and bent with somebody in it, walking slowly with a tray or a wheelchair, the helper's hands.
import { FONT, HALF, O, PI, T, ahead, arm, ask, board, cardPart, draw, film, fit, follow, myHand, need, pull, quiz, reflect, say, surf, tapOne, toEye, visitor, warn, words, workTable } from './corp.js';
import * as P from '../../../world/real/care-props.js';
import { PATIENTS, SITUP } from '../../../world/real/care-layout.js';
import { BED_ARMS } from '../../../world/real/people-bed.js';
import { livePerson } from './people.js';
import { sfx, anim, clamp } from '../../stage.js';

export { P, FONT, HALF, O, PI, T, PATIENTS, SITUP, ahead, arm, ask, board, cardPart, draw, film, fit, follow, myHand, need, pull, quiz, reflect, say, surf, tapOne, toEye, visitor, warn, words, workTable };
export const { B, BED, WC } = P; const RAD = PI / 180;
export const whoIs = n => `${PATIENTS[n - 1].name} ${PATIENTS[n - 1].call}`;
/** The helper's own hand in a light blue sleeve, coming from the viewer's side to where it is told. */
export const helping = (st, s = 1) => { const e = st.lens.eye; const m = arm(st, g => myHand(g, s, T.skin, B.apron, 1.04, 1.9), [e[0] + s * 0.62, e[1] - 0.62, e[2] - 0.12], [0, 0.012, 0.07]); m.off = () => { m.visible = false; }; return m; };

/** The lifelike patients (names of the models), and how one holds the arms who eats at the table over the bed. */
export const LIVE = { 1: 'trench', 2: 'gown' }; const EAT_ARMS = { up: [-24, 0, 6], low: [-52, -30, 0], hand: [0, -40, 0] };
/** A bed drawn anew for the task (the prop itself is taken away with cfg.gone). Angles in degrees, drop = metres lower than usual. */
export function bedOf(st, { who = 0, electric = false, back = 0, knee = 0, drop = 0, eat = false, rails = [-1, 1], quilt = true } = {}) {
  const V = st.view; st.put(P.bedBase); const up = V.group(); V.mesh(draw(g => P.bedTop(g, { electric, rails, remote: false })), { parent: up }); const hinge = V.group(up); hinge.position.set(0, BED.y, BED.hz); V.mesh(draw(P.bedBack), { parent: hinge }); const body = V.group(hinge); const simple = who ? V.mesh(draw(g => P.patient(g, who, { eat })), { parent: body }) : null; if (simple) simple.visible = false; let live = null; const seat = V.group(up); seat.position.set(0, BED.y, BED.hz); V.mesh(draw(P.bedSeat), { parent: seat }); const thigh = V.group(up); thigh.position.set(0, BED.y, BED.hz + BED.seat); V.mesh(draw(P.bedThigh), { parent: thigh }); const calf = V.group(thigh); calf.position.set(0, 0, BED.thigh); V.mesh(draw(P.bedCalf), { parent: calf });
  const full = who ? 1 : 0; const q = quilt ? V.mesh(draw(g => P.quilt(g, 0, 0, full, BED.y)), { parent: up }) : null; const state = { back, knee, drop }; const [nu, nv] = P.QUILT; const N = (nu + 1) * (nv + 1);
  const bend = () => { if (!q) return; const a = state.back * RAD; const k = state.knee * RAD; const pos = q.geometry.attributes.position; const nor = q.geometry.attributes.normal; const grid = new Float32Array(N * 3); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = P.quiltAt(1 - i / nu, j / nv, a, k, full); grid.set([p[0], p[1] + BED.y, p[2]], (j * (nu + 1) + i) * 3); } const at = (i, j, c) => grid[(clamp(j, 0, nv) * (nu + 1) + clamp(i, 0, nu)) * 3 + c];
    for (let c = 0; c < pos.count; c++) { const m = c % N; pos.array.set(grid.subarray(m * 3, m * 3 + 3), c * 3); if (nor) { const i = m % (nu + 1); const j = Math.floor(m / (nu + 1)); const u = [0, 1, 2].map(z => at(i + 1, j, z) - at(i - 1, j, z)); const w = [0, 1, 2].map(z => at(i, j + 1, z) - at(i, j - 1, z)); const n = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]]; const s = (c < N ? 1 : -1) * (n[1] >= 0 ? 1 : -1); const l = Math.hypot(...n) || 1; nor.array.set(n.map(z => z * s / l), c * 3); } } pos.needsUpdate = true; if (nor) nor.needsUpdate = true; };
  /* the simple figure lies there only when the lifelike one cannot be loaded */ const ready = who ? livePerson(st, LIVE[who], [0, 0, 0], 0, { parent: body, lie: state, arms: eat ? EAT_ARMS : BED_ARMS }).then((p) => { live = p; simple.visible = !p; return p; }) : Promise.resolve(null);
  const api = { up, hinge, body, state, ready, get live() { return live; }, /** The patient says something. */ tell(text, name) { if (live) live.tell(text, name); else say(st, text, name); }, sad: k => live?.sad(k), set(o) { Object.assign(state, o); hinge.rotation.x = state.back * RAD - HALF; const k = state.knee * RAD; thigh.rotation.x = -k; calf.rotation.x = k + P.calfTurn(k); up.position.y = -state.drop; bend(); return api; }, react: kind => live ? live.react(kind) : anim(700, (k) => { const a = Math.sin(k * PI * 4) * (1 - k); if (kind === 'no') body.rotation.z = a * 0.03; else body.rotation.x = Math.abs(a) * 0.05; }).then(() => { body.rotation.x = body.rotation.z = 0; }) }; V.onTick((dt, t) => { body.scale.z = live ? 1 : 1 + Math.sin(t * 1.5) * 0.012; }); return api.set({});
}
/**
 * Going slowly: the student pulls the grip upwards on the picture; the thing follows at walking speed. show(x) with x = 0 … len metres.
 * Pulling much faster than it can go is a mistake: scare() then tells why.
 */
export async function slowly(st, { at, len, show, tip, scare, speed = 0.62, reach = 330, sound = true, box = [-0.32, -0.12, -0.1, 0.32, 0.14, 0.1] }) {
  const V = st.view; const grip = st.part({ at, box, obj: 'push', min: 260 }); const a = { x: grip.x, y: grip.y }; const b = { x: a.x, y: Math.max(110, a.y - reach) }; st.allow('push'); st.hint(tip); const show1 = { kind: 'drag', a, b, ms: Math.min(5200, Math.max(1800, len / speed * 1150)) }; st.guide('drag', a, b, show1.ms); st.help(() => show1); let x = 0; /* the hand shows how slowly it has to go */ let want = 0; let snd = null; let done = null; let last = -9999; let v = 0; const fin = new Promise((res) => { done = res; }); let g = null; const quiet = () => { snd?.stop(); snd = null; };
  const off = follow(st, grip.el, { down(p) { g = { p, x: want }; st.stopGuide(); }, move(p) { if (!g) return; const now = performance.now(); const to = clamp(g.x + (g.p.y - p.y) / reach * len, want, len); if (to - x > 0.42 && now - last > 1900) { last = now; scare(); } want = Math.min(to, x + 0.45); }, up() { g = null; want = x; } });
  const tick = V.onTick((dt) => { if (!done) return; const d = clamp(want - x, 0, Math.min(0.05, dt) * speed); v += (d / Math.max(dt, 0.001) - v) * (1 - Math.exp(-dt * 8)); if (d > 0) { x += d; if (sound) snd ??= sfx.pump(); } else quiet(); show(x, v); if (x >= len - 0.02) { const f = done; done = null; f(); } }); await fin; off(); tick(); quiet(); grip.remove(); st.stopGuide(); st.help(null);
}
