// 손잡이로 침대 세우기 (그림 화면). 사실적인 화면은 ../real/care-crank.js예요.
import { flat } from './wash.js';

export const STEPS = ['손잡이 꺼내기', '오른쪽으로 돌려 세우기', '편하신지 여쭤보기', '왼쪽으로 돌려 눕히기', '손잡이 접어 넣기'];
export const run = flat({ icon: '🔄', sheet: '침대 세우고 눕히는 순서', steps: STEPS, scene: 'care', head: '침대를 잘 움직였어요! 🔄', rows: [['세울 때 / 눕힐 때', '오른쪽 / 왼쪽']], tools: [
  { e: '🔧', n: '손잡이', at: [1080, 520], drop: true },
  { e: '↪️', n: '오른쪽', at: [1080, 520], drop: true },
  { e: '💬', n: '여쭤보기', at: [520, 330], drop: true },
  { e: '↩️', n: '왼쪽', at: [1080, 520], drop: true },
  { e: '📥', n: '넣기', at: [1080, 520], drop: true },
] });
