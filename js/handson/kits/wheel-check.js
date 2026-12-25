// 고장 점검하기 (그림 화면). 사실적인 화면은 ../real/wheel-check.js예요.
import { flat } from './wash.js';

export const STEPS = ['브레이크 잠가 보기', '큰 바퀴 눌러 보기', '앞바퀴 굴려 보기', '발판 흔들어 보기', '수리 표 달기'];
export const run = flat({ icon: '🔎', sheet: '점검하는 순서', steps: STEPS, scene: 'wheel', dirt: false, head: '고장을 모두 찾았어요! 🔎', rows: [['고장','바람 빠짐, 나사 풀림']], tools: [
  { e: '🛑', n: '브레이크', at: [905, 390], drop: true },
  { e: '👇', n: '눌러 보기', at: [735, 470], drop: true },
  { e: '🔄', n: '굴려 보기', at: [940, 560], drop: true },
  { e: '👋', n: '흔들기', at: [1020, 550], drop: true },
  { e: '🏷️', n: '수리 표', at: [700, 250], drop: true },
] });
