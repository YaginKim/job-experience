// 새 옷에 가격표 달기 (그림 화면). 사실적인 화면은 ../real/shop-price.js예요.
import { flat } from './wash.js';

export const STEPS = ['옷 종류에 맞는 가격표 고르기', '옷 라벨에 가격표 대기', '택 총으로 톡 달기'];
export const run = flat({ icon: '🏷️', sheet: '가격표 다는 순서', steps: STEPS, scene: 'shop', head: '가격표를 모두 달았어요! 🏷️', rows: [['반팔 티셔츠', '12,900원'], ['셔츠', '29,900원'], ['바지', '34,900원']], tools: [
  { e: '📋', n: '가격 목록', at: [800, 330], drop: true },
  { e: '🏷️', n: '가격표', at: [800, 430], drop: true },
  { e: '📌', n: '택 총', at: [860, 430] },
] });
