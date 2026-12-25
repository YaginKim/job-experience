// 손님이 찾는 옷 찾아 드리기 (그림 화면). 사실적인 화면은 ../real/shop-find.js예요.
import { flat } from './wash.js';

export const STEPS = ['손님께 웃으며 대답하기', '선반에서 하늘색 M 사이즈 찾기', '두 손으로 드리기'];
export const run = flat({ icon: '🔎', sheet: '손님 돕는 순서', steps: STEPS, scene: 'shop', who: '손님', head: '손님이 찾던 옷을 드렸어요! 🔎', rows: [['찾은 옷', '하늘색 M']], tools: [
  { talk: true, e: '', n: '' },
  { e: '👕', n: '하늘색 M', at: [560, 330], drop: true },
  { e: '🤲', n: '두 손', at: [1100, 420], drop: true },
] });
