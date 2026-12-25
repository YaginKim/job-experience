// 마지막 질문과 인사 (그림 화면). 사실적인 화면은 ../real/itv-end.js예요.
import { flat } from './wash.js';

export const STEPS = ['하고 싶은 말 하기', '감사 인사 하기', '의자 넣고 나가기'];
export const run = flat({ icon: '🎉', sheet: '면접을 마치는 순서', steps: STEPS, scene: 'office', head: '끝까지 멋졌어요! 🎉', who: '면접관', guest: { shirt: '#2c3548' }, rows: [['나갈 때', '의자 넣고 조용히']], tools: [
  { e: '💬', n: '말하기', talk: true },
  { e: '🙇', n: '감사 인사', at: [1330, 520], drop: true },
  { e: '🪑', n: '의자 넣기', at: [800, 520], drop: true },
] });
