// 마지막 점검과 차 전달 (그림 화면). 사실적인 화면은 ../real/wash-check.js예요.
import { flat } from './wash.js';

export const STEPS = ['빠진 곳 3군데 찾아 닦기', '차 번호에 맞는 열쇠 챙기기', '손님께 인사하고 열쇠 드리기'];
export const run = flat({ icon: '🔑', sheet: '점검하고 전달하는 순서', steps: STEPS, scene: 'car', who: '손님', guest: { shirt: '#75654f', owner: true }, head: '차를 깨끗하게 전달했어요! 🔑', rows: [], tools: [
  {e: '🟨', n: '마른걸레', spots: [[500, 480], [930, 480], [700, 340]]},
  {e: '🔑', n: '46더 5734', at: [1250,640], drop: true},
  {talk: true, e: '', n: ''},
] });
