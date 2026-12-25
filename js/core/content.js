import { parseHM } from './time.js';

export const TASK_TYPES = {
  hold: '길게 눌러 작업하기',
  choice: '상황 판단 (선택지)',
  sequence: '순서 맞추기',
  handson: '직접 해 보기 (확대 화면)',
};

// Hands-on scenes: a close-up picture where the student does the job with their hands.
// Each one is drawn and scripted in js/handson/kits/<id>.js.
export const HANDSON_KITS = {
  'espresso-open': '커피 머신 오픈 준비',
  'cafe-latte': '카페라테 만들기',
  'cafe-order': '카페 · 손님 주문 받기 (대화 + 포스기)',
  'cafe-allergy': '카페 · 알레르기 손님 응대 (대화 + 두유 음료)',
  'cafe-complaint': '카페 · 주문 실수 항의 응대 (대화 + 새로 만들기)',
  'cafe-pastry': '카페 · 디저트 진열',
  'cafe-table': '카페 · 테이블 정리',
  'cafe-dishes': '카페 · 설거지',
  'cafe-stock': '카페 · 재고 확인',
  'fac-safety': '조립 작업장 · 작업 전 안전 점검 (대화 + 보호구)',
  'fac-parts': '조립 작업장 · 부품 챙기기',
  'fac-assemble': '조립 작업장 · 선풍기 조립',
  'fac-inspect': '조립 작업장 · 불량 검사 (돋보기 + 대화)',
  'fac-box': '조립 작업장 · 종이상자 만들기',
  'fac-pack': '조립 작업장 · 제품 포장',
  'fac-pallet': '조립 작업장 · 출고 적재',
  'fac-conveyor': '조립 작업장 · 컨베이어 멈춤 대처 (대화 + 비상정지)',
  'fac-rush': '조립 작업장 · 급한 추가 주문 (동료와 함께)',
  'fac-cleanup': '조립 작업장 · 작업장 정리',
  'lib-return': '도서관 · 반납 도서 처리',
  'lib-loan': '도서관 · 대출 창구 응대 (대화 + 예약)',
  'lib-shelve': '도서관 · 청구기호 순서로 꽂기 (순서 단계 사용)',
  'lib-cart': '도서관 · 북트럭 분류 (순서 단계 사용)',
  'lib-search': '도서관 · 자료 찾기 도와드리기 (대화 + 검색)',
  'lib-reading': '도서관 · 열람실 정리',
  'lib-noise': '도서관 · 시끄러운 열람실 (대화 + 스터디룸)',
  'lib-poster': '도서관 · 독서 행사 포스터 게시',
  'lib-kids': '도서관 · 어린이 서가 정리',
  'meal-hygiene': '급식실 · 위생 준비',
  'meal-inspect': '급식실 · 식재료 검수 (온도계 + 대화)',
  'meal-veg': '급식실 · 채소 손질',
  'meal-soup': '급식실 · 국 끓이기 보조',
  'meal-serveprep': '급식실 · 배식대 준비',
  'meal-allergy': '급식실 · 알레르기 학생 확인 (대화 + 대체 반찬)',
  'meal-serve': '급식실 · 배식하기 (대화 + 배식)',
  'meal-milk': '급식실 · 쏟아진 우유 치우기',
  'meal-dish': '급식실 · 식판 세척',
  'wash-gear': '스팀 세차장 · 보호 장비 착용',
  'wash-steamer': '스팀 세차장 · 스팀 세차기 준비',
  'wash-steam': '스팀 세차장 · 겉면 스팀 세차',
  'wash-wax': '스팀 세차장 · 물기 닦고 물 왁스',
  'wash-wheel': '스팀 세차장 · 바퀴 닦기',
  'wash-inside': '스팀 세차장 · 실내 청소',
  'wash-mat': '스팀 세차장 · 발판 세척',
  'wash-lost': '스팀 세차장 · 차 안의 지갑 찾기 (대화 + 보관)',
  'wash-check': '스팀 세차장 · 마지막 점검과 차 전달 (대화 + 열쇠)',
  'bread-gear': '제빵실 · 위생 준비',
  'bread-weigh': '제빵실 · 재료 계량 (저울 읽기)',
  'bread-sift': '제빵실 · 가루 체 치기',
  'bread-mix': '제빵실 · 반죽하기 (반죽기)',
  'bread-pan': '제빵실 · 패닝하기 (짤주머니)',
  'bread-bake': '제빵실 · 오븐에 굽기',
  'bread-cool': '제빵실 · 꺼내서 식히기',
  'bread-pack': '제빵실 · 머핀 고르고 포장하기 (대화 + 이름표)',
  'bread-clean': '제빵실 · 작업대 청소',
  'shop-ready': '의류 매장 · 이름표와 인사 연습',
  'shop-price': '의류 매장 · 가격표 달기 (옷 종류 보고 고르기)',
  'shop-tag': '의류 매장 · 도난방지택 달기',
  'shop-fold': '의류 매장 · 티셔츠 폴딩',
  'shop-hang': '의류 매장 · 셔츠 행잉',
  'shop-size': '의류 매장 · 섞인 사이즈 정리',
  'shop-find': '의류 매장 · 손님이 찾는 옷 (대화 + 색깔·사이즈)',
  'shop-mirror': '의류 매장 · 거울 닦기',
  'shop-pay': '의류 매장 · 계산과 포장 (대화 + 도난방지택 떼기)',
  'conv-move': '편의점 · 새 물건 옮기기',
  'conv-check': '편의점 · 매입 전표 대조 (수 세기)',
  'conv-fill': '편의점 · 빈자리 채우기',
  'conv-cold': '편의점 · 냉장·냉동 나누기',
  'conv-date': '편의점 · 유통기한 확인',
  'conv-table': '편의점 · 먹고 가는 자리 닦기',
  'conv-floor': '편의점 · 바닥 쓸고 닦기',
  'conv-trash': '편의점 · 쓰레기통 비우기',
  'conv-pay': '편의점 · 계산하기 (대화 + 데우기)',
  'wheel-gear': '휠마스터 · 작업 준비 (앞치마·팔토시·장갑)',
  'wheel-tools': '휠마스터 · 도구 준비',
  'wheel-apart': '휠마스터 · 휠체어 분해',
  'wheel-steam': '휠마스터 · 스팀 세척·소독',
  'wheel-check': '휠마스터 · 고장 점검',
  'wheel-air': '휠마스터 · 바퀴에 바람 넣기',
  'wheel-fix': '휠마스터 · 고치고 조립하기',
  'wheel-park': '휠마스터 · 접어서 세워 두기',
  'wheel-ride': '휠마스터 · 환자 모셔다드리기 (대화)',
  'farm-ready': '농업 체험 · 위생 준비 (위생모·마스크·장갑)',
  'farm-soak': '농업 체험 · 씨앗 불리기 (무게 재기)',
  'farm-drum': '농업 체험 · 드럼에서 싹 틔우기',
  'farm-rack': '농업 체험 · 선반에서 새싹 키우기',
  'farm-wash': '농업 체험 · 새싹 씻기',
  'farm-pack': '농업 체험 · 무게 재고 포장하기',
  'farm-kit': '농업 체험 · 원예 키트 만들기',
  'farm-plant': '농업 체험 · 상추 심기 수업 돕기 (대화)',
  'farm-tidy': '농업 체험 · 수업 자리 정리하기',
  'care-ready': '간병보조원 · 일할 준비 (손 소독·마스크·앞치마)',
  'care-tray': '간병보조원 · 식판 찾아 나르기',
  'care-meal': '간병보조원 · 식사 준비해 드리기 (대화)',
  'care-clear': '간병보조원 · 식판 치우기',
  'care-gown': '간병보조원 · 새 환자복 가져다드리기',
  'care-crank': '간병보조원 · 손잡이로 침대 세우기',
  'care-remote': '간병보조원 · 리모컨으로 침대 움직이기',
  'care-chair': '간병보조원 · 휠체어에 앉혀 드리기 (대화)',
  'care-walk': '간병보조원 · 창가로 모셔다드리기',
  'rsp-know': '괴롭힘 대처 · 알아보기 (카드 나누기)',
  'rsp-say': '괴롭힘 대처 · 하지 말라고 말하기 (대화)',
  'rsp-proof': '괴롭힘 대처 · 문자 증거 모으기',
  'rsp-note': '괴롭힘 대처 · 있었던 일 적기',
  'rsp-help': '괴롭힘 대처 · 믿을 만한 사람에게 말하기 (대화)',
  'rsp-tell': '괴롭힘 대처 · 회사에 알리기 (대화)',
  'rsp-1350': '괴롭힘 대처 · 1350에 전화하기 (대화)',
  'rsp-calm': '괴롭힘 대처 · 마음 돌보기',
  'rsp-friend': '괴롭힘 대처 · 힘든 동료 돕기 (대화)',
  'itv-look': '면접 · 옷차림',
  'itv-pack': '면접 · 준비물',
  'itv-intro': '면접 · 30초 자기소개',
  'itv-wait': '면접 · 대기실 (대화)',
  'itv-bow': '면접 · 인사하기',
  'itv-sit': '면접 · 바르게 앉기',
  'itv-talk': '면접 · 질문에 대답하기 (대화)',
  'itv-solve': '면접 · 어려운 질문 (대화)',
  'itv-end': '면접 · 마지막 질문과 인사 (대화)',
  'off-copy': '학교 행정도우미 · 가정통신문 복사',
  'off-mail': '학교 행정도우미 · 우편물 분류',
  'off-phone': '학교 행정도우미 · 학부모 전화 응대 (대화 + 전화 메모)',
  'off-visitor': '학교 행정도우미 · 방문객 안내 (대화 + 방문증)',
  'off-file': '학교 행정도우미 · 서류 날짜순 정리 (순서 단계 사용)',
  'off-privacy': '학교 행정도우미 · 개인정보 서류 처리 (대화 + 파쇄기)',
  'off-parcel': '학교 행정도우미 · 과학실 택배 확인',
  'off-sick': '학교 행정도우미 · 아픈 학생 도와주기 (대화 + 보건실 안내)',
  'off-notice': '학교 행정도우미 · 공지 게시',
  'off-doc': '학교 행정도우미 · 컴퓨터로 문서 작성 (사무보조)',
  'off-staple': '학교 행정도우미 · 서류 묶기와 낱장 정리 (사무보조)',
  'off-news': '학교 행정도우미 · 신문과 우편물 정리 (사무보조)',
  'off-tidy': '학교 행정도우미 · 비품 채우고 정리정돈 (사무보조)',
};

