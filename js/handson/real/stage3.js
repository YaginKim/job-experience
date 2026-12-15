// The close-up stage for tasks done in the realistic room. It is the ordinary stage (order sheet,
// hints, mistakes, dragging) with a see-through SVG: every 3D piece carries an invisible outline
// there, so the same drag / place / choose / rub helpers work on real things.
import { openStage, NS, lerp, ease, anim } from '../stage.js';
import { Geo } from '../../world/real/geo.js';
import { fingerShape } from '../../world/real/task-math.js';

const ROT = ['rx', 'ry', 'rz'];

/** One movable thing. `p` is where it is (metres, task frame); x, y is the same spot on the task picture. */
export class Part {
  constructor(st, { geo = null, at = [0, 0, 0], rot = [0, 0, 0], obj = '', tag = '', hit = true, pad = 10, min = 84, wall = null, floor = null, carry = null, box = null, path = null } = {}) {
    this.st = st; this.node = st.view.group(); this.node.rotation.order = 'YXZ'; this.p = [...at]; [this.rx, this.ry, this.rz] = rot; this.r = 0; this.s = 1; this.lift = 0; this.held = false;
    this.wall = wall; this.floor = floor; this.carry = carry; this.path = path; this.wz = null; this.pad = pad; this.min = min; this.box = box; this.hit = hit;
    this.el = document.createElementNS(NS, 'g'); if (obj) this.el.setAttribute('data-obj', obj); this.shape = document.createElementNS(NS, 'polygon'); this.shape.setAttribute('fill', '#fff'); this.shape.setAttribute('opacity', '0.01'); if (hit) this.el.appendChild(this.shape);
    if (tag) { this.tag = document.createElementNS(NS, 'text'); this.tag.setAttribute('class', 'hs-tag'); this.tag.textContent = tag; this.el.appendChild(this.tag); }
    st.scene.appendChild(this.el); if (geo) this.add(geo); Object.assign(this, st.lens.project(this.p)); this.apply();
  }

  /** Adds a shape (Geo or a drawing function) to the thing. */
  add(geo, opt = {}) { const g = typeof geo === 'function' ? draw(geo) : geo; const m = this.st.view.mesh(g, { ...opt, parent: opt.parent || this.node }); if (!opt.loose) { const b = g.bounds(); const o = opt.at || [0, 0, 0]; const q = opt.rot ? spread(b, opt.rot, o) : [b[0] + o[0], b[1] + o[1], b[2] + o[2], b[3] + o[0], b[4] + o[1], b[5] + o[2]]; this.box = this.box ? [0, 1, 2].map(i => Math.min(this.box[i], q[i])).concat([3, 4, 5].map(i => Math.max(this.box[i], q[i]))) : q; if (this.shape) this.apply(); } return m; }

  fold() { return this.path ? this.path(this.x, this.y, this) : this.st.lens.fold(this.x, this.y, { wall: this.wz ?? this.wall ?? this.st.wall, floor: (this.floor ?? this.st.table) + this.lift }); }

  set(o) {
    if (o.at) { this.p = [...o.at]; this.lift = 0; this.wz = null; } for (const k of [...ROT, 'r', 's', 'lift']) if (k in o) this[k] = o[k];
    if (o.at) Object.assign(this, pick(this.st.lens.project(this.p))); else if ('x' in o || 'y' in o) { if ('x' in o) this.x = o.x; if ('y' in o) this.y = o.y; this.p = this.fold(); }
    return this.apply();
  }

  to(o, ms = 300, e = ease.out) {
    const p0 = [...this.p]; const from = { x: this.x, y: this.y, r: this.r, s: this.s, lift: this.lift, rx: this.rx, ry: this.ry, rz: this.rz }; const goal = o.at; this.held = false; const run = this.run = (this.run || 0) + 1;
    return anim(ms, (t) => {
      if (run !== this.run) return; for (const k of [...ROT, 'r', 's']) if (k in o) this[k] = lerp(from[k], o[k], t);
      if (goal) { this.p = p0.map((v, i) => lerp(v, goal[i], t)); Object.assign(this, pick(this.st.lens.project(this.p))); if (t === 1) { this.lift = 0; this.wz = null; } } else if ('x' in o || 'y' in o) { this.x = lerp(from.x, o.x ?? from.x, t); this.y = lerp(from.y, o.y ?? from.y, t); this.lift = lerp(from.lift, o.lift ?? from.lift, t); this.p = this.fold(); }
      this.apply();
    }, e);
  }

  /** In an arc to a spot in the room. */
  hop(at, ms = 450, h = 0.12, o = {}) { const a = [...this.p]; const f = { rx: this.rx, ry: this.ry, rz: this.rz }; return anim(ms, (t) => { for (const k of ROT) if (k in o) this[k] = lerp(f[k], o[k], t); this.p = a.map((v, i) => lerp(v, at[i], t) + (i === 1 ? Math.sin(t * Math.PI) * h : 0)); Object.assign(this, pick(this.st.lens.project(this.p))); this.apply(); }, ease.io); }

  home() { return { at: [...this.p], rx: this.rx, ry: this.ry, rz: this.rz, r: this.r, s: this.s }; }

