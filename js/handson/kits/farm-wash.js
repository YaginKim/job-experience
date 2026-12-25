// 새싹 씻기 (그림 화면). 사실적인 화면은 ../real/farm-wash.js예요.
import { flat } from './wash.js';

export const STEPS = ['물에 담그기', '흔들어 껍질 떼기', '껍질 걷어 내기', '건져서 물기 털기', '예냉실에 넣기'];
export const run = flat({ icon: '🚿', sheet: '새싹 씻는 순서', steps: STEPS, scene: 'farm', head: '새싹을 깨끗이 씻었어요! 🚿', rows: [['두는 곳', '예냉실 4℃']], tools: [
  { e: '🌱', n: '새싹', at: [620, 480], drop: true },
  { e: '👐', n: '흔들기', at: [620, 480], drop: true },
  { e: '🥄', n: '뜰채', at: [620, 480], drop: true },
  { e: '🧺', n: '바구니', at: [620, 420], drop: true },
  { e: '❄️', n: '예냉실', at: [1330, 400], drop: true },
] });
