// 셔츠 행잉 (그림 화면). 사실적인 화면은 ../real/shop-hang.js예요.
import { flat } from './wash.js';

export const STEPS = ['사이즈가 같은 옷걸이 고르기', '몸통 쪽으로 옷걸이 넣기', '목으로 고리 꺼내기', '사이즈 자리에 걸기'];
export const run = flat({ icon: '👔', sheet: '셔츠 거는 순서', steps: STEPS, scene: 'shop', head: '셔츠를 걸었어요! 👔', rows: [['넣는 방향', '아래(몸통) → 목']], tools: [
  { e: '🪝', n: 'L 옷걸이', at: [800, 420], drop: true },
  { e: '⬆️', n: '밀어 넣기', at: [800, 520], drop: true },
  { e: '👌', n: '고리 꺼내기', at: [800, 350], drop: true },
  { e: '👔', n: 'L 셔츠', at: [900, 260], drop: true },
] });
