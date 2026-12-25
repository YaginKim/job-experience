// 준비물 챙기기 (그림 화면). 사실적인 화면은 ../real/itv-pack.js예요.
import { flat } from './wash.js';

export const STEPS = ['이력서와 신분증 넣기', '회사 메모와 수첩 넣기', '빠진 것 확인하기'];
export const run = flat({ icon: '👜', sheet: '준비물 챙기는 순서', steps: STEPS, scene: 'office', head: '준비물을 잘 챙겼어요! 👜', rows: [['가방에 넣은 것', '이력서, 신분증, 회사 메모, 수첩']], tools: [
  { e: '📄', n: '이력서', at: [800, 470], drop: true },
  { e: '📒', n: '회사 메모', at: [800, 470], drop: true },
  { e: '✅', n: '확인하기', at: [800, 470], drop: true },
] });
