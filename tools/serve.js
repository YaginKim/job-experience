// Tiny static server for local testing: node tools/serve.js [port]
import { createServer } from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const port = Number(process.argv[2]) || 5173;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webm': 'audio/webm', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary' };

createServer(async (req, res) => {
  try {
    let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
    let file = join(root, path);
    if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
    if ((await stat(file).catch(() => null))?.isDirectory()) {
      const idx = join(file, 'index.html');
      if (!(await stat(idx).catch(() => null))) { const names = await readdir(file); res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(names.join('\n')); return; }
      file = idx;
    }
    const body = await readFile(file);
    const head = { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''); // seeking in music needs this, as on GitHub Pages
    if (range && +range[1] < body.length) {
      const from = +range[1]; const to = Math.min(body.length - 1, range[2] ? +range[2] : body.length - 1);
      res.writeHead(206, { ...head, 'Content-Range': `bytes ${from}-${to}/${body.length}` }); res.end(body.subarray(from, to + 1)); return;
    }
    res.writeHead(200, head);
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(port, () => console.log(`http://localhost:${port}`));
