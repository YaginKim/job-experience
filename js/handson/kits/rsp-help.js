// 믿을 만한 사람에게 말하기 (그림 화면). 사실적인 화면은 ../real/rsp-help.js예요.
import { flat } from './wash.js';

export const STEPS = ['믿을 만한 사람 고르기', '전화 걸기', '무슨 일인지 말하기'];
export const run = flat({ icon: '☎️', sheet: '도움 받는 순서', steps: STEPS, scene: 'office', head: '용기 내서 말했어요! ☎️', who: '선생님', guest: { shirt: '#3f8a8a', long: true }, rows: [['믿을 만한 사람', '가족, 선생님, 친한 동료']], tools: [
  { e: '👩‍🏫', n: '선생님', at: [800, 470], drop: true },
  { e: '📞', n: '전화', at: [800, 470], drop: true },
  { e: '💬', n: '말하기', talk: true },
] });
