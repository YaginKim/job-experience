import { normalizeContent, bgmTracks } from './core/content.js';
import { getVolume, setVolume } from './core/volume.js';
import { formatKoreanClock, parseHM } from './core/time.js';
import {
  createGame, tick, availableTasks, newlyAppeared, completeTask, isDayOver, summarize,
} from './core/state.js';
import { playLines, cancelDialogue, audioSrc } from './ui/dialogue.js';
import { playBgm } from './ui/bgm.js';
import { runTask } from './ui/minigames.js';
import { hasRealKit, sfx, hush } from './handson/stage.js';
import { renderReport } from './ui/report.js';
import { isTouch } from './world/controls.js';
import { isAdmin, setupAdminLogin } from './admin/auth.js';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const app = { content: null, session: null };

const bgm = (kind, content, place) => playBgm(kind, bgmTracks(content, place).map(t => ({ id: t.id, src: audioSrc(t.file) })).filter(t => t.src), kind === 'job' ? place.id : kind);

export function showScreen(name, content = app.content) {
  hush();
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === `screen-${name}`));
  document.body.classList.toggle('in-game', name === 'game');
  document.body.classList.toggle('in-admin', name === 'admin');
  const music = { start: 'select', select: 'select', report: 'report' }[name]; // the start and the job selection screen share their music
  if (music) bgm(music, content, music); else if (name === 'admin') playBgm('');
}

