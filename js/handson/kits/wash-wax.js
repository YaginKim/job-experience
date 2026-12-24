// 물기 닦고 물 왁스 (그림 화면). 사실적인 화면은 ../real/wash-wax.js예요.
import { flat } from './wash.js';

export const STEPS = ['파란 걸레로 물기 닦기', '물 왁스 뿌리기', '노란 걸레로 광내기'];
export const run = flat({ icon: '✨', sheet: '광내는 순서', steps: STEPS, scene: 'car', who: '손님', head: '반짝반짝 광내기 끝! ✨', rows: [], tools: [
  {e: '🟦', n: '파란 걸레', at: [760,440]},
  {e: '🧴', n: '물 왁스', at: [640,450]},
  {e: '🟨', n: '노란 걸레', at: [860,440]},
] });