// Scenes that start with a conversation: the customer's words and the reply buttons
// come from the task's 선택지 (choice), so the admin can still edit them.
export const TALK_KITS = new Set(['cafe-order', 'cafe-allergy', 'cafe-complaint', 'fac-safety', 'fac-inspect', 'fac-conveyor', 'lib-loan', 'lib-search', 'lib-noise', 'meal-inspect', 'meal-allergy', 'meal-serve', 'wash-lost', 'wash-check', 'bread-pack', 'shop-find', 'shop-pay', 'conv-pay', 'wheel-ride', 'care-meal', 'care-chair', 'farm-plant', 'rsp-say', 'rsp-help', 'rsp-tell', 'rsp-1350', 'rsp-friend', 'itv-wait', 'itv-talk', 'itv-solve', 'itv-end', 'off-phone', 'off-visitor', 'off-privacy', 'off-sick']);
/** 직접 해 보기 장면 중 업무의 '순서 단계'를 장면 속 목록(책, 서류)으로 쓰는 것 */
export const SEQ_KITS = new Set(['lib-shelve', 'lib-cart', 'off-file']);

const DEFAULT_REFLECTION = [
  '오늘 가장 어렵거나 힘들었던 순간은 언제였나요? 왜 그랬나요?',
  '이 직업을 실제로 해 본다면 나의 어떤 강점을 살릴 수 있을까요?',
];

