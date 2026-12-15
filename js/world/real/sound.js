// Footsteps, the light switch and the faint hum of the lamps, all synthesised.
import { envBus } from '../../core/volume.js';

export function createSound() {
  let ac = null; let hum = null; let noise = null;
  const start = () => {
    if (ac) return ac.state !== 'closed';
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return false; }
    noise = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  };
  const burst = (freq, q, vol, len, type = 'bandpass', at = 0) => {
    const t = ac.currentTime + at; const s = ac.createBufferSource(); s.buffer = noise; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(envBus(ac)); s.start(t, Math.random() * 0.1, len + 0.02);
  };
  return {
    step(hard) { if (!start() || ac.state !== 'running') return; const k = 0.8 + Math.random() * 0.4; burst(120 * k, 0.8, 0.10 * hard, 0.09, 'lowpass'); burst(1500 * k, 0.7, 0.018 * hard, 0.06); burst(2600 * k, 0.9, 0.010 * hard, 0.07, 'bandpass', 0.05); },
    click(on) { if (!start()) return; ac.resume?.(); burst(2300, 2, 0.22, 0.03); burst(700, 1.2, 0.15, 0.04, 'bandpass', on ? 0.012 : 0.02); },
    hum(level) { if (!ac || ac.state !== 'running') return; if (!hum) { hum = ac.createGain(); hum.gain.value = 0; for (const [f, v] of [[120, 1], [240, 0.35], [360, 0.12]]) { const o = ac.createOscillator(); o.frequency.value = f; const g = ac.createGain(); g.gain.value = v; o.connect(g).connect(hum); o.start(); } hum.connect(envBus(ac)); } hum.gain.setTargetAtTime(level * 0.0035, ac.currentTime, 0.3); },
    dispose() { ac?.close?.(); ac = null; },
  };
}
