// 반죽하기 (그림 화면). 사실적인 화면은 ../real/bread-mix.js예요.
import { flat } from './wash.js';

export const STEPS = ['재료를 차례대로 넣기', '안전망 닫고 돌리기', '멈추고 가장자리 긁기', '다시 돌리고 멈추기'];
export const run = flat({ icon: '🥣', sheet: '반죽 순서', steps: STEPS, scene: 'bake', who: '카페 직원', head: '반죽 끝! 🥣', rows: [['순서', '버터 → 설탕 → 소금 → 달걀 → 우유 → 가루'], ['안전', '멈춘 다음에 손을 넣어요']], tools: [
  { e: '🧈', n: '재료', at: [800, 420] },
  { e: '🟢', n: '시작', at: [800, 420] },
  { e: '🥄', n: '주걱', at: [800, 420] },
  { e: '🔴', n: '멈춤', at: [800, 420] },
] });
