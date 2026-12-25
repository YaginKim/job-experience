// Plain drawn version of the car wash and bakery tasks, for devices that cannot show the realistic room. All share one picture:
// the car (or the thing worked on) in the middle and the tools below; the student takes the tool of each step in order and uses it.
import { openStage, Piece, homeOf, sfx, sleep } from '../stage.js';
import { OUT, ask, personSvg, place, rub, say, score, setMood } from './common.js';

const CAR = `<g transform="translate(800 470)"><ellipse cy="118" rx="470" ry="34" fill="#1d2b30" opacity=".18"/><path d="M-430 90Q-440 -30 -330 -52Q-220 -190 -60 -196H190Q330 -190 372 -66Q424 -40 420 90Z" fill="#2272cf" ${OUT}/><path d="M-280 -58Q-190 -168 -70 -170V-58Z" fill="#33464f" ${OUT}/><path d="M-40 -58V-170H150V-58Z" fill="#33464f" ${OUT}/><path d="M180 -58V-168Q280 -160 316 -58Z" fill="#33464f" ${OUT}/><path d="M-430 52H420V90H-430Z" fill="#3c4246"/>${[-270, 270].map(x => `<circle cx="${x}" cy="88" r="76" fill="#22282b" ${OUT}/><circle cx="${x}" cy="88" r="42" fill="#b9c2c6"/><path d="M${x - 40} 88H${x + 40}M${x} 48V128" stroke="#6d777c" stroke-width="9"/>`).join('')}<path d="M-424 -10h60l-16 22h-44Z" fill="#fff6cf" ${OUT}/><path d="M418 -8h-52l14 22h38Z" fill="#c4332a" ${OUT}/></g>`;
const BENCH = `<rect x="300" y="196" width="1000" height="26" rx="8" fill="#b98a55" ${OUT}/><g font-size="64" text-anchor="middle"><text x="420" y="186">🧁</text><text x="560" y="186">🍞</text><text x="1040" y="186">🥐</text><text x="1180" y="186">🧁</text></g><rect x="360" y="330" width="880" height="300" rx="16" fill="#c9d1d4" ${OUT}/><ellipse cx="800" cy="430" rx="330" ry="74" fill="#eef2f3" ${OUT}/><ellipse cx="800" cy="422" rx="280" ry="54" fill="#5b341f" opacity=".85"/>`;
const RACKS = `<rect x="430" y="250" width="740" height="360" rx="18" fill="#c9d1d4" ${OUT}/><rect x="460" y="280" width="680" height="300" rx="10" fill="#eef2f3"/>`;

/** tools = one { e: picture, n: name, at?: [x, y], spots?: [[x, y], …] } for each step (spots = several places to rub, one after another); guest = how the customer looks; a step with talk: true uses the task's own question. */
export function flat({ icon, sheet, steps, tools, scene = 'car', who = '손님', guest = { shirt: '#5b6f86' }, head, rows = [] }) {
  return async function run(task) {
    const st = openStage({ title: `${icon} ${task.name}`, sheet, steps }); const spots = i => tools[i].spots || [tools[i].at || [800, 430]]; const wide = i => (tools[i].spots ? 74 : 120);
    st.scene.innerHTML = `<rect width="1600" height="640" fill="${scene === 'bake' ? '#f6efe0' : '#dfe4e1'}"/>${scene === 'bake' ? '' : '<rect y="250" width="1600" height="26" fill="#2b7d57"/>'}<rect y="600" width="1600" height="300" fill="${scene === 'bake' ? '#d9d0bf' : '#2f6a54'}"/>${{ car: CAR, bake: BENCH }[scene] || RACKS}<g id="wsDirt">${tools.map((t, i) => (t.talk ? '' : `${spots(i).map(([x, y], k) => `<ellipse class="d${i}-${k}" cx="${x}" cy="${y}" rx="${wide(i)}" ry="${tools[i].spots ? 40 : 52}" fill="#7a6245" opacity="${t.drop ? 0 : 0.5}"/>`).join('')}`)).join('')}</g>
      <g id="wsWho" transform="translate(1390 640) scale(.8)" style="display:none">${personSvg('wsP', guest)}</g><rect y="760" width="1600" height="140" fill="#b9c2c6" ${OUT}/>${tools.map((t, i) => (t.talk ? '' : `<g id="wsT${i}" data-obj="t${i}"><rect x="-74" y="-64" width="148" height="128" rx="20" fill="#fff" ${OUT}/><text y="12" text-anchor="middle" font-size="64">${t.e}</text><text y="50" text-anchor="middle" font-size="21" font-weight="900" fill="#1d2b30">${t.n}</text></g>`)).join('')}`;
    const real = tools.map((t, i) => i).filter(i => !tools[i].talk); const order = real.map((i, k) => real[(k * 2 + 1) % real.length]).filter((v, k, a) => a.indexOf(v) === k); for (const i of real) if (!order.includes(i)) order.push(i); const ps = {}; order.forEach((i, k) => { ps[i] = new Piece(st.scene.querySelector(`#wsT${i}`), 800 + (k - (order.length - 1) / 2) * 190, 820); });
    for (let i = 0; i < steps.length; i++) {
      st.step(i); const t = tools[i]; if (t.talk) { const p = st.scene.querySelector('#wsWho'); p.style.display = ''; setMood(st, 'wsP', 'happy'); if (task.choice?.question) await ask(st, task.choice, { who }); say(st, ''); continue; }
      const all = spots(i); st.allow(`t${i}`); all.forEach(([x, y], k) => st.zone(`w${k}`, x, y, wide(i) + 20, 70)); let x; let y; const home = homeOf(ps[i]); st.hint(`<em>${t.n}</em>을(를) 끌어다 <em>${steps[i]}</em>`);
      for (let k = 0; k < all.length; k++) { [x, y] = all[k]; const d = st.scene.querySelector(`.d${i}-${k}`); st.guide('drag', ps[i], { x, y });
        if (t.drop) { await place(st, ps[i], { to: { x, y }, r: 150 }); sfx.snap(); await sleep(250); } else await rub(st, ps[i], { home, at: () => ({ x, y }), r: all.length > 1 ? 120 : 190, need: all.length > 1 ? 350 : 700, progress: q => d.setAttribute('opacity', 0.5 * (1 - q)) });
        d.setAttribute('opacity', 0); st.zone(`w${k}`); st.stopGuide(); st.sparkle(x, y); await sleep(200); }
    }
    sfx.great(); await st.result({ head, rows: [...rows, ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
  };
}
