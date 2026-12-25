// 티셔츠 폴딩 (그림 화면). 사실적인 화면은 ../real/shop-fold.js예요.
import { flat } from './wash.js';

export const STEPS = ['뒷면이 위로 오게 펴기', '양쪽을 안으로 접기', '반으로 접고 뒤집기', '사이즈에 맞는 자리에 놓기'];
export const run = flat({ icon: '👕', sheet: '티셔츠 개는 순서', steps: STEPS, scene: 'shop', head: '티셔츠를 반듯하게 갰어요! 👕', rows: [['접는 순서', '펴기 → 양쪽 → 반 → 뒤집기']], tools: [
  { e: '✋', n: '손바닥', at: [800, 420] },
  { e: '👐', n: '양쪽 접기', spots: [[920, 420], [680, 420]] },
  { e: '🔄', n: '뒤집기', at: [800, 480], drop: true },
  { e: '👕', n: 'M 사이즈', at: [560, 300], drop: true },
] });
