// Where everything printed in the hospital room sits on its 4096 × 2048 sheet: [x, y, w, h] in pixels.
// The drawing is in care-atlas.js (browser only); the models only need the rectangles.
// 'clock', 'fire', 'sanit' and 'caution' begin where the cafeteria's sheet has them, 'cloth' where the wheelchair workshop's has it, so those things can be shared.
export const CARE_ATLAS = [4096, 2048];
export const CARE_NAME = '푸른숲 병원';
/** Who lies where: bed number → name, meal, gown size. All made up. */
export const PATIENTS = [
  { bed: 1, name: '김순자', call: '할머니', meal: '죽', size: 'M' }, { bed: 2, name: '박만수', call: '할아버지', meal: '밥', size: 'L' }, { bed: 3, name: '이정희', call: '할머니', meal: '밥', size: 'M' }, { bed: 4, name: '정영호', call: '할아버지', meal: '죽', size: 'XL' },
];
export const CARE_SHEETS = {
  sign: [0, 0, 1400, 220], wash: [0, 228, 600, 760], rules: [608, 228, 600, 640], tv: [1216, 228, 800, 450], quilt: [2024, 228, 512, 512], menu: [2544, 228, 280, 460], cloth: [2832, 704, 512, 512], hoist: [2832, 228, 600, 420], sizes: [3440, 228, 600, 200], hamper: [3440, 436, 400, 200], art: [3440, 644, 560, 420],
  beds: [1408, 0, 1200, 200], meals: [2616, 0, 1400, 200], clock: [1216, 908, 384, 384], sanit: [2824, 1284, 200, 260], caution: [3400, 1384, 300, 420], fire: [428, 1556, 200, 260], call: [0, 1100, 300, 300], panel: [308, 1100, 860, 220], door: [640, 1400, 700, 180], remote: [1608, 1000, 260, 560], gear: [1880, 1000, 400, 260],
};
export function cresheet(name, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const [x, y, w, h] = CARE_SHEETS[name]; const [W, H] = CARE_ATLAS;
  return [(x + 1 + (w - 2) * u0) / W, 1 - (y + 1 + (h - 2) * (1 - v0)) / H, (x + 1 + (w - 2) * u1) / W, 1 - (y + 1 + (h - 2) * (1 - v1)) / H];
}
/** Backrest for a meal or for sitting up: from … to degrees is comfortable. */
export const SITUP = { from: 40, to: 55, top: 70 };
