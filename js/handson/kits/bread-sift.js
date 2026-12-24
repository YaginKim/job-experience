// 가루 체 치기 (그림 화면). 사실적인 화면은 ../real/bread-sift.js예요.
import { flat } from './wash.js';

export const STEPS = ['체를 그릇 위에 올리기', '밀가루와 코코아 붓기', '체를 흔들어 내리기', '남은 덩어리 부수기'];
export const run = flat({ icon: '🌫️', sheet: '체 치는 순서', steps: STEPS, scene: 'bake', who: '카페 직원', head: '가루 체 치기 끝! 🌫️', rows: [['까닭', '덩어리가 없어지고 공기가 들어가요']], tools: [
  { e: '🔘', n: '체', at: [800, 420] },
  { e: '🌾', n: '가루', at: [800, 420] },
  { e: '👐', n: '흔들기', at: [800, 420] },
  { e: '🥄', n: '주걱', at: [800, 420] },
] });
