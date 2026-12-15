// Saves content and recordings to the GitHub repository that serves the game (GitHub Pages).
const TOKEN_KEY = 'je.ghToken';
const REPO_KEY = 'je.repo';
const BRANCH = 'main';
export const CONTENT_PATH = 'content/content.json';
// default when the page is not served from *.github.io (e.g. local testing)
const DEFAULT_REPO = { owner: 'YaginKim', repo: 'job-experience' };

export function detectRepo(loc) {
  const host = (loc.hostname || '').toLowerCase();
  if (!host.endsWith('.github.io')) return null;
  const owner = host.slice(0, -'.github.io'.length);
  const first = (loc.pathname || '/').split('/').filter(Boolean)[0];
  const repo = first && !first.includes('.') ? first : `${owner}.github.io`;
  return { owner, repo };
}

export function getRepo() {
  const saved = localStorage.getItem(REPO_KEY);
  if (saved && saved.includes('/')) { const [owner, repo] = saved.split('/'); return { owner, repo }; }
  return detectRepo(location) || DEFAULT_REPO;
}
export const setRepo = s => (s ? localStorage.setItem(REPO_KEY, s.trim()) : localStorage.removeItem(REPO_KEY));
export const getToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const setToken = t => (t ? localStorage.setItem(TOKEN_KEY, t.trim()) : localStorage.removeItem(TOKEN_KEY));

const safe = s => (String(s).replace(/[^a-zA-Z0-9_-]/g, '_').replace(/^_+$/, '') || 'job');
export function audioPath(jobId, lineId, ext, ts = Date.now()) {
  const job = /^[a-zA-Z0-9_-]+$/.test(jobId) ? jobId : 'job';
  return `audio/${job}/${safe(lineId)}-${ts}.${ext}`;
}

export function extFromMime(mime = '', filename = '') {
  const m = mime.toLowerCase();
  if (m.includes('webm')) return 'webm';
  if (m.includes('mp4') || m.includes('m4a') || m.includes('aac')) return 'm4a';
  if (m.includes('mpeg') || m.includes('mp3')) return 'mp3';
  if (m.includes('wav')) return 'wav';
  if (m.includes('ogg')) return 'ogg';
  const ext = (filename.split('.').pop() || '').toLowerCase();
  return ['webm', 'm4a', 'mp3', 'wav', 'ogg', 'aac'].includes(ext) ? ext : 'webm';
}

export function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

export class GitHubError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function explain(status, body) {
  if (status === 401) return 'GitHub 토큰이 올바르지 않거나 만료됐어요. 관리자 설정에서 토큰을 다시 넣어 주세요.';
  if (status === 403 || status === 404) return '이 저장소에 쓸 권한이 없어요. 토큰을 만들 때 이 저장소를 선택하고 Contents를 "Read and write"로 했는지 확인해 주세요.';
  if (status === 409) return '다른 곳에서 먼저 저장해서 충돌이 났어요. 다시 저장해 주세요.';
  if (status === 422) return `GitHub가 요청을 거절했어요: ${body?.message || ''}`;
  return `GitHub 오류(${status}): ${body?.message || '알 수 없는 오류'}`;
}

async function api(path, { method = 'GET', body, accept } = {}) {
  const token = getToken();
  if (!token) throw new GitHubError(0, 'GitHub 토큰이 없어요. 관리자 설정에서 먼저 토큰을 넣어 주세요.');
  const { owner, repo } = getRepo();
  let res;
  try {
    res = await fetch(`https://api.github.com/repos/${owner}/${repo}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: accept || 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new GitHubError(0, '인터넷 연결을 확인해 주세요. GitHub에 연결하지 못했어요.');
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new GitHubError(res.status, explain(res.status, data));
  }
  return accept && accept.includes('raw') ? res.text() : res.json();
}

export async function checkAccess() {
  const info = await api('');
  return { name: info.full_name, canWrite: !!info.permissions?.push, pagesUrl: `https://${info.owner.login.toLowerCase()}.github.io/${info.name}/` };
}

// latest committed content, straight from the repository (no Pages delay)
export async function fetchLatestContent() {
  const text = await api(`/contents/${CONTENT_PATH}?ref=${BRANCH}`, { accept: 'application/vnd.github.raw+json' });
  return JSON.parse(text);
}

async function shaOf(path) {
  try { return (await api(`/contents/${encodeURI(path)}?ref=${BRANCH}`)).sha; } catch (e) { if (e.status === 404) return null; throw e; }
}

async function putFile(path, base64, message) {
  const sha = await shaOf(path);
  return api(`/contents/${encodeURI(path)}`, { method: 'PUT', body: { message, content: base64, branch: BRANCH, ...(sha ? { sha } : {}) } });
}

// uploads: [{ path, blob }] ; onStep(text)
export async function saveAll({ content, uploads = [], onStep = () => {} }) {
  let i = 0;
  for (const u of uploads) {
    i += 1; onStep(`소리 파일 올리는 중 (${i}/${uploads.length})`);
    await putFile(u.path, await blobToBase64(u.blob), `소리 파일 추가: ${u.path}`);
  }
  onStep('게임 내용 저장 중');
  const json = `${JSON.stringify(content, null, 2)}\n`;
  try {
    await putFile(CONTENT_PATH, utf8ToBase64(json), '관리자 화면에서 게임 내용 수정');
  } catch (e) {
    if (e.status !== 409) throw e;
    await putFile(CONTENT_PATH, utf8ToBase64(json), '관리자 화면에서 게임 내용 수정');
  }
}
