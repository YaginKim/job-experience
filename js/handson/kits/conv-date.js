// 유통기한 확인하기 (그림 화면). 사실적인 화면은 ../real/conv-date.js예요.
import { flat } from './wash.js';

export const STEPS = ['달력에서 오늘 날짜 찾기', '날짜가 지난 상품 빼기', '날짜가 빠른 우유를 앞에 놓기'];
export const run = flat({ icon: '📅', sheet: '유통기한 확인하는 순서', steps: STEPS, scene: 'store', head: '유통기한을 모두 확인했어요! 📅', rows: [['오늘', '12월 5일'], ['우유 순서', '6일 → 9일 → 12일']], tools: [
  { e: '📅', n: '12월 5일', at: [800, 330], drop: true },
  { e: '🥪', n: '3일까지', at: [1200, 480], drop: true },
  { e: '🥛', n: '6일까지', at: [560, 330], drop: true },
] });
