// 새 환자복 가져다드리기 (그림 화면). 사실적인 화면은 ../real/care-gown.js예요.
import { flat } from './wash.js';

export const STEPS = ['알맞은 크기 찾기', '윗옷과 바지 챙기기', '커튼 치고 건네기', '입던 옷 세탁함에 넣기'];
export const run = flat({ icon: '👘', sheet: '환자복 갈아 드리는 순서', steps: STEPS, scene: 'care', head: '깨끗한 옷을 드렸어요! 👘', rows: [['지킨 약속', '커튼 치기, 여쭤보기']], tools: [
  { e: '🔍', n: 'L 크기', at: [1330, 400], drop: true },
  { e: '👘', n: '한 벌', at: [1330, 400], drop: true },
  { e: '🤲', n: '건네기', at: [800, 430], drop: true },
  { e: '🧺', n: '세탁함', at: [1330, 520], drop: true },
] });
