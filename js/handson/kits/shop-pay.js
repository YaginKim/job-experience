// 계산하고 포장하기 (그림 화면). 사실적인 화면은 ../real/shop-pay.js예요.
import { flat } from './wash.js';

export const STEPS = ['가격표 바코드 찍기', '카드 결제 누르기', '도난방지택 떼기', '쇼핑백에 담기', '두 손으로 드리며 인사하기'];
export const run = flat({ icon: '🛍️', sheet: '계산하고 포장하는 순서', steps: STEPS, scene: 'shop', who: '손님', head: '계산과 포장 끝! 🛍️', rows: [['합계', '42,800원']], tools: [
  { e: '📷', n: '스캐너', at: [800, 430], drop: true },
  { e: '💳', n: '카드', at: [1080, 400], drop: true },
  { e: '🧲', n: '분리기', at: [880, 500], drop: true },
  { e: '🛍️', n: '쇼핑백', at: [800, 440], drop: true },
  { talk: true, e: '', n: '' },
] });
