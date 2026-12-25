// 새 물건 옮기기 (그림 화면). 사실적인 화면은 ../real/conv-move.js예요.
import { flat } from './wash.js';

export const STEPS = ['무거운 상자부터 아래에 싣기', '손수레를 천천히 밀어 옮기기', '바퀴 멈춤 장치 밟기'];
export const run = flat({ icon: '📦', sheet: '물건 옮기는 순서', steps: STEPS, scene: 'store', head: '새 물건을 옮겼어요! 📦', rows: [['싣는 순서', '무거운 것 → 가벼운 것']], tools: [
  { e: '📦', n: '12 kg 상자', at: [800, 480], drop: true },
  { e: '🛒', n: '손수레', at: [1150, 480], drop: true },
  { e: '🛑', n: '멈춤 장치', at: [1150, 520], drop: true },
] });
