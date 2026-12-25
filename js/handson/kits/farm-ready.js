// 위생 준비하기 (그림 화면). 사실적인 화면은 ../real/farm-ready.js예요.
import { flat } from './wash.js';

export const STEPS = ['위생모 쓰기', '마스크 쓰기', '손 소독하기', '장갑 끼기'];
export const run = flat({ icon: '🧤', sheet: '위생 준비 순서', steps: STEPS, scene: 'farm', head: '깨끗하게 준비했어요! 🧤', rows: [['순서', '위생모 → 마스크 → 손 소독 → 장갑']], tools: [
  { e: '🧢', n: '위생모', at: [1330, 230], drop: true },
  { e: '😷', n: '마스크', at: [1330, 330], drop: true },
  { e: '🧴', n: '손 소독제', at: [1330, 470], drop: true },
  { e: '🧤', n: '장갑', at: [1330, 470], drop: true },
] });
