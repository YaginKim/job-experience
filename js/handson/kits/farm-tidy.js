// 수업 자리 정리하기 (그림 화면). 사실적인 화면은 ../real/farm-tidy.js예요.
import { flat } from './wash.js';

export const STEPS = ['돌보는 방법 알려 드리기', '남은 것 나누기', '탁자 닦기', '의자 넣기'];
export const run = flat({ icon: '🧹', sheet: '정리하는 순서', steps: STEPS, scene: 'farm', head: '자리를 깨끗이 정리했어요! 🧹', rows: [['알려 드린 것', '겉흙이 마르면 물 주기']], tools: [
  { e: '💬', n: '알려 주기', at: [620, 330], drop: true },
  { e: '🗂️', n: '나누기', at: [620, 480], drop: true },
  { e: '🧽', n: '행주', at: [620, 480], drop: true },
  { e: '🪑', n: '의자', at: [620, 520], drop: true },
] });
