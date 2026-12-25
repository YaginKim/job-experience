// 바르게 인사하기 (그림 화면). 사실적인 화면은 ../real/itv-bow.js예요.
import { flat } from './wash.js';

export const STEPS = ['손 모으고 바로 서기', '인사말 먼저 하기', '35~45도로 숙이기', '천천히 일어나기'];
export const run = flat({ icon: '🙇', sheet: '인사하는 순서', steps: STEPS, scene: 'office', head: '바르게 인사했어요! 🙇', rows: [['순서', '말 먼저, 그다음 숙이기']], tools: [
  { e: '🧍', n: '바로 서기', at: [800, 470], drop: true },
  { e: '🗨️', n: '안녕하십니까', at: [800, 470], drop: true },
  { e: '🙇', n: '숙이기', at: [800, 470], drop: true },
  { e: '⬆️', n: '일어나기', at: [800, 470], drop: true },
] });
