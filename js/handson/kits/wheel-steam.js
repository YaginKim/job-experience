// 부품 씻고 소독하기 (그림 화면). 사실적인 화면은 ../real/wheel-steam.js예요.
import { flat } from './wash.js';

export const STEPS = ['스팀으로 흙과 세균 없애기', '붓으로 틈새 털기', '손걸레로 물기 닦기'];
export const run = flat({ icon: '♨️', sheet: '씻고 소독하는 순서', steps: STEPS, scene: 'wheel', head: '깨끗하게 소독했어요! ♨️', rows: [['순서','스팀 → 붓 → 손걸레']], tools: [
  { e: '♨️', n: '스팀 건', at: [735, 470],  },
  { e: '🖌️', n: '붓', at: [735, 470],  },
  { e: '🧽', n: '손걸레', at: [735, 470],  },
] });
