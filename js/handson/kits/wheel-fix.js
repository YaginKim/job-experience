// 고치고 조립하기 (그림 화면). 사실적인 화면은 ../real/wheel-fix.js예요.
import { flat } from './wash.js';

export const STEPS = ['큰 바퀴 끼우기', '스패너로 너트 조이기', '발판 걸고 나사 조이기', '방석 얹기', '브레이크 시험하기'];
export const run = flat({ icon: '🔩', sheet: '조립하는 순서', steps: STEPS, scene: 'wheel', dirt: false, head: '휠체어를 고쳤어요! 🔩', rows: [['조립 순서','바퀴 → 너트 → 발판 → 방석']], tools: [
  { e: '🛞', n: '큰 바퀴', at: [735, 470], drop: true },
  { e: '🔧', n: '스패너', at: [735, 470],  },
  { e: '🪛', n: '드라이버', at: [960, 420],  },
  { e: '🟦', n: '방석', at: [850, 400], drop: true },
  { e: '🛑', n: '브레이크', at: [905, 390], drop: true },
] });
