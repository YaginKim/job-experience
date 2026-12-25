// Task mini-games. runTask(task) resolves with { quality } in 0..1, or { quit: true } when the student stops halfway.
import { TASK_TYPES } from '../core/content.js';
import { quitButton } from './quit.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  // never present the steps already in order
  if (a.length > 1 && a.every((v, i) => v === arr[i])) [a[0], a[1]] = [a[1], a[0]];
  return a;
}

function head(task) {
  return `<div class="task-head"><span class="tag">${esc(TASK_TYPES[task.type])}</span><span class="tag" style="background:#f4f1ea;color:#4a5468">⏱ ${task.minutes}분 소요</span></div>
    <h2>${esc(task.name)}</h2>${task.desc ? `<p class="task-desc">${esc(task.desc)}</p>` : '<div style="height:10px"></div>'}`;
}

function holdGame(task, card, resolve) {
  const secs = Math.max(0.5, Number(task.hold.seconds) || 2.5);
  card.innerHTML = `${head(task)}
    <button class="hold-btn" id="hold">${esc(task.hold.text || '작업 중...')}<br><small style="font-weight:500;opacity:.85">누르고 있으세요 (E·Space 길게)</small></button>
    <div class="bar"><i id="hold-bar"></i></div>`;
  const btn = card.querySelector('#hold'); const bar = card.querySelector('#hold-bar');
  let progress = 0; let holding = false; let last = 0; let raf = 0; let finished = false;
  const loop = t => {
    const dt = last ? (t - last) / 1000 : 0; last = t;
    if (holding) progress = Math.min(1, progress + dt / secs);
    bar.style.width = `${progress * 100}%`;
    if (progress >= 1 && !finished) { finished = true; cleanup(); setTimeout(() => resolve({ quality: 1 }), 250); return; }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  const on = e => { e.preventDefault(); holding = true; btn.classList.add('holding'); };
  const off = () => { holding = false; btn.classList.remove('holding'); };
  const kd = e => { if (['KeyE', 'Space'].includes(e.code)) { e.preventDefault(); holding = true; btn.classList.add('holding'); } };
  const ku = e => { if (['KeyE', 'Space'].includes(e.code)) off(); };
  btn.addEventListener('pointerdown', on); btn.addEventListener('pointerup', off); btn.addEventListener('pointerleave', off); btn.addEventListener('pointercancel', off);
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  function cleanup() { finished = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); }
  return cleanup;
}

/** Nobody has pressed anything for a while (15 s): the button that is right just now lights up. right() gives it, or null when it is over. */
function helpLater(card, right) {
  let since = performance.now(); card.addEventListener('click', () => { since = performance.now(); card.querySelectorAll('.help').forEach(b => b.classList.remove('help')); }, true);
  const timer = setInterval(() => { if (!card.isConnected || !right()?.isConnected) { clearInterval(timer); return; } if (performance.now() - since > 15000) right().classList.add('help'); }, 500);
}
function choiceGame(task, card, resolve) {
  const opts = shuffle(task.choice.options.map((o, i) => ({ ...o, i })));
  card.innerHTML = `${head(task)}
    <p style="font-size:17px;font-weight:600;line-height:1.55;margin:0 0 12px">${esc(task.choice.question)}</p>
    <div class="options">${opts.map((o, k) => `<button class="option" data-k="${k}">${esc(o.text)}</button>`).join('')}</div>
    <div id="fb"></div>`;
  const buttons = [...card.querySelectorAll('.option')]; helpLater(card, () => { const b = buttons.find((x, k) => opts[k].correct); return b?.disabled ? null : b; });
  buttons.forEach(b => b.addEventListener('click', () => {
    const o = opts[+b.dataset.k];
    buttons.forEach(x => { x.disabled = true; if (opts[+x.dataset.k].correct) x.classList.add('right'); });
    if (!o.correct) b.classList.add('wrong');
    const right = opts.find(x => x.correct);
    const quality = o.correct ? 1 : 0.4;
    card.querySelector('#fb').innerHTML = `<div class="feedback"><b>${o.correct ? '✅ 좋은 판단이에요!' : '🤔 이런 방법도 생각해 보세요'}</b>${esc(o.feedback || (o.correct ? '' : right?.feedback || ''))}</div>
      <div class="task-foot"><span>${o.correct ? '업무 점수 10점' : '업무 점수 4점'}</span><button class="btn primary" id="ok">확인</button></div>`;
    card.querySelector('#ok').addEventListener('click', () => resolve({ quality }));
    card.querySelector('#ok').focus();
  }));
}

function sequenceGame(task, card, resolve) {
  const steps = task.sequence.steps;
  const pool = shuffle(steps.map((s, i) => ({ s, i })));
  let next = 0; let mistakes = 0;
  card.innerHTML = `${head(task)}
    <p style="font-weight:600;margin:0 0 12px;line-height:1.5">${esc(task.sequence.prompt || '올바른 순서대로 눌러 보세요.')}</p>
    <div class="seq-pool">${pool.map((p, k) => `<button data-k="${k}">${esc(p.s)}</button>`).join('')}</div>
    <ol class="seq-list" id="seq-list"></ol>
    <div class="task-foot"><span id="seq-info">실수 0번</span><span></span></div>`;
  helpLater(card, () => [...card.querySelectorAll('.seq-pool button')].find(b => steps[pool[+b.dataset.k].i] === steps[next]));
  const list = card.querySelector('#seq-list'); const info = card.querySelector('#seq-info');
  card.querySelectorAll('.seq-pool button').forEach(b => b.addEventListener('click', () => {
    const p = pool[+b.dataset.k];
    if (steps[p.i] === steps[next] ) {
      b.remove();
      const li = document.createElement('li'); li.textContent = p.s; list.appendChild(li);
      next += 1;
      if (next >= steps.length) {
        const quality = Math.max(0.4, 1 - mistakes * 0.2);
        card.querySelector('.task-foot').innerHTML = `<span>${mistakes === 0 ? '✅ 한 번에 성공!' : `실수 ${mistakes}번`} · 업무 점수 ${Math.round(quality * 10)}점</span><button class="btn primary" id="ok">확인</button>`;
        card.querySelector('#ok').addEventListener('click', () => resolve({ quality }));
        card.querySelector('#ok').focus();
      }
    } else {
      mistakes += 1; info.textContent = `실수 ${mistakes}번 — 다음 단계를 다시 생각해 보세요`;
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
    }
  }));
}

export async function runTask(task, world = null) {
  if (task.type === 'handson') {
    const { hasKit, runHandson } = await import('../handson/stage.js');
    if (hasKit(task.handson.kit)) return runHandson(task, world);
  }
  const modal = document.getElementById('task-modal');
  const card = document.getElementById('task-card');
  modal.classList.remove('hidden');
  return new Promise(resolve => {
    let stop = null; let over = false;
    const done = r => { if (over) return; over = true; modal.classList.add('hidden'); card.innerHTML = ''; quit.remove(); resolve(r); };
    const quit = quitButton(modal, () => { stop?.(); done({ quit: true }); });
    if (task.type === 'choice' && task.choice.options.length) choiceGame(task, card, done);
    else if (task.type === 'sequence' && task.sequence.steps.length > 1) sequenceGame(task, card, done);
    else stop = holdGame(task, card, done);
  });
}