export function normalizeTask(t, i = 0) {
  const task = {
    id: t.id || `t${i + 1}`,
    name: t.name || '새 업무',
    desc: t.desc || '',
    prop: t.prop || '',
    type: TASK_TYPES[t.type] ? t.type : 'hold',
    minutes: Number.isFinite(+t.minutes) ? +t.minutes : 10,
    skill: t.skill || '',
    appearAt: t.appearAt || '',
    deadline: t.deadline || '',
    announce: t.announce || '',
    after: t.after || '',
    hold: { seconds: 2.5, text: '작업 중...', ...(t.hold || {}) },
    choice: { question: '', options: [], ...(t.choice || {}) },
    sequence: { prompt: '', steps: [], ...(t.sequence || {}) },
    handson: { kit: '', ...(t.handson || {}) },
  };
  task.choice.options = (task.choice.options || []).map(o => ({ text: o.text || '', correct: !!o.correct, feedback: o.feedback || '' }));
  task.sequence.steps = (task.sequence.steps || []).map(String);
  return task;
}

export function normalizeJob(j) {
  const place = j.place || {};
  return {
    id: j.id,
    name: j.name || '새 직업',
    emoji: j.emoji || '💼',
    color: j.color || '#4f7cff',
    summary: j.summary || '',
    role: j.role || j.name || '',
    dayStart: j.dayStart || '09:00',
    dayEnd: j.dayEnd || '12:00',
    realMinutes: Number(j.realMinutes) > 0 ? Number(j.realMinutes) : 8,
    hidden: !!j.hidden,
    entry: { job: j.entry?.job || '', prop: j.entry?.prop || '' }, // a job that is entered from inside another one: which job, and at which of its props
    place: {
      width: Number(place.width) > 0 ? Number(place.width) : 12,
      depth: Number(place.depth) > 0 ? Number(place.depth) : 10,
      floor: place.floor || '#c9b79c',
      wall: place.wall || '#efe8dc',
      floorStyle: place.floorStyle || 'tile',
      wallStyle: place.wallStyle || 'paint',
      look: place.look || '',
      spawn: place.spawn || { x: 0, z: 0, rot: 0 },
      props: (place.props || []).map((p, i) => ({
        id: p.id || `p${i + 1}`, type: p.type || 'table', x: +p.x || 0, z: +p.z || 0, rot: +p.rot || 0, label: p.label || '',
      })),
    },
    tasks: (j.tasks || []).map(normalizeTask),
    dialogue: (j.dialogue || []).map((d, i) => ({ id: d.id || `d${i + 1}`, speaker: d.speaker || '', text: d.text || '', audio: d.audio || '' })),
    intro: j.intro || [],
    outro: j.outro || [],
    bgm: (j.bgm || []).map(String),
    competencies: j.competencies || [],
    info: { does: '', path: '', related: '', ...(j.info || {}) },
    reflection: j.reflection && j.reflection.length ? j.reflection : [...DEFAULT_REFLECTION],
  };
}

