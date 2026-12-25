// 30초 자기소개 만들기 (그림 화면). 사실적인 화면은 ../real/itv-intro.js예요.
import { flat } from './wash.js';

export const STEPS = ['인사와 이름 붙이기', '지원한 일과 잘하는 것 붙이기', '마무리 인사 붙이기', '소리 내어 말하기'];
export const run = flat({ icon: '🗣️', sheet: '자기소개 만드는 순서', steps: STEPS, scene: 'office', head: '자기소개를 완성했어요! 🗣️', rows: [['순서', '인사 → 이름 → 지원한 일 → 잘하는 것 → 마무리']], tools: [
  { e: '👋', n: '인사·이름', at: [800, 300], drop: true },
  { e: '⭐', n: '잘하는 것', at: [800, 300], drop: true },
  { e: '🙏', n: '감사 인사', at: [800, 300], drop: true },
  { e: '🎤', n: '말하기', at: [800, 300], drop: true },
] });
