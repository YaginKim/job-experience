// 일할 준비하기 (그림 화면). 사실적인 화면은 ../real/care-ready.js예요.
import { flat } from './wash.js';

export const STEPS = ['손 소독하기', '마스크 쓰기', '앞치마 입기'];
export const run = flat({ icon: '🧴', sheet: '일하기 전 순서', steps: STEPS, scene: 'care', head: '일할 준비가 됐어요! 🧴', rows: [['순서', '손 소독 → 마스크 → 앞치마']], tools: [
  { e: '🧴', n: '손 소독제', at: [1330, 470], drop: true },
  { e: '😷', n: '마스크', at: [1330, 330], drop: true },
  { e: '🥼', n: '앞치마', at: [1330, 470], drop: true },
] });
