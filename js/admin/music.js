// Admin "음원 · BGM" page: every music file, where each one plays, and a player to listen to them.
import { BGM_SCREENS, bgmTracks } from '../core/content.js';
import { audioSrc, makeAudio } from '../ui/dialogue.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clock = s => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '–:––');

/** Every place that can have music, with the (live) list of track ids it plays. */
export const MUSIC_PLACES = content => [
  { id: 'select', name: `🏠 ${BGM_SCREENS.select}`, list: content.music.select, of: 'select' },
  ...content.jobs.map(j => ({ id: `job:${j.id}`, name: `${j.emoji} ${j.name}`, list: j.bgm, of: j })),
  { id: 'report', name: `📋 ${BGM_SCREENS.report}`, list: content.music.report, of: 'report' },
];

// ------------------------------------------------------------ listening
let now = null; // { id, audio, turn }
let turn = 0;
export function stopTrack() { turn += 1; if (now) { const { audio } = now; now = null; audio.pause(); audio.removeAttribute('src'); } }
export const seekTrack = s => { if (now) now.audio.currentTime = s; };

/** Play this track, or stop it when it is the one playing. */
export async function playTrack(track, root) {
  const same = now?.id === track.id; stopTrack(); paint(root());
  if (same) return;
  const mine = turn; const audio = await makeAudio(audioSrc(track.file)); if (mine !== turn) return;
  now = { id: track.id, audio }; audio.loop = true;
  for (const e of ['timeupdate', 'loadedmetadata']) audio.addEventListener(e, () => { if (now?.audio === audio) paint(root()); });
  paint(root());
  try { await audio.play(); } catch (e) { if (now?.audio !== audio) return; stopTrack(); paint(root()); throw e; }
}

function paint(root) {
  root.querySelectorAll('[data-track]').forEach(card => {
    const on = now?.id === card.dataset.track; const btn = card.querySelector('[data-act="music-play"]'); const box = card.querySelector('.mu-now');
    btn.textContent = on ? '⏹ 멈추기' : '▶ 듣기'; btn.classList.toggle('primary', on); box.hidden = !on; box.style.display = on ? '' : 'none';
    if (!on) { box.replaceChildren(); return; }
    if (!box.firstChild) box.innerHTML = '<input type="range" class="mu-seek" id="mu-seek" min="0" step="0.1" aria-label="재생 위치" /><span></span>';
    const { currentTime: t, duration: d } = now.audio; const seek = box.firstChild; if (Number.isFinite(d)) seek.max = d; seek.value = t;
    seek.style.setProperty('--v', `${d ? (t / d) * 100 : 0}%`); box.lastChild.textContent = `${clock(t)} / ${clock(d)}`;
  });
}

// ------------------------------------------------------------ page
export function renderMusic(content) {
  const places = MUSIC_PLACES(content); const { tracks } = content.music;
  queueMicrotask(() => { const r = document.getElementById('screen-admin'); if (now && !tracks.some(t => t.id === now.id)) stopTrack(); paint(r); });
  return `<div class="panel"><h3>화면마다 나오는 BGM</h3>
    <p class="hint">여러 곡을 고르면 고른 순서대로 이어서 나오고, 끝까지 가면 처음부터 다시 나와요. 한 곡만 고르면 그 곡이 계속 반복돼요.</p>
    <dl class="mu-places">${places.map(p => { const list = bgmTracks(content, p.of); return `<div><dt>${esc(p.name)}</dt><dd>${list.length ? list.map(t => esc(t.name)).join(' → ') : '<span class="none">음악 없음</span>'}</dd></div>`; }).join('')}</dl></div>
  <div class="panel"><h3>음원 (${tracks.length}개)</h3>
    <p class="hint">[쓸 곳]을 누르면 켜지고, 다시 누르면 꺼져요. 한 곡을 여러 곳에 쓸 수 있어요. 바꾼 뒤 [저장하기]를 눌러야 학생 화면에 반영돼요.</p>
    ${tracks.map((t, i) => `<div class="item" data-track="${esc(t.id)}">
      <div class="mu-head">
        <button class="btn small" data-act="music-play" data-i="${i}">▶ 듣기</button>
        <label class="field">음원 이름<input data-root data-path="music.tracks.${i}.name" value="${esc(t.name)}" /></label>
        <label class="field">만든 사람<input data-root data-path="music.tracks.${i}.by" value="${esc(t.by)}" /></label>
        <button class="btn small danger" data-act="music-del" data-i="${i}">목록에서 빼기</button>
      </div>
      <div class="mu-now" style="display:none"></div>
      <div class="mu-use"><span>쓸 곳</span>${places.map(p => { const on = p.list.includes(t.id); return `<button data-act="music-use" data-i="${i}" data-place="${esc(p.id)}" class="${on ? 'on' : ''}" aria-pressed="${on}">${on ? '✓ ' : ''}${esc(p.name)}</button>`; }).join('')}</div>
      ${t.file.startsWith('pending:') ? '<p class="hint" style="margin:10px 0 0">🆕 새 음원 (저장 전)</p>' : ''}
    </div>`).join('') || '<p class="hint">아직 음원이 없어요.</p>'}
    <label class="btn">📁 음원 추가<input type="file" accept="audio/*" multiple data-act-change="music-add" hidden /></label>
    <p class="hint" style="margin:10px 0 0">20MB보다 작은 파일(mp3, m4a, wav 등)을 여러 개 한꺼번에 고를 수 있어요. 학생들이 여는 주소는 누구나 볼 수 있으니, 써도 된다고 허락받은 음악만 올려 주세요.</p></div>`;
}
