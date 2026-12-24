// 겉면 스팀 세차 (그림 화면). 사실적인 화면은 ../real/wash-steam.js예요.
import { flat } from './wash.js';

export const STEPS = ['지붕과 유리에 스팀 뿌리기', '보닛과 문에 스팀 뿌리기', '아래쪽에 스팀 뿌리기'];
export const run = flat({ icon: '💨', sheet: '스팀 세차 순서', steps: STEPS, scene: 'car', who: '손님', head: '겉면 스팀 세차 끝! 💨', rows: [['순서','위에서 아래로']], tools: [
  {e: '💨', n: '스팀 (위)', at: [800,330]},
  {e: '💨', n: '스팀 (가운데)', at: [640,450]},
  {e: '💨', n: '스팀 (아래)', at: [800,545]},
] });
