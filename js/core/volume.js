// How loud the player wants things (pause card). BGM starts at 25%, every other sound at 100%.
const KEY = 'je.volume';
const REV = 2; // a BGM size saved when the default was still 50% is forgotten once, so everybody starts at 25%
export const DEFAULT_VOLUME = { bgm: 25, env: 100 };
export const SPEECH_BGM = 0.03; // how loud the music may be while somebody speaks (3%)
const pct = (v, d) => (v !== null && v !== '' && Number.isFinite(+v) ? Math.max(0, Math.min(100, Math.round(+v))) : d);

function load() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private mode or broken value */ }
  return { bgm: pct(saved.rev === REV ? saved.bgm ?? null : null, DEFAULT_VOLUME.bgm), env: pct(saved.env ?? null, DEFAULT_VOLUME.env) };
}
const volume = load();
const listeners = new Set();

export const getVolume = kind => volume[kind];
export const onVolume = fn => { listeners.add(fn); };
export function setVolume(kind, value) {
  volume[kind] = pct(value, volume[kind]);
  try { localStorage.setItem(KEY, JSON.stringify({ ...volume, rev: REV })); } catch { /* private mode: lasts until the page closes */ }
  for (const fn of listeners) fn(kind, volume[kind]);
}

/**
 * BGM loudness, 0..1: exactly the chosen percentage. Only the first screen (start and job selection) plays at
 * full size at the default, and gets quieter when the player turns the BGM down below it.
 */
export const bgmGain = (place, v = volume.bgm) => (place === 'select' ? Math.min(1, v / DEFAULT_VOLUME.bgm) : v / 100);
/** What to multiply the music by while somebody speaks, so that 3% is left (or less, when it is quieter already). */
export const speechDuck = gain => (gain > SPEECH_BGM ? SPEECH_BGM / gain : 1);

// Every sound that is not music goes through one of these instead of straight to the speaker.
const buses = new Map();
export function envBus(ac) {
  if (!buses.has(ac)) {
    for (const old of buses.keys()) if (old.state === 'closed') buses.delete(old);
    const g = ac.createGain(); g.gain.value = volume.env / 100; g.connect(ac.destination); buses.set(ac, g);
  }
  return buses.get(ac);
}
onVolume((kind, v) => { if (kind === 'env') for (const [ac, g] of buses) if (ac.state !== 'closed') g.gain.setTargetAtTime(v / 100, ac.currentTime, 0.02); });
