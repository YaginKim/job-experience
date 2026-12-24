// 작업대 청소 (그림 화면). 사실적인 화면은 ../real/bread-clean.js예요.
import { flat } from './wash.js';

export const STEPS = ['가루 쓸어 담기', '소독제 뿌리고 닦기', '쓴 도구를 설거지통에 담기'];
export const run = flat({ icon: '🧽', sheet: '청소 순서', steps: STEPS, scene: 'bake', who: '카페 직원', head: '작업대 청소 끝! 🧽', rows: [['청소', '쓸기 → 소독 → 닦기']], tools: [
  { e: '🧹', n: '솔', at: [800, 420] },
  { e: '🧽', n: '행주', at: [800, 420] },
  { e: '🥣', n: '도구', at: [800, 420] },
] });
