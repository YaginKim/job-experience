// 꺼내서 식히기 (그림 화면). 사실적인 화면은 ../real/bread-cool.js예요.
import { flat } from './wash.js';

export const STEPS = ['오븐 장갑 두 손에 끼기', '철판 꺼내고 문 닫기', '머핀을 식힘망에 옮기기', '다 식었는지 확인하기'];
export const run = flat({ icon: '🌬️', sheet: '식히는 순서', steps: STEPS, scene: 'bake', who: '카페 직원', head: '식히기 끝! 🌬️', rows: [['까닭', '뜨거울 때 포장하면 물방울이 생겨요']], tools: [
  { e: '🧤', n: '장갑', at: [800, 420] },
  { e: '🧁', n: '철판', at: [800, 420] },
  { e: '🌬️', n: '식힘망', at: [800, 420] },
  { e: '🌡️', n: '온도', at: [800, 420] },
] });
