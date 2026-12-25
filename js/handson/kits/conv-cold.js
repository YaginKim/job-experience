// 냉장·냉동 나누어 넣기 (그림 화면). 사실적인 화면은 ../real/conv-cold.js예요.
import { flat } from './wash.js';

export const STEPS = ['냉장고와 냉동고 문 열기', '냉장과 냉동으로 나누어 넣기', '문을 꼭 닫기'];
export const run = flat({ icon: '🧊', sheet: '냉장·냉동 나누는 순서', steps: STEPS, scene: 'store', head: '차가운 곳에 잘 나눠 넣었어요! 🧊', rows: [['냉장', '음료'], ['냉동', '아이스크림, 만두, 얼음']], tools: [
  { e: '🚪', n: '문 열기', at: [800, 330], drop: true },
  { e: '🍦', n: '아이스크림', at: [1100, 330], drop: true },
  { e: '🚪', n: '문 닫기', at: [800, 330], drop: true },
] });
