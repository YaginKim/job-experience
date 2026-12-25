// 바퀴에 바람 넣기 (그림 화면). 사실적인 화면은 ../real/wheel-air.js예요.
import { flat } from './wash.js';

export const STEPS = ['밸브 뚜껑 열기', '펌프 호스 끼우기', '초록색까지 바람 넣기', '호스 빼고 뚜껑 닫기', '눌러서 확인하기'];
export const run = flat({ icon: '🛞', sheet: '바람 넣는 순서', steps: STEPS, scene: 'wheel', dirt: false, head: '바람을 알맞게 넣었어요! 🛞', rows: [['압력계','초록색까지']], tools: [
  { e: '🔘', n: '뚜껑 열기', at: [735, 540], drop: true },
  { e: '🪢', n: '호스', at: [735, 540], drop: true },
  { e: '💨', n: '펌프', at: [735, 470],  },
  { e: '⚫', n: '뚜껑 닫기', at: [735, 540], drop: true },
  { e: '👇', n: '눌러 보기', at: [735, 470], drop: true },
] });
