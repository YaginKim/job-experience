// 피팅룸 거울 닦기 (그림 화면). 사실적인 화면은 ../real/shop-mirror.js예요.
import { flat } from './wash.js';

export const STEPS = ['손님이 두고 간 옷 치우기', '유리 세정제 뿌리기', '마른 천으로 위에서 아래로 닦기'];
export const run = flat({ icon: '🪞', sheet: '거울 닦는 순서', steps: STEPS, scene: 'shop', head: '거울이 반짝반짝해요! 🪞', rows: [['닦는 방향', '위에서 아래로']], tools: [
  { e: '👚', n: '두고 간 옷', at: [560, 300], drop: true },
  { e: '🧴', n: '세정제', at: [800, 400], drop: true },
  { e: '🧽', n: '마른 천', spots: [[800, 340], [800, 420], [800, 500]] },
] });
