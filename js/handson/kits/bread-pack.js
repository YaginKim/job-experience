// 머핀 포장하기 (그림 화면). 사실적인 화면은 ../real/bread-pack.js예요.
import { flat } from './wash.js';

export const STEPS = ['못 파는 머핀 골라내기', '상자에 2개씩 담기', '뚜껑 닫고 이름표 붙이기', '알레르기 재료 알려 주기'];
export const run = flat({ icon: '📦', sheet: '포장 순서', steps: STEPS, scene: 'bake', who: '카페 직원', head: '머핀 포장 끝! 📦', rows: [['이름표', '밀·달걀·우유가 들어 있어요']], tools: [
  { e: '🔍', n: '고르기', at: [800, 420] },
  { e: '📦', n: '상자', at: [800, 420] },
  { e: '🏷️', n: '이름표', at: [800, 420] },
  { talk: true },
] });
