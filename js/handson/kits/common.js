// Parts shared by the cafe scenes: the people, the speech bubble and the reply buttons,
// and two hand moves (put a thing somewhere, rub a thing until it is clean).
import { sfx, sleep, clamp, ease, W, H, homeOf, seatOf, ANSWER } from '../stage.js';
import { barDefs, backdrop, OUT } from './bar.js';

export { barDefs, backdrop, OUT };

const SKIN = '#f2c9a5';

/** The car's owner: browline glasses (dark red above, thin gold wire below), shirt, striped tie, black waistcoat with a watch chain, parted hair. */
const GLASSES = [-1, 1].map(s => `<g transform="scale(${s} 1)"><path d="M6 -268Q6 -243 25 -243Q46 -243 46 -268" fill="#fff" fill-opacity=".25" stroke="#c99a35" stroke-width="3.5"/><path d="M4 -271Q24 -280 49 -273L62 -270" fill="none" stroke="#6d1c26" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('') + '<path d="M-6 -262Q0 -267 6 -262" fill="none" stroke="#c99a35" stroke-width="3.5"/>';
const WAISTCOAT = '<path d="M-52 0L-58 -120L-34 -186H34L58 -120L52 0Z" fill="#1b1e22"/><path d="M-36 -188L0 -84L36 -188Z" fill="#efe6cf"/><path d="M-9 -184H9L6 -168L13 -104L0 -88L-13 -104L-6 -168Z" fill="#3b2a26"/><path d="M-10 -136H10M-11 -124H11M-12 -108H12" stroke="#e0a62c" stroke-width="6"/><circle cy="-68" r="4" fill="#4a4f55"/><circle cy="-42" r="4" fill="#4a4f55"/><circle cy="-16" r="4" fill="#4a4f55"/><path d="M0 -68Q22 -24 44 -30" fill="none" stroke="#d8b25a" stroke-width="4"/><path d="M-34 -186L-66 -128L-52 -70M34 -186L66 -128L52 -70" fill="none" stroke="#1d2b30" stroke-width="4" opacity=".45"/>';
const PARTED = '<path d="M-67 -258Q-86 -346 0 -344Q86 -346 67 -258Q62 -286 44 -296Q8 -288 -22 -322Q-34 -294 -56 -288Q-64 -276 -67 -258Z" fill="#1f1c20" stroke="#1d2b30" stroke-width="5" stroke-linejoin="round"/>';
/** A person seen from the front (origin = bottom middle of the shirt; hide the bottom behind a counter). owner = the owner of the car. */
export function personSvg(id, { shirt = '#6c9bd2', hair = '#3a2a22', long = false, obj = null, apron = false, owner = false } = {}) {
  const stout = owner; const side = long ? `<path d="M-66 -266Q-76 -196 -60 -160L-42 -166Q-54 -222 -52 -266Z" fill="${hair}"/><path d="M66 -266Q76 -196 60 -160L42 -166Q54 -222 52 -266Z" fill="${hair}"/>` : '';
  return `
  <g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
    ${side}
    ${stout ? '<g transform="scale(1.28 1)">' : '<g>'}<path d="M-122 0V-112Q-122 -178 -62 -186H62Q122 -178 122 -112V0Z" fill="${shirt}" ${OUT}/>
    ${apron ? `<path d="M-70 0V-150H70V0Z" fill="#5a4636" ${OUT}/><path d="M-70 -150L-40 -186M70 -150L40 -186" stroke="#5a4636" stroke-width="8"/>` : '<path d="M-28 -186L0 -150L28 -186" fill="none" stroke="#fff" stroke-width="7" opacity=".55"/>'}${owner ? WAISTCOAT : ''}</g>${stout ? '<path d="M-92 -34Q0 26 92 -34" fill="none" stroke="#1d2b30" stroke-width="5" opacity=".22" stroke-linecap="round"/><g transform="scale(1.14 1)">' : '<g>'}
    <rect x="-20" y="-212" width="40" height="34" fill="${SKIN}"/>
    <circle cx="-64" cy="-258" r="13" fill="${SKIN}" ${OUT}/><circle cx="64" cy="-258" r="13" fill="${SKIN}" ${OUT}/>
    <circle cy="-262" r="64" fill="${SKIN}" ${OUT}/>
    ${owner ? PARTED : `<path d="M-67 -258Q-74 -338 0 -336Q74 -338 67 -258Q58 -300 6 -304Q-40 -302 -67 -258Z" fill="${hair}" ${OUT}/>`}
    ${stout ? '<path d="M-26 -207Q0 -194 26 -207" fill="none" stroke="#b9805a" stroke-width="4" stroke-linecap="round"/>' : ''}</g>
    <g class="face"></g>${owner ? GLASSES : ''}
  </g>`;
}

const FACES = {
  normal: `<circle cx="-23" cy="-264" r="6.5" fill="#3b2b22"/><circle cx="23" cy="-264" r="6.5" fill="#3b2b22"/>
    <path d="M-34 -284L-13 -287M13 -287L34 -284" stroke="#3b2b22" stroke-width="5" stroke-linecap="round"/>
    <path d="M-16 -232Q0 -222 16 -232" stroke="#a8493c" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  happy: `<path d="M-31 -262Q-23 -274 -15 -262M15 -262Q23 -274 31 -262" stroke="#3b2b22" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M-34 -288L-13 -292M13 -292L34 -288" stroke="#3b2b22" stroke-width="5" stroke-linecap="round"/>
    <path d="M-21 -236Q0 -206 21 -236Z" fill="#b5483b" stroke="#a8493c" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="-40" cy="-238" r="10" fill="#f19c94" opacity=".6"/><circle cx="40" cy="-238" r="10" fill="#f19c94" opacity=".6"/>`,
  worried: `<circle cx="-23" cy="-263" r="6.5" fill="#3b2b22"/><circle cx="23" cy="-263" r="6.5" fill="#3b2b22"/>
    <path d="M-34 -282L-13 -293M13 -293L34 -282" stroke="#3b2b22" stroke-width="5" stroke-linecap="round"/>
    <path d="M-17 -230Q-8 -237 0 -230Q8 -223 17 -230" stroke="#a8493c" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  angry: `<circle cx="-23" cy="-262" r="6" fill="#3b2b22"/><circle cx="23" cy="-262" r="6" fill="#3b2b22"/>
    <path d="M-36 -292L-12 -279M12 -279L36 -292" stroke="#3b2b22" stroke-width="6" stroke-linecap="round"/>
    <path d="M-19 -224Q0 -240 19 -224" stroke="#a8493c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="-42" cy="-238" r="11" fill="#ef6b5b" opacity=".45"/><circle cx="42" cy="-238" r="11" fill="#ef6b5b" opacity=".45"/>
    <path d="M44 -318l10 10m0 -10l-10 10" stroke="#d64b3a" stroke-width="5" stroke-linecap="round"/>`,
};
export function setMood(st, id, mood) {
  const f = st.scene.querySelector(`#${id} .face`); if (f) f.innerHTML = FACES[mood] || FACES.normal;
}

