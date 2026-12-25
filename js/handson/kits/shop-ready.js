// 출근 준비와 인사 연습 (그림 화면). 사실적인 화면은 ../real/shop-ready.js예요.
import { flat } from './wash.js';

export const STEPS = ['이름표 목에 걸기', '옷에 붙은 보풀 떼기', '두 손을 배꼽 위에 모으기', '웃으며 인사하기'];
export const run = flat({ icon: '🙋', sheet: '출근 준비 순서', steps: STEPS, scene: 'shop', who: '나', head: '출근 준비 끝! 🙋', rows: [['인사', '두 손을 배꼽에 모으고 웃으며']], tools: [
  { e: '🪪', n: '이름표', at: [800, 400], drop: true },
  { e: '🧻', n: '돌돌이', at: [800, 420] },
  { e: '🙏', n: '두 손', at: [800, 440], drop: true },
  { e: '😊', n: '인사', at: [800, 380], drop: true },
] });
