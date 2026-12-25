// 창가로 모셔다드리기 (그림 화면). 사실적인 화면은 ../real/care-walk.js예요.
import { flat } from './wash.js';

export const STEPS = ['브레이크 풀기', '천천히 밀기', '멈추고 브레이크 잠그기', '담요 덮고 여쭤보기'];
export const run = flat({ icon: '🌤️', sheet: '휠체어로 모시는 순서', steps: STEPS, scene: 'care', head: '창가까지 잘 모셨어요! 🌤️', rows: [['밀 때', '천천히 걷는 속도로']], tools: [
  { e: '🔓', n: '브레이크 풀기', at: [1330, 520], drop: true },
  { e: '🦽', n: '밀기', at: [300, 480], drop: true },
  { e: '🔒', n: '잠그기', at: [300, 520], drop: true },
  { e: '🧣', n: '담요', at: [300, 460], drop: true },
] });
