// 식사 준비해 드리기 (그림 화면). 사실적인 화면은 ../real/care-meal.js예요.
import { flat } from './wash.js';

export const STEPS = ['인사하고 여쭤보기', '침대 식탁 밀어 오기', '식판 놓기', '숟가락과 빨대 챙기기'];
export const run = flat({ icon: '🥣', sheet: '식사 준비하는 순서', steps: STEPS, scene: 'care', head: '식사를 차려 드렸어요! 🥣', who: '할머니', guest: { shirt: '#a9c6e0', hair: '#c4c3bf' }, rows: [['먼저 한 일', '인사하고 여쭤보기']], tools: [
  { e: '💬', n: '여쭤보기', talk: true },
  { e: '🛒', n: '침대 식탁', at: [800, 430], drop: true },
  { e: '🍱', n: '식판', at: [800, 430], drop: true },
  { e: '🥄', n: '숟가락', at: [800, 430], drop: true },
] });
