// 있었던 일 적기 (그림 화면). 사실적인 화면은 ../real/rsp-note.js예요.
import { flat } from './wash.js';

export const STEPS = ['언제, 어디서 적기', '누가, 무엇을 적기', '본 사람 적기'];
export const run = flat({ icon: '📝', sheet: '기록하는 순서', steps: STEPS, scene: 'office', head: '자세히 적었어요! 📝', rows: [['적을 것', '날짜, 장소, 사람, 한 일']], tools: [
  { e: '📅', n: '날짜와 장소', at: [800, 470], drop: true },
  { e: '🧑‍💼', n: '한 일', at: [800, 470], drop: true },
  { e: '👀', n: '본 사람', at: [800, 470], drop: true },
] });
