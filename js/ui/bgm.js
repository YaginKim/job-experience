// Background music. Each screen has a list of tracks that plays round and round; the end of one track
// melts into the start of the next (or of itself), so the loop has no gap.
//
// The loudness goes through Web Audio because iPads ignore <audio>.volume, and two fixed <audio> elements
// are reused because iPads only let an element play by itself after a touch has started it once.
import { getVolume, onVolume, bgmGain, speechDuck } from '../core/volume.js';

const LOOP_FADE = 1.8;   // seconds two tracks overlap
const SCENE_FADE = 0.9;  // seconds when the screen changes
const PRELOAD = 20;      // seconds before the end to start loading the next track
const SILENCE = 'data:audio/wav;base64,UklGRiUAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQEAAACA';

let ac = null; let volumeNode = null; let duckNode = null;
let decks = []; let active = null;
let scene = { key: '', place: 'select', list: [], errors: 0 };
let unlocked = false;
let talking = false; let duckTimer = 0;
const watchers = new Set(); const changed = () => { for (const fn of watchers) fn(); };

/** The track being played now ({ id, name, by }), or null. fn of onTrack is called whenever another one starts. */
export const nowPlaying = () => active?.track || null;
export const onTrack = fn => { watchers.add(fn); };

function ramp(param, to, seconds) {
  const t = ac.currentTime; param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(to, t + Math.max(0.01, seconds));
}

function open() {
  if (ac) return true;
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return false; }
  volumeNode = ac.createGain(); duckNode = ac.createGain();
  volumeNode.gain.value = bgmGain(scene.place); volumeNode.connect(duckNode).connect(ac.destination);
  decks = [0, 1].map(() => {
    const el = new Audio(); el.preload = 'auto'; el.setAttribute('playsinline', '');
    const gain = ac.createGain(); gain.gain.value = 0; ac.createMediaElementSource(el).connect(gain).connect(volumeNode);
    const d = { el, gain, track: null, handed: false, stopTimer: 0 };
    el.addEventListener('timeupdate', () => watch(d));
    el.addEventListener('ended', () => { if (d === active && !d.handed) { d.handed = true; next(0.05); } });
    el.addEventListener('playing', () => { if (d === active) scene.errors = 0; });
    el.addEventListener('error', () => { if (d !== active || !d.track) return; scene.errors += 1; if (scene.errors < scene.list.length) next(0.05); });
    return d;
  });
  return true;
}

const following = d => scene.list[(scene.list.indexOf(d.track) + 1) % scene.list.length];
const other = d => decks[d === decks[0] ? 1 : 0];

function watch(d) {
  if (d !== active || d.handed || !Number.isFinite(d.el.duration)) return;
  const left = d.el.duration - d.el.currentTime;
  if (left < PRELOAD) { const o = other(d); const t = following(d); if (t && !o.stopTimer && o.track !== t) { o.track = t; o.el.src = t.src; o.el.load(); } }
  if (left < LOOP_FADE) { d.handed = true; next(LOOP_FADE); }
}

function next(fade) { const t = active && following(active); if (t) start(t, fade); }

function start(track, fade) {
  const old = active; const d = old ? other(old) : decks[0];
  clearTimeout(d.stopTimer); d.stopTimer = 0;
  if (d.track !== track || d.el.error) { d.track = track; d.el.src = track.src; } else d.el.currentTime = 0;
  d.handed = false; active = d; changed();
  ramp(d.gain.gain, 1, fade); run(d);
  if (old) stop(old, fade);
}

function stop(d, fade) {
  ramp(d.gain.gain, 0, fade); clearTimeout(d.stopTimer);
  d.stopTimer = setTimeout(() => { d.stopTimer = 0; if (d !== active) { d.el.pause(); d.track = null; } }, fade * 1000 + 60);
}

const run = d => { if (!document.hidden) d.el.play().catch(() => { /* waits for the first touch: see unlock */ }); };

/** place: 'select' | 'report' | 'job' | '' (silence). key tells two workplaces apart. tracks: [{ id, src, name, by }] */
export function playBgm(place, tracks = [], key = place) {
  const sig = tracks.length ? `${key}|${tracks.map(t => t.src).join('|')}` : '';
  if (sig === scene.key) { scene.list.forEach((t, i) => Object.assign(t, tracks[i])); changed(); return; } // the same music goes on (its name may have been edited)
  scene = { key: sig, place: place || scene.place, list: tracks, errors: 0 };
  if (!open()) return;
  if (!tracks.length) { if (active) { const d = active; active = null; stop(d, SCENE_FADE); changed(); } return; }
  ramp(volumeNode.gain, bgmGain(scene.place), SCENE_FADE);
  start(tracks[0], active ? SCENE_FADE : 0.4);
}

/** The music steps back to 1% while a line is on the screen (with or without a recording), and comes back afterwards. */
export function duckBgm(on) {
  talking = on; clearTimeout(duckTimer); if (!ac) return;
  if (on) ramp(duckNode.gain, speechDuck(bgmGain(scene.place)), 0.2); else duckTimer = setTimeout(() => ramp(duckNode.gain, 1, 0.6), 250); // the next line may follow at once
}

onVolume(kind => { if (kind === 'env' || !ac) return; ramp(volumeNode.gain, bgmGain(scene.place), 0.05); if (talking) duckBgm(true); });

// Browsers keep a page silent until the first click, touch or key. Start both players inside that moment.
function unlock() {
  if (!ac) return;
  if (ac.state !== 'running') ac.resume().catch(() => {});
  if (!unlocked && (!navigator.userActivation || navigator.userActivation.isActive)) {
    unlocked = true;
    for (const d of decks) if (d !== active && !d.track) { d.el.src = SILENCE; d.el.play().then(() => { if (d !== active) d.el.pause(); }).catch(() => {}); }
  }
  if (active?.el.paused && !active.el.ended) run(active);
}
if (typeof document !== 'undefined') {
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(e, unlock, { capture: true, passive: true });
  // another tab or the home screen: stop the music, and carry on where it was when the page comes back
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) decks.forEach(d => d.el.pause()); else if (active) { ac.resume().catch(() => {}); run(active); }
  });
}

/** For checking from the console or a test page. */
export const bgmState = () => ({ key: scene.key, context: ac?.state, volume: volumeNode?.gain.value, duck: duckNode?.gain.value, set: getVolume('bgm'),
  decks: decks.map(d => ({ on: d === active, id: d.track?.id, t: d.el.currentTime, len: d.el.duration, paused: d.el.paused, gain: d.gain.gain.value })), seek: s => { if (active) active.el.currentTime = s; } });
