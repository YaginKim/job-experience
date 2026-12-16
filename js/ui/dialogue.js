// Shows dialogue lines one by one. Plays a line's recording when it has one; otherwise text only.
import { isMuted } from '../core/volume.js';
import { duckBgm } from './bgm.js';

const box = () => document.getElementById('dialogue');
const SINK_KEY = 'je.sinkId';

export const getSinkId = () => localStorage.getItem(SINK_KEY) || '';
export const setSinkId = id => (id ? localStorage.setItem(SINK_KEY, id) : localStorage.removeItem(SINK_KEY));

// recordings on this device the admin preview can play before GitHub Pages has them:
// pending key or saved path -> objectURL
export const pendingAudio = new Map();

export function audioSrc(path) {
  if (!path) return '';
  if (path.startsWith('pending:')) return pendingAudio.get(path.slice(8)) || '';
  return pendingAudio.get(path) || path;
}

export async function makeAudio(src, sinkId = getSinkId()) {
  const a = new Audio(src); a.muted = isMuted();
  if (sinkId && typeof a.setSinkId === 'function') {
    try { await a.setSinkId(sinkId); } catch { /* device gone: default speaker */ }
  }
  return a;
}

let current = null; let voiceTurn = 0;
export function stopDialogueAudio() { voiceTurn += 1; if (current) { current.pause(); current = null; } }

function typeText(el, text) {
  let i = 0; let timer = null;
  el.textContent = '';
  return {
    done: false,
    start(onDone) {
      timer = setInterval(() => {
        i += 1; el.textContent = text.slice(0, i);
        if (i >= text.length) { clearInterval(timer); this.done = true; onDone?.(); }
      }, 28);
    },
    finish() { clearInterval(timer); el.textContent = text; this.done = true; },
  };
}

function showLine(line) {
  return new Promise(resolve => {
    const el = box();
    el.classList.remove('hidden');
    document.getElementById('dlg-speaker').textContent = line.speaker || '';
    const typer = typeText(document.getElementById('dlg-text'), line.text || '');
    typer.start();

    stopDialogueAudio();
    const src = audioSrc(line.audio);
    const turn = voiceTurn;
    if (src) makeAudio(src).then(a => { if (turn !== voiceTurn) return; current = a; a.play().catch(() => {}); });

    const advance = () => {
      if (!typer.done) { typer.finish(); return; }
      cleanup(); stopDialogueAudio(); resolve();
    };
    const onKey = e => {
      if (e.repeat) return;
      if (['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); advance(); }
    };
    const onClick = e => { e.stopPropagation(); advance(); };
    let armed = 0;
    function cleanup() { clearTimeout(armed); window.removeEventListener('keydown', onKey, true); el.removeEventListener('click', onClick); active = null; }
    armed = setTimeout(() => { window.addEventListener('keydown', onKey, true); el.addEventListener('click', onClick); }, 150);
    active = () => { typer.finish(); cleanup(); resolve(); };
  });
}

let active = null;
let generation = 0;
// stop whatever is showing (e.g. the player quit mid-conversation)
export function cancelDialogue() {
  generation += 1;
  stopDialogueAudio(); duckBgm(false);
  if (active) active();
  box().classList.add('hidden');
}

// lines: array of dialogue objects or ids (resolved against job.dialogue)
export async function playLines(job, refs) {
  const gen = generation;
  const lines = (refs || []).map(r => (typeof r === 'string' ? job.dialogue.find(d => d.id === r) : r)).filter(Boolean);
  if (lines.length) duckBgm(true);
  for (const line of lines) {
    await showLine(line);
    if (gen !== generation) return;
  }
  duckBgm(false);
  box().classList.add('hidden');
}
