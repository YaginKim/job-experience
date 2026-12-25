// 1350에 전화하기 (그림 화면). 사실적인 화면은 ../real/rsp-1350.js예요.
import { flat } from './wash.js';

export const STEPS = ['수화기 들기', '1350 누르기', '무슨 일인지 말하기'];
export const run = flat({ icon: '📞', sheet: '전화로 신고하는 순서', steps: STEPS, scene: 'office', head: '전화로 도움을 받았어요! 📞', who: '상담원', guest: { shirt: '#2f5f9e', long: true }, rows: [['전화번호', '국번 없이 1350']], tools: [
  { e: '☎️', n: '수화기', at: [800, 470], drop: true },
  { e: '🔢', n: '1350', at: [800, 470], drop: true },
  { e: '💬', n: '말하기', talk: true },
] });
