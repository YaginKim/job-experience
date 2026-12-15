// Furniture and goods of the sheltered workshop, modelled in code.
// Each builder draws around the origin: floor at y = 0, front towards +Z.
import { Geo, MAT, surf, seeded } from './geo.js';
import { sheet } from './atlas-layout.js';

const { PAINT, CARTON, WOOD, METAL, RUBBER, FABRIC, GLOW } = MAT;
export const S = {
  green: surf('#5f9d86', 0.42), top: surf('#e7e3d6', 0.34), topEdge: surf('#8d8a80', 0.6), steel: surf('#b4b9bc', 0.34, 1, METAL),
  dark: surf('#2e3236', 0.5), black: surf('#191b1d', 0.55), white: surf('#ecebe6', 0.4), ivory: surf('#e4dcc4', 0.45), grey: surf('#8f959a', 0.5),
  blue: surf('#2c5ea3', 0.38), red: surf('#b8322a', 0.4), yellow: surf('#dfae25', 0.42), orange: surf('#e07a1f', 0.4), band: surf('#2c6e50', 0.45),
  carton: surf('#b3885a', 0.88, 0, CARTON), cartonDk: surf('#9a7148', 0.9, 0, CARTON), wood: surf('#b58d5e', 0.75, 0, WOOD), ply: surf('#c9a878', 0.6, 0, WOOD),
  belt: surf('#24282b', 0.62, 0, RUBBER), rubber: surf('#1c1d1f', 0.8, 0, RUBBER), fabric: surf('#23262b', 0.95, 0, FABRIC), tape: surf('#c79a55', 0.22),
  paper: surf('#e9e6db', 0.8), mint: surf('#9fd0c4', 0.35), chrome: surf('#d4d7d9', 0.16, 1, METAL), rack: surf('#4c6f9c', 0.45),
  terracotta: surf('#a85b38', 0.8), leaf: surf('#3f6b36', 0.55), soil: surf('#3a2b20', 0.95), sky: surf('#8fb8d8', 0.3),
};

/** Closed carton with tape and print on the sides. */
export function carton(g, w, h, d, x, y, z, { ry = 0, art = 'cartonA', dark = false, open = false } = {}) {
  g.at(x, y, z, () => {
    const s = dark ? S.cartonDk : S.carton;
    if (open) {
      const t = 0.006;
      g.box(w, t, d, 0, 0, 0, s, { bev: 0 });
      g.box(w, h, t, 0, 0, d / 2 - t / 2, s, { bev: 0.001 }); g.box(w, h, t, 0, 0, -d / 2 + t / 2, s, { bev: 0.001 });
      g.box(t, h, d - 2 * t, w / 2 - t / 2, 0, 0, s, { bev: 0.001 }); g.box(t, h, d - 2 * t, -w / 2 + t / 2, 0, 0, s, { bev: 0.001 });
      g.at(0, h, d / 2, () => g.box(w * 0.98, t, d * 0.46, 0, 0, d * 0.23, s, { bev: 0.001 }), 0, 0.9);
      g.at(0, h, -d / 2, () => g.box(w * 0.98, t, d * 0.46, 0, 0, -d * 0.23, s, { bev: 0.001 }), 0, -0.7);
      g.at(w / 2, h, 0, () => g.box(d * 0.46, t, d * 0.96, d * 0.23, 0, 0, s, { bev: 0.001 }), 0, 0, -1.0);
      g.at(-w / 2, h, 0, () => g.box(d * 0.46, t, d * 0.96, -d * 0.23, 0, 0, s, { bev: 0.001 }), 0, 0, 0.8);
    } else {
      g.box(w, h, d, 0, 0, 0, s, { bev: 0.005 });
      g.box(w + 0.002, 0.0012, 0.05, 0, h, 0, S.tape, { bev: 0 });
      for (const q of [-1, 1]) g.box(0.0012, 0.06, 0.05, q * (w / 2 + 0.0008), h - 0.06, 0, S.tape, { bev: 0 });
    }
    const a = Math.min(w * 0.82, h * 1.2); const k = a * 0.75;
    g.print(a, k, 0, h / 2, d / 2 + 0.0015, sheet(art), 0.88);
    g.at(0, 0, 0, () => g.print(a, k, 0, h / 2, d / 2 + 0.0015, sheet(art), 0.88), Math.PI);
    const b = Math.min(d * 0.82, h * 1.2);
    for (const q of [1, -1]) g.at(0, 0, 0, () => g.print(b, b * 0.75, 0, h / 2, w / 2 + 0.0015, sheet(art === 'fanbox' ? 'fanbox' : 'cartonB'), 0.88), q * Math.PI / 2);
  }, ry);
}

