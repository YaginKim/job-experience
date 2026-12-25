// Where everything printed in the hospital's wheelchair workshop sits on its 4096 × 2048 sheet: [x, y, w, h] in pixels.
// The drawing is in ward-atlas.js (browser only); the models only need the rectangles.
// 'clock', 'fire', 'sanit' and 'caution' begin exactly where the cafeteria's sheet has them, so those things can be shared.
export const WARD_ATLAS = [4096, 2048];
export const WARD_NAME = '푸른숲 병원';
export const WARD_SHEETS = {
  sign: [0, 0, 1400, 220], names: [0, 228, 900, 900], order: [908, 228, 700, 640], clean: [1616, 228, 600, 760], check: [2224, 228, 600, 760], door: [2832, 228, 600, 160], first: [2832, 396, 300, 300], cloth: [2832, 704, 512, 512], safe: [3440, 228, 600, 420], steam: [3440, 656, 400, 260],
  row: [1408, 0, 900, 200], wash: [2316, 0, 700, 200], tools: [3024, 0, 700, 200], gear: [3732, 0, 360, 200], clock: [1216, 908, 384, 384], sanit: [2824, 1284, 200, 260], caution: [3400, 1384, 300, 420], fire: [428, 1556, 200, 260], parts: [0, 1136, 420, 380], gauge: [1608, 1000, 300, 300], num: [640, 1400, 900, 300], air: [1916, 1000, 400, 200], care: [3352, 924, 500, 300],
};
export function wdsheet(name, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const [x, y, w, h] = WARD_SHEETS[name]; const [W, H] = WARD_ATLAS;
  return [(x + 1 + (w - 2) * u0) / W, 1 - (y + 1 + (h - 2) * (1 - v0)) / H, (x + 1 + (w - 2) * u1) / W, 1 - (y + 1 + (h - 2) * (1 - v1)) / H];
}
/** What has to be laid ready for the work, and what looks like it but is not needed. [key, name] */
export const TOOLS = [['driver', '드라이버'], ['spanner', '스패너'], ['steam', '스팀 건'], ['cloth', '손걸레'], ['brush', '붓']];
export const EXTRA = [['hammer', '망치'], ['scissors', '가위']];
/** Air pressure on the gauge: from, to = the green part (in the unit 'kPa × 10'), top = the end of the scale. */
export const AIR = { from: 30, to: 40, top: 60 };
