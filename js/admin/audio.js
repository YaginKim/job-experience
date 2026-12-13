// Microphone / speaker selection and recording for the admin.
import { getSinkId, setSinkId, makeAudio } from '../ui/dialogue.js';

const MIC_KEY = 'je.micId';
export const getMicId = () => localStorage.getItem(MIC_KEY) || '';
export const setMicId = id => (id ? localStorage.setItem(MIC_KEY, id) : localStorage.removeItem(MIC_KEY));
export { getSinkId, setSinkId };

export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
export const canPickSpeaker = () => typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype;

let permissionAsked = false;
// Device names are only visible after the user allows the microphone once.
export async function listDevices({ askPermission = false } = {}) {
  if (!navigator.mediaDevices?.enumerateDevices) return { mics: [], speakers: [] };
  if (askPermission && !permissionAsked) {
    permissionAsked = true;
    try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach(t => t.stop()); } catch { /* denied */ }
  }
  const all = await navigator.mediaDevices.enumerateDevices();
  const name = (d, i, kind) => d.label || `${kind} ${i + 1}`;
  const mics = all.filter(d => d.kind === 'audioinput').map((d, i) => ({ id: d.deviceId, name: name(d, i, '마이크') }));
  const speakers = all.filter(d => d.kind === 'audiooutput').map((d, i) => ({ id: d.deviceId, name: name(d, i, '스피커') }));
  return { mics, speakers, labelled: all.some(d => d.label) };
}

function pickMime() {
  const prefs = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  return prefs.find(t => MediaRecorder.isTypeSupported?.(t)) || '';
}

// Returns { stop(): Promise<Blob>, cancel(), level(): 0..1 }
export async function startRecording(deviceId = getMicId()) {
  const constraints = { audio: { echoCancellation: true, noiseSuppression: true, ...(deviceId ? { deviceId: { exact: deviceId } } : {}) } };
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia(constraints); } catch (e) {
    if (deviceId && e.name === 'OverconstrainedError') stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    else throw e;
  }
  const mime = pickMime();
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks = [];
  rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  rec.start(250);

  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const analyser = ctx.createAnalyser(); analyser.fftSize = 512;
  ctx.createMediaStreamSource(stream).connect(analyser);
  const buf = new Uint8Array(analyser.fftSize);

  const end = () => { stream.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); };
  return {
    level() {
      analyser.getByteTimeDomainData(buf);
      let peak = 0; for (const v of buf) peak = Math.max(peak, Math.abs(v - 128));
      return Math.min(1, peak / 100);
    },
    stop() {
      return new Promise(resolve => {
        rec.onstop = () => { end(); resolve(new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' })); };
        rec.stop();
      });
    },
    cancel() { try { rec.stop(); } catch { /* already stopped */ } end(); },
  };
}

let previewing = null;
export async function preview(src) {
  stopPreview();
  if (!src) return null;
  const a = await makeAudio(src, getSinkId());
  previewing = a;
  await a.play();
  return a;
}
export function stopPreview() { if (previewing) { previewing.pause(); previewing = null; } }

export async function testSpeaker() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const sink = getSinkId();
  if (sink && typeof ctx.setSinkId === 'function') { try { await ctx.setSinkId(sink); } catch { /* default */ } }
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.frequency.value = 660; g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.65);
  setTimeout(() => ctx.close(), 900);
}