  /** Picked up: rises a little off the table and turns the way it is carried. */
  grab() { // the hit area must not be re-ordered here: moving it in the page drops the finger's hold on it
    if (this.held) return; this.held = true; this.run = (this.run || 0) + 1; const c = this.carry || {}; const a = { lift: this.lift, rx: this.rx, ry: this.ry, rz: this.rz }; const z0 = this.p[2]; const z1 = this.wall ?? this.st.wall; this.wz = z0;
    anim(180, (t) => { if (!this.held) return; this.lift = lerp(a.lift, c.lift ?? 0.03, t); this.wz = lerp(z0, z1, t); for (const k of ROT) if (k in c) this[k] = lerp(a[k], c[k], t); this.p = this.fold(); this.apply(); });
  }

  /** Becomes a part of another thing and moves with it from now on. */
  attach(to, at = [0, 0, 0], rot = [0, 0, 0]) { this.lock(); this.hit = false; this.held = false; this.run = (this.run || 0) + 1; to.node.add(this.node); this.node.position.set(...at); this.node.rotation.set(...rot); this.el.remove(); return this; }

  apply() {
    this.node.position.set(...this.p); this.node.rotation.set(this.rx, this.ry, this.rz); if (this.r) this.node.rotateOnWorldAxis(this.st.front, -this.r * Math.PI / 180); this.node.scale.setScalar(this.s);
    const b = this.box; if (!b || (!this.hit && !this.tag)) return this; this.node.updateMatrix(); const v = this.st.v3; const pts = [];
    for (let i = 0; i < 8; i++) { v.set(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]).applyMatrix4(this.node.matrix); pts.push(this.st.lens.project([v.x, v.y, v.z])); }
    const f = fingerShape(pts, this.pad, this.min); if (this.hit) this.shape.setAttribute('points', f.map(q => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' '));
    if (this.tag) { const xs = pts.map(q => q.x); this.tag.setAttribute('x', ((Math.min(...xs) + Math.max(...xs)) / 2).toFixed(1)); this.tag.setAttribute('y', (Math.max(...pts.map(q => q.y)) + 20).toFixed(1)); }
    return this;
  }

  lock() { this.el.removeAttribute('data-obj'); this.shape.style.pointerEvents = 'none'; return this; }
  unlock(obj) { this.el.setAttribute('data-obj', obj); this.shape.style.pointerEvents = ''; return this; }
  label(t) { if (this.tag) this.tag.textContent = t; return this; }
  hide(v = true) { this.node.visible = !v; this.el.style.display = v ? 'none' : ''; return this; }
  remove() { this.node.parent?.remove(this.node); this.el.remove(); }
}

const pick = ({ x, y }) => ({ x, y });
function spread(b, [rx, ry, rz], o) { const g = new Geo(); const q = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; g.at(o[0], o[1], o[2], () => { for (let i = 0; i < 8; i++) g.vert(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2], 0, 1, 0, 0, 0, { c: [0, 0, 0], t: 0, r: 0, m: 0 }); }, ry, rx, rz); const n = g.bounds(); return q.map((_, i) => n[i]); }

/** Runs a drawing function on a fresh Geo. */
export function draw(fn) { const g = new Geo(); fn(g); return g; }
/** A flat printed rectangle for view.sheet(), facing +Z, its middle at the origin. */
export const paper = (w, h, rough = 0.7) => draw(g => g.print(w, h, 0, 0, 0, [0, 0, 1, 1], rough));
export const FONT = (px, w = 700) => `${w} ${px}px "Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif`;

/**
 * Opens a task in the room. setup = { icon, sheet, steps, view: { eye, look, fov, table, wall, clear, room } }
 * with positions measured from the prop the task belongs to. Returns the stage, or null when that prop is missing.
 */
export function openReal(task, world, setup) {
  const view = world.openTask(task.prop, setup.view); if (!view) return null;
  const st = openStage({ title: `${setup.icon} ${task.name}`, sheet: setup.sheet, steps: setup.steps, real: true });
  document.body.classList.add('in-task'); const end = st.close; const v3 = view.eye.clone();
  Object.assign(st, {
    view, lens: view.lens, table: setup.view.table ?? 0, wall: setup.view.wall ?? 0, v3, front: v3.clone().set(0, 0, 1),
    part: o => new Part(st, o),
    /** Something that just stands there. */
    put: (geo, at = [0, 0, 0], rot = [0, 0, 0], opt = {}) => view.mesh(typeof geo === 'function' ? draw(geo) : geo, { ...opt, at, rot }),
    /** A resting place: {x, y} for the drag helpers, `seat` for the exact pose. */
    spot: (at, rot = [0, 0, 0], more = {}) => ({ ...pick(view.lens.project(at)), seat: { at, rx: rot[0], ry: rot[1], rz: rot[2], r: 0, ...more } }),
    /** Where a point of the room is on the task picture. */
    xy: at => pick(view.lens.project(at)),
    async close() { document.body.classList.remove('in-task'); const back = view.close(); await end(); await back; },
  });
  return st;
}
