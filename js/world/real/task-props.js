// Tools, parts and goods the student handles in the close-ups, modelled in code at real size (metres).
// Each one draws around the spot it is held or rests by; that spot is noted beside it.
import { MAT, surf, seeded } from './geo.js';
import { S, carton, tray } from './workshop-props.js';
import { FAN, fanBase, fanPole, fanMotor, fanBlades, fanGuard } from './fan-parts.js';

const { CARTON, WOOD, METAL, RUBBER, FABRIC, GLOW, PRINT } = MAT;
const HALF = Math.PI / 2;
export const C = {
  foam: surf('#f1f1ec', 0.92), kraft: surf('#b98e5f', 0.88, 0, CARTON), kraftIn: surf('#c49a6c', 0.9, 0, CARTON), tape: surf('#b98743', 0.16), clear: surf('#dfeaf0', 0.1), film: surf('#e6f0f4', 0.12),
  red: surf('#c0271f', 0.32), redGlow: surf('#ff2a18', 0.3, 1, GLOW), amberGlow: surf('#ff9a1c', 0.3, 1, GLOW), greenGlow: surf('#33e070', 0.3, 1, GLOW), redOff: surf('#5c1a15', 0.2), amberOff: surf('#70491a', 0.2), greenOff: surf('#1b5233', 0.2),
  glove: surf('#d98a2b', 0.75, 0, FABRIC), cuff: surf('#a7aeb4', 0.9, 0, FABRIC), palm: surf('#4b5157', 0.7, 0, RUBBER), navy: surf('#2f4662', 0.9, 0, FABRIC), trousers: surf('#3b4148', 0.92, 0, FABRIC), skin: surf('#cdb7a0', 0.5), hiviz: surf('#d9e021', 0.7, 0, FABRIC), silver: surf('#c9ced0', 0.25),
  boot: surf('#4a3426', 0.55), sole: surf('#1c1c1d', 0.85, 0, RUBBER), steel: S.steel, chrome: S.chrome, dark: S.dark, black: S.black, white: S.white, wood: S.wood, ply: S.ply, yellow: surf('#e6ac12', 0.36), helmet: surf('#f0b51e', 0.22), lens: surf('#5e8ea6', 0.05), pink: surf('#d98aa2', 0.6),
  bolt: surf('#6b7278', 0.42, 1, METAL), brass: surf('#c8a55a', 0.3, 1, METAL), cable: surf('#e8e8e6', 0.5), phone: surf('#15181b', 0.12), straw: surf('#c49a3c', 0.9, 0, WOOD), rag: surf('#9aa0a4', 0.95, 0, FABRIC), oil: surf('#5d554a', 0.6, 0, FABRIC),
};
export { FAN };

