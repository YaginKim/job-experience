// 힘든 동료 돕기 (그림 화면). 사실적인 화면은 ../real/rsp-friend.js예요.
import { flat } from './wash.js';

export const STEPS = ['다가가 물어보기', '휴지 건네기', '함께 알리러 가기'];
export const run = flat({ icon: '🤝', sheet: '동료를 돕는 순서', steps: STEPS, scene: 'office', head: '좋은 동료예요! 🤝', who: '최 사원', guest: { shirt: '#a9c6e2', long: true }, rows: [['도와준 방법', '이야기 듣기, 함께 가기']], tools: [
  { e: '💬', n: '말하기', talk: true },
  { e: '🧻', n: '휴지', at: [1330, 560], drop: true },
  { e: '🤝', n: '함께 가기', at: [300, 480], drop: true },
] });