/** Square-tube steel frame table, the green kind found in every Korean workshop. */
export function frameTable(g, w, d, h, { top = S.top, frame = S.green, shelf = true, t = 0.04 } = {}) {
  g.box(w, 0.028, d, 0, h - 0.028, 0, top, { bev: 0.004, max: 0.2 });
  g.box(w + 0.006, 0.016, d + 0.006, 0, h - 0.022, 0, S.topEdge, { bev: 0.003, skip: 'tb' });
  const X = w / 2 - t / 2 - 0.02; const Z = d / 2 - t / 2 - 0.02; const ht = h - 0.028;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.box(t, ht - 0.02, t, sx * X, 0.02, sz * Z, frame); g.cyl(0.02, 0.02, sx * X, 0, sz * Z, S.rubber, { seg: 10 });
  }
  for (const sz of [-1, 1]) g.box(2 * X - t, t, t, 0, ht - t, sz * Z, frame);
  for (const sx of [-1, 1]) { g.box(t, t, 2 * Z - t, sx * X, ht - t, 0, frame); g.box(t, t, 2 * Z - t, sx * X, 0.16, 0, frame); }
  g.box(2 * X - t, t, t, 0, 0.16, -Z, frame);
  if (shelf) g.box(2 * X - t, 0.012, 2 * Z - t, 0, 0.2, 0, S.steel, { bev: 0.002 });
}

export function stool(g, x, z, ry = 0) {
  g.at(x, 0, z, () => {
    g.lathe([[0, 0.43], [0.15, 0.43], [0.165, 0.445], [0.165, 0.47], [0.15, 0.49], [0, 0.495]], 0, 0, 0, S.fabric, { sharp: false });
    g.cyl(0.03, 0.2, 0, 0.23, 0, S.chrome, { seg: 14 }); g.cyl(0.018, 0.2, 0, 0.1, 0, S.black, { seg: 12 });
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2; const c = Math.cos(a); const s = Math.sin(a);
      g.rod([0, 0.11, 0], [c * 0.23, 0.065, s * 0.23], 0.013, S.black, { seg: 8 });
      g.at(c * 0.23, 0.028, s * 0.23, () => g.at(0, 0, -0.011, () => g.cyl(0.027, 0.022, 0, 0, 0, S.rubber, { seg: 12 }), 0, Math.PI / 2), a);
    }
  }, ry);
}

function officeChair(g) {
  stool(g, 0, 0);
  g.at(0, 0.44, 0, () => {
    g.box(0.46, 0.06, 0.45, 0, 0, 0.02, S.fabric, { bev: 0.02 });
    g.at(0, 0.28, -0.22, () => { g.box(0.42, 0.42, 0.045, 0, -0.04, 0, S.fabric, { bev: 0.018 }); g.box(0.06, 0.4, 0.02, 0, -0.26, -0.03, S.black); }, 0, -0.12);
    for (const s of [-1, 1]) { g.box(0.03, 0.2, 0.03, s * 0.26, 0.02, 0, S.black); g.box(0.05, 0.028, 0.24, s * 0.26, 0.21, 0.02, S.black, { bev: 0.01 }); }
  });
}

/** Desk fan, the workshop's product. parts: which pieces are already on. */
export function fan(g, x, y, z, { ry = 0, k = 1, guard = true, blades = true, stand = true } = {}) {
  g.at(x, y, z, () => {
    const H = 0.3 * k;
    if (stand) {
      g.lathe([[0, 0], [0.12 * k, 0], [0.125 * k, 0.012 * k], [0.1 * k, 0.03 * k], [0.03 * k, 0.042 * k], [0.02 * k, 0.06 * k], [0.018 * k, H - 0.04 * k], [0, H - 0.04 * k]], 0, 0, 0, S.white, { sharp: false, seg: 28 });
      g.box(0.05 * k, 0.012 * k, 0.03 * k, 0, 0.03 * k, 0.07 * k, S.mint);
    }
    g.at(0, H, 0, () => {
      g.at(0, 0, -0.1 * k, () => g.lathe([[0, 0], [0.035 * k, 0.004 * k], [0.048 * k, 0.03 * k], [0.05 * k, 0.09 * k], [0.02 * k, 0.1 * k], [0, 0.1 * k]], 0, 0, 0, S.white, { sharp: false }), 0, Math.PI / 2);
      if (blades) {
        g.at(0, 0, 0.02 * k, () => g.lathe([[0, 0], [0.022 * k, 0], [0.018 * k, 0.018 * k], [0, 0.024 * k]], 0, 0, 0, S.mint, { sharp: false, seg: 14 }), 0, Math.PI / 2);
        for (let i = 0; i < 5; i++) g.at(0, 0, 0.03 * k, () => g.at(0.065 * k, 0, 0, () => {
          g.box(0.09 * k, 0.062 * k, 0.003 * k, 0, -0.031 * k, 0, S.mint, { bev: 0.001 });
        }, 0, 0.42), 0, 0, i / 5 * Math.PI * 2);
      }
      if (guard) {
        for (const zz of [-0.012, 0.062]) { g.ring(0.135 * k, 0.0028 * k, 0, 0, zz * k, S.chrome, { seg: 40, side: 5 }); g.ring(0.075 * k, 0.0016 * k, 0, 0, (zz > 0 ? 0.078 : -0.024) * k, S.chrome, { seg: 28, side: 4 }); }
        for (let i = 0; i < 24; i++) {
          const a = i / 24 * Math.PI * 2; const c = Math.cos(a) * k; const s = Math.sin(a) * k;
          g.rod([c * 0.135, s * 0.135, 0.062 * k], [c * 0.03, s * 0.03, 0.082 * k], 0.0011 * k, S.chrome, { seg: 4, caps: false });
          g.rod([c * 0.135, s * 0.135, -0.012 * k], [c * 0.05, s * 0.05, -0.028 * k], 0.0011 * k, S.chrome, { seg: 4, caps: false });
        }
        g.at(0, 0, 0.08 * k, () => g.cyl(0.032 * k, 0.005 * k, 0, 0, 0, S.mint, { seg: 18 }), 0, Math.PI / 2);
      }
    }, 0, -0.08);
  }, ry);
}

