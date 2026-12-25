// 접어서 세워 두기 (그림 화면). 사실적인 화면은 ../real/wheel-park.js예요.
import { flat } from './wash.js';

export const STEPS = ['발판 접기', '방석 빼기', '가운데를 들어 접기', '번호에 맞게 세우기'];
export const run = flat({ icon: '🦽', sheet: '세워 두는 순서', steps: STEPS, scene: 'wheel', dirt: false, head: '반듯하게 세워 두었어요! 🦽', rows: [['접는 순서','발판 → 방석 → 가운데 들기']], tools: [
  { e: '👣', n: '발판', at: [1020, 550], drop: true },
  { e: '🟦', n: '방석', at: [850, 400], drop: true },
  { e: '🙌', n: '들어 접기', at: [850, 400], drop: true },
  { e: '🔢', n: '번호 맞추기', at: [1330, 540], drop: true },
] });
