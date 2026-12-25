// 도난방지택 달기 (그림 화면). 사실적인 화면은 ../real/shop-tag.js예요.
import { flat } from './wash.js';

export const STEPS = ['옷을 펴서 주름 쓸기', '핀을 옷 아래쪽 옆에 꽂기', '택을 핀에 맞춰 꾹 누르기', '당겨서 확인하기'];
export const run = flat({ icon: '🔒', sheet: '도난방지택 다는 순서', steps: STEPS, scene: 'shop', head: '도난방지택을 달았어요! 🔒', rows: [['다는 자리', '옷 아래쪽 옆']], tools: [
  { e: '✋', n: '손바닥', at: [800, 420] },
  { e: '📍', n: '핀', at: [900, 540], drop: true },
  { e: '⚪', n: '택', at: [900, 520], drop: true },
  { e: '👌', n: '당기기', at: [900, 500], drop: true },
] });
