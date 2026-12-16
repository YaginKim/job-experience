// Pre-computes the light of every job that uses the realistic view, on all CPU cores.
//   node tools/bake.js            full quality
//   node tools/bake.js --quick    rough, for trying things out
//   --only=cafe  just this job, even when its file is up to date     --force  every job again
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BakeRunner, planBake, assemble, layoutKey } from '../js/world/real/baker.js';
import { PROP_SIZES } from '../js/world/prop-sizes.js';
import { normalizeContent } from '../js/core/content.js';
import { isReal } from '../js/world/real/rooms.js';

if (!isMainThread) {
  const runner = new BakeRunner(workerData.place, PROP_SIZES, 1);
  parentPort.on('message', ({ i, job }) => { const out = runner.run(job); parentPort.postMessage({ i, out }, [out.buffer]); });
} else {
  const quick = process.argv.includes('--quick'); const root = new URL('../', import.meta.url); const dir = new URL('assets/baked/', root); mkdirSync(dir, { recursive: true });
  const content = normalizeContent(JSON.parse(readFileSync(new URL('content/content.json', root), 'utf8'))); const keep = [];
  const finer = Number(process.argv.find(a => a.startsWith('--spp='))?.slice(6)) || 900; const only = process.argv.find(a => a.startsWith('--only='))?.slice(7); const redo = process.argv.includes('--force'); const done0 = existsSync(new URL('index.json', dir)) ? JSON.parse(readFileSync(new URL('index.json', dir), 'utf8')) : [];
  for (const job of content.jobs.filter(j => isReal(j.place.look))) {
    const key = layoutKey(job.place); if (only ? job.id !== only : !redo && done0.includes(key)) { if (done0.includes(key)) keep.push(key); console.log(`${job.name}: 그대로 둬요`); continue; } const t0 = performance.now(); const plan = planBake(job.place, PROP_SIZES, quick ? 36 : finer, quick ? 128 : 2048);
    const tris = plan.room.flat.idx.length / 3 + plan.room.statics.idx.length / 3 + plan.room.props.reduce((a, p) => a + p.geo.idx.length / 3, 0);
    console.log(`${job.name}: 삼각형 ${tris}, 라이트맵 ${plan.page.width}×${plan.page.height}, 탐침 ${plan.grid.n}`);
    const results = new Array(plan.jobs.length); let next = 0; let done = 0; const n = Math.max(1, availableParallelism() - 2);
    await new Promise((resolve, reject) => {
      for (let w = 0; w < Math.min(n, plan.jobs.length); w++) {
        const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { place: job.place } });
        const give = () => { if (next < plan.jobs.length) { const i = next++; worker.postMessage({ i, job: plan.jobs[i] }); } else worker.terminate(); };
        worker.on('error', reject); worker.on('message', ({ i, out }) => { results[i] = out; done++; if (done === plan.jobs.length) resolve(); give(); }); give();
      }
    });
    const buf = assemble(plan, results, { blur: 3, key }); writeFileSync(new URL(`${key}.bin`, dir), Buffer.from(buf)); keep.push(key);
    console.log(`  → ${key}.bin ${(buf.byteLength / 1024).toFixed(0)} KB, ${((performance.now() - t0) / 1000).toFixed(1)}초 (스레드 ${n}개)`);
  }
  for (const f of readdirSync(dir)) if (f.endsWith('.bin') && !keep.includes(f.slice(0, -4))) rmSync(new URL(f, dir));
  writeFileSync(new URL('index.json', dir), `${JSON.stringify(keep)}\n`);
}
