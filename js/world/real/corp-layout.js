// Where everything printed in the company's office sits on its 4096 × 2048 sheet: [x, y, w, h] in pixels.
// The drawing is in corp-atlas.js (browser only); the models only need the rectangles.
// 'clock', 'fire', 'sanit' and 'caution' begin exactly where the cafeteria's sheet has them, so those things can be shared.
export const CORP_ATLAS = [4096, 2048];
export const CORP_NAME = '섬사 코퍼레이션';
export const CORP_SHEETS = {
  sign: [0, 0, 1400, 220], law: [0, 228, 600, 800], steps: [608, 228, 600, 640], cal: [1216, 228, 640, 560], greet: [1864, 228, 600, 760], look: [2472, 228, 600, 760], call: [3080, 228, 600, 420], door: [1408, 0, 600, 160], waitsign: [2016, 0, 900, 200], room: [2924, 0, 500, 200], team: [3432, 0, 640, 200],
  screen: [3080, 656, 640, 400], screen2: [3080, 1064, 310, 300], books: [0, 1036, 1200, 300], clock: [1216, 908, 384, 384], sanit: [2824, 1284, 200, 260], caution: [3400, 1384, 300, 420], fire: [428, 1556, 200, 260], keys: [1608, 1000, 640, 230], paper: [2256, 1000, 400, 560], art: [640, 1400, 560, 420], art2: [1208, 1400, 420, 560], tel: [1640, 1400, 400, 300], menu: [3728, 656, 360, 500],
};
export function cpsheet(name, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const [x, y, w, h] = CORP_SHEETS[name]; const [W, H] = CORP_ATLAS;
  return [(x + 1 + (w - 2) * u0) / W, 1 - (y + 1 + (h - 2) * (1 - v0)) / H, (x + 1 + (w - 2) * u1) / W, 1 - (y + 1 + (h - 2) * (1 - v1)) / H];
}
/** Free call of the labour office, without an area code. */
export const LABOUR = '1350';
/** The greeting bow: from … to degrees is right, more is too deep. */
export const BOW = { from: 35, to: 45, top: 75 };
