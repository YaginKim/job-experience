// 작업 준비하기 (그림 화면). 사실적인 화면은 ../real/wheel-gear.js예요.
import { flat } from './wash.js';

export const STEPS = ['방수 앞치마 입기', '팔토시 끼우기', '장갑 끼기'];
export const run = flat({ icon: '🧤', sheet: '입는 순서', steps: STEPS, scene: 'wheel', dirt: false, head: '작업 준비 끝! 🧤', who: '나', rows: [['입은 순서','앞치마 → 팔토시 → 장갑']], tools: [
  { e: '🥼', n: '앞치마', at: [1330, 420], drop: true },
  { e: '💪', n: '팔토시', at: [1330, 400], drop: true },
  { e: '🧤', n: '장갑', at: [1330, 470], drop: true },
] });
