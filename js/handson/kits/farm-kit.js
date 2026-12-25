// 원예 키트 만들기 (그림 화면). 사실적인 화면은 ../real/farm-kit.js예요.
import { flat } from './wash.js';

export const STEPS = ['색깔대로 재료 담기', '이름표 붙이기', '상자에 넣기'];
export const run = flat({ icon: '🎁', sheet: '키트 만드는 순서', steps: STEPS, scene: 'farm', head: '원예 키트를 만들었어요! 🎁', rows: [['넣은 재료', '흙, 색모래, 자갈']], tools: [
  { e: '🟣', n: '재료', at: [800, 470], drop: true },
  { e: '🏷️', n: '이름표', at: [800, 470], drop: true },
  { e: '📦', n: '상자', at: [800, 470], drop: true },
] });
