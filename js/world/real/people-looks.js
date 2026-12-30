// What the lifelike people (people.js) wear: one line for each piece of the model, colours are linear.
// kind 1 = cloth with a repeating pattern (assets/people/cloth), 2 = plain cloth, leather, metal, 6 = suede, 7 = tights, 8 = printed cloth, 9 = stripes or ribs that go round the body.

const plain = (a, o = {}) => ({ kind: 2, a, ...o });
const tile = (pic, scale, a, b, o = {}) => ({ kind: 1, pic, scale, a, b, rough: 0.95, f0: 0.015, sheen: 0.10, fold: 0.0004, ...o });
const shiny = (a, o = {}) => plain(a, { rough: 0.40, f0: 0.045, sheen: 0, fold: 0.00045, ...o });
const metal = (a, o = {}) => plain(a, { rough: 0.30, f0: 0.35, sheen: 0, fold: 0, ...o });
const denim = (a, b) => tile('denim', 3.2, a, b, { bump: 0.0002, sheen: 0.06 });
const BLACK = plain([0.013, 0.013, 0.015]);
const shoe = (a, o = {}) => plain(a, { rough: 0.55, f0: 0.03, sheen: 0, ...o });

const teddy = { kind: 1, pic: 'sherpa', scale: 7.5, a: [0.80, 0.68, 0.50], b: [0.36, 0.26, 0.16], bump: 0.0050, sheen: 0.30, rough: 0.98, f0: 0.02, fold: 0 };
const dark = plain([0.012, 0.012, 0.014]);
const cord = tile('cord', 6.0, [0.58, 0.465, 0.37], [0.30, 0.225, 0.17], { bump: 0.0018, sheen: 0.22 });
const tweed = tile('check', 13.0, [0.25, 0.19, 0.13], [0.040, 0.027, 0.018], { bump: 0.0003, sheen: 0.14 });
const pin = tile('pin', 3.6, [0.15, 0.17, 0.148], [0.024, 0.028, 0.026], { bump: 0.0002, sheen: 0.12 });
const nylon = shiny([0.012, 0.012, 0.014]);
const leather = shiny([0.011, 0.011, 0.012], { rough: 0.43, fold: 0.00035 });
const down = plain([0.62, 0.51, 0.40], { rough: 0.50, f0: 0.035, sheen: 0.03, fold: 0.0009 });
const track = plain([0.013, 0.014, 0.018], { rough: 0.90, f0: 0.014, fold: 0.0008 });
const field = plain([0.24, 0.225, 0.135], { fold: 0.0012, sheen: 0.08 });
const sky = tile('stripe', 2.6, [0.78, 0.80, 0.82], [0.23, 0.46, 0.74], { fold: 0.0010 });
const rose = tile('stripe', 2.6, [0.82, 0.79, 0.78], [0.72, 0.36, 0.34], { fold: 0.0010 });
const print = { kind: 8, pic: 'print', scale: 1, a: [0.80, 0.80, 0.80], rough: 0.80, f0: 0.022, sheen: 0.08, fold: 0.0014 };

/* the pupils of the cafeteria: the colours they always had */
const round = (pic, repeat, a, b, o = {}) => ({ kind: 9, pic, scale: repeat, a, b, rough: 0.95, f0: 0.014, sheen: 0.08, fold: 0.0010, ...o });
const YELLOW = [0.60, 0.325, 0.048]; const GREEN = [0.085, 0.265, 0.135]; const IVORY = [0.74, 0.72, 0.64]; const BLUE = [0.050, 0.100, 0.195]; const white = plain([0.76, 0.76, 0.75]);
const trainers = { shoe: shoe([0.74, 0.74, 0.73], { rough: 0.5 }), sole: shoe([0.70, 0.70, 0.69]), lace: plain([0.66, 0.66, 0.65]) };

/** Pictures of hair, eyes and lashes that several people share lie in assets/people/face; the others have their own hair. */
const HAIR = { black: ['boucle', 'fish', 'tweed', 'wind', 'leather', 'track', 'photo', 'coat', 'polo', 'band', 'ribbed'], ash: ['stripe', 'pink', 'red'] }; const SHORT_LASH = ['fish', 'tweed', 'wind', 'leather', 'track', 'coat', 'stripe', 'polo', 'ribbed'];
export function faceFile(name, what) { if (what === 'eye') return 'face/eye.jpg'; if (what === 'lash') return `face/lash-${SHORT_LASH.includes(name) ? 'short' : 'long'}.webp`; const c = Object.keys(HAIR).find(k => HAIR[k].includes(name)); return c ? `face/hair-${c}.webp` : 'hair.webp'; }

