// The table of the planting class with the two people across it: a neighbour and a young one. Shared by farm-plant and farm-tidy.
import { F, P, sitter, surf } from './farm.js';
import { someone } from './people.js';

const NEAR = { sweater: surf('#33415c', 0.95, 0, 7), pants: surf('#2b2d33', 0.92), hair: surf('#2b2320', 0.6), long: false }; const YOUNG = { sweater: surf('#a8322c', 0.95, 0, 7), pants: surf('#33363c', 0.92), hair: surf('#4a3226', 0.6), long: true };
export async function classroom(st) {
  const C = P.CLASS; st.put(g => P.woodTable(g, C.w, C.d, C.h, F.oak)); return Promise.all([['indigo', NEAR, -0.58], ['racer', YOUNG, 0.56]].map(([who, look, x]) => { st.put(P.woodChair, [x, 0, -0.76], [0, Math.PI, 0]); return someone(st, who, [x, 0, -0.74], 0, { sit: 0.45, arms: 'lap' }, () => sitter(st, look, [x, 0, -0.74], 0, { hand: 0.62, reach: 0.02 })); }));
}
