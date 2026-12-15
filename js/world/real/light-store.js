// Finds the baked light for a room: a ready-made file when the layout matches,
// the browser's own cache next, and otherwise a fresh bake in background workers.
import { layoutKey, planBake, assemble, readBake } from './baker.js';
import { PROP_SIZES } from '../prop-sizes.js';

const BASE = new URL('../../../assets/baked/', import.meta.url);

function cache(mode, key, value) {
  return new Promise((resolve) => {
    const open = indexedDB.open('jobx-light', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('bake');
    open.onerror = () => resolve(null);
    open.onsuccess = () => {
      const st = open.result.transaction('bake', mode === 'get' ? 'readonly' : 'readwrite').objectStore('bake');
      if (mode === 'put') st.clear(); // only the latest layout is worth keeping
      const q = mode === 'get' ? st.get(key) : st.put(value, key);
      q.onsuccess = () => { resolve(q.result ?? null); open.result.close(); }; q.onerror = () => resolve(null);
    };
  }).catch(() => null);
}

/** Runs one bake over several workers. Returns null when stopped. */
function bakeHere(place, spp, probeSpp, blur, key, stop) {
  const plan = planBake(place, PROP_SIZES, spp, probeSpp); const n = Math.max(1, Math.min(6, (navigator.hardwareConcurrency || 4) - 1));
  return new Promise((resolve, reject) => {
    const results = new Array(plan.jobs.length); let next = 0; let done = 0; const ws = []; const end = (v) => { ws.forEach(w => w.terminate()); resolve(v); };
    for (let k = 0; k < n; k++) {
      const w = new Worker(new URL('./bake-worker.js', import.meta.url), { type: 'module' }); ws.push(w);
      const give = () => { if (stop.now) end(null); else if (next < plan.jobs.length) { const i = next++; w.postMessage({ i, job: plan.jobs[i] }); } };
      w.onerror = (e) => { ws.forEach(q => q.terminate()); reject(new Error(e.message || 'bake worker')); };
      w.onmessage = ({ data }) => { if (data.ready) return give(); results[data.i] = data.out; done++; if (done === plan.jobs.length) end(assemble(plan, results, { blur, key })); else give(); };
      w.postMessage({ init: { place, sizes: PROP_SIZES, seed: 1 } });
    }
  });
}

/** Calls onLight(bake, stage) once or more, each time with something better. */
export async function loadLight(place, onLight, stop) {
  const key = layoutKey(place);
  try {
    const keys = await (await fetch(new URL('index.json', BASE))).json();
    if (keys.includes(key)) { const r = await fetch(new URL(`${key}.bin`, BASE)); if (r.ok) { onLight(readBake(await r.arrayBuffer()), 'file'); return; } }
  } catch (e) { console.warn('준비된 빛 파일을 읽지 못했어요', e); }
  const saved = await cache('get', key); if (stop.now) return;
  if (saved) { onLight(readBake(saved), 'cache'); return; }
  for (const [spp, probes, blur, stage] of [[9, 48, 3, 'rough'], [100, 384, 2, 'fine']]) {
    const buf = await bakeHere(place, spp, probes, blur, key, stop); if (!buf || stop.now) return;
    onLight(readBake(buf), stage); if (stage === 'fine') await cache('put', key, buf);
  }
}
