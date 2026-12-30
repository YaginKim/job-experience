// The interview table with the two interviewers, shared by the three interview tasks.
import { P, WHO, ask, board, fit, gaze, say, sitter } from './corp.js';
import { sleep } from '../../stage.js';
import { someone } from './people.js';

const T = P.TABLE; export const SEAT = { eye: [0, 1.17, 1.02], look: [0, 1.0, -1.1], fov: 40 }; export const NAMES = ['면접관 (김 팀장)', '면접관 (이 과장)']; const X = T.seats; const Z = T.z - 0.72 + 0.31;
export const view = { ...SEAT, table: T.h, wall: -0.6, clear: true, center: [0, 0.8, -0.6], ext: 1.8 };
/** The two interviewers: turn(i) → { eyes, react }; talk(i, choice) asks one question after the student has met the eyes. */
export async function panel(st) {
  const men = await Promise.all([['pinafore', WHO.hr, 0.12], ['pins', WHO.man, -0.12]].map(([who, look, ry], i) => someone(st, who, [X[i], 0, Z], ry, { sit: 0.45, arms: 'table' }, () => sitter(st, look, [X[i], 0, Z], ry, { hand: T.h + 0.008 })))); ['김 팀장', '이 과장'].forEach((t, i) => board(st, 0.165, 0.054, 300, (x, W, H) => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); fit(x, t, W / 2, H * 0.54, H * 0.72, 800, '#23303a', W * 0.92); }, { at: [X[i], T.h + 0.0392, T.z + 0.18 + 0.0182], rot: [-0.45, 0, 0] })); const face = i => men[i].eyes?.() || [X[i], 1.16, Z - 0.21];
  return { men, face, async meet(i, ms = 1500) { await gaze(st, face(i), `먼저 <em>${i ? '이 과장님' : '김 팀장님'}의 눈</em>을 봐요. 얼굴을 <em>꾹 누르고</em> 셋을 세요`, ms); men[i].react('yes'); await sleep(250); }, async talk(i, choice, tip, answer) { st.hint(tip); await ask(st, choice, { who: NAMES[i], onWrong: () => men[i].react('no') }); men[i].react('yes'); if (answer) { men[i].tell(answer, NAMES[i]); await sleep(1700); } say(st, ''); } };
}
export const own = (question, options) => ({ question, options: options.map(([text, correct, feedback]) => ({ text, correct, feedback })) });
