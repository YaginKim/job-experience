// 먹고 가는 자리 닦기 (그림 화면). 사실적인 화면은 ../real/conv-table.js예요.
import { flat } from './wash.js';

export const STEPS = ['남은 쓰레기 버리기', '소독제 뿌리기', '손걸레로 닦기', '의자 넣기'];
export const run = flat({ icon: '🧽', sheet: '자리 닦는 순서', steps: STEPS, scene: 'store', head: '자리가 깨끗해졌어요! 🧽', rows: [['닦는 순서', '치우기 → 뿌리기 → 닦기']], tools: [
  { e: '🗑️', n: '쓰레기', at: [1300, 480], drop: true },
  { e: '🧴', n: '소독제', at: [800, 440], drop: true },
  { e: '🧽', n: '손걸레', spots: [[620, 460], [800, 460], [980, 460]] },
  { e: '🪑', n: '의자', at: [800, 520], drop: true },
] });