/** Orange feed bucket with a green band (as in the photograph). */
export function bucket(g, x, z, { y = 0, fill = 0.8, lid = false } = {}) {
  g.at(x, y, z, () => {
    const h = 0.37; const r0 = 0.132; const r1 = 0.156; const R = t => r0 + (r1 - r0) * t;
    g.lathe([[0, 0], [r0, 0], [R(0.28), h * 0.28]], 0, 0, 0, S.orange, { seg: 28 });
    g.lathe([[R(0.28), h * 0.28], [R(0.46), h * 0.46]], 0, 0, 0, S.band, { seg: 28 });
    g.lathe([[R(0.46), h * 0.46], [R(0.86), h * 0.86], [r1 + 0.008, h * 0.87], [r1 + 0.009, h * 0.91], [r1, h * 0.92], [r1 + 0.006, h * 0.97], [r1 + 0.004, h], [r1 - 0.004, h], [r1 - 0.006, h * 0.9], [R(fill) - 0.004, h * fill]], 0, 0, 0, S.orange, { seg: 28 });
    if (lid) g.lathe([[r1 + 0.012, h * 0.96], [r1 + 0.012, h + 0.008], [r1 - 0.01, h + 0.01], [r1 - 0.016, h + 0.002], [0, h + 0.002]], 0, 0, 0, S.red, { seg: 28 });
    else g.lathe([[R(fill) - 0.003, h * fill], [0.07, h * fill + 0.016], [0, h * fill + 0.026]], 0, 0, 0, surf('#dcd3bd', 0.95), { seg: 20, sharp: false });
    g.ring(r1 + 0.012, 0.0028, 0, h * 0.9, 0, S.steel, { seg: 20, from: Math.PI, to: Math.PI * 2 });
  });
}

function tray(g, w, h, d, x, y, z, s, fill) {
  const t = 0.004;
  g.at(x, y, z, () => {
    g.box(w, t, d, 0, 0, 0, s, { bev: 0 }); g.box(w, h, t, 0, 0, -d / 2, s, { bev: 0.001 }); g.box(w, h * 0.55, t, 0, 0, d / 2, s, { bev: 0.001 });
    g.box(t, h, d * 0.72, -w / 2, 0, -d * 0.14, s, { bev: 0.001 }); g.box(t, h, d * 0.72, w / 2, 0, -d * 0.14, s, { bev: 0.001 });
    g.box(t, h * 0.55, d * 0.28, -w / 2, 0, d * 0.36, s, { bev: 0 }); g.box(t, h * 0.55, d * 0.28, w / 2, 0, d * 0.36, s, { bev: 0 });
    fill?.();
  });
}

