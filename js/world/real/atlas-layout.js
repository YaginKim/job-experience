// Where each printed sheet sits in the 2048 px atlas: [x, y, w, h] in pixels.
// The drawing itself is in atlas.js (browser only); models only need the rectangles.
export const ATLAS = 2048;
export const SHEETS = {
  cartonA: [0, 0, 512, 384], cartonB: [520, 0, 512, 384], label: [1040, 0, 256, 160], electric: [1728, 0, 192, 192],
  orders: [0, 400, 384, 544], safety: [400, 400, 384, 544], schedule: [800, 400, 512, 384], clock: [1320, 400, 384, 384],
  extinguisher: [1728, 200, 192, 256], calendar: [1728, 480, 320, 420],
  exit: [0, 960, 512, 192], bins: [520, 950, 256, 330], control: [800, 800, 256, 256], mat: [1080, 800, 640, 400],
  door: [0, 1160, 320, 96], fanbox: [0, 1280, 512, 512], tagB: [1728, 910, 128, 128], manual: [700, 1280, 320, 448],
  screen: [1060, 1240, 384, 256], stripes: [1060, 1520, 512, 64], poster: [1500, 1240, 448, 640], recycle: [520, 1440, 160, 160],
  sack: [1060, 1600, 320, 400],
};
export function sheet(name, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const [x, y, w, h] = SHEETS[name];
  return [(x + 1 + (w - 2) * u0) / ATLAS, 1 - (y + 1 + (h - 2) * (1 - v0)) / ATLAS, (x + 1 + (w - 2) * u1) / ATLAS, 1 - (y + 1 + (h - 2) * (1 - v1)) / ATLAS];
}
