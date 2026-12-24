// 보호 장비 착용 (그림 화면). 사실적인 화면은 ../real/wash-gear.js예요.
import { flat } from './wash.js';

export const STEPS = ['장화 신기', '방수 앞치마 입기', '마스크와 보안경 쓰기', '고무장갑 끼기'];
export const run = flat({ icon: '🥽', sheet: '장비 입는 순서', steps: STEPS, scene: 'rack', who: '손님', head: '보호 장비 착용 끝! 🥽', rows: [], tools: [
  {e: '👢', n: '장화', at: [800,560], drop: true},
  {e: '🥼', n: '방수 앞치마', at: [800,450], drop: true},
  {e: '🥽', n: '보안경', at: [800,320], drop: true},
  {e: '🧤', n: '고무장갑', at: [800,430], drop: true},
] });
