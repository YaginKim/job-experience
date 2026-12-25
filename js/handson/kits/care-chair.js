// 휠체어에 앉혀 드리기 (그림 화면). 사실적인 화면은 ../real/care-chair.js예요.
import { flat } from './wash.js';

export const STEPS = ['시트 눌러 펴기', '브레이크 잠그기', '먼저 말씀드리기', '천천히 앉혀 드리기', '발판 내려 드리기'];
export const run = flat({ icon: '🦽', sheet: '휠체어에 앉혀 드리는 순서', steps: STEPS, scene: 'care', head: '안전하게 앉으셨어요! 🦽', who: '할머니', guest: { shirt: '#a9c6e0', hair: '#c4c3bf' }, rows: [['옮길 때', '말씀드리고, 함께 천천히']], tools: [
  { e: '✋', n: '시트 누르기', at: [1330, 480], drop: true },
  { e: '🛑', n: '브레이크', at: [1330, 520], drop: true },
  { e: '💬', n: '여쭤보기', talk: true },
  { e: '🤝', n: '부축하기', at: [1330, 440], drop: true },
  { e: '👣', n: '발판', at: [1330, 560], drop: true },
] });
