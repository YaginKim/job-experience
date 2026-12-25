// 무게 재고 포장하기 (그림 화면). 사실적인 화면은 ../real/farm-pack.js예요.
import { flat } from './wash.js';

export const STEPS = ['저울로 100 g 담기', '뚜껑 덮고 라벨 붙이기', '상자에 넣고 테이프 붙이기'];
export const run = flat({ icon: '⚖️', sheet: '포장하는 순서', steps: STEPS, scene: 'farm', head: '모둠 새싹을 포장했어요! ⚖️', rows: [['한 팩', '100 g']], tools: [
  { e: '⚖️', n: '저울', at: [800, 470], drop: true },
  { e: '🏷️', n: '라벨', at: [800, 470], drop: true },
  { e: '📦', n: '상자', at: [800, 470], drop: true },
] });
