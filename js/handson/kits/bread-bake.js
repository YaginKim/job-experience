// 오븐에 굽기 (그림 화면). 사실적인 화면은 ../real/bread-bake.js예요.
import { flat } from './wash.js';

export const STEPS = ['온도 180℃로 맞추기', '오븐 장갑 두 손에 끼기', '문 열고 철판 넣기', '문 닫고 타이머 20분'];
export const run = flat({ icon: '🔥', sheet: '굽는 순서', steps: STEPS, scene: 'bake', who: '카페 직원', head: '오븐에 굽기 끝! 🔥', rows: [['온도와 시간', '180℃ · 20분'], ['안전', '오븐 장갑 착용']], tools: [
  { e: '🌡️', n: '온도', at: [800, 420] },
  { e: '🧤', n: '장갑', at: [800, 420] },
  { e: '🧁', n: '철판', at: [800, 420] },
  { e: '⏲️', n: '타이머', at: [800, 420] },
] });
