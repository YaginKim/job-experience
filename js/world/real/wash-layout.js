// Where everything printed in the steam car wash sits on its 4096 × 2048 sheet: [x, y, w, h] in pixels.
// The drawing is in wash-atlas.js (browser only); the models only need the rectangles.
// 'caution' and 'fire' lie exactly where the cafeteria's sheet has them, so the floor sign and the fire extinguisher can be shared.
export const WASH_ATLAS = [4096, 2048];
export const WASH_SHEETS = {
  safety: [0, 0, 2000, 400], order: [0, 408, 800, 1100], rules: [808, 408, 640, 860], price: [1456, 408, 700, 560], cloths: [1456, 976, 700, 400],
  hot: [2164, 408, 440, 560], navi: [2164, 976, 560, 230], dials: [2164, 1214, 560, 176], plate: [2732, 976, 520, 110], plate2: [700, 1810, 520, 110], post: [2732, 1094, 420, 560], check: [3260, 408, 560, 760],
  panel: [2612, 408, 640, 400], exit: [2008, 0, 400, 160], door: [2416, 0, 600, 160], ramp: [3024, 0, 760, 160], zone: [2008, 168, 700, 200], lost: [2716, 168, 500, 200], desk: [3224, 168, 640, 200],
  clock: [808, 1276, 384, 384], gear: [1200, 1384, 800, 130], mats: [1200, 1522, 800, 130], tools: [1200, 1660, 800, 130], wax: [0, 1516, 200, 280], shine: [208, 1516, 200, 280], glasslab: [0, 1804, 200, 236],
  novice: [2540, 1664, 660, 382], kia: [1232, 1804, 320, 160], stonic: [1560, 1804, 460, 80],
  fire: [428, 1556, 200, 260], caution: [3400, 1384, 300, 420], tank: [2032, 1522, 500, 240], vac: [2032, 1770, 500, 180], arrow: [3708, 1384, 300, 420],
};
export function wsheet(name, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const [x, y, w, h] = WASH_SHEETS[name]; const [W, H] = WASH_ATLAS;
  return [(x + 1 + (w - 2) * u0) / W, 1 - (y + 1 + (h - 2) * (1 - v0)) / H, (x + 1 + (w - 2) * u1) / W, 1 - (y + 1 + (h - 2) * (1 - v1)) / H];
}
/** Number of the car that is washed; the keys and the label for lost things carry it too. */
export const CAR_NO = '46더 5734';
/** The three cloths and what each is for; the colours are used by the models and by the tasks. */
export const CLOTHS = [['물기', '#2f6fc0'], ['왁스', '#e2b62c'], ['바퀴', '#6d7378']];