// ---------------------------------------------------------------- the fan
export const parts = {
  base: fanBase, pole: fanPole, motor: fanMotor, blade: g => fanBlades(g), guard: g => fanGuard(g),
  bladeRed: g => fanBlades(g, surf('#d4574a', 0.26)),
};
/** whole fan, from its base; upto = how many pieces are on (3 = no blades, no guard) */
export function wholeFan(g, upto = 5) {
  fanBase(g); if (upto > 1) g.at(0, FAN.pole, 0, () => fanPole(g)); if (upto > 2) g.at(0, FAN.mid, 0, () => { fanMotor(g); if (upto > 3) fanBlades(g); if (upto > 4) fanGuard(g); });
}
/** screw: origin under the head, the head points up (+Y) */
export function screw(g, k = 1) {
  g.at(0, 0, 0, () => {
    g.lathe([[0, 0], [0.0085 * k, 0], [0.0088 * k, 0.0012 * k], [0.0072 * k, 0.0042 * k], [0.003 * k, 0.0052 * k], [0, 0.0052 * k]], 0, 0, 0, C.chrome, { seg: 20 });
    g.box(0.0105 * k, 0.0008 * k, 0.0019 * k, 0, 0.0049 * k, 0, C.black, { bev: 0 }); g.box(0.0019 * k, 0.0008 * k, 0.0105 * k, 0, 0.00495 * k, 0, C.black, { bev: 0 });
    for (let i = 0; i < 8; i++) g.lathe([[0.0032 * k, -0.0032 * (i + 1) * k], [0.0046 * k, (-0.0032 * (i + 1) + 0.0016) * k], [0.0032 * k, -0.0032 * i * k]], 0, 0, 0, C.steel, { seg: 12 });
    g.lathe([[0, -0.031 * k], [0.0032 * k, -0.0256 * k]], 0, 0, 0, C.steel, { seg: 12 });
  });
}
function tiny(g, k) { g.lathe([[0, 0], [0.0088 * k, 0], [0.0068 * k, 0.005 * k], [0, 0.005 * k]], 0, 0, 0, C.chrome, { seg: 10 }); g.lathe([[0, -0.031 * k], [0.0038 * k, -0.026 * k], [0.0038 * k, 0]], 0, 0, 0, C.steel, { seg: 7 }); }
/** hexagon bolt, lying about its middle */
export function bolt(g) { g.at(0, 0, 0, () => { g.lathe([[0, 0], [0.021, 0], [0.021, 0.013], [0.018, 0.015], [0, 0.015]], 0, 0.03, 0, C.bolt, { seg: 6 }); g.cyl(0.011, 0.066, 0, -0.036, 0, C.bolt, { seg: 16 }); for (let i = 0; i < 9; i++) g.lathe([[0.011, 0], [0.0124, 0.0022], [0.011, 0.0044]], 0, -0.034 + i * 0.0045, 0, C.bolt, { seg: 14 }); }); }
/** screwdriver: origin = its tip, the handle goes up */
export function driver(g) {
  g.lathe([[0, 0], [0.0022, 0.0015], [0.0036, 0.012], [0.0036, 0.105], [0.006, 0.108], [0.006, 0.114]], 0, 0, 0, C.chrome, { seg: 12 });
  g.lathe([[0.006, 0.112], [0.013, 0.114], [0.0165, 0.126], [0.0135, 0.142], [0.0165, 0.165], [0.0172, 0.198], [0.014, 0.214], [0, 0.217]], 0, 0, 0, C.red, { sharp: false, seg: 18 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; g.rod([Math.sin(a) * 0.0165, 0.158, Math.cos(a) * 0.0165], [Math.sin(a) * 0.0168, 0.2, Math.cos(a) * 0.0168], 0.0022, C.black, { seg: 6 }); }
}

// ---------------------------------------------------------------- bins, trays and carts
/** open parts bin, tipped forward so its contents show; origin = middle of its floor */
export function partsBin(g, c) { tray(g, 0.27, 0.15, 0.36, 0, 0, 0, c); }
export const binPile = { // what is heaped in each bin, seen from the front
  base: g => [0, 1].forEach(i => g.at(0, 0.03 + i * 0.05, -0.02, () => fanBase(g), 0.4 * i, 0.35)),
  pole: g => { for (let i = 0; i < 5; i++) g.at(-0.085 + i * 0.042, 0.03, 0.12, () => fanPole(g), 0, -1.35, 0); },
  motor: g => [[-0.065, 0.06], [0.065, 0.06], [0, 0.13]].forEach(([x, y]) => g.at(x, y, 0, () => fanMotor(g), x * 4, -0.5)),
  blade: g => [0, 1, 2].forEach(i => g.at(0, 0.03 + i * 0.028, -0.02, () => fanBlades(g), i, -HALF + 0.35)),
  red: g => [0, 1, 2].forEach(i => g.at(0, 0.03 + i * 0.028, -0.02, () => parts.bladeRed(g), i, -HALF + 0.35)),
  guard: g => [0, 1].forEach(i => g.at(0, 0.05 + i * 0.05, -0.02, () => fanGuard(g, { fine: false }), 0, -0.95)),
  screw: (g) => { const r = seeded(9); for (let i = 0; i < 70; i++) { const a = (r() - 0.5) * 0.22; const b = (r() - 0.5) * 0.28; g.at(a, 0.012 + r() * 0.05 * (1 - Math.abs(a) * 5), b, () => tiny(g, 1.25), r() * 6, r() * 3, r() * 3); } },
  bolt: (g) => { const r = seeded(5); for (let i = 0; i < 20; i++) { const a = (r() - 0.5) * 0.19; const b = (r() - 0.5) * 0.26; g.at(a, 0.025 + r() * 0.06 * (1 - Math.abs(a) * 5), b, () => bolt(g), r() * 6, 1.2 + r(), r() * 3); } },
};
/** plastic crate; origin = middle of its floor */
export function crate(g, w = 0.46, h = 0.22, d = 0.32, c = S.blue) {
  const t = 0.006; g.box(w, t, d, 0, 0, 0, c, { bev: 0.001 });
  for (const s of [-1, 1]) {
    g.box(w, h * 0.34, t, 0, 0, s * (d / 2), c, { bev: 0.001 }); g.box(w, h * 0.2, t, 0, h * 0.8, s * (d / 2), c, { bev: 0.001 }); g.box(t, h * 0.34, d, s * (w / 2), 0, 0, c, { bev: 0.001 }); g.box(t, h * 0.14, d, s * (w / 2), h * 0.86, 0, c, { bev: 0.001 });
    const n = 9; for (let i = 0; i <= n; i++) g.box(0.012, h * 0.5, t, -w / 2 + 0.006 + (w - 0.012) * i / n, h * 0.32, s * (d / 2), c, { bev: 0.001 }); for (let i = 1; i < 6; i++) g.box(t, h * 0.54, 0.012, s * (w / 2), h * 0.33, -d / 2 + d * i / 6, c, { bev: 0.001 });
    g.box(w + 0.02, 0.012, 0.016, 0, h - 0.012, s * (d / 2 + 0.005), c, { bev: 0.003 }); g.box(0.016, 0.012, d + 0.02, s * (w / 2 + 0.005), h - 0.012, 0, c, { bev: 0.003 });
  }
}
/** trolley with one or two decks; origin on the floor */
export function trolley(g, w, d, decks, { frame = S.blue, top = S.steel, post = null, handle = 1 } = {}) {
  const hi = post ?? decks[decks.length - 1];
  for (const y of decks) { g.box(w, 0.02, d, 0, y - 0.02, 0, top, { bev: 0.004 }); g.box(w + 0.012, 0.045, 0.012, 0, y - 0.045, d / 2, frame, { bev: 0.003 }); g.box(w + 0.012, 0.045, 0.012, 0, y - 0.045, -d / 2, frame, { bev: 0.003 }); for (const s of [-1, 1]) g.box(0.012, 0.045, d, s * w / 2, y - 0.045, 0, frame, { bev: 0.003 }); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (w / 2 - 0.02); const z = sz * (d / 2 - 0.02); if (hi > 0.2) g.box(0.03, hi - 0.1, 0.03, x, 0.1, z, frame, { bev: 0.004 });
    g.at(x - sx * 0.03, 0, z - sz * 0.02, () => { g.box(0.03, 0.05, 0.036, 0, 0.062, 0, C.steel, { bev: 0.002 }); g.at(-0.012, 0.042, 0, () => g.cyl(0.042, 0.024, 0, 0, 0, S.rubber, { seg: 20 }), 0, 0, -HALF); });
  }
  if (handle) { const x = handle * (w / 2 + 0.02); const y = decks[decks.length - 1]; g.tube([[x, y - 0.1, -d / 2 + 0.04], [x, y + 0.5, -d / 2 + 0.04], [x, y + 0.56, -d / 2 + 0.1], [x, y + 0.56, d / 2 - 0.1], [x, y + 0.5, d / 2 - 0.04], [x, y - 0.1, d / 2 - 0.04]], 0.013, frame, { seg: 10 }); }
}
/** clipboard board behind a printed page of w × h, facing +Z */
export function clipboard(g, w, h) {
  g.box(w + 0.03, h + 0.05, 0.005, 0, -h / 2 - 0.02, -0.0055, surf('#6f4a2c', 0.55, 0, WOOD), { bev: 0.002 }); g.box(0.11, 0.026, 0.012, 0, h / 2 - 0.004, 0.0005, C.steel, { bev: 0.004 }); g.at(0, h / 2 + 0.03, 0.006, () => g.ring(0.012, 0.003, 0, 0, 0, C.chrome, { seg: 16 }));
}
/** walkie-talkie standing on its foot */
export function radio(g) {
  g.box(0.06, 0.118, 0.032, 0, 0, 0, C.black, { bev: 0.007 }); g.box(0.05, 0.05, 0.006, 0, 0.012, 0.0155, C.dark, { bev: 0.003 }); for (let i = 0; i < 5; i++) g.box(0.034, 0.0032, 0.003, 0, 0.02 + i * 0.0075, 0.0185, C.black, { bev: 0 });
  g.box(0.036, 0.02, 0.003, 0, 0.08, 0.0155, surf('#8fcf9e', 0.2, 0, GLOW), { bev: 0 }); g.lathe([[0.0065, 0.112], [0.006, 0.13], [0.0045, 0.2], [0, 0.202]], -0.019, 0, 0, C.black, { seg: 12 }); g.cyl(0.0075, 0.016, 0.004, 0.117, 0, C.dark, { seg: 14 }); g.cyl(0.006, 0.012, 0.021, 0.117, 0, C.yellow, { seg: 14 }); g.box(0.006, 0.036, 0.016, -0.0315, 0.062, 0, C.yellow, { bev: 0.002 });
}

// ---------------------------------------------------------------- inspection
/** magnifier: origin = middle of the glass, facing +Z */
export function magnifier(g, r = 0.05) { g.ring(r + 0.004, 0.0055, 0, 0, 0, C.dark, { seg: 48, side: 10 }); g.ring(r, 0.0022, 0, 0, 0.004, C.chrome, { seg: 48, side: 6 }); g.rod([r * 0.74, -r * 0.74, 0], [r * 0.98, -r * 0.98, 0], 0.005, C.chrome, { seg: 12 }); g.rod([r * 0.94, -r * 0.94, 0], [r * 2.05, -r * 2.05, 0], 0.0095, C.black, { seg: 14 }); }
/** low red tray for rejects; origin = middle of its floor */
export function rejectTray(g, w = 0.34, d = 0.34) { const t = 0.006; g.box(w, t, d, 0, 0, 0, C.red); for (const s of [-1, 1]) { g.box(w, 0.07, t, 0, 0, s * d / 2, C.red, { bev: 0.002 }); g.box(t, 0.07, d, s * w / 2, 0, 0, C.red, { bev: 0.002 }); } }

// ---------------------------------------------------------------- packing
export const BOX = { w: 0.42, h: 0.5, d: 0.32 };
/** box walls and floor without flaps; origin = middle of the floor */
export function boxBody(g, { w, h, d } = BOX) { const t = 0.005; const o = { bev: 0.001 }; g.box(w, t, d, 0, 0, 0, C.kraft, o); g.box(w, h, t, 0, 0, d / 2 - t / 2, C.kraft, o); g.box(w, h, t, 0, 0, -d / 2 + t / 2, C.kraft, o); for (const s of [-1, 1]) g.box(t, h, d - 2 * t, s * (w / 2 - t / 2), 0, 0, C.kraft, o); }
/** a flap that turns on its hinge at the origin and reaches towards +X; len along Z */
export function flap(g, reach, len) { g.box(reach, 0.005, len, reach / 2, -0.005, 0, C.kraft, { bev: 0.001 }); }
/** the same box still flat, lying on the table */
export function flatBox(g, { w, h, d } = BOX) { g.box(w + d, 0.011, h + d * 0.5, 0, 0, 0, C.kraft, { bev: 0.002 }); for (const s of [-1, 1]) { g.box(w + d, 0.0004, 0.004, 0, 0.0112, s * h / 2, S.cartonDk, { bev: 0 }); } g.box(0.004, 0.0004, h + d * 0.5, w / 2 - d / 2, 0.0112, 0, S.cartonDk, { bev: 0 }); for (const s of [-1, 1]) g.box(0.006, 0.0006, d * 0.25, w / 2 - d / 2, 0.0112, s * (h / 2 + d * 0.125), C.black, { bev: 0 }); }
/** white foam side block with a hollow for the fan; origin = middle of its floor */
export function foamBlock(g) { g.box(0.06, 0.1, 0.28, 0, 0, 0, C.foam, { bev: 0.004 }); g.box(0.06, 0.1, 0.28, 0, 0.32, 0, C.foam, { bev: 0.004 }); g.box(0.034, 0.224, 0.28, 0.013, 0.098, 0, C.foam, { bev: 0.004 }); const r = seeded(3); for (let i = 0; i < 26; i++) g.cyl(0.004 + r() * 0.004, 0.0006, (r() - 0.5) * 0.045, 0.42, (r() - 0.5) * 0.25, surf('#e2e3de', 0.95), { seg: 7 }); }
/** tape gun: origin = the blade edge that touches the box; the roll is above it */
export function tapeGun(g) { g.at(0, 0.058, 0.0, () => { g.at(-0.026, 0, 0, () => g.lathe([[0.038, 0], [0.056, 0], [0.056, 0.05], [0.038, 0.05], [0.038, 0]], 0, 0, 0, C.tape, { seg: 34 }), 0, 0, -HALF); for (const s of [-1, 1]) g.at(s * 0.029 - 0.002, 0, 0, () => g.cyl(0.04, 0.004, 0, 0, 0, S.blue, { seg: 26 }), 0, 0, -HALF); }); g.box(0.052, 0.012, 0.05, 0, 0.004, -0.03, S.blue, { bev: 0.003 }); g.box(0.052, 0.006, 0.004, 0, 0, -0.056, C.steel, { bev: 0 }); g.at(0, 0.09, 0.045, () => g.box(0.03, 0.12, 0.028, 0, 0, 0, S.blue, { bev: 0.009 }), 0, 0.55); }
/** folded booklet w × h lying flat, the cover is a sheet laid on top */
export function booklet(g, w = 0.15, d = 0.21) { for (let i = 0; i < 3; i++) g.box(w - i * 0.001, 0.0015, d - i * 0.001, 0, i * 0.0016, 0, S.paper, { bev: 0 }); }

// ---------------------------------------------------------------- loading
/** carton with a weight label panel (label itself is a sheet put on by the kit) */
export function cargo(g, w, h, d, seed = 1) { carton(g, w, h, d, 0, 0, 0, { art: seed % 2 ? 'cartonA' : 'cartonB', dark: seed > 2 }); }
/** film on its core, upright; origin = middle */
export function filmRoll(g) { g.lathe([[0.02, -0.24], [0.047, -0.24], [0.049, -0.236], [0.049, 0.236], [0.047, 0.24], [0.02, 0.24]], 0, 0, 0, surf('#cfdde2', 0.12), { seg: 32 }); g.lathe([[0.016, -0.3], [0.022, -0.3], [0.022, 0.3], [0.016, 0.3]], 0, 0, 0, C.kraft, { seg: 22 }); for (const s of [-1, 1]) g.cyl(0.018, 0.07, 0, s * 0.3 - (s < 0 ? 0.07 : 0), 0, C.black, { seg: 16 }); }
/** wound film round a stack w × d, 1 m tall (the kit squeezes it to height) */
export function filmWrap(g, w, d) { const s = C.film; const r = seeded(8); for (const [x, z, a, l] of [[0, d / 2, 0, w], [0, -d / 2, Math.PI, w], [w / 2, 0, HALF, d], [-w / 2, 0, -HALF, d]]) g.at(x, 0, z, () => { g.skin((u, v) => [(u - 0.5) * l, v, 0.002 * Math.sin(u * 40 + v * 22) + 0.0015 * Math.sin(v * 70 - u * 9)], 24, 24, s); for (let i = 0; i < 9; i++) { const y = 0.04 + i * 0.1 + r() * 0.02; g.skin((u, v) => [(u - 0.5) * l, y + v * 0.045 + (u - 0.5) * 0.05, 0.005], 2, 1, s); } }, a); }

// ---------------------------------------------------------------- conveyor
/** yellow stop station with a hole for the button; origin = its middle, facing +Z */
export function stopBox(g) { g.box(0.15, 0.2, 0.08, 0, -0.1, -0.04, C.yellow, { bev: 0.008 }); g.at(0, 0.015, 0, () => g.lathe([[0.052, 0], [0.052, 0.003], [0.036, 0.004], [0.034, 0.012], [0.02, 0.012]], 0, 0, 0, C.yellow, { seg: 32 }), 0, HALF); g.at(0, 0.015, 0, () => g.cyl(0.016, 0.03, 0, 0, 0, C.dark, { seg: 18 }), 0, HALF); for (const x of [-1, 1]) for (const y of [-1, 1]) g.at(x * 0.062, y * 0.087, 0, () => g.cyl(0.005, 0.002, 0, 0, 0, C.steel, { seg: 10 }), 0, HALF); }
export function stopCap(g) { g.at(0, 0, 0, () => g.lathe([[0.016, 0], [0.036, 0.002], [0.041, 0.01], [0.039, 0.022], [0.026, 0.03], [0, 0.033]], 0, 0, 0, C.red, { sharp: false, seg: 36 }), 0, HALF); }
/** signal tower without its lit lenses; origin = foot of the pole */
export function tower(g) { g.cyl(0.012, 0.42, 0, 0, 0, C.steel, { seg: 14 }); g.cyl(0.03, 0.014, 0, 0, 0, C.dark, { seg: 18 }); g.cyl(0.033, 0.02, 0, 0.42, 0, C.dark, { seg: 24 }); ['greenOff', 'amberOff', 'redOff'].forEach((c, i) => { g.cyl(0.031, 0.062, 0, 0.44 + i * 0.066, 0, C[c], { seg: 24 }); g.cyl(0.033, 0.004, 0, 0.502 + i * 0.066, 0, C.dark, { seg: 24 }); }); g.lathe([[0.033, 0], [0.033, 0.008], [0.02, 0.016], [0, 0.017]], 0, 0.638, 0, C.dark, { seg: 24 }); }
export const towerLens = i => g => g.lathe([[0.0318, 0], [0.0318, 0.062]], 0, 0.44 + i * 0.066, 0, [C.greenGlow, C.amberGlow, C.redGlow][i], { seg: 24 });
/** low bars that show the belt moving: n bars, gap apart, lying on y = 0 */
export function cleats(g, n, gap, d) { for (let i = 0; i < n; i++) { g.box(0.012, 0.004, d, i * gap, 0, 0, surf('#3a4045', 0.6, 0, RUBBER), { bev: 0.0015 }); } }
/** where two belts meet: a dark gap with a roller */
export function beltJoint(g, d) { g.box(0.075, 0.003, d, 0, 0, 0, surf('#060708', 0.9), { bev: 0 }); g.at(0, -0.01, -d / 2, () => g.cyl(0.02, d, 0, 0, 0, C.chrome, { seg: 20 }), 0, HALF); for (const s of [-1, 1]) g.box(0.008, 0.006, d, s * 0.041, 0, 0, C.steel, { bev: 0.002 }); }

// ---------------------------------------------------------------- people: a dressing dummy and a coworker's arm
/** A plain shop dummy in work clothes, 1.72 m, standing on its stand. */
/** the stand's bare hands, apart from the body so that gloves can take their place */
export const dummyHands = (g) => { for (const s of [-1, 1]) hand(g, s * 0.262, 0.79, 0.024, s, C.skin); };
export function dummy(g) {
  const k = C.skin;
  g.cyl(0.21, 0.012, 0, 0, 0, C.steel, { seg: 40 }); g.rod([0, 0.01, -0.06], [0, 0.6, -0.04], 0.01, C.steel, { seg: 10 });
  g.loft([[0, 1.44, -0.005, 0.047, 0.05], [0, 1.5, 0.004, 0.044, 0.048], [0, 1.54, 0.012, 0.052, 0.064], [0, 1.58, 0.014, 0.068, 0.084], [0, 1.63, 0.01, 0.0765, 0.094], [0, 1.68, 0.004, 0.0745, 0.092], [0, 1.715, 0, 0.056, 0.07], [0, 1.735, 0, 0.026, 0.032], [0, 1.738, 0, 0.001, 0.001]], k, { seg: 28 }); // head
  g.loft([[0, 1.585, 0.106, 0.011, 0.004], [0, 1.6, 0.108, 0.012, 0.012], [0, 1.625, 0.1, 0.008, 0.01], [0, 1.65, 0.094, 0.005, 0.006]], k, { seg: 10 }); for (const s of [-1, 1]) g.loft([[s * 0.077, 1.585, 0.0, 0.006, 0.01], [s * 0.081, 1.61, -0.002, 0.008, 0.017], [s * 0.08, 1.64, -0.002, 0.006, 0.015]], k, { seg: 10 });
  g.loft([[0, 0.79, 0, 0.183, 0.126], [0, 0.8, 0, 0.187, 0.13], [0, 0.95, 0, 0.18, 0.124], [0, 1.06, 0.004, 0.166, 0.112], [0, 1.2, 0.01, 0.186, 0.122], [0, 1.31, 0.006, 0.2, 0.118], [0, 1.385, -0.004, 0.19, 0.096], [0, 1.425, -0.006, 0.12, 0.074], [0, 1.45, -0.004, 0.068, 0.062], [0, 1.47, -0.002, 0.066, 0.062]], C.navy, { seg: 32, box: 0.86 }); // jacket
  g.tube([[0, 0.8, 0.1305], [0, 0.95, 0.1245], [0, 1.06, 0.1165], [0, 1.2, 0.1325], [0, 1.31, 0.1245], [0, 1.385, 0.0925], [0, 1.43, 0.066]], 0.0024, C.chrome, { seg: 6 });
  g.loft([[0, 1.13, 0.0065, 0.181, 0.1195], [0, 1.175, 0.008, 0.1875, 0.1235]], C.silver, { seg: 32, box: 0.86 }); g.box(0.07, 0.075, 0.004, 0.1, 1.24, 0.112, C.navy, { bev: 0.002 });
  for (const s of [-1, 1]) {
    g.loft([[s * 0.262, 0.8, 0.022, 0.036, 0.04], [s * 0.263, 0.86, 0.02, 0.043, 0.047], [s * 0.257, 1.0, 0.01, 0.049, 0.053], [s * 0.247, 1.08, 0, 0.053, 0.056], [s * 0.236, 1.2, -0.004, 0.057, 0.06], [s * 0.216, 1.32, -0.004, 0.064, 0.066], [s * 0.18, 1.39, -0.004, 0.056, 0.056], [s * 0.13, 1.415, -0.004, 0.02, 0.04]], C.navy, { seg: 22 });
    g.loft([[s * 0.09, 0.1, -0.01, 0.062, 0.066], [s * 0.092, 0.2, -0.01, 0.063, 0.067], [s * 0.094, 0.45, 0, 0.068, 0.074], [s * 0.092, 0.65, 0.002, 0.078, 0.086], [s * 0.084, 0.84, 0, 0.086, 0.106], [s * 0.078, 0.93, 0, 0.084, 0.108]], C.trousers, { seg: 24 });
    foot(g, s * 0.095, 0.012, k);
  }
}
export function hand(g, x, y, z, s, c, f = 1) { // hanging relaxed, fingers down
  g.loft([[x, y - 0.1 * f, z + 0.006, 0.013 * f, 0.034 * f], [x, y - 0.06 * f, z + 0.004, 0.0165 * f, 0.042 * f], [x, y - 0.02, z, 0.0185 * f, 0.034 * f], [x, y + 0.03, z, 0.022 * f, 0.026 * f]], c, { seg: 16 });
  for (let i = 0; i < 4; i++) { const q = z - 0.024 * f + i * 0.0185 * f + 0.004; const l = [0.058, 0.072, 0.076, 0.066][i] * f; g.tube([[x, y - 0.085 * f, q], [x - s * 0.002, y - 0.085 * f - l * 0.5, q + 0.002], [x - s * 0.012, y - 0.085 * f - l, q + 0.002]], 0.0088 * f, c, { seg: 10, steps: 4 }); g.lathe([[0, -0.0088 * f], [0.0062 * f, -0.0062 * f], [0.0088 * f, 0]], x - s * 0.012, y - 0.085 * f - l, q + 0.002, c, { seg: 10, sharp: false }); }
  g.tube([[x - s * 0.004, y - 0.03, z + 0.028 * f], [x - s * 0.012, y - 0.065 * f, z + 0.05 * f], [x - s * 0.018, y - 0.1 * f, z + 0.052 * f]], 0.0105 * f, c, { seg: 10, steps: 4 });
}
function foot(g, x, y, c) { g.loft([[x, y, 0.045, 0.042, 0.112], [x, y + 0.02, 0.045, 0.046, 0.12], [x, y + 0.042, 0.03, 0.044, 0.1], [x, y + 0.065, 0.005, 0.039, 0.064], [x, y + 0.11, -0.008, 0.034, 0.042]], c, { seg: 22 }); }
/** glove pulled over the dummy's hand (same spots as hand()) */
export const gloveOn = s => (g) => { hand(g, s * 0.262, 0.79, 0.024, s, C.glove, 1.16); g.loft([[s * 0.262, 0.775, 0.024, 0.031, 0.037], [s * 0.262, 0.8, 0.023, 0.042, 0.046], [s * 0.262, 0.855, 0.021, 0.0485, 0.0525]], C.cuff, { seg: 22 }); };
/** loose glove lying on its back; origin = its middle */
export function glove(g, s = 1) { g.at(0, 0.018, 0.09, () => { hand(g, 0, 0, 0, s, C.glove, 1.16); g.loft([[0, -0.02, 0, 0.026, 0.037], [0, 0.03, 0, 0.026, 0.044], [0, 0.07, 0, 0.02, 0.047]], C.cuff, { seg: 22 }); }, HALF, 0, HALF); }
/** safety boot; origin = under the ankle on the sole, toe towards +Z */
export function boot(g, worn = false) { const t = worn ? 0.012 : 0; // worn: the shaft sits inside the trouser leg
  g.loft([[0, 0, 0.045, 0.05, 0.142], [0, 0.012, 0.045, 0.053, 0.146], [0, 0.024, 0.045, 0.052, 0.144]], C.sole, { seg: 30 }); g.loft([[0, 0.022, 0.045, 0.049, 0.138], [0, 0.05, 0.042, 0.0505, 0.134], [0, 0.078, 0.02, 0.048, 0.106], [0, 0.1, -0.012, 0.048, 0.07], [0, 0.15, -0.018, 0.0555 - t, 0.062 - t], [0, 0.185, -0.016, 0.066 - t * 1.6, 0.07 - t * 1.6], [0, 0.192, -0.016, 0.06 - t, 0.064 - t], [0, 0.17, -0.016, 0.05, 0.054]], C.boot, { seg: 30 });
  g.loft([[0, 0.024, 0.125, 0.0475, 0.0605], [0, 0.045, 0.122, 0.0475, 0.0605], [0, 0.066, 0.116, 0.04, 0.05], [0, 0.078, 0.108, 0.02, 0.028]], C.yellow, { seg: 26 }); for (let i = 0; i < 5; i++) { const y = 0.084 + i * 0.021; const z = 0.086 - i * 0.0155 * 1.4; g.tube([[-0.026, y, z - 0.008], [0, y + 0.004, z + 0.006], [0.026, y, z - 0.008]], 0.0027, C.yellow, { seg: 6 }); }
}
/** hard hat; origin = middle of its rim, brim towards +Z */
export function chinStrap(g) { g.tube([[-0.09, -0.005, 0.01], [-0.076, -0.07, 0.04], [0, -0.152, 0.07], [0.076, -0.07, 0.04], [0.09, -0.005, 0.01]], 0.0035, C.black, { seg: 6 }); }
export function helmet(g) {
  g.loft([[0, 0, 0, 0.101, 0.124], [0, 0.03, 0, 0.101, 0.124], [0, 0.07, -0.002, 0.092, 0.113], [0, 0.105, -0.004, 0.068, 0.084], [0, 0.124, -0.005, 0.034, 0.044], [0, 0.129, -0.005, 0.001, 0.001]], C.helmet, { seg: 36 });
  for (const x of [-0.03, 0, 0.03]) g.tube([[x, 0.06, 0.112], [x, 0.108, 0.076], [x, 0.131 - Math.abs(x) * 0.2, 0], [x, 0.108, -0.08], [x, 0.055, -0.117]], 0.006, C.helmet, { seg: 8 }); g.skin((u, v) => { const a = -Math.PI * 1.02 * (u - 0.5) * 1.06; const w = Math.max(0, Math.cos(a)); return [Math.sin(-a) * (0.1 + v * (0.012 + 0.006 * w)), 0.003 - v * 0.012 * w, Math.cos(a) * (0.122 + v * 0.05 * w)]; }, 28, 4, C.helmet, { two: true });
  g.loft([[0, -0.006, 0, 0.1035, 0.1265], [0, 0.006, 0, 0.1035, 0.1265]], C.helmet, { seg: 36 });
}
/** safety glasses; origin = the bridge, facing +Z */
export function goggles(g) { for (const s of [-1, 1]) { g.skin((u, v) => { const a = (u - 0.5) * 2; return [s * 0.036 + a * 0.032, (v - 0.5) * 0.044 * (1 - 0.28 * a * a), 0.006 - 0.012 * a * a - (s * a > 0 ? 0.02 * a * a : 0)]; }, 12, 8, C.lens, { two: true }); g.tube([[s * 0.006, 0.02, 0.002], [s * 0.036, 0.025, 0.006], [s * 0.068, 0.016, -0.024]], 0.0034, C.black, { seg: 8 }); g.tube([[s * 0.068, 0.014, -0.024], [s * 0.082, 0.012, -0.06], [s * 0.082, 0.006, -0.12], [s * 0.08, -0.014, -0.142]], 0.0038, C.black, { seg: 8 }); } g.rod([-0.008, 0.012, 0.003], [0.008, 0.012, 0.003], 0.0035, C.black); }
/** earphones wound round a phone, lying flat */
export function earphones(g) { g.box(0.074, 0.009, 0.15, 0, 0, 0, C.phone, { bev: 0.004 }); g.box(0.066, 0.0006, 0.138, 0, 0.009, 0, surf('#20303d', 0.06), { bev: 0 }); g.tube([[0, 0.006, 0.076], [0.02, 0.005, 0.11], [0.09, 0.004, 0.09], [0.1, 0.005, 0.0], [0.04, 0.014, -0.03], [-0.05, 0.014, 0.02], [-0.09, 0.005, 0.05], [-0.1, 0.005, -0.03]], 0.0017, C.cable, { seg: 6 }); for (const [x, z, a] of [[-0.1, -0.04, 0.4], [0.098, -0.02, -0.6]]) g.at(x, 0.01, z, () => { g.lathe([[0, 0], [0.008, 0.001], [0.009, 0.006], [0.005, 0.012], [0, 0.013]], 0, 0, 0, C.cable, { sharp: false, seg: 14 }); g.rod([0, 0.002, 0], [0.012, 0, 0.02], 0.003, C.cable); }, a, 0.7); }
/** pair of slippers, toes towards +Z */
export function slippers(g) { for (const s of [-1, 1]) g.at(s * 0.056, 0, 0, () => { g.loft([[0, 0, 0, 0.044, 0.128], [0, 0.014, 0, 0.046, 0.131], [0, 0.02, 0, 0.044, 0.128], [0, 0.02, 0, 0.001, 0.001]], C.pink, { seg: 26 }); g.skin((u, v) => { const a = (u - 0.5) * Math.PI; return [Math.sin(a) * 0.049, 0.012 + Math.cos(a) * (0.05 - v * 0.018), 0.01 + v * 0.09]; }, 14, 5, surf('#b35f7c', 0.6), { two: true }); }, s * 0.06); }
/** open rack for protective gear: three shelves, two things on each */
export function gearRack(g, w, d, ys) { for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(0.026, ys[ys.length - 1] + 0.34, 0.026, sx * w / 2, 0, sz * d / 2, S.rack); for (const y of ys) { g.box(w, 0.018, d, 0, y - 0.018, 0, C.steel); g.box(w, 0.036, 0.006, 0, y - 0.034, d / 2 + 0.012, S.rack, { bev: 0.002 }); } g.box(w, 0.026, 0.026, 0, ys[ys.length - 1] + 0.314, -d / 2, S.rack); }
/** forearm in a work sleeve with a gloved hand, reaching along +X; origin = finger tips */
export function arm(g, s = 1) { g.at(-0.19, 0, 0, () => { hand(g, 0, 0, 0, s, C.glove, 1.16); g.loft([[0, -0.02, 0, 0.026, 0.037], [0, 0.04, 0, 0.033, 0.044], [0, 0.07, 0, 0.034, 0.046]], C.cuff, { seg: 22 }); g.loft([[0, 0.05, 0, 0.037, 0.047], [0, 0.07, 0, 0.044, 0.052], [0, 0.2, 0, 0.051, 0.057], [0, 0.4, 0, 0.06, 0.066], [0, 0.62, 0, 0.066, 0.072]], C.navy, { seg: 22 }); g.loft([[0, 0.24, 0, 0.0545, 0.0605], [0, 0.28, 0, 0.056, 0.062]], C.silver, { seg: 22 }); }, 0, 0, HALF); }

// ---------------------------------------------------------------- tidying
/** wheelie-style open bin; origin on the floor */
export function bin(g, c) {
  const h = 0.58; const ring = (t, o = 0) => [0.155 + 0.035 * t + o, 0.14 + 0.03 * t + o]; const R = (y, o) => { const [a, b] = ring(y / h, o); return [0, y, 0, a, b]; };
  g.loft([[0, 0, 0, 0.15, 0.135], R(0.01, 0), R(0.2, 0), R(0.4, 0), R(h, 0)], c, { seg: 40, box: 0.45 }); g.loft([R(h - 0.03, 0.001), R(h - 0.028, 0.012), R(h, 0.012), R(h, -0.006)], c, { seg: 40, box: 0.45 });
  g.skin((u, v) => { const a = u * Math.PI * 2; const [p, q] = ring(1 - v * 0.8, -0.008); const e = 0.45; const f = t => Math.sign(t) * Math.abs(t) ** e; return [p * f(Math.sin(a)), h - v * 0.46, q * f(Math.cos(a))]; }, 40, 6, surf('#1b1d1f', 0.8)); g.box(0.26, 0.004, 0.22, 0, 0.12, 0, surf('#101112', 0.9), { bev: 0 });
}
export const scraps = { // each lies about its own middle
  blade: g => { const c = surf('#8ec4e4', 0.24); g.skin((u, v) => { const t = (v - 0.5) * 2; const w = 0.02 + 0.036 * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.8)); const tear = u < 0.04 ? 0.012 * Math.sin(v * 22) : 0; return [-0.07 + u * 0.15 + tear, 0.012 + t * w * 0.42, t * w]; }, 12, 10, c, { two: true }); },
  bottle: g => g.at(-0.1, 0.034, 0, () => { g.lathe([[0, 0], [0.026, 0.002], [0.033, 0.012], [0.033, 0.06], [0.031, 0.066], [0.033, 0.072], [0.033, 0.13], [0.03, 0.15], [0.014, 0.182], [0.013, 0.19]], 0, 0, 0, surf('#bcd9e6', 0.07), { sharp: false, seg: 28 }); g.lathe([[0.0335, 0.075], [0.0335, 0.125]], 0, 0, 0, surf('#3f8f63', 0.35), { seg: 28 }); g.cyl(0.0155, 0.018, 0, 0.188, 0, S.blue, { seg: 20 }); }, 0, 0, -HALF),
  screw: g => [[0, 0, 0.3], [0.035, 0.02, 1.9], [-0.03, 0.028, -0.7]].forEach(([x, z, a]) => g.at(x, 0.01, z, () => screw(g, 1.6), a, HALF, 0.2)),
  wire: g => g.tube([[-0.09, 0.005, 0.01], [-0.06, 0.02, -0.04], [-0.01, 0.006, 0.0], [0.03, 0.026, 0.045], [0.06, 0.008, 0.0], [0.02, 0.016, -0.03], [-0.03, 0.02, 0.03], [0.09, 0.006, -0.03]], 0.0024, C.steel, { seg: 8, steps: 8 }),
  card: g => { g.at(0, 0.006, 0, () => g.box(0.17, 0.005, 0.12, 0, 0, 0, C.kraft, { bev: 0.001 }), 0.3, 0.05); g.at(0.02, 0.015, 0.02, () => g.box(0.11, 0.005, 0.08, 0, 0, 0, C.kraftIn, { bev: 0.001 }), -0.5, -0.06); },
  paper: (g) => { const r = seeded(31); const n = Array.from({ length: 60 }, () => r()); g.skin((u, v) => { const a = u * Math.PI * 2; const b = (v - 0.5) * Math.PI; const i = Math.round(u * 11) % 11; const k = 0.038 + 0.014 * (n[i + Math.round(v * 6) * 8 % 48] - 0.4); const q = v < 0.02 || v > 0.98 ? 0.04 : k; return [Math.sin(a) * Math.cos(b) * q, 0.042 + Math.sin(b) * q, Math.cos(a) * Math.cos(b) * q]; }, 22, 14, S.paper); },
  tape: (g) => { const r = seeded(6); for (let i = 0; i < 9; i++) { const a = r() * 6; const b = r() * 6; g.at(0, 0.04, 0, () => g.skin((u, v) => { const t = u * 5.6; const k = 0.03 + 0.008 * Math.sin(t * 2 + i); return [Math.sin(t) * k, (v - 0.5) * 0.034 + 0.006 * Math.sin(t * 3), Math.cos(t) * k]; }, 18, 2, C.tape, { two: true }), a, b, a * 1.7); } },
  rag: (g) => { g.skin((u, v) => { const x = (u - 0.5) * 2; const z = (0.5 - v) * 2; return [x * (0.085 + 0.012 * Math.sin(v * 7)), 0.012 + 0.012 * Math.abs(Math.sin(x * 4 + z * 2.2)) + 0.009 * Math.sin(z * 6 + x), z * (0.068 + 0.01 * Math.sin(u * 8))]; }, 22, 18, C.rag, { two: true }); for (const [x, z, k] of [[-0.05, 0.026, 0.02], [0.028, -0.022, 0.027], [0.062, 0.034, 0.011], [-0.012, 0.004, 0.008]]) g.skin((u, v) => { const a = u * 6.2832; const X = x + Math.sin(a) * k * v; const Z = z + Math.cos(a) * k * v; const p = X / 0.085; const q = Z / 0.068; return [X, 0.0145 + 0.012 * Math.abs(Math.sin(p * 4 + q * 2.2)) + 0.009 * Math.sin(q * 6 + p), Z]; }, 16, 4, C.oil, { two: true }); },
};
/** open-end spanner, 0.24 m; origin = its middle, lying in the XY plane */
export function wrench(g) { g.box(0.018, 0.17, 0.0055, 0, -0.085, 0, C.chrome, { bev: 0.002 }); g.ring(0.0165, 0.0062, 0, -0.1, 0, C.chrome, { seg: 26, side: 8 }); g.ring(0.0185, 0.0075, 0, 0.1, 0, C.chrome, { seg: 22, side: 8, from: Math.PI * 0.72, to: Math.PI * 2.28 }); }
/** scissors, points up; origin = the pivot */
export function scissors(g) { for (const s of [-1, 1]) { g.at(0, 0, s * 0.0016, () => { g.skin((u, v) => [s * (-0.006 + u * 0.013 * (1 - v * 0.85)), v * 0.105, 0], 3, 6, C.chrome, { two: true }); g.tube([[0, 0, 0], [s * 0.008, -0.02, 0], [s * 0.014, -0.034, 0]], 0.0048, C.red, { seg: 8 }); g.ring(0.0195, 0.0052, s * 0.022, -0.054, 0, C.red, { seg: 24, side: 8 }); }, 0, 0, s * 0.05); } g.at(0, 0, -0.004, () => g.cyl(0.005, 0.009, 0, 0, 0, C.steel, { seg: 14 }), 0, HALF); }
/** wooden peg board w × h facing +Z, origin = its middle, with hooks at the given spots */
export function pegboard(g, w, h, hooks) { g.box(w, h, 0.012, 0, -h / 2, -0.006, C.ply, { bev: 0.002 }); for (const s of [-1, 1]) { g.box(0.024, h + 0.05, 0.022, s * (w / 2 + 0.011), -h / 2 - 0.025, -0.004, C.wood, { bev: 0.003 }); g.box(w, 0.024, 0.022, 0, s * (h / 2 + 0.0125) - 0.012, -0.004, C.wood, { bev: 0.003 }); } for (const [x, y] of hooks) g.tube([[x, y, 0], [x, y, 0.022], [x, y + 0.008, 0.03]], 0.0024, C.steel, { seg: 8 }); }
/** broom: origin = middle of the bristle ends on the floor, the stick leans back */
export function broom(g) { g.box(0.3, 0.035, 0.05, 0, 0.085, 0, C.wood, { bev: 0.008 }); const r = seeded(2); for (let i = 0; i < 46; i++) for (let k = 0; k < 4; k++) { const x = -0.14 + i * 0.0062; const z = -0.016 + k * 0.0105; g.rod([x, 0.088, z], [x * 1.1 + (r() - 0.5) * 0.008, 0.002, z * 1.5 + (r() - 0.5) * 0.008], 0.0017, C.straw, { seg: 4, caps: false }); } g.rod([0, 0.105, 0], [0, 1.25, -0.42], 0.0125, C.wood, { seg: 14 }); }
/** crumbs and dust, group k of n, scattered round the origin */
export const crumbs = (k, n) => (g) => { const r = seeded(40 + k); const c = [C.kraft, C.foam, surf('#8ec4e4', 0.4), surf('#77736a', 0.95), C.steel, surf('#8b8579', 0.95)]; for (let i = 0; i < 46; i++) { const a = r() * 6.2832; const d = Math.sqrt(r()) * 0.22; const s = 0.003 + r() * 0.009 * (r() > 0.8 ? 1.8 : 1); g.at(Math.sin(a) * d * 1.3, 0.0005, Math.cos(a) * d * 0.8, () => g.box(s, s * 0.45, s * 0.8, 0, 0, 0, c[Math.floor(r() * 6)], { bev: 0 }), r() * 6); } void n; };
export { PRINT };
