import { parseHM } from './time.js';

export const POINTS_PER_TASK = 10;

export function createGame(job) {
  const start = parseHM(job.dayStart);
  const end = parseHM(job.dayEnd);
  return {
    job,
    start,
    end,
    clock: start,
    rate: (end - start) / (job.realMinutes * 60), // game minutes per real second
    results: {},      // taskId -> {quality, at}
    announced: new Set(),
    finished: false,
  };
}

const appearTime = (g, t) => (t.appearAt ? parseHM(t.appearAt) : g.start);
const deadlineOf = t => (t.deadline ? parseHM(t.deadline) : Infinity);

export function tick(g, realSeconds) {
  if (g.finished) return;
  g.clock = Math.min(g.end, g.clock + realSeconds * g.rate);
}

export function isMissed(g, t) {
  if (g.results[t.id]) return false;
  return g.clock > deadlineOf(t) || g.clock >= g.end;
}

export function availableTasks(g) {
  return g.job.tasks.filter(t => !g.results[t.id] && appearTime(g, t) <= g.clock && !isMissed(g, t));
}

export function newlyAppeared(g) {
  const out = [];
  for (const t of availableTasks(g)) {
    if (!g.announced.has(t.id)) { g.announced.add(t.id); out.push(t); }
  }
  return out;
}

export function completeTask(g, taskId, { quality = 1 } = {}) {
  const t = g.job.tasks.find(x => x.id === taskId);
  if (!t || g.results[taskId]) return;
  g.results[taskId] = { quality: Math.max(0, Math.min(1, quality)), at: g.clock };
  g.clock = Math.min(g.end, g.clock + (t.minutes || 0));
}

export function isDayOver(g) {
  if (g.finished || g.clock >= g.end) return true;
  // every task is either done or missed, and no task is still waiting to appear
  return g.job.tasks.every(t => g.results[t.id] || isMissed(g, t));
}

export function remainingCount(g) {
  return g.job.tasks.filter(t => !g.results[t.id] && !isMissed(g, t)).length;
}

export function summarize(g) {
  const done = []; const missed = []; const skills = {};
  let score = 0;
  for (const t of g.job.tasks) {
    const r = g.results[t.id];
    const key = t.skill || '기타';
    skills[key] ||= { got: 0, max: 0 };
    skills[key].max += POINTS_PER_TASK;
    if (r) {
      const got = Math.round(POINTS_PER_TASK * r.quality * 10) / 10;
      done.push({ ...t, quality: r.quality });
      score += got;
      skills[key].got += got;
    } else if (isMissed(g, t) || g.finished) {
      missed.push(t);
    }
  }
  return { done, missed, score, maxScore: g.job.tasks.length * POINTS_PER_TASK, skills };
}
