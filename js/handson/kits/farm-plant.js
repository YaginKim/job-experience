// 상추 심기 수업 돕기 (그림 화면). 사실적인 화면은 ../real/farm-plant.js예요.
import { flat } from './wash.js';

export const STEPS = ['재료 제자리에 놓기', '어려워하는 분께 다가가기', '화분에 흙 담기', '모종 심기', '물 주기'];
export const run = flat({ icon: '🥬', sheet: '수업 돕는 순서', steps: STEPS, scene: 'farm', head: '수업을 잘 도왔어요! 🥬', rows: [['심는 순서', '흙 반쯤 → 모종 → 흙 덮기 → 물']], tools: [
  { e: '🪴', n: '화분', at: [620, 480], drop: true },
  { talk: true },
  { e: '🟤', n: '흙', at: [620, 480], drop: true },
  { e: '🌱', n: '모종', at: [620, 480], drop: true },
  { e: '🚿', n: '물뿌리개', at: [620, 480], drop: true },
] });
