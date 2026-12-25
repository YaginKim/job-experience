// 식판 치우기 (그림 화면). 사실적인 화면은 ../real/care-clear.js예요.
import { flat } from './wash.js';

export const STEPS = ['다 드셨는지 여쭤보기', '드신 양 적기', '식판 치우기', '식탁 닦기', '불편한 점 알리기'];
export const run = flat({ icon: '🧽', sheet: '식사 뒤에 할 일', steps: STEPS, scene: 'care', head: '깨끗하게 치웠어요! 🧽', rows: [['알린 것', '어지러우심 → 간호사 호출']], tools: [
  { e: '🗨️', n: '여쭤보기', at: [520, 330], drop: true },
  { e: '📝', n: '드신 양', at: [800, 430], drop: true },
  { e: '🍱', n: '식판', at: [1330, 400], drop: true },
  { e: '🧽', n: '행주', at: [800, 430], drop: true },
  { e: '🔔', n: '호출 벨', at: [380, 220], drop: true },
] });
