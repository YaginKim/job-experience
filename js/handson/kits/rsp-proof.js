// 문자 증거 모으기 (그림 화면). 사실적인 화면은 ../real/rsp-proof.js예요.
import { flat } from './wash.js';

export const STEPS = ['나쁜 문자 찾기', '화면 저장하기', '증거 폴더에 넣기'];
export const run = flat({ icon: '📱', sheet: '증거 모으는 순서', steps: STEPS, scene: 'office', head: '증거를 모았어요! 📱', rows: [['하지 않아요', '문자 지우기']], tools: [
  { e: '🔎', n: '문자 찾기', at: [800, 470], drop: true },
  { e: '📷', n: '화면 저장', at: [800, 470], drop: true },
  { e: '📁', n: '증거 폴더', at: [800, 470], drop: true },
] });