export async function loadPublishedContent() {
  const res = await fetch(`content/content.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`content.json ${res.status}`);
  return normalizeContent(await res.json());
}

function renderSelect() {
  const c = app.content;
  $('site-title').textContent = c.title;
  document.title = c.title;
  const jobs = c.jobs.filter(j => !j.hidden);
  $('job-grid').innerHTML = jobs.map(j => `
    <button class="job-card" style="--c:${esc(j.color)}" data-id="${esc(j.id)}">
      <span class="emoji">${esc(j.emoji)}</span>
      <h2>${esc(j.name)}</h2>
      <p>${esc(j.summary)}</p>
      <span class="meta"><span>🕘 ${esc(j.dayStart)}~${esc(j.dayEnd)} · 업무 ${j.tasks.length}개</span><span class="go">체험하기 →</span></span>
    </button>`).join('') || '<p class="loading">아직 등록된 직업이 없어요.</p>';
  $('job-grid').querySelectorAll('.job-card').forEach(b => b.addEventListener('click', () => {
    play(c.jobs.find(j => j.id === b.dataset.id));
  }));
}

// ---------------------------------------------------------------- game
let toastTimer = 0;
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), 3200);
}

/** The realistic view when the workplace asks for it and the device can draw it; the simple one otherwise. */
async function openWorld(box, job) {
  if (['real', 'cafe'].includes(job.place.look)) {
    try {
      const { createRealWorld, canRunReal } = await import('./world/real/world-real.js');
      if (canRunReal()) return createRealWorld(box, job);
    } catch (e) { console.warn('사실적인 화면을 열지 못해 기본 화면으로 열어요', e); box.replaceChildren(); }
  }
  const { createWorld } = await import('./world/world.js');
  return createWorld(box, job);
}

/** Picture quality and camera sway, shown on the pause card when the view has them. */
function renderViewSettings(world) {
  const box = $('view-settings'); box.classList.toggle('hidden', !world.settings); if (!world.settings) return;
  const { quality, sway, level } = world.settings.get();
  const name = Object.fromEntries(world.settings.levels)[level];
  box.innerHTML = `<h3>화질${quality === 'auto' ? ` <small>지금은 ${esc(name)}</small>` : ''}</h3><div class="seg">${world.settings.levels.map(([k, n]) => `<button data-q="${k}" class="${k === quality ? 'on' : ''}" aria-pressed="${k === quality}">${n}</button>`).join('')}</div>
    <h3>보디캠 흔들림</h3><div class="seg">${[[true, '켜기'], [false, '끄기']].map(([v, n]) => `<button data-sway="${v}" class="${v === sway ? 'on' : ''}" aria-pressed="${v === sway}">${n}</button>`).join('')}</div>`;
  box.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { world.settings.set('quality', b.dataset.q); renderViewSettings(world); }));
  box.querySelectorAll('[data-sway]').forEach(b => b.addEventListener('click', () => { world.settings.set('sway', b.dataset.sway === 'true'); renderViewSettings(world); }));
}

/** BGM and environment volume on the pause card. The number follows the finger. */
function renderSoundSettings() {
  const box = $('sound-settings'); let heard = 0;
  const row = (kind, name, note) => `<div class="vol"><label for="vol-${kind}">${name}${note ? ` <small>${note}</small>` : ''}</label><output for="vol-${kind}" id="vol-${kind}-now"></output><input type="range" id="vol-${kind}" min="0" max="100" step="1" value="${getVolume(kind)}" /></div>`;
  box.innerHTML = `<h3>소리 크기</h3>${row('bgm', 'BGM')}${row('env', '환경음', '발소리·기계 소리·효과음')}`;
  for (const kind of ['bgm', 'env']) {
    const input = $(`vol-${kind}`);
    const show = () => { const v = getVolume(kind); $(`vol-${kind}-now`).textContent = v ? `${v}%` : '0% (꺼짐)'; input.style.setProperty('--v', `${v}%`); input.setAttribute('aria-valuetext', `${v}%`); };
    input.addEventListener('input', () => {
      setVolume(kind, input.value); show();
      if (kind === 'env' && performance.now() - heard > 160) { heard = performance.now(); sfx.tap(); } // so the new size can be heard
    });
    show();
  }
}

export async function play(job, { onExit, content = app.content } = {}) {
  showScreen('game'); bgm('job', content, job);
  document.activeElement?.blur?.();
  $('pause').classList.add('hidden');
  const game = createGame(job);
  const world = await openWorld($('world'), job);
  const propIds = new Set(job.place.props.map(p => p.id));
  const s = { job, game, world, busy: 0, paused: false, ended: false, raf: 0, last: 0, onExit };
  app.session = s;

  $('hud-job').textContent = `${job.emoji} ${job.name}`;

  const tasksAt = propId => availableTasks(game).filter(t => t.prop === propId);
  const located = t => t.prop && propIds.has(t.prop);

  async function busy(fn) {
    s.busy += 1; world.controls.setEnabled(false); $('prompt').classList.add('hidden');
    try { return await fn(); } finally {
      s.busy -= 1;
      if (!s.busy && !s.paused && !s.ended) { world.controls.setEnabled(true); s.last = performance.now(); }
    }
  }

  async function doTask(task) {
    if (s.busy || s.ended || game.results[task.id]) return;
    await busy(async () => {
      const inRoom = task.type === 'handson' && located(task) && world.openTask && hasRealKit(task.handson?.kit); // done right there in the 3D room
      const closeUp = task.type === 'handson' && located(task) && !inRoom;
      if (closeUp) await world.focusOn(task.prop);
      const r = await runTask(task, inRoom ? world : null);
      if (closeUp) world.unfocus();
      if (r.quit) { renderHud(); toast(`'${task.name}' 업무를 그만뒀어요. 언제든 다시 할 수 있어요`); return; } // not done: no score, no time spent
      completeTask(game, task.id, r);
      renderHud();
      if (task.after && app.session === s) await playLines(job, [task.after]);
    });
    checkEnd();
  }

  async function announce(list) {
    const urgent = list.filter(t => t.appearAt && parseHM(t.appearAt) > game.start);
    if (urgent.length) toast(`⚡ 새 업무: ${urgent.map(t => t.name).join(', ')}`);
    const lines = list.map(t => t.announce).filter(Boolean);
    if (lines.length) await busy(() => playLines(job, lines));
  }

  function renderHud() {
    const clock = $('hud-clock');
    clock.textContent = formatKoreanClock(game.clock);
    clock.classList.toggle('late', game.end - game.clock <= 30);
    const sum = summarize(game);
    const avail = availableTasks(game);
    $('hud-progress').textContent = `✔ ${sum.done.length}개 완료 · 할 일 ${avail.length}개`;
    $('hud-score').textContent = `⭐ ${Math.round(sum.score)}점`;
    const items = [
      ...avail.map(t => ({ t, cls: t.appearAt && parseHM(t.appearAt) > game.start ? 'urgent' : '', mark: '☐' })),
      ...sum.done.map(t => ({ t, cls: 'done', mark: '☑' })),
      ...sum.missed.map(t => ({ t, cls: 'missed', mark: '✗' })),
    ];
    $('memo-list').innerHTML = items.map(({ t, cls, mark }) => {
      const where = located(t) ? world.propLabel(t.prop) : '';
      const due = t.deadline && cls !== 'done' && cls !== 'missed' ? ` · ${formatKoreanClock(parseHM(t.deadline))}까지` : '';
      const direct = !cls.includes('done') && !cls.includes('missed') && !located(t) ? `<button data-direct="${esc(t.id)}">바로 하기</button>` : '';
      return `<li class="${cls}"><span>${mark}</span><span><span class="name">${esc(t.name)}</span><span class="where">${esc(where)}${due}</span>${direct}</span></li>`;
    }).join('') || '<li><span></span><span>지금은 할 일이 없어요</span></li>';
    $('memo-list').querySelectorAll('[data-direct]').forEach(b => b.addEventListener('click', () => {
      const t = job.tasks.find(x => x.id === b.dataset.direct); if (t) doTask(t);
    }));
    world.setActiveProps([...new Set(avail.filter(located).map(t => t.prop))]);
  }

  let hudTimer = 0;
  async function frame(now) {
    s.raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - (s.last || now)) / 1000); s.last = now;
    const running = !s.busy && !s.paused && !s.ended;
    if (running) {
      tick(game, dt);
      const fresh = newlyAppeared(game);
      if (fresh.length) { renderHud(); announce(fresh); }
      hudTimer += dt;
      if (hudTimer > 0.25) { hudTimer = 0; renderHud(); }
      checkEnd();
    }
    world.update(running ? dt : 0);
    const target = running ? world.getTarget() : null;
    const tasks = target ? tasksAt(target) : [];
    if (tasks.length) {
      $('prompt-text').textContent = tasks[0].name + (tasks.length > 1 ? ` 외 ${tasks.length - 1}개` : '');
    }
    const thing = running ? world.getInteract?.() : null; const extra = thing && (thing.first || !tasks.length) ? thing : null;
    if (extra) $('prompt-text').textContent = extra.label;
    $('prompt').classList.toggle('hidden', !tasks.length && !extra);
    $('btn-act').disabled = !tasks.length && !extra;
    $('btn-act').textContent = extra ? extra.label : tasks.length ? tasks[0].name.slice(0, 6) : '업무';
    s.currentTasks = tasks; s.extra = extra;
  }

  function act() { if (s.extra) s.extra.act(); else if (s.currentTasks?.length) doTask(s.currentTasks[0]); }

  function checkEnd() { if (!s.ended && !s.busy && isDayOver(game)) endDay(); }

  async function endDay() {
    if (s.ended) return;
    s.ended = true; game.finished = true;
    world.controls.setEnabled(false);
    $('pause').classList.add('hidden');
    renderHud();
    if (job.outro.length) await playLines(job, job.outro);
    const sum = summarize(game);
    cleanup();
    renderReport($('screen-report'), job, sum, { onAgain: () => exit() });
    showScreen('report', content);
  }

  function setPaused(v) {
    if (s.ended) return;
    s.paused = v; $('pause').classList.toggle('hidden', !v); if (v) { renderSoundSettings(); renderViewSettings(world); } else document.activeElement?.blur?.();
    if (!s.busy) world.controls.setEnabled(!v);
    s.last = performance.now();
  }

  const onKey = e => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return;
    if (e.code === 'KeyE' && !e.repeat && !s.busy && !s.paused) { e.preventDefault(); act(); }
    if (e.code === 'Escape' && !s.busy) setPaused(!s.paused);
  };
  const onLock = () => {
    $('click-hint').classList.toggle('hidden', !!document.pointerLockElement || isTouch() || s.paused || s.ended);
  };
  window.addEventListener('keydown', onKey);
  document.addEventListener('pointerlockchange', onLock);
  $('btn-act').onclick = act;
  $('memo-toggle').onclick = () => $('memo').classList.toggle('collapsed');
  $('btn-pause').onclick = () => setPaused(true);
  $('btn-resume').onclick = () => setPaused(false);
  $('btn-endday').onclick = () => { setPaused(false); endDay(); };
  $('btn-quit').onclick = () => { cleanup(); exit(); };

  function cleanup() {
    cancelAnimationFrame(s.raf);
    window.removeEventListener('keydown', onKey);
    document.removeEventListener('pointerlockchange', onLock);
    cancelDialogue();
    $('task-modal').classList.add('hidden');
    world.dispose();
    app.session = null;
  }
  function exit() { if (onExit) onExit(); else { showScreen('select'); } }

  renderHud();
  s.raf = requestAnimationFrame(frame);
  if (!isTouch()) $('click-hint').classList.remove('hidden');
  await busy(() => playLines(job, job.intro));
  if (world.getInteract && app.session === s) toast('💡 출입문 옆 스위치로 불을 켜고 끌 수 있어요');
  if (app.session !== s) return;
  const first = newlyAppeared(game);
  renderHud();
  await announce(first);
}

// ---------------------------------------------------------------- boot
async function boot() {
  if (isTouch()) document.body.classList.add('touch');
  $('btn-start').addEventListener('click', () => showScreen('select'));
  setupAdminLogin(async () => {
    const { openAdmin } = await import('./admin/editor.js');
    openAdmin();
  });
  try {
    app.content = await loadPublishedContent();
  } catch (e) {
    console.error(e);
    $('job-grid').innerHTML = '<p class="loading">게임 내용을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.</p>';
    return;
  }
  renderSelect(); showScreen($('screen-select').classList.contains('active') ? 'select' : 'start'); // 체험 시작하기 may have been pressed already
  if (isAdmin() && location.hash === '#admin') {
    const { openAdmin } = await import('./admin/editor.js');
    openAdmin();
  }
}

export function backToSelect(content) {
  if (content) app.content = content;
  renderSelect();
  showScreen('select');
}

boot();
