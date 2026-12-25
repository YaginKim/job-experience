// 씨앗 불리기 (그림 화면). 사실적인 화면은 ../real/farm-soak.js예요.
import { flat } from './wash.js';

export const STEPS = ['주문서의 씨앗 고르기', '저울로 300 g 재기', '통에 붓고 물 받기', '손으로 저어 씻기', '뜬 껍질 걷어 내기'];
export const run = flat({ icon: '💧', sheet: '씨앗 불리는 순서', steps: STEPS, scene: 'farm', head: '씨앗을 물에 불렸어요! 💧', rows: [['불리는 까닭', '물을 먹으면 싹이 잘 터요']], tools: [
  { e: '📋', n: '주문서', at: [340, 410], drop: true },
  { e: '⚖️', n: '저울', at: [340, 470], drop: true },
  { e: '🚰', n: '물', at: [620, 480], drop: true },
  { e: '✋', n: '젓기', at: [620, 480], drop: true },
  { e: '🥄', n: '뜰채', at: [620, 480], drop: true },
] });
