// 휠체어 분해하기 (그림 화면). 사실적인 화면은 ../real/wheel-apart.js예요.
import { flat } from './wash.js';

export const STEPS = ['브레이크 잠그기', '방석과 발판 떼기', '스패너로 너트 풀기', '큰 바퀴 빼기'];
export const run = flat({ icon: '🔧', sheet: '분해하는 순서', steps: STEPS, scene: 'wheel', dirt: false, head: '분해를 마쳤어요! 🔧', rows: [['뗀 순서','방석 → 발판 → 너트 → 바퀴']], tools: [
  { e: '🛑', n: '브레이크', at: [905, 390], drop: true },
  { e: '🙌', n: '떼어 내기', at: [850, 400], drop: true },
  { e: '🔧', n: '스패너', at: [735, 470],  },
  { e: '🛞', n: '바퀴 빼기', at: [735, 470], drop: true },
] });
