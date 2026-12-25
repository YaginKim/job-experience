// 드럼에서 싹 틔우기 (그림 화면). 사실적인 화면은 ../real/farm-drum.js예요.
import { flat } from './wash.js';

export const STEPS = ['칸마다 씨앗 나누기', '뚜껑 닫고 시작 누르기', '싹 난 것 꺼내기', '드럼 씻기'];
export const run = flat({ icon: '🛢️', sheet: '싹 틔우는 순서', steps: STEPS, scene: 'farm', head: '새싹이 텄어요! 🛢️', rows: [['드럼이 도는 까닭', '물과 공기가 골고루 가요']], tools: [
  { e: '🌰', n: '씨앗', at: [960, 400], drop: true },
  { e: '🟢', n: '시작', at: [960, 400], drop: true },
  { e: '🌱', n: '새싹', at: [960, 480], drop: true },
  { e: '🚿', n: '물 분사기', at: [960, 400], drop: true },
] });
