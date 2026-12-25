// 매입 전표와 맞춰 보기 (그림 화면). 사실적인 화면은 ../real/conv-check.js예요.
import { flat } from './wash.js';

export const STEPS = ['상자 속 물건 하나씩 세기', '전표의 수와 견주어 보기', '모자란 물건 알리기'];
export const run = flat({ icon: '📋', sheet: '전표와 맞춰 보는 순서', steps: STEPS, scene: 'store', head: '전표와 모두 맞춰 봤어요! 📋', rows: [['흰우유', '9개 · 1개 모자라요']], tools: [
  { e: '🥛', n: '흰우유 9개', at: [800, 480], drop: true },
  { e: '📋', n: '매입 전표', at: [800, 420], drop: true },
  { e: '📱', n: '알리기', at: [1100, 420], drop: true },
] });