const P = {
  partsbin(g) {
    const X = 0.78; const Z = 0.22;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { g.box(0.038, 1.85, 0.003, sx * X, 0, sz * Z, S.rack, { bev: 0 }); g.box(0.003, 1.85, 0.038, sx * (X + 0.018), 0, sz * (Z - 0.018), S.rack, { bev: 0 }); g.box(0.05, 0.004, 0.05, sx * X, 0, sz * Z, S.black, { bev: 0 }); }
    for (const y of [0.12, 0.62, 1.12, 1.62]) { g.box(1.56, 0.03, 0.46, 0, y, 0, S.rack, { bev: 0.003 }); }
    g.rod([-X, 0.15, -Z], [X, 1.6, -Z], 0.005, S.steel); g.rod([X, 0.15, -Z], [-X, 1.6, -Z], 0.005, S.steel);
    const cols = [S.blue, S.yellow, S.red, S.blue, S.green]; const r = seeded(21);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
      const y = 0.15 + row * 0.5; const x = -0.61 + i * 0.305;
      tray(g, 0.27, 0.16, 0.4, x, y, 0.02, cols[(i + row * 2) % 5], () => {
        const kind = (i + row) % 5;
        if (kind === 0) for (let k = 0; k < 3; k++) g.at(-0.07 + k * 0.07, 0.06, -0.02, () => g.lathe([[0, 0], [0.04, 0.005], [0.048, 0.06], [0.02, 0.1], [0, 0.1]], 0, 0, 0, S.white, { sharp: false, seg: 14 }), r() * 3, 0.6 + r());
        if (kind === 1) for (let k = 0; k < 7; k++) g.at((r() - 0.5) * 0.1, 0.02 + k * 0.014, (r() - 0.5) * 0.1, () => g.box(0.14, 0.004, 0.07, 0, 0, 0, S.mint, { bev: 0.001 }), r() * 6, (r() - 0.5) * 0.4);
        if (kind === 2) for (let k = 0; k < 4; k++) g.at(0, 0.03 + k * 0.022, 0, () => g.ring(0.1, 0.004, 0, 0, 0, S.chrome, { seg: 20, side: 5 }), 0, Math.PI / 2 + (r() - 0.5) * 0.2);
        if (kind === 3) for (let k = 0; k < 26; k++) g.at((r() - 0.5) * 0.2, 0.012 + r() * 0.03, (r() - 0.5) * 0.28, () => g.cyl(0.005, 0.03, 0, 0, 0, S.steel, { seg: 6 }), r() * 6, 1.3 + r() * 0.5);
        if (kind === 4) for (let k = 0; k < 6; k++) g.at(-0.08 + k * 0.032, 0.005, 0, () => g.cyl(0.012, 0.2, 0, 0, 0, S.white, { seg: 10 }), 0, 0.5);
        g.print(0.15, 0.036, 0, 0.044, 0.2035, sheet('bins', 0, (kind || 5) / 6, 1, ((kind || 5) + 1) / 6), 0.6);
      });
    }
    carton(g, 0.44, 0.22, 0.36, -0.5, 1.65, 0, { ry: 0.04 }); carton(g, 0.4, 0.26, 0.34, 0.02, 1.65, 0.01, { ry: -0.06, art: 'cartonB' }); carton(g, 0.36, 0.2, 0.34, 0.5, 1.65, 0, { ry: 0.03, dark: true });
  },

  workbench(g) {
    frameTable(g, 1.8, 0.8, 0.85);
    for (const sx of [-1, 1]) g.box(0.04, 1.05, 0.04, sx * 0.86, 0.85, -0.37, S.green);
    g.box(1.76, 0.04, 0.04, 0, 1.86, -0.37, S.green); g.box(1.68, 0.5, 0.014, 0, 0.98, -0.375, S.ivory, { bev: 0.002, max: 0.2 });
    g.box(1.76, 0.02, 0.24, 0, 1.54, -0.27, S.top); g.box(1.6, 0.035, 0.07, 0, 1.5, -0.2, S.white); g.box(1.54, 0.008, 0.05, 0, 1.494, -0.2, surf('#fff4dc', 0.5, 0, MAT.LAMP), { bev: 0 });
    // tools on the panel
    const hook = (x, y) => g.rod([x, y, -0.368], [x, y, -0.33], 0.003, S.steel, { seg: 6 });
    for (let i = 0; i < 4; i++) { const x = -0.75 + i * 0.07; hook(x, 1.4); g.cyl(0.011, 0.09, x, 1.3, -0.345, i % 2 ? S.red : S.yellow, { seg: 10 }); g.cyl(0.003, 0.12, x, 1.18, -0.345, S.chrome, { seg: 6 }); }
    hook(-0.38, 1.4); g.at(-0.38, 1.24, -0.345, () => { g.box(0.018, 0.17, 0.006, 0, 0, 0, S.steel, { bev: 0.002 }); g.ring(0.018, 0.005, 0, -0.008, 0, S.steel, { seg: 14, side: 5 }); });
    g.print(0.2, 0.28, 0.02, 1.25, -0.366, sheet('manual'), 0.7); g.print(0.26, 0.195, 0.62, 1.27, -0.366, sheet('schedule'), 0.7);
    // parts boxes on the shelf
    const cols = [S.blue, S.blue, S.red, S.yellow, S.blue, S.green];
    for (let i = 0; i < 6; i++) tray(g, 0.2, 0.11, 0.2, -0.72 + i * 0.25, 1.56, -0.27, cols[i], () => { for (let k = 0; k < 10; k++) g.at(Math.sin(k * 2.4) * 0.06, 0.01, Math.cos(k * 3.1) * 0.06, () => g.cyl(0.006, 0.03, 0, 0, 0, S.steel, { seg: 6 }), k, 1.3); });
    // table top: mat, half-built fan, screws, electric screwdriver on a coil
    g.box(0.7, 0.003, 0.44, -0.12, 0.85, 0.09, S.band, { bev: 0 }); g.at(-0.12, 0.8535, 0.09, () => g.print(0.69, 0.43, 0, 0, 0, sheet('mat'), 0.65), 0, -Math.PI / 2);
    fan(g, -0.2, 0.854, 0.06, { ry: 0.35, guard: false });
    g.at(0.14, 0.86, 0.14, () => { g.ring(0.135, 0.003, 0, 0, 0, S.chrome); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.rod([Math.cos(a) * 0.135, Math.sin(a) * 0.135, 0], [Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0.014], 0.0012, S.chrome, { seg: 4, caps: false }); } }, 0, Math.PI / 2);
    for (let i = 0; i < 3; i++) tray(g, 0.11, 0.05, 0.15, 0.46 + i * 0.125, 0.85, -0.16, [S.blue, S.yellow, S.blue][i], () => { for (let k = 0; k < 12; k++) g.at(Math.sin(k * 2.4) * 0.034, 0.008, Math.cos(k * 3.1) * 0.05, () => g.cyl(0.0035, 0.016, 0, 0, 0, S.chrome, { seg: 5 }), k, 1.4); });
    g.at(0.5, 0.88, 0.18, () => { g.cyl(0.02, 0.15, 0, 0, 0, S.dark, { r1: 0.023, seg: 14 }); g.cyl(0.008, 0.05, 0, 0.15, 0, S.chrome, { seg: 8 }); }, 0.6, 1.5);
    g.tube([[0.5, 0.88, 0.18], [0.6, 0.9, 0.02], [0.7, 1.1, -0.15], [0.72, 1.49, -0.2]], 0.005, S.black, { seg: 6 });
    carton(g, 0.36, 0.2, 0.3, -0.64, 0.85, -0.12, { open: true }); g.at(0.73, 0.851, 0.2, () => g.print(0.15, 0.21, 0, 0, 0, sheet('manual'), 0.8), 0.2, -Math.PI / 2);
    for (const [x, s] of [[-0.5, S.blue], [0.45, S.yellow]]) tray(g, 0.5, 0.24, 0.42, x, 0.212, -0.05, s);
    carton(g, 0.36, 0.26, 0.36, -0.02, 0.212, -0.05, { art: 'cartonB' });
    stool(g, -0.15, 0.36, 0.3);
  },

  conveyor(g) {
    const L = 3; const y = 0.76;
    for (const s of [-1, 1]) {
      g.box(L, 0.11, 0.03, 0, y - 0.1, s * 0.315, S.green, { bev: 0.004 }); g.box(L, 0.012, 0.05, 0, y + 0.008, s * 0.318, S.steel, { bev: 0.002 });
      g.rod([-L / 2 + 0.1, y + 0.11, s * 0.31], [L / 2 - 0.1, y + 0.11, s * 0.31], 0.009, S.chrome, { seg: 8 });
      for (let i = 0; i < 5; i++) g.box(0.016, 0.1, 0.012, -1.3 + i * 0.65, y + 0.01, s * 0.324, S.steel, { bev: 0.002 });
    }
    g.box(L - 0.12, 0.012, 0.56, 0, y - 0.006, 0, S.belt, { bev: 0, max: 0.2 }); g.box(L - 0.12, 0.008, 0.56, 0, y - 0.09, 0, S.belt, { bev: 0 });
    for (const s of [-1, 1]) g.at(s * (L / 2 - 0.06), y - 0.045, -0.285, () => g.cyl(0.045, 0.57, 0, 0, 0, S.belt, { seg: 18 }), 0, Math.PI / 2);
    for (const x of [-1.25, 0, 1.25]) {
      for (const s of [-1, 1]) { g.box(0.045, y - 0.12, 0.045, x, 0.03, s * 0.27, S.green); g.cyl(0.028, 0.012, x, 0, s * 0.27, S.rubber, { seg: 12 }); g.cyl(0.008, 0.03, x, 0.01, s * 0.27, S.steel, { seg: 8 }); }
      g.box(0.04, 0.04, 0.5, x, 0.2, 0, S.green); g.box(0.04, 0.04, 0.5, x, y - 0.15, 0, S.green);
    }
    for (const s of [-1, 1]) g.box(2.46, 0.03, 0.03, 0, 0.205, s * 0.27, S.green);
    // motor, gearbox, control box
    g.at(1.12, 0.5, 0, () => g.cyl(0.075, 0.24, 0, 0, 0, S.blue, { seg: 20 }), 0, 0, Math.PI / 2); g.box(0.1, 0.17, 0.16, 1.18, 0.42, 0, S.grey);
    g.box(0.2, 0.26, 0.09, 1.0, 0.36, 0.34, S.ivory); g.print(0.18, 0.18, 1.0, 0.51, 0.3865, sheet('control'), 0.4);
    g.at(1.0, 0.4, 0.385, () => { g.cyl(0.026, 0.012, 0, 0, 0, S.yellow, { seg: 18 }); g.cyl(0.02, 0.03, 0, 0.012, 0, S.red, { seg: 18 }); }, 0, Math.PI / 2);
    g.tube([[1.0, 0.36, 0.33], [1.02, 0.2, 0.3], [1.1, 0.05, 0.1], [1.2, 0.02, -0.2], [1.3, 0.012, -0.34]], 0.008, S.black, { seg: 6 });
    // goods riding on the belt
    carton(g, 0.36, 0.34, 0.36, -1.0, y + 0.006, 0.02, { ry: 0.1, art: 'fanbox' }); fan(g, -0.35, y + 0.006, 0, { ry: -0.5 }); fan(g, 0.25, y + 0.006, 0.02, { ry: -0.35 }); fan(g, 0.82, y + 0.006, -0.02, { ry: -0.6, guard: false });
  },

  inspection(g) {
    frameTable(g, 1.2, 0.7, 0.85);
    for (const s of [-1, 1]) g.box(0.03, 0.9, 0.03, s * 0.56, 0.85, -0.31, S.green);
    g.box(1.15, 0.03, 0.03, 0, 1.75, -0.31, S.green); g.box(1.0, 0.05, 0.12, 0, 1.7, -0.22, S.white); g.box(0.94, 0.008, 0.08, 0, 1.694, -0.22, surf('#fff4dc', 0.5, 0, MAT.LAMP), { bev: 0 });
    g.box(0.5, 0.36, 0.03, 0.28, 1.2, -0.3, S.black); g.print(0.47, 0.32, 0.28, 1.38, -0.2835, sheet('screen'), 0.15); g.box(0.04, 0.4, 0.02, 0.28, 0.85, -0.32, S.black); g.box(0.2, 0.01, 0.14, 0.28, 0.85, -0.28, S.black);
    g.print(0.2, 0.28, -0.32, 1.3, -0.292, sheet('manual'), 0.75); g.box(0.21, 0.29, 0.004, -0.32, 1.155, -0.295, S.white, { bev: 0 });
    g.cyl(0.17, 0.03, -0.2, 0.85, 0.02, S.grey, { seg: 32 }); fan(g, -0.2, 0.88, 0.02, { ry: 0.2 });
    g.at(0.32, 0.852, 0.1, () => { g.box(0.17, 0.006, 0.24, 0, 0, 0, S.ply, { bev: 0.002 }); g.at(0, 0.0075, 0, () => g.print(0.15, 0.21, 0, 0, 0, sheet('manual'), 0.8), 0, -Math.PI / 2); g.box(0.05, 0.012, 0.02, 0, 0.006, -0.11, S.chrome); }, -0.25);
    g.rod([0.47, 0.857, 0.04], [0.5, 0.857, 0.18], 0.004, S.blue, { seg: 6 });
    tray(g, 0.16, 0.06, 0.12, 0.5, 0.85, -0.1, S.red); tray(g, 0.5, 0.24, 0.4, 0.25, 0.212, -0.03, S.red); tray(g, 0.5, 0.24, 0.4, -0.3, 0.212, -0.03, S.blue);
    stool(g, 0, 0.3, 1);
  },

  packing(g) {
    frameTable(g, 1.6, 0.8, 0.82);
    carton(g, 0.38, 0.36, 0.38, -0.3, 0.82, 0.04, { ry: 0.08, open: true, art: 'fanbox' }); carton(g, 0.36, 0.34, 0.36, 0.55, 0.82, -0.14, { ry: -0.05, art: 'fanbox' });
    g.at(0.2, 0.82, 0.2, () => { g.box(0.2, 0.03, 0.08, 0, 0, 0, S.blue, { bev: 0.008 }); g.box(0.02, 0.08, 0.07, 0.08, 0.02, 0, S.blue); g.at(-0.02, 0.085, -0.025, () => g.lathe([[0.038, 0], [0.055, 0], [0.055, 0.05], [0.038, 0.05], [0.038, 0]], 0, 0, 0, S.tape, { seg: 26 }), 0, Math.PI / 2); }, 0.4);
    for (let i = 0; i < 3; i++) g.lathe([[0.038, 0], [0.058, 0], [0.058, 0.048], [0.038, 0.048], [0.038, 0]], 0.28, 0.82 + i * 0.049, -0.2, S.tape, { seg: 26 });
    for (const s of [-1, 1]) g.box(0.035, 0.75, 0.035, s * 0.76, 0.82, -0.36, S.green);
    g.rod([-0.76, 1.46, -0.36], [0.76, 1.46, -0.36], 0.014, S.steel); g.at(-0.5, 1.46, -0.36, () => g.lathe([[0.03, 0], [0.12, 0], [0.12, 1.0], [0.03, 1.0]], 0, 0, 0, surf('#d9dfe0', 0.3), { seg: 26 }), 0, 0, -Math.PI / 2);
    g.at(0.02, 0.84, -0.22, () => { g.box(0.2, 0.005, 0.28, 0, 0, 0, S.paper, { bev: 0 }); });
    for (let i = 0; i < 9; i++) g.box(0.9, 0.007, 0.5, 0.1 + Math.sin(i * 2.3) * 0.012, 0.214 + i * 0.0075, -0.02, i % 3 ? S.carton : S.cartonDk, { bev: 0.001 });
    carton(g, 0.36, 0.34, 0.36, -0.5, 0.212, 0, { art: 'fanbox' });
    g.at(0.45, 0.822, 0.22, () => g.print(0.16, 0.1, 0, 0, 0, sheet('label'), 0.6), -0.2, -Math.PI / 2);
  },

  pallet(g) {
    const b = (w, h, d, x, y, z) => g.box(w, h, d, x, y, z, S.wood, { bev: 0.003 });
    for (const z of [-0.45, 0, 0.45]) { b(1.2, 0.018, 0.1, 0, 0, z); b(1.2, 0.018, 0.1, 0, 0.096, z); for (const x of [-0.53, 0, 0.53]) b(0.12, 0.078, 0.1, x, 0.018, z); }
    for (let i = 0; i < 7; i++) b(0.11, 0.018, 1.0, -0.54 + i * 0.18, 0.114, 0);
    const r = seeded(5);
    for (let l = 0; l < 2; l++) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { if (l === 1 && i === 2 && j === 1) continue; carton(g, 0.36, 0.34, 0.4, -0.385 + i * 0.385, 0.133 + l * 0.342, -0.22 + j * 0.44, { ry: (r() - 0.5) * 0.05, art: 'fanbox' }); }
  },

  box(g) {
    carton(g, 0.5, 0.38, 0.4, -0.12, 0, -0.17, { ry: 0.05 }); carton(g, 0.5, 0.38, 0.4, -0.1, 0.381, -0.16, { ry: -0.04 }); carton(g, 0.46, 0.34, 0.38, -0.13, 0.762, -0.17, { ry: 0.09, art: 'cartonB' });
    carton(g, 0.42, 0.32, 0.36, 0.14, 0, 0.21, { ry: -0.16, art: 'cartonB', dark: true });
    for (let i = 0; i < 5; i++) g.at(0.315 + i * 0.009, 0, -0.2, () => g.box(0.006, 0.72, 0.56, 0, 0, 0, i % 2 ? S.carton : S.cartonDk, { bev: 0.001 }), 0, 0, 0.06);
  },

  whiteboard(g) {
    g.box(1.6, 1.0, 0.018, 0, 1.0, -0.03, S.white, { bev: 0.002 });
    for (const s of [-1, 1]) g.box(0.026, 1.05, 0.03, s * 0.8, 0.975, -0.025, S.steel); g.box(1.626, 0.026, 0.03, 0, 1.99, -0.025, S.steel); g.box(1.626, 0.026, 0.03, 0, 0.975, -0.025, S.steel);
    g.box(0.5, 0.012, 0.05, 0.4, 0.965, 0.015, S.steel);
    const z = -0.0195; g.print(0.46, 0.65, -0.5, 1.52, z, sheet('orders'), 0.75); g.print(0.46, 0.65, 0.02, 1.52, z, sheet('safety'), 0.75); g.print(0.44, 0.33, 0.52, 1.68, z, sheet('schedule'), 0.75); g.print(0.21, 0.29, 0.42, 1.32, z, sheet('manual'), 0.75); g.print(0.21, 0.29, 0.66, 1.3, z, sheet('manual'), 0.75);
    for (const [x, y] of [[-0.68, 1.82], [-0.32, 1.82], [-0.16, 1.82], [0.2, 1.82], [0.34, 1.82], [0.7, 1.82], [0.42, 1.45], [0.66, 1.43]]) g.at(x, y, z, () => g.cyl(0.012, 0.007, 0, 0, 0, S.red, { seg: 12 }), 0, Math.PI / 2);
    for (let i = 0; i < 3; i++) g.at(0.28 + i * 0.1, 0.984, 0.015, () => g.cyl(0.008, 0.13, 0, 0, 0, [S.blue, S.red, S.black][i], { seg: 8 }), Math.PI / 2, Math.PI / 2);
  },

  trash(g) {
    for (const [x, s] of [[-0.11, S.blue], [0.12, S.grey]]) {
      g.lathe([[0, 0], [0.092, 0], [0.108, 0.5], [0.114, 0.51], [0.114, 0.54], [0.1, 0.545], [0.096, 0.5]], x, 0, 0, s, { seg: 24 });
      g.lathe([[0.118, 0.535], [0.118, 0.56], [0.07, 0.62], [0, 0.63]], x, 0, 0, s, { seg: 24, sharp: false });
      g.at(x, 0.3, 0.105, () => g.print(0.09, 0.09, 0, 0, 0, sheet('recycle'), 0.5), 0, -0.03);
    }
  },

  door(g) {
    g.box(0.06, 2.12, 0.12, -0.5, 0, 0, S.grey); g.box(0.06, 2.12, 0.12, 0.5, 0, 0, S.grey); g.box(1.06, 0.06, 0.12, 0, 2.1, 0, S.grey);
    g.box(0.94, 2.08, 0.045, 0, 0.012, 0.005, surf('#c9cdc6', 0.4), { max: 0.25 });
    g.box(0.2, 0.62, 0.05, 0.2, 1.2, 0.006, S.black, { bev: 0.004 }); g.box(0.17, 0.59, 0.053, 0.2, 1.215, 0.006, surf('#5b6a72', 0.08), { bev: 0 });
    g.box(0.05, 0.16, 0.012, -0.39, 0.97, 0.032, S.steel); g.rod([-0.39, 1.05, 0.03], [-0.39, 1.05, 0.08], 0.009, S.chrome); g.rod([-0.39, 1.05, 0.08], [-0.27, 1.05, 0.08], 0.009, S.chrome);
    g.box(0.24, 0.05, 0.05, 0.28, 1.99, 0.05, S.grey); g.rod([0.2, 2.02, 0.07], [-0.02, 2.06, 0.16], 0.006, S.steel); g.box(0.9, 0.16, 0.003, 0, 0.02, 0.029, S.steel, { bev: 0 });
    g.print(0.3, 0.09, -0.12, 1.55, 0.0285, sheet('door'), 0.5);
    g.box(0.4, 0.17, 0.035, 0, 2.28, 0.0, S.white); g.patch([-0.19, 2.29, 0.0185], [0.38, 0, 0], [0, 0.15, 0], { c: [0.2, 0.7, 0.4], r: 0.4, m: 1, t: MAT.PRINT }, { rect: sheet('exit') });
  },

  table(g) {
    frameTable(g, 1.4, 0.8, 0.75);
    g.box(0.3, 0.16, 0.2, -0.48, 0.75, -0.2, S.blue); g.print(0.16, 0.1, -0.48, 0.83, -0.0985, sheet('label'), 0.6);
    g.at(0.05, 0.7505, 0.1, () => g.print(0.52, 0.325, 0, 0, 0, sheet('mat'), 0.65), 0.03, -Math.PI / 2);
    for (let i = 0; i < 6; i++) g.at(0.36 + (i % 2) * 0.12, 0.751 + Math.floor(i / 2) * 0.046, -0.2, () => g.box(0.11, 0.045, 0.17, 0, 0, 0, S.white, { bev: 0.002 }), 0.02 * i);
    g.at(0.08, 0.752, 0.1, () => { for (let i = 0; i < 5; i++) g.at(-0.12 + i * 0.055, 0.001 + i * 0.0015, 0.01 * i, () => g.box(0.15, 0.002, 0.21, 0, 0, 0, S.paper, { bev: 0 }), 0.15 * i); });
    g.lathe([[0.038, 0], [0.058, 0], [0.058, 0.048], [0.038, 0.048], [0.038, 0]], 0.52, 0.75, 0.16, S.tape, { seg: 26 });
    carton(g, 0.46, 0.4, 0.4, 0.36, 0.212, 0, {}); carton(g, 0.4, 0.3, 0.38, -0.3, 0.212, 0, { open: true });
    stool(g, -0.3, 0.46, 0.4); stool(g, 0.4, -0.46, 1.2);
  },

  buckets(g) {
    bucket(g, -0.2, -0.18, { lid: true }); bucket(g, 0.17, -0.2, { fill: 0.72 }); bucket(g, -0.04, 0.19, { fill: 0.82 }); bucket(g, -0.2, -0.18, { y: 0.382, lid: true });
    g.at(0.3, 0, 0.18, () => { // paper sack of feed, slumped
      g.lathe([[0, 0], [0.11, 0.01], [0.14, 0.06], [0.135, 0.28], [0.1, 0.36], [0.03, 0.41], [0.05, 0.45], [0, 0.45]], 0, 0, 0, S.paper, { sharp: false, seg: 12 });
      g.print(0.17, 0.21, 0, 0.18, 0.137, sheet('sack'), 0.8);
    }, 0.5);
  },

  shelf(g) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(0.04, 1.8, 0.04, sx * 0.78, 0, sz * 0.22, S.rack);
    for (const y of [0.08, 0.64, 1.2, 1.76]) g.box(1.58, 0.035, 0.48, 0, y, 0, S.steel);
    const r = seeded(7); for (const y of [0.116, 0.676, 1.236]) for (let i = 0; i < 3; i++) carton(g, 0.42, 0.3 + r() * 0.1, 0.38, -0.5 + i * 0.5, y, 0, { ry: (r() - 0.5) * 0.1, art: i % 2 ? 'cartonB' : 'cartonA', dark: r() > 0.7 });
  },

  cabinet(g) {
    g.box(0.5, 1.32, 0.58, 0, 0, -0.01, S.ivory);
    for (let i = 0; i < 4; i++) { g.box(0.47, 0.3, 0.014, 0, 0.04 + i * 0.315, 0.286, S.ivory); g.box(0.12, 0.018, 0.02, 0, 0.24 + i * 0.315, 0.298, S.chrome); g.print(0.08, 0.05, 0, 0.29 + i * 0.315 - 0.12, 0.2945, sheet('label'), 0.7); }
  },

  chair(g) { officeChair(g); },

  plant(g) {
    g.lathe([[0, 0], [0.14, 0], [0.18, 0.28], [0.195, 0.28], [0.195, 0.32], [0.175, 0.32], [0.17, 0.28], [0, 0.28]], 0, 0, 0, S.terracotta, { seg: 24 }); g.cyl(0.168, 0.004, 0, 0.28, 0, S.soil);
    const r = seeded(4);
    for (let i = 0; i < 26; i++) g.at((r() - 0.5) * 0.1, 0.28, (r() - 0.5) * 0.1, () => { const h = 0.45 + r() * 0.45; for (let k = 0; k < 4; k++) { const w = 0.045 * (1 - k / 4.5); g.at(0, h * k / 4, 0.02 * k * k, () => { g.patch([-w, 0, 0], [2 * w, 0, 0], [0, h / 4, 0.012 * k], S.leaf, { max: 9 }); g.patch([w, 0, -0.001], [-2 * w, 0, 0], [0, h / 4, 0.012 * k], S.leaf, { max: 9 }); }); } }, r() * 6.28, 0.15 + r() * 0.35);
  },
};

export const REAL_TYPES = Object.keys(P);

/** Builds one prop type; anything without a detailed model becomes a plain box of its size. */
export function buildRealProp(type, size = [0.8, 0.6]) {
  const g = new Geo();
  if (P[type]) P[type](g); else { g.box(size[0], 0.9, size[1], 0, 0, 0, S.ivory, { bev: 0.01 }); g.box(size[0] + 0.04, 0.03, size[1] + 0.04, 0, 0.9, 0, S.top); }
  return g;
}
export { GLOW, PAINT };
