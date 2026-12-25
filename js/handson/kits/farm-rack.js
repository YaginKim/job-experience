// 선반에서 새싹 키우기 (그림 화면). 사실적인 화면은 ../real/farm-rack.js예요.
import { flat } from './wash.js';

export const STEPS = ['이름표 보고 선반에 넣기', '새싹 골고루 뒤집기', '물 뿌리기'];
export const run = flat({ icon: '💡', sheet: '선반 재배 순서', steps: STEPS, scene: 'farm', head: '새싹이 잘 자라요! 💡', rows: [['뒤집는 까닭', '서로 눌려서 상하지 않게']], tools: [
  { e: '🧺', n: '트레이', at: [1330, 400], drop: true },
  { e: '✋', n: '뒤집기', at: [1330, 400], drop: true },
  { e: '💦', n: '분무기', at: [1330, 400], drop: true },
] });