export const shuffle = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** speech bubble at the top right; say(st, '') hides it */
export function say(st, text, who = '손님') {
  let el = st.root.querySelector('.hs-say');
  if (!el) { el = document.createElement('div'); el.className = 'hs-say hidden'; st.root.appendChild(el); }
  if (!text) { el.classList.add('hidden'); return; }
  el.innerHTML = `<b>${esc(who)}</b>${esc(text)}`;
  el.classList.remove('hidden'); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
}

/** the words someone says inside a question like: 손님이 "…" 하고 물어요. */
export const spoken = q => (String(q || '').match(/["“]([^"”]+)["”]/) || [])[1] || q;

/**
 * Reply buttons from a task's choice (question + options from content.json, so the admin can edit them).
 * A wrong reply counts as a mistake and is crossed out; the student tries again. Resolves with how many were wrong.
 */
export function ask(st, choice, { who = '손님', onWrong } = {}) {
  say(st, spoken(choice?.question), who);
  const opts = shuffle((choice?.options || []).filter(o => o.text));
  if (!opts.length || !opts.some(o => o.correct)) return Promise.resolve(0);
  st.root.classList.add('choosing');
  const box = document.createElement('div'); box.className = 'hs-choices';
  box.innerHTML = `<div class="hs-ask">뭐라고 대답할까요?</div>${opts.map((o, i) => `<button type="button" data-i="${i}">${esc(o.text)}</button>`).join('')}<div class="hs-fb hidden"></div>`;
  st.root.appendChild(box);
  const fb = box.querySelector('.hs-fb');
  let wrong = 0; let since = performance.now(); // nobody has answered for a long while: the good answer lights up
  const help = setInterval(() => { if (!box.isConnected || box.dataset.done) { clearInterval(help); return; } if (performance.now() - since > ANSWER) box.querySelectorAll('button').forEach((b) => { b.classList.toggle('help', !!opts[+b.dataset.i].correct); }); }, 300);
  return new Promise((res) => {
    box.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled || box.dataset.done) return;
      const o = opts[+b.dataset.i]; since = performance.now(); box.querySelectorAll('.help').forEach(x => x.classList.remove('help'));
      fb.className = `hs-fb ${o.correct ? 'ok' : 'no'}`; fb.textContent = o.feedback || (o.correct ? '좋아요!' : '다시 생각해 봐요.');
      if (!o.correct) {
        wrong += 1; st.addMistake(); sfx.no(); b.disabled = true; b.classList.add('bad'); onWrong?.(o);
        return;
      }
      box.dataset.done = '1'; b.classList.add('good'); sfx.ok();
      box.querySelectorAll('button').forEach((x) => { if (x !== b) x.classList.add('dim'); });
      await sleep(Math.min(4200, 1600 + (o.feedback || '').length * 45));
      box.remove(); st.root.classList.remove('choosing');
      res(wrong);
    });
  });
}

