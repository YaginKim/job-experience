// 쓰레기통 비우기 (그림 화면). 사실적인 화면은 ../real/conv-trash.js예요.
import { flat } from './wash.js';

export const STEPS = ['고무장갑 끼기', '봉투 묶어 꺼내기', '재활용 나누기', '새 봉투 씌우기'];
export const run = flat({ icon: '🗑️', sheet: '쓰레기통 비우는 순서', steps: STEPS, scene: 'store', head: '쓰레기통을 비웠어요! 🗑️', rows: [['순서', '장갑 → 묶기 → 나누기 → 새 봉투']], tools: [
  { e: '🧤', n: '고무장갑', at: [800, 440], drop: true },
  { e: '🛍️', n: '봉투', at: [420, 500], drop: true },
  { e: '♻️', n: '재활용', at: [1100, 440], drop: true },
  { e: '🆕', n: '새 봉투', at: [800, 480], drop: true },
] });
