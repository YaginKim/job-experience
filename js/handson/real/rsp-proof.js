// 문자 증거 모으기 (사실적인 화면): 휴대전화에서 나쁜 문자 찾기 → 화면 저장 → 증거 폴더에 넣기.
import { sfx, sleep, anim } from '../stage.js';
import { STEPS } from '../kits/rsp-proof.js';
import { score } from '../kits/common.js';
import { P, smartphone, ui } from './lib/corp.js';

const AT = [0.0, P.DESK.h + 0.052, 0.16];
export const setup = { icon: '📱', sheet: '증거 모으는 순서', steps: STEPS, view: { eye: [0.0, 1.32, 0.92], look: [0.0, 0.8, 0.08], fov: 46, table: P.DESK.h, wall: 0.0, clear: true, center: [0, 0.8, 0.1], ext: 0.9 } };
const LIST = [{ emoji: '🧑‍💼', name: '박 대리', sub: '왜 답 안 해? 바보야?', dot: 3 }, { emoji: '👩', name: '엄마', sub: '저녁에 뭐 먹을까?' }, { emoji: '🧑', name: '친구 민지', sub: '주말에 영화 보자!' }, { emoji: '📦', name: '택배', sub: '물건이 도착했어요' }];

export async function run(task, st) {
  st.put(g => g.box(0.05, 0.05, 0.05, 0, 0, 0, P.O.dark, { bev: 0.006 }), [AT[0], P.DESK.h, AT[2] - 0.03]); const ph = smartphone(st, AT, 0.62, (x, W, H, s) => {
    if (s.page === 'list') { ui.bar(x, W, H, '문자'); LIST.forEach((r, i) => ui.row(x, W, H, 0.21 + i * 0.165, r)); }
    if (s.page === 'chat') { ui.bar(x, W, H, '박 대리', '#5a6a75'); x.fillStyle = '#dbe5ea'; x.fillRect(0, H * 0.115, W, H); ui.bubble(x, W, H, 0.15, ['내일 내 점심 사 와.'], '12월 3일 밤 11:40'); ui.bubble(x, W, H, 0.29, ['왜 답 안 해?', '바보야?'], '12월 3일 밤 11:52'); ui.bubble(x, W, H, 0.48, ['내일 두고 보자!'], '12월 4일 새벽 12:10'); ui.key(x, W, H, 0.5, 0.7, 0.86, 0.095, '📷 화면 저장하기', '#2f8a62'); ui.key(x, W, H, 0.5, 0.81, 0.86, 0.095, '🗑️ 문자 지우기', '#8b9399'); ui.key(x, W, H, 0.5, 0.92, 0.86, 0.095, '😡 욕으로 답하기', '#8b9399'); }
    if (s.page === 'save') { ui.bar(x, W, H, '어디에 넣을까요?', '#2f8a62'); x.fillStyle = '#ffffff'; x.fillRect(W * 0.32, H * 0.15, W * 0.36, H * 0.24); x.strokeStyle = '#2f8a62'; x.lineWidth = 6; x.strokeRect(W * 0.32, H * 0.15, W * 0.36, H * 0.24); x.fillStyle = '#c9d6dc'; for (let i = 0; i < 4; i++) x.fillRect(W * 0.35, H * (0.18 + i * 0.05), W * 0.24, H * 0.026); [['📁 증거 폴더', '#2f5f9e'], ['💬 친구들 단체방', '#8b9399'], ['🗑️ 휴지통', '#8b9399']].forEach(([t, c], i) => ui.key(x, W, H, 0.5, 0.5 + i * 0.15, 0.86, 0.12, t, c)); }
    if (s.page === 'done') { ui.bar(x, W, H, '증거 폴더'); [['🖼️', '문자 사진 3장', '12월 3일 ~ 4일'], ['🎙️', '녹음 파일 1개', '12월 4일 낮 12시']].forEach(([emoji, name, sub], i) => ui.row(x, W, H, 0.25 + i * 0.18, { emoji, name, sub })); ui.key(x, W, H, 0.5, 0.72, 0.86, 0.16, '잘 보관했어요 ✓', '#2f8a62'); }
    if (s.flash) { x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(0, 0, W, H); }
  }, { page: 'list', flash: false }); st.hint('책상 위 휴대전화에 문자가 왔어요'); await sleep(900); await st.aim(ph.near(), 800);
  st.step(0); st.hint('<em>나를 괴롭힌 문자</em>가 있는 사람을 눌러요'); await ph.press(LIST.map((r, i) => ({ u: 0.5, v: 0.21 + i * 0.165, w: 0.94, h: 0.15, ok: !i, why: `${r.name}의 문자는 <b>괜찮은 문자</b>예요. 나쁜 문자를 찾아요` })), true); ph.show({ page: 'chat' });
  st.step(1); st.hint('속상한 문자예요. 그래도 <em>증거</em>가 되니까 어떻게 할까요?'); await sleep(500); await ph.press([{ u: 0.5, v: 0.7, w: 0.86, h: 0.095, ok: true }, { u: 0.5, v: 0.81, w: 0.86, h: 0.095, why: '지우면 <b>증거가 사라져요</b>. 힘들어도 지우지 말고 저장해요' }, { u: 0.5, v: 0.92, w: 0.86, h: 0.095, why: '나도 욕하면 <b>싸움</b>이 돼요. 답하지 말고 저장해요' }]); ph.show({ flash: true }); sfx.clink(); await sleep(160); ph.show({ flash: false }); st.floatText(800, 360, '찰칵! 저장했어요'); await sleep(800); ph.show({ page: 'save' });
  st.step(2); st.hint('저장한 사진을 <em>어디에</em> 넣을까요?'); await ph.press([{ u: 0.5, v: 0.5, w: 0.86, h: 0.12, ok: true }, { u: 0.5, v: 0.65, w: 0.86, h: 0.12, why: '단체방에 올리면 <b>소문</b>이 나요. 도와줄 사람에게만 보여요' }, { u: 0.5, v: 0.8, w: 0.86, h: 0.12, why: '휴지통에 넣으면 <b>사라져요</b>' }]); ph.show({ page: 'done' }); sfx.great(); st.sparkle(800, 420, 12); st.hint('문자 사진과 <em>녹음 파일</em>이 함께 있으면 더 좋은 증거가 돼요'); await sleep(1900); void anim;
  await st.result({ head: '증거를 모았어요! 📱', rows: [['증거가 되는 것', '문자, 사진, 녹음, 적어 둔 글'], ['하지 않아요', '지우기, 욕으로 답하기'], ['실수', `${st.mistakes}번`]], quality: score(st) }); await st.close(); return { quality: score(st) };
}
