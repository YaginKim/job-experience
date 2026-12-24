// 위생 준비 (그림 화면). 사실적인 화면은 ../real/bread-gear.js예요.
import { flat } from './wash.js';

export const STEPS = ['손 씻고 물 잠그기', '앞치마 입기', '위생모 쓰기', '마스크 쓰기'];
export const run = flat({ icon: '🧼', sheet: '위생 준비 순서', steps: STEPS, scene: 'bake', who: '카페 직원', head: '위생 준비 끝! 🧼', rows: [['순서', '손 씻기 → 앞치마 → 위생모 → 마스크']], tools: [
  { e: '🧼', n: '비누', at: [800, 420] },
  { e: '🥼', n: '앞치마', at: [800, 420] },
  { e: '👨‍🍳', n: '위생모', at: [800, 420] },
  { e: '😷', n: '마스크', at: [800, 420] },
] });
