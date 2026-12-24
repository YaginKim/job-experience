// 패닝하기 (그림 화면). 사실적인 화면은 ../real/bread-pan.js예요.
import { flat } from './wash.js';

export const STEPS = ['틀 8개 놓기', '반죽을 70%만 담기', '철판을 쳐서 공기 빼기'];
export const run = flat({ icon: '🧁', sheet: '패닝 순서', steps: STEPS, scene: 'bake', who: '카페 직원', head: '패닝 끝! 🧁', rows: [['담은 양', '틀의 70%쯤']], tools: [
  { e: '🧁', n: '틀', at: [800, 420] },
  { e: '🍫', n: '짤주머니', at: [800, 420] },
  { e: '👐', n: '톡톡', at: [800, 420] },
] });
