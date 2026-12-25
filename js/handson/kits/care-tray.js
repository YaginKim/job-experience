// 식판 찾아 나르기 (그림 화면). 사실적인 화면은 ../real/care-tray.js예요.
import { flat } from './wash.js';

export const STEPS = ['이름표 확인하기', '식판 꺼내기', '천천히 나르기'];
export const run = flat({ icon: '🍱', sheet: '식판 나르는 순서', steps: STEPS, scene: 'care', head: '식판을 잘 옮겼어요! 🍱', rows: [['확인한 것', '침대 번호, 이름, 식사']], tools: [
  { e: '🏷️', n: '이름표', at: [1330, 400], drop: true },
  { e: '🍱', n: '식판', at: [1330, 400], drop: true },
  { e: '🚶', n: '천천히 걷기', at: [800, 430], drop: true },
] });
