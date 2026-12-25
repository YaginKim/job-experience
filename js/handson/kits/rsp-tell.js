// 회사에 알리기 (그림 화면). 사실적인 화면은 ../real/rsp-tell.js예요.
import { flat } from './wash.js';

export const STEPS = ['인사팀에 말하기', '증거 보여 드리기', '조사에 대답하기'];
export const run = flat({ icon: '🏢', sheet: '회사에 알리는 순서', steps: STEPS, scene: 'office', head: '회사에 잘 알렸어요! 🏢', who: '인사팀 과장님', guest: { shirt: '#5a4a5e', long: true }, rows: [['회사가 할 일', '조사하고, 나를 보호하기']], tools: [
  { e: '💬', n: '말하기', talk: true },
  { e: '📱', n: '증거', at: [800, 470], drop: true },
  { e: '📝', n: '기록한 종이', at: [800, 470], drop: true },
] });
