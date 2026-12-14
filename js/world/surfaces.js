// Room surfaces: floor, walls and ceiling with textures drawn on a canvas at
// load time (no image files). Each style takes the place's floor/wall colour
// as its base, so the admin's colour pickers still work.
import * as THREE from 'three';

export const FLOOR_STYLES = {
  wood: '나무 마루',
  tile: '사무실 타일',
  ceramic: '세라믹 타일',
  concrete: '공장 콘크리트',
  carpet: '카펫',
};
export const WALL_STYLES = {
  paint: '페인트 벽',
  wainscot: '아래쪽 나무 판넬',
  tile: '아래쪽 흰 타일',
  brick: '벽돌',
  panel: '공장 철판',
};

const PX = 256;            // pixels per metre
const FLOOR_M = 2;         // floor texture covers 2 m × 2 m
const WALL_W = 2;          // wall texture covers 2 m wide × full height
const H = 3;               // room height (m), matches world.js

// ------------------------------------------------------------ helpers
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hexRgb(hex) {
  const h = String(hex || '#cccccc').replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '0').slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
function rgb([r, g, b], f = 1, a = 1) { return `rgba(${clamp(r * f)},${clamp(g * f)},${clamp(b * f)},${a})`; }
function mix(a, b, t) { return a.map((v, i) => v + (b[i] - v) * t); }

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }

// Draw fn at x and at x ± width so shapes crossing the edge wrap around.
function wrapX(w, fn) { fn(0); fn(-w); fn(w); }
function wrapXY(w, h, fn) { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) fn(dx, dy); }

// Per-pixel brightness noise (tiles seamlessly because every pixel is independent).
function grain(x, w, h, amount, r) {
  const img = x.getImageData(0, 0, w, h); const d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * amount; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  x.putImageData(img, 0, 0);
}
// Large soft blotches so a surface doesn't look like flat colour.
function blotches(x, w, h, count, size, dark, r) {
  for (let i = 0; i < count; i++) {
    const cx = r() * w, cy = r() * h, rad = size * (0.5 + r());
    const a = (r() * 0.5 + 0.5) * dark; const light = r() < 0.5;
    wrapXY(w, h, (dx, dy) => {
      const g = x.createRadialGradient(cx + dx, cy + dy, 0, cx + dx, cy + dy, rad);
      g.addColorStop(0, light ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.fillRect(cx + dx - rad, cy + dy - rad, rad * 2, rad * 2);
    });
  }
}

function texture(c, renderer, isColor = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer?.capabilities?.getMaxAnisotropy?.() || 1);
  return t;
}

