// 섞인 사이즈 정리 (그림 화면). 사실적인 화면은 ../real/shop-size.js예요.
import { flat } from './wash.js';

export const STEPS = ['옷과 자리의 글자 견주어 보기', '잘못 걸린 옷 4벌 옮겨 걸기', '옷 사이 간격 맞추기'];
export const run = flat({ icon: '🔤', sheet: '사이즈 정리하는 순서', steps: STEPS, scene: 'shop', head: '사이즈를 모두 맞췄어요! 🔤', rows: [['사이즈 순서', 'S → M → L → XL']], tools: [
  { e: '👀', n: '살펴보기', at: [800, 380], drop: true },
  { e: '👔', n: '옮길 옷', at: [560, 300], drop: true },
  { e: '👐', n: '간격 맞추기', at: [800, 300] },
] });
