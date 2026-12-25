// 환자 모셔다드리기 (그림 화면). 사실적인 화면은 ../real/wheel-ride.js예요.
import { flat } from './wash.js';

export const STEPS = ['인사하고 여쭤보기', '브레이크 잠그고 발판 접기', '천천히 앉혀 드리기', '발판 내려 발 올리기', '브레이크 풀고 천천히 밀기'];
export const run = flat({ icon: '👵', sheet: '모셔다드리는 순서', steps: STEPS, scene: 'wheel', dirt: false, head: '안전하게 모셨어요! 👵', who: '할머니', guest: { shirt: '#a98bb5', hair: '#c9c8c4' }, rows: [['앉으실 때','브레이크 먼저 잠그기']], tools: [
  { e: '💬', n: '인사', talk: true },
  { e: '🛑', n: '브레이크', at: [905, 390], drop: true },
  { e: '🤝', n: '부축하기', at: [850, 380], drop: true },
  { e: '👣', n: '발판', at: [1020, 550], drop: true },
  { e: '🙌', n: '밀기', at: [660, 230], drop: true },
] });
