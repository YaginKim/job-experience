// 어려운 질문에 대답하기 (그림 화면). 사실적인 화면은 ../real/itv-solve.js예요.
import { flat } from './wash.js';

export const STEPS = ['친구 전화가 왔을 때', '동료가 실수했을 때', '늦게까지 일해야 할 때'];
export const run = flat({ icon: '🧩', sheet: '생각해 볼 문제', steps: STEPS, scene: 'office', head: '문제를 잘 해결했어요! 🧩', who: '면접관', guest: { shirt: '#2c3548' }, rows: [['어려운 일이 생기면', '알리고, 상의하기']], tools: [
  { e: '💬', n: '말하기', talk: true },
  { e: '🧹', n: '함께 돕기', at: [1330, 520], drop: true },
  { e: '🗣️', n: '상의하기', at: [1330, 520], drop: true },
] });
