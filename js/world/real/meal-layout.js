// Where everything printed in the school cafeteria sits on its 4096 × 2048 sheet: [x, y, w, h] in pixels.
// The drawing is in meal-atlas.js (browser only); the models only need the rectangles.
export const MEAL_ATLAS = [4096, 2048];
export const MEAL_SHEETS = {
  week: [0, 0, 1400, 900], today: [1408, 0, 600, 800], wash: [2016, 0, 700, 900], rules: [2724, 0, 600, 800], allergy: [3332, 0, 600, 800],
  origin: [0, 908, 700, 500], temp: [708, 908, 500, 640], clock: [1216, 908, 384, 384],
  serve: [1608, 908, 900, 200], back: [2516, 908, 900, 200], kitchen: [3424, 908, 600, 240],
  door: [1608, 1116, 600, 160], exit: [2216, 1116, 400, 160], cards: [2624, 1116, 800, 160], bins: [3432, 1156, 600, 220],
  lcd: [1608, 1284, 512, 256], panel: [2128, 1284, 480, 240], soap: [2616, 1284, 200, 260], sanit: [2824, 1284, 200, 260], gloves: [3032, 1284, 360, 220],
  caution: [3400, 1384, 300, 420], milk: [3708, 1384, 240, 300], pork: [0, 1416, 420, 300], fire: [428, 1556, 200, 260],
  tools: [1624, 1548, 400, 100], steril: [1624, 1656, 400, 100], towel: [2032, 1556, 240, 200], eat: [2280, 1556, 420, 480], line: [2708, 1556, 420, 480],
  onion: [636, 1556, 300, 200], crate: [944, 1556, 300, 200], water: [1252, 1556, 300, 160], flour: [3136, 1556, 256, 340],
};
export function msheet(name, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const [x, y, w, h] = MEAL_SHEETS[name]; const [W, H] = MEAL_ATLAS;
  return [(x + 1 + (w - 2) * u0) / W, 1 - (y + 1 + (h - 2) * (1 - v0)) / H, (x + 1 + (w - 2) * u1) / W, 1 - (y + 1 + (h - 2) * (1 - v1)) / H];
}
/** The names on the serving line, left to right on the sheet. */
export const CARD_NAMES = ['밥', '국', '김치', '불고기', '브로콜리'];
