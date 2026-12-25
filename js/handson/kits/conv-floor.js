// 바닥 쓸고 닦기 (그림 화면). 사실적인 화면은 ../real/conv-floor.js예요.
import { flat } from './wash.js';

export const STEPS = ['빗자루로 쓰레받기 쪽으로 쓸기', '쓰레받기 비우기', '미끄럼 주의 표지판 세우기', '대걸레로 닦기'];
export const run = flat({ icon: '🧹', sheet: '바닥 청소 순서', steps: STEPS, scene: 'store', head: '바닥이 반짝반짝해요! 🧹', rows: [['순서', '쓸기 → 비우기 → 표지판 → 닦기']], tools: [
  { e: '🧹', n: '빗자루', at: [800, 640] },
  { e: '🗑️', n: '쓰레받기', at: [1300, 600], drop: true },
  { e: '⚠️', n: '표지판', at: [500, 620], drop: true },
  { e: '🧼', n: '대걸레', spots: [[620, 660], [800, 660], [980, 660]] },
] });
