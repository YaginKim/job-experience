// Where everything printed in 이음 도서관 sits on its 4096 × 2048 sheet: [x, y, w, h] in pixels.
// The drawing is in lib-atlas.js (browser only); the models only need the rectangles.
export const LIB_ATLAS = [4096, 2048];
export const LIB_SHEETS = {
  spines: [0, 0, 2016, 420], covers: [0, 428, 1680, 280], index: [0, 716, 1680, 320], name: [0, 1044, 1500, 240], board: [0, 1292, 1400, 750], rules: [1408, 1292, 520, 700],
  door: [2032, 0, 600, 160], exit: [2640, 0, 400, 160], kids: [2032, 168, 640, 200], quiet: [2680, 168, 360, 200],
  pc: [2032, 376, 512, 320], desk: [2552, 376, 512, 320], clock: [2032, 704, 384, 384], strip: [2424, 704, 640, 120],
  card: [2424, 832, 320, 200], barcode: [2752, 832, 300, 120], hours: [2032, 1096, 500, 400], pick: [2540, 1096, 520, 700], returns: [2032, 1504, 500, 180], repair: [2032, 1692, 500, 180],
  mural: [3072, 0, 1024, 1024], plate: [3072, 1032, 1024, 160], cart: [3072, 1200, 1024, 120], kidsigns: [3072, 1328, 1024, 200],
};
export function lsheet(name, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const [x, y, w, h] = LIB_SHEETS[name]; const [W, H] = LIB_ATLAS;
  return [(x + 1 + (w - 2) * u0) / W, 1 - (y + 1 + (h - 2) * (1 - v0)) / H, (x + 1 + (w - 2) * u1) / W, 1 - (y + 1 + (h - 2) * (1 - v1)) / H];
}

/** Book colours: one spine design per colour on the 'spines' sheet (48 of them, 42 px each). */
export const SPINE_N = 48;
export const SPINES = ['#2f5a3c', '#c9b98f', '#7a2e2a', '#e8e2d2', '#3b5f8a', '#d8a63a', '#5c7d47', '#efe9dc', '#1f2c3b', '#b4553b', '#8aa6b8', '#f2d6a0',
  '#4a3b5c', '#a7c46a', '#d9dcd3', '#6b4a32', '#e3b8a4', '#24485a', '#c4cf9a', '#913f4a', '#f5f1e6', '#5a6f78', '#e6c456', '#355e3b',
  '#cf8a5c', '#2c3d6b', '#b9c6c0', '#7d8f4e', '#ead9c0', '#5b2f3c', '#93b5a5', '#d4593f', '#3e4a3c', '#e9e0b8', '#6f8fb3', '#a86f3c',
  '#f0ece0', '#486b5a', '#c2a5cf', '#8c3324', '#dfe8d0', '#2e5e6b', '#e7b07a', '#40332a', '#9bbf56', '#c7d3dc', '#7b5a8c', '#e4d7a8'];
/** The four freestanding stacks and what their index plates say. */
export const STACKS = [
  { head: '000 – 300', rows: [['000', '총류'], ['100', '철학'], ['200', '종교'], ['300', '사회과학']] },
  { head: '400 – 600', rows: [['400', '자연과학'], ['500', '기술과학'], ['600', '예술']] },
  { head: '700 – 900', rows: [['700', '언어'], ['800', '문학'], ['900', '역사']] },
  { head: '어린이', rows: [['유', '그림책'], ['아', '동화'], ['', '학습 만화']] },
];
