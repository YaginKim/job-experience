// 바르게 앉기 (그림 화면). 사실적인 화면은 ../real/itv-sit.js예요.
import { flat } from './wash.js';

export const STEPS = ['엉덩이를 의자 끝까지', '등을 곧게 펴기', '발은 11자로', '손은 허벅지 위에', '얼굴 들고 앞 보기'];
export const run = flat({ icon: '🪑', sheet: '바르게 앉는 순서', steps: STEPS, scene: 'office', head: '바르게 앉았어요! 🪑', rows: [['바른 자세', '엉덩이, 등, 발, 손, 얼굴']], tools: [
  { e: '🪑', n: '엉덩이', at: [800, 470], drop: true },
  { e: '📏', n: '등 펴기', at: [800, 470], drop: true },
  { e: '👣', n: '발 11자', at: [800, 470], drop: true },
  { e: '🙌', n: '손', at: [800, 470], drop: true },
  { e: '👀', n: '앞 보기', at: [800, 470], drop: true },
] });
