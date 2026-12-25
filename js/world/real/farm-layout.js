// Where everything printed in the greenhouse sits on its 4096 × 2048 sheet: [x, y, w, h] in pixels, and what is grown here.
// The drawing is in farm-atlas.js (browser only); the models only need the rectangles.
// 'clock', 'fire', 'sanit' and 'caution' begin where the cafeteria's sheet has them, so those things can be shared.
export const FARM_ATLAS = [4096, 2048];
export const FARM_NAME = '푸른들 새싹 농장';
/** The four kinds of sprouts: name, colour of the label, seed, stem, leaf. */
export const SEEDS = [
  { key: 'alfalfa', name: '알팔파', color: '#d9902f', seed: '#b98a4a', stem: '#efe8c8', leaf: '#86a844' },
  { key: 'broccoli', name: '브로콜리', color: '#3a8f4d', seed: '#6b4a36', stem: '#eef0dc', leaf: '#4c8a38' },
  { key: 'redcab', name: '적양배추', color: '#8a4fa0', seed: '#4a3030', stem: '#c98bb4', leaf: '#6a7a4a' },
  { key: 'radish', name: '무순', color: '#2f78b5', seed: '#c08a62', stem: '#f5f2e4', leaf: '#5c9a34' },
];
/** A mixed pack: how many grams, and how far off is still fine. */
export const PACK = { grams: 100, ok: 5 };
export const FARM_SHEETS = {
  sign: [0, 0, 1400, 220], rooms: [1408, 0, 2600, 200], steps: [0, 228, 700, 560], rules: [708, 228, 500, 560], seeds: [1216, 228, 1200, 260], label: [2424, 228, 400, 400], panel: [2832, 228, 500, 360], plant: [3340, 228, 700, 520], water: [3340, 756, 560, 420],
  soil: [0, 800, 420, 560], kit: [428, 800, 360, 220], cold: [1610, 908, 600, 200], box: [2220, 700, 560, 360], clock: [1216, 908, 384, 384], sanit: [2824, 1284, 200, 260], caution: [3400, 1384, 300, 420], fire: [428, 1556, 200, 260], scale: [800, 1100, 400, 160], mats: [700, 1400, 2048, 512], bedleaf: [0, 1370, 420, 675],
};
export function fsheet(name, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const [x, y, w, h] = FARM_SHEETS[name]; const [W, H] = FARM_ATLAS;
  return [(x + 1 + (w - 2) * u0) / W, 1 - (y + 1 + (h - 2) * (1 - v0)) / H, (x + 1 + (w - 2) * u1) / W, 1 - (y + 1 + (h - 2) * (1 - v1)) / H];
}
