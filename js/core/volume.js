// How loud the player wants things (sound button on the first screens, pause card). The music of the first
// screens (menu) starts at 100%, the music in a workplace (bgm) at 25%, every other sound (env) at 100%.
const KEY = 'je.volume';
const REV = 2; // a BGM size saved when the default was still 50% is forgotten once, so everybody starts at 25%
export const DEFAULT_VOLUME = { menu: 100, bgm: 25, env: 100 };
export const SPEECH_BGM = 0.03; // how loud the music may be while somebody speaks (3%)
const pct = (v, d) => (v !== null && v !== '' && Number.isFinite(+v) ? Math.max(0, Math.min(100, Math.round(+v))) : d);

function load() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private mode or broken value */ }
  const bgm = pct(saved.rev === REV ? saved.bgm ?? null : null, DEFAULT_VOLUME.bgm);
  const before = Math.min(100, (bgm / DEFAULT_VOLUME.bgm) * 100); // what the first screens played at before they had their own size
  return { menu: pct(saved.menu ?? null, Math.round(before)), bgm, env: pct(saved.env ?? null, DEFAULT_VOLUME.env), muted: saved.muted === true };
}
const { muted: savedMute, ...volume } = load();
let muted = savedMute;
const listeners = new Set();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...volume, muted, rev: REV })); } catch { /* private mode: lasts until the page closes */ } };
const heard = kind => (muted ? 0 : volume[kind]); // what is played now

export const getVolume = kind => volume[kind];
export const onVolume = fn => { listeners.add(fn); };
export function setVolume(kind, value) {
  volume[kind] = pct(value, volume[kind]);
  if (muted && volume[kind]) setMuted(false); // moving a slider up means wanting to hear it
  save(); for (const fn of listeners) fn(kind, heard(kind));
}

/** Everything off at once (music, sounds and recorded lines), keeping the chosen sizes for later. */
export const isMuted = () => muted;
export function setMuted(v) { muted = !!v; save(); for (const kind of Object.keys(volume)) for (const fn of listeners) fn(kind, heard(kind)); }

/**
 * BGM loudness, 0..1: exactly the chosen percentage. The first screens (start and job selection) have their own size.
 */
export const bgmGain = (place, v = heard(place === 'select' ? 'menu' : 'bgm')) => v / 100;
/** What to multiply the music by while somebody speaks, so that 3% is left (or less, when it is quieter already). */
export const speechDuck = gain => (gain > SPEECH_BGM ? SPEECH_BGM / gain : 1);

// Every sound that is not music goes through one of these instead of straight to the speaker.
const buses = new Map();
export function envBus(ac) {
  if (!buses.has(ac)) {
    for (const old of buses.keys()) if (old.state === 'closed') buses.delete(old);
    const g = ac.createGain(); g.gain.value = heard('env') / 100; g.connect(ac.destination); buses.set(ac, g);
  }
  return buses.get(ac);
}
onVolume((kind, v) => { if (kind === 'env') for (const [ac, g] of buses) if (ac.state !== 'closed') g.gain.setTargetAtTime(v / 100, ac.currentTime, 0.02); });
