// 빈자리 채우기 (그림 화면). 사실적인 화면은 ../real/conv-fill.js예요.
import { flat } from './wash.js';

export const STEPS = ['같은 물건끼리 빈자리 채우기', '뒤에 있는 물건 앞으로 당기기', '이름이 보이게 돌리기'];
export const run = flat({ icon: '🍜', sheet: '빈자리 채우는 순서', steps: STEPS, scene: 'store', head: '빈자리를 모두 채웠어요! 🍜', rows: [['진열', '라면은 라면끼리, 과자는 과자끼리']], tools: [
  { e: '🍜', n: '라면', at: [560, 330], drop: true },
  { e: '🤏', n: '당기기', at: [800, 330], drop: true },
  { e: '🔄', n: '돌리기', at: [1040, 330], drop: true },
] });
