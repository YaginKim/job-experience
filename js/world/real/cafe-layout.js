// Where everything printed in 포딩 카페 sits on its 4096 × 2048 sheet: [x, y, w, h] in pixels.
// The drawing is in cafe-atlas.js (browser only); the models only need the rectangles.
export const CAFE_ATLAS = [4096, 2048];
export const CAFE_SHEETS = {
  // the three pictures on the wall
  party: [0, 0, 816, 1153], morning: [824, 0, 698, 856], skies: [1530, 0, 709, 854],
  // the café's own print
  sign: [824, 864, 1400, 256], menu: [0, 1161, 1200, 640], pickup: [0, 1809, 400, 120], open: [408, 1809, 300, 200], logo: [716, 1809, 200, 200],
  pos: [1208, 1161, 512, 384], calendar: [1208, 1553, 320, 420], radio: [1536, 1553, 320, 160], clock: [1728, 1161, 384, 384],
  posterA: [2248, 0, 448, 640], posterB: [2704, 0, 448, 640], posterC: [3160, 0, 448, 640], posterD: [3616, 0, 448, 640],
  magA: [2248, 648, 280, 380], magB: [2536, 648, 280, 380], magC: [2824, 648, 280, 380], magD: [3112, 648, 280, 380], magE: [3400, 648, 280, 380], magF: [3688, 648, 280, 380],
  cards: [2248, 1036, 1200, 600], // 8 × 4 postcards
  beans: [3456, 1036, 300, 400], tea: [3764, 1036, 300, 400], carton: [3456, 1444, 260, 360], soy: [3724, 1444, 260, 360],
  tags: [2248, 1644, 800, 120], books: [2248, 1772, 1000, 256], trash: [3256, 1812, 300, 200], notice: [3564, 1812, 300, 220],
  fern: [1864, 1553, 376, 376], bakery: [1864, 1936, 376, 108],
};
export function csheet(name, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const [x, y, w, h] = CAFE_SHEETS[name]; const [W, H] = CAFE_ATLAS;
  return [(x + 1 + (w - 2) * u0) / W, 1 - (y + 1 + (h - 2) * (1 - v0)) / H, (x + 1 + (w - 2) * u1) / W, 1 - (y + 1 + (h - 2) * (1 - v1)) / H];
}
/** The three pictures: [sheet, file, width ÷ height]. */
export const ART = [['morning', 'morning.jpg', 698 / 856], ['party', 'tea-party.jpg', 816 / 1153], ['skies', 'three-skies.jpg', 709 / 854]];