// ------------------------------------------------------------ floors
// Each painter draws the colour canvas (x) and a bump canvas (b: white = raised, black = gaps).
function woodPlanks(x, b, w, h, base, r) {
  const rowH = 0.25 * PX; const rows = h / rowH;
  const sets = [[192, 320], [256, 256], [128, 192, 192], [320, 192], [384, 128]];
  for (let row = 0; row < rows; row++) {
    const lens = sets[Math.floor(r() * sets.length)]; let pos = r() * w;
    for (const len of lens) {
      const tone = 0.9 + r() * 0.16; const warm = (r() - 0.5) * 8;
      const col = [base[0] * tone + warm, base[1] * tone, base[2] * tone - warm * 0.6];
      const y = row * rowH; const x0 = pos;
      wrapX(w, dx => {
        x.save(); x.beginPath(); x.rect(x0 + dx, y, len, rowH); x.clip();
        x.fillStyle = rgb(col); x.fillRect(x0 + dx, y, len, rowH);
        // grain: long wavy streaks along the plank
        for (let k = 0; k < 26; k++) {
          const gy = y + r() * rowH; const amp = 1 + r() * 3; const ph = r() * 6; const f = 0.006 + r() * 0.02;
          x.strokeStyle = r() < 0.6 ? rgb(col, 0.78 + r() * 0.1, 0.35) : rgb(col, 1.12, 0.25);
          x.lineWidth = 0.6 + r() * 1.6; x.beginPath();
          for (let s = 0; s <= len; s += 8) { const yy = gy + Math.sin(ph + (x0 + s) * f) * amp; s ? x.lineTo(x0 + dx + s, yy) : x.moveTo(x0 + dx, yy); }
          x.stroke();
        }
        // an occasional knot
        if (r() < 0.25) {
          const kx = x0 + dx + 30 + r() * (len - 60), ky = y + rowH * (0.3 + r() * 0.4);
          const g = x.createRadialGradient(kx, ky, 0, kx, ky, 9); g.addColorStop(0, rgb(col, 0.45, 0.9)); g.addColorStop(1, rgb(col, 0.9, 0));
          x.fillStyle = g; x.beginPath(); x.ellipse(kx, ky, 12, 5, 0, 0, Math.PI * 2); x.fill();
        }
        x.restore();
        // seams
        x.fillStyle = 'rgba(30,18,8,0.55)'; x.fillRect(x0 + dx, y, 1.5, rowH);
        b.fillStyle = '#000'; b.fillRect(x0 + dx, y, 2, rowH);
      });
      pos += len;
    }
    x.fillStyle = 'rgba(30,18,8,0.5)'; x.fillRect(0, row * rowH, w, 1.5);
    b.fillStyle = '#000'; b.fillRect(0, row * rowH, w, 2);
  }
  grain(x, w, h, 10, r);
}

function squareTiles(x, b, w, h, base, r, { size, grout, groutCol, vary, speck }) {
  const n = w / size;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const tone = 1 + (r() - 0.5) * vary;
    x.fillStyle = rgb(base, tone); x.fillRect(i * size, j * size, size, size);
    if (speck) for (let k = 0; k < speck; k++) {
      x.fillStyle = r() < 0.5 ? rgb(base, 0.7, 0.5) : rgb(base, 1.25, 0.5);
      x.fillRect(i * size + r() * size, j * size + r() * size, 1 + r() * 2.5, 1 + r() * 2.5);
    }
    // soft edge shading for a slight bevel
    x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 2; x.strokeRect(i * size + grout + 1, j * size + grout + 1, size - grout * 2 - 2, size - grout * 2 - 2);
  }
  x.fillStyle = groutCol; b.fillStyle = '#000';
  for (let i = 0; i < n; i++) {
    x.fillRect(i * size - grout / 2, 0, grout, h); x.fillRect(0, i * size - grout / 2, w, grout);
    b.fillRect(i * size - grout, 0, grout * 2, h); b.fillRect(0, i * size - grout, w, grout * 2);
  }
  x.fillRect(w - grout / 2, 0, grout, h); x.fillRect(0, h - grout / 2, w, grout);
  b.fillRect(w - grout, 0, grout, h); b.fillRect(0, h - grout, w, grout);
}

function concrete(x, b, w, h, base, r) {
  x.fillStyle = rgb(base); x.fillRect(0, 0, w, h);
  blotches(x, w, h, 40, 90, 0.07, r);
  blotches(x, w, h, 80, 25, 0.05, r);
  grain(x, w, h, 16, r);
  for (let k = 0; k < 260; k++) { x.fillStyle = rgb(base, r() < 0.5 ? 0.6 : 1.3, 0.5); x.fillRect(r() * w, r() * h, 1.5, 1.5); }
  // saw-cut joints every 2 m (at the texture edge)
  x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, w, 2); x.fillRect(0, 0, 2, h);
  b.fillStyle = '#000'; b.fillRect(0, 0, w, 3); b.fillRect(0, 0, 3, h);
}

