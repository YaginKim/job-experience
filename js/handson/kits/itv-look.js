// 옷차림 준비하기 (그림 화면). 사실적인 화면은 ../real/itv-look.js예요.
import { flat } from './wash.js';

export const STEPS = ['머리 빗기', '깨끗한 윗옷 입기', '구두 신기'];
export const run = flat({ icon: '👔', sheet: '옷차림 준비하는 순서', steps: STEPS, scene: 'office', head: '면접 옷차림 준비 끝! 👔', rows: [['옷', '깨끗하고 구김 없는 옷']], tools: [
  { e: '💇', n: '빗', at: [800, 300], drop: true },
  { e: '🧥', n: '재킷', at: [800, 470], drop: true },
  { e: '👞', n: '구두', at: [800, 540], drop: true },
] });
