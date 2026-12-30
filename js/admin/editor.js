// Admin editor: jobs, floor plan, tasks, dialogue + voice, job info, GitHub save.
import { normalizeContent, normalizeJob, validateContent, TASK_TYPES, HANDSON_KITS, TALK_KITS, SEQ_KITS } from '../core/content.js';
import { PROP_TYPES, PROP_CATEGORIES, propSize } from '../world/props.js';
import { FLOOR_STYLES, WALL_STYLES } from '../world/surfaces.js';
import * as gh from './github.js';
import * as au from './audio.js';
import { renderMusic, stopTrack, playTrack, seekTrack, MUSIC_PLACES } from './music.js';
import { pendingAudio, audioSrc } from '../ui/dialogue.js';
import { app, play, showScreen, backToSelect } from '../main.js';
import { logoutAdmin } from './auth.js';

const DRAFT_KEY = 'je.draft';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const root = () => document.getElementById('screen-admin');

const S = {
  content: null, jobId: null, view: 'job', tab: 'basic', dirty: false,
  uploads: new Map(), // pending key -> { blob, ext, ts }
  selProp: null, tool: null, recording: null, status: '', saving: false,
};

const job = () => S.content.jobs.find(j => j.id === S.jobId) || null;

// ------------------------------------------------------------ open / load
export async function openAdmin() {
  showScreen('admin');
  if (!S.content) {
    root().innerHTML = '<p style="padding:40px">관리자 화면을 여는 중…</p>';
    await loadInitial();
  }
  render();
}

async function loadInitial() {
  const draft = readDraft();
  if (draft && confirm('저장하지 않은 수정 내용이 이 기기에 남아 있어요. 이어서 할까요?\n(취소를 누르면 마지막으로 저장된 내용을 불러와요)')) {
    let lost = 0;
    for (const j of draft.jobs || []) for (const d of j.dialogue || []) if (String(d.audio).startsWith('pending:')) { d.audio = ''; lost += 1; }
    if (!draft.music) { // a draft from before the BGM list existed must not wipe it
      draft.music = clone(app.content.music); for (const j of draft.jobs || []) j.bgm ||= clone(app.content.jobs.find(x => x.id === j.id)?.bgm || []);
    }
    const kept = draft.music.tracks.filter(t => !String(t.file).startsWith('pending:')); lost += draft.music.tracks.length - kept.length; draft.music.tracks = kept;
    S.content = normalizeContent(draft);
    S.dirty = true;
    if (lost) S.status = `저장 전에 창을 닫아서 새 녹음·음원 ${lost}개가 사라졌어요. 다시 넣어 주세요.`;
  } else {
    if (draft) clearDraft();
    S.content = await loadLatest();
  }
  S.jobId = S.content.jobs[0]?.id || null;
}

async function loadLatest() {
  if (gh.getToken()) {
    try { return normalizeContent(await gh.fetchLatestContent()); } catch (e) { S.status = `GitHub에서 최신 내용을 못 불러와서 게임 화면의 내용을 열었어요. (${e.message})`; }
  }
  return normalizeContent(clone(app.content));
}

function readDraft() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY))?.content || null; } catch { return null; } }
function clearDraft() { localStorage.removeItem(DRAFT_KEY); }
let draftTimer = 0;
function markDirty() {
  S.dirty = true;
  setStatus('저장 안 됨 — 학생 화면에 반영하려면 [저장하기]를 누르세요');
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => localStorage.setItem(DRAFT_KEY, JSON.stringify({ content: S.content, at: Date.now() })), 400);
}
function setStatus(t) { S.status = t; const el = root().querySelector('#ad-status'); if (el) el.textContent = t; }

window.addEventListener('beforeunload', e => { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });

// ------------------------------------------------------------ helpers
function setPath(obj, path, value) {
  const keys = path.split('.');
  let o = obj;
  for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]];
  o[keys.at(-1)] = value;
}
function uniqueId(prefix, taken) { let n = 1; while (taken.has(`${prefix}${n}`)) n += 1; return `${prefix}${n}`; }
function move(arr, i, d) { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; }
const lineLabel = d => `${d.speaker ? `${d.speaker}: ` : ''}${d.text.slice(0, 28)}${d.text.length > 28 ? '…' : ''}`;
function lineOptions(j, selected, emptyLabel = '(없음)') {
  return `<option value="">${emptyLabel}</option>${j.dialogue.map(d => `<option value="${esc(d.id)}" ${d.id === selected ? 'selected' : ''}>${esc(lineLabel(d))}</option>`).join('')}`;
}
const input = (path, value, { type = 'text', rerender = false, attrs = '' } = {}) => `<input type="${type}" data-path="${path}" value="${esc(value)}" ${rerender ? 'data-rerender' : ''} ${attrs} />`;
const field = (label, html, wide = false) => `<label class="field ${wide ? 'wide' : ''}">${label}${html}</label>`;

