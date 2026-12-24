// 바퀴 닦기 (그림 화면). 사실적인 화면은 ../real/wash-wheel.js예요.
import { flat } from './wash.js';

export const STEPS = ['스팀으로 먼지 없애기', '회색 걸레로 물기 닦기', '타이어에 광택제 바르기', '솔로 휠 틈새 닦기'];
export const run = flat({ icon: '🛞', sheet: '바퀴 닦는 순서', steps: STEPS, scene: 'car', who: '손님', head: '바퀴 닦기 끝! 🛞', rows: [], tools: [
  {e: '💨', n: '스팀 건', at: [530,560]},
  {e: '⬜', n: '회색 걸레', at: [530,560]},
  {e: '🧽', n: '광택제', at: [530,560]},
  {e: '🖌️', n: '작은 솔', at: [530,560]},
] });
