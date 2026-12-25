// 손님 계산하기 (그림 화면). 사실적인 화면은 ../real/conv-pay.js예요.
import { flat } from './wash.js';

export const STEPS = ['인사하고 봉투가 필요한지 묻기', '바코드 찍기', '금액을 말하고 카드 결제하기', '삼각김밥 데우기', '두 손으로 드리며 인사하기'];
export const run = flat({ icon: '💳', sheet: '손님 계산하는 순서', steps: STEPS, scene: 'store', who: '손님', head: '계산을 잘 도와 드렸어요! 💳', rows: [['합계', '3,600원']], tools: [
  { talk: true, e: '', n: '' },
  { e: '📷', n: '스캐너', at: [800, 440], drop: true },
  { e: '💳', n: '카드', at: [1080, 440], drop: true },
  { e: '🍙', n: '삼각김밥', at: [560, 440], drop: true },
  { e: '🤲', n: '두 손', at: [1250, 420], drop: true },
] });
