// 실내 청소 (그림 화면). 사실적인 화면은 ../real/wash-inside.js예요.
import { flat } from './wash.js';

export const STEPS = ['발판 꺼내기', '청소기로 의자와 바닥 청소하기', '에어건으로 틈새 먼지 털기', '걸레로 운전대와 앞쪽 닦기'];
export const run = flat({ icon: '🧹', sheet: '실내 청소 순서', steps: STEPS, scene: 'car', who: '손님', head: '실내 청소 끝! 🧹', rows: [], tools: [
  {e: '⬛', n: '발판', at: [1250,640], drop: true},
  {e: '🧹', n: '청소기', at: [820,400]},
  {e: '💨', n: '에어건', at: [740,400]},
  {e: '🟦', n: '걸레', at: [660,390]},
] });