// Background music: the list of files, and which of them each screen plays (a workplace keeps its own in job.bgm).
export const BGM_SCREENS = { select: '첫 화면', report: '결과 화면' };

function normalizeMusic(m) {
  const tracks = (m?.tracks || []).filter(t => t?.id && t.file).map(t => ({ id: String(t.id), name: t.name || '이름 없는 음원', by: t.by || '', file: t.file }));
  const known = new Set(tracks.map(t => t.id));
  return { tracks, select: (m?.select || []).filter(id => known.has(id)), report: (m?.report || []).filter(id => known.has(id)) };
}

export function normalizeContent(c) {
  const music = normalizeMusic(c?.music);
  const known = new Set(music.tracks.map(t => t.id));
  return {
    version: c?.version || 1,
    title: c?.title || '오늘 하루, 직업 체험',
    music,
    jobs: (c?.jobs || []).map(j => { const job = normalizeJob(j); job.bgm = job.bgm.filter(id => known.has(id)); return job; }),
  };
}

/** The tracks a place plays, in the order they were picked. place: 'select', 'report' or a job. */
export function bgmTracks(content, place) {
  const ids = typeof place === 'string' ? content?.music?.[place] : place?.bgm;
  return (ids || []).map(id => content?.music?.tracks.find(t => t.id === id)).filter(Boolean);
}

