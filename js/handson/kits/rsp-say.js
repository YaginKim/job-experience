// 하지 말라고 말하기 (그림 화면). 사실적인 화면은 ../real/rsp-say.js예요.
import { flat } from './wash.js';

export const STEPS = ['숨 크게 쉬기', '또렷하게 말하기', '동료가 있는 곳으로 가기'];
export const run = flat({ icon: '✋', sheet: '나를 지키는 순서', steps: STEPS, scene: 'office', head: '용기 있게 말했어요! ✋', who: '박 대리', guest: { shirt: '#3b3d42' }, rows: [['말하는 방법', '짧고 또렷하게']], tools: [
  { e: '🌬️', n: '숨 쉬기', at: [800, 470], drop: true },
  { e: '💬', n: '말하기', talk: true },
  { e: '🚶', n: '걸어가기', at: [300, 480], drop: true },
] });
