// 종이상자 만들기 (그림 화면). 사실적인 화면은 ../real/box.js예요.
import { flat } from './wash.js';

export const STEPS = ['인쇄된 종이판 옮기기', '접는 선 따라 접기', '겹치는 곳에 접착제 바르기', '덮어서 꾹 눌러 붙이기', '완성한 상자 쌓기', '크기대로 정리하기', '작업한 자리 청소하기'];
export const run = flat({ icon: '📦', sheet: '종이상자 만드는 순서', steps: STEPS, scene: 'bake', dirt: false, head: '종이상자를 완성했어요! 📦', rows: [['만드는 순서', '접기 → 접착제 → 꾹 누르기 → 쌓기']], tools: [
  { e: '📄', n: '종이판', at: [800, 470], drop: true },
  { e: '✋', n: '접기', at: [560, 470], drop: true },
  { e: '🖌️', n: '접착제', at: [800, 470], drop: true },
  { e: '👐', n: '누르기', at: [1040, 470], drop: true },
  { e: '📦', n: '상자', at: [330, 470], drop: true },
  { e: '🏷️', n: '크기 정리', at: [1270, 470], drop: true },
  { e: '🧹', n: '빗자루', at: [800, 470], drop: true },
] });
