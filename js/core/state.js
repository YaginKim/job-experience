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
/**
 * What has to be done before this task shows up. The first task of the list (safety, hygiene, getting ready) comes before all the others.
 * A task with a time of its own also waits for the tasks at the same place that come before it, so that two never stand at one spot.
 */
function before(g, t) {
  const me = g.job.tasks.indexOf(t); if (me <= 0) return []; const first = g.job.tasks[0];
  if (!t.appearAt || !t.prop) return [first];
  const at = appearTime(g, t);
  return g.job.tasks.filter((o, i) => o === first || (o !== t && o.prop === t.prop && (appearTime(g, o) < at || (appearTime(g, o) === at && i < me))));
}

/** When a task shows up: at its time, but not before everything ahead of it at that place is done or missed. Infinity = still held back. */
export function opensAt(g, t) {
  const at = Math.max(g.start, appearTime(g, t));
  return before(g, t).reduce((m, o) => Math.max(m, g.results[o.id] ? g.results[o.id].end : isMissed(g, o) ? dueAt(g, o) : Infinity), at);
}

/** The deadline, moved back by as long as the task was held back: nobody loses time to a task that was not there yet. */
export function dueAt(g, t) {
  if (!t.deadline) return Infinity;
  return parseHM(t.deadline) + opensAt(g, t) - Math.max(g.start, appearTime(g, t));
}

export function tick(g, realSeconds) {
  if (g.finished) return;
  g.clock = Math.min(g.end, g.clock + realSeconds * g.rate);
}

export function isMissed(g, t) {
  if (g.results[t.id]) return false;
  return g.clock > dueAt(g, t) || g.clock >= g.end;
}

export function availableTasks(g) {
  return g.job.tasks.filter(t => !g.results[t.id] && opensAt(g, t) <= g.clock && !isMissed(g, t));
}

/** The task everything else is waiting for: the first of the list, as long as it can still be done. */
export function gate(g) { const t = g.job.tasks[0]; return t && g.job.tasks.length > 1 && !g.results[t.id] && !isMissed(g, t) ? t : null; }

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
  g.clock = Math.min(g.end, g.clock + (t.minutes || 0)); g.results[taskId].end = g.clock;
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