/** The jobs that are entered at a prop inside this one (the bakery behind the café's oven). */
export const jobsInside = (content, job) => (content?.jobs || []).filter(j => !j.hidden && j.id !== job.id && j.entry?.job === job.id && job.place.props.some(p => p.id === j.entry.prop));
/** The jobs on the selection screen: those that are not entered from inside another visible one. */
export const jobsToPick = content => content.jobs.filter(j => !j.hidden && !content.jobs.some(o => !o.hidden && jobsInside(content, o).includes(j)));

function dupes(ids) {
  const seen = new Set(); const out = new Set();
  for (const id of ids) { if (seen.has(id)) out.add(id); seen.add(id); }
  return [...out];
}

export function validateContent(content) {
  const errors = []; const warnings = [];
  const jobs = content?.jobs || [];
  for (const id of dupes(jobs.map(j => j.id))) errors.push(`직업 id가 겹칩니다: ${id}`);
  for (const job of jobs) {
    const where = `[${job.name || job.id}]`;
    if (!job.id || !/^[a-z0-9_-]+$/i.test(job.id)) errors.push(`${where} 직업 id는 영문/숫자로 적어 주세요: ${job.id}`);
    const props = new Set((job.place?.props || []).map(p => p.id));
    const lines = new Set((job.dialogue || []).map(d => d.id));
    for (const id of dupes((job.tasks || []).map(t => t.id))) errors.push(`${where} 업무 id가 겹칩니다: ${id}`);
    for (const id of dupes((job.place?.props || []).map(p => p.id))) errors.push(`${where} 소품 id가 겹칩니다: ${id}`);
    for (const id of dupes((job.dialogue || []).map(d => d.id))) errors.push(`${where} 대사 id가 겹칩니다: ${id}`);
    if (!(parseHM(job.dayEnd) > parseHM(job.dayStart))) errors.push(`${where} 끝나는 시각이 시작 시각보다 늦어야 합니다.`);
    for (const t of job.tasks || []) {
      if (t.prop && !props.has(t.prop)) warnings.push(`${where} 업무 "${t.name}"의 위치(소품 ${t.prop})가 없습니다. 메모에서 바로 수행됩니다.`);
      if (!t.prop) warnings.push(`${where} 업무 "${t.name}"에 위치가 없습니다. 메모에서 바로 수행됩니다.`);
      for (const ref of [t.announce, t.after]) if (ref && !lines.has(ref)) warnings.push(`${where} 업무 "${t.name}"이(가) 없는 대사(${ref})를 가리킵니다.`);
      if (t.type === 'choice' && !(t.choice?.options || []).some(o => o.correct)) warnings.push(`${where} 업무 "${t.name}"에 정답 선택지가 없습니다.`);
      if (t.type === 'handson' && !HANDSON_KITS[t.handson?.kit]) warnings.push(`${where} 업무 "${t.name}"의 직접 해 보기 장면이 없습니다. 길게 누르기로 대신 진행됩니다.`);
      if (t.type === 'sequence' && (t.sequence?.steps || []).length < 2) warnings.push(`${where} 업무 "${t.name}"의 순서 단계가 2개 미만입니다.`);
    }
    if (job.entry?.job) { const host = jobs.find(j => j.id === job.entry.job); if (!host || !host.place?.props?.some(p => p.id === job.entry.prop)) warnings.push(`${where} 들어가는 문으로 고른 소품이 없습니다. 직업 선택 화면에서 바로 들어가게 됩니다.`); }
    for (const ref of [...(job.intro || []), ...(job.outro || [])]) if (!lines.has(ref)) warnings.push(`${where} 시작/마무리 대사(${ref})가 없습니다.`);
  }
  return { ok: errors.length === 0, errors, warnings };
}
