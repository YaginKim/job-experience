// Where everything printed in the clothes shop sits on its 4096 × 2048 sheet: [x, y, w, h] in pixels.
// The drawing is in shop-atlas.js (browser only); the models only need the rectangles.
// 'clock' and 'fire' lie exactly where the cafeteria's sheet has them, so the wall clock and the fire extinguisher can be shared.
export const SHOP_ATLAS = [4096, 2048];
export const SHOP_SHEETS = {
  sign: [0, 0, 1400, 300], size: [1408, 0, 1024, 256], door: [2440, 0, 600, 160], sale: [2440, 168, 600, 130], fitting: [3050, 0, 600, 160], counter: [3050, 168, 600, 130], staff: [3660, 0, 420, 160], cctv: [3660, 168, 420, 130],
  look: [0, 308, 600, 800], folding: [608, 308, 600, 800], chart: [1216, 308, 700, 590], fitrules: [1924, 308, 600, 590], pos: [2540, 308, 640, 400], receipt: [3190, 308, 240, 600], look2: [3440, 308, 620, 830],
  care: [2540, 716, 300, 200], tag: [2850, 716, 160, 260], clock: [1216, 908, 384, 384], g0: [1608, 908, 300, 300], g1: [1916, 908, 300, 300], g2: [2224, 908, 300, 300], g3: [2532, 984, 300, 300], bag: [2840, 984, 300, 300], box: [3148, 984, 280, 200],
  fire: [428, 1556, 200, 260], greet: [0, 1116, 600, 420],
};
/** Woven and printed cloth: [name, mean colour]; each fills 0.5 × 0.8 m of a garment. */
export const CLOTHS = [['breton', '#b9bcc6'], ['redstripe', '#d3a79b'], ['gingham', '#e3b9c4'], ['plaidred', '#7c2c34'], ['plaidgreen', '#3f5a4c'], ['greycheck', '#a3a5a8'], ['floral', '#c4b3c6'], ['denim', '#4a6386'], ['bluestripe', '#a9bfd8'], ['beigecheck', '#c9b391'], ['dots', '#2f3a58'], ['knit', '#e6dcc6'], ['block', '#ecc9d2']];
CLOTHS.forEach(([n], i) => { SHOP_SHEETS[`c_${n}`] = [640 + i * 264, 1528, 256, 512]; });
export function ssheet(name, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const [x, y, w, h] = SHOP_SHEETS[name]; const [W, H] = SHOP_ATLAS;
  return [(x + 1 + (w - 2) * u0) / W, 1 - (y + 1 + (h - 2) * (1 - v0)) / H, (x + 1 + (w - 2) * u1) / W, 1 - (y + 1 + (h - 2) * (1 - v1)) / H];
}
export const SHOP_NAME = 'arthur error';
/** The blue of the shop's sign (that of the small blue lorries). */
export const SHOP_BLUE = '#1c4fa3';
/** Sizes in the order they hang and lie, each with the colour of its marker. [name, Korean chest size, colour] */
export const SIZES = [['S', '90', '#2f7fc4'], ['M', '95', '#2f9a5a'], ['L', '100', '#e0a11f'], ['XL', '105', '#d0453a']];
/** What the price tags say. [key, name, won] */
export const PRICES = [['tee', '반팔 티셔츠', 12900], ['shirt', '셔츠', 29900], ['pants', '바지', 34900]];