/** Hair that grows out of the head, and brows of the same colour: a = tint, sheen = how much it shines; brows: scale = how strong. */
const tress = (brow, sheen = 1, strong = 0.82) => ({ hair: { a: [1, 1, 1], sheen }, brows: { a: brow, scale: strong }, eyes: { scale: 0.35 } });

export const LOOKS = {
  boucle: { ...tress([0.018, 0.015, 0.014]), jacket: teddy, pocket: teddy, top: dark, shorts: dark, trim: dark, boot: { kind: 6, pic: 'sherpa', scale: 24, a: [0.30, 0.150, 0.070], bump: 0.0006, sheen: 0.16, rough: 0.95, f0: 0.02 }, sole: plain([0.27, 0.145, 0.072]), tights: { kind: 7 } },
  /* a fish costume */
  fish: { ...tress([0.018, 0.015, 0.014]), print, printb: 'print', seam: plain([0.030, 0.032, 0.045]), dark: BLACK, cap: plain([0.012, 0.012, 0.014], { fold: 0.0012 }), tee: plain([0.075, 0.075, 0.080]), pants: BLACK, sock: plain([0.74, 0.73, 0.71]), shoe: shoe([0.018, 0.018, 0.021], { rough: 0.85 }), sole: shoe([0.70, 0.69, 0.66]), beads: plain([0.55, 0.42, 0.36], { rough: 0.25, f0: 0.05, sheen: 0, fold: 0 }) },
  tweed: { ...tress([0.018, 0.015, 0.014]), jacket: tweed, lapel: tweed, pocket: tweed, vest: plain([0.012, 0.013, 0.016], { fold: 0.0008 }), vline: 'vest', btn: plain([0.02, 0.02, 0.022], { rough: 0.3, f0: 0.04, sheen: 0, fold: 0 }), chain: metal([0.62, 0.40, 0.11]), shirt: plain([0.70, 0.64, 0.51]), shcol: 'shirt', tie: plain([0.060, 0.034, 0.026], { fold: 0.0012, sheen: 0.10 }), tie2: plain([0.66, 0.23, 0.020], { sheen: 0.10 }), pants: BLACK, shoe: shoe([0.014, 0.013, 0.013], { rough: 0.35 }), sole: shoe([0.012, 0.012, 0.012]), gtop: plain([0.115, 0.010, 0.020], { rough: 0.18, f0: 0.05, sheen: 0, fold: 0 }), gwire: metal([0.55, 0.52, 0.47]) },
  wind: { ...tress([0.018, 0.015, 0.014]), jacket: nylon, jcol: nylon, tee: BLACK, teecol: BLACK, zip: metal([0.55, 0.55, 0.56]), piping: plain([0.30, 0.30, 0.31]), pants: BLACK, shoe: shoe([0.018, 0.018, 0.020]), sole: 'shoe', strap: plain([0.045, 0.035, 0.025], { rough: 0.5 }), case: metal([0.42, 0.34, 0.16]), dial: plain([0.09, 0.09, 0.08], { rough: 0.12, f0: 0.05, fold: 0 }), gtop: plain([0.22, 0.012, 0.028], { rough: 0.18, f0: 0.05, sheen: 0, fold: 0 }), gwire: metal([0.60, 0.55, 0.47]) },
  leather: { ...tress([0.018, 0.015, 0.014]), jacket: leather, lapel: leather, pocket: leather, stitch: plain([0.035, 0.035, 0.037]), btn: plain([0.014, 0.014, 0.015], { rough: 0.2, f0: 0.05, sheen: 0, fold: 0 }), tee: BLACK, teecol: BLACK, pants: BLACK, shoe: shoe([0.040, 0.037, 0.035], { rough: 0.7 }), sole: 'shoe', gwire: metal([0.66, 0.46, 0.25]) },
  cord: { ...tress([0.030, 0.018, 0.013]), jacket: cord, jcol: cord, pocket: cord, btn: plain([0.52, 0.42, 0.34], { rough: 0.35, f0: 0.04, sheen: 0, fold: 0 }), zip: metal([0.52, 0.48, 0.42]), tee: plain([0.60, 0.67, 0.61]), teecol: 'tee', pants: denim([0.30, 0.44, 0.62], [0.085, 0.165, 0.30]), shoe: shoe([0.66, 0.64, 0.60]), sole: 'shoe' },
  track: { ...tress([0.018, 0.015, 0.014]), jacket: track, jcol: track, pants: track, welt: 'jacket', zip: metal([0.10, 0.10, 0.11]), lines: plain([0.74, 0.74, 0.74]), lines2: 'lines', tee: plain([0.70, 0.70, 0.70]), shoe: shoe([0.74, 0.74, 0.73], { rough: 0.45 }), sole: shoe([0.68, 0.68, 0.67]), lace: plain([0.62, 0.62, 0.61]) },
  knit: { ...tress([0.075, 0.042, 0.026]), jacket: tile('knit', 7.6, [0.86, 0.75, 0.27], [0.50, 0.40, 0.085], { bump: 0.0034, sheen: 0.22 }), rib: tile('rib', 9.0, [0.86, 0.75, 0.27], [0.50, 0.40, 0.085], { bump: 0.0014, sheen: 0.22 }), pants: denim([0.40, 0.55, 0.72], [0.14, 0.25, 0.41]), shoe: shoe([0.72, 0.71, 0.69]), sole: 'shoe', lace: plain([0.66, 0.65, 0.63]), strap: metal([0.60, 0.60, 0.60]), case: metal([0.64, 0.64, 0.64]), dial: plain([0.78, 0.78, 0.78], { rough: 0.12, f0: 0.05, fold: 0 }), chain: metal([0.62, 0.44, 0.20]) },
  scarf: { ...tress([0.045, 0.028, 0.019]), jacket: down, jcol: down, zip: metal([0.40, 0.35, 0.29]), scarf: tile('wool', 6.5, [0.56, 0.42, 0.22], [0.30, 0.21, 0.10], { bump: 0.0009, sheen: 0.25 }), tee: plain([0.012, 0.013, 0.018], { fold: 0.0012 }), beanie: { kind: 8, pic: 'rib', scale: 8, a: [0.017, 0.026, 0.062], rough: 0.96, f0: 0.012, sheen: 0.10, fold: 0.0004 }, mask: plain([0.76, 0.77, 0.78], { fold: 0.0006, sheen: 0.06 }), pants: denim([0.050, 0.055, 0.066], [0.010, 0.011, 0.014]), shoe: shoe([0.018, 0.018, 0.020], { rough: 0.7 }), sole: shoe([0.62, 0.61, 0.59]) },
  photo: { ...tress([0.018, 0.015, 0.014]), jacket: field, jcol: field, pocket: field, cuff: plain([0.36, 0.34, 0.225]), stitch: plain([0.15, 0.14, 0.085]), btn: plain([0.17, 0.14, 0.085], { rough: 0.35, f0: 0.04, sheen: 0, fold: 0 }), shirt: plain([0.74, 0.74, 0.74]), shcol: 'shirt', tie: plain([0.028, 0.045, 0.115], { rough: 0.7 }), cam: plain([0.017, 0.017, 0.018], { rough: 0.45, f0: 0.04, sheen: 0 }), camtop: metal([0.56, 0.56, 0.57]), glass: plain([0.010, 0.016, 0.045], { rough: 0.06, f0: 0.08, sheen: 0, fold: 0 }), strap: plain([0.045, 0.026, 0.019], { rough: 0.55, f0: 0.03 }), pants: plain([0.030, 0.033, 0.045]), shoe: shoe([0.090, 0.048, 0.026], { rough: 0.42 }), sole: shoe([0.05, 0.035, 0.026]) },
  coat: { ...tress([0.018, 0.015, 0.014]), jacket: pin, lapel: pin, vline: plain([0.015, 0.017, 0.016]), btn: plain([0.017, 0.017, 0.017], { rough: 0.35, f0: 0.04, sheen: 0, fold: 0 }), scarf: plain([0.013, 0.013, 0.015], { sheen: 0.12, fold: 0.0012 }), pblue: plain([0.025, 0.115, 0.50]), pgreen: plain([0.017, 0.14, 0.075]), pred: plain([0.46, 0.025, 0.042]), pyel: plain([0.68, 0.44, 0.030]), tee: plain([0.62, 0.30, 0.036]), shcol: 'tee', pants: BLACK, sock: plain([0.56, 0.29, 0.045]), shoe: plain([0.64, 0.32, 0.034]), sole: shoe([0.74, 0.73, 0.70]), lace: plain([0.78, 0.78, 0.76]) },
  stripe: { ...tress([0.050, 0.040, 0.035]), jacket: sky, jcol: sky, pocket: sky, stitch: plain([0.15, 0.33, 0.56]), cordl: plain([0.78, 0.79, 0.80]), tee: plain([0.75, 0.75, 0.74]), teecol: 'tee', pants: plain([0.145, 0.160, 0.185], { fold: 0.0008 }), shoe: shoe([0.50, 0.35, 0.12], { rough: 0.8 }), sole: shoe([0.58, 0.44, 0.20]), lace: plain([0.62, 0.50, 0.26]) },
  pink: { ...tress([0.045, 0.036, 0.031]), jacket: rose, jcol: rose, bow: plain([0.58, 0.29, 0.30]), skirt: plain([0.125, 0.17, 0.245], { fold: 0.0008 }), sock: plain([0.76, 0.76, 0.75]), shoe: shoe([0.020, 0.019, 0.020], { rough: 0.28, f0: 0.04 }), sole: shoe([0.017, 0.017, 0.017]), strap: 'shoe' },
  red: { ...tress([0.045, 0.036, 0.031]), jacket: plain([0.58, 0.040, 0.036], { fold: 0.0012 }), jcol: 'jacket', tee: plain([0.76, 0.76, 0.74]), teecol: 'tee', pants: denim([0.44, 0.59, 0.76], [0.17, 0.29, 0.46]), shoe: shoe([0.026, 0.024, 0.024]), sole: shoe([0.045, 0.040, 0.036]) },
  polo: { ...tress([0.018, 0.015, 0.014]), ...trainers, jacket: round('lines', 2 / 0.088, YELLOW, [0.045, 0.058, 0.105]), jcol: plain(YELLOW), stand: 'jcol', pocket: 'jcol', cuff: 'jcol', stitch: plain([0.36, 0.19, 0.026]), btn: plain([0.050, 0.058, 0.090], { rough: 0.35, f0: 0.04, sheen: 0, fold: 0 }), pants: denim([0.070, 0.092, 0.150], [0.024, 0.032, 0.058]), welt: 'pants', strap: plain([0.014, 0.012, 0.011], { rough: 0.45, f0: 0.035, sheen: 0 }), case: metal([0.58, 0.58, 0.59]) },
  band: { ...tress([0.018, 0.015, 0.014]), ...trainers, jacket: round('bands', 2 / 0.080, GREEN, IVORY), jcol: tile('rib', 9.0, GREEN, [0.045, 0.145, 0.072], { bump: 0.0010 }), cuff: plain(IVORY), pants: denim([0.060, 0.078, 0.126], [0.020, 0.027, 0.048]) },
  ribbed: { ...tress([0.018, 0.015, 0.014]), jacket: round('rib1', 2.4 / 0.013, BLUE, [0.018, 0.038, 0.078], { bump: 0.0016, sheen: 0.16 }), jcol: plain(BLUE, { sheen: 0.14 }), rib: 'jcol', shirt: white, shcol: white, cuff: white, skirt: plain([0.062, 0.080, 0.128], { fold: 0.0008 }), seam: plain([0.030, 0.040, 0.066]), sock: tile('rib', 9.0, [0.024, 0.028, 0.042], [0.010, 0.012, 0.018], { bump: 0.0006 }), shoe: shoe([0.74, 0.74, 0.73], { rough: 0.32, f0: 0.04 }), strap: 'shoe', sole: shoe([0.10, 0.075, 0.055]), gwire: plain([0.016, 0.015, 0.017], { rough: 0.25, f0: 0.05, sheen: 0, fold: 0 }) },
};
