// 괴롭힘 알아보기 (그림 화면). 사실적인 화면은 ../real/rsp-know.js예요.
import { flat } from './wash.js';

export const STEPS = ['카드 세 장 나누기', '남은 세 장 나누기', '꼭 기억하기'];
export const run = flat({ icon: '🔍', sheet: '카드 나누는 순서', steps: STEPS, scene: 'office', head: '괴롭힘을 구별할 수 있어요! 🔍', rows: [['괴롭힘', '때리기, 나쁜 문자, 심부름, 따돌리기']], tools: [
  { e: '✋', n: '때리기', at: [420, 300], drop: true },
  { e: '📱', n: '나쁜 문자', at: [420, 300], drop: true },
  { e: '💡', n: '기억하기', at: [800, 300], drop: true },
] });