function carpet(x, b, w, h, base, r) {
  const size = 0.5 * PX; const n = w / size;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const tone = 1 + (r() - 0.5) * 0.06; x.fillStyle = rgb(base, tone); x.fillRect(i * size, j * size, size, size);
    const across = (i + j) % 2 === 0; // pile direction alternates like carpet tiles
    x.strokeStyle = rgb(base, 0.88, 0.35); x.lineWidth = 1;
    for (let s = 2; s < size; s += 4) { x.beginPath(); if (across) { x.moveTo(i * size, j * size + s); x.lineTo(i * size + size, j * size + s); } else { x.moveTo(i * size + s, j * size); x.lineTo(i * size + s, j * size + size); } x.stroke(); }
  }
  grain(x, w, h, 34, r);
  b.fillStyle = '#000'; for (let i = 0; i <= n; i++) { b.fillRect(i * size - 1, 0, 2, h); b.fillRect(0, i * size - 1, w, 2); }
}

const FLOOR_MAT = { wood: 0.55, tile: 0.6, ceramic: 0.32, concrete: 0.5, carpet: 1 };

export function floorMaterial(style, color, W, D, renderer) {
  const s = FLOOR_STYLES[style] ? style : 'tile';
  const w = FLOOR_M * PX; const r = rng(1234 + s.length * 7);
  const [c, x] = canvas(w, w); const [bc, b] = canvas(w, w);
  b.fillStyle = '#fff'; b.fillRect(0, 0, w, w);
  const base = hexRgb(color);
  if (s === 'wood') woodPlanks(x, b, w, w, base, r);
  else if (s === 'tile') squareTiles(x, b, w, w, base, r, { size: 0.5 * PX, grout: 2, groutCol: rgb(base, 0.72), vary: 0.08, speck: 90 });
  else if (s === 'ceramic') squareTiles(x, b, w, w, base, r, { size: 0.25 * PX, grout: 3, groutCol: rgb(mix(base, [120, 120, 120], 0.5), 0.85), vary: 0.05, speck: 0 });
  else if (s === 'concrete') concrete(x, b, w, w, base, r);
  else carpet(x, b, w, w, base, r);
  if (s === 'ceramic') grain(x, w, w, 6, r);
  const map = texture(c, renderer); const bump = texture(bc, renderer, false);
  for (const t of [map, bump]) t.repeat.set(W / FLOOR_M, D / FLOOR_M);
  return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: s === 'carpet' ? 0.6 : 1.4, roughness: FLOOR_MAT[s], metalness: 0 });
}

// ------------------------------------------------------------ walls
// One canvas covers 2 m of wall at full height, so lower bands (wood panels,
// tiles) sit at the right height and only repeat sideways.
const BAND = { wainscot: 1.0, tile: 1.5, panel: 1.2 };
const WOOD = [128, 84, 52];

function paint(x, w, h, base, r) {
  x.fillStyle = rgb(base); x.fillRect(0, 0, w, h);
  blotches(x, w, h, 30, 120, 0.025, r);
  grain(x, w, h, 7, r);
}

function wainscot(x, b, w, y0, h, r) {
  const panel = 0.5 * PX; const m = 16;
  x.fillStyle = rgb(WOOD); x.fillRect(0, y0, w, h - y0);
  for (let k = 0; k < 120; k++) { x.strokeStyle = rgb(WOOD, r() < 0.5 ? 0.8 : 1.15, 0.25); x.lineWidth = 1; const yy = y0 + r() * (h - y0); x.beginPath(); x.moveTo(0, yy); x.lineTo(w, yy + (r() - 0.5) * 4); x.stroke(); }
  for (let i = 0; i < w / panel; i++) {
    const px = i * panel + m, py = y0 + m + 14, pw = panel - m * 2, ph = h - y0 - m * 2 - 14 - 0.12 * PX;
    x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(px, py, pw, ph);
    x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 3; x.strokeRect(px, py, pw, ph);
    x.strokeStyle = 'rgba(255,255,255,0.15)'; x.lineWidth = 2; x.strokeRect(px + 3, py + 3, pw - 6, ph - 6);
    b.fillStyle = '#888'; b.fillRect(px, py, pw, ph); b.strokeStyle = '#000'; b.lineWidth = 4; b.strokeRect(px, py, pw, ph);
  }
  grain(x, w, h, 8, r);
}

