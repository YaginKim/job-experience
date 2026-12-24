// Full screen: the button on the start screen and on the pause card. On phones and tablets the picture is also turned
// sideways, because everything is about twice as big that way. iPhones may not offer it to web pages: then a card says
// how to put the page on the home screen, from where it opens without the browser bars.
const doc = () => document;
export const isFull = () => !!(doc().fullscreenElement || doc().webkitFullscreenElement);
export const isInstalled = () => ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode: ${m})`).matches && !isFull()) || navigator.standalone === true;
export const canFull = () => { const e = doc().documentElement; return !!((e.requestFullscreen && doc().fullscreenEnabled !== false) || (e.webkitRequestFullscreen && doc().webkitFullscreenEnabled)); };
const touch = () => matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

async function enter() {
  const e = doc().documentElement;
  const asked = Promise.resolve(e.requestFullscreen ? e.requestFullscreen({ navigationUI: 'hide' }) : e.webkitRequestFullscreen());
  await Promise.race([asked, new Promise(res => setTimeout(res, 1500))]); // browsers inside other apps may never answer
  if (!isFull()) await new Promise(res => setTimeout(res, 300)); if (!isFull()) throw new Error('no full screen');
  if (touch()) try { await screen.orientation.lock('landscape'); } catch { /* the person turns the device by hand */ }
}
async function leave() { try { screen.orientation?.unlock?.(); } catch { /* nothing to undo */ } await (doc().exitFullscreen?.() ?? doc().webkitExitFullscreen?.()); }

function help() {
  let box = doc().getElementById('full-help');
  if (!box) {
    box = doc().createElement('div'); box.id = 'full-help'; box.className = 'overlay';
    box.innerHTML = `<div class="card narrow" role="dialog" aria-labelledby="full-help-t"><h2 id="full-help-t">큰 화면으로 하는 방법</h2><ol class="full-steps">${isApple()
      ? '<li>사파리 아래쪽(아이패드는 위쪽)의 <b>공유 버튼</b>을 눌러요.</li><li><b>홈 화면에 추가</b>를 눌러요.</li><li>홈 화면에 생긴 그림을 눌러 열어요.</li>'
      : '<li>이 주소를 <b>크롬</b>이나 <b>삼성 인터넷</b>에서 열어요.</li><li><b>전체화면</b> 버튼을 다시 눌러요.</li>'}<li>기기를 <b>가로로</b> 눕히면 글자가 더 커요.</li></ol><button type="button" class="btn primary">알겠어요</button></div>`;
    box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('button')) box.classList.add('hidden'); }); doc().body.appendChild(box);
  }
  box.classList.remove('hidden'); box.querySelector('button').focus();
}

/** Makes every [data-full] button work, also those added later (a task has one of its own). */
export function setupFullscreen() {
  const paint = () => { const on = isFull(); for (const b of doc().querySelectorAll('[data-full]')) { b.textContent = on ? '✕ 전체화면 끝내기' : b.dataset.full; b.hidden = !on && isInstalled(); } };
  doc().addEventListener('click', async (e) => { if (!e.target.closest?.('[data-full]')) return; try { if (isFull()) await leave(); else if (canFull()) await enter(); else help(); } catch { help(); } paint(); });
  for (const t of ['fullscreenchange', 'webkitfullscreenchange']) doc().addEventListener(t, () => { if (isFull()) doc().getElementById('full-help')?.classList.add('hidden'); paint(); });
  paint();
}
