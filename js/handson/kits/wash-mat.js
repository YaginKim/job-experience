// 발판 세척 (그림 화면). 사실적인 화면은 ../real/wash-mat.js예요.
import { flat } from './wash.js';

export const STEPS = ['먼지 털기', '스팀 뿌리기', '물기 닦기', '건조대에 걸기'];
export const run = flat({ icon: '⬛', sheet: '발판 씻는 순서', steps: STEPS, scene: 'rack', who: '손님', head: '발판 세척 끝! ⬛', rows: [], tools: [
  {e: '✋', n: '손으로 털기', at: [800,430]},
  {e: '💨', n: '스팀 건', at: [800,430]},
  {e: '🟦', n: '걸레', at: [800,430]},
  {e: '🪝', n: '발판 걸기', at: [800,320], drop: true},
] });