function subwayTiles(x, b, w, y0, h, r) {
  const tw = 0.25 * PX, th = 0.125 * PX, g = 2; const white = [242, 242, 238];
  x.fillStyle = 'rgb(200,200,196)'; x.fillRect(0, y0, w, h - y0);
  b.fillStyle = '#000'; b.fillRect(0, y0, w, h - y0);
  let row = 0;
  for (let y = h; y > y0; y -= th, row++) {
    const off = row % 2 ? tw / 2 : 0;
    for (let xx = -tw; xx < w + tw; xx += tw) {
      const tx = xx + off + g / 2, ty = Math.max(y0, y - th) + g / 2, ww = tw - g, hh = Math.min(th, y - y0) - g;
      if (hh <= 0) continue;
      const tone = 0.97 + r() * 0.05;
      const gr = x.createLinearGradient(0, ty, 0, ty + hh); gr.addColorStop(0, rgb(white, tone * 1.02)); gr.addColorStop(1, rgb(white, tone * 0.93));
      x.fillStyle = gr; x.fillRect(tx, ty, ww, hh);
      b.fillStyle = '#fff'; b.fillRect(tx + 1, ty + 1, ww - 2, hh - 2);
    }
  }
  // top trim
  x.fillStyle = 'rgb(215,215,210)'; x.fillRect(0, y0 - 6, w, 8); x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, y0 + 2, w, 2);
}

function bricks(x, b, w, h, wallCol, r) {
  const bw = 0.25 * PX, bh = 0.0625 * PX + 1, g = 3;
  // Calm, lightly white-washed brick: bricks lean toward the wall colour and
  // vary only a little, so the wall stays in the background.
  const brick = mix([168, 104, 82], wallCol, 0.45); const mortar = mix(wallCol, brick, 0.25);
  x.fillStyle = rgb(mortar); x.fillRect(0, 0, w, h); b.fillStyle = '#000'; b.fillRect(0, 0, w, h);
  let row = 0;
  for (let y = h; y > -bh; y -= bh, row++) {
    const off = row % 2 ? bw / 2 : 0;
    for (let xx = -bw; xx < w + bw; xx += bw) {
      const tone = 0.95 + r() * 0.08;
      const tx = xx + off + g / 2, ty = y - bh + g / 2;
      x.fillStyle = rgb(brick, tone); x.fillRect(tx, ty, bw - g, bh - g);
      b.fillStyle = '#fff'; b.fillRect(tx + 1, ty + 1, bw - g - 2, bh - g - 2);
    }
  }
  blotches(x, w, h, 25, 100, 0.03, r);
  grain(x, w, h, 6, r);
}

function steelPanel(x, b, w, y0, h, base, r) {
  const col = mix(base, [120, 128, 136], 0.55); const rib = 0.125 * PX;
  for (let xx = 0; xx < w; xx += rib) {
    const gr = x.createLinearGradient(xx, 0, xx + rib, 0);
    gr.addColorStop(0, rgb(col, 0.82)); gr.addColorStop(0.15, rgb(col, 1.08)); gr.addColorStop(0.5, rgb(col, 1)); gr.addColorStop(0.85, rgb(col, 0.92)); gr.addColorStop(1, rgb(col, 0.78));
    x.fillStyle = gr; x.fillRect(xx, y0, rib, h - y0);
    b.fillStyle = '#000'; b.fillRect(xx, y0, 3, h - y0); b.fillStyle = '#bbb'; b.fillRect(xx + 3, y0, rib - 3, h - y0);
  }
  blotches(x, w, h, 20, 60, 0.04, r);
  // yellow-black safety stripe along the top of the panel
  const sy = y0 - 0.1 * PX;
  x.save(); x.beginPath(); x.rect(0, sy, w, 0.1 * PX); x.clip();
  x.fillStyle = '#e8b81c'; x.fillRect(0, sy, w, 0.1 * PX); x.fillStyle = '#262626';
  for (let s = -64; s < w + 64; s += 32) { x.beginPath(); x.moveTo(s, sy + 0.1 * PX); x.lineTo(s + 16, sy + 0.1 * PX); x.lineTo(s + 16 + 26, sy); x.lineTo(s + 26, sy); x.fill(); }
  x.restore();
  grain(x, w, h, 8, r);
}