/**
 * Drag piece to a target. Dropped on another place listed in `wrong` ({x,y,r,msg}) it counts a mistake.
 * Returns when it reaches the target; the piece is left where it was dropped.
 */
export async function place(st, piece, { to, r = 90, hint, zone = [70, 50], from, wrong = [], anchor, snap = true }) {
  if (hint) st.hint(hint);
  st.zone('place', to.x, to.y, zone[0], zone[1]);
  st.guide('drag', from || { x: piece.x, y: piece.y }, to);
  await st.drag(piece, {
    zones: [{ x: to.x, y: to.y, r }],
    anchor,
    wrongDrop: (at) => {
      const w = wrong.find(z => Math.hypot(at.x - z.x, at.y - z.y) <= z.r);
      if (w) { st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${w.msg}</span>`, 1600); }
      return !!w;
    },
  });
  st.stopGuide(); st.zone('place');
  if (snap) await piece.to(seatOf(to), 160, ease.out);
}

/**
 * Pick up a piece and rub it back and forth over a spot. progress(k) gets 0..1.
 * `at()` is the spot (it may move). Let go away from the spot and the piece goes home.
 */
export function rub(st, piece, { at, r = 90, need = 600, progress, home, keepOn = false, snap = false }) {
  const el = piece.el; const h = home || homeOf(piece); const over = st.want({ el, kind: 'drag', a: piece, b: () => (snap ? at() : st.endOf(piece, at())) });
  return new Promise((res) => {
    let g = null; let done = false; let amt = 0; let last = null;
    const dn = (e) => { if (done) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } const p = st.point(e); g = { dx: p.x - piece.x, dy: p.y - piece.y }; last = p; sfx.pick(); piece.grab?.(); st.stopGuide(); };
    const mv = (e) => {
      if (!g || done) return;
      const p = st.point(e); if (snap) { g.dx *= 0.85; g.dy *= 0.85; } // a long tool: its working end comes under the finger
      piece.set({ x: clamp(p.x - g.dx, 40, W - 40), y: clamp(p.y - g.dy, 40, H - 40) });
      const a = at();
      if (Math.hypot(piece.x - a.x, piece.y - a.y) < r) {
        amt += Math.hypot(p.x - last.x, p.y - last.y);
        piece.set({ r: Math.sin(amt / 28) * 10 });
        progress?.(clamp(amt / need, 0, 1));
        if (amt >= need) { done = true; over(); off(); sfx.ok(); if (!keepOn) piece.to({ ...h, r: 0 }, 360, ease.io); res(); }
      }
      last = p;
    };
    const up = () => { if (!g || done) return; g = null; const a = at(); if (Math.hypot(piece.x - a.x, piece.y - a.y) >= r) piece.to({ ...h, r: 0 }, 320, ease.back); };
    const off = () => { el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
}

/**
 * Several things could go to the same place; only `right` is correct.
 * Dropping a wrong one there counts a mistake, shows its message and sends it back.
 */
export async function choose(st, { right, wrongs = [], to, r = 90, hint, zone = [70, 50] }) {
  if (hint) st.hint(hint);
  st.zone('place', to.x, to.y, zone[0], zone[1]);
  let over = false;
  const one = (piece, o) => st.drag(piece, { zones: [{ x: to.x, y: to.y, r }], cancel: () => over, ...o }).then(() => piece);
  const watch = (w) => one(w.piece, { right: -1 }).then(async () => {
    if (over) return new Promise(() => {});
    st.addMistake(); sfx.no(); st.toast(`<span class="hs-warn">${w.msg}</span>`, 2000);
    await w.piece.to(w.home, 360, ease.back);
    return watch(w);
  });
  for (const w of wrongs) w.home = { ...homeOf(w.piece), r: 0 };
  await Promise.race([one(right, { slow: wrongs.length > 0 }), ...wrongs.map(watch)]);
  over = true; st.zone('place'); st.stopGuide();
  await right.to(seatOf(to), 160, ease.out);
}

// ---------------------------------------------------------------- small drawings (origin = bottom middle)
export const steelPitcher = (id, { used = false, obj = 'pitcher', label = '' } = {}) => `
  <g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
    <path d="M34 -104C74 -104 76 -36 38 -32" fill="none" stroke="#4a3b33" stroke-width="16" stroke-linecap="round"/>
    <path d="M34 -104C74 -104 76 -36 38 -32" fill="none" stroke="#c9d3d9" stroke-width="9" stroke-linecap="round"/>
    <path d="M-42 0L-36 -122L-60 -136L-30 -130H36L42 0Z" fill="url(#esChrome)" ${OUT}/>
    <g class="pit-lvl"></g>
    ${used ? '<path d="M-36 -110Q-20 -98 -4 -110T28 -108M-38 -70Q-22 -60 -6 -72T30 -66" stroke="#fffdf4" stroke-width="7" fill="none" stroke-linecap="round" opacity=".95"/><circle cx="-18" cy="-40" r="5" fill="#fffdf4"/><circle cx="14" cy="-28" r="4" fill="#fffdf4"/>' : '<path d="M-26 -112L-22 -16" stroke="#fff" stroke-width="7" opacity=".8" stroke-linecap="round"/>'}
    ${label ? `<text y="30" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">${label}</text>` : ''}
  </g>`;

export const carton = (id, { name, color, obj = 'carton', sub = '' }) => `
  <g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
    <path d="M-44 0V-140L-32 -168H32L44 -140V0Z" fill="#fdfdfb" ${OUT}/>
    <path d="M-32 -168L-24 -186H24L32 -168Z" fill="#eef3f8" ${OUT}/>
    <rect x="-44" y="-112" width="88" height="56" fill="${color}"/>
    <text y="-78" text-anchor="middle" font-size="21" font-weight="900" fill="#fff">${name}</text>
    ${sub ? `<text y="-62" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${sub}</text>` : ''}
    <path d="M-44 0V-140L-32 -168H32L44 -140V0Z" fill="none" ${OUT}/>
  </g>`;

export const mug = (id, { obj = 'cup', fill = '#4a2412', level = 0.35, clip = 'cmMugClip' } = {}) => `
  <g id="${id}"${obj ? ` data-obj="${obj}"` : ''}>
    <path d="M46 -78C86 -80 86 -24 42 -22" fill="none" stroke="#4a3b33" stroke-width="16" stroke-linecap="round"/>
    <path d="M46 -78C86 -80 86 -24 42 -22" fill="none" stroke="#fbfaf7" stroke-width="9" stroke-linecap="round"/>
    <path d="M-56 -100H56L48 -10Q46 0 34 0H-34Q-46 0 -48 -10Z" fill="#fbfaf7" ${OUT}/>
    <g clip-path="url(#${clip})"><rect class="mug-liq" x="-60" y="${-100 * level}" width="120" height="110" fill="${fill}"/></g>
    <path d="M-56 -100H56" stroke="#4a3b33" stroke-width="3"/>
  </g>`;
export const mugDefs = '<clipPath id="cmMugClip"><path d="M-53 -97H53L45 -11Q43 -3 33 -3H-33Q-43 -3 -45 -11Z"/></clipPath>';

/** the usual score: 10 points, minus a point a mistake, at least 4 */
export const score = (st, extra = 0) => clamp(1 - st.mistakes * 0.1 - extra, 0.4, 1);

/** The right Korean ending after a word: josa('밥', '을/를') → '을', josa('국자', '으로/로') → '로'. */
export const josa = (word, pair) => { const [a, b] = pair.split('/'); const n = String(word).trim().charCodeAt(String(word).trim().length - 1) - 0xac00; const end = n >= 0 && n < 11172 ? n % 28 : 0; return end === 0 || (a === '으로' && end === 8) ? b : a; };
