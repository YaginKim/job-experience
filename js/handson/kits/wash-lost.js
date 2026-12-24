// 차 안의 지갑 찾기 (그림 화면). 사실적인 화면은 ../real/wash-lost.js예요.
import { flat } from './wash.js';

export const STEPS = ['운전석 둘레 살펴보기', '팀장님께 알리기', '지갑을 봉투에 넣기', '이름표 골라 붙이기'];
export const run = flat({ icon: '👛', sheet: '분실물 찾는 순서', steps: STEPS, scene: 'car', who: '세차 팀장님', head: '지갑을 찾아 드렸어요! 👛', rows: [], tools: [
  {e: '🔦', n: '손전등', at: [740,400]},
  {talk: true, e: '', n: ''},
  {e: '👛', n: '지갑', at: [1250,640], drop: true},
  {e: '🏷️', n: '46더 5734', at: [1250,640], drop: true},
] });