export function wallMaterial(style, color, renderer) {
  const s = WALL_STYLES[style] ? style : 'paint';
  const w = WALL_W * PX, h = H * PX; const r = rng(777 + s.length * 13);
  const [c, x] = canvas(w, h); const [bc, b] = canvas(w, h);
  b.fillStyle = '#fff'; b.fillRect(0, 0, w, h);
  const base = hexRgb(color);
  if (s === 'brick') bricks(x, b, w, h, base, r);
  else {
    paint(x, w, h, base, r);
    const y0 = h - (BAND[s] || 0) * PX;
    if (s === 'wainscot') wainscot(x, b, w, y0, h, r);
    else if (s === 'tile') subwayTiles(x, b, w, y0, h, r);
    else if (s === 'panel') steelPanel(x, b, w, y0, h, base, r);
  }
  const map = texture(c, renderer); const bump = texture(bc, renderer, false);
  const opts = { bumpScale: s === 'paint' ? 0 : s === 'brick' ? 0.6 : 1.2, roughness: s === 'tile' ? 0.45 : s === 'panel' ? 0.6 : 0.92, metalness: 0 };
  // The canvases are drawn once; each wall gets textures that share them but repeat to its own length.
  return (len) => {
    const m = map.clone(), bm = bump.clone();
    for (const t of [m, bm]) t.repeat.set(len / WALL_W, 1);
    // a little self-light so white walls read as white, not grey, under the room light
    return new THREE.MeshStandardMaterial({ map: m, bumpMap: bm, emissive: '#ffffff', emissiveMap: m, emissiveIntensity: 0.18, ...opts });
  };
}

// Trim that sticks out of the wall: baseboard colour and an optional rail.
export function wallTrim(style) {
  if (style === 'wainscot') return { base: '#5a3a22', rail: { y: BAND.wainscot, color: '#6b4428' } };
  if (style === 'tile') return { base: '#bdbdb8', rail: null };
  if (style === 'panel') return { base: '#3c4046', rail: null };
  if (style === 'brick') return { base: '#4a3c34', rail: null };
  return { base: '#d9d5cd', rail: null };
}

// Acoustic ceiling tiles on a light grid.
export function ceilingMaterial(W, D, renderer) {
  const w = FLOOR_M * PX; const r = rng(99);
  const [c, x] = canvas(w, w); const [bc, b] = canvas(w, w);
  x.fillStyle = '#f1f0ec'; x.fillRect(0, 0, w, w);
  for (let k = 0; k < 1400; k++) { x.fillStyle = `rgba(110,110,105,${0.08 + r() * 0.15})`; x.fillRect(r() * w, r() * w, 1.4, 1.4); }
  grain(x, w, w, 6, r);
  b.fillStyle = '#fff'; b.fillRect(0, 0, w, w);
  const t = 0.5 * PX;
  for (let i = 0; i <= w / t; i++) {
    x.fillStyle = '#d9d9d4'; x.fillRect(i * t - 3, 0, 6, w); x.fillRect(0, i * t - 3, w, 6);
    b.fillStyle = '#000'; b.fillRect(i * t - 3, 0, 6, w); b.fillRect(0, i * t - 3, w, 6);
  }
  const map = texture(c, renderer); const bump = texture(bc, renderer, false);
  for (const tx of [map, bump]) tx.repeat.set(W / FLOOR_M, D / FLOOR_M);
  // the ceiling faces down, away from the sky light; a little glow keeps it from looking brown
  return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 0.8, roughness: 0.95, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.35 });
}
