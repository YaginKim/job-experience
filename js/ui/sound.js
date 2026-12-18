// Sound sizes: the button on the first screens and the pause card show the same sliders.
import { getVolume, setVolume, isMuted, setMuted } from '../core/volume.js';
import { sfx } from '../handson/stage.js';
import { nowPlaying, onTrack } from './bgm.js';

const NAMES = { menu: ['첫 화면 음악'], bgm: ['업무 화면 음악'], env: ['환경음', '발소리·기계 소리·효과음'] };
let serial = 0;

/** "현재 재생중인 BGM🎵: 제목 - 만든 사람" */
export const trackLine = t => (t ? `현재 재생중인 BGM🎵: ${t.name}${t.by ? ` - ${t.by}` : ''}` : '');
const paintNow = () => { const s = trackLine(nowPlaying()); for (const p of document.querySelectorAll('.vol-now')) { p.textContent = s; p.hidden = !s; } };
onTrack(paintNow); // the line changes by itself when the next track begins

/** Fills box with a slider for each kind and the 모두 끄기 button. The number follows the finger. */
export function renderSound(box, kinds, title = '소리 크기') {
  const id = `vol${++serial}`; let played = 0;
  box.innerHTML = `<div class="vol-head"><h3>${title}</h3><button type="button" class="btn small vol-mute"></button></div><p class="vol-now"></p>${kinds.map(k => `<div class="vol" data-k="${k}"><label for="${id}-${k}">${NAMES[k][0]}${NAMES[k][1] ? ` <small>${NAMES[k][1]}</small>` : ''}</label><output for="${id}-${k}"></output><input type="range" id="${id}-${k}" min="0" max="100" step="1" /></div>`).join('')}`;
  const mute = box.querySelector('.vol-mute'); const rows = [...box.querySelectorAll('.vol')];
  const show = () => {
    const off = isMuted(); mute.textContent = off ? '🔊 소리 켜기' : '🔇 모두 끄기'; mute.classList.toggle('primary', off); box.classList.toggle('muted', off);
    for (const r of rows) { const v = getVolume(r.dataset.k); const i = r.querySelector('input'); i.value = v; i.style.setProperty('--v', `${v}%`); i.setAttribute('aria-valuetext', off ? '꺼짐' : `${v}%`); r.querySelector('output').textContent = off ? '꺼짐' : v ? `${v}%` : '0% (꺼짐)'; }
    paintSoundButton();
  };
  for (const r of rows) r.querySelector('input').addEventListener('input', (e) => {
    setVolume(r.dataset.k, e.target.value); show();
    if (r.dataset.k === 'env' && performance.now() - played > 160) { played = performance.now(); sfx.tap(); } // so the new size can be heard
  });
  mute.addEventListener('click', () => { setMuted(!isMuted()); show(); });
  show(); paintNow();
}

const $ = id => document.getElementById(id);
function paintSoundButton() { const b = $('btn-sound'); const off = isMuted() || !getVolume('menu'); b.textContent = off ? '🔇 소리' : '🔊 소리'; b.setAttribute('aria-label', off ? '소리 크기 바꾸기 (지금은 꺼짐)' : '소리 크기 바꾸기'); }

/** The button at the top of the start and the job selection screen, with its card underneath. */
export function setupSoundButton() {
  const b = $('btn-sound'); const card = $('sound-card'); paintSoundButton();
  const open = (v) => { card.classList.toggle('hidden', !v); b.setAttribute('aria-expanded', String(v)); if (v) renderSound(card, ['menu', 'bgm', 'env']); };
  b.addEventListener('click', () => open(card.classList.contains('hidden')));
  document.addEventListener('pointerdown', (e) => { if (!card.classList.contains('hidden') && !card.contains(e.target) && !b.contains(e.target)) open(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !card.classList.contains('hidden')) { open(false); b.focus(); } });
  return { close: () => open(false) };
}
