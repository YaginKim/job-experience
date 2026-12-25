// 질문에 대답하기 (그림 화면). 사실적인 화면은 ../real/itv-talk.js예요.
import { flat } from './wash.js';

export const STEPS = ['눈 마주치기', '지원한 까닭 말하기', '잘하는 일 말하기'];
export const run = flat({ icon: '💬', sheet: '질문에 대답하는 순서', steps: STEPS, scene: 'office', head: '또박또박 대답했어요! 💬', who: '면접관', guest: { shirt: '#2c3548' }, rows: [['대답할 때', '눈을 보며, 끝까지 또렷하게']], tools: [
  { e: '👀', n: '눈 보기', at: [1330, 420], drop: true },
  { e: '💬', n: '말하기', talk: true },
  { e: '⭐', n: '잘하는 일', at: [1330, 520], drop: true },
] });
