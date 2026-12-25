// 리모컨으로 침대 움직이기 (그림 화면). 사실적인 화면은 ../real/care-remote.js예요.
import { flat } from './wash.js';

export const STEPS = ['머리 쪽 세우기', '무릎 살짝 올리기', '침대 가장 낮게 내리기'];
export const run = flat({ icon: '🎛️', sheet: '리모컨 쓰는 순서', steps: STEPS, scene: 'care', head: '리모컨을 잘 썼어요! 🎛️', rows: [['떠날 때', '침대는 가장 낮게']], tools: [
  { e: '⬆️', n: '머리', at: [540, 400], drop: true },
  { e: '🦵', n: '다리', at: [900, 420], drop: true },
  { e: '⬇️', n: '높이', at: [800, 430], drop: true },
] });