// ------------------------------------------------------------ render
function render() {
  const r = root(); if (S.view !== 'music') stopTrack();
  const j = job();
  const { owner, repo } = gh.getRepo();
  const v = validateContent(S.content);
  r.innerHTML = `
  <div class="admin-wrap">
    <aside class="admin-side">
      <h2>🔓 관리자</h2>
      <p class="sub">저장소: ${esc(owner)}/${esc(repo)}</p>
      ${S.content.jobs.map(x => `<button class="job-item ${S.view === 'job' && x.id === S.jobId ? 'active' : ''}" data-act="pick-job" data-id="${esc(x.id)}"><span>${esc(x.emoji)}</span><span>${esc(x.name)}</span>${x.hidden ? '<span class="hid">숨김</span>' : ''}</button>`).join('')}
      <button class="btn small" data-act="add-job">+ 새 직업·장소 추가</button>
      <div class="spacer"></div>
      <button class="btn small ${S.view === 'music' ? 'primary' : ''}" data-act="view-music">🎵 음원 · BGM</button>
      <button class="btn small ${S.view === 'settings' ? 'primary' : ''}" data-act="view-settings">⚙ GitHub · 장치 설정</button>
      <button class="btn small" data-act="to-students">학생 화면 보기</button>
      <button class="btn small ghost" style="color:#cfd5e1" data-act="logout">로그아웃</button>
    </aside>
    <main class="admin-main">
      <div class="admin-bar">
        <h1>${S.view === 'settings' ? '⚙ 설정' : S.view === 'music' ? '🎵 음원 · BGM' : j ? `${esc(j.emoji)} ${esc(j.name)}` : '직업 없음'}</h1>
        <span class="status" id="ad-status">${esc(S.status || (S.dirty ? '저장 안 됨' : '최신 상태'))}</span>
        ${S.view === 'job' && j ? '<button class="btn small" data-act="preview">▶ 미리 플레이</button>' : ''}
        <button class="btn small primary" data-act="save" ${S.saving ? 'disabled' : ''}>💾 저장하기 (모두에게 반영)</button>
      </div>
      ${v.errors.length ? `<ul class="warnings errors">${v.errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}
      ${v.warnings.length ? `<details class="warnings"><summary>확인해 볼 점 ${v.warnings.length}개</summary><ul>${v.warnings.map(e => `<li>${esc(e)}</li>`).join('')}</ul></details>` : ''}
      ${S.view === 'settings' ? renderSettings() : S.view === 'music' ? renderMusic(S.content) : j ? renderJob(j) : '<div class="panel">왼쪽에서 직업을 추가해 주세요.</div>'}
    </main>
  </div>`;
  bind();
  if (S.view === 'job' && S.tab === 'place' && j) setupPlan(j);
  if (S.view === 'settings' || S.tab === 'lines') fillDevices();
}

function renderJob(j) {
  const tabs = [['basic', '기본 정보'], ['place', '공간 배치'], ['tasks', `업무 (${j.tasks.length})`], ['lines', `대사·음성 (${j.dialogue.length})`], ['info', '직업 정보·성찰']];
  const body = { basic: tabBasic, place: tabPlace, tasks: tabTasks, lines: tabLines, info: tabInfo }[S.tab](j);
  return `<nav class="tabs">${tabs.map(([k, n]) => `<button data-act="tab" data-tab="${k}" class="${S.tab === k ? 'active' : ''}">${n}</button>`).join('')}</nav>${body}`;
}

function listEditor(path, arr, { placeholder = '', select = null } = {}) {
  return `${arr.map((val, i) => `<div class="list-row">${select ? `<select data-path="${path}.${i}" style="flex:1;padding:7px;border-radius:8px;border:1px solid #d8dbe2">${select(val)}</select>` : `<input data-path="${path}.${i}" value="${esc(val)}" placeholder="${esc(placeholder)}" />`}
    <button class="btn small" data-act="list-move" data-path="${path}" data-i="${i}" data-d="-1">↑</button><button class="btn small" data-act="list-move" data-path="${path}" data-i="${i}" data-d="1">↓</button><button class="btn small danger" data-act="list-del" data-path="${path}" data-i="${i}">삭제</button></div>`).join('')}
    <button class="btn small" data-act="list-add" data-path="${path}">+ 추가</button>`;
}

function tabBasic(j) {
  return `<div class="panel"><h3>기본 정보</h3>
    <div class="form-grid">
      ${field('이름 (카드에 보여요)', input('name', j.name, { rerender: true }))}
      ${field('아이콘 (이모지)', input('emoji', j.emoji, { rerender: true }))}
      ${field('색', input('color', j.color, { type: 'color' }))}
      ${field('영문 ID (주소·파일 이름용)', input('id', j.id, { attrs: 'data-act-change="rename-id"' }))}
      ${field('하루 시작 시각', input('dayStart', j.dayStart, { type: 'time' }))}
      ${field('하루 끝 시각', input('dayEnd', j.dayEnd, { type: 'time' }))}
      ${field('실제 플레이 시간 (분)', input('realMinutes', j.realMinutes, { type: 'number', attrs: 'min="2" max="40" step="1"' }))}
      ${field('들어가는 곳', `<select data-act-change="entry"><option value="">직업 선택 화면</option>${S.content.jobs.filter(o => o.id !== j.id).map(o => `<optgroup label="${esc(o.name)} 안에서">${o.place.props.map(p => `<option value="${esc(o.id)}|${esc(p.id)}" ${j.entry?.job === o.id && j.entry?.prop === p.id ? 'selected' : ''}>${esc(o.name)} · ${esc(p.label || p.type)} 앞</option>`).join('')}</optgroup>`).join('')}</select>`)}
      <label class="field"><span>학생 화면에서 숨기기</span><input type="checkbox" data-path="hidden" ${j.hidden ? 'checked' : ''} data-rerender style="width:22px;height:22px" /></label>
      ${field('소개 (카드에 보여요)', `<textarea data-path="summary">${esc(j.summary)}</textarea>`, true)}
    </div></div>
    <div class="panel"><h3>시작할 때 나오는 대사</h3><p class="hint">대사는 [대사·음성] 탭에서 만들고 녹음해요.</p>${listEditor('intro', j.intro, { select: v => lineOptions(j, v, '(선택)') })}</div>
    <div class="panel"><h3>하루가 끝날 때 나오는 대사</h3>${listEditor('outro', j.outro, { select: v => lineOptions(j, v, '(선택)') })}</div>
    <div class="panel"><h3>직업 관리</h3><div class="row" style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn small" data-act="job-move" data-d="-1">⬆ 목록에서 위로</button>
      <button class="btn small" data-act="job-move" data-d="1">⬇ 아래로</button>
      <button class="btn small" data-act="job-copy">📄 이 직업 복제</button>
      <button class="btn small danger" data-act="job-del">🗑 이 직업 삭제</button></div></div>`;
}

function styleSelect(path, styles, val) {
  return `<select data-path="${path}">${Object.entries(styles).map(([k, n]) => `<option value="${k}" ${k === val ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
}

function tabPlace(j) {
  const p = j.place;
  const sel = p.props.find(x => x.id === S.selProp);
  const users = sel ? j.tasks.filter(t => t.prop === sel.id).map(t => t.name) : [];
  return `<div class="panel"><h3>공간</h3>
    <div class="form-grid">
      ${field('가로 (m)', input('place.width', p.width, { type: 'number', rerender: true, attrs: 'min="6" max="30" step="1"' }))}
      ${field('세로 (m)', input('place.depth', p.depth, { type: 'number', rerender: true, attrs: 'min="6" max="30" step="1"' }))}
      ${field('바닥 색', input('place.floor', p.floor, { type: 'color' }))}
      ${field('벽 색', input('place.wall', p.wall, { type: 'color' }))}
      ${field('바닥 무늬', styleSelect('place.floorStyle', FLOOR_STYLES, p.floorStyle))}
      ${field('벽 모양', styleSelect('place.wallStyle', WALL_STYLES, p.wallStyle))}
      ${field('화면 방식', styleSelect('place.look', { '': '기본', real: '사실적 (보호작업장)', cafe: '사실적 (카페)', meal: '사실적 (급식실)', lib: '사실적 (도서관)', wash: '사실적 (스팀 세차장)', bakery: '사실적 (제빵실)', shop: '사실적 (의류 매장)', store: '사실적 (편의점)', ward: '사실적 (휠체어 정비실)', corp: '사실적 (회사 사무실)', care: '사실적 (병실)', farm: '사실적 (유리온실 농장)' }, p.look))}
    </div>${p.look ? '<p class="hint">사실적인 화면은 늦은 오후의 보호작업장 건물, 교내 카페, 이른 아침의 급식실, 점심시간의 이음 도서관, 지하 스팀 세차장, 카페 뒤 제빵실 가운데 하나로 보여요. 소품을 옮기면 처음 열 때 빛을 다시 계산해서, 잠깐 거칠게 보였다가 또렷해져요. 바닥 무늬와 벽 모양은 기본 화면에서만 쓰여요.</p>' : ''}<p class="hint">무늬는 고른 색을 바탕으로 그려져요. 위쪽 [▶ 미리 플레이]로 바로 확인할 수 있어요.</p></div>
    <div class="panel"><h3>평면도</h3>
      <p class="hint">오른쪽에서 소품을 고른 뒤 평면도를 클릭하면 놓여요. 놓인 소품은 끌어서 옮기고, 클릭해서 이름·방향을 바꿔요. 소품의 굵은 선이 앞면이에요. 노란 소품은 업무가 있는 곳, 파란 원은 시작 위치예요.</p>
      <div class="plan-wrap">
        <div><canvas class="plan-canvas" id="plan"></canvas></div>
        <div>
          <div class="palette">
            <button data-act="tool" data-type="__spawn" class="${S.tool === '__spawn' ? 'active' : ''}">🧍 시작 위치 지정</button>
            <button data-act="tool" data-type="" class="${!S.tool ? 'active' : ''}">👆 선택·이동</button>
            ${PROP_CATEGORIES.map(([cat, types]) => `<h4>${cat}</h4>${types.map(t => `<button data-act="tool" data-type="${t}" class="${S.tool === t ? 'active' : ''}">${esc(PROP_TYPES[t].name)}</button>`).join('')}`).join('')}
          </div>
          ${sel ? (() => { const i = p.props.indexOf(sel); return `<div class="prop-edit">
            <b>선택한 소품</b>
            ${field('이름 (게임에 보여요)', input(`place.props.${i}.label`, sel.label, { attrs: 'placeholder="예: 주문 카운터"' }))}
            ${field('종류', `<select data-path="place.props.${i}.type" data-rerender>${Object.entries(PROP_TYPES).map(([k, d]) => `<option value="${k}" ${k === sel.type ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>`)}
            <div style="display:flex;gap:6px"><button class="btn small" data-act="rot" data-d="-90">⟲ 왼쪽으로</button><button class="btn small" data-act="rot" data-d="90">⟳ 오른쪽으로</button></div>
            <small style="color:var(--muted)">위치 x ${sel.x.toFixed(1)}, z ${sel.z.toFixed(1)} · 방향 ${sel.rot}° · ID ${esc(sel.id)}</small>
            <small style="color:var(--muted)">${users.length ? `이 소품의 업무: ${esc(users.join(', '))}` : '이 소품을 쓰는 업무가 없어요.'}</small>
            <button class="btn small danger" data-act="prop-del">이 소품 삭제</button>
          </div>`; })() : ''}
        </div>
      </div>
    </div>`;
}

function timeInput(path, val, emptyHint) {
  return `<span style="display:flex;gap:4px"><input type="time" data-path="${path}" value="${esc(val)}" style="flex:1" />${val ? `<button class="btn small" data-act="clear-field" data-path="${path}" title="${emptyHint}">지우기</button>` : ''}</span>`;
}

function tabTasks(j) {
  const skills = [...new Set([...j.competencies, ...j.tasks.map(t => t.skill).filter(Boolean)])];
  return `<datalist id="skills">${skills.map(s => `<option value="${esc(s)}">`).join('')}</datalist>
  <div class="panel"><h3>업무</h3><p class="hint">업무 하나 = 학생이 할 일 하나예요. <b>맨 위의 첫 업무(안전·위생·작업 준비)를 마쳐야 나머지 업무가 나타나요.</b> 위치를 고르면 그 소품 위에 느낌표가 떠요. "나타나는 시각"을 정하면 그 시각에 돌발 상황처럼 등장해요. 같은 위치에 먼저 할 업무가 남아 있으면 그 업무를 마친 뒤에 나타나고, 늦어진 만큼 마감 시각도 뒤로 밀려요. 업무 점수는 업무마다 10점이고, 역량별 결과에 합산돼요.</p>
  ${j.tasks.map((t, i) => `<div class="item">
    <div class="item-head"><b>${i + 1}. ${esc(t.name)}</b><span class="idtag">${esc(t.id)}</span>
      <button class="btn small" data-act="task-move" data-i="${i}" data-d="-1">↑</button><button class="btn small" data-act="task-move" data-i="${i}" data-d="1">↓</button>
      <button class="btn small danger" data-act="task-del" data-i="${i}">삭제</button></div>
    <div class="form-grid">
      ${field('업무 이름', input(`tasks.${i}.name`, t.name))}
      ${field('방식', `<select data-path="tasks.${i}.type" data-rerender>${Object.entries(TASK_TYPES).map(([k, n]) => `<option value="${k}" ${k === t.type ? 'selected' : ''}>${n}</option>`).join('')}</select>`)}
      ${field('걸리는 시간 (게임 속 분)', input(`tasks.${i}.minutes`, t.minutes, { type: 'number', attrs: 'min="0" max="240"' }))}
      ${field('관련 역량', input(`tasks.${i}.skill`, t.skill, { attrs: 'list="skills" placeholder="예: 소통"' }))}
      ${field('위치 (소품)', `<select data-path="tasks.${i}.prop"><option value="">(위치 없음 — 메모에서 바로 하기)</option>${j.place.props.map(p => `<option value="${esc(p.id)}" ${p.id === t.prop ? 'selected' : ''}>${esc(p.label || PROP_TYPES[p.type]?.name || p.id)}</option>`).join('')}</select>`)}
      ${field('나타나는 시각 (비우면 처음부터)', timeInput(`tasks.${i}.appearAt`, t.appearAt, '처음부터'))}
      ${field('마감 시각 (비우면 하루 끝까지)', timeInput(`tasks.${i}.deadline`, t.deadline, '마감 없음'))}
      ${field('나타날 때 대사', `<select data-path="tasks.${i}.announce">${lineOptions(j, t.announce)}</select>`)}
      ${field('마친 뒤 대사', `<select data-path="tasks.${i}.after">${lineOptions(j, t.after)}</select>`)}
      ${field('설명 (선택)', `<textarea data-path="tasks.${i}.desc">${esc(t.desc)}</textarea>`, true)}
    </div>
    <div style="margin-top:12px">${taskTypeEditor(t, i)}</div>
  </div>`).join('')}
  <button class="btn" data-act="task-add">+ 업무 추가</button></div>`;
}

function taskTypeEditor(t, i) {
  if (t.type === 'handson') {
    return `<div class="form-grid">${field('확대 화면 장면', `<select data-path="tasks.${i}.handson.kit" data-rerender><option value="">(고르세요)</option>${Object.entries(HANDSON_KITS).map(([k, n]) => `<option value="${k}" ${k === t.handson.kit ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`)}</div>
      <p class="hint" style="margin-top:8px">직접 해 보기 장면은 그림과 동작을 따로 만들어 둔 것 중에서 골라요. 위치(소품) 앞으로 카메라가 다가간 뒤 확대 화면이 열려요.</p>
      ${TALK_KITS.has(t.handson.kit) ? `<p class="hint" style="margin:14px 0 6px"><b>손님과의 대화</b> — 질문의 따옴표(" ") 안 말은 손님 말풍선에 나오고, 선택지는 학생이 고르는 대답이 돼요.</p>${choiceEditor(t, i)}` : ''}
      ${SEQ_KITS.has(t.handson.kit) ? (t.handson.kit === 'off-file' ? `<p class="hint" style="margin:14px 0 6px"><b>장면에 나오는 서류</b> — 바인더에 철할 순서(날짜가 빠른 것부터)대로 적어요 (예: 3월 2일 입학식 계획). 학생에게는 섞여서 나와요.</p>${listEditor(`tasks.${i}.sequence.steps`, t.sequence.steps, { placeholder: '3월 2일 입학식 계획' })}` : `<p class="hint" style="margin:14px 0 6px"><b>장면에 나오는 책</b> — "번호 제목" 꼴로 적어요 (예: 411 재미있는 수학). 서가 꽂기는 꽂을 순서대로, 북트럭 분류는 칸 이름이에요.</p>${listEditor(`tasks.${i}.sequence.steps`, t.sequence.steps, { placeholder: '411 재미있는 수학' })}`) : ''}`;
  }
  if (t.type === 'hold') {
    return `<div class="form-grid">${field('누르고 있을 시간 (초)', input(`tasks.${i}.hold.seconds`, t.hold.seconds, { type: 'number', attrs: 'min="0.5" max="15" step="0.5"' }))}
      ${field('작업 중 문구', input(`tasks.${i}.hold.text`, t.hold.text))}</div>`;
  }
  if (t.type === 'choice') return choiceEditor(t, i);
  return `${field('안내 문구', input(`tasks.${i}.sequence.prompt`, t.sequence.prompt, { attrs: 'placeholder="예: 올바른 순서대로 눌러 보세요."' }), true)}
    <p class="hint" style="margin:10px 0 6px">정답 순서대로 적어 주세요. 게임에서는 섞여서 나와요.</p>
    ${listEditor(`tasks.${i}.sequence.steps`, t.sequence.steps, { placeholder: '단계' })}`;
}

function choiceEditor(t, i) {
  return `${field('상황 / 질문', `<textarea data-path="tasks.${i}.choice.question">${esc(t.choice.question)}</textarea>`, true)}
    <p class="hint" style="margin:10px 0 6px">선택지 (게임에서는 순서가 섞여요). 정답에 ● 표시하세요.</p>
    ${t.choice.options.map((o, k) => `<div class="opt-row">
      <input type="text" data-path="tasks.${i}.choice.options.${k}.text" value="${esc(o.text)}" placeholder="선택지" />
      <input type="text" data-path="tasks.${i}.choice.options.${k}.feedback" value="${esc(o.feedback)}" placeholder="고른 뒤 보여 줄 설명" />
      <label title="정답"><input type="radio" name="correct-${i}" data-act-change="correct" data-i="${i}" data-k="${k}" ${o.correct ? 'checked' : ''} /> 정답</label>
      <button class="btn small danger" data-act="opt-del" data-i="${i}" data-k="${k}">삭제</button></div>`).join('')}
    <button class="btn small" data-act="opt-add" data-i="${i}">+ 선택지 추가</button>`;
}

function usageOf(j, id) {
  const u = [];
  if (j.intro.includes(id)) u.push('시작 대사');
  if (j.outro.includes(id)) u.push('마무리 대사');
  for (const t of j.tasks) { if (t.announce === id) u.push(`"${t.name}" 나타날 때`); if (t.after === id) u.push(`"${t.name}" 마친 뒤`); }
  return u;
}

function devicePanel() {
  return `<div class="panel"><h3>🎙 마이크 · 🔈 스피커</h3>
    <p class="hint">지금 이 기기(PC·패드·폰)에 연결된 장치에서 골라요. 장치 이름이 안 보이면 [장치 불러오기]를 눌러 마이크 사용을 허용해 주세요. 고른 장치는 이 기기에 기억돼요.</p>
    <div class="devices">
      ${field('녹음할 마이크', `<select id="dev-mic"><option value="">기본 마이크</option></select>`)}
      ${field('들어 볼 스피커', `<select id="dev-spk"><option value="">기본 스피커</option></select>`)}
    </div>
    <p class="hint" id="dev-note" style="margin:8px 0 0"></p>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
      <button class="btn small" data-act="dev-refresh">🔄 장치 불러오기</button>
      <button class="btn small" data-act="dev-test">🔊 스피커 테스트음</button>
    </div></div>`;
}

async function fillDevices({ ask = false } = {}) {
  const mic = root().querySelector('#dev-mic'); const spk = root().querySelector('#dev-spk'); const note = root().querySelector('#dev-note');
  if (!mic) return;
  if (!au.canRecord()) { note.textContent = '이 브라우저는 녹음을 지원하지 않아요. 크롬, 엣지, 사파리 최신 버전을 써 주세요. (음원 파일 업로드는 돼요)'; }
  const { mics, speakers, labelled } = await au.listDevices({ askPermission: ask });
  mic.innerHTML = `<option value="">기본 마이크</option>${mics.filter(m => m.id && m.id !== 'default').map(m => `<option value="${esc(m.id)}" ${m.id === au.getMicId() ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}`;
  if (au.canPickSpeaker()) {
    spk.innerHTML = `<option value="">기본 스피커</option>${speakers.filter(s => s.id && s.id !== 'default').map(s => `<option value="${esc(s.id)}" ${s.id === au.getSinkId() ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}`;
  } else {
    spk.innerHTML = '<option value="">기본 스피커 (이 브라우저는 선택 불가)</option>'; spk.disabled = true;
    note.textContent = '이 브라우저(아이폰·아이패드 사파리 등)는 스피커 선택을 지원하지 않아 기기의 기본 스피커로 나와요.';
  }
  if (!labelled && au.canRecord() && !note.textContent) note.textContent = '장치 이름을 보려면 [장치 불러오기]를 눌러 마이크 사용을 허용해 주세요.';
  mic.onchange = () => au.setMicId(mic.value);
  spk.onchange = () => au.setSinkId(spk.value);
}

function tabLines(j) {
  return `${devicePanel()}
  <div class="panel"><h3>대사</h3><p class="hint">대사마다 직접 녹음하거나 음원 파일(mp3, m4a, wav 등)을 올릴 수 있어요. 음성이 없으면 학생 화면에 글자로만 나와요. 녹음한 음성은 [저장하기]를 눌러야 학생들에게 반영돼요.</p>
  ${j.dialogue.map((d, i) => {
    const rec = S.recording && S.recording.lineId === d.id;
    const state = !d.audio ? '음성 없음 (글자만 표시)' : d.audio.startsWith('pending:') ? '🆕 새 음성 (저장 전)' : '✅ 저장된 음성';
    const used = usageOf(j, d.id);
    return `<div class="line-item">
      <span class="idtag">${esc(d.id)}</span>
      <input data-path="dialogue.${i}.speaker" value="${esc(d.speaker)}" placeholder="말하는 사람" />
      <textarea data-path="dialogue.${i}.text" placeholder="대사">${esc(d.text)}</textarea>
      <div class="audio-row">
        ${rec ? `<button class="btn small primary" data-act="rec-stop">⏹ 녹음 끝내기</button><span class="rec" id="rec-time">● 녹음 중</span><span class="bar" style="width:120px;margin:0"><i id="rec-level"></i></span>
                 <button class="btn small ghost" data-act="rec-cancel">취소</button>`
              : `<button class="btn small" data-act="rec" data-i="${i}" ${S.recording ? 'disabled' : ''}>🎙 녹음</button>
                 <label class="btn small">📁 음원 올리기<input type="file" accept="audio/*" data-act-change="upload" data-i="${i}" hidden /></label>
                 <button class="btn small" data-act="audio-play" data-i="${i}" ${d.audio ? '' : 'disabled'}>▶ 듣기</button>
                 <button class="btn small" data-act="audio-clear" data-i="${i}" ${d.audio ? '' : 'disabled'}>음성 지우기</button>`}
        <span class="state">${state}</span>
        <span style="margin-left:auto">${used.length ? `쓰이는 곳: ${esc(used.join(', '))}` : '아직 쓰이지 않음'}</span>
        <button class="btn small danger" data-act="line-del" data-i="${i}">대사 삭제</button>
      </div>
    </div>`;
  }).join('')}
  <button class="btn" data-act="line-add">+ 대사 추가</button></div>`;
}

function tabInfo(j) {
  return `<div class="panel"><h3>직업 알아보기 (보고서에 나와요)</h3><div class="form-grid">
      ${field('하는 일', `<textarea data-path="info.does">${esc(j.info.does)}</textarea>`, true)}
      ${field('되는 길 (학과·자격증 등)', `<textarea data-path="info.path">${esc(j.info.path)}</textarea>`, true)}
      ${field('관련 직업', input('info.related', j.info.related), true)}
    </div></div>
    <div class="panel"><h3>이 직업에 필요한 역량</h3>${listEditor('competencies', j.competencies, { placeholder: '예: 꼼꼼함' })}</div>
    <div class="panel"><h3>성찰 질문 (보고서에서 학생이 답해요)</h3>${listEditor('reflection', j.reflection, { placeholder: '질문' })}</div>`;
}

function renderSettings() {
  const { owner, repo } = gh.getRepo();
  return `<div class="panel"><h3>게임 제목</h3>${field('직업 선택 화면 제목', `<input data-root data-path="title" value="${esc(S.content.title)}" />`, true)}</div>
  <div class="panel"><h3>GitHub 연결 (저장하기에 필요해요)</h3>
    <p class="hint">[저장하기]를 누르면 GitHub 저장소에 바로 저장되고, 1~2분 뒤 학생들이 여는 링크에 반영돼요. 토큰은 이 기기에만 저장돼요. 토큰은 비밀번호처럼 다른 사람에게 보여 주지 마세요.</p>
    <div class="form-grid">
      ${field('저장소 (계정/저장소)', `<input id="gh-repo" value="${esc(owner)}/${esc(repo)}" />`)}
      ${field('GitHub 토큰', `<input id="gh-token" type="password" autocomplete="off" placeholder="${gh.getToken() ? '저장됨 (바꾸려면 새로 입력)' : 'github_pat_로 시작하는 토큰'}" />`)}
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
      <button class="btn small primary" data-act="gh-save">설정 저장</button>
      <button class="btn small" data-act="gh-check">연결 확인</button>
      ${gh.getToken() ? '<button class="btn small danger" data-act="gh-forget">이 기기에서 토큰 지우기</button>' : ''}
    </div>
    <p class="hint" id="gh-result" style="margin:10px 0 0"></p>
    <details style="margin-top:10px"><summary><b>토큰 만드는 방법</b></summary>
      <ol style="line-height:1.8">
        <li><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub 토큰 만들기 페이지</a>를 열어요. (GitHub에 로그인해야 해요)</li>
        <li><b>Token name</b>: 아무 이름 (예: 직업체험 관리자)</li>
        <li><b>Expiration</b>: 사용할 기간 (예: 1년)</li>
        <li><b>Repository access</b>: <b>Only select repositories</b> → <b>${esc(repo)}</b> 선택</li>
        <li><b>Permissions → Repository permissions → Contents</b>: <b>Read and write</b></li>
        <li>맨 아래 <b>Generate token</b>을 누르고, 나온 토큰을 복사해 위 칸에 붙여 넣은 뒤 [설정 저장]</li>
      </ol></details>
  </div>
  ${devicePanel()}
  <div class="panel"><h3>수정 내용 되돌리기</h3><p class="hint">저장하지 않은 수정 내용을 버리고, 마지막으로 저장된 내용을 다시 불러와요.</p>
    <button class="btn small danger" data-act="reload-latest">마지막 저장본 다시 불러오기</button></div>`;
}

// ------------------------------------------------------------ events
function bind() {
  const r = root();
  r.onclick = onClick;
  r.oninput = e => {
    const el = e.target;
    if (el.id === 'mu-seek') { seekTrack(+el.value); return; }
    if (!el.dataset.path || el.dataset.actChange) return;
    if (el.type === 'radio' || el.type === 'checkbox' || el.type === 'file') return;
    const target = el.hasAttribute('data-root') ? S.content : job();
    let val = el.value;
    if (el.type === 'number') { val = Number(val); if (!Number.isFinite(val)) return; }
    setPath(target, el.dataset.path, val);
    markDirty();
    if (el.dataset.path === 'name' || el.dataset.path === 'emoji') { const b = r.querySelector('.job-item.active'); if (b) b.innerHTML = `<span>${esc(job().emoji)}</span><span>${esc(job().name)}</span>`; }
    if (S.tab === 'place' && el.dataset.path.startsWith('place.props')) drawPlan?.();
  };
  r.onchange = async e => {
    const el = e.target;
    const act = el.dataset.actChange;
    if (act === 'rename-id') return renameJobId(el);
    if (act === 'entry') { const [a, b] = el.value.split('|'); job().entry = { job: a || '', prop: b || '' }; markDirty(); render(); return; }
    if (act === 'correct') { const t = job().tasks[+el.dataset.i]; t.choice.options.forEach((o, k) => { o.correct = k === +el.dataset.k; }); markDirty(); return; }
    if (act === 'music-add') return addTracks([...el.files]);
    if (act === 'upload') return uploadAudio(+el.dataset.i, el.files[0]);
    if (el.dataset.path && el.type === 'checkbox') { setPath(job(), el.dataset.path, el.checked); markDirty(); render(); return; }
    if (el.dataset.path && el.tagName === 'SELECT' && el.dataset.rerender === undefined) { setPath(job(), el.dataset.path, el.value); markDirty(); return; }
    if (el.dataset.path && el.type === 'time') { setPath(job(), el.dataset.path, el.value); markDirty(); render(); return; }
    if (el.dataset.rerender !== undefined && el.dataset.path) {
      const target = el.hasAttribute('data-root') ? S.content : job();
      setPath(target, el.dataset.path, el.type === 'number' ? Number(el.value) : el.value);
      markDirty(); render();
    }
  };
}

function getArr(path) { return path.split('.').reduce((o, k) => o[k], job()); }

async function onClick(e) {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const act = b.dataset.act; const j = job();
  const i = +b.dataset.i; const d = +b.dataset.d;
  switch (act) {
    case 'pick-job': await stopRecording(true); S.view = 'job'; S.jobId = b.dataset.id; S.selProp = null; S.tool = null; render(); break;
    case 'tab': await stopRecording(true); S.tab = b.dataset.tab; render(); break;
    case 'view-settings': await stopRecording(true); S.view = 'settings'; render(); break;
    case 'view-music': await stopRecording(true); S.view = 'music'; render(); break;
    case 'add-job': addJob(); break;
    case 'to-students': await stopRecording(true); stopTrack(); backToSelect(); break;
    case 'logout':
      if (S.dirty && !confirm('저장하지 않은 수정 내용이 있어요. 수정 내용은 이 기기에 임시로 남아 있어요. 로그아웃할까요?')) return;
      await stopRecording(true); stopTrack(); logoutAdmin(); backToSelect(); break;
    case 'preview': await stopRecording(true); previewJob(); break;
    case 'save': await stopRecording(); save(); break;
    // basic
    case 'job-move': { const a = S.content.jobs; const k = a.indexOf(j); move(a, k, d); markDirty(); render(); break; }
    case 'job-copy': copyJob(j); break;
    case 'job-del':
      if (!confirm(`"${j.name}" 직업을 지울까요? [저장하기]를 누르기 전까지는 학생 화면에 그대로 있어요.`)) return;
      S.content.jobs.splice(S.content.jobs.indexOf(j), 1); S.jobId = S.content.jobs[0]?.id || null; markDirty(); render(); break;
    // generic lists
    case 'list-add': getArr(b.dataset.path).push(''); markDirty(); render(); break;
    case 'list-del': getArr(b.dataset.path).splice(i, 1); markDirty(); render(); break;
    case 'list-move': move(getArr(b.dataset.path), i, d); markDirty(); render(); break;
    case 'clear-field': setPath(j, b.dataset.path, ''); markDirty(); render(); break;
    // place
    case 'tool': S.tool = b.dataset.type || null; render(); break;
    case 'rot': { const p = j.place.props.find(x => x.id === S.selProp); if (p) { p.rot = (((p.rot + d) % 360) + 360) % 360; markDirty(); render(); } break; }
    case 'prop-del': {
      const p = j.place.props.find(x => x.id === S.selProp); if (!p) return;
      const users = j.tasks.filter(t => t.prop === p.id);
      if (users.length && !confirm(`이 소품을 쓰는 업무가 ${users.length}개 있어요. 지우면 그 업무는 "위치 없음"이 돼요. 지울까요?`)) return;
      users.forEach(t => { t.prop = ''; });
      j.place.props.splice(j.place.props.indexOf(p), 1); S.selProp = null; markDirty(); render(); break;
    }
    // tasks
    case 'task-add': {
      const id = uniqueId('t', new Set(j.tasks.map(t => t.id)));
      j.tasks.push(normalizeJob({ id: 'x', tasks: [{ id, name: '새 업무', type: 'hold', minutes: 10, skill: j.competencies[0] || '' }] }).tasks[0]);
      markDirty(); render();
      root().querySelector('.admin-main').lastElementChild?.scrollIntoView({ block: 'end' });
      break;
    }
    case 'task-del': if (confirm(`"${j.tasks[i].name}" 업무를 지울까요?`)) { j.tasks.splice(i, 1); markDirty(); render(); } break;
    case 'task-move': move(j.tasks, i, d); markDirty(); render(); break;
    case 'opt-add': j.tasks[i].choice.options.push({ text: '', correct: j.tasks[i].choice.options.length === 0, feedback: '' }); markDirty(); render(); break;
    case 'opt-del': j.tasks[i].choice.options.splice(+b.dataset.k, 1); markDirty(); render(); break;
    // lines
    case 'line-add': {
      const id = uniqueId('d', new Set(j.dialogue.map(x => x.id)));
      j.dialogue.push({ id, speaker: j.dialogue.at(-1)?.speaker || '', text: '', audio: '' }); markDirty(); render();
      root().querySelector('.admin-main').lastElementChild?.scrollIntoView({ block: 'end' });
      break;
    }
    case 'line-del': {
      const line = j.dialogue[i]; const used = usageOf(j, line.id);
      if (!confirm(`이 대사를 지울까요?${used.length ? `\n(쓰이는 곳: ${used.join(', ')} — 함께 빠져요)` : ''}`)) return;
      j.intro = j.intro.filter(x => x !== line.id); j.outro = j.outro.filter(x => x !== line.id);
      j.tasks.forEach(t => { if (t.announce === line.id) t.announce = ''; if (t.after === line.id) t.after = ''; });
      j.dialogue.splice(i, 1); markDirty(); render(); break;
    }
    case 'rec': startRec(i); break;
    case 'rec-stop': stopRecording(); break;
    case 'rec-cancel': stopRecording(true); break;
    case 'audio-play': {
      const src = audioSrc(j.dialogue[i].audio);
      try { await au.preview(src); } catch { alert('음성을 재생하지 못했어요. 방금 저장했다면 1~2분 뒤 다시 시도해 주세요.'); }
      break;
    }
    case 'audio-clear': j.dialogue[i].audio = ''; markDirty(); render(); break;
    case 'dev-refresh': fillDevices({ ask: true }); break;
    case 'dev-test': au.testSpeaker(); break;
    // music
    case 'music-play': {
      const t = S.content.music.tracks[i];
      try { await playTrack(t, () => root()); } catch { alert('음원을 재생하지 못했어요. 방금 저장했다면 1~2분 뒤 다시 시도해 주세요.'); }
      break;
    }
    case 'music-use': {
      const list = MUSIC_PLACES(S.content).find(p => p.id === b.dataset.place).list; const id = S.content.music.tracks[i].id; const k = list.indexOf(id);
      if (k < 0) list.push(id); else list.splice(k, 1);
      markDirty(); render(); root().querySelector(`[data-act="music-use"][data-i="${i}"][data-place="${CSS.escape(b.dataset.place)}"]`)?.focus({ preventScroll: true }); break;
    }
    case 'music-del': {
      const t = S.content.music.tracks[i]; const used = MUSIC_PLACES(S.content).filter(p => p.list.includes(t.id));
      if (!confirm(`"${t.name}"을(를) 목록에서 뺄까요?${used.length ? `\n(${used.map(p => p.name).join(', ')}에서도 빠져요)` : ''}`)) return;
      for (const p of used) p.list.splice(p.list.indexOf(t.id), 1);
      stopTrack(); S.content.music.tracks.splice(i, 1); markDirty(); render(); break;
    }
    // settings
    case 'gh-save': {
      const repo = root().querySelector('#gh-repo').value.trim(); const token = root().querySelector('#gh-token').value.trim();
      if (repo && !/^[\w.-]+\/[\w.-]+$/.test(repo)) { alert('저장소는 "계정/저장소" 형식으로 적어 주세요.'); return; }
      gh.setRepo(repo); if (token) gh.setToken(token);
      setStatus('설정을 저장했어요.'); render(); checkGh(); break;
    }
    case 'gh-check': checkGh(); break;
    case 'gh-forget': if (confirm('이 기기에서 GitHub 토큰을 지울까요?')) { gh.setToken(''); render(); } break;
    case 'reload-latest':
      if (!confirm('저장하지 않은 수정 내용을 모두 버릴까요?')) return;
      clearDraft(); S.content = await loadLatest(); S.dirty = false; S.uploads.clear();
      S.jobId = S.content.jobs[0]?.id || null; setStatus('마지막 저장본을 불러왔어요.'); render(); break;
    default:
  }
}

async function checkGh() {
  const out = root().querySelector('#gh-result'); if (!out) return;
  out.textContent = '확인하는 중…';
  try {
    const r = await gh.checkAccess();
    out.textContent = r.canWrite ? `✅ 연결됐어요: ${r.name} (저장 가능) · 학생용 주소: ${r.pagesUrl}` : `⚠ ${r.name}에 연결은 됐지만 쓰기 권한이 없어요. 토큰의 Contents 권한을 "Read and write"로 해 주세요.`;
  } catch (e) { out.textContent = `❌ ${e.message}`; }
}

function renameJobId(el) {
  const j = job(); const v = el.value.trim();
  if (!/^[a-zA-Z0-9_-]+$/.test(v)) { alert('영문, 숫자, -, _ 만 쓸 수 있어요.'); el.value = j.id; return; }
  if (S.content.jobs.some(x => x !== j && x.id === v)) { alert('이미 있는 ID예요.'); el.value = j.id; return; }
  for (const o of S.content.jobs) if (o.entry?.job === j.id) o.entry.job = v; j.id = v; S.jobId = v; markDirty(); render();
}

function addJob() {
  const taken = new Set(S.content.jobs.map(j => j.id));
  const id = uniqueId('job', taken);
  const j = normalizeJob({
    id, name: '새 직업', emoji: '💼', summary: '어떤 일을 하는지 짧게 소개해 주세요.',
    place: { width: 12, depth: 10, spawn: { x: 0, z: 3, rot: 0 }, props: [{ id: 'p1', type: 'desk', x: 0, z: -4.5, rot: 0, label: '책상' }, { id: 'p2', type: 'door', x: 0, z: 4.95, rot: 180, label: '출입문' }] },
    tasks: [{ id: 't1', name: '첫 번째 업무', prop: 'p1', type: 'hold', minutes: 10, skill: '책임감' }],
    dialogue: [{ id: 'd1', speaker: '선배', text: '오늘 함께 일하게 되어 반가워요!' }, { id: 'd2', speaker: '선배', text: '수고했어요! 업무 보고서를 보면서 하루를 돌아봐요.' }],
    intro: ['d1'], outro: ['d2'], competencies: ['책임감'],
  });
  S.content.jobs.push(j); S.jobId = id; S.view = 'job'; S.tab = 'basic'; markDirty(); render();
}

function copyJob(j) {
  const c = clone(j);
  c.id = uniqueId(`${j.id}_`, new Set(S.content.jobs.map(x => x.id)));
  c.name = `${j.name} (복사본)`; c.entry = { job: '', prop: '' }; // one door leads to one job
  c.dialogue.forEach(d => { if (String(d.audio).startsWith('pending:')) d.audio = ''; });
  S.content.jobs.splice(S.content.jobs.indexOf(j) + 1, 0, normalizeJob(c));
  S.jobId = c.id; markDirty(); render();
}

// ------------------------------------------------------------ audio
function setPending(lineIdx, blob, ext) {
  const j = job(); const line = j.dialogue[lineIdx];
  const ts = Date.now();
  const key = `${j.id}/${line.id}/${ts}`;
  const url = URL.createObjectURL(blob);
  pendingAudio.set(key, url);
  S.uploads.set(key, { blob, ext, ts });
  line.audio = `pending:${key}`;
  markDirty(); render();
}

async function startRec(lineIdx) {
  const j = job(); const line = j.dialogue[lineIdx];
  if (!au.canRecord()) { alert('이 브라우저에서는 녹음할 수 없어요. 음원 파일을 올려 주세요.'); return; }
  try {
    const rec = await au.startRecording();
    const started = Date.now();
    S.recording = { lineId: line.id, lineIdx, rec, timer: 0 };
    render();
    const tickRec = () => {
      if (!S.recording) return;
      const t = root().querySelector('#rec-time'); const lv = root().querySelector('#rec-level');
      if (t) t.textContent = `● 녹음 중 ${Math.floor((Date.now() - started) / 1000)}초`;
      if (lv) lv.style.width = `${Math.round(rec.level() * 100)}%`;
      S.recording.timer = requestAnimationFrame(tickRec);
    };
    tickRec();
  } catch (e) {
    console.error(e);
    alert(e.name === 'NotAllowedError' ? '마이크 사용이 허용되지 않았어요. 주소창 옆 자물쇠(사이트 설정)에서 마이크를 허용해 주세요.' : `녹음을 시작하지 못했어요: ${e.message}`);
  }
}

async function stopRecording(cancel = false) {
  const r = S.recording; if (!r) return;
  S.recording = null; cancelAnimationFrame(r.timer);
  if (cancel) { r.rec.cancel(); render(); return; }
  const blob = await r.rec.stop();
  const idx = job()?.dialogue.findIndex(d => d.id === r.lineId);
  if (blob.size < 500 || idx < 0) { alert('녹음된 소리가 없어요. 마이크를 확인해 주세요.'); render(); return; }
  setPending(idx, blob, gh.extFromMime(blob.type));
}

function addTracks(files) {
  const m = S.content.music; let big = 0;
  for (const file of files) {
    if (file.size > 20 * 1024 * 1024) { big += 1; continue; }
    const ts = Date.now(); const id = uniqueId('m', new Set(m.tracks.map(t => t.id))); const key = `bgm/${id}/${ts}`;
    pendingAudio.set(key, URL.createObjectURL(file)); S.uploads.set(key, { blob: file, ext: gh.extFromMime(file.type, file.name), ts });
    m.tracks.push({ id, name: file.name.replace(/\.[^.]+$/, '').trim() || '새 음원', by: '', file: `pending:${key}` });
  }
  if (big) alert(`20MB보다 작은 파일만 올릴 수 있어요. (${big}개 제외)`);
  if (big < files.length) { markDirty(); render(); }
}

function uploadAudio(lineIdx, file) {
  if (!file) return;
  if (file.size > 20 * 1024 * 1024) { alert('20MB보다 작은 파일만 올릴 수 있어요.'); return; }
  setPending(lineIdx, file, gh.extFromMime(file.type, file.name));
}

// ------------------------------------------------------------ save / preview
async function save() {
  const v = validateContent(S.content);
  if (!v.ok) { alert(`저장하기 전에 고쳐야 할 점이 있어요:\n\n${v.errors.join('\n')}`); return; }
  if (!gh.getToken()) { S.view = 'settings'; S.status = '먼저 GitHub 토큰을 넣어 주세요.'; render(); return; }
  const out = clone(S.content);
  const uploads = [];
  for (const j of out.jobs) for (const line of j.dialogue) {
    if (!String(line.audio).startsWith('pending:')) continue;
    const key = line.audio.slice(8); const u = S.uploads.get(key);
    if (!u) { line.audio = ''; continue; }
    const path = gh.audioPath(j.id, line.id, u.ext, u.ts);
    uploads.push({ path, blob: u.blob, key });
    line.audio = path;
  }
  const lost = new Set();
  for (const t of out.music.tracks) {
    if (!t.file.startsWith('pending:')) continue;
    const key = t.file.slice(8); const u = S.uploads.get(key);
    if (!u) { lost.add(t.id); continue; }
    t.file = gh.audioPath('bgm', t.id, u.ext, u.ts);
    uploads.push({ path: t.file, blob: u.blob, key });
  }
  out.music.tracks = out.music.tracks.filter(t => !lost.has(t.id));
  S.saving = true; render();
  try {
    await gh.saveAll({ content: out, uploads, onStep: t => setStatus(`${t}…`) });
    for (const u of uploads) pendingAudio.set(u.path, pendingAudio.get(u.key));
    S.uploads.clear();
    S.content = normalizeContent(out);
    app.content = normalizeContent(clone(out));
    S.dirty = false; clearDraft();
    S.status = `✅ 저장 완료 (${new Date().toLocaleTimeString('ko-KR')}) — 1~2분 뒤 학생 화면에 반영돼요.`;
  } catch (e) {
    console.error(e);
    S.status = `❌ 저장 실패: ${e.message}`;
    alert(`저장하지 못했어요.\n\n${e.message}\n\n수정 내용은 이 기기에 그대로 남아 있어요.`);
  } finally {
    S.saving = false; render();
  }
}

async function previewJob() {
  const j = normalizeJob(clone(job()));
  stopTrack();
  await play(j, { content: normalizeContent(clone(S.content)), onExit: () => { showScreen('admin'); render(); } });
}

// ------------------------------------------------------------ floor plan
let drawPlan = null;
function setupPlan(j) {
  const canvas = root().querySelector('#plan');
  const ctx = canvas.getContext('2d');
  const P = j.place;
  const pad = 24;
  let scale = 1; let cw = 0; let ch = 0;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const toPx = (x, z) => [pad + (x + P.width / 2) * scale, pad + (z + P.depth / 2) * scale];
  const toWorld = (px, py) => [(px - pad) / scale - P.width / 2, (py - pad) / scale - P.depth / 2];
  const sizeOf = p => propSize(p.type);
  const usedProps = new Set(j.tasks.map(t => t.prop));

  function layout() {
    cw = canvas.clientWidth; scale = (cw - pad * 2) / P.width; ch = P.depth * scale + pad * 2;
    canvas.style.height = `${ch}px`; canvas.width = cw * dpr; canvas.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function hit(wx, wz) {
    for (let k = P.props.length - 1; k >= 0; k--) {
      const p = P.props[k]; const [w, d] = sizeOf(p); const a = -p.rot * Math.PI / 180;
      const dx = wx - p.x; const dz = wz - p.z;
      // rotate the point into the prop's local frame (three.js Y rotation)
      const lx = dx * Math.cos(a) + dz * Math.sin(a); const lz = -dx * Math.sin(a) + dz * Math.cos(a);
      if (Math.abs(lx) <= Math.max(w, 0.4) / 2 && Math.abs(lz) <= Math.max(d, 0.4) / 2) return p;
    }
    return null;
  }

  drawPlan = function draw() {
    ctx.clearRect(0, 0, cw, ch);
    const [x0, y0] = toPx(-P.width / 2, -P.depth / 2);
    ctx.fillStyle = P.floor; ctx.globalAlpha = 0.35; ctx.fillRect(x0, y0, P.width * scale, P.depth * scale); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(0,0,0,.07)'; ctx.lineWidth = 1;
    for (let x = Math.ceil(-P.width / 2); x <= P.width / 2; x++) { const [px] = toPx(x, 0); ctx.beginPath(); ctx.moveTo(px, y0); ctx.lineTo(px, y0 + P.depth * scale); ctx.stroke(); }
    for (let z = Math.ceil(-P.depth / 2); z <= P.depth / 2; z++) { const [, py] = toPx(0, z); ctx.beginPath(); ctx.moveTo(x0, py); ctx.lineTo(x0 + P.width * scale, py); ctx.stroke(); }
    ctx.strokeStyle = '#1d2433'; ctx.lineWidth = 4; ctx.strokeRect(x0, y0, P.width * scale, P.depth * scale);
    ctx.fillStyle = '#7b8496'; ctx.font = '12px sans-serif'; ctx.fillText(`${P.width}m × ${P.depth}m · 위쪽이 안쪽 벽`, x0, y0 - 8);

    for (const p of P.props) {
      const [w, d] = sizeOf(p); const [px, py] = toPx(p.x, p.z);
      ctx.save(); ctx.translate(px, py); ctx.rotate(-p.rot * Math.PI / 180);
      ctx.fillStyle = usedProps.has(p.id) ? '#ffd76a' : '#cfd8e3';
      ctx.strokeStyle = p.id === S.selProp ? '#2f6fe4' : '#5b6575'; ctx.lineWidth = p.id === S.selProp ? 3 : 1;
      ctx.fillRect(-w * scale / 2, -d * scale / 2, w * scale, d * scale); ctx.strokeRect(-w * scale / 2, -d * scale / 2, w * scale, d * scale);
      ctx.strokeStyle = '#1d2433'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w * scale / 2, d * scale / 2); ctx.lineTo(w * scale / 2, d * scale / 2); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#1d2433'; ctx.font = '600 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(p.label || PROP_TYPES[p.type]?.name || p.type, px, py);
      ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
    }
    const sp = P.spawn || { x: 0, z: 0, rot: 0 }; const [sx, sy] = toPx(sp.x, sp.z);
    ctx.fillStyle = '#2f6fe4'; ctx.beginPath(); ctx.arc(sx, sy, 9, 0, Math.PI * 2); ctx.fill();
    const a = (sp.rot || 0) * Math.PI / 180; // forward = (-sin, -cos)
    ctx.strokeStyle = '#2f6fe4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - Math.sin(a) * 22, sy - Math.cos(a) * 22); ctx.stroke();
  };

  let drag = null;
  const snap = v => Math.round(v * 10) / 10;
  const clampX = v => Math.max(-P.width / 2, Math.min(P.width / 2, v));
  const clampZ = v => Math.max(-P.depth / 2, Math.min(P.depth / 2, v));
  const pos = e => { const r = canvas.getBoundingClientRect(); return toWorld(e.clientX - r.left, e.clientY - r.top); };

  canvas.onpointerdown = e => {
    const [wx, wz] = pos(e);
    if (S.tool === '__spawn') {
      const sp = P.spawn || (P.spawn = { x: 0, z: 0, rot: 0 });
      sp.x = snap(clampX(wx)); sp.z = snap(clampZ(wz));
      sp.rot = Math.abs(sp.z) > 0.5 ? (sp.z > 0 ? 0 : 180) : sp.rot;
      S.tool = null; markDirty(); render(); return;
    }
    const p = hit(wx, wz);
    if (p && !S.tool) { S.selProp = p.id; drag = { p, dx: wx - p.x, dz: wz - p.z, moved: false }; canvas.setPointerCapture(e.pointerId); drawPlan(); return; }
    if (S.tool) {
      const id = uniqueId('p', new Set(P.props.map(x => x.id)));
      const np = { id, type: S.tool, x: snap(clampX(wx)), z: snap(clampZ(wz)), rot: 0, label: PROP_TYPES[S.tool].name };
      // face into the room when placed near a wall
      const nearest = [[P.depth / 2 + np.z, 0], [P.depth / 2 - np.z, 180], [P.width / 2 + np.x, 90], [P.width / 2 - np.x, 270]].sort((a, b) => a[0] - b[0])[0];
      if (nearest[0] < 1.2) np.rot = nearest[1];
      P.props.push(np); S.selProp = id; markDirty(); render(); return;
    }
    if (S.selProp) { S.selProp = null; render(); }
  };
  canvas.onpointermove = e => {
    if (!drag) { canvas.style.cursor = S.tool ? 'copy' : hit(...pos(e)) ? 'grab' : 'default'; return; }
    const [wx, wz] = pos(e);
    drag.p.x = snap(clampX(wx - drag.dx)); drag.p.z = snap(clampZ(wz - drag.dz)); drag.moved = true;
    drawPlan();
  };
  canvas.onpointerup = () => { if (!drag) return; const moved = drag.moved; drag = null; if (moved) markDirty(); render(); };

  layout(); drawPlan();
  const ro = new ResizeObserver(() => { if (!canvas.isConnected) { ro.disconnect(); return; } layout(); drawPlan(); });
  ro.observe(canvas);
}
