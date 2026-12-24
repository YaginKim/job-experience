// 스팀 세차기 준비 (그림 화면). 사실적인 화면은 ../real/wash-steamer.js예요.
import { flat } from './wash.js';

export const STEPS = ['물 밸브 열기', '전원 켜기', '압력 5바 확인하기', '물통에 시험 분사하기'];
export const run = flat({ icon: '♨️', sheet: '기계 준비 순서', steps: STEPS, scene: 'rack', who: '손님', head: '스팀 준비 끝! ♨️', rows: [], tools: [
  {e: '🔵', n: '물 밸브', at: [560,430], drop: true},
  {e: '🔌', n: '전원', at: [800,430], drop: true},
  {e: '🔎', n: '압력 확인', at: [1040,430], drop: true},
  {e: '💨', n: '스팀 건', at: [800,540]},
] });
