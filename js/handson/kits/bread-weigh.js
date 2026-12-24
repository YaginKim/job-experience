// 재료 계량 (그림 화면). 사실적인 화면은 ../real/bread-weigh.js예요.
import { flat } from './wash.js';

export const STEPS = ['빈 그릇 올리고 0 맞추기', '밀가루 200 g 재기', '설탕 120 g 재기', '코코아가루 40 g 재기'];
export const run = flat({ icon: '⚖️', sheet: '계량 순서', steps: STEPS, scene: 'bake', who: '카페 직원', head: '재료 계량 끝! ⚖️', rows: [['잰 것', '밀가루 200 g, 설탕 120 g, 코코아 40 g']], tools: [
  { e: '🥣', n: '그릇', at: [800, 420] },
  { e: '🌾', n: '밀가루', at: [800, 420] },
  { e: '🍚', n: '설탕', at: [800, 420] },
  { e: '🍫', n: '코코아', at: [800, 420] },
] });
