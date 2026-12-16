// "업무 그만하기" at the bottom right of every task. It asks once, because the work starts over next time.
export function quitButton(box, onQuit) {
  const el = document.createElement('div'); el.className = 'quit';
  el.innerHTML = `<div class="quit-ask hidden" role="alertdialog" aria-label="업무 그만하기"><p><b>이 업무를 그만할까요?</b>다시 하면 처음부터 시작해요</p>
      <div class="row"><button type="button" class="btn primary" data-a="stay">계속하기</button><button type="button" class="btn" data-a="go">그만하기</button></div></div>
    <button type="button" class="quit-btn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>업무 그만하기</button>`;
  const ask = el.querySelector('.quit-ask'); const btn = el.querySelector('.quit-btn'); let left = false;
  const show = (v) => { ask.classList.toggle('hidden', !v); if (v) ask.querySelector('[data-a=stay]').focus(); else document.activeElement?.blur?.(); };
  btn.addEventListener('click', () => show(ask.classList.contains('hidden')));
  ask.addEventListener('click', (e) => { const a = e.target.closest('button')?.dataset.a; if (a === 'stay') show(false); if (a === 'go' && !left) { left = true; onQuit(); } });
  el.addEventListener('keydown', (e) => { if (e.code === 'Escape') show(false); if (['Space', 'Enter', 'KeyE', 'Escape'].includes(e.code)) e.stopPropagation(); });
  box.appendChild(el); return el;
}
