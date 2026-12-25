// 마음 돌보기 (그림 화면). 사실적인 화면은 ../real/rsp-calm.js예요.
import { flat } from './wash.js';

export const STEPS = ['숨 고르기', '따뜻한 차 우리기', '나를 응원하는 말 고르기'];
export const run = flat({ icon: '🍵', sheet: '마음 돌보는 순서', steps: STEPS, scene: 'office', head: '마음이 조금 편해졌어요! 🍵', rows: [['마음 돌보기', '숨 고르기, 따뜻한 차, 응원하는 말']], tools: [
  { e: '🌬️', n: '숨 쉬기', at: [800, 470], drop: true },
  { e: '🍵', n: '차 한 잔', at: [800, 470], drop: true },
  { e: '💛', n: '괜찮아!', at: [800, 470], drop: true },
] });
