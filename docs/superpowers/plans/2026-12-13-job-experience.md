# 직업 체험 게임 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 진로와 직업 수업용 1인칭 3D 직업 체험 웹게임 + 게임 안 관리자 편집기(GitHub에 직접 저장, 대사 녹음/업로드).

**Architecture:** 빌드 없는 정적 사이트(ES 모듈). 모든 직업은 `content/content.json` 데이터이고, 순수 로직(`js/core/*`)은 Node 테스트로 검증, 화면(`js/ui/*`, `js/world/*`, `js/admin/*`)은 브라우저에서 확인. GitHub Pages로 배포, 관리자는 GitHub Contents API로 커밋.

**Tech Stack:** HTML/CSS/JS(ES2022 모듈), three.js 0.170 (jsDelivr importmap), Node 26 `node:test`, GitHub Pages, GitHub REST API, MediaRecorder/`setSinkId`.

**Spec:** `docs/superpowers/specs/2026-12-13-job-experience-design.md`

## Global Constraints
- 관리자 비밀번호: `0000` (sessionStorage `je.admin=1`로 세션 유지).
- 기본 직업 id: `assembly`(조립 작업장), `cafe`(카페), `library`(도서관), `schooloffice`(학교 행정도우미), `cafeteria`(급식실 도우미).
- 업무 유형: `hold` | `choice` | `sequence`.
- 콘텐츠 경로 `content/content.json`, 음원 경로 `audio/<jobId>/<lineId>-<timestamp>.<ext>`.
- content.json은 항상 `?t=<Date.now()>`로 캐시 회피해 불러온다.
- 모든 UI 문구는 한국어. 학생 화면에 관리자 기능 노출 금지(오른쪽 위 자물쇠 버튼만).

## Review Focus
1. 관리자가 업무의 소품을 지운 경우 → 업무는 남되 게임이 멈추지 않고 "위치 없음" 업무는 메모에서 바로 수행 가능해야 함 (`validateContent` 경고 + 게임에서 fallback).
2. 음원 파일이 없거나 404 → 대사는 글자로만 진행.
3. 토큰 없음/만료/권한 부족 → 저장 실패 메시지를 한국어로 보여 주고 초안은 보존.
4. 동시에 두 기기에서 저장(sha 충돌, 409) → 최신 sha로 다시 받아 덮어쓰기 전에 확인.
5. 터치 기기(포인터 잠금 없음) → 조이스틱·드래그 시점·상호작용 버튼으로 끝까지 플레이 가능.

---

### Task 1: 순수 로직 — 시간, 콘텐츠 검증, 게임 상태
**Files:** Create `js/core/time.js`, `js/core/content.js`, `js/core/state.js`, `tests/core.test.js`, `package.json`(`"type":"module"`, `"test":"node --test tests/"`)
**Produces:**
- `parseHM("09:30") -> 570`, `formatHM(570) -> "09:30"`
- `validateContent(content) -> {ok:boolean, errors:string[], warnings:string[]}`; `normalizeJob(job) -> job`(누락 필드 기본값)
- `createGame(job, {now}) -> game`; `tick(game, realSeconds)`; `availableTasks(game) -> task[]`(appearAt ≤ clock, 미완료); `newlyAppeared(game) -> task[]`(이번 tick에 등장, 한 번만); `completeTask(game, taskId, {quality:0..1})`; `isDayOver(game)`; `summarize(game) -> {done, missed, score, maxScore, skills:{[skill]:{got,max}}}`
- 시간 진행: 하루 길이(dayEnd−dayStart 분)를 `job.realMinutes`(기본 8) 실제 분에 맞춰 흐름. 업무 수행 시 `task.minutes` 만큼 시계 점프. 마감(`deadline`)이 지난 미완료 업무는 missed.
- 점수: 업무당 10점 × quality. choice 오답 quality 0.4, sequence 실수 1회당 −0.2(최소 0.4), hold 1.
**Tests:** parse/format 왕복; 시계가 realMinutes 기준으로 흐름; appearAt 전엔 보이지 않고 등장 시 newlyAppeared 1회; 완료 시 점수·스킬 집계; deadline 경과 시 missed; dayEnd 도달 시 isDayOver; validate가 없는 prop 참조를 warning으로, 중복 id를 error로.

### Task 2: 3D 월드
**Files:** `js/world/props.js`(소품 카탈로그 `PROP_TYPES: {[type]:{name, build():THREE.Group, size:[w,d]}}`), `js/world/world.js`(`createWorld(container, job) -> {update(dt), nearestTaskProp(tasks)->{prop,task}|null, setMarkers(propIds), dispose()}`), `js/world/controls.js`(키보드·마우스·터치 조이스틱).
방 = 바닥+4벽+천장 조명, 소품은 place.props의 x,z,rot. 업무 대기 소품 위에 노란 느낌표 마커. 충돌: 벽 + 소품 바운딩 박스.

### Task 3: 게임 화면
**Files:** `index.html`, `css/style.css`, `js/main.js`, `js/ui/select.js`, `js/ui/hud.js`, `js/ui/minigames.js`(`runTask(task) -> Promise<{quality}>`), `js/ui/dialogue.js`(`playLines(lines) -> Promise`, 음원 있으면 재생, 없으면 글자), `js/ui/report.js`(인쇄, 캔버스 이미지 저장).

### Task 4: 기본 콘텐츠 5개 직업
**Files:** `content/content.json`. 직업마다 업무 7~8개(돌발 2개 포함), 대사 10개 내외, 역량 3~4개, 직업 정보, 성찰 질문 2개. `node --test`에 실제 content.json 검증 케이스 추가.

### Task 5: 관리자
**Files:** `js/admin/auth.js`, `js/admin/github.js`(`detectRepo()`, `getFile(path)`, `putFile(path, base64, message, sha?)`, `saveAll({content, audioBlobs})`), `js/admin/audio.js`(`listDevices()`, `startRecording(deviceId)->{stop():Promise<Blob>}`, `playBlobOrUrl(src, sinkId)`), `js/admin/editor.js`(편집 UI, 평면도 캔버스, 초안 localStorage `je.draft`), `tests/github.test.js`(경로·base64·repo 감지 순수 함수).

### Task 6: 확인과 배포
로컬 정적 서버로 브라우저 확인(직업 선택→업무→보고서, 관리자 로그인→편집→미리보기). `gh repo create YaginKim/job-experience --public`, push, Pages 활성화(main / root), 배포 URL 확인.
