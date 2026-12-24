// Where everything printed in the bakery behind the café sits on its 4096 × 2048 sheet: [x, y, w, h] in pixels.
// The bakery shares its steel machines and its wash basin with the cafeteria, so its sheet is the cafeteria's with the menus,
// the signs of the serving line and other things nobody needs here painted over. The drawing is in bakery-atlas.js.
import { MEAL_ATLAS } from './meal-layout.js';

export const BAKERY_ATLAS = MEAL_ATLAS;
export const BAKERY_SHEETS = {
  steps: [0, 0, 690, 900], ovencare: [700, 0, 690, 900], recipe: [1408, 0, 600, 800], fifo: [0, 908, 690, 500],
  hot: [1608, 908, 290, 196], deck: [1908, 908, 590, 96], decks2: [1908, 1010, 590, 96], sign: [2516, 908, 900, 200], staff: [3424, 908, 600, 240], door: [1608, 1116, 600, 160],
  flour: [2624, 1116, 196, 160], cocoa: [2828, 1116, 196, 160], sugar: [3032, 1116, 196, 160], salt: [3236, 1116, 184, 160], batch: [3432, 1156, 300, 220], date: [3740, 1156, 292, 220],
  proof: [2128, 1284, 480, 240], nohand: [944, 1556, 300, 200], label: [636, 1556, 300, 200], mix: [1252, 1556, 300, 160], sack: [3136, 1556, 256, 340],
  bread: [2280, 1556, 420, 480], wheat: [2708, 1556, 420, 480], tools: [1624, 1548, 400, 100], cool: [1624, 1656, 400, 100],
};
export function bsheet(name, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const [x, y, w, h] = BAKERY_SHEETS[name]; const [W, H] = BAKERY_ATLAS;
  return [(x + 1 + (w - 2) * u0) / W, 1 - (y + 1 + (h - 2) * (1 - v0)) / H, (x + 1 + (w - 2) * u1) / W, 1 - (y + 1 + (h - 2) * (1 - v1)) / H];
}

/** Chocolate muffins, eight pieces: what the wall says and what the scale asks for. [key, name, grams, colour] */
export const RECIPE = { name: '초코 머핀', count: 8, weigh: [['flour', '밀가루', 200, '#c9a063'], ['sugar', '설탕', 120, '#7fa9c9'], ['cocoa', '코코아가루', 40, '#6b3a20']], add: [['butter', '버터', '100 g'], ['egg', '달걀', '2개'], ['milk', '우유', '100 mL'], ['salt', '소금', '한 꼬집']], temp: 180, min: 20 };
/** What must be on the label of the box. */
export const ALLERGENS = ['밀', '달걀', '우유'];
