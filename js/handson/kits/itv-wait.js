// 대기실에서 기다리기 (그림 화면). 사실적인 화면은 ../real/itv-wait.js예요.
import { flat } from './wash.js';

export const STEPS = ['20분 먼저 도착하기', '인사하고 접수하기', '휴대전화 끄기', '바르게 기다리기'];
export const run = flat({ icon: '🪑', sheet: '대기실에서 할 일', steps: STEPS, scene: 'office', head: '예의 바르게 기다렸어요! 🪑', who: '안내 직원', guest: { shirt: '#3f8a8a', long: true }, rows: [['도착한 시각', '면접 20분 전']], tools: [
  { e: '⏰', n: '9시 40분', at: [800, 300], drop: true },
  { e: '💬', n: '말하기', talk: true },
  { e: '📴', n: '전원 끄기', at: [800, 470], drop: true },
  { e: '🪑', n: '바르게 앉기', at: [300, 520], drop: true },
] });
