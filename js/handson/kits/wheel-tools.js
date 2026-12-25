// 도구 준비하기 (그림 화면). 사실적인 화면은 ../real/wheel-tools.js예요.
import { flat } from './wash.js';

export const STEPS = ['나사 돌리는 드라이버', '너트 조이는 스패너', '씻고 닦는 도구 세 가지'];
export const run = flat({ icon: '🧰', sheet: '도구 준비하는 순서', steps: STEPS, scene: 'wheel', dirt: false, head: '도구를 모두 챙겼어요! 🧰', rows: [['챙긴 도구','드라이버, 스패너, 세척 도구']], tools: [
  { e: '🪛', n: '드라이버', at: [330, 480], drop: true },
  { e: '🔧', n: '스패너', at: [330, 480], drop: true },
  { e: '🧽', n: '세척 도구', at: [330, 480], drop: true },
] });
